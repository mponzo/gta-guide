import { useMemo, useState } from 'react'
import { Chip, EmptyState, Medal, PageHead, Progress, SearchBox, SourceBadge, norm } from '../components/ui'
import { trophyPath } from '../content'
import { gradeMeta, trophies, type Grade, type Trophy, type TrophyCategory } from '../data/trophies'
import { phaseInfo, rarityLabel, trophyExtras, type Phase } from '../data/trophyMeta'
import { Link } from '../router'
import { usePersistedSet, usePersistedValue } from '../hooks/usePersisted'

const grades: Grade[] = ['platino', 'oro', 'argento', 'bronzo']
const psPoints: Record<Grade, number> = { platino: 180, oro: 90, argento: 30, bronzo: 15 }
const cats: TrophyCategory[] = ['Storia', 'Personaggi', 'Attività', 'Crimine', 'Raccolte', 'Esplorazione', 'Segreti', 'Progressi']

type Status = 'tutti' | 'da-fare' | 'fatti'
type Sort = 'ordine' | 'rarita'

export default function Trophies() {
  const done = usePersistedSet('leonida:trophies')
  const [revealed, setRevealed] = usePersistedValue<string[]>('leonida:trophies:revealed', [])
  const [showSpoilers, setShowSpoilers] = usePersistedValue<boolean>('leonida:trophies:spoilers', false)
  const [q, setQ] = useState('')
  const [grade, setGrade] = useState<Grade | 'tutti'>('tutti')
  const [cat, setCat] = useState<TrophyCategory | 'tutte'>('tutte')
  const [status, setStatus] = useState<Status>('tutti')
  const [open, setOpen] = useState<string | null>(null)
  const [sort, setSort] = useState<Sort>('ordine')
  const [phase, setPhase] = useState<Phase | 'tutte'>('tutte')

  const isMasked = (t: Trophy) => t.hidden && !showSpoilers && !revealed.includes(t.id)

  const filtered = useMemo(() => {
    const nq = norm(q.trim())
    const list = trophies.filter((t) => {
      if (grade !== 'tutti' && t.grade !== grade) return false
      if (phase !== 'tutte' && trophyExtras(t).phase !== phase) return false
      if (cat !== 'tutte' && t.category !== cat) return false
      if (status === 'fatti' && !done.set.has(t.id)) return false
      if (status === 'da-fare' && done.set.has(t.id)) return false
      if (nq) {
        const masked = t.hidden && !showSpoilers && !revealed.includes(t.id)
        const hay = masked ? norm(t.category + ' segreto nascosto') : norm(`${t.name} ${t.desc} ${t.orig} ${t.howTo} ${t.category}`)
        if (!hay.includes(nq)) return false
      }
      return true
    })
    if (sort === 'rarita') list.sort((a, b) => (trophyExtras(b).rarity ?? 0) - (trophyExtras(a).rarity ?? 0))
    return list
  }, [q, grade, cat, status, phase, sort, done.set, showSpoilers, revealed])

  const doneCount = trophies.filter((t) => done.set.has(t.id)).length
  const gs = trophies.reduce((a, t) => a + (done.set.has(t.id) ? t.gs : 0), 0)
  const totalGs = trophies.reduce((a, t) => a + t.gs, 0)
  const ps = trophies.reduce((a, t) => a + (done.set.has(t.id) ? psPoints[t.grade] : 0), 0)
  const counts = (g: Grade) => ({
    total: trophies.filter((t) => t.grade === g).length,
    done: trophies.filter((t) => t.grade === g && done.set.has(t.id)).length,
  })
  const hiddenCount = trophies.filter((t) => t.hidden).length

  return (
    <div className="wrap page">
      <PageHead
        kicker="Trofei PS5 · Risultati Xbox"
        title="Tutti i trofei di Leonida"
        lead={`${trophies.length} trofei, di cui ${hiddenCount} segreti. Un solo giro di gioco, nessun contenuto online o DLC, nessun trofeo mancabile. Per il Platino serve tutto, incluso il 100%.`}
      >
        <div className="meta-row">
          <SourceBadge kind="gioco" />
          <span className="muted">Lista di lancio del 19 novembre 2026. Descrizioni tradotte da noi; i nomi restano in inglese. Rarità: Exophase, 14 dicembre 2026. Nessun trofeo è mancabile: vedi la <Link to="/roadmap-platino">roadmap al Platino</Link>.</span>
        </div>
      </PageHead>

      <section className="summary" aria-label="Il tuo progresso" data-reveal>
        <div className="sum-main">
          <strong>
            {doneCount}
            <small>/{trophies.length}</small>
          </strong>
          <span>sbloccati</span>
        </div>
        <div className="sum-bar">
          <Progress value={doneCount} max={trophies.length} label="Trofei sbloccati" />
          <p className="muted">
            {gs}/{totalGs} G · {ps} punti trofeo PS5 (solo stima)
          </p>
        </div>
        <ul className="sum-grades">
          {grades.map((g) => {
            const c = counts(g)
            return (
              <li key={g}>
                <Medal grade={g} />
                <span>
                  {c.done}/{c.total}
                </span>
              </li>
            )
          })}
        </ul>
      </section>

      <div className="toolbar" role="search">
        <SearchBox value={q} onChange={setQ} placeholder="Cerca un trofeo, una missione, un luogo…" label="Cerca tra i trofei" />
        <div className="chips" role="group" aria-label="Filtra per grado">
          <Chip active={grade === 'tutti'} onClick={() => setGrade('tutti')}>
            Tutti
          </Chip>
          {grades.map((g) => (
            <Chip key={g} active={grade === g} onClick={() => setGrade(g)} count={counts(g).total}>
              {gradeMeta[g].label}
            </Chip>
          ))}
        </div>
        <div className="chips" role="group" aria-label="Filtra per categoria">
          <Chip active={cat === 'tutte'} onClick={() => setCat('tutte')}>
            Ogni categoria
          </Chip>
          {cats.map((c) => (
            <Chip key={c} active={cat === c} onClick={() => setCat(c)} count={trophies.filter((t) => t.category === c).length}>
              {c}
            </Chip>
          ))}
        </div>
        <div className="chips" role="group" aria-label="Filtra per fase della roadmap">
          <Chip active={phase === 'tutte'} onClick={() => setPhase('tutte')}>
            Ogni fase
          </Chip>
          {(['storia', 'checklist', 'pulizia'] as Phase[]).map((ph) => (
            <Chip key={ph} active={phase === ph} onClick={() => setPhase(ph)}>
              {phaseInfo[ph].label.split(' · ')[0]}
            </Chip>
          ))}
          <Chip active={sort === 'rarita'} onClick={() => setSort(sort === 'rarita' ? 'ordine' : 'rarita')}>
            Ordina per rarità
          </Chip>
        </div>
        <div className="toolbar-row">
          <div className="chips" role="group" aria-label="Filtra per stato">
            <Chip active={status === 'tutti'} onClick={() => setStatus('tutti')}>
              Tutti
            </Chip>
            <Chip active={status === 'da-fare'} onClick={() => setStatus('da-fare')}>
              Da fare
            </Chip>
            <Chip active={status === 'fatti'} onClick={() => setStatus('fatti')}>
              Fatti
            </Chip>
          </div>
          <label className="switch">
            <input type="checkbox" checked={showSpoilers} onChange={(e) => setShowSpoilers(e.target.checked)} />
            <span>Mostra spoiler dei trofei segreti</span>
          </label>
          {doneCount > 0 && (
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                if (window.confirm('Azzerare tutti i trofei segnati come sbloccati?')) done.clear()
              }}
            >
              Azzera progresso
            </button>
          )}
        </div>
      </div>

      <p className="result-count" aria-live="polite">
        {filtered.length === trophies.length ? `${trophies.length} trofei` : `${filtered.length} di ${trophies.length} trofei`}
      </p>

      {filtered.length === 0 ? (
        <EmptyState text="Nessun trofeo corrisponde ai filtri." />
      ) : (
        <ul className="trophy-list">
          {filtered.map((t) => {
            const masked = isMasked(t)
            const isDone = done.set.has(t.id)
            const isOpen = open === t.id
            return (
              <li key={t.id} className={`trophy grade-${t.grade}${isDone ? ' is-done' : ''}`}>
                <button
                  type="button"
                  className={`check${isDone ? ' on' : ''}`}
                  aria-pressed={isDone}
                  aria-label={`${isDone ? 'Segna come da fare' : 'Segna come sbloccato'}: ${masked ? 'trofeo segreto' : t.name}`}
                  onClick={() => done.toggle(t.id)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <Medal grade={t.grade} />
                <div className="t-body">
                  <div className="t-title">
                    <h3>{masked ? 'Trofeo segreto' : t.name}</h3>
                    <span className="tag tag-grade">{gradeMeta[t.grade].label}</span>
                    {t.hidden && <span className="tag">Segreto</span>}
                    <span className="tag tag-cat">{t.category}</span>
                    {!masked && trophyExtras(t).rarity !== undefined && (
                      <span className="tag" title="Rarità PS5 (Exophase, 14 dic 2026)">
                        {trophyExtras(t).rarity!.toLocaleString('it-IT')}% · {rarityLabel(trophyExtras(t).rarity)}
                      </span>
                    )}
                  </div>
                  {masked ? (
                    <p className="t-desc muted">Descrizione nascosta per evitare spoiler.</p>
                  ) : (
                    <p className="t-desc">{t.desc}</p>
                  )}
                  {masked ? (
                    <button type="button" className="link-btn" onClick={() => setRevealed([...revealed, t.id])}>
                      Rivela
                    </button>
                  ) : (
                    <>
                      <button type="button" className="link-btn" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : t.id)}>
                        {isOpen ? 'Nascondi consigli' : 'Come sbloccarlo'}
                      </button>
                      {isOpen && (
                        <div className="t-more">
                          <p>{t.howTo}</p>
                          <p className="orig">
                            Originale: <i>{t.orig}</i>
                          </p>
                          <p>
                            <Link to={trophyPath(t)}>Apri la scheda del trofeo →</Link> · <Link to="/roadmap-platino">Roadmap al Platino</Link>
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </div>
                <div className="t-score" aria-label="Valore">
                  <b>{t.gs}</b>
                  <span>G</span>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
