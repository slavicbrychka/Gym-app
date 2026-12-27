import { Fragment, useState } from 'react'
import { Plus } from '@phosphor-icons/react'
import { EFFORTS, MORE_SPORTS, SPORTS, sportById, sportIdFor } from '../data/sports'
import { addedSports, setSport, sportsOf, toggleSport, useStore, value } from '../store'
import { Sheet } from './Sheet'

const COLUMNS = 4
const title = (w: string) => w[0].toUpperCase() + w.slice(1)

/** Tap a sport, then how hard it was. The effort buttons open right under the tapped row. */
export function SportTile() {
  const s = useStore()
  const [open, setOpen] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const sports = sportsOf(s).map(sportById)
  const rows = Array.from({ length: Math.ceil(sports.length / COLUMNS) }, (_, i) => sports.slice(i * COLUMNS, (i + 1) * COLUMNS))
  const full = sports.length % COLUMNS === 0
  return (
    <section className="tile sports" aria-label="Sports">
      {rows.map((row, i) => (
        <Fragment key={i}>
          <div className="sport-grid">
            {row.map(x => {
              const effort = value(s, `sport:${x.id}`) as string | null | undefined
              return (
                <button
                  key={x.id} className={`sport ${effort ? 'on' : ''}`} aria-label={effort ? `${x.name}, ${effort}` : x.name}
                  aria-expanded={open === x.id} onClick={() => setOpen(open === x.id ? null : x.id)}
                >
                  <x.icon className="icon" weight="fill" />
                  <span>{effort ? title(effort) : x.name}</span>
                </button>
              )
            })}
            {!full && i === rows.length - 1 && (
              <button className="sport" aria-label="Add activity" onClick={() => setAdding(true)}>
                <Plus className="icon" weight="bold" />
                <span>Add</span>
              </button>
            )}
          </div>
          {row.some(x => x.id === open) && (
            <div className="efforts">
              {EFFORTS.map(e => (
                <button
                  key={e} aria-pressed={value(s, `sport:${open}`) === e}
                  onClick={() => {
                    setSport(open!, e)
                    setOpen(null)
                  }}
                >
                  {title(e)}
                </button>
              ))}
            </div>
          )}
        </Fragment>
      ))}
      {full && (
        <button className="sport-more" aria-label="Add activity" onClick={() => setAdding(true)}><Plus weight="bold" size={22} /> Add</button>
      )}
      {adding && <AddSheet onAdded={setOpen} onClose={() => setAdding(false)} />}
    </section>
  )
}

/** Adding one goes straight back to Today with its effort buttons open. Tapping an added one takes it off. */
function AddSheet({ onAdded, onClose }: { onAdded: (id: string) => void; onClose: () => void }) {
  const added = addedSports(useStore())
  const [typed, setTyped] = useState('')
  const add = (id: string) => {
    if (!added.includes(id) && !SPORTS.some(x => x.id === id)) toggleSport(id)
    onAdded(id)
    onClose()
  }
  const own = added.filter(id => !MORE_SPORTS.some(x => x.id === id)).map(sportById)
  return (
    <Sheet label="Add activity" title="Add activity" onClose={onClose}>
      <form
        className="own" style={{ margin: '0 0 12px' }}
        onSubmit={e => {
          e.preventDefault()
          const id = sportIdFor(typed, added)
          if (id) add(id)
        }}
      >
        <input id="own-sport" placeholder="Type your own" maxLength={20} autoComplete="off" enterKeyHint="done" aria-label="Your own activity" value={typed} onChange={e => setTyped(e.target.value)} />
        <button aria-label="Add"><Plus weight="bold" size={24} /></button>
      </form>
      <div className="pills">
        {[...own, ...MORE_SPORTS].map(x => {
          const on = added.includes(x.id)
          return (
            <button key={x.id} className="with-icon" aria-pressed={on} onClick={() => (on ? toggleSport(x.id) : add(x.id))}>
              <x.icon weight="fill" size={24} /> {x.name}
            </button>
          )
        })}
      </div>
    </Sheet>
  )
}
