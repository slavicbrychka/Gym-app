import { useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowsClockwise, Barbell, Check, Minus, NotePencil, Plus, X } from '@phosphor-icons/react'
import { HABITS, SLEEP_RANGES, type Habit } from '../data/sample'
import {
  answer, goalOf, isDone, setNote, stepLift, swapWorkout, todaysWorkout, toggleWorkout, useStore, value,
} from '../store'

const color = (c: string) => ({ '--c': c }) as CSSProperties

export function Today() {
  const day = useStore(s => s.day)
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
        {HABITS.map(h => (
          <HabitTile key={h.id} habit={h} onNote={() => setNoting({ habit: h, day })} />
        ))}
        <WorkoutTile />
      </div>
      {noting && <NoteSheet {...noting} onClose={() => setNoting(null)} />}
    </>
  )
}

/** One segment per habit; each lights up in its habit's color. */
function Ring() {
  const s = useStore()
  const done = HABITS.filter(h => isDone(s, h.id)).length
  const n = HABITS.length
  const seg = 100 / n
  const gap = 5
  return (
    <div className="ring" role="img" aria-label={`${done} of ${n} done`}>
      <svg viewBox="0 0 64 64">
        {HABITS.map((h, i) => (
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

function HabitTile({ habit: h, onNote }: { habit: Habit; onNote: () => void }) {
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
    <section className={`tile habit ${h.kind} ${on ? 'on' : ''}`} style={color(h.color)}>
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

function WorkoutTile() {
  const s = useStore()
  const { workout, done, lifts } = todaysWorkout(s)
  const [open, setOpen] = useState<string | null>(null)
  const gym = HABITS.find(h => h.kind === 'gym')!
  return (
    <section className={`tile workout ${done ? 'on' : ''}`} style={color(gym.color)}>
      <div className="top">
        <Barbell className="icon" weight="fill" />
        <h2>{workout.name}</h2>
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
        {workout.lifts.map(l => {
          const { w, r } = lifts[l.id]
          const isOpen = open === l.id
          return (
            <li key={l.id}>
              <button className="lift" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : l.id)}>
                <span>{l.name}</span>
                <span>{w ? `${w} lb` : 'Body'}</span>
                <span>{l.sets} × {r}</span>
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

function Stepper({ label, text, unit, step }: { label: string; text: string; unit: string; step: (n: number) => void }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button aria-label={`Less ${label}`} onClick={() => step(-1)}><Minus weight="bold" size={22} /></button>
      <span aria-live="polite"><b>{text}</b>{unit}</span>
      <button aria-label={`More ${label}`} onClick={() => step(1)}><Plus weight="bold" size={22} /></button>
    </div>
  )
}

/** Sits at the top of the screen so the phone keyboard never covers it. Saves as you type. */
function NoteSheet({ habit, day, onClose }: { habit: Habit; day: string; onClose: () => void }) {
  const [text, setText] = useState(() => String(useStore.getState().docs[day]?.[`note:${habit.id}`]?.v ?? ''))
  return (
    <div className="backdrop" onClick={onClose} onKeyDown={e => e.key === 'Escape' && onClose()}>
      <div className="sheet" role="dialog" aria-label={`${habit.name} note`} style={color(habit.color)} onClick={e => e.stopPropagation()}>
        <div>
          <habit.icon weight="fill" size={36} />
          <button aria-label="Close" onClick={onClose}><X weight="bold" size={24} /></button>
        </div>
        <textarea
          id="note" autoFocus rows={3} aria-label="Note" value={text}
          onChange={e => {
            setText(e.target.value)
            setNote(day, habit.id, e.target.value)
          }}
        />
      </div>
    </div>
  )
}
