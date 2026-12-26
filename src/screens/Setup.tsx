import { goalOf, setGoal, useStore } from '../store'
import { COLORS } from '../data/sample'

export function Setup() {
  const goal = useStore(goalOf)
  return (
    <>
      <header><h1>Setup</h1></header>
      <h2>Calories</h2>
      <div className="grid" style={{ '--c': COLORS.tomato } as React.CSSProperties}>
        {(['cut', 'bulk'] as const).map(g => (
          <button key={g} className={`tile choice ${goal === g ? 'on' : ''}`} aria-pressed={goal === g} onClick={() => setGoal(g)}>
            {g === 'cut' ? 'Cutting' : 'Bulking'}
          </button>
        ))}
      </div>
    </>
  )
}
