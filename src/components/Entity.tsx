import type { ReactNode } from 'react'
import { LAST_CHECK_LABEL, sourceById } from '../data/sources'
import { Link } from '../router'
import type { Meta } from '../routes'

export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <nav className="crumbs" aria-label="Percorso">
      <ol>
        {items.map((b, i) => (
          <li key={b.path}>{i === items.length - 1 ? <span aria-current="page">{b.name}</span> : <Link to={b.path}>{b.name}</Link>}</li>
        ))}
      </ol>
    </nav>
  )
}

export function SourcesBlock({ ids, extra }: { ids: string[]; extra?: { nome: string; url: string }[] }) {
  const list = ids.map(sourceById).filter(Boolean)
  const n = list.length + (extra?.length ?? 0)
  return (
    <aside className="sources-block" aria-label="Fonti">
      <p>
        <b>Verificato il {LAST_CHECK_LABEL}</b> · {n} {n === 1 ? 'fonte' : 'fonti'}. Rielaborato da noi in italiano; nomi in inglese come nel gioco.{' '}
        <Link to="/fonti">Come verifichiamo i dati</Link>
      </p>
      <ul>
        {list.map((s) => (
          <li key={s!.id}>
            <a href={s!.url} target="_blank" rel="noreferrer noopener">
              {s!.name}
            </a>
            {s!.license ? <small> · {s!.license}</small> : null}
          </li>
        ))}
        {extra?.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noreferrer noopener">
              {s.nome}
            </a>
          </li>
        ))}
      </ul>
    </aside>
  )
}

export function EntityShell({ meta, kicker, title, lead, badges, children, aside }: { meta: Meta; kicker: string; title: string; lead?: string; badges?: ReactNode; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="wrap page entity">
      {meta.breadcrumbs && <Breadcrumbs items={meta.breadcrumbs} />}
      <header className="page-head">
        <p className="kicker">{kicker}</p>
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
        {badges && <div className="meta-row">{badges}</div>}
      </header>
      <div className={aside ? 'entity-grid' : undefined}>
        <div className="entity-body">{children}</div>
        {aside && <aside className="entity-aside">{aside}</aside>}
      </div>
    </div>
  )
}

export function PrevNext({ prev, next }: { prev?: { name: string; path: string }; next?: { name: string; path: string } }) {
  if (!prev && !next) return null
  return (
    <nav className="prevnext" aria-label="Voci vicine">
      {prev ? (
        <Link to={prev.path} rel="prev">
          <small>← Precedente</small>
          {prev.name}
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link to={next.path} rel="next">
          <small>Successiva →</small>
          {next.name}
        </Link>
      ) : (
        <span />
      )}
    </nav>
  )
}
