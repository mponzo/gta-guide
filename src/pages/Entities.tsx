import { useState } from 'react'
import { EntityShell, PrevNext, SourcesBlock } from '../components/Entity'
import { Medal, SourceBadge, norm } from '../components/ui'
import {
  cheatPath,
  cheatBySlug,
  poiBySlug,
  poiPath,
  regionById,
  regionPath,
  sideBySlug,
  sidePath,
  storyBySlug,
  storyPath,
  trophyBySlug,
  trophyByName,
  trophyPath,
  wikiBySlug,
  wikiPath,
} from '../content'
import { cheats, dirWord, dirGlyph, seqToText } from '../data/cheats'
import { poiCats, pois, regions, type Poi } from '../data/map'
import { chapters, sideMissions, storyMissions } from '../data/missions'
import { gradeMeta, trophies } from '../data/trophies'
import { phaseInfo, rarityLabel, trophyExtras } from '../data/trophyMeta'
import { walkthroughs } from '../data/walkthroughs'
import { noImageNote, wiki, wikiCats, wikiImageCredit, wikiImagePage, type WikiEntry } from '../data/wiki'
import { usePersistedSet } from '../hooks/usePersisted'
import { Link } from '../router'
import { metaFor } from '../routes'

const whoLabel = { Jason: 'Jason', Lucia: 'Lucia', Insieme: 'Jason e Lucia', ND: 'Non indicato' } as const

function DoneToggle({ storeKey, id, labelOn, labelOff }: { storeKey: string; id: string; labelOn: string; labelOff: string }) {
  const set = usePersistedSet(storeKey)
  const on = set.set.has(id)
  return (
    <button type="button" className={`btn btn-sm${on ? ' btn-done' : ''}`} aria-pressed={on} onClick={() => set.toggle(id)}>
      {on ? labelOn : labelOff}
    </button>
  )
}

export function TrophyPage({ slug }: { slug: string }) {
  const t = trophyBySlug(slug)
  const meta = metaFor({ name: 'trofeo', slug })
  const x = trophyExtras(t)
  const i = trophies.indexOf(t)
  const mission = storyMissions.find((m) => m.trophy === t.name)
  const [reveal, setReveal] = useState(false)
  const masked = t.hidden && !reveal
  return (
    <EntityShell
      meta={meta}
      kicker={`Trofeo · ${gradeMeta[t.grade].label}`}
      title={t.name}
      lead={masked ? 'Trofeo segreto: la descrizione può contenere spoiler.' : t.desc}
      badges={
        <>
          <Medal grade={t.grade} />
          <span className="tag tag-grade">{gradeMeta[t.grade].label}</span>
          <span className="tag">{t.gs} G</span>
          <span className="tag tag-cat">{t.category}</span>
          {t.hidden && <span className="tag">Segreto</span>}
          <SourceBadge kind="gioco" />
        </>
      }
      aside={
        <>
          <section>
            <dl className="facts">
              <div>
                <dt>Fase</dt>
                <dd>{phaseInfo[x.phase].label.split(' · ')[0]}</dd>
              </div>
              <div>
                <dt>Mancabile</dt>
                <dd>{x.missable === 'no' ? 'No' : 'Segnalato, poi smentito'}</dd>
              </div>
              {x.rarity !== undefined && (
                <div>
                  <dt>Rarità PS5</dt>
                  <dd>
                    {x.rarity.toLocaleString('it-IT')}% · {rarityLabel(x.rarity)}
                    <div className="rarity-bar" aria-hidden="true">
                      <i style={{ width: `${Math.max(2, x.rarity)}%` }} />
                    </div>
                  </dd>
                </div>
              )}
              <div>
                <dt>Xbox</dt>
                <dd>{t.grade === 'platino' ? 'Mythic (0 G)' : `${t.gs} G`}</dd>
              </div>
            </dl>
            <p className="muted small-note">Rarità: Exophase, 14 dicembre 2026, giocatori PS5 che sincronizzano il profilo (campione indicativo).</p>
          </section>
          <section>
            <DoneToggle storeKey="leonida:trophies" id={`t${String(i + 1).padStart(2, '0')}`} labelOn="✓ Sbloccato" labelOff="Segna come sbloccato" />
          </section>
        </>
      }
    >
      {masked ? (
        <section>
          <p>Questo trofeo è segreto nel gioco. Rivelare il nome e i consigli può anticipare eventi della storia.</p>
          <p>
            <button type="button" className="btn btn-sm" onClick={() => setReveal(true)}>
              Mostra comunque
            </button>
          </p>
        </section>
      ) : (
        <>
          <section>
            <h2>Come sbloccarlo</h2>
            <p>{t.howTo}</p>
            {x.missableNote && <p className="callout">{x.missableNote}</p>}
          </section>
          <section>
            <h2>Testo originale</h2>
            <p>
              <i>{t.orig}</i>
            </p>
          </section>
          <section>
            <h2>Collegamenti</h2>
            <div className="link-list">
              {mission && <Link to={storyPath(mission)}>Missione: {mission.title}</Link>}
              <Link to="/roadmap-platino">Roadmap al Platino</Link>
              <Link to="/trofei">Tutti i trofei</Link>
            </div>
          </section>
        </>
      )}
      <PrevNext
        prev={i > 0 ? { name: trophies[i - 1].hidden ? 'Trofeo segreto' : trophies[i - 1].name, path: trophyPath(trophies[i - 1]) } : undefined}
        next={i < trophies.length - 1 ? { name: trophies[i + 1].hidden ? 'Trofeo segreto' : trophies[i + 1].name, path: trophyPath(trophies[i + 1]) } : undefined}
      />
      <SourcesBlock ids={['gtabase-trophies', 'gamesradar-trophies', 'pushsquare-trophies', 'exophase']} />
    </EntityShell>
  )
}

function List({ title, items, warn }: { title: string; items?: string[]; warn?: boolean }) {
  if (!items || items.length === 0) return null
  return (
    <section>
      <h2>{title}</h2>
      <ul className={`bullets${warn ? ' warn' : ''}`}>
        {items.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ul>
    </section>
  )
}

export function StoryPage({ slug }: { slug: string }) {
  const m = storyBySlug(slug)
  const meta = metaFor({ name: 'storia', slug })
  const w = walkthroughs[m.n]
  const idx = storyMissions.indexOf(m)
  const ch = chapters.find((c) => c.n === m.chapter)!
  const trophy = m.trophy ? trophyByName(m.trophy) : undefined
  return (
    <EntityShell
      meta={meta}
      kicker={`Capitolo ${m.chapter} · Missione ${m.n} di ${storyMissions.length}`}
      title={m.title}
      lead={m.summary}
      badges={
        <>
          <span className={`tag who-${m.who}`}>{whoLabel[m.who]}</span>
          {m.optional && <span className="tag tag-opt">Opzionale</span>}
          {trophy && <span className="tag tag-trophy">Trofeo</span>}
          {w?.confidenza && <span className="tag">Confidenza: {w.confidenza}</span>}
          <SourceBadge kind="gioco" />
        </>
      }
      aside={
        <>
          <section>
            <dl className="facts">
              <div>
                <dt>Capitolo</dt>
                <dd>
                  {m.chapter} · {ch.setting}
                </dd>
              </div>
              <div>
                <dt>Si gioca come</dt>
                <dd>{whoLabel[m.who]}</dd>
              </div>
              {w?.durata && (
                <div>
                  <dt>Durata</dt>
                  <dd>{w.durata}</dd>
                </div>
              )}
              {trophy && (
                <div>
                  <dt>Trofeo</dt>
                  <dd>
                    <Link to={trophyPath(trophy)}>{trophy.name}</Link>
                  </dd>
                </div>
              )}
            </dl>
          </section>
          <section>
            <DoneToggle storeKey="leonida:missions" id={m.id} labelOn="✓ Completata" labelOff="Segna come completata" />
          </section>
        </>
      }
    >
      {m.note && (
        <section>
          <p className="callout">{m.note}</p>
        </section>
      )}
      {w ? (
        <>
          {w.sblocco && (
            <section>
              <h2>Come si sblocca</h2>
              <p>{w.sblocco}</p>
            </section>
          )}
          {w.obiettivi && w.obiettivi.length > 0 && (
            <section>
              <h2>Passi principali</h2>
              {m.spoiler ? (
                <p className="muted">Per evitare spoiler non riassumiamo gli eventi di questa missione.</p>
              ) : (
                <details className="spoiler-box" open={m.chapter !== 5}>
                  <summary>{m.chapter === 5 ? 'Mostra i passi (finale: spoiler leggeri)' : 'Mostra o nascondi i passi'}</summary>
                  <ol className="steps">
                    {w.obiettivi.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ol>
                </details>
              )}
            </section>
          )}
          <List title="Obiettivi opzionali" items={w.opzionali} />
          <List title="Scelte con conseguenze" items={w.scelte} />
          <List title="Consigli" items={w.consigli} />
          <List title="Attenzione" items={w.errori} warn />
        </>
      ) : (
        <section>
          <p className="muted">Walkthrough completo in preparazione per questa missione.</p>
        </section>
      )}
      <PrevNext
        prev={idx > 0 ? { name: storyMissions[idx - 1].title, path: storyPath(storyMissions[idx - 1]) } : undefined}
        next={idx < storyMissions.length - 1 ? { name: storyMissions[idx + 1].title, path: storyPath(storyMissions[idx + 1]) } : undefined}
      />
      <SourcesBlock ids={['vice-atlas-missions', 'pcgamer-missions', 'gtabase-trophies']} extra={w?.fonti?.map((f) => ({ nome: f.nome, url: f.url }))} />
    </EntityShell>
  )
}

export function SidePage({ slug }: { slug: string }) {
  const m = sideBySlug(slug)
  const meta = metaFor({ name: 'secondaria', slug })
  const trophy = m.trophy ? trophyByName(m.trophy) : undefined
  const idx = sideMissions.indexOf(m)
  return (
    <EntityShell
      meta={meta}
      kicker={`${m.kind}${m.count ? ` · ${m.count}` : ''}`}
      title={m.title}
      lead={m.summary}
      badges={
        <>
          <span className="tag tag-cat">{m.kind}</span>
          {trophy && <span className="tag tag-trophy">Trofeo</span>}
          <SourceBadge kind="gioco" />
        </>
      }
      aside={
        <section>
          <dl className="facts">
            <div>
              <dt>Da</dt>
              <dd>{m.giver}</dd>
            </div>
            <div>
              <dt>Dove</dt>
              <dd>{m.where}</dd>
            </div>
            <div>
              <dt>Si sblocca</dt>
              <dd>{m.unlock}</dd>
            </div>
            {m.hundred && (
              <div>
                <dt>100%</dt>
                <dd>{m.hundred}</dd>
              </div>
            )}
            {trophy && (
              <div>
                <dt>Trofeo</dt>
                <dd>
                  <Link to={trophyPath(trophy)}>{trophy.name}</Link>
                </dd>
              </div>
            )}
          </dl>
        </section>
      }
    >
      {m.steps && (
        <section>
          <h2>Missioni del filone</h2>
          <ol className="steps">
            {m.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </section>
      )}
      <section>
        <h2>Dettagli</h2>
        <p>{m.summary}</p>
        <p>{m.unlock}</p>
      </section>
      <PrevNext
        prev={idx > 0 ? { name: sideMissions[idx - 1].title, path: sidePath(sideMissions[idx - 1]) } : undefined}
        next={idx < sideMissions.length - 1 ? { name: sideMissions[idx + 1].title, path: sidePath(sideMissions[idx + 1]) } : undefined}
      />
      <SourcesBlock ids={['gtabase-trophies', 'vice-atlas-missions']} />
    </EntityShell>
  )
}

export function CheatPage({ slug }: { slug: string }) {
  const c = cheatBySlug(slug)
  const meta = metaFor({ name: 'cheat-voce', slug })
  const idx = cheats.indexOf(c)
  const fav = usePersistedSet('leonida:cheats:fav')
  const id = c.id
  const on = fav.set.has(id)
  return (
    <EntityShell
      meta={meta}
      kicker={`Cheat · ${c.category}`}
      title={c.name}
      lead={c.effect}
      badges={
        <>
          <span className="tag tag-cat">{c.category}</span>
          {c.platforms.map((p) => (
            <span key={p} className="tag tag-plat">
              {p}
            </span>
          ))}
          <SourceBadge kind={c.status === 'segnalato' ? 'segnalato' : 'gioco'} />
        </>
      }
      aside={
        <section>
          <button type="button" className={`btn btn-sm${on ? ' btn-done' : ''}`} aria-pressed={on} onClick={() => fav.toggle(id)}>
            {on ? '★ Nei preferiti' : '☆ Aggiungi ai preferiti'}
          </button>
        </section>
      }
    >
      <section>
        <h2>Codice</h2>
        {c.seq ? (
          <>
            <ol className="dpad-seq" aria-label={`Sequenza: ${c.seq.map((d) => dirWord[d]).join(', ')}`}>
              {c.seq.map((d, i) => (
                <li key={i} className={`dir dir-${d}`}>
                  {dirGlyph[d]}
                </li>
              ))}
            </ol>
            <p className="muted small-note">In testo: {seqToText(c.seq)}. Stessa sequenza su PS5 e Xbox Series.</p>
          </>
        ) : (
          <p>Sequenza non ancora nota: nessun codice è stato confermato da più fonti.</p>
        )}
        {c.note && <p className="callout">{c.note}</p>}
      </section>
      <section>
        <h2>Come inserirlo</h2>
        <ol className="steps">
          <li>Finisci la storia: prima nessun cheat funziona.</li>
          <li>Tira fuori il telefono con Su sulla croce, poi tieni L1 e premi R1 (PS5) oppure LB e RB (Xbox).</li>
          <li>Digita la sequenza con la sola croce direzionale.</li>
        </ol>
        <p className="callout">Con un cheat attivo trofei, risultati e salvataggi sono disattivati finché non esci e carichi un salvataggio precedente.</p>
      </section>
      <section>
        <h2>Sblocco</h2>
        <p>{c.unlock}</p>
      </section>
      <PrevNext
        prev={idx > 0 ? { name: cheats[idx - 1].name, path: cheatPath(cheats[idx - 1]) } : undefined}
        next={idx < cheats.length - 1 ? { name: cheats[idx + 1].name, path: cheatPath(cheats[idx + 1]) } : undefined}
      />
      <SourcesBlock ids={['whofinished-cheats', 'redbull-cheats', 'polygon-cheats']} />
    </EntityShell>
  )
}

function nearby(p: Poi, n = 6) {
  return pois
    .filter((q) => q !== p)
    .map((q) => ({ q, d: Math.hypot(q.gx - p.gx, q.gy - p.gy) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, n)
    .map((x) => x.q)
}

export function PlacePage({ slug }: { slug: string }) {
  const p = poiBySlug(slug)
  const meta = metaFor({ name: 'luogo', slug })
  const reg = regions.find((r) => r.id === p.region)
  const related = trophies.filter((t) => norm(`${t.howTo} ${t.desc}`).includes(norm(p.name.split(' · ')[0].split(' (')[0])))
  return (
    <EntityShell
      meta={meta}
      kicker={`${poiCats[p.cat].label} · quadrante ${p.approx ? '~' : ''}${p.sq}`}
      title={p.name}
      lead={p.desc}
      badges={
        <>
          <SourceBadge kind={p.src} />
          <span className="tag tag-cat">{reg?.name ?? 'Altre località'}</span>
          {p.approx && <span className="tag">Posizione indicativa</span>}
        </>
      }
      aside={
        <section>
          <Link className="btn btn-sm" to={`/mappa?p=${p.id}`}>
            Apri sulla mappa
          </Link>
        </section>
      }
    >
      {p.tip && (
        <section>
          <p className="callout">{p.tip}</p>
        </section>
      )}
      <section>
        <h2>Dove si trova</h2>
        <p>
          Quadrante <b>{p.sq}</b> della mappa ufficiale di Leonida{reg ? `, nella regione ${reg.name}` : ''}.
          {p.approx ? ' La posizione esatta non è pubblica: il segnaposto è indicativo.' : ''}
        </p>
        {reg && (
          <p>
            <Link to={regionPath(reg)}>Tutti i luoghi di {reg.name}</Link>
          </p>
        )}
      </section>
      {related.length > 0 && (
        <section>
          <h2>Trofei collegati</h2>
          <div className="link-list">
            {related.slice(0, 5).map((t) => (
              <Link key={t.id} to={trophyPath(t)}>
                {t.name}
              </Link>
            ))}
          </div>
        </section>
      )}
      <section>
        <h2>Luoghi vicini</h2>
        <div className="link-list">
          {nearby(p).map((q) => (
            <Link key={q.id} to={poiPath(q)}>
              {q.name}
            </Link>
          ))}
        </div>
      </section>
      <SourcesBlock ids={p.src === 'ufficiale' ? ['rockstar-map', 'leonidapedia-map'] : ['gtabase-trophies', 'vice-atlas-missions']} />
    </EntityShell>
  )
}

export function RegionPage({ id }: { id: string }) {
  const r = regionById(id)!
  const meta = metaFor({ name: 'regione', id })
  const list = pois.filter((p) => p.region === r.id)
  const cats = [...new Set(list.map((p) => p.cat))]
  return (
    <EntityShell
      meta={meta}
      kicker={`Regione · ${r.county}`}
      title={r.name}
      lead={r.tagline}
      badges={
        <>
          <SourceBadge kind="ufficiale" />
          <span className="tag">Quadrante {r.squares}</span>
        </>
      }
      aside={
        <section>
          <Link className="btn btn-sm" to={`/mappa?r=${r.id}`}>
            Apri sulla mappa
          </Link>
        </section>
      }
    >
      <section>
        <p>{r.desc}</p>
      </section>
      {cats.map((c) => (
        <section key={c}>
          <h2>{poiCats[c].label}</h2>
          <div className="link-list">
            {list
              .filter((p) => p.cat === c)
              .map((p) => (
                <Link key={p.id} to={poiPath(p)}>
                  {p.name}
                </Link>
              ))}
          </div>
        </section>
      ))}
      <SourcesBlock ids={['rockstar-vi', 'rockstar-map', 'leonidapedia-map']} />
    </EntityShell>
  )
}

const imgUrl = (file: string, small = false) => `${import.meta.env.BASE_URL}img/wiki/${file}${small ? '-sm' : ''}.webp`

function WikiPlaceholder({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 160 90" role="img" aria-label={`Segnaposto per ${name}`} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="wp-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0f2a40" />
          <stop offset="1" stopColor="#2a1736" />
        </linearGradient>
      </defs>
      <rect width="160" height="90" fill="url(#wp-g)" />
      <circle cx="80" cy="36" r="15" fill="rgba(160,226,232,0.16)" />
      <path d="M46 90c2-22 16-32 34-32s32 10 34 32z" fill="rgba(160,226,232,0.16)" />
    </svg>
  )
}

function WikiFigure({ w }: { w: WikiEntry }) {
  if (w.cat !== 'personaggi') return null
  const img = w.image
  return (
    <figure className={`wiki-figure${img ? '' : ' is-placeholder'}`}>
      {img ? (
        <img
          src={imgUrl(img.file)}
          srcSet={`${imgUrl(img.file, true)} 480w, ${imgUrl(img.file)} 1200w`}
          sizes="(max-width: 900px) 100vw, 720px"
          width={1200}
          height={675}
          alt={img.alt}
          style={{ objectPosition: img.focus }}
          loading="eager"
          decoding="async"
        />
      ) : (
        <WikiPlaceholder name={w.name} />
      )}
      <figcaption>
        {img ? (
          <>
            Immagine: {wikiImageCredit.owner}, dalla{' '}
            <a href={wikiImagePage(img)} target="_blank" rel="noreferrer noopener">
              scheda ufficiale del personaggio
            </a>
            . <span className="muted">{wikiImageCredit.note}</span>
          </>
        ) : (
          noImageNote
        )}
      </figcaption>
    </figure>
  )
}

export function WikiIndex() {
  const meta = metaFor({ name: 'wiki' })
  return (
    <EntityShell meta={meta} kicker="Wiki" title="Wiki di Leonida" lead="Schede brevi su ciò che incontri più spesso: ognuna dice da dove viene l'informazione e collega trofei e missioni." badges={<SourceBadge kind="gioco" />}>
      {(Object.keys(wikiCats) as (keyof typeof wikiCats)[]).map((k) => (
        <section key={k}>
          <h2>{wikiCats[k].label}</h2>
          <p className="muted">{wikiCats[k].blurb}</p>
          <div className="grid-cards">
            {wiki
              .filter((w) => w.cat === k)
              .map((w) => (
                <Link key={w.slug} to={wikiPath(w)} className={k === 'personaggi' ? 'has-thumb' : undefined}>
                  {k === 'personaggi' &&
                    (w.image ? (
                      <img src={imgUrl(w.image.file, true)} width={480} height={270} alt="" loading="lazy" decoding="async" style={{ objectPosition: w.image.focus }} />
                    ) : (
                      <span className="thumb-ph" aria-hidden="true">
                        {w.name.slice(0, 1)}
                      </span>
                    ))}
                  <b>{w.name}</b>
                  <span>{w.summary.slice(0, 96)}…</span>
                </Link>
              ))}
          </div>
        </section>
      ))}
      <SourcesBlock ids={['rockstar-vi', 'gtabase-trophies', 'vice-atlas-missions']} />
    </EntityShell>
  )
}

export function WikiPage({ slug }: { slug: string }) {
  const w = wikiBySlug(slug)!
  const meta = metaFor({ name: 'wiki-voce', slug })
  return (
    <EntityShell meta={meta} kicker={`Wiki · ${wikiCats[w.cat].label}`} title={w.name} lead={w.summary} badges={<SourceBadge kind={w.src} />}>
      <WikiFigure w={w} />
      {w.facts && (
        <section>
          <h2>Da sapere</h2>
          <ul className="bullets">
            {w.facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>
      )}
      {w.links && (
        <section>
          <h2>Collegamenti</h2>
          <div className="link-list">
            {w.links.map((l) => (
              <Link key={l.to} to={l.to}>
                {l.label}
              </Link>
            ))}
            <Link to="/wiki">Tutta la wiki</Link>
          </div>
        </section>
      )}
      <SourcesBlock ids={w.sources} />
    </EntityShell>
  )
}
