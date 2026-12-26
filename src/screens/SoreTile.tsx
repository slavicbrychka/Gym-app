import { useState, type CSSProperties, type MouseEvent } from 'react'
import { PersonArmsSpread } from '@phosphor-icons/react'
import { CLUES, SPOT_NAMES, type Spot } from '../data/body'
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
        <div>Front<Body shapes={FRONT} side="front" /></div>
        <div>Back<Body shapes={BACK} side="back" /></div>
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

// ---- Body map ----

const WIDTH = 140
const HEIGHT = 262
const MARGIN = 20
/** x, y, width, height, corner radius. Shapes right of center are mirrored to the left. */
type Box = [number, number, number, number, number]
type Shapes = [Spot | null, Box][]

const HEAD: Shapes = [[null, [56, 2, 28, 31, 14]]]
const LIMBS: Shapes = [
  ['shoulders', [92, 47, 23, 23, 10]],
  ['forearms', [100, 107, 17, 36, 8]],
  [null, [101, 145, 15, 15, 7]],
  [null, [73, 248, 21, 11, 5]],
]
const FRONT: Shapes = [
  ...HEAD, [null, [62, 34, 16, 13, 5]], ...LIMBS,
  ['chest', [71, 49, 20, 30, 8]],
  ['biceps', [98, 72, 18, 33, 8]],
  ['abs', [71, 81, 19, 39, 7]],
  ['quads', [71, 123, 24, 54, 10]],
  ['knees', [73, 179, 20, 18, 8]],
  ['shins', [74, 199, 18, 47, 8]],
]
const BACK: Shapes = [
  ...HEAD, ['neck', [61, 34, 18, 14, 5]], ...LIMBS,
  ['upper_back', [71, 50, 20, 38, 8]],
  ['triceps', [98, 72, 18, 33, 8]],
  ['lower_back', [71, 90, 19, 28, 7]],
  ['glutes', [71, 121, 24, 26, 10]],
  ['hamstrings', [71, 149, 23, 46, 9]],
  ['calves', [73, 197, 20, 49, 9]],
]

const mirrored = ([x, y, w, h, r]: Box): Box[] => (x > WIDTH / 2 ? [[x, y, w, h, r], [WIDTH - x - w, y, w, h, r]] : [[x, y, w, h, r]])

function Body({ shapes, side }: { shapes: Shapes; side: string }) {
  const s = useStore()

  // Picks the spot nearest the finger, so narrow arms and shins are still easy to hit.
  function onTap(e: MouseEvent<SVGSVGElement>) {
    const svg = e.currentTarget
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse())
    let best: { spot: Spot; d: number } | null = null
    for (const [spot, box] of shapes) {
      if (!spot) continue
      for (const [x, y, w, h] of mirrored(box)) {
        const d = Math.hypot(Math.max(x - p.x, 0, p.x - x - w), Math.max(y - p.y, 0, p.y - y - h))
        if (d < 16 && (!best || d < best.d)) best = { spot, d }
      }
    }
    if (best) toggleSore(best.spot)
  }

  return (
    <svg viewBox={`${MARGIN} 0 ${WIDTH - 2 * MARGIN} ${HEIGHT}`} onMouseDown={e => e.preventDefault()} onClick={onTap}>
      {shapes.map(([spot, box], i) => {
        const rects = mirrored(box).map(([x, y, w, h, r]) => <rect key={x} className={spot ? '' : 'rest'} x={x} y={y} width={w} height={h} rx={r} />)
        if (!spot) return <g key={i}>{rects}</g>
        return (
          <g
            key={i} role="button" tabIndex={0} aria-label={`${SPOT_NAMES[spot]}, ${side}`} aria-pressed={!!value(s, `sore:${spot}`)}
            onKeyDown={e => {
              if (e.key !== 'Enter' && e.key !== ' ') return
              e.preventDefault()
              toggleSore(spot)
            }}
          >
            {rects}
          </g>
        )
      })}
    </svg>
  )
}
