import { createContext, useCallback, useContext, useEffect, useMemo, useState, type AnchorHTMLAttributes, type ReactNode } from 'react'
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

export function RouterProvider({ url, children }: { url?: string; children: ReactNode }) {
  const [loc, setLoc] = useState(() => {
    if (url !== undefined) {
      const [p, s = ''] = url.split('?')
      return { path: normalizePath(p), search: s ? `?${s}` : '' }
    }
    return readLocation()
  })

  useEffect(() => {
    const on = () => setLoc(readLocation())
    window.addEventListener('popstate', on)
    return () => window.removeEventListener('popstate', on)
  }, [])

  const navigate = useCallback((to: string, opts?: { replace?: boolean }) => {
    const [p, s = ''] = to.split('#')[0].split('?')
    const next = { path: normalizePath(p), search: s ? `?${s}` : '' }
    const cur = readLocation()
    if (opts?.replace) window.history.replaceState(null, '', to)
    else if (next.path !== cur.path || next.search !== cur.search) window.history.pushState(null, '', to)
    setLoc(next)
    if (next.path !== cur.path) {
      window.scrollTo({ top: 0 })
      track(next.path)
    }
  }, [])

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
