import { useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowsClockwise, Barbell, Check, Couch, NotePencil } from '@phosphor-icons/react'
import { COLORS, SLEEP_RANGES, type Habit } from '../data/habits'
import {
  answer, goalOf, habitsOf, isDone, isRestDay, setNote, stepLift, swapWorkout, todaysHabits, todaysWorkout,
  toggleWorkout, trainToday, useStore, value,
} from '../store'
import { SoreTile } from './SoreTile'
import { SportTile } from './SportTile'
import { Sheet } from './Sheet'
import { Stepper } from './Stepper'

const color = (c: string) => ({ '--c': c }) as CSSProperties

export function Today() {
  const s = useStore()
  const day = s.day
  const habits = habitsOf(s)
  // With an odd number of half-width tiles, the last one takes the full row.
  const wide = habits.filter(h => h.kind !== 'sleep').length % 2 ? habits[habits.length - 1].id : null
  const [noting, setNoting] = useState<{ habit: Habit; day: string } | null>(null)
  const [y, m, d] = day.split('-').map(Number)
  const weekday = new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'long' })
  return (
    <>
      <header>
        <h1>{weekday}</h1>
        <Ring />
      </header>
      <div className="grid">
        {habits.map(h => (
          <HabitTile key={h.id} habit={h} wide={h.id === wide} onNote={() => setNoting({ habit: h, day })} />
        ))}
        {habits.some(h => h.kind === 'gym') && (isRestDay(s) ? <RestTile /> : <WorkoutTile />)}
        <SportTile key={day} />
        <SoreTile />
      </div>
      {noting && <NoteSheet {...noting} onClose={() => setNoting(null)} />}
    </>
  )
}

/** One segment per habit; each lights up in its habit's color. */
function Ring() {
  const s = useStore()
  const habits = todaysHabits(s)
  const done = habits.filter(h => isDone(s, h.id)).length
  const n = habits.length
  const seg = 100 / n
  const gap = Math.min(5, seg * 0.3)
  return (
    <div className="ring" role="img" aria-label={`${done} of ${n} done`}>
      <svg viewBox="0 0 64 64">
        {habits.map((h, i) => (
          <circle
            key={h.id} cx="32" cy="32" r="27" pathLength={100}
            style={{ stroke: isDone(s, h.id) ? h.color : '#CDD4DC' }}
            strokeDasharray={`${seg - gap} ${100 - seg + gap}`}
            strokeDashoffset={-(i * seg + gap / 2)}
          />
        ))}
      </svg>
      <b>{done}</b>
    </div>
  )
}

function HabitTile({ habit: h, wide, onNote }: { habit: Habit; wide: boolean; onNote: () => void }) {
  const on = useStore(s => isDone(s, h.id))
  const v = useStore(s => value(s, h.id))
  const goal = useStore(goalOf)
  const hasNote = useStore(s => !!value(s, `note:${h.id}`))
  const name = h.kind === 'calories' ? (goal === 'cut' ? 'Cut goal' : 'Bulk goal') : h.name

  let main: ReactNode = null
  let options: ReactNode = null
  if (h.kind === 'sleep') {
    options = SLEEP_RANGES.map(r => (
      <button key={r} aria-pressed={v === r} aria-label={`${r} hours`} onClick={() => answer(h.id, r)}>
        {r.replace('-', '–')}
      </button>
    ))
  } else {
    const onTap = h.kind === 'gym' ? toggleWorkout : () => answer(h.id, h.kind === 'calories' ? 'hit' : true)
    main = <button className="hit" aria-pressed={on} aria-label={name} onClick={onTap} />
  }
  if (h.kind === 'calories') {
    options = (
      <>
        <button aria-pressed={v === 'hit'} onClick={() => answer(h.id, 'hit')}>Hit it</button>
        <button aria-pressed={v === 'missed'} onClick={() => answer(h.id, 'missed')}>Didn’t</button>
      </>
    )
  }

  return (
    <section className={`tile habit ${h.kind} ${wide ? 'wide' : ''} ${on ? 'on' : ''}`} style={color(h.color)}>
      {main}
      <div className="face">
        <h.icon className="icon" weight="fill" />
        <span className="name">{name}</span>
      </div>
      {options && <div className="options">{options}</div>}
      <button className="note" aria-label={`${name} note`} onClick={onNote}>
        <NotePencil weight={hasNote ? 'fill' : 'bold'} size={22} />
      </button>
    </section>
  )
}

function RestTile() {
  return (
    <section className="tile workout" style={color(COLORS.cobalt)}>
      <div className="top">
        <Couch className="icon" weight="fill" />
        <h2>Rest day</h2>
        <button className="did quiet" onClick={trainToday}>Train</button>
      </div>
    </section>
  )
}

function WorkoutTile() {
  const s = useStore()
  const { name, done, lifts } = todaysWorkout(s)
  const [open, setOpen] = useState<string | null>(null)
  return (
    <section className={`tile workout ${done ? 'on' : ''}`} style={color(COLORS.cobalt)}>
      <div className="top">
        <Barbell className="icon" weight="fill" />
        <h2>{name}</h2>
        {!done && (
          <button className="swap" aria-label="Switch workout" onClick={swapWorkout}>
            <ArrowsClockwise weight="bold" size={24} />
          </button>
        )}
        <button className="did" aria-pressed={done} onClick={toggleWorkout}>
          {done ? <><Check weight="bold" size={24} /> Done</> : 'Did it'}
        </button>
      </div>
      <ul>
        {lifts.map(l => {
          const { w, r } = l
          const isOpen = open === l.id
          return (
            <li key={l.id}>
              <button className="lift" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : l.id)}>
                <span>{l.name}</span>
                <span>{w ? `${w} lb` : 'Body'}</span>
                <span>{l.s} × {r}</span>
              </button>
              {isOpen && (
                <div className="steppers">
                  <Stepper label={`${l.name} weight`} text={w ? String(w) : 'Body'} unit={w ? 'lb' : ''} step={n => stepLift(l.id, n * 5, 0)} />
                  <Stepper label={`${l.name} reps`} text={String(r)} unit="reps" step={n => stepLift(l.id, 0, n)} />
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** Saves as you type. */
function NoteSheet({ habit, day, onClose }: { habit: Habit; day: string; onClose: () => void }) {
  const [text, setText] = useState(() => String(useStore.getState().docs[day]?.[`note:${habit.id}`]?.v ?? ''))
  return (
    <Sheet label={`${habit.name} note`} color={habit.color} title={<habit.icon weight="fill" size={36} />} onClose={onClose}>
      <textarea
        id="note" autoFocus rows={3} aria-label="Note" value={text}
        onChange={e => {
          setText(e.target.value)
          setNote(day, habit.id, e.target.value)
        }}
      />
    </Sheet>
  )
}
