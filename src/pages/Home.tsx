import { Scene } from '../components/Scene'
import { SourceBadge } from '../components/ui'
import { cheats } from '../data/cheats'
import { pois, regions } from '../data/map'
import { sideMissions, storyMissions } from '../data/missions'
import { trophies } from '../data/trophies'

const stats = [
  { n: trophies.length, l: 'trofei e risultati', h: '#/trofei' },
  { n: storyMissions.length, l: 'missioni della storia', h: '#/missioni' },
  { n: pois.length, l: 'luoghi sulla mappa', h: '#/mappa' },
  { n: cheats.length, l: 'cheat catalogati', h: '#/cheat' },
]

const sections = [
  {
    no: '01',
    title: 'Trofei',
    href: '#/trofei',
    text: `Tutti i ${trophies.length} trofei PS5 e risultati Xbox con grado, Gamerscore e come sbloccarli. Segna ciò che hai fatto: il progresso resta sul tuo dispositivo.`,
  },
  {
    no: '02',
    title: 'Missioni',
    href: '#/missioni',
    text: `I cinque capitoli in ordine (${storyMissions.length} missioni) più ${sideMissions.length} filoni secondari, rapine, attività e raccolte per il 100%.`,
  },
  {
    no: '03',
    title: 'Mappa',
    href: '#/mappa',
    text: 'La Leonida a quadranti: le sei regioni ufficiali, città, parchi, rifugi e luoghi legati ai trofei. Filtra, cerca e apri il dettaglio.',
  },
  {
    no: '04',
    title: 'Cheat code',
    href: '#/cheat',
    text: `I ${cheats.length} cheat con le sequenze sulla croce direzionale note, come inserirli su PS5 e Xbox e cosa sbloccare per averli.`,
  },
]

export default function Home() {
  return (
    <>
      <section className="hero">
        <Scene />
        <div className="hero-copy">
          <p className="hero-eyebrow">Guida italiana a Grand Theft Auto VI</p>
          <h1 className="wordmark">
            <span>Leonida</span>
            <small>Guide</small>
          </h1>
          <p className="hero-line">Trofei, missioni, mappa e cheat per sopravvivere alla notte più luminosa dello stato.</p>
          <div className="hero-cta">
            <a className="btn btn-primary" href="#/mappa">
              Apri la mappa
            </a>
            <a className="btn btn-ghost" href="#/trofei">
              Vai ai trofei
            </a>
          </div>
        </div>
      </section>

      <section className="band">
        <ul className="stats" data-reveal>
          {stats.map((s) => (
            <li key={s.l}>
              <a href={s.h}>
                <strong>{s.n}</strong>
                <span>{s.l}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap">
        <div className="sec-head" data-reveal>
          <p className="kicker">Cosa trovi</p>
          <h2>Quattro strumenti per Leonida</h2>
        </div>
        <ol className="sec-list">
          {sections.map((s) => (
            <li key={s.no} data-reveal>
              <a href={s.href}>
                <span className="no">{s.no}</span>
                <span className="t">{s.title}</span>
                <span className="d">{s.text}</span>
                <span className="go" aria-hidden="true">
                  →
                </span>
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap">
        <div className="sec-head" data-reveal>
          <p className="kicker">Il territorio</p>
          <h2>Sei regioni, un solo stato</h2>
          <p className="lead">Leonida è la Florida immaginaria di Rockstar. Questi sono i sei territori nominati dalla mappa ufficiale.</p>
        </div>
        <ul className="region-strip" data-reveal>
          {regions.map((r) => (
            <li key={r.id} style={{ ['--rc' as string]: r.color }}>
              <a href={`#/mappa?r=${r.id}`}>
                <b>{r.name}</b>
                <span>{r.tagline}</span>
                <em>Quadrante {r.squares}</em>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap">
        <div className="sec-head" data-reveal>
          <p className="kicker">Trasparenza</p>
          <h2>Come leggere le etichette</h2>
          <p className="lead">
            GTA VI è uscito il 19 novembre 2026 su PS5 e Xbox Series X|S. Rockstar non ha pubblicato liste complete di trofei, missioni e cheat: le abbiamo compilate da ciò che il gioco mostra e da testate che lo hanno giocato. Ogni dato porta un&apos;etichetta.
          </p>
        </div>
        <dl className="legend-list" data-reveal>
          <div>
            <dt>
              <SourceBadge kind="ufficiale" />
            </dt>
            <dd>Confermato da Rockstar: sito ufficiale, mappa ufficiale scaricabile, trailer e schede dei personaggi.</dd>
          </div>
          <div>
            <dt>
              <SourceBadge kind="gioco" />
            </dt>
            <dd>Rilevato nel gioco uscito e riportato da più testate o database. Non è una comunicazione di Rockstar.</dd>
          </div>
          <div>
            <dt>
              <SourceBadge kind="segnalato" />
            </dt>
            <dd>Una sola fonte, o dati ancora contestati. Meglio provarli su un salvataggio separato.</dd>
          </div>
        </dl>
        <p className="muted small-note" data-reveal>
          Nomi di trofei, missioni e cheat sono lasciati in inglese come nel gioco; descrizioni e consigli sono tradotti e riassunti da noi. Le posizioni sulla mappa sono stilizzate: i quadranti (es. G7) sono quelli della mappa ufficiale.
        </p>
      </section>
    </>
  )
}
