import { useState } from 'react'
import { LockSimple } from '@phosphor-icons/react'
import { deleteAccount, signOut, useOnline } from '../online'
import { habitsOf, hiddenOf, toggleHidden, useStore } from '../store'

/** What friends see, and leaving. Only there when signed in. */
export function Account() {
  const s = useStore()
  const { me } = useOnline()
  const [sure, setSure] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  if (!me) return null
  const hidden = hiddenOf(s)
  const habits = habitsOf(s)
  const gym = habits.some(h => h.id === 'gym') && !hidden.includes('gym')
  const parts = [
    ...habits.map(h => [h.id, h.name]),
    ...(gym ? [['workouts', 'Workouts']] : []),
    ...(gym && !hidden.includes('workouts') ? [['weights', 'Weights']] : []),
    ['sports', 'Sports'],
  ]
  return (
    <>
      <h2>Friends see</h2>
      <div className="tile sees">
        <div className="pills">
          {parts.map(([id, name]) => <button key={id} aria-pressed={!hidden.includes(id)} onClick={() => toggleHidden(id)}>{name}</button>)}
        </div>
        <p><LockSimple weight="fill" size={20} /> Never notes or soreness</p>
      </div>
      <h2>Account</h2>
      <div className="stack">
        <div className="tile row"><b>{me.name}</b><span>@{me.username}</span></div>
        <button className="tile row" onClick={async () => setProblem(await signOut())}><b>Sign out</b></button>
        <button className="tile row write" onClick={async () => (sure ? setProblem(await deleteAccount()) : setSure(true))}><b>{sure ? 'Tap again to delete' : 'Delete account'}</b></button>
        {problem && <p className="error" role="alert">{problem}</p>}
      </div>
    </>
  )
}
