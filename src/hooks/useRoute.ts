import { useEffect, useState } from 'react'

export type Route = 'home' | 'trofei' | 'missioni' | 'mappa' | 'cheat'

export const routes: { id: Route; label: string; hash: string }[] = [
  { id: 'home', label: 'Home', hash: '#/' },
  { id: 'trofei', label: 'Trofei', hash: '#/trofei' },
  { id: 'missioni', label: 'Missioni', hash: '#/missioni' },
  { id: 'mappa', label: 'Mappa', hash: '#/mappa' },
  { id: 'cheat', label: 'Cheat', hash: '#/cheat' },
]

function parse(): Route {
  const h = window.location.hash.replace(/^#\/?/, '').split(/[/?]/)[0]
  return (routes.find((r) => r.id === h)?.id ?? 'home') as Route
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(parse)
  useEffect(() => {
    const on = () => {
      setRoute(parse())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}
