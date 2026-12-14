import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SourceBadge, norm } from '../components/ui'
import {
  GRID,
  barrierIsland,
  grassriversPath,
  keysIslands,
  lakes,
  landPath,
  poiCats,
  poiGroups,
  pois,
  regions,
  type Poi,
  type PoiCat,
  type PoiSource,
  type RegionId,
} from '../data/map'
import { tracker, trackerGroups } from '../data/tracker'
import { usePersistedSet, usePersistedValue } from '../hooks/usePersisted'

const BASE = { x: -70, y: -50, w: 980, h: 1340 }
const U = GRID.cell
const MAX_ZOOM = 8
const PIN = 24

type MapStyle = 'notte' | 'tramonto' | 'atlante'
type LabelMode = 'auto' | 'sempre' | 'mai'

interface Settings {
  style: MapStyle
  grid: boolean
  zones: boolean
  regionNames: boolean
  cluster: boolean
  hideFound: boolean
  labels: LabelMode
}

const defaultSettings: Settings = { style: 'notte', grid: true, zones: true, regionNames: true, cluster: true, hideFound: false, labels: 'auto' }

const defaultCats = (Object.keys(poiCats) as PoiCat[]).filter((c) => !poiCats[c].hidden)

const icons: Record<PoiCat, string> = {
  citta: 'M4 21V9l6-3v15H4Zm8 0V3l8 4v14h-8Z',
  landmark: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9L12 2.5Z',
  natura: 'M12 2l6.5 10H15l4.5 7H4.5L9 12H5.5L12 2Zm-1 17h2v3h-2v-3Z',
  trasporti: 'M21 15v-2l-8-5V3.5a1 1 0 0 0-2 0V8l-8 5v2l8-2.5V18l-2 1.5V21l3-.9 3 .9v-1.5L13 18v-5.5L21 15Z',
  storia: 'M12 2.5 22 11h-3v9.5h-5.5V14h-3v6.5H5V11H2L12 2.5Z',
  crimine:
    'M11 2h2v2.2c2.3.4 3.6 1.8 3.6 3.7h-2.4c0-.9-.7-1.5-1.6-1.6v3.5l1.4.4c2.2.6 3.6 1.7 3.6 3.7 0 2-1.5 3.4-3.9 3.7V21h-2v-2.3c-2.5-.3-4-1.9-4-4h2.4c.1 1.1.8 1.7 1.9 1.8v-3.7l-1.3-.4C8.3 11.5 7.4 10.3 7.4 8.6c0-1.9 1.4-3.2 3.6-3.5V2Z',
  attivita: 'M5 2.5h2V21H5V2.5Zm3 1h11l-2.5 4.5L19 12.5H8v-9Z',
  segreto:
    'M9.2 8.4c.1-1.6 1.3-2.7 3-2.7 1.7 0 2.9 1 2.9 2.5 0 1.1-.6 1.7-1.5 2.4-.9.7-1.5 1.3-1.5 2.6v.4h-2v-.6c0-1.8.8-2.6 1.8-3.4.7-.5 1.1-.9 1.1-1.4 0-.5-.4-.9-1-.9-.7 0-1.1.4-1.2 1.1H9.2ZM11 16.5h2.2v2.2H11v-2.2Z',
}

const poiSq = (p: Poi) => p.sq ?? 'ind.'

const synonyms: Record<string, string[]> = {
  aeroporto: ['airport', 'airfield', 'vcia', 'air station'],
  aeroporti: ['airport', 'airfield', 'vcia', 'air station'],
  porto: ['port', 'bay'],
  spiaggia: ['beach'],
  palude: ['swamp', 'grassrivers', 'wetland'],
  parco: ['park'],
  banca: ['bank', 'caveau', 'payday'],
  gioielleria: ['jewelry', 'jewel'],
  rapina: ['rapine', 'gang', 'crimine'],
  rapine: ['rapina', 'gang'],
  motel: ['starlet'],
  bar: ['rooftop', 'locali'],
  corsa: ['raceway', 'corse', 'mud', 'speedway'],
  corse: ['raceway', 'corsa', 'mud', 'speedway'],
  isola: ['island', 'key', 'keys'],
  lago: ['lake'],
  citta: ['town', 'downtown', 'quartieri'],
  rifugio: ['safehouse', 'motel', 'hotel'],
}

function tokenMatch(hay: string, token: string) {
  if (hay.includes(token)) return true
  return (synonyms[token] ?? []).some((a) => hay.includes(norm(a)))
}

function readParams() {
  const h = window.location.hash
  const r = h.match(/[?&]r=([a-z-]+)/)?.[1]
  const p = h.match(/[?&]p=(p\d+)/)?.[1]
  return {
    region: (regions.find((x) => x.id === r)?.id ?? 'tutte') as RegionId | 'tutte',
    poi: pois.find((x) => x.id === p)?.id ?? null,
  }
}

const scalePath = (d: string) =>
  d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, a, b) => `${(parseFloat(a) * U).toFixed(1)} ${(parseFloat(b) * U).toFixed(1)}`)

const land = scalePath(landPath)
const barrier = scalePath(barrierIsland)
const swamp = scalePath(grassriversPath)

const zones: { id: RegionId; x0: number; y0: number; x1: number; y1: number }[] = [
  { id: 'kalaga', x0: 3.0, y0: 1.1, x1: 5.7, y1: 3.1 },
  { id: 'port-gellhorn', x0: 1.5, y0: 3.5, x1: 3.6, y1: 5.6 },
  { id: 'ambrosia', x0: 3.7, y0: 3.4, x1: 6.2, y1: 5.5 },
  { id: 'vice-city', x0: 5.8, y0: 5.7, x1: 8.1, y1: 8.4 },
]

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

function CatIcon({ cat, size = 16 }: { cat: PoiCat; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path d={icons[cat]} fill="currentColor" />
    </svg>
  )
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

const regionName = (id: RegionId) => (id === 'altro' ? 'Altre località' : (regions.find((r) => r.id === id)?.name ?? id))

const Chevron = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export default function MapPage() {
  const initial = useMemo(readParams, [])
  const [settings, setSettings] = usePersistedValue<Settings>('leonida:map:settings', defaultSettings)
  const cfg = { ...defaultSettings, ...settings }
  const patch = (p: Partial<Settings>) => setSettings({ ...cfg, ...p })
  const [catList, setCatList] = usePersistedValue<PoiCat[]>('leonida:map:cats', defaultCats)
  const catSet = useMemo(() => new Set(catList), [catList])
  const found = usePersistedSet('leonida:map:found')
  const [counts, setCounts] = usePersistedValue<Record<string, number>>('leonida:map:tracker', {})

  const [q, setQ] = useState('')
  const [region, setRegion] = useState<RegionId | 'tutte'>(initial.region)
  const [src, setSrc] = useState<PoiSource | 'tutte'>('tutte')
  const [selected, setSelected] = useState<string | null>(initial.poi)
  const [hover, setHover] = useState<string | null>(null)
  const [view, setView] = useState<View>(home)
  const [sideOpen, setSideOpen] = useState(() => window.innerWidth > 900)
  const [layersOpen, setLayersOpen] = useState(false)
  const [closedGroups, setClosedGroups] = useState<Set<string>>(new Set(['tracker', 'elenco']))
  const [cursorSq, setCursorSq] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const [size, setSize] = useState({ w: 900, h: 700 })

  const viewRef = useRef(view)
  viewRef.current = view
  const stageRef = useRef<HTMLDivElement | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const searchRef = useRef<HTMLInputElement | null>(null)
  const drag = useRef<{ x: number; y: number; cx: number; cy: number; moved: boolean; id: number } | null>(null)
  const raf = useRef(0)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef<{ d: number; z: number } | null>(null)

  const s0 = Math.min(size.w / BASE.w, size.h / BASE.h)
  const pxPerUnit = s0 * view.z

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const measure = () => setSize({ w: el.clientWidth || 900, h: el.clientHeight || 700 })
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    measure()
    return () => ro.disconnect()
  }, [])

  const tokens = useMemo(() => norm(q.trim()).split(/\s+/).filter(Boolean), [q])
  const matches = useCallback((hay: string) => tokens.every((t) => tokenMatch(hay, t)), [tokens])

  const visible = useMemo(
    () =>
      pois.filter((p) => {
        if (!catSet.has(p.cat)) return false
        if (region !== 'tutte' && p.region !== region) return false
        if (src !== 'tutte' && p.src !== src) return false
        if (cfg.hideFound && found.set.has(p.id) && p.id !== selected) return false
        if (tokens.length) {
          const hay = norm(`${p.name} ${p.desc} ${p.tip ?? ''} ${p.sq ?? ''} ${poiCats[p.cat].label} ${regionName(p.region)}`)
          if (!matches(hay)) return false
        }
        return true
      }),
    [catSet, region, src, cfg.hideFound, found.set, selected, tokens, matches],
  )

  const trackerRows = useMemo(
    () => tracker.filter((t) => !tokens.length || matches(norm(`${t.label} ${t.note} ${t.group} ${t.need ?? ''} raccolte tracker`))),
    [tokens, matches],
  )

  const selectedPoi = pois.find((p) => p.id === selected) ?? null
  const regionInfo = region === 'tutte' || region === 'altro' ? null : (regions.find((r) => r.id === region) ?? null)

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

  const setHash = (p: string | null) => {
    try {
      window.history.replaceState(null, '', p ? `#/mappa?p=${p}` : '#/mappa')
    } catch {
      /* ignora */
    }
  }

  const select = useCallback(
    (p: Poi, closeSide = false) => {
      setSelected(p.id)
      setHash(p.id)
      if (closeSide && window.innerWidth <= 900) setSideOpen(false)
      animateTo({ cx: p.x * U, cy: p.y * U, z: Math.max(viewRef.current.z, 3) })
    },
    [animateTo],
  )

  const clearSelection = useCallback(() => {
    setSelected(null)
    setHash(null)
  }, [])

  const pickRegion = (id: RegionId | 'tutte') => {
    setRegion(id)
    clearSelection()
    if (id === 'tutte' || id === 'altro') animateTo(home)
    else {
      const r = regions.find((x) => x.id === id)!
      animateTo({ cx: r.cx * U, cy: r.cy * U, z: id === 'vice-city' ? 3 : 2.4 })
    }
  }

  useEffect(() => {
    if (initial.poi) {
      const p = pois.find((x) => x.id === initial.poi)!
      animateTo({ cx: p.x * U, cy: p.y * U, z: 3 })
    } else if (initial.region !== 'tutte') pickRegion(initial.region)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const zoomBy = useCallback(
    (f: number) => {
      const v = viewRef.current
      animateTo({ ...v, z: Math.min(MAX_ZOOM, Math.max(1, v.z * f)) })
    },
    [animateTo],
  )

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
      setView(clampView({ z, cx: wx - (e.clientX - rect.left - rect.width / 2) * k1, cy: wy - (e.clientY - rect.top - rect.height / 2) * k1 }))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      const typing = tag === 'INPUT' || tag === 'TEXTAREA'
      if (e.key === 'Escape') {
        if (layersOpen) setLayersOpen(false)
        else if (selected) clearSelection()
        else if (typing) (e.target as HTMLElement).blur()
        return
      }
      if (typing) return
      if (e.key === '/') {
        e.preventDefault()
        setSideOpen(true)
        window.setTimeout(() => searchRef.current?.focus(), 30)
      } else if (e.key === '+' || e.key === '=') zoomBy(1.5)
      else if (e.key === '-') zoomBy(1 / 1.5)
      else if (e.key === '0') animateTo(home)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [layersOpen, selected, clearSelection, animateTo, zoomBy])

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
    const v = viewRef.current
    const k = Math.max(BASE.w / v.z / rect.width, BASE.h / v.z / rect.height)
    if (e.pointerType === 'mouse') {
      const wx = v.cx + (e.clientX - rect.left - rect.width / 2) * k
      const wy = v.cy + (e.clientY - rect.top - rect.height / 2) * k
      const col = Math.floor(wx / U) + 1
      const row = Math.floor(wy / U)
      setCursorSq(col >= 1 && col <= GRID.cols && row >= 0 && row < GRID.rows ? `${'ABCDEFGHIJKL'[row]}${col}` : null)
    }
    if (pinch.current && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      const d = Math.hypot(a.x - b.x, a.y - b.y)
      const z = Math.min(MAX_ZOOM, Math.max(1, pinch.current.z * (d / pinch.current.d)))
      setView((cur) => clampView({ ...cur, z }))
      return
    }
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true
    if (!d.moved) return
    setView(clampView({ z: v.z, cx: d.cx - dx * k, cy: d.cy - dy * k }))
  }

  const onPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size < 2) pinch.current = null
    if (drag.current?.id === e.pointerId) {
      const wasDrag = drag.current.moved
      drag.current = null
      if (!wasDrag && !(e.target as Element).closest('.pin, .cluster')) {
        clearSelection()
        setLayersOpen(false)
      }
    }
  }

  const vw = BASE.w / view.z
  const vh = BASE.h / view.z
  const viewBox = `${view.cx - vw / 2} ${view.cy - vh / 2} ${vw} ${vh}`
  const ps = 1 / pxPerUnit

  const clusters = useMemo(() => {
    const solo: Poi[] = []
    const groups: { x: number; y: number; items: Poi[] }[] = []
    if (!cfg.cluster || view.z >= 2.8) return { solo: visible, groups }
    const cell = 52 / pxPerUnit
    const map = new Map<string, Poi[]>()
    for (const p of visible) {
      if (p.id === selected || p.id === hover) {
        solo.push(p)
        continue
      }
      const key = `${Math.floor((p.x * U) / cell)},${Math.floor((p.y * U) / cell)}`
      const arr = map.get(key)
      if (arr) arr.push(p)
      else map.set(key, [p])
    }
    map.forEach((items) => {
      if (items.length === 1) solo.push(items[0])
      else groups.push({ x: items.reduce((a, p) => a + p.x, 0) / items.length, y: items.reduce((a, p) => a + p.y, 0) / items.length, items })
    })
    return { solo, groups }
  }, [visible, cfg.cluster, view.z, pxPerUnit, selected, hover])

  const toggleCat = (c: PoiCat) => setCatList(catSet.has(c) ? catList.filter((x) => x !== c) : [...catList, c])
  const toggleGroup = (id: string) =>
    setClosedGroups((prev) => {
      const n = new Set(prev)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })

  const resetAll = () => {
    setQ('')
    setSrc('tutte')
    setCatList(defaultCats)
    pickRegion('tutte')
  }

  const bump = (id: string, delta: number, total: number) =>
    setCounts({ ...counts, [id]: Math.min(total, Math.max(0, (counts[id] ?? 0) + delta)) })

  const share = async (p: Poi) => {
    const url = `${window.location.origin}${window.location.pathname}#/mappa?p=${p.id}`
    if (await copyText(url)) {
      setCopied(p.id)
      window.setTimeout(() => setCopied((c) => (c === p.id ? null : c)), 1600)
    }
  }

  const rowsLetters = 'ABCDEFGHIJKL'.split('')
  const totalFound = pois.filter((p) => found.set.has(p.id)).length
  const labelMode = cfg.labels
  const showRegionNames = cfg.regionNames && view.z < 2.8
  const catCount = (c: PoiCat) => pois.filter((p) => p.cat === c).length
  const catFound = (c: PoiCat) => pois.filter((p) => p.cat === c && found.set.has(p.id)).length

  const focusCluster = (g: { x: number; y: number }) =>
    animateTo({ cx: g.x * U, cy: g.y * U, z: Math.min(MAX_ZOOM, Math.max(view.z * 2.2, 2.9)) })

  return (
    <div className={`map-app${sideOpen ? '' : ' side-closed'}`}>
      <aside className="map-side" aria-label="Filtri e elenco luoghi">
        <div className="side-banner">
          <div>
            <p className="kicker">Atlante interattivo</p>
            <h1>Mappa di Leonida</h1>
            <p className="side-sub">{pois.length} luoghi · 6 regioni · quadranti ufficiali</p>
          </div>
          <button type="button" className="icon-btn" onClick={() => setSideOpen(false)} aria-label="Chiudi pannello filtri">
            ×
          </button>
        </div>

        <div className="side-scroll">
          <div className="side-tools">
            <button type="button" className="mini-btn" onClick={() => setCatList(Object.keys(poiCats) as PoiCat[])}>
              Mostra tutti
            </button>
            <button type="button" className="mini-btn" onClick={() => setCatList([])}>
              Nascondi tutti
            </button>
          </div>

          <label className="search map-search">
            <span className="sr-only">Cerca luoghi, categorie e raccolte</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M15.5 15.5 21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              ref={searchRef}
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cerca: aeroporto, banca, G7, palude…"
              autoComplete="off"
              spellCheck={false}
            />
          </label>

          <div className="region-row" role="group" aria-label="Regione">
            <button type="button" className={`rchip${region === 'tutte' ? ' on' : ''}`} aria-pressed={region === 'tutte'} onClick={() => pickRegion('tutte')}>
              Tutta Leonida
            </button>
            {regions.map((r) => (
              <button
                key={r.id}
                type="button"
                className={`rchip${region === r.id ? ' on' : ''}`}
                aria-pressed={region === r.id}
                onClick={() => pickRegion(r.id)}
              >
                <i className="dot" style={{ background: r.color }} />
                {r.name}
              </button>
            ))}
            <button type="button" className={`rchip${region === 'altro' ? ' on' : ''}`} aria-pressed={region === 'altro'} onClick={() => pickRegion('altro')}>
              Altre località
            </button>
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

          <div className="src-row" role="group" aria-label="Fonte dei dati">
            {(['tutte', 'ufficiale', 'gioco'] as const).map((s) => (
              <button key={s} type="button" className={`rchip${src === s ? ' on' : ''}`} aria-pressed={src === s} onClick={() => setSrc(s)}>
                {s === 'tutte' ? 'Tutte le fonti' : s === 'ufficiale' ? 'Ufficiale' : 'Dal gioco'}
              </button>
            ))}
          </div>

          {poiGroups.map((g) => {
            const open = !closedGroups.has(g.id)
            const total = g.cats.reduce((a, c) => a + catCount(c), 0)
            return (
              <section key={g.id} className="grp">
                <button type="button" className="grp-head" aria-expanded={open} onClick={() => toggleGroup(g.id)}>
                  <span>{g.label}</span>
                  <em>{total}</em>
                  <Chevron />
                </button>
                {open && (
                  <ul className="cat-list">
                    {g.cats.map((c) => {
                      const on = catSet.has(c)
                      const f = catFound(c)
                      return (
                        <li key={c}>
                          <button type="button" className={`cat-row${on ? ' on' : ''}`} aria-pressed={on} onClick={() => toggleCat(c)} style={{ ['--c' as string]: poiCats[c].color }}>
                            <span className="cat-ico">
                              <CatIcon cat={c} size={15} />
                            </span>
                            <span className="cat-name">{poiCats[c].label}</span>
                            <span className="cat-n">{f ? `${f}/${catCount(c)}` : catCount(c)}</span>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </section>
            )
          })}

          <section className="grp">
            <button type="button" className="grp-head" aria-expanded={!closedGroups.has('tracker')} onClick={() => toggleGroup('tracker')}>
              <span>Tracker raccolte</span>
              <em>{trackerRows.length}</em>
              <Chevron />
            </button>
            {!closedGroups.has('tracker') && (
              <div className="tracker">
                <p className="muted small-note">Conteggi dal gioco senza posizioni sulla mappa: usa i contatori per tenere il conto di ciò che trovi.</p>
                {trackerGroups.map((tg) => {
                  const rows = trackerRows.filter((t) => t.group === tg)
                  if (!rows.length) return null
                  return (
                    <div key={tg}>
                      <h3 className="tk-group">{tg}</h3>
                      <ul className="tk-list">
                        {rows.map((t) => {
                          const v = counts[t.id] ?? 0
                          return (
                            <li key={t.id} className={v >= t.total ? 'full' : ''}>
                              <div className="tk-top">
                                <span className="tk-name" title={t.note}>
                                  {t.label}
                                </span>
                                <span className="tk-step">
                                  <button type="button" aria-label={`Meno: ${t.label}`} onClick={() => bump(t.id, -1, t.total)}>
                                    −
                                  </button>
                                  <b>
                                    {v}/{t.total}
                                  </b>
                                  <button type="button" aria-label={`Più: ${t.label}`} onClick={() => bump(t.id, 1, t.total)}>
                                    +
                                  </button>
                                </span>
                              </div>
                              <div className="tk-bar">
                                <i style={{ width: `${(v / t.total) * 100}%` }} />
                              </div>
                              {t.need && <small>{t.need}</small>}
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                  )
                })}
                {trackerRows.length === 0 && <p className="muted pad">Nessuna raccolta corrisponde.</p>}
              </div>
            )}
          </section>

          <section className="grp">
            <button type="button" className="grp-head" aria-expanded={!closedGroups.has('elenco')} onClick={() => toggleGroup('elenco')}>
              <span>Elenco luoghi visibili</span>
              <em>{visible.length}</em>
              <Chevron />
            </button>
            {!closedGroups.has('elenco') && (
              <ul className="poi-list">
                {visible.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      className={selected === p.id ? 'on' : ''}
                      onClick={() => select(p, true)}
                      onMouseEnter={() => setHover(p.id)}
                      onMouseLeave={() => setHover(null)}
                    >
                      <i className="dot" style={{ background: poiCats[p.cat].color }} />
                      <span>{p.name}</span>
                      <em>{poiSq(p)}</em>
                    </button>
                  </li>
                ))}
                {visible.length === 0 && <li className="muted pad">Nessun luogo con questi filtri.</li>}
              </ul>
            )}
          </section>

          <div className="side-foot">
            <p className="muted small-note">
              <SourceBadge kind="ufficiale" /> nomi e quadranti dalla mappa Rockstar. <SourceBadge kind="gioco" /> luoghi legati a missioni e trofei, con posizione indicativa. Geografia stilizzata, non in scala.
            </p>
            <div className="side-foot-row">
              <span className="muted small-note">{totalFound} luoghi segnati come visitati</span>
              <button type="button" className="link-btn" onClick={resetAll}>
                Azzera filtri
              </button>
            </div>
          </div>
        </div>
      </aside>

      <div className="map-stage" ref={stageRef} data-style={cfg.style}>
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
          onPointerLeave={() => setCursorSq(null)}
        >
          <defs>
            <linearGradient id="m-sea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: 'var(--m-sea-a)' }} />
              <stop offset="0.55" style={{ stopColor: 'var(--m-sea-b)' }} />
              <stop offset="1" style={{ stopColor: 'var(--m-sea-c)' }} />
            </linearGradient>
            <linearGradient id="m-land" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" style={{ stopColor: 'var(--m-land-a)' }} />
              <stop offset="1" style={{ stopColor: 'var(--m-land-b)' }} />
            </linearGradient>
            <pattern id="m-waves" width="46" height="18" patternUnits="userSpaceOnUse">
              <path d="M0 9c6-6 11-6 17 0s11 6 17 0 9-5 12-2" fill="none" style={{ stroke: 'var(--m-wave)' }} strokeWidth="1.2" />
            </pattern>
            <pattern id="m-hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
              <line x1="0" y1="0" x2="0" y2="9" style={{ stroke: 'var(--m-hatch)' }} strokeWidth="2" />
            </pattern>
            <clipPath id="m-landclip">
              <path d={land} />
              <path d={barrier} />
            </clipPath>
            <filter id="m-blur" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="26" />
            </filter>
            <radialGradient id="m-keyzone">
              <stop offset="0" stopColor={regions[1].color} stopOpacity="0.3" />
              <stop offset="1" stopColor={regions[1].color} stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect x={BASE.x - 800} y={BASE.y - 800} width={BASE.w + 1600} height={BASE.h + 1600} fill="url(#m-sea)" />
          <rect x={BASE.x - 800} y={BASE.y - 800} width={BASE.w + 1600} height={BASE.h + 1600} fill="url(#m-waves)" className="map-waves" />

          {cfg.grid && (
            <g className="m-grid" aria-hidden="true">
              {Array.from({ length: GRID.cols + 1 }, (_, i) => (
                <line key={`v${i}`} x1={i * U} y1={0} x2={i * U} y2={GRID.rows * U} />
              ))}
              {Array.from({ length: GRID.rows + 1 }, (_, i) => (
                <line key={`h${i}`} x1={0} y1={i * U} x2={GRID.cols * U} y2={i * U} />
              ))}
              {Array.from({ length: GRID.cols }, (_, i) => (
                <text key={`c${i}`} x={i * U + U / 2} y={-18} textAnchor="middle">
                  {i + 1}
                </text>
              ))}
              {rowsLetters.map((r, i) => (
                <text key={r} x={-22} y={i * U + U / 2 + 7} textAnchor="middle">
                  {r}
                </text>
              ))}
            </g>
          )}

          <g className="m-shelf">
            <path d={land} />
            <path d={barrier} />
          </g>
          <path d={land} className="m-land" fill="url(#m-land)" />
          <path d={barrier} className="m-land m-barrier" fill="url(#m-land)" />
          {keysIslands.map((k, i) => (
            <ellipse key={i} cx={k.x * U} cy={k.y * U} rx={k.rx * U} ry={k.ry * U} transform={`rotate(${k.rot} ${k.x * U} ${k.y * U})`} className="m-land" fill="url(#m-land)" />
          ))}
          <g clipPath="url(#m-landclip)">
            <rect x={0} y={0} width={GRID.cols * U} height={GRID.rows * U} fill="url(#m-hatch)" opacity="0.55" />
          </g>
          <path d={swamp} className="m-swamp" />
          {lakes.map((l) => (
            <ellipse key={l.name} cx={l.x * U} cy={l.y * U} rx={l.rx * U} ry={l.ry * U} className="m-lake" />
          ))}

          {cfg.zones && (
            <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
              <g clipPath="url(#m-landclip)">
                <g filter="url(#m-blur)">
                  {zones.map((z) => {
                    const r = regions.find((x) => x.id === z.id)!
                    return (
                      <rect
                        key={z.id}
                        x={z.x0 * U}
                        y={z.y0 * U}
                        width={(z.x1 - z.x0) * U}
                        height={(z.y1 - z.y0) * U}
                        rx="60"
                        fill={r.color}
                        opacity={region === z.id ? 0.55 : region === 'tutte' ? 0.2 : 0.1}
                      />
                    )
                  })}
                </g>
              </g>
              <circle cx={4.1 * U} cy={11.3 * U} r={230} fill="url(#m-keyzone)" opacity={region === 'keys' ? 1 : 0.7} />
            </g>
          )}

          {showRegionNames && (
            <g className="m-regions" aria-hidden="true">
              {regions.map((r) => (
                <text key={r.id} x={r.lx * U} y={r.ly * U} textAnchor="middle" fill={r.color} opacity={region === 'tutte' || region === r.id ? 1 : 0.35}>
                  {r.name.toUpperCase()}
                </text>
              ))}
            </g>
          )}

          {view.z > 1.6 && (
            <g className="m-lakelabels" aria-hidden="true">
              {lakes.map((l) => (
                <text key={l.name} x={l.x * U} y={l.y * U + 4} textAnchor="middle" style={{ fontSize: 14 * ps }}>
                  {l.name}
                </text>
              ))}
            </g>
          )}

          {clusters.groups.map((g, i) => (
            <g
              key={`cl${i}`}
              className="cluster"
              transform={`translate(${g.x * U} ${g.y * U}) scale(${ps})`}
              tabIndex={0}
              role="button"
              aria-label={`Gruppo di ${g.items.length} luoghi: ingrandisci`}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation()
                focusCluster(g)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  focusCluster(g)
                }
              }}
            >
              <circle r={19 + Math.min(8, g.items.length / 2)} className="cl-halo" />
              <circle r={15 + Math.min(6, g.items.length / 3)} className="cl-body" />
              <text textAnchor="middle" y="5">
                {g.items.length}
              </text>
            </g>
          ))}

          {clusters.solo.map((p) => {
            const isSel = selected === p.id
            const isHover = hover === p.id
            const isFound = found.set.has(p.id)
            const c = poiCats[p.cat].color
            const label = labelMode === 'sempre' || isSel || isHover || (labelMode === 'auto' && view.z >= 2.2)
            return (
              <g
                key={p.id}
                className={`pin${isSel ? ' sel' : ''}${isFound ? ' found' : ''}`}
                transform={`translate(${p.x * U} ${p.y * U}) scale(${ps})`}
                tabIndex={0}
                role="button"
                aria-label={`${p.name}${p.sq ? `, quadrante ${p.sq}` : ''}${isFound ? ', visitato' : ''}`}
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
                onFocus={() => setHover(p.id)}
                onBlur={() => setHover(null)}
              >
                {isSel && <rect x={-PIN} y={-PIN} width={PIN * 2} height={PIN * 2} rx="14" className="pin-pulse" style={{ stroke: c }} />}
                <rect x={-PIN / 2 - 5} y={-PIN / 2 - 5} width={PIN + 10} height={PIN + 10} fill="transparent" />
                <rect
                  x={-PIN / 2 - 2}
                  y={-PIN / 2 - 2}
                  width={PIN + 4}
                  height={PIN + 4}
                  rx="9"
                  fill="none"
                  className="pin-ring"
                  strokeDasharray={p.src === 'ufficiale' ? undefined : '3.5 3'}
                />
                <rect x={-PIN / 2} y={-PIN / 2} width={PIN} height={PIN} rx="7" fill={c} className="pin-tile" />
                <g transform="translate(-8 -8) scale(0.6667)" style={{ color: '#06121f' }}>
                  <path d={icons[p.cat]} fill="currentColor" />
                </g>
                {isFound && (
                  <g transform="translate(9 -9)">
                    <circle r="7" fill="#19e3d1" stroke="#06121f" strokeWidth="2" />
                    <path d="m-3.2 0.2 2.2 2.2 4.2-4.4" fill="none" stroke="#06121f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                )}
                {label && (
                  <text x={PIN / 2 + 8} y="4.5" className="pin-label">
                    {p.name}
                  </text>
                )}
              </g>
            )
          })}
        </svg>

        {!sideOpen && (
          <button type="button" className="fab-filter" onClick={() => setSideOpen(true)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 6h16M7 12h10M10 18h4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            Filtri e luoghi <span>{visible.length}</span>
          </button>
        )}

        <div className="map-top-right">
          <button type="button" className={`ctrl-btn${layersOpen ? ' on' : ''}`} aria-expanded={layersOpen} aria-label="Livelli e stile della mappa" onClick={() => setLayersOpen(!layersOpen)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          {layersOpen && (
            <div className="layers-pop" role="dialog" aria-label="Livelli e stile">
              <h2>Stile mappa</h2>
              <div className="style-row">
                {(
                  [
                    ['notte', 'Notte'],
                    ['tramonto', 'Tramonto'],
                    ['atlante', 'Atlante'],
                  ] as [MapStyle, string][]
                ).map(([id, label]) => (
                  <button key={id} type="button" className={`style-opt style-${id}${cfg.style === id ? ' on' : ''}`} aria-pressed={cfg.style === id} onClick={() => patch({ style: id })}>
                    <i />
                    {label}
                  </button>
                ))}
              </div>
              <h2>Livelli</h2>
              {(
                [
                  ['grid', 'Griglia dei quadranti'],
                  ['zones', 'Zone delle regioni'],
                  ['regionNames', 'Nomi delle regioni'],
                  ['cluster', 'Raggruppa luoghi vicini'],
                  ['hideFound', 'Nascondi luoghi visitati'],
                ] as [keyof Settings, string][]
              ).map(([k, label]) => (
                <label key={k} className="switch">
                  <input type="checkbox" checked={cfg[k] as boolean} onChange={(e) => patch({ [k]: e.target.checked } as Partial<Settings>)} />
                  <span>{label}</span>
                </label>
              ))}
              <h2>Etichette dei luoghi</h2>
              <div className="style-row">
                {(
                  [
                    ['auto', 'Con lo zoom'],
                    ['sempre', 'Sempre'],
                    ['mai', 'Mai'],
                  ] as [LabelMode, string][]
                ).map(([id, label]) => (
                  <button key={id} type="button" className={`rchip${cfg.labels === id ? ' on' : ''}`} aria-pressed={cfg.labels === id} onClick={() => patch({ labels: id })}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="map-bottom-right">
          <div className="map-ctrl" role="group" aria-label="Zoom">
            <button type="button" onClick={() => zoomBy(1.6)} aria-label="Ingrandisci">
              +
            </button>
            <button type="button" onClick={() => zoomBy(1 / 1.6)} aria-label="Riduci">
              −
            </button>
            <button type="button" onClick={() => animateTo(home)} aria-label="Vista intera">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>

        <div className="map-status">
          <svg className="compass" viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeOpacity="0.4" />
            <path d="M20 5 24 20H16Z" fill="var(--pink)" />
            <path d="M20 35 16 20h8Z" fill="currentColor" opacity="0.5" />
          </svg>
          <span>
            Quadrante <b>{cursorSq ?? '—'}</b>
          </span>
          <span>
            Zoom <b>{view.z.toFixed(1)}×</b>
          </span>
          <span className="legend">
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
              <rect x="4" y="4" width="16" height="16" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
            Ufficiale
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
              <rect x="4" y="4" width="16" height="16" rx="5" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" />
            </svg>
            Dal gioco
          </span>
        </div>

        {selectedPoi ? (
          <div className="poi-panel" role="dialog" aria-label={`Dettaglio: ${selectedPoi.name}`} style={{ ['--c' as string]: poiCats[selectedPoi.cat].color }}>
            <button type="button" className="panel-x" onClick={clearSelection} aria-label="Chiudi dettaglio">
              ×
            </button>
            <p className="poi-cat">
              <span className="cat-ico">
                <CatIcon cat={selectedPoi.cat} size={14} />
              </span>
              {poiCats[selectedPoi.cat].label}
            </p>
            <h2>{selectedPoi.name}</h2>
            <div className="meta-row tight">
              <SourceBadge kind={selectedPoi.src} />
              {selectedPoi.sq ? <span className="tag">Quadrante {selectedPoi.sq}</span> : <span className="tag">Posizione indicativa</span>}
              <span className="tag tag-cat">{regionName(selectedPoi.region)}</span>
            </div>
            <p>{selectedPoi.desc}</p>
            {selectedPoi.tip && <p className="poi-tip">{selectedPoi.tip}</p>}
            <div className="poi-actions">
              <button
                type="button"
                className={`btn btn-sm${found.set.has(selectedPoi.id) ? ' btn-done' : ''}`}
                aria-pressed={found.set.has(selectedPoi.id)}
                onClick={() => found.toggle(selectedPoi.id)}
              >
                {found.set.has(selectedPoi.id) ? '✓ Visitato' : 'Segna come visitato'}
              </button>
              <button type="button" className="btn btn-sm btn-line" onClick={() => share(selectedPoi)}>
                {copied === selectedPoi.id ? 'Link copiato!' : 'Copia link'}
              </button>
              {selectedPoi.region !== 'altro' && region !== selectedPoi.region && (
                <button type="button" className="btn btn-sm btn-line" onClick={() => pickRegion(selectedPoi.region)}>
                  Mostra regione
                </button>
              )}
            </div>
          </div>
        ) : (
          <p className="map-hint">Trascina per spostarti · rotella o pizzico per lo zoom · tocca un luogo · «/» per cercare</p>
        )}
      </div>
    </div>
  )
}
