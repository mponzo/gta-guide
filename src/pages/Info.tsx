import { useEffect, useMemo, useRef, useState } from 'react'
import { EntityShell, SourcesBlock } from '../components/Entity'
import { SearchBox, SourceBadge, Medal } from '../components/ui'
import { trophyPath } from '../content'
import { cheats } from '../data/cheats'
import { pois, regions } from '../data/map'
import { sideMissions, storyMissions } from '../data/missions'
import { LAST_CHECK_LABEL, sources } from '../data/sources'
import { gradeMeta, trophies } from '../data/trophies'
import { phaseInfo, rarityLabel, trophyExtras, type Phase } from '../data/trophyMeta'
import { analyticsConfigured, analyticsOptedOut, setAnalyticsOptOut } from '../analytics'
import { searchEntities } from '../lib/search'
import { applyBackup, collect, decodeShare, encodeShare, makeBackup, parseBackup, summarize } from '../lib/progress'
import { Link, useRouter } from '../router'
import { metaFor } from '../routes'
import { typeLabel } from '../content'
import { usePersistedSet } from '../hooks/usePersisted'

export function RoadmapPage() {
  const meta = metaFor({ name: 'roadmap' })
  const done = usePersistedSet('leonida:trophies')
  const phases: Phase[] = ['storia', 'checklist', 'pulizia']
  const rows = trophies.map((t) => ({ t, x: trophyExtras(t) }))
  const platinum = rows.find((r) => r.t.grade === 'platino')!
  return (
    <EntityShell
      meta={meta}
      kicker="Trofei · Platino"
      title="Roadmap al Platino"
      lead="Vice Got a Price! richiede tutti gli altri 54 trofei. Si gioca in un solo giro: niente online, niente DLC, niente difficoltà, niente New Game+ e nessun trofeo mancabile."
      badges={
        <>
          <span className="tag">Circa 200 ore</span>
          <span className="tag">Mancabili: nessuno</span>
          <SourceBadge kind="gioco" />
        </>
      }
    >
      <section>
        <h2>Regole d&apos;oro</h2>
        <ul className="bullets">
          <li>Un solo giro basta, e dopo la storia il mondo libero continua: puoi recuperare tutto dopo i titoli di coda.</li>
          <li>Non c&apos;è replay delle missioni: tieni un salvataggio manuale prima di quelle che vuoi rigiocare.</li>
          <li>Usare un cheat disattiva trofei e salvataggio per la sessione: tienili per un salvataggio separato.</li>
          <li>Non spingere il Profilo Criminale verso «Irredeemable»: è permanente.</li>
          <li>Prima di «Tourist Trap» (Capitolo 1) versa i soldi sul conto Family Savings: il contante fuori dal conto va perso.</li>
        </ul>
      </section>
      {phases.map((ph) => {
        const list = rows.filter((r) => r.x.phase === ph && r.t.grade !== 'platino')
        const got = list.filter((r) => done.set.has(r.t.id)).length
        return (
          <section key={ph}>
            <h2>{phaseInfo[ph].label}</h2>
            <p>
              <b>Tempo stimato:</b> {phaseInfo[ph].hours}. {got}/{list.length} fatti.
            </p>
            <p>{phaseInfo[ph].blurb}</p>
            <ul className="roadmap-list">
              {list.map(({ t, x }) => (
                <li key={t.id} className={done.set.has(t.id) ? 'is-done' : ''}>
                  <Medal grade={t.grade} />
                  <Link to={trophyPath(t)}>{t.hidden ? `${t.name} (segreto)` : t.name}</Link>
                  <span className="muted">{gradeMeta[t.grade].label}</span>
                  {x.rarity !== undefined && (
                    <span className="tag">
                      {x.rarity.toLocaleString('it-IT')}% · {rarityLabel(x.rarity)}
                    </span>
                  )}
                  {x.missable === 'forse' && <span className="tag tag-opt">Dubbio mancabile</span>}
                </li>
              ))}
            </ul>
          </section>
        )
      })}
      <section>
        <h2>Platino</h2>
        <p>
          <Link to={trophyPath(platinum.t)}>{platinum.t.name}</Link> si sblocca da solo quando hai tutti gli altri trofei. Su Xbox lo stesso obiettivo è il risultato Mythic da 0 G. «A Long Road» (100% di completamento) è il più duro e dà 100 G.
        </p>
      </section>
      <section>
        <h2>Come leggere la rarità</h2>
        <p>
          Le percentuali vengono da Exophase (14 dicembre 2026, 234.073 giocatori PS5 tracciati). Contano solo i giocatori che sincronizzano il profilo e le percentuali basse dei trofei finali riflettono soprattutto quanta gente è arrivata a quel punto,
          non la difficoltà.
        </p>
      </section>
      <SourcesBlock ids={['gtabase-trophies', 'gamesradar-trophies', 'pushsquare-trophies', 'exophase']} />
    </EntityShell>
  )
}

export function SourcesPage() {
  const meta = metaFor({ name: 'fonti' })
  const groups: { k: string; label: string }[] = [
    { k: 'ufficiale', label: 'Rockstar Games' },
    { k: 'dati-aperti', label: 'Dataset aperti (CC BY 4.0)' },
    { k: 'database', label: 'Database di terzi' },
    { k: 'stampa', label: 'Testate' },
    { k: 'software', label: 'Software' },
  ]
  return (
    <EntityShell meta={meta} kicker="Metodo" title="Fonti, metodo e licenze" lead={`Ultima verifica generale: ${LAST_CHECK_LABEL}. Questo è un sito di fan, non affiliato a Rockstar Games o Take-Two Interactive.`}>
      <section>
        <h2>Come etichettiamo i dati</h2>
        <dl className="legend-list">
          <div>
            <dt>
              <SourceBadge kind="ufficiale" />
            </dt>
            <dd>Pubblicato da Rockstar: sito, schede dei personaggi, mappa ufficiale, trailer.</dd>
          </div>
          <div>
            <dt>
              <SourceBadge kind="gioco" />
            </dt>
            <dd>Visto nel gioco uscito e riportato da almeno due fonti indipendenti (testate di editori diversi o database non copiati l&apos;uno dall&apos;altro).</dd>
          </div>
          <div>
            <dt>
              <SourceBadge kind="comunita" />
            </dt>
            <dd>Marker di dataset aperti della comunità (CC BY 4.0), convertiti sulla nostra mappa. Non verificati da noi nel gioco, tranne dove indicato.</dd>
          </div>
          <div>
            <dt>
              <SourceBadge kind="segnalato" />
            </dt>
            <dd>Una sola fonte o dato ancora contestato. Provalo con cautela, meglio su un salvataggio separato.</dd>
          </div>
        </dl>
        <p>
          Ogni scheda riporta le fonti e la data di verifica. Non copiamo testi: riassumiamo e traduciamo con parole nostre. I nomi di missioni, trofei e cheat restano in inglese come nel gioco.
        </p>
        <p className="callout">
          Criterio di conteggio delle missioni: le testate contano da 91 a 94 missioni, a seconda di come trattano 3 lavori opzionali. Noi le mostriamo tutte e 94, con le opzionali segnalate.
        </p>
      </section>
      <section>
        <h2>Mappa: materiale di terzi non ufficiale</h2>
        <p className="callout">
          La mappa di base (mappa di gioco e vista aerea) <b>non è materiale ufficiale Rockstar</b>: è una resa di terzi, pubblicata da{' '}
          <a href="https://leonidapedia.wiki/downloads/maps" target="_blank" rel="noreferrer noopener">LeonidaPedia</a>, ricavata dai file di GTA VI (build 1.0.2.1) e quindi basata su grafica © Rockstar Games / Take-Two Interactive. Rockstar non l&apos;ha approvata né fornita e non esiste una licenza di riuso: l&apos;abbiamo scelta per la risoluzione (14.336 × 16.384 px, 1,5 m per pixel, contro i 5.775 × 7.900 px del poster ufficiale). Il sito non ha pubblicità né abbonamenti e rimuoverà la mappa su richiesta dei titolari.
        </p>
        <p>
          I nomi di contee, quartieri e luoghi sulla mappa vengono dallo stesso pacchetto di dati di LeonidaPedia. I quadranti A–M / 1–9 sono quelli del{' '}
          <a href="https://www.rockstargames.com/VI/downloads" target="_blank" rel="noreferrer noopener">poster ufficiale</a>, riportati da noi sulla mappa di gioco; i luoghi «Ufficiale» hanno il nome della mappa Rockstar e, quando il nome compare anche sulla mappa di gioco, la posizione di quella etichetta. Grand Theft Auto, Vice City e Leonida sono marchi o nomi di Take-Two Interactive.
        </p>
        <p>
          Le immagini dei personaggi nella <Link to="/wiki">wiki</Link> sono immagini promozionali © Rockstar Games / Take-Two Interactive prese dalle{' '}
          <a href="https://www.rockstargames.com/VI/characters" target="_blank" rel="noreferrer noopener">schede ufficiali dei personaggi</a>, ridimensionate e compresse (una per personaggio, ospitate da noi). Valgono uso non commerciale (come da {' '}<a href="https://support.rockstargames.com/articles/7bNaeoMFTV0iUDGhStTXvz/policy-on-posting-copyrighted-rockstar-games-material" target="_blank" rel="noreferrer noopener">policy di Take-Two sul materiale protetto</a>) e rimozione su richiesta. Dove Rockstar non ha pubblicato materiale c&apos;è un segnaposto.
        </p>
      </section>
      <section>
        <h2>Attribuzioni CC BY 4.0</h2>
        <ul className="bullets">
          <li>
            Marker della mappa: «Map data from Open GTA 6 Map (fbritoferreira), CC BY 4.0» —{' '}
            <a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noreferrer noopener">github.com/fbritoferreira/gta6</a>.
          </li>
          <li>
            Edifici e controparti reali: «GTA VI Landmarks Data (CC BY 4.0) — https://map.gtadb.org», gtadb.org e collaboratori —{' '}
            <a href="https://github.com/rolux/gtadb.org" target="_blank" rel="noreferrer noopener">github.com/rolux/gtadb.org</a>.
          </li>
          <li>
            Licenza:{' '}
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer noopener">
              Creative Commons Attribution 4.0
            </a>
            .
          </li>
          <li>
            <b>Modifiche da noi apportate:</b> coordinate convertite nella griglia del poster ufficiale (colonne 1–9, righe A–M); campi ridotti; nomi delle categorie tradotti in italiano; duplicati tra i file uniti; edifici senza nome esclusi. Le descrizioni
            restano in inglese come nella fonte.
          </li>
          <li>Le icone e le descrizioni dei marker sono i testi della fonte, non di Rockstar. Le immagini e gli screenshot della fonte non sono incluse.</li>
        </ul>
      </section>
      <section>
        <h2>Elenco delle fonti</h2>
        {groups.map((g) => (
          <div key={g.k}>
            <h3 className="tk-group">{g.label}</h3>
            <ul className="bullets">
              {sources
                .filter((s) => s.kind === g.k)
                .map((s) => (
                  <li key={s.id}>
                    <a href={s.url} target="_blank" rel="noreferrer noopener">
                      {s.name}
                    </a>
                    {s.license ? <> · {s.license}</> : null}
                    {s.note ? <span className="muted"> — {s.note}</span> : null}
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </section>
      <section>
        <h2>Errori e correzioni</h2>
        <p>I dati possono cambiare con le patch. Se trovi un errore controlla sempre il gioco: nelle schede è indicata la data dell&apos;ultima verifica. Le novità sono nel <Link to="/novita">registro delle modifiche</Link>.</p>
      </section>
    </EntityShell>
  )
}

export function NewsPage() {
  const meta = metaFor({ name: 'novita' })
  const entries: [string, string[]][] = [
    [
      '14 dicembre 2026',
      [
        'URL puliti per ogni scheda (trofei, missioni, cheat, luoghi, wiki) con pagine pre-generate, sitemap e dati strutturati.',
        'Mappa con quasi 12.000 luoghi da dataset aperti CC BY 4.0, spunta per luogo, «prossimo più vicino» e attribuzioni.',
        'Walkthrough scritti da noi per le 94 missioni della storia, con confidenza e fonti.',
        'Trofei con rarità PS5, fase della roadmap e indicazione sui mancabili; pagina «Roadmap al Platino».',
        'Wiki di base, ricerca globale (Ctrl/⌘ + K o «/»), preferiti e stampa dei cheat.',
        'Esporta, importa e condividi i progressi senza account. App installabile con uso offline.',
        'Fonti e data di verifica su ogni scheda; analytics opzionali senza cookie (spenti di default).',
      ],
    ],
    ['14 dicembre 2026 (tarda sera)', ['Cambio pagina con dissolvenza in uscita e in entrata al posto dello scroll: lo scroll si azzera mentre la pagina è invisibile (rispetta «riduci movimento»).']],
    ['14 dicembre 2026 (sera)', ['Mappa a risoluzione molto più alta: base di gioco e vista aerea 14.336 × 16.384 px (1,5 m per pixel), zoom fino a 8, nomi di contee, quartieri e luoghi. È materiale di terzi non ufficiale (LeonidaPedia): vedi Fonti.']],
    ['14 dicembre 2026 (pomeriggio)', ['Wiki: immagini ufficiali Rockstar nelle schede di 8 personaggi (Jason, Lucia, Boobie Ike, Dre\'Quan Priest, Real Dimez, Raul Bautista, Brian Heder, Cal); segnaposto per gli altri, con crediti e nota sui diritti.']],
    ['14 dicembre 2026 (mattina)', ['Mappa di Leonida su tile locali dalla mappa ufficiale Rockstar, griglia A–M / 1–9, cluster e livelli.']],
    ['14 dicembre 2026 (notte)', ['Prima versione: trofei, missioni, cheat e mappa schematica.']],
  ]
  return (
    <EntityShell meta={meta} kicker="Registro" title="Novità e aggiornamenti" lead={`Dati verificati l'ultima volta il ${LAST_CHECK_LABEL}.`}>
      {entries.map(([d, items]) => (
        <section key={d}>
          <h2>{d}</h2>
          <ul className="bullets">
            {items.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </section>
      ))}
      <p className="muted">
        Totali attuali: {trophies.length} trofei, {storyMissions.length} missioni della storia, {sideMissions.length} voci secondarie, {cheats.length} cheat, {pois.length} luoghi schedati e {regions.length} regioni.
      </p>
    </EntityShell>
  )
}

export function PrivacyPage() {
  const meta = metaFor({ name: 'privacy' })
  const [off, setOff] = useState(false)
  useEffect(() => setOff(analyticsOptedOut()), [])
  return (
    <EntityShell meta={meta} kicker="Privacy" title="Nessun cookie, nessun account" lead="Leonida Guide funziona sul tuo dispositivo. Non vendiamo né raccogliamo dati personali.">
      <section>
        <h2>Cosa salviamo sul tuo dispositivo</h2>
        <ul className="bullets">
          <li>Trofei, missioni, luoghi e cheat che segni come fatti, filtri e preferenze della mappa: nel <code>localStorage</code> del browser. Non lasciano il dispositivo.</li>
          <li>Una copia offline del sito e della mappa (service worker), se installi l&apos;app o la usi più volte.</li>
          <li>Puoi esportare o cancellare tutto dalla pagina <Link to="/progressi">Progressi</Link>.</li>
        </ul>
      </section>
      <section>
        <h2>Pubblicità e tracciamento</h2>
        <p>Nessuna pubblicità, nessun tracker di terze parti, nessun cookie. Le font sono servite dal sito stesso. La mappa usa solo tile ospitate qui.</p>
      </section>
      <section>
        <h2>Analytics opzionali</h2>
        {analyticsConfigured ? (
          <>
            <p>
              Questo sito misura le pagine visitate con uno strumento anonimo e senza cookie. Non salva indirizzi IP né identificativi e rispetta il segnale Do Not Track del browser. Puoi disattivarlo.
            </p>
            <label className="switch">
              <input
                type="checkbox"
                checked={off}
                onChange={(e) => {
                  setAnalyticsOptOut(e.target.checked)
                  setOff(e.target.checked)
                }}
              />
              <span>Non misurare le mie visite</span>
            </label>
          </>
        ) : (
          <p>In questa versione gli analytics non sono attivi. Se verranno attivati useranno uno strumento anonimo e senza cookie (Umami o Plausible), con opzione di rinuncia in questa pagina.</p>
        )}
      </section>
    </EntityShell>
  )
}

export function ProgressPage() {
  const meta = metaFor({ name: 'progressi' })
  const { search } = useRouter()
  const fileRef = useRef<HTMLInputElement | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [link, setLink] = useState<string | null>(null)
  const [mode, setMode] = useState<'unisci' | 'sostituisci'>('unisci')
  const [snap, setSnap] = useState(() => summarize(collect()))
  const [pending, setPending] = useState<Record<string, string> | null>(null)

  const refresh = () => setSnap(summarize(collect()))

  useEffect(() => {
    refresh()
    const read = () => {
      const h = window.location.hash.match(/#p=([\w.-]+)/)?.[1]
      if (h)
        decodeShare(h)
          .then((d) => setPending(d))
          .catch(() => setMsg('Il link di condivisione non è valido.'))
    }
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [search])

  const exportFile = () => {
    const blob = new Blob([JSON.stringify(makeBackup(), null, 1)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `leonida-guide-progressi-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
    setMsg('File esportato. Conservalo: è l\'unico backup dei tuoi progressi.')
  }

  const onFile = async (f?: File) => {
    if (!f) return
    try {
      const b = parseBackup(await f.text())
      setPending(b.data)
      setMsg(null)
    } catch {
      setMsg('Il file non è un backup valido di Leonida Guide.')
    }
  }

  const confirmImport = () => {
    if (!pending) return
    applyBackup({ app: 'leonida-guide', version: 1, exportedAt: '', data: pending }, mode)
    setPending(null)
    refresh()
    window.history.replaceState(null, '', '/progressi')
    setMsg('Progressi importati. Riapri le altre pagine per vederli.')
  }

  const makeLink = async () => {
    const code = await encodeShare(collect())
    const url = `${window.location.origin}/progressi#p=${code}`
    setLink(url)
    try {
      await navigator.clipboard.writeText(url)
      setMsg('Link copiato negli appunti.')
    } catch {
      setMsg('Copia il link qui sotto.')
    }
  }

  const share = async () => {
    if (!link) return
    try {
      await navigator.share({ title: 'I miei progressi su Leonida Guide', url: link })
    } catch {
      /* annullato */
    }
  }

  const persist = async () => {
    const ok = (await navigator.storage?.persist?.()) ?? false
    setMsg(ok ? 'Archiviazione persistente attiva: il browser non cancellerà i dati da solo.' : 'Il browser non ha concesso l\'archiviazione persistente.')
  }

  const clearAll = () => {
    if (!window.confirm('Cancellare tutti i progressi salvati su questo dispositivo?')) return
    Object.keys(collect()).forEach((k) => localStorage.removeItem(k))
    refresh()
    setMsg('Progressi cancellati.')
  }

  const incoming = pending ? summarize(pending) : null

  return (
    <EntityShell meta={meta} kicker="Backup" title="I tuoi progressi" lead="Tutto resta su questo browser: se cambi dispositivo o cancelli i dati del sito, lo perdi. Esporta un file o crea un link per spostarti.">
      <section>
        <p className="callout">I dati restano solo su questo dispositivo. Non c&apos;è nessun account: il backup è un file che gestisci tu.</p>
        <dl className="facts">
          <div>
            <dt>Trofei</dt>
            <dd>{snap.trofei}/{trophies.length} segnati</dd>
          </div>
          <div>
            <dt>Missioni</dt>
            <dd>{snap.missioni} completate</dd>
          </div>
          <div>
            <dt>Luoghi</dt>
            <dd>{snap.luoghi} visitati sulla mappa</dd>
          </div>
          <div>
            <dt>Cheat</dt>
            <dd>{snap.cheat} sbloccati o preferiti</dd>
          </div>
        </dl>
      </section>
      <section>
        <h2>Esporta</h2>
        <p>Scarica un file JSON con tutto: trofei, missioni, luoghi, contatori, preferiti.</p>
        <button type="button" className="btn btn-sm" onClick={exportFile}>
          Scarica il backup
        </button>
      </section>
      <section>
        <h2>Importa</h2>
        <div className="toolbar-row">
          <div className="chips" role="group" aria-label="Modalità di importazione">
            <button type="button" className={`rchip${mode === 'unisci' ? ' on' : ''}`} aria-pressed={mode === 'unisci'} onClick={() => setMode('unisci')}>
              Unisci ai miei dati
            </button>
            <button type="button" className={`rchip${mode === 'sostituisci' ? ' on' : ''}`} aria-pressed={mode === 'sostituisci'} onClick={() => setMode('sostituisci')}>
              Sostituisci
            </button>
          </div>
        </div>
        <p>
          <input ref={fileRef} type="file" accept="application/json,.json" onChange={(e) => onFile(e.target.files?.[0])} aria-label="Scegli il file di backup" />
        </p>
        {pending && incoming && (
          <div className="callout">
            <p>
              Trovati: {incoming.trofei} trofei, {incoming.missioni} missioni, {incoming.luoghi} luoghi, {incoming.cheat} cheat. Modalità: <b>{mode}</b>.
            </p>
            <p>
              <button type="button" className="btn btn-sm" onClick={confirmImport}>
                Conferma l&apos;importazione
              </button>{' '}
              <button type="button" className="btn btn-sm btn-line" onClick={() => setPending(null)}>
                Annulla
              </button>
            </p>
          </div>
        )}
      </section>
      <section>
        <h2>Condividi con un link</h2>
        <p>Il link contiene i progressi compressi: nessun server li vede. Aprilo sull&apos;altro dispositivo e conferma l&apos;importazione.</p>
        <p>
          <button type="button" className="btn btn-sm" onClick={makeLink}>
            Crea il link
          </button>{' '}
          {link && typeof navigator !== 'undefined' && 'share' in navigator && (
            <button type="button" className="btn btn-sm btn-line" onClick={share}>
              Condividi…
            </button>
          )}
        </p>
        {link && <textarea className="share-box" readOnly value={link} rows={3} aria-label="Link di condivisione" onFocus={(e) => e.currentTarget.select()} />}
      </section>
      <section>
        <h2>Altro</h2>
        <p>
          <button type="button" className="btn btn-sm btn-line" onClick={persist}>
            Richiedi archiviazione persistente
          </button>{' '}
          <button type="button" className="btn btn-sm btn-line" onClick={clearAll}>
            Cancella tutto
          </button>
        </p>
      </section>
      <div aria-live="polite">{msg && <p className="callout">{msg}</p>}</div>
    </EntityShell>
  )
}

export function SearchPage() {
  const meta = metaFor({ name: 'cerca' })
  const { search, navigate } = useRouter()
  const initial = new URLSearchParams(search).get('q') ?? ''
  const [q, setQ] = useState(initial)
  const results = useMemo(() => searchEntities(q, 60), [q])
  return (
    <EntityShell meta={meta} kicker="Ricerca" title="Cerca in tutto il sito" lead="Trofei, missioni, cheat, luoghi e wiki in un posto solo.">
      <SearchBox
        value={q}
        onChange={(v) => {
          setQ(v)
          navigate(v ? `/cerca?q=${encodeURIComponent(v)}` : '/cerca', { replace: true })
        }}
        placeholder="Cerca: Coming Home, soldi, Vice Beach…"
        label="Cerca"
      />
      <p className="result-count" aria-live="polite">
        {q ? `${results.length} risultati` : 'Scrivi qualcosa per cercare'}
      </p>
      <ul className="search-results">
        {results.map((r) => (
          <li key={r.path}>
            <Link to={r.path}>
              <span className="tag">{typeLabel[r.type]}</span>
              <b>{r.title}</b>
              <small>{r.hint}</small>
            </Link>
          </li>
        ))}
      </ul>
    </EntityShell>
  )
}

export function NotFoundPage() {
  const meta = metaFor({ name: 'nontrovata' })
  return (
    <EntityShell meta={meta} kicker="Errore 404" title="Pagina non trovata" lead="Questa pagina non esiste o è stata spostata.">
      <section>
        <div className="link-list">
          <Link to="/">Home</Link>
          <Link to="/trofei">Trofei</Link>
          <Link to="/missioni">Missioni</Link>
          <Link to="/mappa">Mappa</Link>
          <Link to="/cheat">Cheat</Link>
          <Link to="/cerca">Cerca</Link>
        </div>
      </section>
    </EntityShell>
  )
}
