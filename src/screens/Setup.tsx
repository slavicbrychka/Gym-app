import { useState, type CSSProperties } from 'react'
import { PencilSimple, Plus, Trash } from '@phosphor-icons/react'
import { COLORS, CUSTOM_ICONS } from '../data/habits'
import { AREAS, liftById, LIFTS, SPLITS, WEEK_PATTERNS } from '../data/workouts'
import {
  allHabits, goalOf, lookOf, savedHabits, setCustomHabit, setGoal, setLook, setSplit, setTrainingDays, setWorkoutLifts, splitId,
  toggleHabit, trainingDays, useStore, workoutsOf,
} from '../store'
import { Sheet } from './Sheet'
import { Stepper } from './Stepper'

const color = (c: string) => ({ '--c': c }) as CSSProperties
const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONDAY_FIRST = [1, 2, 3, 4, 5, 6, 0]

export function Setup() {
  const s = useStore()
  const [customId, setCustomId] = useState<string | null>(null)
  const [workoutId, setWorkoutId] = useState<string | null>(null)
  const habits = allHabits(s)
  const tracked = (id: string) => habits.some(h => h.id === id && h.on)
  const goal = goalOf(s)
  const days = trainingDays(s)
  const current = splitId(s)
  const [allSplits, setAllSplits] = useState(false)
  // Splits that suit the chosen number of days, plus whichever is in use. "More" adds the rest below.
  const suits = SPLITS.filter(x => x.suits.includes(days.length) || x.id === current)
  const splits = allSplits ? [...suits, ...SPLITS.filter(x => !suits.includes(x))] : suits

  return (
    <>
      <header><h1>Setup</h1></header>

      <h2>Habits</h2>
      <div className="grid three">
        {habits.map(h => (
          <div key={h.id} className="picked" style={color(h.on ? h.color : 'var(--soft)')}>
            <button className={`tile pick ${h.on ? 'on' : ''}`} aria-pressed={h.on} onClick={() => toggleHabit(h.id)}>
              <h.icon className="icon" weight="fill" />
              {h.name}
            </button>
            {h.custom && (
              <button className={`edit ${h.on ? 'on' : ''}`} style={{ color: h.on ? '#fff' : undefined }} aria-label={`Edit ${h.name}`} onClick={() => setCustomId(h.id)}>
                <PencilSimple weight="bold" size={20} />
              </button>
            )}
          </div>
        ))}
        <button className="tile pick" style={color('var(--ink)')} onClick={() => setCustomId(`custom-${Date.now().toString(36)}`)}>
          <Plus className="icon" weight="bold" />
          Custom
        </button>
      </div>

      {tracked('calories') && (
        <>
          <h2>Calories</h2>
          <div className="grid" style={color(COLORS.tomato)}>
            {(['cut', 'bulk'] as const).map(g => (
              <button key={g} className={`tile choice ${goal === g ? 'on' : ''}`} aria-pressed={goal === g} onClick={() => setGoal(g)}>
                {g === 'cut' ? 'Cutting' : 'Bulking'}
              </button>
            ))}
          </div>
        </>
      )}

      {tracked('gym') && (
        <div className="gym-setup" style={color(COLORS.cobalt)}>
          <h2>Gym days a week</h2>
          <div className="seven">
            {[1, 2, 3, 4, 5, 6, 7].map(n => (
              <button key={n} className={`tile ${days.length === n ? 'on' : ''}`} aria-pressed={days.length === n} aria-label={`${n} days a week`} onClick={() => setTrainingDays(WEEK_PATTERNS[n])}>
                {n}
              </button>
            ))}
          </div>
          <div className="seven">
            {MONDAY_FIRST.map(d => {
              const on = days.includes(d)
              return (
                <button key={d} className={`tile day ${on ? 'on' : ''}`} aria-pressed={on} aria-label={WEEK[d]} onClick={() => setTrainingDays(on ? days.filter(x => x !== d) : [...days, d])}>
                  {WEEK[d].slice(0, 2)}
                </button>
              )
            })}
          </div>

          <h2>Split</h2>
          <div className="stack">
            {splits.map(x => (
              <button key={x.id} className={`tile row ${x.id === current ? 'on' : ''}`} aria-pressed={x.id === current} onClick={() => setSplit(x.id)}>
                <b>{x.name}</b>
                <span>{x.workouts.map(w => w.name).join(', ')}</span>
              </button>
            ))}
            {!allSplits && (
              <button className="more" onClick={() => setAllSplits(true)}><Plus weight="bold" size={22} /> More splits</button>
            )}
          </div>

          <h2>Workouts</h2>
          <div className="stack">
            {workoutsOf(s).map(w => (
              <button key={w.id} className="tile row" aria-label={`Edit ${w.name}`} onClick={() => setWorkoutId(w.id)}>
                <b>{w.name}</b>
                <span>{w.lifts.map(l => liftById(l.id)?.name).join(', ')}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <h2>Look</h2>
      <div className="grid three" style={color(COLORS.cobalt)}>
        {(['auto', 'light', 'dark'] as const).map(l => (
          <button key={l} className={`tile choice ${lookOf(s) === l ? 'on' : ''}`} aria-pressed={lookOf(s) === l} onClick={() => setLook(l)}>
            {l[0].toUpperCase() + l.slice(1)}
          </button>
        ))}
      </div>

      {customId && <CustomSheet id={customId} onClose={() => setCustomId(null)} />}
      {workoutId && <WorkoutSheet id={workoutId} onClose={() => setWorkoutId(null)} />}
    </>
  )
}

function CustomSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const saved = savedHabits(useStore()).find(h => h.id === id)
  const [name, setName] = useState(saved?.name ?? '')
  const [icon, setIcon] = useState(saved?.icon ?? 'star')
  return (
    <Sheet label="Custom habit" color={saved?.color ?? COLORS.violet} title="Custom" onClose={onClose}>
      <input
        id="habit-name" autoFocus maxLength={12} autoComplete="off" enterKeyHint="done" aria-label="Habit name" value={name}
        onChange={e => {
          setName(e.target.value)
          setCustomHabit(id, e.target.value, icon)
        }}
        onKeyDown={e => e.key === 'Enter' && onClose()}
      />
      <div className="pills" style={{ marginTop: 12 }}>
        {Object.entries(CUSTOM_ICONS).map(([key, I]) => (
          <button
            key={key} className="square" aria-label={key} aria-pressed={icon === key}
            onClick={() => {
              setIcon(key)
              setCustomHabit(id, name, key)
            }}
          >
            <I weight="fill" size={30} />
          </button>
        ))}
      </div>
      {saved && (
        <button className="remove" onClick={() => { setCustomHabit(id, '', icon); onClose() }}>
          <Trash weight="fill" size={24} /> Delete
        </button>
      )}
    </Sheet>
  )
}

function WorkoutSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const w = workoutsOf(useStore()).find(x => x.id === id)
  if (!w) return null
  const toggle = (lift: string) => {
    const has = w.lifts.some(l => l.id === lift)
    if (has && w.lifts.length === 1) return // a workout keeps at least one exercise
    setWorkoutLifts(id, has ? w.lifts.filter(l => l.id !== lift) : [...w.lifts, { id: lift, sets: 3 }])
  }
  return (
    <Sheet label={w.name} color={COLORS.cobalt} title={w.name} onClose={onClose}>
      {w.lifts.map(l => {
        const name = liftById(l.id)?.name ?? l.id
        return (
          <div key={l.id} className="sets">
            {name}
            <Stepper
              label={`${name} sets`} text={String(l.sets)} unit="sets"
              step={n => setWorkoutLifts(id, w.lifts.map(x => (x.id === l.id ? { ...x, sets: Math.min(10, Math.max(1, x.sets + n)) } : x)))}
            />
          </div>
        )
      })}
      {AREAS.map(a => (
        <div key={a}>
          <h3>{a}</h3>
          <div className="pills">
            {LIFTS.filter(l => l.area === a).map(l => (
              <button key={l.id} aria-pressed={w.lifts.some(x => x.id === l.id)} onClick={() => toggle(l.id)}>{l.name}</button>
            ))}
          </div>
        </div>
      ))}
    </Sheet>
  )
}
