import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MarkerClusterGroup } from 'leaflet.markercluster'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SourceBadge, norm } from '../components/ui'
import {
  POSTER,
  ROW_LETTERS,
  poiCats,
  poiGroups,
  pois,
  regions,
  squareOf,
  type Poi,
  type PoiCat,
  type PoiSource,
  type RegionId,
} from '../data/map'
import { tracker, trackerGroups } from '../data/tracker'
import { usePersistedSet, usePersistedValue } from '../hooks/usePersisted'

const Z = POSTER.nativeZoom
const S = 2 ** Z
const MAX_ZOOM = Z + 2

type MapStyle = 'ufficiale' | 'attenuata'
type LabelMode = 'auto' | 'sempre' | 'mai'

interface Settings {
  style: MapStyle
  grid: boolean
  zones: boolean
  cluster: boolean
  hideFound: boolean
  labels: LabelMode
}

const defaultSettings: Settings = { style: 'ufficiale', grid: false, zones: false, cluster: true, hideFound: false, labels: 'auto' }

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
    'M9.2 8.4c.1-1.6 1.3-2.7 3-2.7 1.7 0 2.9 1 2.9 2.5 0 1.1-.6 1.7-1.5 2.4-.9.7-1.5 1.3-1.5 2.6v.4h-2v-.6c0-1.8.8-2.6 1.8-3.4.7-.5 1.1-.9 1.1-1.4 0-.5-.4-.9-1-.9-.7 0-1.100.4-1.200 1.100H9.200ZM11 16.5h2.200v2.200H11v-2.200Z',
}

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
  isola: ['island', 'key', 'keys', 'isole'],
  isole: ['island', 'key', 'keys'],
  lago: ['lake'],
  citta: ['town', 'downtown', 'quartieri'],
  rifugio: ['safehouse', 'motel', 'hotel'],
  prigione: ['prison', 'correctional'],
  carcere: ['prison', 'correctional'],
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

/* gx/gy (griglia ufficiale) -> coordinate Leaflet. A zoom nativo 1 unità = 1 pixel del poster / 32. */
const toLL = (gx: number, gy: number): L.LatLngTuple => [-(POSTER.originY + POSTER.cell * gy) / S, (POSTER.originX + POSTER.cell * gx) / S]
const fromLL = (ll: L.LatLng) => ({ gx: (ll.lng * S - POSTER.originX) / POSTER.cell, gy: (-ll.lat * S - POSTER.originY) / POSTER.cell })

const FRAME = {
  x0: 193,
  x1: 5575,
  y0: 197,
  y1: 7705,
}
const frameBounds = L.latLngBounds([-FRAME.y1 / S, FRAME.x0 / S], [-FRAME.y0 / S, FRAME.x1 / S])
const posterBounds = L.latLngBounds([-POSTER.height / S, 0], [0, POSTER.width / S])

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

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string)

function poiIcon(p: Poi, found: boolean) {
  const c = poiCats[p.cat].color
  return L.divIcon({
    className: 'poi-icon',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    html: `<div class="poi-tile ${p.src}" style="--c:${c}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[p.cat]}" fill="currentColor"/></svg>${found ? '<i class="ok" aria-hidden="true">✓</i>' : ''}</div>`,
  })
}

export default function MapPage() {
  const initial = useMemo(readParams, [])
  const [settings, setSettings] = usePersistedValue<Settings>('leonida:map:settings:v2', defaultSettings)
  const cfg: Settings = { ...defaultSettings, ...settings }
  const patch = (p: Partial<Settings>) => setSettings({ ...cfg, ...p })
  const [catList, setCatList] = usePersistedValue<PoiCat[]>('leonida:map:cats:v2', defaultCats)
  const catSet = useMemo(() => new Set(catList), [catList])
  const found = usePersistedSet('leonida:map:found:v2')
  const [counts, setCounts] = usePersistedValue<Record<string, number>>('leonida:map:tracker', {})

  const [q, setQ] = useState('')
  const [region, setRegion] = useState<RegionId | 'tutte'>(initial.region)
  const [src, setSrc] = useState<PoiSource | 'tutte'>('tutte')
  const [selected, setSelected] = useState<string | null>(initial.poi)
  const [sideOpen, setSideOpen] = useState(() => window.innerWidth > 900)
  const [layersOpen, setLayersOpen] = useState(false)
  const [closedGroups, setClosedGroups] = useState<Set<string>>(new Set(['tracker', 'elenco']))
  const [cursorSq, setCursorSq] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const [zoom, setZoom] = useState(2)
  const [minZoom, setMinZoom] = useState(2)
  const [ready, setReady] = useState(false)

  const stageRef = useRef<HTMLDivElement | null>(null)
  const mapEl = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.LayerGroup | null>(null)
  const selRef = useRef<L.Marker | null>(null)
  const gridRef = useRef<L.LayerGroup | null>(null)
  const zoneRef = useRef<L.LayerGroup | null>(null)
  const searchRef = useRef<HTMLInputElement | null>(null)
  const selectRef = useRef<(p: Poi) => void>(() => {})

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
          const hay = norm(`${p.name} ${p.desc} ${p.tip ?? ''} ${p.sq} ${poiCats[p.cat].label} ${regionName(p.region)}`)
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

  const setHash = (p: string | null) => {
    try {
      window.history.replaceState(null, '', p ? `#/mappa?p=${p}` : '#/mappa')
    } catch {
      /* ignora */
    }
  }

  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const flyToPoi = useCallback((p: Poi) => {
    const map = mapRef.current
    if (!map) return
    const z = Math.max(map.getZoom(), Z - 0.5)
    if (reduced()) map.setView(toLL(p.gx, p.gy), z, { animate: false })
    else map.flyTo(toLL(p.gx, p.gy), z, { duration: 0.7 })
  }, [])

  const select = useCallback(
    (p: Poi, closeSide = false) => {
      setSelected(p.id)
      setHash(p.id)
      if (closeSide && window.innerWidth <= 900) setSideOpen(false)
      flyToPoi(p)
    },
    [flyToPoi],
  )
  selectRef.current = select

  const clearSelection = useCallback(() => {
    setSelected(null)
    setHash(null)
  }, [])

  const goHome = useCallback(() => {
    mapRef.current?.fitBounds(frameBounds, { animate: !reduced(), padding: [8, 8] })
  }, [])

  const pickRegion = useCallback(
    (id: RegionId | 'tutte') => {
      setRegion(id)
      clearSelection()
      const map = mapRef.current
      if (!map) return
      if (id === 'tutte' || id === 'altro') goHome()
      else {
        const [x0, y0, x1, y1] = regions.find((x) => x.id === id)!.bounds
        map.fitBounds(L.latLngBounds(toLL(x0, y1), toLL(x1, y0)), { animate: !reduced(), padding: [30, 30], maxZoom: Z - 0.5 })
      }
    },
    [clearSelection, goHome],
  )

  /* creazione mappa */
  useEffect(() => {
    const el = mapEl.current
    if (!el) return
    const map = L.map(el, {
      crs: L.CRS.Simple,
      zoomControl: false,
      attributionControl: false,
      keyboard: false,
      minZoom: -1,
      maxZoom: MAX_ZOOM,
      zoomSnap: 0.25,
      zoomDelta: 0.5,
      wheelPxPerZoomLevel: 110,
      maxBounds: frameBounds.pad(0.04),
      maxBoundsViscosity: 0.85,
      worldCopyJump: false,
    })
    L.tileLayer(`${import.meta.env.BASE_URL}tiles/{z}/{x}/{y}.webp`, {
      tileSize: 256,
      minNativeZoom: 0,
      maxNativeZoom: Z,
      minZoom: -1,
      maxZoom: MAX_ZOOM,
      noWrap: true,
      bounds: posterBounds,
      keepBuffer: 3,
    }).addTo(map)
    map.fitBounds(frameBounds, { animate: false, padding: [8, 8] })
    const fit = map.getBoundsZoom(frameBounds, false, L.point(16, 16))
    map.setMinZoom(fit - 0.25)
    setMinZoom(fit)
    setZoom(map.getZoom())
    map.on('zoomend', () => setZoom(map.getZoom()))
    map.on('mousemove', (e: L.LeafletMouseEvent) => {
      const { gx, gy } = fromLL(e.latlng)
      setCursorSq(squareOf(gx, gy))
    })
    map.on('mouseout', () => setCursorSq(null))
    map.on('click', () => {
      setSelected(null)
      setHash(null)
      setLayersOpen(false)
    })
    mapRef.current = map
    setReady(true)

    const ro = new ResizeObserver(() => {
      map.invalidateSize({ animate: false })
      const f = map.getBoundsZoom(frameBounds, false, L.point(16, 16))
      map.setMinZoom(f - 0.25)
      setMinZoom(f)
      if (map.getZoom() < f - 0.25) map.setZoom(f, { animate: false })
    })
    if (stageRef.current) ro.observe(stageRef.current)

    return () => {
      ro.disconnect()
      map.remove()
      mapRef.current = null
      markersRef.current = null
      selRef.current = null
      gridRef.current = null
      zoneRef.current = null
      setReady(false)
    }
  }, [])

  /* parametri iniziali (link condivisibili) */
  useEffect(() => {
    if (!ready) return
    if (initial.poi) {
      const p = pois.find((x) => x.id === initial.poi)!
      mapRef.current?.setView(toLL(p.gx, p.gy), Z - 0.5, { animate: false })
    } else if (initial.region !== 'tutte') pickRegion(initial.region)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])

  useEffect(() => {
    if (!ready) return
    window.setTimeout(() => mapRef.current?.invalidateSize({ animate: false }), 30)
  }, [sideOpen, ready])

  const labelsOn = cfg.labels === 'sempre' || (cfg.labels === 'auto' && zoom >= Z - 1.4)

  /* marker */
  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    if (markersRef.current) map.removeLayer(markersRef.current)
    const group = (cfg.cluster
      ? new MarkerClusterGroup({
          showCoverageOnHover: false,
          maxClusterRadius: 46,
          disableClusteringAtZoom: Z,
          spiderfyOnMaxZoom: false,
          zoomToBoundsOnClick: true,
          animate: !reduced(),
          iconCreateFunction: (c) => {
            const n = c.getChildCount()
            const s = n > 9 ? 44 : 38
            return L.divIcon({ className: 'poi-cluster', iconSize: [s, s], html: `<div><b>${n}</b></div>` })
          },
        })
      : L.layerGroup()) as unknown as L.LayerGroup
    for (const p of visible) {
      if (p.id === selected) continue
      const m = L.marker(toLL(p.gx, p.gy), { icon: poiIcon(p, found.set.has(p.id)), title: p.name, riseOnHover: true })
      m.bindTooltip(esc(p.name), { permanent: labelsOn, direction: 'right', offset: [17, 0], className: 'map-tip', opacity: 1 })
      m.on('click', () => selectRef.current(p))
      group.addLayer(m)
    }
    map.addLayer(group)
    markersRef.current = group
    return () => {
      map.removeLayer(group)
    }
  }, [visible, found.set, selected, cfg.cluster, labelsOn, ready])

  /* marker selezionato */
  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    if (selRef.current) {
      map.removeLayer(selRef.current)
      selRef.current = null
    }
    if (!selectedPoi) return
    const p = selectedPoi
    const c = poiCats[p.cat].color
    const m = L.marker(toLL(p.gx, p.gy), {
      zIndexOffset: 1000,
      icon: L.divIcon({
        className: 'poi-icon sel',
        iconSize: [30, 30],
        iconAnchor: [15, 15],
        html: `<div class="poi-pulse" style="--c:${c}"></div><div class="poi-tile ${p.src}" style="--c:${c}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[p.cat]}" fill="currentColor"/></svg>${found.set.has(p.id) ? '<i class="ok" aria-hidden="true">✓</i>' : ''}</div>`,
      }),
    })
    m.bindTooltip(esc(p.name), { permanent: true, direction: 'right', offset: [17, 0], className: 'map-tip sel', opacity: 1 })
    m.on('click', () => undefined)
    m.addTo(map)
    selRef.current = m
  }, [selectedPoi, found.set, ready])

  /* griglia ufficiale A-M / 1-9 */
  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    if (gridRef.current) {
      map.removeLayer(gridRef.current)
      gridRef.current = null
    }
    if (!cfg.grid) return
    const g = L.layerGroup()
    const style: L.PolylineOptions = { color: '#06121f', weight: 1.4, opacity: 0.55, dashArray: '6 6', interactive: false }
    const gyTop = (FRAME.y0 - POSTER.originY) / POSTER.cell
    const gyBot = (FRAME.y1 - POSTER.originY) / POSTER.cell
    for (let i = 1; i < POSTER.cols; i++) g.addLayer(L.polyline([toLL(i, gyTop), toLL(i, gyBot)], style))
    for (let j = 1; j < POSTER.rows; j++) g.addLayer(L.polyline([toLL(0, j), toLL(POSTER.cols, j)], style))
    for (let j = 0; j < POSTER.rows; j++)
      for (let i = 0; i < POSTER.cols; i++) {
        const cy = j === 0 ? (gyTop + 1) / 2 : j === POSTER.rows - 1 ? (j + gyBot) / 2 : j + 0.5
        g.addLayer(
          L.marker(toLL(i + 0.5, cy), {
            interactive: false,
            keyboard: false,
            icon: L.divIcon({ className: 'grid-label', html: `<span>${ROW_LETTERS[j]}${i + 1}</span>`, iconSize: [60, 24], iconAnchor: [30, 12] }),
          }),
        )
      }
    g.addTo(map)
    gridRef.current = g
  }, [cfg.grid, ready])

  /* aree indicative delle regioni */
  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    if (zoneRef.current) {
      map.removeLayer(zoneRef.current)
      zoneRef.current = null
    }
    const g = L.layerGroup()
    for (const r of regions) {
      const active = region === r.id
      if (!cfg.zones && !active) continue
      const [x0, y0, x1, y1] = r.bounds
      const rect = L.rectangle(L.latLngBounds(toLL(x0, y1), toLL(x1, y0)), {
        color: r.color,
        weight: active ? 3 : 2,
        opacity: active ? 1 : 0.8,
        dashArray: '8 7',
        fillColor: r.color,
        fillOpacity: active ? 0.14 : 0.07,
        interactive: false,
      })
      rect.bindTooltip(esc(r.name.toUpperCase()), { permanent: true, direction: 'center', className: 'zone-tip', opacity: 1 })
      g.addLayer(rect)
    }
    g.addTo(map)
    zoneRef.current = g
  }, [cfg.zones, region, ready])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      const typing = tag === 'INPUT' || tag === 'TEXTAREA'
      const map = mapRef.current
      if (e.key === 'Escape') {
        if (layersOpen) setLayersOpen(false)
        else if (selected) clearSelection()
        else if (typing) (e.target as HTMLElement).blur()
        return
      }
      if (typing || !map) return
      if (e.key === '/') {
        e.preventDefault()
        setSideOpen(true)
        window.setTimeout(() => searchRef.current?.focus(), 30)
      } else if (e.key === '+' || e.key === '=') map.zoomIn(0.75)
      else if (e.key === '-') map.zoomOut(0.75)
      else if (e.key === '0') goHome()
      else if (e.key.startsWith('Arrow') && tag !== 'BUTTON') {
        e.preventDefault()
        const d = 140
        map.panBy([e.key === 'ArrowLeft' ? -d : e.key === 'ArrowRight' ? d : 0, e.key === 'ArrowUp' ? -d : e.key === 'ArrowDown' ? d : 0])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [layersOpen, selected, clearSelection, goHome])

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

  const totalFound = pois.filter((p) => found.set.has(p.id)).length
  const catCount = (c: PoiCat) => pois.filter((p) => p.cat === c).length
  const catFound = (c: PoiCat) => pois.filter((p) => p.cat === c && found.set.has(p.id)).length
  const zoomX = 2 ** (zoom - minZoom)

  return (
    <div className={`map-app${sideOpen ? '' : ' side-closed'}`}>
      <aside className="map-side" aria-label="Filtri e elenco luoghi">
        <div className="side-banner">
          <div>
            <p className="kicker">Atlante interattivo</p>
            <h1>Mappa di Leonida</h1>
            <p className="side-sub">{pois.length} luoghi · 6 regioni · mappa ufficiale Rockstar</p>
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
              <button key={r.id} type="button" className={`rchip${region === r.id ? ' on' : ''}`} aria-pressed={region === r.id} onClick={() => pickRegion(r.id)}>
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
                    <button type="button" className={selected === p.id ? 'on' : ''} onClick={() => select(p, true)}>
                      <i className="dot" style={{ background: poiCats[p.cat].color }} />
                      <span>{p.name}</span>
                      <em>{p.approx ? `~${p.sq}` : p.sq}</em>
                    </button>
                  </li>
                ))}
                {visible.length === 0 && <li className="muted pad">Nessun luogo con questi filtri.</li>}
              </ul>
            )}
          </section>

          <div className="side-foot">
            <p className="muted small-note">
              <SourceBadge kind="ufficiale" /> nome e posizione letti sulla mappa ufficiale Rockstar. <SourceBadge kind="gioco" /> luoghi legati a missioni e trofei: posizione indicativa (~) dentro la zona nota.
            </p>
            <p className="muted small-note legal">
              Base cartografica: <a href="https://www.rockstargames.com/VI/downloads" target="_blank" rel="noreferrer">mappa ufficiale di Leonida</a> © Rockstar Games / Take-Two Interactive, scaricata dal sito Rockstar e
              usata come fan site non commerciale secondo la <a href="https://support.rockstargames.com/articles/7bNaeoMFTV0iUDGhStTXvz/policy-on-posting-copyrighted-rockstar-games-material" target="_blank" rel="noreferrer">policy sul materiale protetto</a>. Su richiesta di Take-Two verrà rimossa.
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

      <div className="map-stage" ref={stageRef} data-style={cfg.style} data-gridlabels={zoom >= minZoom + 0.9 ? 'on' : 'off'}>
        <div ref={mapEl} className="leaflet-host" role="application" aria-label="Mappa ufficiale di Leonida con i luoghi selezionati" />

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
              <h2>Base cartografica</h2>
              <div className="style-row">
                {(
                  [
                    ['ufficiale', 'Ufficiale'],
                    ['attenuata', 'Attenuata'],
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
                  ['grid', 'Griglia e codici dei quadranti (A1–M9)'],
                  ['zones', 'Aree indicative delle regioni'],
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
                    ['mai', 'Al passaggio'],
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
            <button type="button" onClick={() => mapRef.current?.zoomIn(1)} aria-label="Ingrandisci">
              +
            </button>
            <button type="button" onClick={() => mapRef.current?.zoomOut(1)} aria-label="Riduci">
              −
            </button>
            <button type="button" onClick={goHome} aria-label="Vista intera">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>

        <div className="map-status">
          <span>
            Quadrante <b>{cursorSq ?? '—'}</b>
          </span>
          <span>
            Zoom <b>{zoomX.toFixed(1)}×</b>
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
          <span className="credit">Mappa © Rockstar Games</span>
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
              <span className="tag">{selectedPoi.approx ? `Quadrante ~${selectedPoi.sq}` : `Quadrante ${selectedPoi.sq}`}</span>
              {selectedPoi.approx && <span className="tag">Posizione indicativa</span>}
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
