import { routes, type Route } from '../hooks/useRoute'

const icons: Record<Route, string> = {
  home: 'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-8.5Z',
  trofei: 'M7 4h10v6a5 5 0 0 1-10 0V4Zm-3 1h3v3a3 3 0 0 1-3-3Zm16 0h-3v3a3 3 0 0 0 3-3ZM12 15v4m-4 2h8',
  missioni: 'M5 4h14v16H5V4Zm3 4h8M8 12h8M8 16h5',
  mappa: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14',
  cheat: 'M6 8h12a3 3 0 0 1 3 3v2a3 3 0 0 1-3 3h-2l-2-2h-4l-2 2H6a3 3 0 0 1-3-3v-2a3 3 0 0 1 3-3Zm2 3v2m-1-1h2m6-1h.01m2 2h.01',
}

export function Nav({ route }: { route: Route }) {
  return (
    <>
      <header className={`topbar${route === 'home' ? ' topbar-clear' : ''}`}>
        <a className="brand" href="#/" aria-label="Leonida Guide, home">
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
        </a>
        <nav className="top-links" aria-label="Sezioni">
          {routes.map((r) => (
            <a key={r.id} href={r.hash} className={route === r.id ? 'active' : ''} aria-current={route === r.id ? 'page' : undefined}>
              {r.label}
            </a>
          ))}
        </nav>
      </header>

      <nav className="tabbar" aria-label="Sezioni">
        {routes.map((r) => (
          <a key={r.id} href={r.hash} className={route === r.id ? 'active' : ''} aria-current={route === r.id ? 'page' : undefined}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={icons[r.id]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>{r.label}</span>
          </a>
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
            Guida non ufficiale in italiano a Grand Theft Auto VI. Grand Theft Auto è un marchio di Take-Two Interactive; questo sito è un progetto di fan e non è affiliato a Rockstar Games.
          </p>
        </div>
        <div>
          <p className="foot-h">Fonti</p>
          <ul className="foot-links">
            <li>
              <a href="https://www.rockstargames.com/VI" target="_blank" rel="noreferrer">
                Rockstar Games · GTA VI (ufficiale)
              </a>
            </li>
            <li>
              <a href="https://www.gtabase.com/articles/gta-6/gta-6-achievements-trophies-list-ps5-xbox-series" target="_blank" rel="noreferrer">
                GTABase · lista trofei
              </a>
            </li>
            <li>
              <a href="https://www.vice-atlas.com/briefings/gta6-mission-list/" target="_blank" rel="noreferrer">
                Vice Atlas · lista missioni
              </a>
            </li>
            <li>
              <a href="https://whofinished.com/en/guides/gta-6-cheat-codes" target="_blank" rel="noreferrer">
                Who Finished · cheat code
              </a>
            </li>
            <li>
              <a href="https://www.rockstargames.com/VI/downloads" target="_blank" rel="noreferrer">
                Rockstar · mappa ufficiale di Leonida (© Rockstar Games)
              </a>
            </li>
          </ul>
        </div>
        <div>
          <p className="foot-h">Aggiornamento</p>
          <p className="muted">Dati verificati il 13 dicembre 2026. Le liste di missioni e cheat possono cambiare con le patch: controlla sempre il gioco.</p>
        </div>
      </div>
    </footer>
  )
}
