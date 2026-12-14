import { useEffect } from 'react'
import { Footer, Nav } from './components/Nav'
import { useReveal } from './hooks/useReveal'
import { useRoute, type Route } from './hooks/useRoute'
import Cheats from './pages/Cheats'
import Home from './pages/Home'
import MapPage from './pages/MapPage'
import Missions from './pages/Missions'
import Trophies from './pages/Trophies'

const titles: Record<Route, string> = {
  home: 'Leonida Guide — Guida italiana a GTA VI',
  trofei: 'Trofei — Leonida Guide',
  missioni: 'Missioni — Leonida Guide',
  mappa: 'Mappa di Leonida — Leonida Guide',
  cheat: 'Cheat code — Leonida Guide',
}

export default function App() {
  const route = useRoute()
  useReveal(route)

  useEffect(() => {
    document.title = titles[route]
  }, [route])

  return (
    <>
      <a className="skip" href="#main">
        Vai al contenuto
      </a>
      <Nav route={route} />
      <main id="main" key={route}>
        {route === 'home' && <Home />}
        {route === 'trofei' && <Trophies />}
        {route === 'missioni' && <Missions />}
        {route === 'mappa' && <MapPage />}
        {route === 'cheat' && <Cheats />}
      </main>
      <Footer />
    </>
  )
}
