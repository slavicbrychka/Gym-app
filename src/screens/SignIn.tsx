import { useState, type FormEvent } from 'react'
import { resetPassword, saveMe, sendCode, signIn, stopReset } from '../online'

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
  const [forgot, setForgot] = useState(false)
  if (forgot) return <Forgot start={email} onBack={() => setForgot(false)} />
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
        {!isNew && <button type="button" className="more" onClick={() => { setForgot(true); setProblem(null) }}>Forgot password</button>}
      </form>
    </>
  )
}

/** Asks for the email, then for the code sent to it along with a new password. */
function Forgot({ start, onBack }: { start: string; onBack: () => void }) {
  const [email, setEmail] = useState(start)
  const [sent, setSent] = useState(false)
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const { problem, setProblem, busy, run } = useProblem()
  const send = async () => {
    const failed = await sendCode(email.trim())
    if (!failed) setSent(true)
    return failed
  }
  const back = async () => {
    await stopReset()
    setProblem(null)
    if (sent) setSent(false)
    else onBack()
  }
  return (
    <>
      <header><h1>Friends</h1></header>
      <form key={String(sent)} className="tile account" onSubmit={run(sent ? () => resetPassword(email.trim(), code, password) : send)}>
        <h2>New password</h2>
        {sent ? (
          <>
            <p role="status">If {email.trim()} has an account, we emailed it a code.</p>
            <label>Code<input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={10} required value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} /></label>
            <label>New password<input type="password" name="password" minLength={8} autoComplete="new-password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
          </>
        ) : (
          <label>Email<input type="email" name="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
        )}
        {problem && <p role="alert">{problem}</p>}
        <button className="import" disabled={busy}>{sent ? 'Save and sign in' : 'Email me a code'}</button>
        <button type="button" className="more" onClick={back}>Back</button>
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
