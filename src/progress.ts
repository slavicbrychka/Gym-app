import { EFFORTS } from './data/sports'
import { DAY_ID, isDone, isRestDay, savedHabits, value, type State, type WorkoutLog } from './store'

/** Days with at least one answer. Days with nothing logged are left out of every number. */
export function loggedDays(s: State): string[] {
  const counts = (key: string, v: unknown) => {
    if (key === 'workout') return !!(v as WorkoutLog | null)?.done
    if (key === 'train' || key === 'swept' || key.startsWith('note:')) return false
    if (key.startsWith('sport:')) return EFFORTS.includes(v as never)
    return !!v
  }
  return Object.keys(s.docs)
    .filter(id => DAY_ID.test(id) && id <= s.day && Object.entries(s.docs[id]).some(([k, e]) => counts(k, e.v)))
    .sort()
}

/**
 * Share of logged days in a month ("2026-01") on which a habit was done, or null with nothing to go on.
 * Days before the habit was added, rest days (for Gym) and a today that isn't finished don't count.
 */
export function completion(s: State, habitId: string, month: string): number | null {
  const since = savedHabits(s).find(h => h.id === habitId)?.since ?? ''
  const days = loggedDays(s).filter(d => {
    if (!d.startsWith(month)) return false
    if (isDone(s, habitId, d)) return true
    return d >= since && d !== s.day && !(habitId === 'gym' && isRestDay(s, d))
  })
  return days.length ? Math.round((days.filter(d => isDone(s, habitId, d)).length / days.length) * 100) : null
}

export interface Session { day: string; w: number; r: number }

/** Every logged session of each lift, oldest first. */
export function strengthHistory(s: State): Record<string, Session[]> {
  const out: Record<string, Session[]> = {}
  for (const day of loggedDays(s)) {
    const log = value(s, 'workout', day) as WorkoutLog | undefined
    if (log?.done) for (const id in log.lifts) (out[id] ??= []).push({ day, w: log.lifts[id].w, r: log.lifts[id].r })
  }
  return out
}
