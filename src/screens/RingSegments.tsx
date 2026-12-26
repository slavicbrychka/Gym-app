/** One segment per habit; each lights up in its habit's color. Null leaves a gap. */
export function RingSegments({ colors }: { colors: (string | null)[] }) {
  const seg = 100 / colors.length
  const gap = Math.min(5, seg * 0.3)
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      {colors.map((c, i) => c && (
        <circle
          key={i} cx="32" cy="32" r="27" pathLength={100} style={{ stroke: c }}
          strokeDasharray={`${seg - gap} ${100 - seg + gap}`} strokeDashoffset={-(i * seg + gap / 2)}
        />
      ))}
    </svg>
  )
}
