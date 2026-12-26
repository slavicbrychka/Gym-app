/** Rings around a hilltop, each bent a little differently from the last, like the lines on a trail map. */
function hill(cx: number, cy: number, rings: number, seed: number) {
  return Array.from({ length: rings }, (_, k) => {
    const points = Array.from({ length: 72 }, (_, i) => {
      const a = (i / 36) * Math.PI
      const r = (16 + k * 21) * (1 + 0.2 * Math.sin(2 * a + seed + k * 0.09) + 0.11 * Math.sin(3 * a + seed * 2 - k * 0.13) + 0.05 * Math.sin(5 * a + k * 0.2))
      return `${(cx + r * Math.cos(a) * 1.15).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`
    })
    return { d: `M${points.join('L')}Z`, bold: k % 4 === 0 }
  })
}

const LINES = [...hill(300, 60, 14, 1), ...hill(40, 700, 12, 3.4)]

export function Contours() {
  return (
    <svg className="contours" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {LINES.map(l => <path key={l.d} d={l.d} strokeWidth={l.bold ? 2.6 : 1.3} />)}
    </svg>
  )
}
