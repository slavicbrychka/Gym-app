import { useState, type CSSProperties, type PointerEvent } from 'react'
import { CaretLeft, CaretRight } from '@phosphor-icons/react'
import { COLORS } from '../data/habits'
import { liftById } from '../data/workouts'
import { completion, loggedDays, strengthHistory, type Session } from '../progress'
import { habitsOf, habitsOn, isDone, useStore } from '../store'
import { RingSegments } from './RingSegments'

const color = (c: string) => ({ '--c': c }) as CSSProperties
const toDate = (day: string) => {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d || 1)
}
const format = (day: string, o: Intl.DateTimeFormatOptions) => toDate(day).toLocaleDateString('en-US', o)
const pad = (n: number) => String(n).padStart(2, '0')

export function Progress() {
  const s = useStore()
  const thisMonth = s.day.slice(0, 7)
  const [month, setMonth] = useState(thisMonth)
  const firstMonth = (loggedDays(s)[0] ?? s.day).slice(0, 7)
  const move = (n: number) => {
    const d = toDate(month)
    d.setMonth(d.getMonth() + n)
    setMonth(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`)
  }
  return (
    <>
      <header><h1>Progress</h1></header>
      <div className="month">
        <h2>{format(month, { month: 'long', ...(month.slice(0, 4) !== thisMonth.slice(0, 4) && { year: 'numeric' }) })}</h2>
        <div>
          <button aria-label="Previous month" disabled={month <= firstMonth} onClick={() => move(-1)}><CaretLeft weight="bold" size={26} /></button>
          <button aria-label="Next month" disabled={month >= thisMonth} onClick={() => move(1)}><CaretRight weight="bold" size={26} /></button>
        </div>
      </div>
      <Calendar month={month} />
      <h2>Habits</h2>
      <Rates month={month} />
      <h2>Strength</h2>
      <Strength />
    </>
  )
}

/** Shows what was done. A day with nothing logged is just its number. */
function Calendar({ month }: { month: string }) {
  const s = useStore()
  const first = toDate(month)
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const blanks = (first.getDay() + 6) % 7 // weeks start on Monday
  return (
    <div className="tile calendar">
      {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i} aria-hidden="true">{d}</span>)}
      {Array.from({ length: blanks }, (_, i) => <span key={`blank${i}`} />)}
      {Array.from({ length: count }, (_, i) => {
        const day = `${month}-${pad(i + 1)}`
        const colors = habitsOn(s, day).map(h => (isDone(s, h.id, day) ? h.color : null))
        const done = colors.filter(Boolean).length
        return (
          <div key={day} className={`cell ${day === s.day ? 'today' : ''}`} role="img" aria-label={`${format(day, { month: 'long', day: 'numeric' })}${done ? `, ${done} done` : ''}`}>
            {done > 0 && <RingSegments colors={colors} />}
            <b>{i + 1}</b>
          </div>
        )
      })}
    </div>
  )
}

function Rates({ month }: { month: string }) {
  const s = useStore()
  return (
    <ul className="tile rates">
      {habitsOf(s).map(h => {
        const rate = completion(s, h.id, month)
        return (
          <li key={h.id} style={color(h.color)}>
            <h.icon className="icon" weight="fill" />
            <span>{h.name}</span>
            <b>{rate === null ? '–' : `${rate}%`}</b>
            <div className="bar"><i style={{ width: `${rate ?? 0}%` }} /></div>
          </li>
        )
      })}
    </ul>
  )
}

function Strength() {
  const history = strengthHistory(useStore())
  // Most-trained first, so the likeliest lift is already showing.
  const ids = Object.keys(history).sort((a, b) => history[b].length - history[a].length)
  const [picked, setPicked] = useState<string | null>(null)
  const id = picked && history[picked] ? picked : ids[0]
  if (!id) return <div className="tile strength"><p className="none">After your first workout</p></div>
  return (
    <div className="tile strength" style={color(COLORS.cobalt)}>
      <LiftChart key={id} name={liftById(id)?.name ?? id} sessions={history[id]} />
      <div className="pills">
        {ids.map(x => (
          <button key={x} aria-pressed={x === id} onClick={() => setPicked(x)}>{liftById(x)?.name ?? x}</button>
        ))}
      </div>
    </div>
  )
}

const W = 340
const H = 190
const PLOT = { left: 40, right: 326, top: 14, bottom: 160 }

/** Weight over time, or reps for a bodyweight lift. Touch the chart to read any session. */
function LiftChart({ name, sessions }: { name: string; sessions: Session[] }) {
  const [touched, setTouched] = useState<number | null>(null)
  const body = sessions.every(x => x.w === 0)
  const values = sessions.map(x => (body ? x.r : x.w))
  const unit = body ? 'reps' : 'lb'
  const at = sessions[touched ?? sessions.length - 1]
  const shown = touched ?? sessions.length - 1
  const gain = values[values.length - 1] - values[0]

  const step = [1, 2, 5, 10, 20, 50, 100, 200].find(n => (Math.max(...values) - Math.min(...values)) / n <= 3 && (body || n >= 5)) ?? 500
  const low = Math.max(0, Math.floor(Math.min(...values) / step) * step - (gain === 0 && new Set(values).size === 1 ? step : 0))
  const high = Math.max(low + 2 * step, Math.ceil(Math.max(...values) / step) * step)
  const ticks = Array.from({ length: (high - low) / step + 1 }, (_, i) => low + i * step)

  const times = sessions.map(x => toDate(x.day).getTime())
  const span = times[times.length - 1] - times[0]
  const x = (i: number) => (span ? PLOT.left + 10 + ((times[i] - times[0]) / span) * (PLOT.right - PLOT.left - 20) : (PLOT.left + PLOT.right) / 2)
  const y = (v: number) => PLOT.bottom - ((v - low) / (high - low)) * (PLOT.bottom - PLOT.top)
  const date = (i: number) => format(sessions[i].day, { month: 'short', day: 'numeric' })

  function onTouch(e: PointerEvent<SVGSVGElement>) {
    const px = new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse()).x
    let best = 0
    times.forEach((_, i) => { if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i })
    setTouched(best)
  }

  return (
    <>
      <div className="now">
        <b>{body ? `${at.r} reps` : `${at.w} lb × ${at.r}`}</b>
        <span>{touched === null && gain > 0 ? `Up ${gain} ${unit}` : date(shown)}</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" onPointerDown={onTouch} onPointerMove={onTouch}>
        {ticks.map(t => (
          <g key={t}>
            <line x1={PLOT.left} x2={PLOT.right} y1={y(t)} y2={y(t)} stroke="#DDE2E8" />
            <text x={PLOT.left - 8} y={y(t) + 5} textAnchor="end">{t}</text>
          </g>
        ))}
        {touched !== null && <line x1={x(shown)} x2={x(shown)} y1={PLOT.top} y2={PLOT.bottom} stroke="#4A5563" />}
        <polyline points={values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} fill="none" stroke={COLORS.cobalt} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {values.map((v, i) => (values.length <= 20 || i === shown) && (
          <circle key={i} cx={x(i)} cy={y(v)} r={i === shown ? 8 : 5} fill={COLORS.cobalt} stroke="#fff" strokeWidth="2" />
        ))}
        <text x={span ? PLOT.left : (PLOT.left + PLOT.right) / 2} y={H - 6} textAnchor={span ? 'start' : 'middle'}>{date(0)}</text>
        {span > 0 && <text x={PLOT.right} y={H - 6} textAnchor="end">{date(sessions.length - 1)}</text>}
      </svg>
      <div className="sr"><table>
        <caption>{name}</caption>
        <tbody>{sessions.map((x, i) => <tr key={x.day}><th>{date(i)}</th><td>{x.w} lb</td><td>{x.r} reps</td></tr>)}</tbody>
      </table></div>
    </>
  )
}
