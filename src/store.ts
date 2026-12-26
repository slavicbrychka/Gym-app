import { create } from 'zustand'
import { HABITS, WORKOUTS, type Lift, type Workout } from './data/sample'

/**
 * Data is a set of small documents: one per day ("2026-01-31") plus "settings".
 * Each document maps a key to a value and the time it was set. Two copies merge key by
 * key, newest wins, so a phone and a laptop never overwrite each other's taps.
 */
export type Entry = { v: unknown; at: number }
export type Doc = Record<string, Entry>
export type Docs = Record<string, Doc>

export type LiftLog = Record<string, { w: number; r: number }>
export interface WorkoutLog {
  id: string
  done: boolean
  lifts: LiftLog
}

const KEY = 'today-app-v1'
const DAY_ID = /^\d{4}-\d{2}-\d{2}$/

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

interface State {
  day: string
  docs: Docs
  /** Color of the running full-screen sweep, or null. */
  sweep: string | null
}

export const useStore = create<State>(() => ({ day: dayKey(), docs: readLocal(), sweep: null }))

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

export const value = (s: State, key: string) => s.docs[s.day]?.[key]?.v

export type Goal = 'cut' | 'bulk'
export const goalOf = (s: State) => (s.docs.settings?.goal?.v as Goal) ?? 'cut'

function pastWorkouts(s: State): WorkoutLog[] {
  return Object.keys(s.docs)
    .filter(id => DAY_ID.test(id) && id < s.day)
    .sort()
    .reverse()
    .map(id => s.docs[id].workout?.v as WorkoutLog | undefined)
    .filter((w): w is WorkoutLog => !!w?.done)
}

export interface TodaysWorkout {
  workout: Workout
  done: boolean
  lifts: LiftLog
}

/** Today's workout as it would be logged right now: today's changes, else last session, else sample. */
export function todaysWorkout(s: State): TodaysWorkout {
  const log = value(s, 'workout') as WorkoutLog | undefined
  const past = pastWorkouts(s)
  const lastIndex = WORKOUTS.findIndex(w => w.id === past[0]?.id)
  const workout = WORKOUTS.find(w => w.id === log?.id) ?? WORKOUTS[(lastIndex + 1) % WORKOUTS.length]
  const last = (l: Lift) => past.find(p => p.lifts[l.id])?.lifts[l.id]
  const lifts: LiftLog = {}
  for (const l of workout.lifts) {
    lifts[l.id] = log?.lifts[l.id] ?? last(l) ?? { w: l.weight, r: l.reps }
  }
  return { workout, done: !!log?.done, lifts }
}

export function isDone(s: State, habitId: string): boolean {
  if (habitId === 'gym') return !!(value(s, 'workout') as WorkoutLog | undefined)?.done
  const v = value(s, habitId)
  return habitId === 'calories' ? v === 'hit' : !!v
}

// ---- Tapping ----

const buzz = () => navigator.vibrate?.(12)

/** Runs a change, then plays the sweep if it completed the day (once per day). */
function tap(color: string, change: () => void) {
  buzz()
  const allDone = () => HABITS.every(h => isDone(useStore.getState(), h.id))
  const before = allDone()
  change()
  const s = useStore.getState()
  if (!before && allDone() && !value(s, 'swept')) {
    put(s.day, 'swept', true)
    setTimeout(() => useStore.setState({ sweep: color }), 250)
  }
}

export const endSweep = () => useStore.setState({ sweep: null })

/** Picks an answer for a habit; picking the current answer again clears it. */
export function answer(habitId: string, v: string | boolean) {
  refreshDay()
  const s = useStore.getState()
  const color = HABITS.find(h => h.id === habitId)!.color
  tap(color, () => put(s.day, habitId, value(s, habitId) === v ? null : v))
}

export function toggleWorkout() {
  refreshDay()
  const s = useStore.getState()
  const t = todaysWorkout(s)
  const color = HABITS.find(h => h.id === 'gym')!.color
  tap(color, () => put(s.day, 'workout', { id: t.workout.id, done: !t.done, lifts: t.lifts }))
}

export function stepLift(liftId: string, dw: number, dr: number) {
  refreshDay()
  const s = useStore.getState()
  const t = todaysWorkout(s)
  const cur = t.lifts[liftId]
  if (!cur) return
  buzz()
  const next = { w: Math.max(0, cur.w + dw), r: Math.max(1, cur.r + dr) }
  put(s.day, 'workout', { id: t.workout.id, done: t.done, lifts: { ...t.lifts, [liftId]: next } })
}

export function swapWorkout() {
  refreshDay()
  const s = useStore.getState()
  const t = todaysWorkout(s)
  buzz()
  const next = WORKOUTS[(WORKOUTS.indexOf(t.workout) + 1) % WORKOUTS.length]
  put(s.day, 'workout', { id: next.id, done: false, lifts: {} })
}

export const setNote = (day: string, habitId: string, text: string) => put(day, `note:${habitId}`, text)

export function setGoal(goal: Goal) {
  buzz()
  put('settings', 'goal', goal)
}

/** Moves to the new day if the app was left open overnight. */
export function refreshDay() {
  const day = dayKey()
  if (day !== useStore.getState().day) useStore.setState({ day })
}
