import { useState, type FormEvent } from 'react'
import { saveMe, signIn } from '../online'

function useProblem() {
  const [problem, setProblem] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const run = (fn: () => Promise<string | null>) => async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setProblem(await fn())
    setBusy(false)
  }
  return { problem, setProblem, busy, run }
}

export function SignIn() {
  const [isNew, setIsNew] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { problem, setProblem, busy, run } = useProblem()
  const title = isNew ? 'Create account' : 'Sign in'
  return (
    <>
      <header><h1>Friends</h1></header>
      <form className="tile account" onSubmit={run(() => signIn(email.trim(), password, isNew))}>
        <h2>{title}</h2>
        <label>Email<input type="email" name="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label>Password<input type="password" name="password" minLength={isNew ? 8 : undefined} autoComplete={isNew ? 'new-password' : 'current-password'} required value={password} onChange={e => setPassword(e.target.value)} /></label>
        {problem && <p role="alert">{problem}</p>}
        <button className="import" disabled={busy}>{title}</button>
        <button type="button" className="more" onClick={() => { setIsNew(!isNew); setProblem(null) }}>{isNew ? 'I have an account' : 'I’m new here'}</button>
      </form>
    </>
  )
}

/** Asked once, right after making an account. */
export function PickName() {
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const { problem, busy, run } = useProblem()
  return (
    <>
      <header><h1>Friends</h1></header>
      <form className="tile account" onSubmit={run(() => saveMe(username, name))}>
        <h2>About you</h2>
        <label>Name<input name="name" autoComplete="given-name" maxLength={30} required value={name} onChange={e => setName(e.target.value)} /></label>
        <label>Username<input name="username" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={20} required value={username} onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))} /></label>
        {problem && <p role="alert">{problem}</p>}
        <button className="import" disabled={busy}>Done</button>
      </form>
    </>
  )
}
