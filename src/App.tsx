import { Suspense, lazy, useEffect, useState } from 'react'
import { Footer, Nav } from './components/Nav'
import { GlobalSearch } from './components/GlobalSearch'
import { MapSeo } from './pages/MapSeo'
import { useReveal } from './hooks/useReveal'
import { applyHead } from './seo'
import { useRouter } from './router'
import { matchRoute, metaFor } from './routes'
import Cheats from './pages/Cheats'
import { CheatPage, PlacePage, RegionPage, SidePage, StoryPage, TrophyPage, WikiIndex, WikiPage } from './pages/Entities'
import Home from './pages/Home'
import { NewsPage, NotFoundPage, PrivacyPage, ProgressPage, RoadmapPage, SearchPage, SourcesPage } from './pages/Info'
import Missions from './pages/Missions'
import Trophies from './pages/Trophies'

const MapPage = lazy(() => import('./pages/MapPage'))

const isServer = typeof window === 'undefined'

function MapLoader() {
  return (
    <div className="map-loading" role="status">
      <MapSeo compact />
      <p className="muted">Carico la mappa…</p>
    </div>
  )
}

export default function App() {
  const { path } = useRouter()
  const match = matchRoute(path)
  const meta = metaFor(match)
  const [searchOpen, setSearchOpen] = useState(false)
  useReveal(path)

  useEffect(() => {
    applyHead(meta)
  }, [meta.title, meta.path])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      } else if (e.key === '/' && !typing && match.name !== 'mappa') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [match.name])

  let page
  switch (match.name) {
    case 'home':
      page = <Home />
      break
    case 'trofei':
      page = <Trophies />
      break
    case 'trofeo':
      page = <TrophyPage slug={match.slug} />
      break
    case 'roadmap':
      page = <RoadmapPage />
      break
    case 'missioni':
      page = <Missions />
      break
    case 'storia':
      page = <StoryPage slug={match.slug} />
      break
    case 'secondaria':
      page = <SidePage slug={match.slug} />
      break
    case 'mappa':
      page = isServer ? (
        <MapSeo />
      ) : (
        <Suspense fallback={<MapLoader />}>
          <MapPage />
        </Suspense>
      )
      break
    case 'luogo':
      page = <PlacePage slug={match.slug} />
      break
    case 'regione':
      page = <RegionPage id={match.id} />
      break
    case 'cheat':
      page = <Cheats />
      break
    case 'cheat-voce':
      page = <CheatPage slug={match.slug} />
      break
    case 'wiki':
      page = <WikiIndex />
      break
    case 'wiki-voce':
      page = <WikiPage slug={match.slug} />
      break
    case 'fonti':
      page = <SourcesPage />
      break
    case 'progressi':
      page = <ProgressPage />
      break
    case 'novita':
      page = <NewsPage />
      break
    case 'privacy':
      page = <PrivacyPage />
      break
    case 'cerca':
      page = <SearchPage />
      break
    default:
      page = <NotFoundPage />
  }

  return (
    <>
      <a className="skip" href="#main">
        Vai al contenuto
      </a>
      <Nav onSearch={() => setSearchOpen(true)} />
      <main id="main" key={path}>
        {page}
      </main>
      <Footer />
      <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}
