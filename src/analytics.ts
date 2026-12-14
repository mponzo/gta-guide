/**
 * Analytics opzionale e senza cookie (Umami o Plausible), disattivato finché non si impostano le
 * variabili di build VITE_ANALYTICS_URL e VITE_ANALYTICS_ID. Rispetta Do Not Track e un opt-out locale.
 */
const URL_ = import.meta.env.VITE_ANALYTICS_URL as string | undefined
const ID = import.meta.env.VITE_ANALYTICS_ID as string | undefined
const PROVIDER = (import.meta.env.VITE_ANALYTICS_PROVIDER as string | undefined) ?? 'umami'
const OPT_OUT_KEY = 'leonida:analytics:off'

export const analyticsConfigured = Boolean(URL_ && ID)

export const analyticsOptedOut = () => {
  try {
    return localStorage.getItem(OPT_OUT_KEY) === '1'
  } catch {
    return false
  }
}

export const setAnalyticsOptOut = (off: boolean) => {
  try {
    if (off) localStorage.setItem(OPT_OUT_KEY, '1')
    else localStorage.removeItem(OPT_OUT_KEY)
  } catch {
    /* ignora */
  }
}

let loaded = false

export function initAnalytics() {
  if (loaded || !analyticsConfigured || typeof document === 'undefined') return
  if (navigator.doNotTrack === '1' || analyticsOptedOut()) return
  const s = document.createElement('script')
  s.defer = true
  s.src = URL_!
  if (PROVIDER === 'plausible') s.setAttribute('data-domain', ID!)
  else {
    s.setAttribute('data-website-id', ID!)
    s.setAttribute('data-auto-track', 'false')
    s.setAttribute('data-do-not-track', 'true')
  }
  document.head.appendChild(s)
  loaded = true
  s.onload = () => track(window.location.pathname)
}

export function track(path: string) {
  if (!loaded || PROVIDER === 'plausible') return
  const w = window as unknown as { umami?: { track: (f: (p: Record<string, unknown>) => Record<string, unknown>) => void } }
  w.umami?.track((p) => ({ ...p, url: path, title: document.title }))
}
