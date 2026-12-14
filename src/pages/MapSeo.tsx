import { poiPath } from '../content'
import { poiCats, pois, regions } from '../data/map'
import { Link } from '../router'

export function MapSeo({ compact }: { compact?: boolean }) {
  return (
    <div className="wrap page map-seo">
      <header className="page-head">
        <p className="kicker">Atlante interattivo</p>
        <h1>Mappa di Leonida</h1>
        <p className="lead">
          La mappa di Leonida (base di terzi non ufficiale, risoluzione 1,5 m per pixel) con i luoghi principali e migliaia di marker della comunità (collezionabili, rapine, rifugi, poligoni). Filtri, ricerca, griglia A–M / 1–9, «prossimo più vicino» e progressi salvati sul tuo dispositivo.
        </p>
      </header>
      {!compact && (
        <>
          {regions.map((r) => (
            <section key={r.id}>
              <h2>
                <Link to={`/regioni/${r.id}`}>{r.name}</Link>
              </h2>
              <p className="muted">{r.tagline}</p>
              <div className="link-list">
                {pois
                  .filter((p) => p.region === r.id)
                  .map((p) => (
                    <Link key={p.id} to={poiPath(p)}>
                      {p.name}
                    </Link>
                  ))}
              </div>
            </section>
          ))}
          <section>
            <h2>Categorie</h2>
            <p className="muted">{Object.values(poiCats).map((c) => c.label).join(' · ')}</p>
          </section>
        </>
      )}
    </div>
  )
}
