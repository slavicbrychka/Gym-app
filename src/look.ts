import { THEMES } from './data/themes'
import { lookOf, themeOf, useStore } from './store'

/** Keeps the page's colors in step with the saved color and light or dark choice, or with the phone on Auto. */
export function startLook() {
  const root = document.documentElement
  const phone = window.matchMedia('(prefers-color-scheme: dark)')
  let shown = ''
  const apply = () => {
    const s = useStore.getState()
    const look = lookOf(s)
    // Claude's viewer marks the page with its own theme, which stands in for the phone's when present.
    const auto = root.dataset.theme ? root.dataset.theme === 'dark' : phone.matches
    const mode = look === 'auto' ? (auto ? 'dark' : 'light') : look
    const next = `${themeOf(s)} ${mode}`
    if (next === shown) return
    shown = next
    const palette = THEMES[themeOf(s)][mode]
    for (const [key, color] of Object.entries(palette)) root.style.setProperty(`--${key}`, color)
    root.style.colorScheme = mode
    root.dataset.look = next
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', palette.bg)
    useStore.setState({ dark: mode === 'dark' })
  }
  apply()
  useStore.subscribe(apply)
  phone.addEventListener?.('change', apply)
  new MutationObserver(apply).observe(root, { attributeFilter: ['data-theme'] })
}
