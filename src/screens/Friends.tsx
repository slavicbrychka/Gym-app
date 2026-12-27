import { useEffect, useState } from 'react'
import { CaretLeft, Check, ShareNetwork, UserPlus, X } from '@phosphor-icons/react'
import { inviteLink, invitedBy } from '../invite'
import { acceptFriend, askFriend, refresh, removeFriend, useOnline, type Friend, type Me } from '../online'
import { sportById } from '../data/sports'
import { iconOf, percent, sharedDays, trained, weekOf, weekPercent, type SharedDays } from '../share'
import { useStore } from '../store'
import { PickName, SignIn } from './SignIn'
import { Sheet } from './Sheet'

let inviteOpen = !!invitedBy

export function Friends() {
  const { status, me, friends, offline } = useOnline()
  const s = useStore()
  const [openId, setOpenId] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  useEffect(() => { refresh() }, [])
  useEffect(() => {
    if (me && inviteOpen && invitedBy !== me.username) setAdding(true)
    if (me) inviteOpen = false
  }, [me])

  if (status === 'out') return <SignIn />
  if (status === 'in' && !me && !offline) return <PickName />
  if (!me) return <header><h1>Friends</h1><span className="count">{offline ? 'Offline' : ''}</span></header>

  const mine = sharedDays(s)
  const open = openId === me.id ? { ...me, days: mine } : friends.find(f => f.id === openId && f.status === 'friend')
  if (open) return <Week person={open} today={s.day} own={openId === me.id} onBack={() => setOpenId(null)} />

  const asks = friends.filter(f => f.status === 'asks')
  const go = (id: string) => { setOpenId(id); window.scrollTo(0, 0) }
  return (
    <>
      <header><h1>Friends</h1><span className="count">{offline ? 'Offline' : 'Today'}</span></header>
      <div className="stack">
        {asks.map(f => <Ask key={f.id} friend={f} />)}
        <Row name="You" days={mine} today={s.day} onOpen={() => go(me.id)} />
        {friends.filter(f => f.status === 'friend').map(f => <Row key={f.id} name={f.name} days={f.days} today={s.day} onOpen={() => go(f.id)} />)}
        <button className="tile more" onClick={() => setAdding(true)}><UserPlus weight="fill" size={24} /> Add friend</button>
      </div>
      {adding && <AddFriend me={me} sent={friends.filter(f => f.status === 'sent')} onClose={() => setAdding(false)} />}
    </>
  )
}

function Row({ name, days, today, onOpen }: { name: string; days: SharedDays; today: string; onOpen: () => void }) {
  const day = days[today]
  // Before their first tap of the day, show the habits they had last time.
  const last = Object.keys(days).sort().pop()
  const habits = day?.habits ?? (last ? days[last].habits.map(h => ({ ...h, done: false })) : [])
  // No number until something is done, rather than a zero.
  const rate = day?.habits.some(h => h.done) ? percent(day.habits) : null
  return (
    <button className="tile friend" onClick={onOpen}>
      <span className="who">
        <b>{name}</b>
        <span>{trained(day)}</span>
        <em>{rate === null ? '–' : `${rate}%`}</em>
      </span>
      <span className="done-row">
        {habits.map(h => {
          const I = iconOf(h)
          return <i key={h.id} className={h.done ? 'on' : ''} role="img" aria-label={`${h.name}${h.done ? ', done' : ''}`}><I weight="fill" size={28} /></i>
        })}
      </span>
    </button>
  )
}

function Ask({ friend: f }: { friend: Friend }) {
  return (
    <div className="tile ask">
      <span><b>{f.name}</b>@{f.username}</span>
      <button className="no" aria-label={`Turn down ${f.name}`} onClick={() => removeFriend(f.id)}><X weight="bold" size={22} /></button>
      <button className="did" onClick={() => acceptFriend(f.id)}>Accept</button>
    </div>
  )
}

function Week({ person, today, own, onBack }: { person: Me & { days: SharedDays }; today: string; own: boolean; onBack: () => void }) {
  const [sure, setSure] = useState(false)
  const { days } = person
  const week = weekOf(today)
  const rate = weekPercent(days, today)
  const habits = new Map(week.flatMap(d => days[d]?.habits ?? []).map(h => [h.id, h]))
  // Today's workout, or the latest one this week.
  const last = [...week].reverse().find(d => days[d]?.workout)
  const workout = last && days[last].workout
  const weekday = (d: string) => (d === today ? 'Today' : new Date(`${d}T12:00`).toLocaleDateString('en-US', { weekday: 'long' }))
  return (
    <>
      <header className="person">
        <button aria-label="Back" onClick={onBack}><CaretLeft weight="bold" size={28} /></button>
        <h1>{own ? 'You' : person.name}</h1>
        <span className="count">This week <b>{rate === null ? '–' : `${rate}%`}</b></span>
      </header>
      <div className="stack">
        <div className="tile week">
          <div aria-hidden="true"><span /><span />{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <small key={i}>{d}</small>)}</div>
          {[...habits.values()].map(h => {
            const I = iconOf(h)
            const on = week.map(d => days[d]?.habits.find(x => x.id === h.id)?.done)
            return (
              <div key={h.id} role="img" aria-label={`${h.name}, ${on.filter(Boolean).length} days`}>
                <I className="icon" weight="fill" /><span>{h.name}</span>
                {on.map((d, i) => <i key={i} className={d ? 'on' : d === false && week[i] !== today ? 'off' : ''} />)}
              </div>
            )
          })}
        </div>
        {workout && (
          <div className="tile workout">
            <div className="top"><h2>{workout.name}</h2><span className="when">{weekday(last)}</span></div>
            <ul>
              {workout.lifts.map((l, i) => (
                <li key={i} className="lift"><span>{l.name}</span><span>{l.w === undefined ? '' : l.w ? `${l.w} lb` : 'Body'}</span><span>{l.s} × {l.r}</span></li>
              ))}
            </ul>
          </div>
        )}
        {week.flatMap(d => (days[d]?.sports ?? []).map(x => (
          <div key={d + x.id} className="tile row"><b>{sportById(x.id).name}</b><span>{x.effort[0].toUpperCase() + x.effort.slice(1)}, {weekday(d)}</span></div>
        )))}
        {!own && (
          <button className="more" onClick={() => (sure ? removeFriend(person.id).then(onBack) : setSure(true))}>{sure ? `Tap again to remove ${person.name}` : 'Remove friend'}</button>
        )}
      </div>
    </>
  )
}

function AddFriend({ me, sent, onClose }: { me: Me; sent: Friend[]; onClose: () => void }) {
  const [username, setUsername] = useState(invitedBy !== me.username ? invitedBy : '')
  const [result, setResult] = useState<{ text: string; ok: boolean } | null>(null)
  const [copied, setCopied] = useState(false)
  const link = inviteLink(me.username)
  async function invite() {
    try {
      if (navigator.share) return await navigator.share({ url: link })
      await navigator.clipboard.writeText(link)
      setCopied(true)
    } catch {
      /* closed without sharing */
    }
  }
  return (
    <Sheet label="Add friend" title="Add friend" onClose={onClose}>
      <button className="import" onClick={invite}>
        {copied ? <><Check weight="bold" size={24} /> Link copied</> : <><ShareNetwork weight="fill" size={24} /> Send invite link</>}
      </button>
      <form
        className="own" style={{ marginTop: 0 }}
        onSubmit={async e => {
          e.preventDefault()
          if (!username.trim()) return
          const r = await askFriend(username)
          setResult(r)
          if (r.ok) setUsername('')
        }}
      >
        <input id="friend-name" placeholder="Their username" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={21} enterKeyHint="send" aria-label="Their username" value={username} onChange={e => { setUsername(e.target.value); setResult(null) }} />
        <button aria-label="Send request"><UserPlus weight="fill" size={24} /></button>
      </form>
      {result && <p className="result" role="status">{result.text}</p>}
      {sent.length > 0 && (
        <>
          <h3>Waiting</h3>
          {sent.map(f => (
            <div key={f.id} className="waiting">{f.name}<button aria-label={`Take back request to ${f.name}`} onClick={() => removeFriend(f.id)}><X weight="bold" size={20} /></button></div>
          ))}
        </>
      )}
      <h3>You’re @{me.username}</h3>
    </Sheet>
  )
}
