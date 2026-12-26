import type { CSSProperties } from 'react'

/** One segment per habit; each lights up in its habit's color. The rest show a gray track, or nothing. */
export function RingSegments({ colors, track = false }: { colors: (string | null)[]; track?: boolean }) {
  const seg = 100 / colors.length
  const gap = Math.min(5, seg * 0.3)
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      {colors.map((c, i) => (c || track) && (
        <circle className={c ? '' : 'track'}
          key={i} cx="32" cy="32" r="27" pathLength={100} style={{ '--c': c ?? undefined } as CSSProperties}
          strokeDasharray={`${seg - gap} ${100 - seg + gap}`} strokeDashoffset={-(i * seg + gap / 2)}
        />
      ))}
    </svg>
  )
}
