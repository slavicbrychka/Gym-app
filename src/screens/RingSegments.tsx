/** One segment per habit, shown only for the ones that were done. */
export function RingSegments({ done }: { done: boolean[] }) {
  const seg = 100 / done.length
  const gap = Math.min(5, seg * 0.3)
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      {done.map((d, i) => d && (
        <circle
          key={i} cx="32" cy="32" r="27" pathLength={100}
          strokeDasharray={`${seg - gap} ${100 - seg + gap}`} strokeDashoffset={-(i * seg + gap / 2)}
        />
      ))}
    </svg>
  )
}
