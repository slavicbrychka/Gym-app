import { lookOf, useStore } from './store'

/** Keeps the page's light or dark look in step with the saved choice, or with the phone on Auto. */
export function startLook() {
  const root = document.documentElement
  const phone = window.matchMedia('(prefers-color-scheme: dark)')
  const apply = () => {
    const look = lookOf(useStore.getState())
    // Claude's viewer marks the page with its own theme, which stands in for the phone's when present.
    const auto = root.dataset.theme ? root.dataset.theme === 'dark' : phone.matches
    const dark = look === 'dark' || (look === 'auto' && auto)
    root.classList.toggle('dark', dark)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#11151B' : '#EEF1F4')
  }
  apply()
  useStore.subscribe(apply)
  phone.addEventListener?.('change', apply)
  new MutationObserver(apply).observe(root, { attributeFilter: ['data-theme'] })
}
