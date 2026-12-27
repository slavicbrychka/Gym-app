import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { startLook } from './look'
import { startOnline } from './online'
import { refreshDay } from './store'
import { startSync } from './sync'
import './index.css'

startLook()
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

startSync().catch(() => {})
startOnline()

setInterval(refreshDay, 60_000)
document.addEventListener('visibilitychange', refreshDay)
// iOS Safari only applies :active styles when a touch listener exists.
document.addEventListener('touchstart', () => {}, { passive: true })
