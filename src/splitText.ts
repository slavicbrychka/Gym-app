import { liftById, LIFTS, OWN, type PlannedLift, type Workout } from './data/workouts'

/** Turns a split written as plain text into workouts, and back. Forgiving about how people write them. */

const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\b(the|barbell|bb)\b/g, '').replace(/\s+/g, ' ').trim()
const singular = (s: string) => plain(s).split(' ').map(w => (w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w)).join(' ')

const KNOWN = new Map(LIFTS.flatMap(l => [l.name, l.id.replace(/_/g, ' '), ...l.aka].map(n => [singular(n), l.id] as const)))

/** A listed exercise if the name matches one, else the user's own, which carries its name in its id. */
export function liftIdFor(name: string): string {
  const clean = name.trim().replace(/\s+/g, ' ').slice(0, 28).trim()
  return KNOWN.get(singular(clean)) ?? OWN + clean[0].toUpperCase() + clean.slice(1)
}

const LB_PER_KG = 2.2046
const toLb = (n: number, unit = '') => (/^k/i.test(unit) ? Math.round((n * LB_PER_KG) / 5) * 5 : Math.round(n))
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n))
const trimName = (s: string) => s.replace(/^[\s:.,()@|–—-]+|[\s:.,(@|–—-]+$/g, '')

interface Parsed extends PlannedLift { hasNumbers: boolean }

/** Reads one exercise line, such as "Bench press 3x8 135", "Row: 4 sets of 8-10 @ 60kg" or "Curl". */
export function parseLift(line: string): Parsed | null {
  // Rest times, effort scores and percentages are not weights.
  const text = line
    .replace(/[\t,;|]+/g, ' ')
    .replace(/(\d+)\s*[x×*]\s*(amrap|max|failure)\b/i, '$1 sets')
    .replace(/\b(rest|rpe|rir|tempo)\b.*$/i, ' ')
    .replace(/([x×*]\s*)?@?\s*\d+(\.\d+)?\s*(%|(s|secs?|seconds?|mins?|minutes?)\b)/gi, (all, times) => (times ? all : ' '))
    .trim()
  let sets: number | undefined, r: number | undefined, w: number | undefined
  let name = text
  let rest = ''

  const m = text.match(/(\d+)\s*(?:sets?\s*(?:of|x|×)?|x|×|\*)\s*(\d+)(?:\s*(?:-|–|to)\s*\d+)?\s*(?:reps?\b|each\b)?/i)
  const columns = text.match(/^(.*?[a-z)])\s+(\d{1,2})\s+(\d{1,3})(?:\s+(\d+(?:\.\d+)?)\s*(kgs?|lbs?)?)?$/i)
  if (m) {
    name = text.slice(0, m.index)
    rest = text.slice(m.index! + m[0].length)
    if (+m[1] > 10) [w, r] = [+m[1], +m[2]] // "135x8" is weight by reps
    else [sets, r] = [+m[1], +m[2]]
  } else if (columns) {
    name = columns[1]
    sets = +columns[2]
    r = +columns[3]
    if (columns[4]) w = toLb(+columns[4], columns[5])
  } else {
    const only = text.match(/\b(\d+)\s*sets?\b/i)
    if (only) {
      name = text.slice(0, only.index)
      rest = text.slice(only.index! + only[0].length)
      sets = +only[1]
    } else {
      const tail = text.match(/^(.*?[a-z)])[\s:@–-]+(\d+(?:\.\d+)?\s*(?:kgs?|lbs?|pounds)?)$/i)
      if (tail) [name, rest] = [tail[1], tail[2]]
    }
  }
  // A weight may sit before the sets when it has a unit: "Bench 135 lb 3x8".
  const before = name.match(/(\d+(?:\.\d+)?)\s*(kgs?|lbs?|pounds)\b/i)
  if (before) {
    w = toLb(+before[1], before[2])
    name = name.replace(before[0], ' ')
  }
  const after = rest.match(/(\d+(?:\.\d+)?)\s*(kgs?|lbs?|pounds)?/i)
  if (after) {
    if (w !== undefined && sets === undefined && !after[2] && +after[1] <= 10) sets = +after[1] // "135x8x3"
    else if (w === undefined && (after[2] || +after[1] >= 10)) w = toLb(+after[1], after[2])
  }
  name = trimName(name)
  if (!name) name = trimName(rest.replace(after?.[0] ?? '', ' ')) // "3x8 Bench"
  if (!/[a-z]/i.test(name)) return null
  return {
    id: liftIdFor(name), sets: clamp(sets ?? 3, 1, 10),
    ...(r !== undefined && { r: clamp(r, 1, 999) }), ...(w !== undefined && { w: clamp(w, 0, 2000) }),
    hasNumbers: sets !== undefined || r !== undefined || w !== undefined,
  }
}

const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
const WEEKDAY = /^(sun|mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?)(?:day)?s?\b/i
const DAY_N = /^(?:day|workout|session)\s*(?:\d+|[a-d])\b/i

export interface SplitText {
  workouts: Workout[]
  /** Weekdays named in the text, 0 = Sunday. Empty unless every workout has one. */
  days: number[]
}

export function parseSplit(text: string): SplitText {
  const found: { name: string; lifts: PlannedLift[]; day?: number }[] = []
  let current: (typeof found)[number] | null = null
  let gap = true

  for (const raw of text.replace(/^\uFEFF/, '').split(/\r\n|\r|\n/)) {
    if (!/[a-z]/i.test(raw)) {
      if (!raw.trim()) gap = true
      continue
    }
    const hash = /^\s*(#|\*\*|\[)/.test(raw)
    const bullet = !hash && /^\s*([-*•–+]|\d+[.)])\s+/.test(raw)
    const line = raw.replace(/\*\*|__/g, '').replace(/^\s*(?:#+|[-*•–+]|\d+[.)])\s*/, '').replace(/^\[(.*)\]$/, '$1').trim()
    const weekday = line.match(WEEKDAY)
    const label = weekday ?? line.match(DAY_N)
    const title = trimName(label ? line.slice(label[0].length) : line).replace(/^([^(]*)\)$/, '$1').trim()
    const lift = parseLift(line)

    if (/^(rest|off|recovery)\b/i.test(title) || (label && /^(rest|off)\b/i.test(title))) {
      current = null
      gap = true
      continue
    }
    const known = !!lift && !lift.id.startsWith(OWN)
    const marked = hash || !!label || /:$/.test(line)
    const isHeader = !lift || (!lift.hasNumbers || !!label) && !bullet && (marked || (!known && (!current || (gap && current.lifts.length > 0))))
    if (isHeader) {
      const name = (title || trimName(line)).slice(0, 20).trim()
      current = { name: name[0].toUpperCase() + name.slice(1), lifts: [], day: weekday ? WEEKDAYS.indexOf(weekday[1].slice(0, 3).toLowerCase()) : undefined }
      found.push(current)
    } else {
      if (!current) found.push((current = { name: 'Workout', lifts: [] }))
      const { hasNumbers: _, ...planned } = lift
      const same = current.lifts.some(l => l.id.toLowerCase() === planned.id.toLowerCase())
      if (!same) current.lifts.push(planned)
    }
    gap = false
  }

  const full = found.filter(w => w.lifts.length)
  const ids = new Set<string>()
  const workouts = full.map(({ name, lifts }) => {
    const base = `mine:${plain(name).replace(/ /g, '_') || 'workout'}`
    let id = base
    for (let n = 2; ids.has(id); n++) id = `${base}_${n}`
    ids.add(id)
    return { id, name, lifts }
  })
  const days = full.map(w => w.day)
  return { workouts, days: days.length && days.every(d => d !== undefined) ? [...new Set(days as number[])] : [] }
}

export const writeSplit = (workouts: Workout[]) =>
  workouts
    .map(w => [w.name, ...w.lifts.map(l => `${liftById(l.id)?.name} ${l.sets}${l.r ? `x${l.r}` : ' sets'}${l.w ? ` ${l.w}` : ''}`)].join('\n'))
    .join('\n\n')
