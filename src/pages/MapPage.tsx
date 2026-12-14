import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Chip, PageHead, SearchBox, SourceBadge, norm } from '../components/ui'
import {
  GRID,
  barrierIsland,
  grassriversPath,
  keysIslands,
  landPath,
  poiCats,
  pois,
  regions,
  type Poi,
  type PoiCat,
  type PoiSource,
  type RegionId,
} from '../data/map'

const BASE = { x: -70, y: -70, w: 980, h: 1340 }
const U = GRID.cell
const MAX_ZOOM = 7

const catColor: Record<PoiCat, string> = {
  citta: '#ff4f8b',
  landmark: '#ffb347',
  natura: '#8bdc5a',
  trasporti: '#5aa7ff',
  attivita: '#19e3d1',
  storia: '#ff6b4a',
  segreto: '#eaf6f7',
}

const scalePath = (d: string) =>
  d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, a, b) => `${(parseFloat(a) * U).toFixed(1)} ${(parseFloat(b) * U).toFixed(1)}`)

const land = scalePath(landPath)
const barrier = scalePath(barrierIsland)
const swamp = scalePath(grassriversPath)

interface View {
  cx: number
  cy: number
  z: number
}

const home: View = { cx: BASE.x + BASE.w / 2, cy: BASE.y + BASE.h / 2, z: 1 }

function clampView(v: View): View {
  const w = BASE.w / v.z
  const h = BASE.h / v.z
  const cx = Math.min(BASE.x + BASE.w - w / 2, Math.max(BASE.x + w / 2, v.cx))
  const cy = Math.min(BASE.y + BASE.h - h / 2, Math.max(BASE.y + h / 2, v.cy))
  return { cx: w >= BASE.w ? home.cx : cx, cy: h >= BASE.h ? home.cy : cy, z: v.z }
}

function readRegionFromHash(): RegionId | 'tutte' {
  const m = window.location.hash.match(/[?&]r=([a-z-]+)/)
  const id = m?.[1]
  return regions.find((r) => r.id === id)?.id ?? 'tutte'
}

export default function MapPage() {
  const [q, setQ] = useState('')
  const [region, setRegion] = useState<RegionId | 'tutte'>(readRegionFromHash)
  const [cats, setCats] = useState<Set<PoiCat>>(new Set())
  const [src, setSrc] = useState<PoiSource | 'tutte'>('tutte')
  const [showGrid, setShowGrid] = useState(true)
  const [selected, setSelected] = useState<string | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const [view, setView] = useState<View>(home)
  const viewRef = useRef(view)
  viewRef.current = view
  const svgRef = useRef<SVGSVGElement | null>(null)
  const drag = useRef<{ x: number; y: number; cx: number; cy: number; moved: boolean; id: number } | null>(null)
  const raf = useRef<number>(0)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef<{ d: number; z: number } | null>(null)

  const visible = useMemo(() => {
    const nq = norm(q.trim())
    return pois.filter((p) => {
      if (region !== 'tutte' && p.region !== region) return false
      if (cats.size && !cats.has(p.cat)) return false
      if (src !== 'tutte' && p.src !== src) return false
      if (nq && !norm(`${p.name} ${p.desc} ${p.sq ?? ''} ${poiCats[p.cat].label} ${p.tip ?? ''}`).includes(nq)) return false
      return true
    })
  }, [q, region, cats, src])

  const selectedPoi = pois.find((p) => p.id === selected) ?? null
  const regionInfo = region === 'tutte' ? null : regions.find((r) => r.id === region) ?? null

  const animateTo = useCallback((target: View) => {
    cancelAnimationFrame(raf.current)
    const from = viewRef.current
    const to = clampView(target)
    const t0 = performance.now()
    const dur = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 420
    const step = (now: number) => {
      const k = dur ? Math.min(1, (now - t0) / dur) : 1
      const e = 1 - Math.pow(1 - k, 3)
      setView({ cx: from.cx + (to.cx - from.cx) * e, cy: from.cy + (to.cy - from.cy) * e, z: from.z + (to.z - from.z) * e })
      if (k < 1) raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
  }, [])

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const pickRegion = (id: RegionId | 'tutte') => {
    setRegion(id)
    setSelected(null)
    if (id === 'tutte') animateTo(home)
    else {
      const r = regions.find((x) => x.id === id)!
      animateTo({ cx: r.cx * U, cy: r.cy * U, z: id === 'vice-city' ? 3 : 2.4 })
    }
  }

  useEffect(() => {
    if (region !== 'tutte') pickRegion(region)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const select = (p: Poi) => {
    setSelected(p.id)
    animateTo({ cx: p.x * U, cy: p.y * U, z: Math.max(viewRef.current.z, 2.6) })
  }

  const zoomBy = (f: number) => {
    const v = viewRef.current
    animateTo({ ...v, z: Math.min(MAX_ZOOM, Math.max(1, v.z * f)) })
  }

  // La rotella deve poter chiamare preventDefault: serve un listener non passivo.
  useEffect(() => {
    const el = svgRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      cancelAnimationFrame(raf.current)
      const v = viewRef.current
      const rect = el.getBoundingClientRect()
      const k0 = Math.max(BASE.w / v.z / rect.width, BASE.h / v.z / rect.height)
      const wx = v.cx + (e.clientX - rect.left - rect.width / 2) * k0
      const wy = v.cy + (e.clientY - rect.top - rect.height / 2) * k0
      const z = Math.min(MAX_ZOOM, Math.max(1, v.z * Math.exp(-e.deltaY * 0.0015)))
      const k1 = Math.max(BASE.w / z / rect.width, BASE.h / z / rect.height)
      setView(
        clampView({
          z,
          cx: wx - (e.clientX - rect.left - rect.width / 2) * k1,
          cy: wy - (e.clientY - rect.top - rect.height / 2) * k1,
        }),
      )
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    cancelAnimationFrame(raf.current)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    ;(e.currentTarget as Element).setPointerCapture?.(e.pointerId)
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), z: viewRef.current.z }
      drag.current = null
    } else {
      drag.current = { x: e.clientX, y: e.clientY, cx: viewRef.current.cx, cy: viewRef.current.cy, moved: false, id: e.pointerId }
    }
  }

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const rect = e.currentTarget.getBoundingClientRect()
    if (pinch.current && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      const d = Math.hypot(a.x - b.x, a.y - b.y)
      const z = Math.min(MAX_ZOOM, Math.max(1, pinch.current.z * (d / pinch.current.d)))
      setView((v) => clampView({ ...v, z }))
      return
    }
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true
    if (!d.moved) return
    const v = viewRef.current
    const k = Math.max(BASE.w / v.z / rect.width, BASE.h / v.z / rect.height)
    setView(clampView({ z: v.z, cx: d.cx - dx * k, cy: d.cy - dy * k }))
  }

  const onPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size < 2) pinch.current = null
    if (drag.current?.id === e.pointerId) {
      const wasDrag = drag.current.moved
      drag.current = null
      if (!wasDrag && !(e.target as Element).closest('.pin')) setSelected(null)
    }
  }

  const vw = BASE.w / view.z
  const vh = BASE.h / view.z
  const viewBox = `${view.cx - vw / 2} ${view.cy - vh / 2} ${vw} ${vh}`
  const inv = 1 / view.z
  const showLabels = view.z >= 2.2

  const toggleCat = (c: PoiCat) =>
    setCats((prev) => {
      const n = new Set(prev)
      if (n.has(c)) n.delete(c)
      else n.add(c)
      return n
    })

  const reset = () => {
    setQ('')
    setCats(new Set())
    setSrc('tutte')
    pickRegion('tutte')
  }

  const rows = 'ABCDEFGHIJKL'.split('')

  return (
    <div className="wrap page page-map">
      <PageHead
        kicker="Mappa interattiva"
        title="La mappa di Leonida"
        lead={`Sei regioni, cinque contee e ${pois.length} luoghi. Quadranti (es. G7) dalla mappa ufficiale Rockstar; geografia stilizzata, non in scala.`}
      />

      <div className="map-layout">
        <aside className="map-side" aria-label="Filtri e elenco luoghi">
          <SearchBox value={q} onChange={setQ} placeholder="Cerca un luogo, un quadrante…" label="Cerca sulla mappa" />

          <div className="side-block">
            <h2>Regione</h2>
            <div className="chips">
              <Chip active={region === 'tutte'} onClick={() => pickRegion('tutte')}>
                Tutta Leonida
              </Chip>
              {regions.map((r) => (
                <Chip key={r.id} active={region === r.id} onClick={() => pickRegion(r.id)}>
                  <i className="dot" style={{ background: r.color }} />
                  {r.name}
                </Chip>
              ))}
              <Chip active={region === 'altro'} onClick={() => pickRegion('altro')}>
                Altre località
              </Chip>
            </div>
            {regionInfo && (
              <div className="region-info" style={{ ['--rc' as string]: regionInfo.color }}>
                <b>{regionInfo.name}</b>
                <em>
                  Quadrante {regionInfo.squares} · {regionInfo.county}
                </em>
                <p>{regionInfo.desc}</p>
              </div>
            )}
          </div>

          <div className="side-block">
            <h2>Tipo di luogo</h2>
            <div className="chips">
              {(Object.keys(poiCats) as PoiCat[]).map((c) => (
                <Chip key={c} active={cats.has(c)} onClick={() => toggleCat(c)} count={pois.filter((p) => p.cat === c).length}>
                  <i className="dot" style={{ background: catColor[c] }} />
                  {poiCats[c].label}
                </Chip>
              ))}
            </div>
          </div>

          <div className="side-block">
            <h2>Fonte</h2>
            <div className="chips">
              <Chip active={src === 'tutte'} onClick={() => setSrc('tutte')}>
                Tutte
              </Chip>
              <Chip active={src === 'ufficiale'} onClick={() => setSrc('ufficiale')}>
                Ufficiale
              </Chip>
              <Chip active={src === 'gioco'} onClick={() => setSrc('gioco')}>
                Dal gioco
              </Chip>
            </div>
            <label className="switch">
              <input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} />
              <span>Mostra griglia dei quadranti</span>
            </label>
            <p className="muted small-note src-note">
              <SourceBadge kind="ufficiale" /> nomi e quadranti dalla mappa Rockstar. <SourceBadge kind="gioco" /> luoghi legati a missioni e trofei, con posizione indicativa.
            </p>
          </div>

          <div className="side-block grow">
            <div className="side-line">
              <h2>
                Luoghi <span className="chip-n">{visible.length}</span>
              </h2>
              <button type="button" className="link-btn" onClick={reset}>
                Azzera filtri
              </button>
            </div>
            <ul className="poi-list">
              {visible.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    className={selected === p.id ? 'on' : ''}
                    onClick={() => select(p)}
                    onMouseEnter={() => setHover(p.id)}
                    onMouseLeave={() => setHover(null)}
                  >
                    <i className="dot" style={{ background: catColor[p.cat] }} />
                    <span>{p.name}</span>
                    <em>{p.sq ?? '·'}</em>
                  </button>
                </li>
              ))}
              {visible.length === 0 && <li className="muted pad">Nessun luogo con questi filtri.</li>}
            </ul>
          </div>
        </aside>

        <div className="map-stage">
          <svg
            ref={svgRef}
            className="map-svg"
            viewBox={viewBox}
            role="img"
            aria-label="Mappa stilizzata di Leonida con i luoghi selezionati"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <defs>
              <linearGradient id="m-sea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#0a2a3f" />
                <stop offset="0.55" stopColor="#07202f" />
                <stop offset="1" stopColor="#041320" />
              </linearGradient>
              <linearGradient id="m-land" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#1d4b52" />
                <stop offset="0.6" stopColor="#173a46" />
                <stop offset="1" stopColor="#12303f" />
              </linearGradient>
              {regions.map((r) => (
                <radialGradient key={r.id} id={`rg-${r.id}`}>
                  <stop offset="0" stopColor={r.color} stopOpacity="0.34" />
                  <stop offset="1" stopColor={r.color} stopOpacity="0" />
                </radialGradient>
              ))}
              <pattern id="m-waves" width="46" height="18" patternUnits="userSpaceOnUse">
                <path d="M0 9c6-6 11-6 17 0s11 6 17 0 9-5 12-2" fill="none" stroke="#19e3d1" strokeOpacity="0.07" strokeWidth="1.2" />
              </pattern>
            </defs>

            <rect data-bg x={BASE.x - 600} y={BASE.y - 600} width={BASE.w + 1200} height={BASE.h + 1200} fill="url(#m-sea)" />
            <rect data-bg x={BASE.x - 600} y={BASE.y - 600} width={BASE.w + 1200} height={BASE.h + 1200} fill="url(#m-waves)" className="map-waves" />

            {showGrid && (
              <g className="m-grid" aria-hidden="true">
                {Array.from({ length: GRID.cols + 1 }, (_, i) => (
                  <line key={`v${i}`} x1={i * U} y1={0} x2={i * U} y2={GRID.rows * U} />
                ))}
                {Array.from({ length: GRID.rows + 1 }, (_, i) => (
                  <line key={`h${i}`} x1={0} y1={i * U} x2={GRID.cols * U} y2={i * U} />
                ))}
                {Array.from({ length: GRID.cols }, (_, i) => (
                  <text key={`c${i}`} x={i * U + U / 2} y={-22} textAnchor="middle">
                    {i + 1}
                  </text>
                ))}
                {rows.map((r, i) => (
                  <text key={r} x={-24} y={i * U + U / 2 + 6} textAnchor="middle">
                    {r}
                  </text>
                ))}
              </g>
            )}

            <path d={land} className="m-land" fill="url(#m-land)" />
            <path d={barrier} className="m-land m-barrier" fill="url(#m-land)" />
            {keysIslands.map((k, i) => (
              <ellipse key={i} cx={k.x * U} cy={k.y * U} rx={k.rx * U} ry={k.ry * U} transform={`rotate(${k.rot} ${k.x * U} ${k.y * U})`} className="m-land" fill="url(#m-land)" />
            ))}
            <path d={swamp} className="m-swamp" />

            {regions.map((r) => (
              <circle
                key={r.id}
                cx={r.cx * U}
                cy={r.cy * U}
                r={r.id === 'keys' ? 230 : r.id === 'vice-city' ? 190 : 170}
                fill={`url(#rg-${r.id})`}
                className={`m-zone${region === r.id ? ' on' : ''}`}
              />
            ))}

            <g className="m-regions" style={{ opacity: view.z > 2.6 ? 0.25 : 1 }} aria-hidden="true">
              {regions.map((r) => (
                <text key={r.id} x={r.lx * U} y={r.ly * U} textAnchor="middle" fill={r.color}>
                  {r.name.toUpperCase()}
                </text>
              ))}
            </g>

            {visible.map((p) => {
              const isSel = selected === p.id
              const isHover = hover === p.id
              const label = showLabels || isSel || isHover
              return (
                <g
                  key={p.id}
                  className={`pin${isSel ? ' sel' : ''}`}
                  transform={`translate(${p.x * U} ${p.y * U}) scale(${inv})`}
                  tabIndex={0}
                  role="button"
                  aria-label={`${p.name}${p.sq ? `, quadrante ${p.sq}` : ''}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    select(p)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      select(p)
                    }
                  }}
                  onPointerDown={(e) => e.stopPropagation()}
                  onMouseEnter={() => setHover(p.id)}
                  onMouseLeave={() => setHover(null)}
                >
                  {isSel && <circle r="22" className="pin-pulse" fill="none" stroke={catColor[p.cat]} />}
                  <circle r="15" fill="transparent" />
                  <circle r="9" fill={catColor[p.cat]} stroke="#06121f" strokeWidth="2.2" />
                  <circle r="12.5" fill="none" stroke="#fff" strokeWidth="1.6" strokeDasharray={p.src === 'ufficiale' ? undefined : '3 3'} opacity="0.9" />
                  {label && (
                    <text x="16" y="5" className="pin-label">
                      {p.name}
                    </text>
                  )}
                </g>
              )
            })}
          </svg>

          <div className="map-ctrl" role="group" aria-label="Zoom">
            <button type="button" onClick={() => zoomBy(1.6)} aria-label="Ingrandisci">
              +
            </button>
            <button type="button" onClick={() => zoomBy(1 / 1.6)} aria-label="Riduci">
              −
            </button>
            <button type="button" onClick={() => animateTo(home)} aria-label="Vista intera">
              ⌂
            </button>
          </div>

          <div className="map-legend" aria-label="Legenda">
            <span>
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <circle cx="12" cy="12" r="9" fill="none" stroke="#fff" strokeWidth="2" />
              </svg>
              Ufficiale
            </span>
            <span>
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <circle cx="12" cy="12" r="9" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="4 3" />
              </svg>
              Dal gioco
            </span>
          </div>

          {selectedPoi ? (
            <div className="poi-panel" role="dialog" aria-label={`Dettaglio: ${selectedPoi.name}`}>
              <button type="button" className="panel-x" onClick={() => setSelected(null)} aria-label="Chiudi dettaglio">
                ×
              </button>
              <p className="poi-cat" style={{ color: catColor[selectedPoi.cat] }}>
                {poiCats[selectedPoi.cat].label}
              </p>
              <h2>{selectedPoi.name}</h2>
              <div className="meta-row tight">
                <SourceBadge kind={selectedPoi.src} />
                {selectedPoi.sq ? <span className="tag">Quadrante {selectedPoi.sq}</span> : <span className="tag">Posizione indicativa</span>}
                <span className="tag tag-cat">{[...regions.map((r) => r), { id: 'altro', name: 'Altre località' }].find((r) => r.id === selectedPoi.region)?.name}</span>
              </div>
              <p>{selectedPoi.desc}</p>
              {selectedPoi.tip && <p className="poi-tip">{selectedPoi.tip}</p>}
            </div>
          ) : (
            <p className="map-hint">Trascina per spostarti, pizzica o usa la rotella per ingrandire, tocca un luogo per i dettagli.</p>
          )}
        </div>
      </div>
    </div>
  )
}
