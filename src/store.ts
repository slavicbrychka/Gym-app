import { create } from 'zustand'
import { COMMON, CUSTOM_ICONS, DEFAULT_HABITS, type Habit, type SavedHabit } from './data/habits'
import { THEMES, type ThemeId } from './data/themes'
import { CLUES, SPORT_SPOTS, SPOTS, spotsFor, type Spot } from './data/body'
import { SPORTS, type Effort } from './data/sports'
import { liftById, OWN, SPLITS, WEEK_PATTERNS, type PlannedLift, type Workout } from './data/workouts'

/**
 * Data is a set of small documents: one per day ("2026-01-31") plus "settings".
 * Each document maps a key to a value and the time it was set. Two copies merge key by
 * key, newest wins, so a phone and a laptop never overwrite each other's taps.
 */
export type Entry = { v: unknown; at: number }
export type Doc = Record<string, Entry>
export type Docs = Record<string, Doc>

/** Weight, reps and sets for each lift. */
export type LiftLog = Record<string, { w: number; r: number; s?: number }>
export interface WorkoutLog {
  id: string
  name?: string
  done: boolean
  lifts: LiftLog
}

const KEY = 'today-app-v1'
export const DAY_ID = /^\d{4}-\d{2}-\d{2}$/

/** Local date. The day turns over at 3am so logging just after midnight counts for the evening. */
export function dayKey(now = new Date()): string {
  const d = new Date(now)
  if (d.getHours() < 3) d.setDate(d.getDate() - 1)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function mergeDoc(a: Doc = {}, b: Doc = {}): Doc {
  const out = { ...a }
  for (const k in b) if (!out[k] || b[k].at > out[k].at) out[k] = b[k]
  return out
}

/** True if `a` holds anything newer than `b`. */
export const isAhead = (a: Doc, b: Doc = {}) => Object.keys(a).some(k => !b[k] || a[k].at > b[k].at)

function readLocal(): Docs {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}')
  } catch {
    return {}
  }
}

export interface State {
  day: string
  docs: Docs
  /** Whether the full-screen sweep is running. */
  sweep: boolean
  /** Whether the dark version of the color is showing. Kept up to date by look.ts. */
  dark: boolean
}

export const useStore = create<State>(() => ({ day: dayKey(), docs: readLocal(), sweep: false, dark: false }))

let onChange: (docId: string) => void = () => {}
export const setOnChange = (fn: typeof onChange) => (onChange = fn)

function commit(docs: Docs) {
  useStore.setState({ docs })
  try {
    // Another tab may have saved since this one loaded.
    const saved = readLocal()
    const all: Docs = { ...saved }
    for (const id in docs) all[id] = mergeDoc(saved[id], docs[id])
    localStorage.setItem(KEY, JSON.stringify(all))
  } catch {
    /* storage unavailable: keep going in memory */
  }
}

/** Forgets everything on this device. */
export function clearAll() {
  localStorage.removeItem(KEY)
  useStore.setState({ docs: {} })
}

export function mergeIn(incoming: Docs) {
  const docs = { ...useStore.getState().docs }
  let changed = false
  for (const id in incoming) {
    if (!isAhead(incoming[id], docs[id])) continue
    docs[id] = mergeDoc(docs[id], incoming[id])
    changed = true
  }
  if (changed) commit(docs)
}

function put(docId: string, key: string, v: unknown) {
  const { docs } = useStore.getState()
  const at = Math.max(Date.now(), (docs[docId]?.[key]?.at ?? 0) + 1)
  commit({ ...docs, [docId]: { ...docs[docId], [key]: { v, at } } })
  onChange(docId)
}

// ---- Reading ----

export const value = (s: State, key: string, day = s.day) => s.docs[day]?.[key]?.v

const setting = <T,>(s: State, key: string, fallback: T) => (s.docs.settings?.[key]?.v as T) ?? fallback

export type Goal = 'cut' | 'bulk'
export const goalOf = (s: State) => setting<Goal>(s, 'goal', 'cut')

export type Look = 'auto' | 'light' | 'dark'
export const lookOf = (s: State) => setting<Look>(s, 'look', 'auto')

export function themeOf(s: State): ThemeId {
  const id = setting<ThemeId>(s, 'theme', 'forest')
  return id in THEMES ? id : 'forest'
}

export const savedHabits = (s: State) => setting<SavedHabit[]>(s, 'habits', DEFAULT_HABITS)

/** Every habit that could be tracked: the common ones in their usual order, custom ones, then Gym. */
export function allHabits(s: State): (Habit & { on: boolean })[] {
  const saved = savedHabits(s)
  const common = COMMON.map(c => {
    const h = saved.find(x => x.id === c.id)
    return { id: c.id, name: c.name, icon: c.icon, kind: c.kind ?? 'yesno', custom: false, on: !!h?.on }
  })
  const custom = saved.filter(h => h.name).map(h => ({
    id: h.id, name: h.name!, icon: CUSTOM_ICONS[h.icon ?? 'star'] ?? CUSTOM_ICONS.star, kind: 'yesno' as const, custom: true, on: h.on,
  }))
  return [...common.slice(0, -1), ...custom, common[common.length - 1]]
}

export const habitsOf = (s: State): Habit[] => allHabits(s).filter(h => h.on)

/** Training weekdays, 0 = Sunday. */
export const trainingDays = (s: State) => setting(s, 'days', WEEK_PATTERNS[3])
export const splitId = (s: State) => setting(s, 'split', 'ppl')

/** The split the user typed or imported. `day` is when they last did, and with it wrote down any weights. */
export interface MySplit { day: string; workouts: Workout[] }
export const mySplit = (s: State) => setting<MySplit | null>(s, 'mine', null)

/** The split's workouts with the user's edits. Edits are kept per split, so switching back restores them. */
export function workoutsOf(s: State, id = splitId(s)): Workout[] {
  const mine = mySplit(s)
  if (id === 'mine' && mine) return mine.workouts
  const split = SPLITS.find(x => x.id === id) ?? SPLITS[0]
  const edits = setting<Record<string, PlannedLift[]>>(s, `plan:${split.id}`, {})
  return split.workouts.map(w => ({ ...w, lifts: edits[w.id] ?? w.lifts }))
}

/** A day with no training planned, unless the person chose otherwise for that day. A finished workout always counts. */
export function isRestDay(s: State, day = s.day): boolean {
  if (isDone(s, 'gym', day)) return false
  const chosen = value(s, 'train', day)
  if (typeof chosen === 'boolean') return !chosen
  const [y, m, d] = day.split('-').map(Number)
  return !trainingDays(s).includes(new Date(y, m - 1, d).getDay())
}

/** Habits that count toward a day's ring. */
export const habitsOn = (s: State, day = s.day) => habitsOf(s).filter(h => h.kind !== 'gym' || !isRestDay(s, day))

function pastWorkouts(s: State): (WorkoutLog & { day: string })[] {
  return Object.keys(s.docs)
    .filter(id => DAY_ID.test(id) && id < s.day)
    .sort()
    .reverse()
    .map(day => ({ ...(s.docs[day].workout?.v as WorkoutLog | undefined), day }) as WorkoutLog & { day: string })
    .filter(w => w.done)
}

/** Fills in weight and reps: the last session, unless the user has written newer numbers since, else starting values. */
function withNumbers(s: State, planned: PlannedLift[]) {
  const past = pastWorkouts(s)
  const written = splitId(s) === 'mine' ? mySplit(s)?.day ?? '' : ''
  return planned.map(({ id, sets, w, r }) => {
    const session = past.find(p => p.lifts[id])
    const last = session?.lifts[id]
    const start = liftById(id)
    const newer = !session || session.day < written
    return {
      id, name: start?.name ?? id, s: sets,
      w: (newer ? w : undefined) ?? last?.w ?? w ?? start?.weight ?? 0,
      r: (newer ? r : undefined) ?? last?.r ?? r ?? start?.reps ?? 8,
    }
  })
}

/** The user's split with today's numbers, ready to be edited as text. */
export const mySplitNow = (s: State): Workout[] =>
  (mySplit(s)?.workouts ?? []).map(w => ({ ...w, lifts: withNumbers(s, w.lifts).map(l => ({ id: l.id, sets: l.s, w: l.w, r: l.r })) }))

/** Every exercise the user has typed that is still in a workout or in their history. */
export function ownLifts(s: State): string[] {
  const ids = new Set<string>()
  const add = (id: string) => id.startsWith(OWN) && ids.add(id)
  mySplit(s)?.workouts.forEach(w => w.lifts.forEach(l => add(l.id)))
  for (const x of SPLITS) workoutsOf(s, x.id).forEach(w => w.lifts.forEach(l => add(l.id)))
  for (const p of pastWorkouts(s)) Object.keys(p.lifts).forEach(add)
  return [...ids].sort()
}

export interface TodaysWorkout {
  id: string
  name: string
  done: boolean
  lifts: { id: string; name: string; w: number; r: number; s: number }[]
}

/** Today's workout as it would be logged right now: today's changes, else last session, else starting values. */
export function todaysWorkout(s: State): TodaysWorkout {
  const log = value(s, 'workout') as WorkoutLog | undefined
  const nameOf = (id: string) => liftById(id)?.name ?? id
  if (log?.done) {
    // A finished workout shows what was logged, even if the plan has changed since.
    const name = log.name ?? SPLITS.flatMap(x => x.workouts).find(w => w.id === log.id)?.name ?? 'Gym'
    const lifts = Object.entries(log.lifts).map(([id, l]) => ({ id, name: nameOf(id), w: l.w, r: l.r, s: l.s ?? 3 }))
    return { id: log.id, name, done: true, lifts }
  }
  const workouts = workoutsOf(s)
  const past = pastWorkouts(s)
  const lastDone = past.find(p => workouts.some(w => w.id === p.id))
  const lastIndex = workouts.findIndex(w => w.id === lastDone?.id)
  const workout = workouts.find(w => w.id === log?.id) ?? workouts[(lastIndex + 1) % workouts.length]
  const lifts = withNumbers(s, workout.lifts).map(l => {
    const draft = log?.lifts[l.id]
    return draft ? { ...l, w: draft.w, r: draft.r } : l
  })
  return { id: workout.id, name: workout.name, done: false, lifts }
}

const toLog = (t: TodaysWorkout): WorkoutLog => ({
  id: t.id, name: t.name, done: t.done, lifts: Object.fromEntries(t.lifts.map(l => [l.id, { w: l.w, r: l.r, s: l.s }])),
})

export function isDone(s: State, habitId: string, day = s.day): boolean {
  if (habitId === 'gym') return !!(value(s, 'workout', day) as WorkoutLog | undefined)?.done
  const v = value(s, habitId, day)
  return habitId === 'calories' ? v === 'hit' : !!v
}

/** Soreness usually follows training by up to three days. */
const RECENT_DAYS = 3

/** What friends don't see: habit ids, 'workouts', 'weights' or 'sports'. */
export const hiddenOf = (s: State) => setting<string[]>(s, 'hidden', [])

/** Activities added beyond the usual ones. */
export const addedSports = (s: State) => setting<string[]>(s, 'sports', [])

/** What Today offers: the usual ones, added ones, and anything logged today that was since taken off. */
export function sportsOf(s: State): string[] {
  const doc = s.docs[s.day] ?? {}
  const logged = Object.keys(doc).filter(k => k.startsWith('sport:') && doc[k].v).map(k => k.slice(6))
  return [...new Set([...SPORTS.map(x => x.id), ...addedSports(s), ...logged])]
}

export const soreSpots = (s: State) => SPOTS.filter(spot => !!value(s, `sore:${spot}`))

/** Sore spots that nothing logged today or in the last three days works, with a lift whose form could be involved. */
export function unexplainedSoreness(s: State): { spot: Spot; formLift?: string }[] {
  const [y, m, d] = s.day.split('-').map(Number)
  const lifts = new Set<string>()
  const worked = new Set<Spot>()
  for (let i = 0; i <= RECENT_DAYS; i++) {
    const doc = s.docs[dayKey(new Date(y, m - 1, d - i, 12))] ?? {}
    const log = doc.workout?.v as WorkoutLog | undefined
    if (log?.done) for (const id in log.lifts) lifts.add(id)
    // Like an unknown exercise below, an activity the person typed could explain any soreness.
    for (const key in doc) if (key.startsWith('sport:') && doc[key].v) (SPORT_SPOTS[key.slice(6)] ?? SPOTS).forEach(x => worked.add(x))
  }
  // An exercise whose muscles can't be told from its name could explain anything, so it never raises a question.
  lifts.forEach(id => (spotsFor(id, liftById(id)?.name ?? id) ?? SPOTS).forEach(x => worked.add(x)))
  return soreSpots(s)
    .filter(spot => !worked.has(spot))
    .map(spot => ({ spot, formLift: CLUES[spot].lifts.find(id => lifts.has(id)) }))
}

// ---- Tapping ----

const buzz = () => navigator.vibrate?.(12)

/** Runs a change, then plays the sweep if it completed the day (once per day). */
function tap(change: () => void) {
  buzz()
  const allDone = () => {
    const s = useStore.getState()
    const habits = habitsOn(s)
    return habits.length > 0 && habits.every(h => isDone(s, h.id))
  }
  const before = allDone()
  change()
  const s = useStore.getState()
  if (!before && allDone() && !value(s, 'swept')) {
    put(s.day, 'swept', true)
    setTimeout(() => useStore.setState({ sweep: true }), 250)
  }
}

export const endSweep = () => useStore.setState({ sweep: false })

/** Picks an answer for a habit; picking the current answer again clears it. */
export function answer(habitId: string, v: string | boolean) {
  refreshDay()
  const s = useStore.getState()
  tap(() => put(s.day, habitId, value(s, habitId) === v ? null : v))
}

export function toggleWorkout() {
  refreshDay()
  const s = useStore.getState()
  const t = todaysWorkout(s)
  tap(() => put(s.day, 'workout', toLog({ ...t, done: !t.done })))
}

export function stepLift(liftId: string, dw: number, dr: number) {
  refreshDay()
  const s = useStore.getState()
  const t = todaysWorkout(s)
  buzz()
  const lifts = t.lifts.map(l => (l.id === liftId ? { ...l, w: Math.max(0, l.w + dw), r: Math.max(1, l.r + dr) } : l))
  put(s.day, 'workout', toLog({ ...t, lifts }))
}

export function toggleHidden(key: string) {
  buzz()
  const hidden = hiddenOf(useStore.getState())
  put('settings', 'hidden', hidden.includes(key) ? hidden.filter(x => x !== key) : [...hidden, key])
}

/** Adds an activity to Today, or takes it off. Days it was logged on keep it. */
export function toggleSport(id: string) {
  buzz()
  const added = addedSports(useStore.getState())
  put('settings', 'sports', added.includes(id) ? added.filter(x => x !== id) : [...added, id])
}

/** Logs a sport for today; picking the same effort again clears it. */
export function setSport(sportId: string, effort: Effort) {
  refreshDay()
  buzz()
  const s = useStore.getState()
  const key = `sport:${sportId}`
  put(s.day, key, value(s, key) === effort ? null : effort)
}

export function toggleSore(spot: Spot) {
  refreshDay()
  buzz()
  const s = useStore.getState()
  put(s.day, `sore:${spot}`, value(s, `sore:${spot}`) ? null : true)
}

/** Makes today a gym day or a rest day, whatever the plan says. */
export function setTraining(on: boolean) {
  refreshDay()
  tap(() => put(useStore.getState().day, 'train', on))
}

export function swapWorkout() {
  refreshDay()
  const s = useStore.getState()
  const t = todaysWorkout(s)
  buzz()
  const workouts = workoutsOf(s)
  const next = workouts[(workouts.findIndex(w => w.id === t.id) + 1) % workouts.length]
  put(s.day, 'workout', { id: next.id, done: false, lifts: {} })
}

export const setNote = (day: string, habitId: string, text: string) => put(day, `note:${habitId}`, text)

export function setGoal(goal: Goal) {
  buzz()
  put('settings', 'goal', goal)
}

export function setTheme(id: ThemeId) {
  buzz()
  put('settings', 'theme', id)
}

export function setLook(look: Look) {
  buzz()
  put('settings', 'look', look)
}

export function toggleHabit(id: string) {
  buzz()
  const habits = savedHabits(useStore.getState())
  const cur = habits.find(h => h.id === id)
  if (cur?.on) return put('settings', 'habits', habits.map(h => (h.id === id ? { ...h, on: false } : h)))
  const next = { since: useStore.getState().day, ...cur, id, on: true }
  put('settings', 'habits', cur ? habits.map(h => (h.id === id ? next : h)) : [...habits, next])
}

/** Adds or changes a custom habit. An empty name removes it. */
export function setCustomHabit(id: string, name: string, icon: string) {
  const habits = savedHabits(useStore.getState())
  const cur = habits.find(h => h.id === id)
  if (!name.trim()) {
    if (cur) put('settings', 'habits', habits.filter(h => h.id !== id))
    return
  }
  const next = { since: useStore.getState().day, ...cur, id, name: name.trim(), icon, on: cur?.on ?? true }
  put('settings', 'habits', cur ? habits.map(h => (h.id === id ? next : h)) : [...habits, next])
}

export function setTrainingDays(days: number[]) {
  buzz()
  put('settings', 'days', days)
}

export function setSplit(id: string) {
  buzz()
  put('settings', 'split', id)
}

/** Saves the user's own split and switches to it. */
export function setMySplit(workouts: Workout[], days: number[] = []) {
  refreshDay()
  const s = useStore.getState()
  put('settings', 'mine', { day: s.day, workouts } satisfies MySplit)
  if (splitId(s) !== 'mine') put('settings', 'split', 'mine')
  if (days.length) put('settings', 'days', days)
}

export function deleteMySplit() {
  put('settings', 'mine', null)
  if (splitId(useStore.getState()) === 'mine') put('settings', 'split', 'ppl')
}

export function setWorkoutLifts(workoutId: string, lifts: PlannedLift[]) {
  const s = useStore.getState()
  buzz()
  const mine = mySplit(s)
  if (splitId(s) === 'mine' && mine) {
    return put('settings', 'mine', { ...mine, workouts: mine.workouts.map(w => (w.id === workoutId ? { ...w, lifts } : w)) })
  }
  const key = `plan:${splitId(s)}`
  put('settings', key, { ...setting<Record<string, PlannedLift[]>>(s, key, {}), [workoutId]: lifts })
}

/** Moves to the new day if the app was left open overnight. */
export function refreshDay() {
  const day = dayKey()
  if (day !== useStore.getState().day) useStore.setState({ day })
}
