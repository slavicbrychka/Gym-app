import { useState } from 'react'
import { ChartBar, CheckCircle, SlidersHorizontal } from '@phosphor-icons/react'
import { endSweep, useStore } from './store'
import { Contours } from './screens/Contours'
import { Today } from './screens/Today'
import { Progress } from './screens/Progress'
import { Setup } from './screens/Setup'

const TABS = [
  { id: 'today', name: 'Today', icon: CheckCircle },
  { id: 'progress', name: 'Progress', icon: ChartBar },
  { id: 'setup', name: 'Setup', icon: SlidersHorizontal },
] as const

export default function App() {
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('today')
  const sweep = useStore(s => s.sweep)
  return (
    <>
      <Contours />
      <main>
        {tab === 'today' && <Today />}
        {tab === 'setup' && <Setup />}
        {tab === 'progress' && <Progress />}
      </main>
      <nav>
        {TABS.map(t => (
          <button
            key={t.id}
            aria-current={tab === t.id ? 'page' : undefined}
            onClick={() => {
              setTab(t.id)
              window.scrollTo(0, 0)
            }}
          >
            <t.icon weight="fill" size={28} />
            {t.name}
          </button>
        ))}
      </nav>
      {sweep && <div className="sweep" onAnimationEnd={endSweep} />}
    </>
  )
}
