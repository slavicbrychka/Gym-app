import { useRef, useState, type CSSProperties } from 'react'
import { Check, FileText, PencilSimple, Plus, Trash } from '@phosphor-icons/react'
import { CUSTOM_ICONS } from '../data/habits'
import { THEMES, type ThemeId } from '../data/themes'
import { AREAS, liftById, LIFTS, SPLITS, WEEK_PATTERNS, type Workout } from '../data/workouts'
import { parseLift, parseSplit, writeSplit } from '../splitText'
import {
  allHabits, deleteMySplit, goalOf, lookOf, mySplit, mySplitNow, ownLifts, savedHabits, setCustomHabit, setGoal, setLook, setMySplit, setSplit, setTheme, setTrainingDays, setWorkoutLifts, splitId, themeOf,
  toggleHabit, trainingDays, useStore, workoutsOf,
} from '../store'
import { ONLINE } from '../online'
import { Account } from './Account'
import { Sheet } from './Sheet'
import { Stepper } from './Stepper'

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
  const [writing, setWriting] = useState(false)
  const mine = mySplit(s)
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
          <div key={h.id} className="picked">
            <button className={`tile pick ${h.on ? 'on' : ''}`} aria-pressed={h.on} onClick={() => toggleHabit(h.id)}>
              <h.icon className="icon" weight="fill" />
              {h.name}
            </button>
            {h.custom && (
              <button className={`edit ${h.on ? 'on' : ''}`} aria-label={`Edit ${h.name}`} onClick={() => setCustomId(h.id)}>
                <PencilSimple weight="bold" size={20} />
              </button>
            )}
          </div>
        ))}
        <button className="tile pick" onClick={() => setCustomId(`custom-${Date.now().toString(36)}`)}>
          <Plus className="icon" weight="bold" />
          Custom
        </button>
      </div>

      {tracked('calories') && (
        <>
          <h2>Calories</h2>
          <div className="grid">
            {(['cut', 'bulk'] as const).map(g => (
              <button key={g} className={`tile choice ${goal === g ? 'on' : ''}`} aria-pressed={goal === g} onClick={() => setGoal(g)}>
                {g === 'cut' ? 'Cutting' : 'Bulking'}
              </button>
            ))}
          </div>
        </>
      )}

      {tracked('gym') && (
        <div className="gym-setup">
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
            {mine && (
              <button className={`tile row ${current === 'mine' ? 'on' : ''}`} aria-pressed={current === 'mine'} onClick={() => setSplit('mine')}>
                <b>My split</b>
                <span>{mine.workouts.map(w => w.name).join(', ')}</span>
              </button>
            )}
            <button className="tile row write" onClick={() => setWriting(true)}>
              <PencilSimple className="icon" weight="fill" />
              <b>{mine ? 'Edit my split' : 'Type or import'}</b>
            </button>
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
      <div className="grid three">
        {(['auto', 'light', 'dark'] as const).map(l => (
          <button key={l} className={`tile choice ${lookOf(s) === l ? 'on' : ''}`} aria-pressed={lookOf(s) === l} onClick={() => setLook(l)}>
            {l[0].toUpperCase() + l.slice(1)}
          </button>
        ))}
      </div>
      <div className="grid three swatches">
        {(Object.keys(THEMES) as ThemeId[]).map(id => {
          const p = THEMES[id][s.dark ? 'dark' : 'light']
          const on = themeOf(s) === id
          return (
            <button key={id} className="swatch" aria-pressed={on} style={{ background: p.bg, color: p.ink }} onClick={() => setTheme(id)}>
              <span aria-hidden="true">
                <i style={{ background: p.tile }} />
                <i style={{ background: p.done, color: p.on }}>{on && <Check weight="bold" size={22} />}</i>
                <i style={{ background: p.acc }} />
              </span>
              {THEMES[id].name}
            </button>
          )
        })}
      </div>

      {ONLINE && <Account />}

      {customId && <CustomSheet id={customId} onClose={() => setCustomId(null)} />}
      {writing && <MySplitSheet onClose={() => setWriting(false)} />}
      {workoutId && <WorkoutSheet id={workoutId} onClose={() => setWorkoutId(null)} />}
    </>
  )
}

function CustomSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const saved = savedHabits(useStore()).find(h => h.id === id)
  const [name, setName] = useState(saved?.name ?? '')
  const [icon, setIcon] = useState(saved?.icon ?? 'star')
  return (
    <Sheet label="Custom habit" title="Custom" onClose={onClose}>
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

const EXAMPLE = 'Push\nBench 3x8 135\nOverhead 3x8 85\n\nPull\nRow 3x8 115\nCurl 3x10'

/** One text box for typing or importing a split. Whatever it understands is shown below and saved right away. */
function MySplitSheet({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState(() => writeSplit(mySplitNow(useStore.getState())))
  const [error, setError] = useState('')
  const file = useRef<HTMLInputElement>(null)
  const saved = mySplit(useStore())

  function change(next: string, imported = false) {
    const { workouts, days } = parseSplit(next)
    // A file with nothing usable leaves the current split alone.
    if (imported && !workouts.length) return setError('No workouts in that file')
    setError('')
    setText(next)
    if (workouts.length) setMySplit(workouts, imported ? days : [])
  }

  const understood: Workout[] = parseSplit(text).workouts
  return (
    <Sheet label="My split" title="My split" onClose={onClose}>
      <button className="import" onClick={() => file.current?.click()}><FileText weight="fill" size={26} /> Import file</button>
      <input
        ref={file} id="split-file" type="file" accept=".txt,.md,.csv,text/*" hidden aria-label="Split file"
        onChange={async e => {
          const picked = e.target.files?.[0]
          e.target.value = '' // so picking the same file again works
          if (!picked) return
          if (picked.size > 200_000) return setError('That file is too big')
          try {
            change(await picked.text(), true)
          } catch {
            setError('Couldn’t read that file')
          }
        }}
      />
      {error && <p className="error" role="alert">{error}</p>}
      <textarea
        id="split-text" rows={9} aria-label="My split" placeholder={EXAMPLE} value={text}
        autoCapitalize="sentences" autoCorrect="off" spellCheck={false} onChange={e => change(e.target.value)}
      />
      {understood.map(w => (
        <div key={w.id} className="clue">
          <b>{w.name}</b>
          <ul>
            {w.lifts.map(l => (
              <li key={l.id}>{liftById(l.id)?.name}, {l.sets} sets{l.r ? ` of ${l.r}` : ''}{l.w ? `, ${l.w} lb` : ''}</li>
            ))}
          </ul>
        </div>
      ))}
      {saved && <button className="remove" onClick={() => { deleteMySplit(); onClose() }}><Trash weight="fill" size={24} /> Delete</button>}
    </Sheet>
  )
}

function WorkoutSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const s = useStore()
  const [typed, setTyped] = useState('')
  const w = workoutsOf(s).find(x => x.id === id)
  if (!w) return null
  const toggle = (lift: string) => {
    const has = w.lifts.some(l => l.id === lift)
    if (has && w.lifts.length === 1) return // a workout keeps at least one exercise
    setWorkoutLifts(id, has ? w.lifts.filter(l => l.id !== lift) : [...w.lifts, { id: lift, sets: 3 }])
  }
  const own = ownLifts(s)
  const add = () => {
    const lift = parseLift(typed)
    if (!lift) return
    const { hasNumbers: _, ...planned } = lift
    if (!w.lifts.some(l => l.id.toLowerCase() === planned.id.toLowerCase())) setWorkoutLifts(id, [...w.lifts, planned])
    setTyped('')
  }
  return (
    <Sheet label={w.name} title={w.name} onClose={onClose}>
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
      <form className="own" onSubmit={e => { e.preventDefault(); add() }}>
        <input id="own-lift" placeholder="Type your own" autoComplete="off" enterKeyHint="done" aria-label="Your own exercise" value={typed} onChange={e => setTyped(e.target.value)} />
        <button aria-label="Add exercise"><Plus weight="bold" size={24} /></button>
      </form>
      {own.length > 0 && (
        <div>
          <h3>Mine</h3>
          <div className="pills">
            {own.map(o => <button key={o} aria-pressed={w.lifts.some(x => x.id === o)} onClick={() => toggle(o)}>{liftById(o)?.name}</button>)}
          </div>
        </div>
      )}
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
