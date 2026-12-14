import { useMemo, useState } from 'react'
import { Chip, EmptyState, PageHead, SearchBox, SourceBadge, norm } from '../components/ui'
import { cheats, dirWord, dirGlyph, seqToText, type CheatCategory } from '../data/cheats'
import { usePersistedSet } from '../hooks/usePersisted'

type Platform = 'tutte' | 'PS5' | 'Xbox Series X|S'
const cats: CheatCategory[] = ['Giocatore', 'Combattimento', 'Veicoli', 'Ambiente', 'Filtri']

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    let ok = false
    try {
      ok = document.execCommand('copy')
    } catch {
      ok = false
    }
    document.body.removeChild(ta)
    return ok
  }
}

export default function Cheats() {
  const unlocked = usePersistedSet('leonida:cheats')
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<CheatCategory | 'tutte'>('tutte')
  const [platform, setPlatform] = useState<Platform>('tutte')
  const [onlyKnown, setOnlyKnown] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const nq = norm(q.trim())
    return cheats.filter((c) => {
      if (cat !== 'tutte' && c.category !== cat) return false
      if (platform !== 'tutte' && !c.platforms.includes(platform)) return false
      if (onlyKnown && !c.seq) return false
      if (nq && !norm(`${c.name} ${c.effect} ${c.unlock} ${c.category}`).includes(nq)) return false
      return true
    })
  }, [q, cat, platform, onlyKnown])

  const known = cheats.filter((c) => c.seq).length
  const confirmed = cheats.filter((c) => c.seq && c.status === 'confermato').length
  const reported = known - confirmed

  const doCopy = async (id: string, text: string) => {
    if (await copyText(text)) {
      setCopied(id)
      window.setTimeout(() => setCopied((cur) => (cur === id ? null : cur)), 1600)
    }
  }

  const open =
    platform === 'Xbox Series X|S'
      ? 'premi Su sulla croce, poi tieni LB e premi RB'
      : platform === 'PS5'
        ? 'premi Su sulla croce, poi tieni L1 e premi R1'
        : 'premi Su sulla croce, poi tieni L1 e premi R1 (PS5) oppure LB e RB (Xbox)'

  return (
    <div className="wrap page">
      <PageHead
        kicker="Cheat code"
        title="Cheat di Leonida"
        lead={`${cheats.length} cheat in cinque categorie. ${confirmed} codici sono confermati da più testate${reported ? ` e ${reported} è segnalato da una sola fonte` : ''}; per gli altri conosciamo l'effetto e la sfida di sblocco, ma non ancora la sequenza.`}
      >
        <div className="meta-row">
          <SourceBadge kind="gioco" />
          <span className="muted">Rockstar non ha pubblicato una lista ufficiale. Sequenze compilate da più testate che hanno giocato.</span>
        </div>
      </PageHead>

      <section className="howto" data-reveal>
        <div>
          <h2>Come si inserisce un cheat</h2>
          <ol>
            <li>Finisci la storia: prima della fine nessun cheat funziona.</li>
            <li>Tira fuori il telefono: {open}.</li>
            <li>Digita la sequenza con la sola croce direzionale: ogni codice si scrive allo stesso modo su PS5 e Xbox Series.</li>
            <li>Una notifica conferma l&apos;attivazione.</li>
          </ol>
        </div>
        <div className="warn">
          <h2>Attenzione</h2>
          <ul>
            <li>Con un cheat attivo trofei, risultati e salvataggi sono disattivati finché non ricarichi.</li>
            <li>Ogni cheat si sblocca anche con una sfida propria (menu Progressi &gt; Cheat).</li>
            <li>Non esistono cheat con numeri di telefono: sono di GTA V e non fanno nulla. Anche i codici con tasti X, ○ o grilletti sono falsi.</li>
          </ul>
        </div>
      </section>

      <div className="toolbar" role="search">
        <SearchBox value={q} onChange={setQ} placeholder="Cerca un cheat, un effetto, una sfida…" label="Cerca tra i cheat" />
        <div className="chips" role="group" aria-label="Filtra per categoria">
          <Chip active={cat === 'tutte'} onClick={() => setCat('tutte')}>
            Tutti
          </Chip>
          {cats.map((c) => (
            <Chip key={c} active={cat === c} onClick={() => setCat(c)} count={cheats.filter((x) => x.category === c).length}>
              {c}
            </Chip>
          ))}
        </div>
        <div className="toolbar-row">
          <div className="chips" role="group" aria-label="Piattaforma">
            {(['tutte', 'PS5', 'Xbox Series X|S'] as Platform[]).map((p) => (
              <Chip key={p} active={platform === p} onClick={() => setPlatform(p)}>
                {p === 'tutte' ? 'Tutte le piattaforme' : p}
              </Chip>
            ))}
          </div>
          <label className="switch">
            <input type="checkbox" checked={onlyKnown} onChange={(e) => setOnlyKnown(e.target.checked)} />
            <span>Solo con sequenza nota ({known})</span>
          </label>
        </div>
      </div>

      <p className="result-count" aria-live="polite">
        {filtered.length === cheats.length ? `${cheats.length} cheat` : `${filtered.length} di ${cheats.length} cheat`}
        {unlocked.set.size > 0 && ` · ${unlocked.set.size} sbloccati da te`}
      </p>

      {filtered.length === 0 ? (
        <EmptyState text="Nessun cheat corrisponde ai filtri." />
      ) : (
        <ul className="cheat-list">
          {filtered.map((c) => {
            const text = c.seq ? seqToText(c.seq) : ''
            const isUnlocked = unlocked.set.has(c.id)
            return (
              <li key={c.id} className={`cheat${c.seq ? '' : ' unknown'}${isUnlocked ? ' is-done' : ''}`}>
                <div className="c-head">
                  <h3>{c.name}</h3>
                  <div className="c-tags">
                    <span className="tag tag-cat">{c.category}</span>
                    {c.platforms.map((p) => (
                      <span key={p} className="tag tag-plat">
                        {p}
                      </span>
                    ))}
                    <SourceBadge kind={c.status === 'segnalato' ? 'segnalato' : 'gioco'} />
                  </div>
                </div>
                <p className="c-effect">{c.effect}</p>
                {c.seq ? (
                  <div className="c-code">
                    <ol className="dpad-seq" aria-label={`Sequenza: ${c.seq.map((d) => dirWord[d]).join(', ')}`}>
                      {c.seq.map((d, i) => (
                        <li key={i} className={`dir dir-${d}`} aria-hidden="true">
                          {dirGlyph[d]}
                        </li>
                      ))}
                    </ol>
                    <button type="button" className={`btn btn-copy${copied === c.id ? ' copied' : ''}`} onClick={() => doCopy(c.id, text)}>
                      {copied === c.id ? 'Copiato!' : 'Copia'}
                    </button>
                  </div>
                ) : (
                  <p className="c-unknown">Sequenza non ancora nota: nessun codice è stato confermato da più fonti.</p>
                )}
                <div className="c-foot">
                  <p className="c-unlock">
                    <b>Sblocco:</b> {c.unlock}
                  </p>
                  {c.note && <p className="c-note">{c.note}</p>}
                  <label className="switch mini">
                    <input type="checkbox" checked={isUnlocked} onChange={() => unlocked.toggle(c.id)} />
                    <span>Già sbloccato</span>
                  </label>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
