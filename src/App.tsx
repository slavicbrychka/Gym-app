import { useState } from 'react'
import { ChartBar, CheckCircle, SlidersHorizontal, UsersThree } from '@phosphor-icons/react'
import { endSweep, useStore } from './store'
import { invitedBy } from './invite'
import { ONLINE, useOnline } from './online'
import { Contours } from './screens/Contours'
import { Today } from './screens/Today'
import { Friends } from './screens/Friends'
import { Progress } from './screens/Progress'
import { Setup } from './screens/Setup'

const TABS = [
  { id: 'today', name: 'Today', icon: CheckCircle },
  ...(ONLINE ? [{ id: 'friends', name: 'Friends', icon: UsersThree }] as const : []),
  { id: 'progress', name: 'Progress', icon: ChartBar },
  { id: 'setup', name: 'Setup', icon: SlidersHorizontal },
] as const

export default function App() {
  const [tab, setTab] = useState<'today' | 'friends' | 'progress' | 'setup'>(ONLINE && invitedBy ? 'friends' : 'today')
  const asking = useOnline(s => s.friends.some(f => f.status === 'asks'))
  const sweep = useStore(s => s.sweep)
  return (
    <>
      <Contours />
      <main>
        {tab === 'today' && <Today />}
        {ONLINE && tab === 'friends' && <Friends />}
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
            {t.id === 'friends' && asking && <i className="badge" role="img" aria-label="New request" />}
          </button>
        ))}
      </nav>
      {sweep && <div className="sweep" onAnimationEnd={endSweep} />}
    </>
  )
}
