import { useState, type CSSProperties, type MouseEvent } from 'react'
import { PersonArmsSpread } from '@phosphor-icons/react'
import { CLUES, SPOT_NAMES, type Spot } from '../data/body'
import { BACK, CENTER, FRONT, HEAD, OUTLINE, REACH, VIEW_BOX, type Muscles } from '../data/figure'
import { COLORS } from '../data/habits'
import { liftById } from '../data/workouts'
import { soreSpots, toggleSore, unexplainedSoreness, useStore, value } from '../store'
import { Sheet } from './Sheet'

export function SoreTile() {
  const sore = soreSpots(useStore())
  const [open, setOpen] = useState(false)
  return (
    <>
      <button className={`tile sore ${sore.length ? 'on' : ''}`} style={{ '--c': COLORS.cobalt } as CSSProperties} onClick={() => setOpen(true)}>
        <PersonArmsSpread className="icon" weight="fill" />
        <b>Sore</b>
        <span>{sore.map(x => SPOT_NAMES[x]).join(', ')}</span>
      </button>
      {open && <SoreSheet onClose={() => setOpen(false)} />}
    </>
  )
}

function SoreSheet({ onClose }: { onClose: () => void }) {
  const odd = unexplainedSoreness(useStore())
  return (
    <Sheet label="Sore" color={COLORS.cobalt} title="Sore" onClose={onClose}>
      <div className="bodies">
        <div>Front<Body muscles={FRONT} side="front" /></div>
        <div>Back<Body muscles={BACK} side="back" /></div>
      </div>
      <div aria-live="polite">
        {odd.map(({ spot, formLift }) => (
          <div key={spot} className="clue">
            <b>{SPOT_NAMES[spot]}: not from recent training?</b>
            <ul>
              {formLift && <li>Maybe form on {liftById(formLift)?.name}: {CLUES[spot].form}</li>}
              <li>Maybe {CLUES[spot].outside}</li>
              <li>Maybe a workout or sport you didn’t log</li>
            </ul>
          </div>
        ))}
      </div>
    </Sheet>
  )
}

function Body({ muscles, side }: { muscles: Muscles; side: string }) {
  const s = useStore()

  // Picks the muscle under the finger, or the nearest one, so narrow arms and shins are still easy to hit.
  function onTap(e: MouseEvent<SVGSVGElement>) {
    const svg = e.currentTarget
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse())
    const x = CENTER + Math.abs(p.x - CENTER) // shapes are drawn on the right half and mirrored
    let best = (e.target as Element).closest<SVGElement>('[data-spot]')?.dataset.spot
    let nearest = REACH
    if (!best) {
      for (const path of svg.querySelectorAll<SVGPathElement>('[data-spot] .half:first-child path')) {
        const length = path.getTotalLength()
        for (let at = 0; at < length; at += 4) {
          const q = path.getPointAtLength(at)
          const d = Math.hypot(q.x - x, q.y - p.y)
          if (d < nearest) [nearest, best] = [d, path.closest<SVGElement>('[data-spot]')!.dataset.spot]
        }
      }
    }
    if (best) toggleSore(best as Spot)
  }

  return (
    <svg viewBox={VIEW_BOX} onMouseDown={e => e.preventDefault()} onClick={onTap}>
      <g className="outline"><Halves paths={[OUTLINE]} /><path d={HEAD} /></g>
      {(Object.entries(muscles) as [Spot, string[]][]).map(([spot, paths]) => (
        <g
          key={spot} data-spot={spot} role="button" tabIndex={0} aria-label={`${SPOT_NAMES[spot]}, ${side}`}
          aria-pressed={!!value(s, `sore:${spot}`)}
          onKeyDown={e => {
            if (e.key !== 'Enter' && e.key !== ' ') return
            e.preventDefault()
            toggleSore(spot)
          }}
        >
          <Halves paths={paths} />
        </g>
      ))}
    </svg>
  )
}

function Halves({ paths }: { paths: string[] }) {
  const half = paths.map(d => <path key={d} d={d} />)
  return (
    <>
      <g className="half">{half}</g>
      <g className="half" transform={`translate(${2 * CENTER} 0) scale(-1 1)`}>{half}</g>
    </>
  )
}
