import { useMemo, useState } from 'react'
import { Chip, EmptyState, PageHead, Progress, SearchBox, SourceBadge, norm } from '../components/ui'
import { sidePath, storyPath } from '../content'
import { chapters, sideMissions, storyMissions, type SideKind, type Who } from '../data/missions'
import { walkthroughs } from '../data/walkthroughs'
import { Link } from '../router'
import { usePersistedSet } from '../hooks/usePersisted'

type Tab = 'storia' | 'secondarie'

const whoLabel: Record<Who, string> = { Jason: 'Jason', Lucia: 'Lucia', Insieme: 'Jason e Lucia', ND: 'Non indicato' }
const sideKinds: SideKind[] = ['Sconosciuti & Strani', 'Personaggi', 'Rapine', 'Attività', 'Raccolte']

export default function Missions() {
  const storyDone = usePersistedSet('leonida:missions')
  const sideDone = usePersistedSet('leonida:side')
  const [tab, setTab] = useState<Tab>('storia')
  const [q, setQ] = useState('')
  const [chapter, setChapter] = useState<number | 0>(0)
  const [who, setWho] = useState<Who | 'tutti'>('tutti')
  const [onlyOptional, setOnlyOptional] = useState(false)
  const [hideDone, setHideDone] = useState(false)
  const [kind, setKind] = useState<SideKind | 'tutte'>('tutte')
  const [open, setOpen] = useState<Set<string>>(new Set())

  const toggleOpen = (id: string) =>
    setOpen((prev) => {
      const n = new Set(prev)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })

  const story = useMemo(() => {
    const nq = norm(q.trim())
    return storyMissions.filter((m) => {
      if (chapter && m.chapter !== chapter) return false
      if (who !== 'tutti' && m.who !== who) return false
      if (onlyOptional && !m.optional) return false
      if (hideDone && storyDone.set.has(m.id)) return false
      if (nq && !norm(`${m.title} ${m.summary} ${m.note ?? ''} ${m.trophy ?? ''} ${whoLabel[m.who]}`).includes(nq)) return false
      return true
    })
  }, [q, chapter, who, onlyOptional, hideDone, storyDone.set])

  const side = useMemo(() => {
    const nq = norm(q.trim())
    return sideMissions.filter((m) => {
      if (kind !== 'tutte' && m.kind !== kind) return false
      if (hideDone && sideDone.set.has(m.id)) return false
      if (nq && !norm(`${m.title} ${m.summary} ${m.giver} ${m.where} ${m.trophy ?? ''} ${(m.steps ?? []).join(' ')}`).includes(nq)) return false
      return true
    })
  }, [q, kind, hideDone, sideDone.set])

  const storyCount = storyDone.set.size
  const optionalCount = storyMissions.filter((m) => m.optional).length

  return (
    <div className="wrap page">
      <PageHead
        kicker="Storia e secondarie"
        title="Missioni di Leonida"
        lead={`Cinque capitoli e ${storyMissions.length} missioni della storia nell'ordine del riepilogo di gioco, più filoni di personaggi, rapine, attività e raccolte. Nel gioco non esiste il replay delle missioni: tieni un salvataggio manuale.`}
      >
        <div className="meta-row">
          <SourceBadge kind="gioco" />
          <span className="muted">
            Le testate contano da 91 a 94 missioni a seconda di come trattano {optionalCount} lavori opzionali: qui sono tutte, con quelle opzionali segnalate.
          </span>
        </div>
      </PageHead>

      <div className="tabs" role="tablist" aria-label="Tipo di missioni">
        <button role="tab" type="button" aria-selected={tab === 'storia'} className={tab === 'storia' ? 'on' : ''} onClick={() => setTab('storia')}>
          Storia <span>{storyMissions.length}</span>
        </button>
        <button
          role="tab"
          type="button"
          aria-selected={tab === 'secondarie'}
          className={tab === 'secondarie' ? 'on' : ''}
          onClick={() => setTab('secondarie')}
        >
          Secondarie e 100% <span>{sideMissions.length}</span>
        </button>
      </div>

      <div className="toolbar" role="search">
        <SearchBox value={q} onChange={setQ} placeholder={tab === 'storia' ? 'Cerca una missione, un personaggio…' : 'Cerca un filone, un trofeo, un luogo…'} label="Cerca tra le missioni" />
        {tab === 'storia' ? (
          <>
            <div className="chips" role="group" aria-label="Filtra per capitolo">
              <Chip active={chapter === 0} onClick={() => setChapter(0)}>
                Tutti i capitoli
              </Chip>
              {chapters.map((c) => (
                <Chip key={c.n} active={chapter === c.n} onClick={() => setChapter(c.n)} count={storyMissions.filter((m) => m.chapter === c.n).length}>
                  Cap. {c.n}
                </Chip>
              ))}
            </div>
            <div className="toolbar-row">
              <div className="chips" role="group" aria-label="Filtra per protagonista">
                <Chip active={who === 'tutti'} onClick={() => setWho('tutti')}>
                  Chiunque
                </Chip>
                {(['Jason', 'Lucia', 'Insieme'] as Who[]).map((w) => (
                  <Chip key={w} active={who === w} onClick={() => setWho(w)}>
                    {whoLabel[w]}
                  </Chip>
                ))}
              </div>
              <label className="switch">
                <input type="checkbox" checked={onlyOptional} onChange={(e) => setOnlyOptional(e.target.checked)} />
                <span>Solo opzionali</span>
              </label>
              <label className="switch">
                <input type="checkbox" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} />
                <span>Nascondi completate</span>
              </label>
            </div>
          </>
        ) : (
          <div className="toolbar-row">
            <div className="chips" role="group" aria-label="Filtra per tipo">
              <Chip active={kind === 'tutte'} onClick={() => setKind('tutte')}>
                Tutte
              </Chip>
              {sideKinds.map((k) => (
                <Chip key={k} active={kind === k} onClick={() => setKind(k)} count={sideMissions.filter((m) => m.kind === k).length}>
                  {k}
                </Chip>
              ))}
            </div>
            <label className="switch">
              <input type="checkbox" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} />
              <span>Nascondi completate</span>
            </label>
          </div>
        )}
      </div>

      {tab === 'storia' ? (
        <>
          <div className="summary slim" data-reveal>
            <div className="sum-main">
              <strong>
                {storyCount}
                <small>/{storyMissions.length}</small>
              </strong>
              <span>completate</span>
            </div>
            <div className="sum-bar">
              <Progress value={storyCount} max={storyMissions.length} label="Missioni completate" />
            </div>
            {storyCount > 0 && (
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  if (window.confirm('Azzerare tutte le missioni segnate come completate?')) storyDone.clear()
                }}
              >
                Azzera
              </button>
            )}
          </div>

          {story.length === 0 ? (
            <EmptyState text="Nessuna missione corrisponde ai filtri." />
          ) : (
            chapters
              .filter((c) => story.some((m) => m.chapter === c.n))
              .map((c) => {
                const all = storyMissions.filter((m) => m.chapter === c.n)
                const doneN = all.filter((m) => storyDone.set.has(m.id)).length
                return (
                  <section key={c.n} className="chapter" aria-labelledby={`ch${c.n}`}>
                    <header className="chapter-head">
                      <p className="chapter-n">Capitolo {c.n}</p>
                      <h2 id={`ch${c.n}`}>{c.setting}</h2>
                      <p className="muted">{c.blurb}</p>
                      <span className="chapter-prog">
                        {doneN}/{all.length}
                      </span>
                    </header>
                    <ol className="mission-list">
                      {story
                        .filter((m) => m.chapter === c.n)
                        .map((m) => {
                          const isOpen = open.has(m.id)
                          const isDone = storyDone.set.has(m.id)
                          return (
                            <li key={m.id} className={`mission${isDone ? ' is-done' : ''}${isOpen ? ' is-open' : ''}`}>
                              <div className="m-row">
                                <button
                                  type="button"
                                  className={`check small${isDone ? ' on' : ''}`}
                                  aria-pressed={isDone}
                                  aria-label={`${isDone ? 'Segna come da fare' : 'Segna come completata'}: ${m.title}`}
                                  onClick={() => storyDone.toggle(m.id)}
                                >
                                  <svg viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                                  </svg>
                                </button>
                                <button type="button" className="m-main" aria-expanded={isOpen} onClick={() => toggleOpen(m.id)}>
                                  <span className="m-n">{String(m.n).padStart(2, '0')}</span>
                                  <span className="m-title">{m.title}</span>
                                  <span className="m-tags">
                                    {m.optional && <span className="tag tag-opt">Opzionale</span>}
                                    {m.trophy && <span className="tag tag-trophy">Trofeo</span>}
                                    <span className={`tag who-${m.who}`}>{whoLabel[m.who]}</span>
                                  </span>
                                  <svg className="chev" viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                                  </svg>
                                </button>
                              </div>
                              {isOpen && (
                                <div className="m-detail">
                                  <p>{m.summary}</p>
                                  {m.note && <p className="m-note">{m.note}</p>}
                                  {m.trophy && (
                                    <p className="m-trophy">
                                      Sblocca il trofeo <b>{m.trophy}</b>.
                                    </p>
                                  )}
                                  <p>
                                    <Link to={storyPath(m)}>{walkthroughs[m.n] ? 'Walkthrough completo →' : 'Apri la scheda →'}</Link>
                                  </p>
                                  <p className="muted small-note">
                                    Missione {m.n} di {storyMissions.length} · Capitolo {m.chapter} · {c.setting}
                                  </p>
                                </div>
                              )}
                            </li>
                          )
                        })}
                    </ol>
                  </section>
                )
              })
          )}
        </>
      ) : side.length === 0 ? (
        <EmptyState text="Nessun contenuto corrisponde ai filtri." />
      ) : (
        <ul className="side-grid">
          {side.map((m) => {
            const isOpen = open.has(m.id)
            const isDone = sideDone.set.has(m.id)
            return (
              <li key={m.id} className={`side-card${isDone ? ' is-done' : ''}`}>
                <div className="side-top">
                  <span className="tag tag-cat">{m.kind}</span>
                  {m.count && <span className="tag">{m.count}</span>}
                  <button
                    type="button"
                    className={`check small${isDone ? ' on' : ''}`}
                    aria-pressed={isDone}
                    aria-label={`${isDone ? 'Segna come da fare' : 'Segna come completata'}: ${m.title}`}
                    onClick={() => sideDone.toggle(m.id)}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
                <h3>{m.title}</h3>
                <p>{m.summary}</p>
                <button type="button" className="link-btn" aria-expanded={isOpen} onClick={() => toggleOpen(m.id)}>
                  {isOpen ? 'Meno dettagli' : 'Dettagli'}
                </button>
                {isOpen && (
                  <dl className="side-detail">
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
                    {m.steps && (
                      <div>
                        <dt>Missioni</dt>
                        <dd>{m.steps.join(' → ')}</dd>
                      </div>
                    )}
                    {m.trophy && (
                      <div>
                        <dt>Trofeo</dt>
                        <dd>{m.trophy}</dd>
                      </div>
                    )}
                    {m.hundred && (
                      <div>
                        <dt>100%</dt>
                        <dd>{m.hundred}</dd>
                      </div>
                    )}
                    <div>
                      <dt>Scheda</dt>
                      <dd>
                        <Link to={sidePath(m)}>Apri la pagina →</Link>
                      </dd>
                    </div>
                  </dl>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
