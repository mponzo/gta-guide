import { Link, useRouter } from '../router'

type Route = 'home' | 'trofei' | 'missioni' | 'mappa' | 'cheat' | 'wiki'

const routes: { id: Route; label: string; path: string }[] = [
  { id: 'home', label: 'Home', path: '/' },
  { id: 'trofei', label: 'Trofei', path: '/trofei' },
  { id: 'missioni', label: 'Missioni', path: '/missioni' },
  { id: 'mappa', label: 'Mappa', path: '/mappa' },
  { id: 'cheat', label: 'Cheat', path: '/cheat' },
  { id: 'wiki', label: 'Wiki', path: '/wiki' },
]

export const sectionOf = (path: string): Route | null => {
  if (path === '/') return 'home'
  const first = path.split('/')[1]
  if (first === 'trofei' || first === 'roadmap-platino') return 'trofei'
  if (first === 'missioni') return 'missioni'
  if (first === 'mappa' || first === 'luoghi' || first === 'regioni') return 'mappa'
  if (first === 'cheat') return 'cheat'
  if (first === 'wiki') return 'wiki'
  return null
}

const icons: Record<Route, string> = {
  home: 'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-8.5Z',
  trofei: 'M7 4h10v6a5 5 0 0 1-10 0V4Zm-3 1h3v3a3 3 0 0 1-3-3Zm16 0h-3v3a3 3 0 0 0 3-3ZM12 15v4m-4 2h8',
  missioni: 'M5 4h14v16H5V4Zm3 4h8M8 12h8M8 16h5',
  mappa: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14',
  wiki: 'M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Zm3 4h6M8 12h6',
  cheat: 'M6 8h12a3 3 0 0 1 3 3v2a3 3 0 0 1-3 3h-2l-2-2h-4l-2 2H6a3 3 0 0 1-3-3v-2a3 3 0 0 1 3-3Zm2 3v2m-1-1h2m6-1h.01m2 2h.01',
}

export function Nav({ onSearch }: { onSearch: () => void }) {
  const { path } = useRouter()
  const route = sectionOf(path)
  return (
    <>
      <header className={`topbar${path === '/' ? ' topbar-clear' : ''}`}>
        <Link className="brand" to="/" aria-label="Leonida Guide, home">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <defs>
              <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffb347" />
                <stop offset="1" stopColor="#ff3d7f" />
              </linearGradient>
            </defs>
            <circle cx="32" cy="28" r="18" fill="url(#bg)" />
            <path d="M6 40h52v4H6zM12 47h40v3H12zM19 53h26v2H19z" fill="#19e3d1" />
          </svg>
          <span>
            Leonida<b>Guide</b>
          </span>
        </Link>
        <div className="top-right">
          <nav className="top-links" aria-label="Sezioni">
            {routes.map((r) => (
              <Link key={r.id} to={r.path} className={route === r.id ? 'active' : ''} aria-current={route === r.id ? 'page' : undefined}>
                {r.label}
              </Link>
            ))}
          </nav>
          <button type="button" className="search-btn" onClick={onSearch} aria-label="Cerca nel sito (Ctrl o Comando + K)">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M15.5 15.5 21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span className="sr-only-mobile">Cerca</span>
          </button>
        </div>
      </header>

      <nav className="tabbar" aria-label="Sezioni">
        {routes.slice(0, 5).map((r) => (
          <Link key={r.id} to={r.path} className={route === r.id ? 'active' : ''} aria-current={route === r.id ? 'page' : undefined}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={icons[r.id]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>{r.label}</span>
          </Link>
        ))}
      </nav>
    </>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-in">
        <div>
          <p className="foot-brand">
            Leonida<b>Guide</b>
          </p>
          <p className="muted">
            Guida non ufficiale in italiano a Grand Theft Auto VI. Grand Theft Auto è un marchio di Take-Two Interactive; questo sito è un progetto di fan, senza pubblicità e non affiliato a Rockstar Games. La mappa si basa sulla mappa ufficiale di
            Leonida © Rockstar Games / Take-Two, usata a fini non commerciali e rimovibile su richiesta.
          </p>
        </div>
        <div>
          <p className="foot-h">Sezioni</p>
          <ul className="foot-links">
            <li>
              <Link to="/trofei">Trofei</Link> · <Link to="/roadmap-platino">Roadmap al Platino</Link>
            </li>
            <li>
              <Link to="/missioni">Missioni</Link> · <Link to="/mappa">Mappa</Link>
            </li>
            <li>
              <Link to="/cheat">Cheat</Link> · <Link to="/wiki">Wiki</Link>
            </li>
            <li>
              <Link to="/progressi">Backup dei progressi</Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="foot-h">Trasparenza</p>
          <ul className="foot-links">
            <li>
              <Link to="/fonti">Fonti, metodo e licenze</Link>
            </li>
            <li>
              <Link to="/novita">Novità</Link> · <Link to="/privacy">Privacy</Link>
            </li>
          </ul>
          <p className="muted">Dati verificati il 14 dicembre 2026. Dataset aperti: Open GTA 6 Map e gtadb.org, CC BY 4.0.</p>
        </div>
      </div>
    </footer>
  )
}
