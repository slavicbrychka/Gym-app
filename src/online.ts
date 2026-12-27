import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { create } from 'zustand'
import { readDays, sharedDays, type SharedDays } from './share'
import { clearAll, isAhead, mergeIn, setOnChange, useStore, type Docs } from './store'

/**
 * Accounts and friends, for the public website. Built only when the site's address and public key are set
 * (see README), so the private copy of the app has none of it.
 */
const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined
const KEY = import.meta.env.VITE_SUPABASE_KEY as string | undefined
export const ONLINE = !!(URL_ && KEY)

export interface Me { id: string; username: string; name: string }
export interface Friend extends Me { status: 'friend' | 'asks' | 'sent'; days: SharedDays }

interface Online {
  /** `loading` until it is known who, if anyone, is signed in. */
  status: 'loading' | 'out' | 'in'
  me: Me | null
  friends: Friend[]
  /** The last refresh didn't get through. */
  offline: boolean
}
export const useOnline = create<Online>(() => ({ status: 'loading', me: null, friends: [], offline: false }))

const OWNER = 'today-app-owner'
const RETRY_MS = 15_000
const db: SupabaseClient = ONLINE ? createClient(URL_!, KEY!) : (null as never)

async function call<T>(fn: string, args?: object): Promise<T> {
  const { data, error } = await db.rpc(fn, args)
  if (error) throw error
  return data as T
}

// ---- Keeping this phone and the account the same ----

let uid: string | null = null
/** Someone whose emailed code was right but who has no new password yet. They don't count as signed in. */
let resetting = false
let remote: Docs = {}
/** Nothing is sent until the account's own data has arrived, or older days could be shared as empty. */
let ready = false
let saving: Promise<void> | null = null
let timer = 0
let sharedLast = ''

const unsaved = (): Docs => {
  const { docs } = useStore.getState()
  return Object.fromEntries(Object.entries(docs).filter(([id, d]) => isAhead(d, remote[id])))
}

async function sendAll() {
  // Looks again after each round, so taps made meanwhile go out too.
  while (ready) {
    const docs = unsaved()
    const ids = Object.keys(docs).slice(0, 200)
    const days = sharedDays(useStore.getState())
    const shared = JSON.stringify(days)
    if (ids.length) {
      const part = Object.fromEntries(ids.map(id => [id, docs[id]]))
      await call('save_docs', { docs: part })
      Object.assign(remote, part)
    } else if (useOnline.getState().me && shared !== sharedLast) {
      await call('share_days', { days })
      sharedLast = shared
    } else return
  }
}

/** Sends everything new, then what friends see. One run at a time. */
function save(): Promise<void> {
  clearTimeout(timer)
  saving ??= sendAll()
  const run = saving
  const done = () => { if (saving === run) saving = null }
  run.then(done, done)
  return run
}
const saveSoon = (ms = 1000) => {
  clearTimeout(timer)
  if (ready) timer = window.setTimeout(() => save().catch(() => saveSoon(RETRY_MS)), ms)
}

/** Gets what other devices logged and what friends did. */
export async function refresh() {
  const who = uid
  if (!who) return
  try {
    const [docs, me, friends] = await Promise.all([call<Docs>('get_docs'), call<Me | null>('get_me'), call<Friend[]>('get_friends')])
    if (uid !== who) return
    remote = docs
    mergeIn(docs)
    ready = true
    useOnline.setState({ status: 'in', me, friends: friends.map(f => ({ ...f, days: readDays(f.days) })), offline: false })
    saveSoon(0)
  } catch {
    if (uid === who) useOnline.setState({ status: 'in', offline: true })
  }
}

function signedIn(id: string) {
  if (uid === id) return
  // Whatever was logged before making an account comes along, but never someone else's days.
  const owner = localStorage.getItem(OWNER)
  if (owner && owner !== id) clearAll()
  localStorage.setItem(OWNER, id)
  uid = id
  remote = {}
  ready = false
  sharedLast = ''
  refresh()
}

function signedOut() {
  uid = null
  ready = false
  clearTimeout(timer)
  useOnline.setState({ status: 'out', me: null, friends: [], offline: false })
}

export function startOnline() {
  if (!ONLINE) return
  setOnChange(() => saveSoon())
  db.auth.onAuthStateChange((_, session) => {
    // Supabase asks that nothing else be called from inside this.
    setTimeout(() => resetting || (session ? signedIn(session.user.id) : signedOut()), 0)
  })
  const back = () => document.visibilityState === 'visible' && refresh()
  document.addEventListener('visibilitychange', back)
  window.addEventListener('online', back)
  setInterval(back, 60_000)
  // A new day shows friends a fresh row.
  useStore.subscribe((s, before) => {
    if (s.day !== before.day) saveSoon()
  })
}

// ---- What people do ----

const PROBLEMS: [RegExp, string][] = [
  [/expired|otp/i, 'That code is wrong or too old'],
  [/sending|not authorized/i, 'Couldn’t send the email. Try again later.'],
  [/security purposes/i, 'Wait a minute, then try again'],
  [/already registered|already exists/i, 'That email has an account. Sign in instead.'],
  [/invalid login/i, 'Wrong email or password'],
  [/not confirmed/i, 'Open the link in your email first'],
  [/password/i, 'Use at least 8 characters for the password'],
  [/validate email|invalid.*email|email.*invalid/i, 'Check the email address'],
  [/people_username_key/i, 'That username is taken'],
  [/people_username_check/i, 'Use 3 to 20 letters, numbers or _'],
  [/people_name_check/i, 'Add your name'],
  [/too many|rate limit/i, 'Too many tries. Wait a minute.'],
]
/** Runs something that needs the internet. Gives back a short problem to show, or null if it worked. */
async function attempt(fn: () => Promise<unknown>): Promise<string | null> {
  try {
    await fn()
    return null
  } catch (e) {
    const message = String((e as Error)?.message ?? '')
    return PROBLEMS.find(([words]) => words.test(message))?.[1] ?? 'Couldn’t connect. Try again.'
  }
}

export const signIn = (email: string, password: string, isNew: boolean) => attempt(async () => {
  const { data, error } = isNew
    ? await db.auth.signUp({ email, password })
    : await db.auth.signInWithPassword({ email, password })
  if (error) throw error
  if (!data.session) throw new Error('not confirmed')
})

/** Emails a code rather than a link, which would open the browser instead of the home screen app. */
export const sendCode = (email: string) => attempt(async () => {
  const { error } = await db.auth.resetPasswordForEmail(email)
  if (error) throw error
})

export const resetPassword = (email: string, code: string, password: string) => attempt(async () => {
  // A code works once, so if only the second half failed, a second try starts from there.
  if (!resetting) {
    resetting = true
    const { error } = await db.auth.verifyOtp({ email, token: code, type: 'recovery' })
    if (error) {
      resetting = false
      throw error
    }
  }
  const { error } = await db.auth.updateUser({ password })
  // Picking the old password again is fine: it is the one they now know.
  if (error && error.code !== 'same_password') throw error
  const { data } = await db.auth.getSession()
  resetting = false
  if (data.session) signedIn(data.session.user.id)
})

export async function stopReset() {
  if (!resetting) return
  await db.auth.signOut({ scope: 'local' }).catch(() => {})
  resetting = false
}

export const saveMe = (username: string, name: string) => attempt(async () => {
  useOnline.setState({ me: await call<Me>('set_me', { username, name }) })
  saveSoon(0)
})

/** Taps are saved first, because signing out also clears them off this phone. */
export const signOut = () => attempt(async () => {
  if (!ready) throw new Error('offline')
  await save()
  const { error } = await db.auth.signOut({ scope: 'local' })
  if (error) throw error
  localStorage.removeItem(OWNER)
  signedOut()
  clearAll()
})

/** Removes the account and everything stored for it. This phone keeps its own copy of the days. */
export const deleteAccount = () => attempt(async () => {
  await call('delete_me')
  localStorage.removeItem(OWNER)
  await db.auth.signOut({ scope: 'local' }).catch(() => {})
  signedOut()
})

/** Resolves to what happened, ready to show. */
export async function askFriend(username: string): Promise<{ text: string; ok: boolean }> {
  let result = ''
  const problem = await attempt(async () => { result = await call<string>('ask_friend', { username }) })
  if (problem) return { text: problem, ok: false }
  if (result === 'nobody') return { text: 'No one has that username', ok: false }
  refresh()
  return { text: result === 'friend' ? 'You’re friends' : 'Request sent', ok: true }
}

export async function acceptFriend(person: string) {
  await attempt(() => call('accept_friend', { person }))
  await refresh()
}

export async function removeFriend(person: string) {
  await attempt(() => call('remove_friend', { person }))
  await refresh()
}
