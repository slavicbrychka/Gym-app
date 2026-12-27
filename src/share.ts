import { COMMON, CUSTOM_ICONS, type Habit } from './data/habits'
import { EFFORTS, sportById, type Effort } from './data/sports'
import { liftById } from './data/workouts'
import { loggedDays } from './progress'
import { dayKey, habitsOn, hiddenOf, isDone, isRestDay, value, type State, type WorkoutLog } from './store'
import { Star, type Icon } from '@phosphor-icons/react'

/** One day as friends see it. Notes and soreness are never part of it. */
export interface SharedDay {
  habits: { id: string; name: string; icon?: string; done: boolean }[]
  workout?: { name: string; lifts: { name: string; w?: number; r: number; s: number }[] }
  rest?: boolean
  sports: { id: string; effort: Effort }[]
}
export type SharedDays = Record<string, SharedDay>

const DAYS = 35

const daysAgo = (day: string, n: number) => {
  const [y, m, d] = day.split('-').map(Number)
  return dayKey(new Date(y, m - 1, d - n, 12))
}

/** Today and every recent day with something logged, leaving out whatever the person hides. */
export function sharedDays(s: State): SharedDays {
  const hidden = hiddenOf(s)
  const shown = (key: string) => !hidden.includes(key)
  const first = daysAgo(s.day, DAYS)
  const out: SharedDays = {}
  for (const day of new Set([...loggedDays(s).filter(d => d > first), s.day])) {
    const log = value(s, 'workout', day) as WorkoutLog | undefined
    const gym = habitsOn(s, day).some(h => h.id === 'gym') || !!log?.done
    out[day] = {
      habits: habitsOn(s, day).filter(h => shown(h.id)).map((h: Habit) => ({
        id: h.id, name: h.name, done: isDone(s, h.id, day),
        ...(h.custom && { icon: Object.keys(CUSTOM_ICONS).find(k => CUSTOM_ICONS[k] === h.icon) }),
      })),
      sports: shown('sports')
        ? Object.keys(s.docs[day] ?? {}).filter(k => k.startsWith('sport:') && EFFORTS.includes(value(s, k, day) as Effort)).map(k => ({ id: k.slice(6), effort: value(s, k, day) as Effort }))
        : [],
      ...(shown('gym') && shown('workouts') && gym && log?.done && {
        workout: {
          name: log.name ?? 'Workout',
          lifts: Object.entries(log.lifts).map(([id, l]) => ({ name: liftById(id)?.name ?? id, ...(shown('weights') && { w: l.w }), r: l.r, s: l.s ?? 3 })),
        },
      }),
      ...(shown('gym') && isRestDay(s, day) && !log?.done && { rest: true }),
    }
  }
  return out
}

/** Friends' days come from other people's devices, so nothing about their shape is taken for granted. */
export function readDays(raw: unknown): SharedDays {
  const rec = (x: unknown) => (x && typeof x === 'object' ? x : {}) as Record<string, unknown>
  const arr = (x: unknown) => (Array.isArray(x) ? x.slice(0, 40) : []).map(rec)
  const text = (x: unknown) => String(x ?? '').slice(0, 40)
  const num = (x: unknown) => (Number.isFinite(x) ? (x as number) : 0)
  const out: SharedDays = {}
  for (const [day, value] of Object.entries(rec(raw))) {
    const d = rec(value)
    const w = d.workout ? rec(d.workout) : null
    out[day] = {
      habits: arr(d.habits).map(h => ({ id: text(h.id), name: text(h.name), icon: text(h.icon), done: h.done === true })),
      sports: arr(d.sports).filter(x => EFFORTS.includes(x.effort as Effort)).map(x => ({ id: text(x.id), effort: x.effort as Effort })),
      rest: d.rest === true,
      ...(w && { workout: { name: text(w.name), lifts: arr(w.lifts).map(l => ({ name: text(l.name), w: l.w === undefined ? undefined : num(l.w), r: num(l.r), s: num(l.s) })) } }),
    }
  }
  return out
}

export const iconOf = (h: { id: string; icon?: string }): Icon =>
  COMMON.find(c => c.id === h.id)?.icon ?? (Object.keys(CUSTOM_ICONS).includes(h.icon ?? '') ? CUSTOM_ICONS[h.icon!] : Star)

/** What they trained, in a few words. */
export function trained(d?: SharedDay): string {
  if (!d) return ''
  const sport = d.sports[0]
  return d.workout?.name ?? (sport ? `${sportById(sport.id).name}, ${sport.effort}` : d.rest ? 'Rest day' : '')
}

export function percent(habits: { done: boolean }[]): number | null {
  return habits.length ? Math.round((habits.filter(h => h.done).length / habits.length) * 100) : null
}

/** Monday to Sunday of the week `day` is in. */
export function weekOf(day: string): string[] {
  const [y, m, d] = day.split('-').map(Number)
  const monday = d - ((new Date(y, m - 1, d).getDay() + 6) % 7)
  return Array.from({ length: 7 }, (_, i) => dayKey(new Date(y, m - 1, monday + i, 12)))
}

/** Share of habits done this week. What is still open today doesn't count yet, and neither do days with nothing logged. */
export function weekPercent(days: SharedDays, today: string): number | null {
  return percent(weekOf(today).flatMap(d => (days[d]?.habits ?? []).filter(h => h.done || d !== today)))
}
