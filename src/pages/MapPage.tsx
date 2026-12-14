import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MarkerClusterGroup } from 'leaflet.markercluster'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SourceBadge, norm, type SourceKind } from '../components/ui'
import { poiPath } from '../content'
import {
  BASE,
  POSTER,
  ROW_LETTERS,
  poiCats,
  poiGroups,
  pois,
  regions,
  squareOf,
  type PoiCat,
  type PoiSource,
  type RegionId,
} from '../data/map'
import { tracker, trackerGroups } from '../data/tracker'
import { usePersistedSet, usePersistedValue } from '../hooks/usePersisted'
import { useWakeLock } from '../hooks/useWakeLock'
import { Link } from '../router'

const Z = BASE.nativeZoom
const S = 2 ** Z
const MAX_ZOOM = Z + 2

type MapStyle = 'mappa' | 'aerea' | 'attenuata'
type LabelMode = 'auto' | 'sempre' | 'mai'

interface Settings {
  style: MapStyle
  names: boolean
  grid: boolean
  zones: boolean
  cluster: boolean
  hideFound: boolean
  labels: LabelMode
}

const defaultSettings: Settings = { style: 'mappa', grid: false, names: true, zones: false, cluster: true, hideFound: false, labels: 'auto' }

interface AtlasKind {
  key: string
  it: string
  en: string
  group: string
  color: string
  icon: string
  on: boolean
  spoiler: boolean
}
type AtlasRow = [id: string, kind: number, gx: number, gy: number, name: string, type: string, desc: string, flags: number, area: string, real: string]
type GtadbRow = [id: string, gx: number, gy: number, name: string, real: string, type: string]

interface CatDef {
  key: string
  label: string
  color: string
  group: string
  emoji?: string
  path?: string
  spoiler?: boolean
}

interface Item {
  id: string
  name: string
  cat: string
  region: RegionId
  gx: number
  gy: number
  sq: string
  approx: boolean
  src: SourceKind
  desc: string
  tip?: string
  type?: string
  area?: string
  real?: string
  origin: 'poi' | 'atlas' | 'gtadb'
  hay: string
}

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

const synonyms: Record<string, string[]> = {
  aeroporto: ['airport', 'airfield', 'vcia', 'air station'],
  aeroporti: ['airport', 'airfield', 'vcia', 'air station'],
  porto: ['port', 'bay'],
  spiaggia: ['beach'],
  palude: ['swamp', 'grassrivers', 'wetland'],
  parco: ['park'],
  banca: ['bank', 'caveau', 'payday'],
  gioielleria: ['jewelry', 'jewel'],
  rapina: ['rapine', 'gang', 'crimine', 'robbery'],
  rapine: ['rapina', 'gang'],
  motel: ['starlet'],
  bar: ['rooftop', 'locali', 'bars'],
  corsa: ['raceway', 'corse', 'mud', 'speedway', 'race'],
  corse: ['raceway', 'corsa', 'mud', 'speedway', 'race'],
  isola: ['island', 'key', 'keys', 'isole'],
  isole: ['island', 'key', 'keys'],
  lago: ['lake'],
  citta: ['town', 'downtown', 'quartieri'],
  rifugio: ['safehouse', 'motel', 'hotel'],
  rifugi: ['safehouse'],
  prigione: ['prison', 'correctional'],
  carcere: ['prison', 'correctional'],
  ristorante: ['restaurant', 'food'],
  negozio: ['shop', 'store'],
  negozi: ['shop', 'store'],
  armi: ['weapon', 'gun'],
  veicoli: ['vehicle', 'car'],
  pesca: ['fishing'],
  caccia: ['hunting'],
  carte: ['card'],
  meteoriti: ['meteorite'],
  fenicotteri: ['flamingo'],
}

function tokenMatch(hay: string, token: string) {
  if (hay.includes(token)) return true
  return (synonyms[token] ?? []).some((a) => hay.includes(norm(a)))
}

function readParams() {
  const sp = new URLSearchParams(window.location.search)
  const r = sp.get('r')
  return {
    region: (regions.find((x) => x.id === r)?.id ?? 'tutte') as RegionId | 'tutte',
    poi: sp.get('p'),
  }
}

/* pixel del poster -> pixel della base (14336x16384). A zoom nativo 1 unità Leaflet = 1 pixel della base / 64. */
const posterToLL = (px: number, py: number): L.LatLngTuple => [-(BASE.ky * py + BASE.oy) / S, (BASE.kx * px + BASE.ox) / S]
const baseToLL = (px: number, py: number): L.LatLngTuple => [-py / S, px / S]
const toLL = (gx: number, gy: number): L.LatLngTuple => posterToLL(POSTER.originX + POSTER.cell * gx, POSTER.originY + POSTER.cell * gy)
const fromLL = (ll: L.LatLng) => ({
  gx: ((ll.lng * S - BASE.ox) / BASE.kx - POSTER.originX) / POSTER.cell,
  gy: ((-ll.lat * S - BASE.oy) / BASE.ky - POSTER.originY) / POSTER.cell,
})

const FRAME = { x0: 193, x1: 5575, y0: 197, y1: 7705 }
const frameBounds = L.latLngBounds(baseToLL(2700, 14200), baseToLL(11600, 2300))
const baseBounds = L.latLngBounds([-BASE.height / S, 0], [0, BASE.width / S])
const tileDir = (style: MapStyle) => (style === 'aerea' ? 'aerea' : 'mappa')

const makeTiles = (style: MapStyle) =>
  L.tileLayer(`${import.meta.env.BASE_URL}tiles/${tileDir(style)}/{z}/{x}/{y}.webp`, {
    tileSize: 512,
    zoomOffset: -1,
    minNativeZoom: 1,
    maxNativeZoom: Z,
    minZoom: -1,
    maxZoom: MAX_ZOOM,
    noWrap: true,
    bounds: baseBounds,
    keepBuffer: 3,
  })

type BaseName = { name: string; kind: string; minZoom: number; px: number; py: number }

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

const regionName = (id: RegionId) => (id === 'altro' ? 'Altre località' : (regions.find((r) => r.id === id)?.name ?? id))

const regionOf = (gx: number, gy: number): RegionId => {
  for (const r of regions) {
    const [x0, y0, x1, y1] = r.bounds
    if (gx >= x0 && gx <= x1 && gy >= y0 && gy <= y1) return r.id
  }
  return 'altro'
}

const Chevron = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string)

const ATLAS_GROUP_PREFIX = 'a:'
const GTADB_CAT = 'gtadb'

const poiItems: Item[] = pois.map((p) => ({
  id: p.id,
  name: p.name,
  cat: p.cat,
  region: p.region,
  gx: p.gx,
  gy: p.gy,
  sq: p.sq,
  approx: p.approx,
  src: p.src,
  desc: p.desc,
  tip: p.tip,
  origin: 'poi',
  hay: norm(`${p.name} ${p.desc} ${p.tip ?? ''} ${p.sq} ${poiCats[p.cat].label} ${regionName(p.region)}`),
}))

function CatBadge({ def, size = 15 }: { def: CatDef; size?: number }) {
  return (
    <span className="cat-ico" style={{ ['--c' as string]: def.color }}>
      {def.path ? (
        <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
          <path d={def.path} fill="currentColor" />
        </svg>
      ) : (
        <span className="emo" aria-hidden="true">
          {def.emoji}
        </span>
      )}
    </span>
  )
}

function itemIcon(it: Item, def: CatDef, found: boolean) {
  if (it.origin === 'poi')
    return L.divIcon({
      className: 'poi-icon',
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      html: `<div class="poi-tile ${it.src}" style="--c:${def.color}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${def.path}" fill="currentColor"/></svg>${found ? '<i class="ok" aria-hidden="true">✓</i>' : ''}</div>`,
    })
  return L.divIcon({
    className: 'poi-icon',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    html: `<div class="ap${found ? ' found' : ''}" style="--c:${def.color}"><span>${def.emoji ?? ''}</span>${found ? '<i class="ok" aria-hidden="true">✓</i>' : ''}</div>`,
  })
}

export default function MapPage() {
  const initial = useMemo(readParams, [])
  const [settings, setSettings] = usePersistedValue<Settings>('leonida:map:settings:v2', defaultSettings)
  const cfg: Settings = { ...defaultSettings, ...settings }
  if (cfg.style !== 'mappa' && cfg.style !== 'aerea' && cfg.style !== 'attenuata') cfg.style = 'mappa'
  const patch = (p: Partial<Settings>) => setSettings({ ...cfg, ...p })
  const cfgStyleRef = useRef<MapStyle>(cfg.style)
  cfgStyleRef.current = cfg.style
  const [catList, setCatList] = usePersistedValue<string[] | null>('leonida:map:cats:v3', null)
  const found = usePersistedSet('leonida:map:found:v2')
  const [counts, setCounts] = usePersistedValue<Record<string, number>>('leonida:map:tracker', {})
  const wake = useWakeLock()

  const [atlas, setAtlas] = useState<{ kinds: AtlasKind[]; items: Item[] } | null>(null)
  const [gtadb, setGtadb] = useState<Item[] | null>(null)
  const [loadErr, setLoadErr] = useState(false)
  const [q, setQ] = useState('')
  const [region, setRegion] = useState<RegionId | 'tutte'>(initial.region)
  const [src, setSrc] = useState<PoiSource | 'tutte' | 'comunita'>('tutte')
  const [selected, setSelected] = useState<string | null>(initial.poi)
  const [sideOpen, setSideOpen] = useState(() => window.innerWidth > 900)
  const [layersOpen, setLayersOpen] = useState(false)
  const [closedGroups, setClosedGroups] = useState<Set<string>>(new Set(['tracker', 'elenco', ...['Collezionabili', 'Attività', 'Luoghi', 'Altro'].map((g) => ATLAS_GROUP_PREFIX + g), 'gtadb']))
  const [cursorSq, setCursorSq] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const [zoom, setZoom] = useState(2)
  const [minZoom, setMinZoom] = useState(2)
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [offline, setOffline] = useState<string | null>(null)

  const mapEl = useRef<HTMLDivElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const officialRef = useRef<L.LayerGroup | null>(null)
  const atlasRef = useRef<L.LayerGroup | null>(null)
  const atlasMarkers = useRef(new Map<string, L.Marker>())
  const prevFound = useRef<Set<string>>(new Set())
  const selRef = useRef<L.Marker | null>(null)
  const gridRef = useRef<L.LayerGroup | null>(null)
  const tilesRef = useRef<L.TileLayer | null>(null)
  const tilesDirRef = useRef<string>(tileDir(cfg.style))
  const namesRef = useRef<L.LayerGroup | null>(null)
  const [names, setNames] = useState<BaseName[]>([])
  const zoneRef = useRef<L.LayerGroup | null>(null)
  const searchRef = useRef<HTMLInputElement | null>(null)
  const selectRef = useRef<(p: Item) => void>(() => {})

  /* definizioni delle categorie */
  const catDefs = useMemo(() => {
    const m = new Map<string, CatDef>()
    for (const k of Object.keys(poiCats) as PoiCat[]) m.set(k, { key: k, label: poiCats[k].label, color: poiCats[k].color, group: 'poi', path: icons[k], spoiler: poiCats[k].hidden })
    atlas?.kinds.forEach((k) => m.set(k.key, { key: k.key, label: k.it, color: k.color, group: ATLAS_GROUP_PREFIX + k.group, emoji: k.icon, spoiler: k.spoiler }))
    m.set(GTADB_CAT, { key: GTADB_CAT, label: 'Edifici con controparte reale', color: '#ced4da', group: 'gtadb', emoji: '🏢' })
    return m
  }, [atlas])

  const defaultCats = useMemo(() => {
    const base = (Object.keys(poiCats) as PoiCat[]).filter((c) => !poiCats[c].hidden) as string[]
    return atlas ? [...base, ...atlas.kinds.filter((k) => k.on).map((k) => k.key)] : base
  }, [atlas])

  const effCats = catList ?? defaultCats
  const catSet = useMemo(() => new Set(effCats), [effCats])

  /* carica atlas (Open GTA 6 Map, CC BY 4.0) */
  useEffect(() => {
    let dead = false
    fetch(`${import.meta.env.BASE_URL}data/atlas.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('atlas'))))
      .then((d: { kinds: AtlasKind[]; rows: AtlasRow[] }) => {
        if (dead) return
        const kindsLabel = d.kinds
        const items: Item[] = d.rows.map((r) => {
          const kind = kindsLabel[r[1]]
          const [id, , gx, gy, name, type, desc, flags, area, real] = r
          const nm = name || type || kind.it
          return {
            id,
            name: nm,
            cat: kind.key,
            region: regionOf(gx, gy),
            gx,
            gy,
            sq: squareOf(gx, gy) ?? '—',
            approx: false,
            src: flags & 1 ? 'comunita' : 'segnalato',
            desc,
            type,
            area,
            real,
            origin: 'atlas' as const,
            hay: norm(`${nm} ${type} ${desc} ${area} ${kind.it} ${kind.en} ${real}`),
          }
        })
        setAtlas({ kinds: kindsLabel, items })
      })
      .catch(() => !dead && setLoadErr(true))
    return () => {
      dead = true
    }
  }, [])

  /* gtadb: caricato solo quando la categoria è attiva o cercata */
  const wantGtadb = catSet.has(GTADB_CAT) || (selected?.startsWith('L') ?? false)
  useEffect(() => {
    if (!wantGtadb || gtadb) return
    let dead = false
    fetch(`${import.meta.env.BASE_URL}data/gtadb.json`)
      .then((r) => r.json())
      .then((rows: GtadbRow[]) => {
        if (dead) return
        setGtadb(
          rows.map(([id, gx, gy, name, real, type]) => ({
            id: `g:${id}`,
            name: name.split(',')[0],
            cat: GTADB_CAT,
            region: regionOf(gx, gy),
            gx,
            gy,
            sq: squareOf(gx, gy) ?? '—',
            approx: false,
            src: 'comunita' as const,
            desc: name,
            type,
            real,
            origin: 'gtadb' as const,
            hay: norm(`${name} ${real} ${type}`),
          })),
        )
      })
      .catch(() => !dead && setLoadErr(true))
    return () => {
      dead = true
    }
  }, [wantGtadb, gtadb])

  const allItems = useMemo(() => [...poiItems, ...(atlas?.items ?? []), ...(gtadb ?? [])], [atlas, gtadb])
  const byId = useMemo(() => new Map(allItems.map((i) => [i.id, i])), [allItems])

  const tokens = useMemo(() => norm(q.trim()).split(/\s+/).filter(Boolean), [q])
  const matches = useCallback((hay: string) => tokens.every((t) => tokenMatch(hay, t)), [tokens])

  const visible = useMemo(() => {
    const out: Item[] = []
    for (const p of allItems) {
      if (!catSet.has(p.cat)) continue
      if (region !== 'tutte' && p.region !== region) continue
      if (src === 'ufficiale' && !(p.origin === 'poi' && p.src === 'ufficiale')) continue
      if (src === 'gioco' && !(p.origin === 'poi' && p.src === 'gioco')) continue
      if (src === 'comunita' && p.origin === 'poi') continue
      if (cfg.hideFound && found.set.has(p.id) && p.id !== selected) continue
      if (tokens.length && !matches(p.hay)) continue
      out.push(p)
    }
    return out
  }, [allItems, catSet, region, src, cfg.hideFound, found.set, selected, tokens, matches])

  const trackerRows = useMemo(
    () => tracker.filter((t) => !tokens.length || matches(norm(`${t.label} ${t.note} ${t.group} ${t.need ?? ''} raccolte tracker`))),
    [tokens, matches],
  )

  const selectedItem = selected ? (byId.get(selected) ?? null) : null
  const regionInfo = region === 'tutte' || region === 'altro' ? null : (regions.find((r) => r.id === region) ?? null)

  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const setUrl = (p: string | null) => {
    try {
      window.history.replaceState(null, '', p ? `/mappa?p=${encodeURIComponent(p)}` : '/mappa')
    } catch {
      /* ignora */
    }
  }

  const flyToItem = useCallback((p: Item) => {
    const map = mapRef.current
    if (!map) return
    const z = Math.max(map.getZoom(), Z)
    if (reduced()) map.setView(toLL(p.gx, p.gy), z, { animate: false })
    else map.flyTo(toLL(p.gx, p.gy), z, { duration: 0.7 })
  }, [])

  const select = useCallback(
    (p: Item, closeSide = false) => {
      setSelected(p.id)
      setUrl(p.id)
      if (closeSide && window.innerWidth <= 900) setSideOpen(false)
      flyToItem(p)
    },
    [flyToItem],
  )
  selectRef.current = select

  const clearSelection = useCallback(() => {
    setSelected(null)
    setUrl(null)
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
    tilesDirRef.current = tileDir(cfgStyleRef.current)
    tilesRef.current = makeTiles(cfgStyleRef.current).addTo(map)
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
      setUrl(null)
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
      officialRef.current = null
      atlasRef.current = null
      atlasMarkers.current.clear()
      selRef.current = null
      gridRef.current = null
      zoneRef.current = null
      tilesRef.current = null
      namesRef.current = null
      setReady(false)
    }
  }, [])

  /* parametri iniziali (link condivisibili) */
  const startedRef = useRef(false)
  useEffect(() => {
    if (!ready || startedRef.current) return
    if (initial.poi) {
      const p = byId.get(initial.poi)
      if (!p) return
      startedRef.current = true
      mapRef.current?.setView(toLL(p.gx, p.gy), Z, { animate: false })
    } else {
      startedRef.current = true
      if (initial.region !== 'tutte') pickRegion(initial.region)
    }
  }, [ready, byId, initial, pickRegion])

  useEffect(() => {
    if (!ready) return
    window.setTimeout(() => mapRef.current?.invalidateSize({ animate: false }), 30)
  }, [sideOpen, ready])

  const labelsOn = cfg.labels === 'sempre' || (cfg.labels === 'auto' && zoom >= Z - 1.4)

  /* marker ufficiali (pochi, con etichette) */
  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    if (officialRef.current) map.removeLayer(officialRef.current)
    const group = L.layerGroup()
    for (const p of visible) {
      if (p.origin !== 'poi' || p.id === selected) continue
      const def = catDefs.get(p.cat)!
      const m = L.marker(toLL(p.gx, p.gy), { icon: itemIcon(p, def, found.set.has(p.id)), title: p.name, riseOnHover: true })
      m.bindTooltip(esc(p.name), { permanent: labelsOn, direction: 'right', offset: [17, 0], className: 'map-tip', opacity: 1 })
      m.on('click', () => selectRef.current(p))
      group.addLayer(m)
    }
    map.addLayer(group)
    officialRef.current = group
    return () => {
      map.removeLayer(group)
    }
  }, [visible, found.set, selected, labelsOn, ready, catDefs])

  /* marker dei dataset (migliaia): cluster in blocchi, icone aggiornate senza ricostruire */
  const atlasVisible = useMemo(() => visible.filter((p) => p.origin !== 'poi'), [visible])
  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    if (atlasRef.current) map.removeLayer(atlasRef.current)
    atlasMarkers.current.clear()
    if (atlasVisible.length === 0) {
      atlasRef.current = null
      setBusy(false)
      return
    }
    const forceCluster = atlasVisible.length > 1500
    const useCluster = cfg.cluster || forceCluster
    const group = (useCluster
      ? new MarkerClusterGroup({
          showCoverageOnHover: false,
          maxClusterRadius: 48,
          disableClusteringAtZoom: Z,
          spiderfyOnMaxZoom: false,
          zoomToBoundsOnClick: true,
          animate: false,
          chunkedLoading: true,
          chunkInterval: 120,
          iconCreateFunction: (c) => {
            const n = c.getChildCount()
            const s = n > 99 ? 48 : n > 9 ? 42 : 36
            return L.divIcon({ className: 'poi-cluster alt', iconSize: [s, s], html: `<div><b>${n > 999 ? `${Math.round(n / 100) / 10}k` : n}</b></div>` })
          },
        })
      : L.layerGroup()) as unknown as L.LayerGroup
    setBusy(true)
    const markers: L.Marker[] = []
    for (const p of atlasVisible) {
      const def = catDefs.get(p.cat)
      if (!def) continue
      const m = L.marker(toLL(p.gx, p.gy), { icon: itemIcon(p, def, prevFound.current.has(p.id)), title: p.name })
      m.on('mouseover', () => {
        if (!m.getTooltip()) m.bindTooltip(esc(p.name), { direction: 'right', offset: [14, 0], className: 'map-tip', opacity: 1 })
        m.openTooltip()
      })
      m.on('click', () => selectRef.current(p))
      atlasMarkers.current.set(p.id, m)
      markers.push(m)
    }
    if ('addLayers' in group) (group as unknown as { addLayers: (l: L.Layer[]) => void }).addLayers(markers)
    else markers.forEach((m) => group.addLayer(m))
    map.addLayer(group)
    atlasRef.current = group
    const t = window.setTimeout(() => setBusy(false), 60)
    return () => {
      window.clearTimeout(t)
      map.removeLayer(group)
    }
  }, [atlasVisible, cfg.cluster, ready, catDefs])

  /* spunte: aggiorna solo le icone cambiate */
  useEffect(() => {
    const prev = prevFound.current
    const cur = found.set
    const changed = new Set<string>()
    cur.forEach((id) => !prev.has(id) && changed.add(id))
    prev.forEach((id) => !cur.has(id) && changed.add(id))
    prevFound.current = new Set(cur)
    changed.forEach((id) => {
      const m = atlasMarkers.current.get(id)
      const it = byId.get(id)
      if (m && it) m.setIcon(itemIcon(it, catDefs.get(it.cat)!, cur.has(id)))
    })
  }, [found.set, byId, catDefs])

  /* marker selezionato */
  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    if (selRef.current) {
      map.removeLayer(selRef.current)
      selRef.current = null
    }
    if (!selectedItem) return
    const p = selectedItem
    const def = catDefs.get(p.cat)
    if (!def) return
    const isPoi = p.origin === 'poi'
    const size = isPoi ? 30 : 26
    const c = def.color
    const inner = isPoi
      ? `<div class="poi-tile ${p.src}" style="--c:${c}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${def.path}" fill="currentColor"/></svg>${found.set.has(p.id) ? '<i class="ok" aria-hidden="true">✓</i>' : ''}</div>`
      : `<div class="ap sel" style="--c:${c}"><span>${def.emoji ?? ''}</span>${found.set.has(p.id) ? '<i class="ok" aria-hidden="true">✓</i>' : ''}</div>`
    const m = L.marker(toLL(p.gx, p.gy), {
      zIndexOffset: 1000,
      icon: L.divIcon({ className: 'poi-icon sel', iconSize: [size, size], iconAnchor: [size / 2, size / 2], html: `<div class="poi-pulse" style="--c:${c}"></div>${inner}` }),
    })
    m.bindTooltip(esc(p.name), { permanent: true, direction: 'right', offset: [17, 0], className: 'map-tip sel', opacity: 1 })
    m.addTo(map)
    selRef.current = m
  }, [selectedItem, found.set, ready, catDefs])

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

  /* base cartografica: mappa di gioco o vista aerea */
  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    const dir = tileDir(cfg.style)
    if (tilesDirRef.current === dir) return
    tilesDirRef.current = dir
    if (tilesRef.current) map.removeLayer(tilesRef.current)
    tilesRef.current = makeTiles(cfg.style).addTo(map)
  }, [cfg.style, ready])

  /* nomi dei luoghi dalla mappa di gioco */
  useEffect(() => {
    let dead = false
    fetch(`${import.meta.env.BASE_URL}data/labels.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('labels'))))
      .then((d: [string, string, number, number, number][]) => {
        if (!dead) setNames(d.map(([name, kind, minZoom, px, py]) => ({ name, kind, minZoom, px, py })))
      })
      .catch(() => {})
    return () => {
      dead = true
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    if (namesRef.current) {
      map.removeLayer(namesRef.current)
      namesRef.current = null
    }
    if (!cfg.names) return
    const g = L.layerGroup()
    for (const n of names) {
      if (zoom < n.minZoom + 0.35 || n.kind === 'state') continue
      g.addLayer(
        L.marker(baseToLL(n.px, n.py), {
          interactive: false,
          keyboard: false,
          zIndexOffset: -500,
          icon: L.divIcon({ className: `base-name base-name-${n.kind}`, html: `<span>${esc(n.name)}</span>`, iconSize: [0, 0] }),
        }),
      )
    }
    g.addTo(map)
    namesRef.current = g
  }, [names, zoom, cfg.names, ready])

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

  /* selezione da link quando i dati sono arrivati dopo la mappa */
  useEffect(() => {
    if (selected && !byId.has(selected) && (atlas || !selected.startsWith('p'))) {
      /* id sconosciuto: ignora */
    }
  }, [selected, byId, atlas])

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
      if (typing || !map || e.metaKey || e.ctrlKey) return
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

  const toggleCat = (c: string) => setCatList(catSet.has(c) ? effCats.filter((x) => x !== c) : [...effCats, c])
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
    setCatList(null)
    pickRegion('tutte')
  }

  const bump = (id: string, delta: number, total: number) => setCounts({ ...counts, [id]: Math.min(total, Math.max(0, (counts[id] ?? 0) + delta)) })

  const share = async (p: Item) => {
    const url = `${window.location.origin}/mappa?p=${encodeURIComponent(p.id)}`
    if (await copyText(url)) {
      setCopied(p.id)
      window.setTimeout(() => setCopied((c) => (c === p.id ? null : c)), 1600)
    }
  }

  const nextNearest = (p: Item) => {
    let best: Item | null = null
    let bd = Infinity
    for (const q2 of visible) {
      if (q2.id === p.id || q2.cat !== p.cat || found.set.has(q2.id)) continue
      const d = (q2.gx - p.gx) ** 2 + (q2.gy - p.gy) ** 2
      if (d < bd) {
        bd = d
        best = q2
      }
    }
    if (best) select(best)
    return best
  }

  const downloadOffline = async () => {
    if (!('caches' in window)) {
      setOffline('Il browser non supporta l\'uso offline.')
      return
    }
    const urls: string[] = [`${import.meta.env.BASE_URL}data/atlas.json`]
    urls.push(`${import.meta.env.BASE_URL}data/labels.json`)
    const dir = tileDir(cfg.style)
    for (let z = 0; z <= (cfg.style === 'aerea' ? Z - 2 : Z - 1); z++) {
      const s = 2 ** (z - (Z - 1))
      const w = Math.max(1, Math.round(BASE.width * s))
      const h = Math.max(1, Math.round(BASE.height * s))
      for (let x = 0; x < Math.ceil(w / 512); x++) for (let y = 0; y < Math.ceil(h / 512); y++) urls.push(`${import.meta.env.BASE_URL}tiles/${dir}/${z}/${x}/${y}.webp`)
    }
    let done = 0
    setOffline(`Scarico 0/${urls.length}…`)
    const worker = async () => {
      while (urls.length) {
        const u = urls.pop()!
        try {
          await fetch(u)
        } catch {
          /* ignora */
        }
        done++
        if (done % 40 === 0) setOffline(`Scarico ${done}/${done + urls.length}…`)
      }
    }
    const total = urls.length
    await Promise.all(Array.from({ length: 8 }, worker))
    setOffline(`Pronto: ${total} file in cache, la mappa funziona anche offline.`)
  }

  const totalFound = found.set.size
  const catCount = (c: string) => allItems.filter((p) => p.cat === c).length
  const catFound = (c: string) => allItems.filter((p) => p.cat === c && found.set.has(p.id)).length
  const zoomX = 2 ** (zoom - minZoom)
  const totalAll = poiItems.length + (atlas?.items.length ?? 0)

  const atlasGroups = useMemo(() => {
    if (!atlas) return []
    const names = [...new Set(atlas.kinds.map((k) => k.group))]
    return names.map((g) => ({ id: ATLAS_GROUP_PREFIX + g, label: `${g} (comunità)`, cats: atlas.kinds.filter((k) => k.group === g).map((k) => k.key) }))
  }, [atlas])

  const counters = useMemo(() => {
    const m = new Map<string, { total: number; found: number }>()
    for (const p of allItems) {
      const c = m.get(p.cat) ?? { total: 0, found: 0 }
      c.total++
      if (found.set.has(p.id)) c.found++
      m.set(p.cat, c)
    }
    return m
  }, [allItems, found.set])
  void catCount
  void catFound

  const renderCat = (key: string) => {
    const def = catDefs.get(key)
    if (!def) return null
    const on = catSet.has(key)
    const c = counters.get(key)
    const total = key === GTADB_CAT ? (gtadb?.length ?? '≈2.000') : (c?.total ?? 0)
    return (
      <li key={key}>
        <button type="button" className={`cat-row${on ? ' on' : ''}`} aria-pressed={on} onClick={() => toggleCat(key)} style={{ ['--c' as string]: def.color }}>
          <CatBadge def={def} />
          <span className="cat-name">{def.label}</span>
          <span className="cat-n">{c && c.found ? `${c.found}/${total}` : total}</span>
        </button>
      </li>
    )
  }

  const listItems = visible.slice(0, 200)
  const sel = selectedItem
  const selDef = sel ? catDefs.get(sel.cat) : undefined

  return (
    <div className={`map-app${sideOpen ? '' : ' side-closed'}`}>
      <aside className="map-side" aria-label="Filtri e elenco luoghi">
        <div className="side-banner">
          <div>
            <p className="kicker">Atlante interattivo</p>
            <h1>Mappa di Leonida</h1>
            <p className="side-sub">
              {atlas ? `${(totalAll + 1994).toLocaleString('it-IT')} luoghi` : `${poiItems.length} luoghi`} · 6 regioni · mappa di gioco
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={() => setSideOpen(false)} aria-label="Chiudi pannello filtri">
            ×
          </button>
        </div>

        <div className="side-scroll">
          <div className="side-tools">
            <button type="button" className="mini-btn" onClick={() => setCatList([...poiGroups.flatMap((g) => g.cats), ...(atlas?.kinds.map((k) => k.key) ?? [])])}>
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
            <input ref={searchRef} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cerca: aeroporto, banca, G7, meteoriti…" autoComplete="off" spellCheck={false} />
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
              <p className="small-note">
                <Link to={`/regioni/${regionInfo.id}`}>Scheda della regione →</Link>
              </p>
            </div>
          )}

          <div className="src-row" role="group" aria-label="Fonte dei dati">
            {(
              [
                ['tutte', 'Tutte le fonti'],
                ['ufficiale', 'Ufficiale'],
                ['gioco', 'Dal gioco'],
                ['comunita', 'Comunità'],
              ] as const
            ).map(([s, label]) => (
              <button key={s} type="button" className={`rchip${src === s ? ' on' : ''}`} aria-pressed={src === s} onClick={() => setSrc(s)}>
                {label}
              </button>
            ))}
          </div>

          {poiGroups.map((g) => {
            const open = !closedGroups.has(g.id)
            const total = g.cats.reduce((a, c) => a + (counters.get(c)?.total ?? 0), 0)
            return (
              <section key={g.id} className="grp">
                <button type="button" className="grp-head" aria-expanded={open} onClick={() => toggleGroup(g.id)}>
                  <span>{g.label}</span>
                  <em>{total}</em>
                  <Chevron />
                </button>
                {open && <ul className="cat-list">{g.cats.map((c) => renderCat(c))}</ul>}
              </section>
            )
          })}

          {loadErr && <p className="callout">Non sono riuscito a caricare i dati della comunità. Riprova più tardi.</p>}
          {!atlas && !loadErr && <p className="muted small-note">Carico i marker della comunità…</p>}

          {atlasGroups.map((g) => {
            const open = !closedGroups.has(g.id)
            const total = g.cats.reduce((a, c) => a + (counters.get(c)?.total ?? 0), 0)
            const foundN = g.cats.reduce((a, c) => a + (counters.get(c)?.found ?? 0), 0)
            return (
              <section key={g.id} className="grp">
                <button type="button" className="grp-head" aria-expanded={open} onClick={() => toggleGroup(g.id)}>
                  <span>{g.label}</span>
                  <em>
                    {foundN ? `${foundN}/` : ''}
                    {total.toLocaleString('it-IT')}
                  </em>
                  <Chevron />
                </button>
                {open && <ul className="cat-list">{g.cats.map((c) => renderCat(c))}</ul>}
              </section>
            )
          })}

          <section className="grp">
            <button type="button" className="grp-head" aria-expanded={!closedGroups.has('gtadb')} onClick={() => toggleGroup('gtadb')}>
              <span>Edifici reali (gtadb)</span>
              <em>{gtadb ? gtadb.length.toLocaleString('it-IT') : '≈2.000'}</em>
              <Chevron />
            </button>
            {!closedGroups.has('gtadb') && (
              <>
                <ul className="cat-list">{renderCat(GTADB_CAT)}</ul>
                <p className="muted small-note">Hotel, locali e palazzi con l&apos;indirizzo reale a cui si ispirano. Dati gtadb.org (CC BY 4.0), caricati solo se li attivi.</p>
              </>
            )}
          </section>

          <section className="grp">
            <button type="button" className="grp-head" aria-expanded={!closedGroups.has('tracker')} onClick={() => toggleGroup('tracker')}>
              <span>Tracker raccolte</span>
              <em>{trackerRows.length}</em>
              <Chevron />
            </button>
            {!closedGroups.has('tracker') && (
              <div className="tracker">
                <p className="muted small-note">Contatori manuali dei totali di gioco. Per i singoli luoghi usa «Segna come visitato» sulla mappa.</p>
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
              <em>{visible.length.toLocaleString('it-IT')}</em>
              <Chevron />
            </button>
            {!closedGroups.has('elenco') && (
              <ul className="poi-list">
                {listItems.map((p) => (
                  <li key={p.id}>
                    <button type="button" className={selected === p.id ? 'on' : ''} onClick={() => select(p, true)}>
                      <i className="dot" style={{ background: catDefs.get(p.cat)?.color }} />
                      <span>{p.name}</span>
                      <em>{p.approx ? `~${p.sq}` : p.sq}</em>
                    </button>
                  </li>
                ))}
                {visible.length > listItems.length && <li className="muted pad">… e altri {(visible.length - listItems.length).toLocaleString('it-IT')}: restringi i filtri.</li>}
                {visible.length === 0 && <li className="muted pad">Nessun luogo con questi filtri.</li>}
              </ul>
            )}
          </section>

          <div className="side-foot">
            <p className="muted small-note">
              <SourceBadge kind="ufficiale" /> nome dalla mappa ufficiale Rockstar, posizione riportata sulla mappa di gioco. <SourceBadge kind="gioco" /> luoghi di missioni e trofei, posizione indicativa (~). <SourceBadge kind="comunita" /> marker di dataset aperti CC BY 4.0 e edifici gtadb;
              descrizioni in inglese come nella fonte. Quadranti A–M / 1–9 della mappa ufficiale riportati sulla mappa di gioco.
            </p>
            <p className="muted small-note legal">
              Marker: «Map data from Open GTA 6 Map (fbritoferreira), CC BY 4.0» (
              <a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noreferrer noopener">
                repository
              </a>
              ) e «GTA VI Landmarks Data (CC BY 4.0) — map.gtadb.org» (
              <a href="https://map.gtadb.org" target="_blank" rel="noreferrer noopener">
                gtadb.org
              </a>
              ), con coordinate convertite da noi nella griglia del poster. <Link to="/fonti">Dettagli e modifiche</Link>.
            </p>
            <p className="muted small-note legal">
              Base cartografica: mappa di gioco e vista aerea resa da{' '}
              <a href="https://leonidapedia.wiki/downloads/maps" target="_blank" rel="noreferrer noopener">
                LeonidaPedia
              </a>
              , materiale di terzi non ufficiale ricavato dai file di GTA VI © Rockstar Games / Take-Two Interactive. Non è approvato né fornito da Rockstar; verrà rimosso su richiesta dei titolari. <Link to="/fonti">Dettagli</Link>.
            </p>
            <div className="side-foot-row">
              <span className="muted small-note">{totalFound} luoghi visitati</span>
              <button type="button" className="link-btn" onClick={resetAll}>
                Azzera filtri
              </button>
            </div>
            <div className="side-foot-row">
              <button type="button" className="link-btn" onClick={downloadOffline}>
                Scarica la mappa per l&apos;uso offline
              </button>
              <Link to="/progressi" className="link-btn">
                Backup progressi
              </Link>
            </div>
            {offline && <p className="muted small-note">{offline}</p>}
          </div>
        </div>
      </aside>

      <div className="map-stage" ref={stageRef} data-style={cfg.style} data-gridlabels={zoom >= minZoom + 0.9 ? 'on' : 'off'}>
        <div ref={mapEl} className="leaflet-host" role="application" aria-label="Mappa di Leonida con i luoghi selezionati" />

        {!sideOpen && (
          <button type="button" className="fab-filter" onClick={() => setSideOpen(true)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 6h16M7 12h10M10 18h4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            Filtri e luoghi <span>{visible.length.toLocaleString('it-IT')}</span>
          </button>
        )}

        {busy && atlasVisible.length > 300 && (
          <div className="map-busy" role="status">
            Carico {atlasVisible.length.toLocaleString('it-IT')} marker…
          </div>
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
                    ['mappa', 'Mappa'],
                    ['aerea', 'Aerea'],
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
                  ['names', 'Nomi di contee, quartieri e luoghi'],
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
              {wake.supported && (
                <label className="switch">
                  <input type="checkbox" checked={wake.active} onChange={() => wake.toggle()} />
                  <span>Tieni lo schermo acceso</span>
                </label>
              )}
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
          <span className="credit">Mappa: LeonidaPedia (non ufficiale) · marker CC BY 4.0</span>
        </div>

        {sel && selDef ? (
          <div className="poi-panel" role="dialog" aria-label={`Dettaglio: ${sel.name}`} style={{ ['--c' as string]: selDef.color }}>
            <button type="button" className="panel-x" onClick={clearSelection} aria-label="Chiudi dettaglio">
              ×
            </button>
            <p className="poi-cat">
              <CatBadge def={selDef} size={14} />
              {selDef.label}
            </p>
            <h2>{sel.name}</h2>
            <div className="meta-row tight">
              <SourceBadge kind={sel.src} />
              <span className="tag">{sel.approx ? `Quadrante ~${sel.sq}` : `Quadrante ${sel.sq}`}</span>
              {sel.approx && <span className="tag">Posizione indicativa</span>}
              <span className="tag tag-cat">{regionName(sel.region)}</span>
            </div>
            {sel.origin === 'poi' ? (
              <p>{sel.desc}</p>
            ) : (
              <>
                {sel.type && sel.type !== sel.name && <p className="poi-type">{sel.type}</p>}
                {sel.origin === 'atlas' && sel.desc && (
                  <p>
                    <span className="small-note muted">Nota della fonte (inglese): </span>
                    {sel.desc}
                  </p>
                )}
                {sel.origin === 'gtadb' && <p>{sel.desc}</p>}
                {sel.real && (
                  <p className="poi-tip">
                    Controparte reale: {sel.real}
                  </p>
                )}
                {sel.area && sel.origin === 'atlas' && <p className="muted small-note">Zona: {sel.area}</p>}
              </>
            )}
            {sel.tip && <p className="poi-tip">{sel.tip}</p>}
            {sel.origin !== 'poi' && (
              <p className="muted small-note">
                Dati: {sel.origin === 'gtadb' ? 'gtadb.org e collaboratori' : 'Open GTA 6 Map'}, CC BY 4.0 — <Link to="/fonti">fonti e modifiche</Link>.
              </p>
            )}
            <div className="poi-actions">
              <button type="button" className={`btn btn-sm${found.set.has(sel.id) ? ' btn-done' : ''}`} aria-pressed={found.set.has(sel.id)} onClick={() => found.toggle(sel.id)}>
                {found.set.has(sel.id) ? '✓ Visitato' : 'Segna come visitato'}
              </button>
              {sel.origin === 'atlas' && (
                <button type="button" className="btn btn-sm btn-line" onClick={() => nextNearest(sel)}>
                  Prossimo più vicino
                </button>
              )}
              <button type="button" className="btn btn-sm btn-line" onClick={() => share(sel)}>
                {copied === sel.id ? 'Link copiato!' : 'Copia link'}
              </button>
              {sel.origin === 'poi' && (
                <Link className="btn btn-sm btn-line" to={poiPath(pois.find((x) => x.id === sel.id)!)}>
                  Scheda
                </Link>
              )}
              {sel.region !== 'altro' && region !== sel.region && (
                <button type="button" className="btn btn-sm btn-line" onClick={() => pickRegion(sel.region)}>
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
