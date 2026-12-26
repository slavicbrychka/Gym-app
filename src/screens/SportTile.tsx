import { Fragment, useState, type CSSProperties } from 'react'
import { COLORS } from '../data/habits'
import { EFFORTS, SPORTS } from '../data/sports'
import { setSport, useStore, value } from '../store'

const COLUMNS = 4
const title = (w: string) => w[0].toUpperCase() + w.slice(1)

/** Tap a sport, then how hard it was. The effort buttons open right under the tapped row. */
export function SportTile() {
  const s = useStore()
  const [open, setOpen] = useState<string | null>(null)
  const rows = [SPORTS.slice(0, COLUMNS), SPORTS.slice(COLUMNS)]
  return (
    <section className="tile sports" aria-label="Sports" style={{ '--c': COLORS.cobalt } as CSSProperties}>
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
                  {effort ? title(effort) : x.name}
                </button>
              )
            })}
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
    </section>
  )
}
