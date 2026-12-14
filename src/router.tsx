import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type AnchorHTMLAttributes, type ReactNode } from 'react'
import { track } from './analytics'

interface RouterState {
  path: string
  search: string
  navigate: (to: string, opts?: { replace?: boolean }) => void
}

const Ctx = createContext<RouterState>({ path: '/', search: '', navigate: () => {} })

export const normalizePath = (p: string) => {
  const clean = p.split('#')[0].split('?')[0]
  const out = clean.replace(/\/+$/, '')
  return out === '' ? '/' : out
}

function readLocation() {
  return { path: normalizePath(window.location.pathname), search: window.location.search }
}

/* Cambio pagina: dissolvenza in uscita, scambio dei contenuti con scroll azzerato mentre la pagina è invisibile, dissolvenza in entrata. */
const FADE_OUT_MS = 170
const FADE_IN_MS = 280
const motionOk = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches
const jumpToTop = () => window.scrollTo({ top: 0, left: 0, behavior: 'instant' })

export function RouterProvider({ url, children }: { url?: string; children: ReactNode }) {
  const [loc, setLoc] = useState(() => {
    if (url !== undefined) {
      const [p, s = ''] = url.split('?')
      return { path: normalizePath(p), search: s ? `?${s}` : '' }
    }
    return readLocation()
  })

  const locRef = useRef(loc)
  locRef.current = loc
  const timer = useRef(0)
  const clearTimers = () => {
    window.clearTimeout(timer.current)
    document.documentElement.removeAttribute('data-page')
  }

  const swap = useCallback((next: { path: string; search: string }, commit: () => void) => {
    const changed = next.path !== locRef.current.path
    window.clearTimeout(timer.current)
    const apply = () => {
      commit()
      setLoc(next)
      if (changed) {
        jumpToTop()
        track(next.path)
      }
    }
    const root = document.documentElement
    if (!changed || !motionOk()) {
      root.removeAttribute('data-page')
      apply()
      return
    }
    root.setAttribute('data-page', 'out')
    timer.current = window.setTimeout(() => {
      apply()
      root.setAttribute('data-page', 'in')
      timer.current = window.setTimeout(() => root.removeAttribute('data-page'), FADE_IN_MS + 60)
    }, FADE_OUT_MS)
  }, [])

  useEffect(() => {
    const on = () => swap(readLocation(), () => {})
    window.addEventListener('popstate', on)
    return () => {
      window.removeEventListener('popstate', on)
      clearTimers()
    }
  }, [swap])

  const navigate = useCallback(
    (to: string, opts?: { replace?: boolean }) => {
      const [p, s = ''] = to.split('#')[0].split('?')
      const next = { path: normalizePath(p), search: s ? `?${s}` : '' }
      swap(next, () => {
        const cur = readLocation()
        if (opts?.replace) window.history.replaceState(null, '', to)
        else if (next.path !== cur.path || next.search !== cur.search) window.history.pushState(null, '', to)
      })
    },
    [swap],
  )

  const value = useMemo(() => ({ ...loc, navigate }), [loc, navigate])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useRouter = () => useContext(Ctx)

export function Link({ to, children, onClick, ...rest }: { to: string; children: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { navigate } = useRouter()
  return (
    <a
      {...rest}
      href={to}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || rest.target === '_blank') return
        e.preventDefault()
        navigate(to)
      }}
    >
      {children}
    </a>
  )
}
