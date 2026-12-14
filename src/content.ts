import { cheats, type Cheat } from './data/cheats'
import { pois, regions, poiCats, type Poi, type Region } from './data/map'
import { chapters, sideMissions, storyMissions, type SideMission, type StoryMission } from './data/missions'
import { trophies, type Trophy } from './data/trophies'
import { wiki, wikiCats, type WikiEntry } from './data/wiki'
import { slugify, uniqueSlugs } from './lib/slug'

const trophySlugs = uniqueSlugs(trophies.map((t) => t.name))
const storySlugs = uniqueSlugs(storyMissions.map((m) => m.title))
const sideSlugs = uniqueSlugs(sideMissions.map((m) => m.title))
const cheatSlugs = uniqueSlugs(cheats.map((c) => c.name))
const poiSlugs = uniqueSlugs(pois.map((p) => p.name))

export const trophySlug = (t: Trophy) => trophySlugs[trophies.indexOf(t)]
export const storySlug = (m: StoryMission) => storySlugs[storyMissions.indexOf(m)]
export const sideSlug = (m: SideMission) => sideSlugs[sideMissions.indexOf(m)]
export const cheatSlug = (c: Cheat) => cheatSlugs[cheats.indexOf(c)]
export const poiSlug = (p: Poi) => poiSlugs[pois.indexOf(p)]

export const trophyPath = (t: Trophy) => `/trofei/${trophySlug(t)}`
export const storyPath = (m: StoryMission) => `/missioni/storia/${storySlug(m)}`
export const sidePath = (m: SideMission) => `/missioni/secondarie/${sideSlug(m)}`
export const cheatPath = (c: Cheat) => `/cheat/${cheatSlug(c)}`
export const poiPath = (p: Poi) => `/luoghi/${poiSlug(p)}`
export const regionPath = (r: Region) => `/regioni/${r.id}`
export const wikiPath = (w: WikiEntry) => `/wiki/${w.slug}`

export const trophyBySlug = (s: string) => trophies[trophySlugs.indexOf(s)]
export const storyBySlug = (s: string) => storyMissions[storySlugs.indexOf(s)]
export const sideBySlug = (s: string) => sideMissions[sideSlugs.indexOf(s)]
export const cheatBySlug = (s: string) => cheats[cheatSlugs.indexOf(s)]
export const poiBySlug = (s: string) => pois[poiSlugs.indexOf(s)]
export const regionById = (s: string) => regions.find((r) => r.id === s)
export const wikiBySlug = (s: string) => wiki.find((w) => w.slug === s)

export const trophyByName = (name: string) => trophies.find((t) => t.name === name)

export type EntityType = 'trofeo' | 'missione' | 'secondaria' | 'cheat' | 'luogo' | 'regione' | 'wiki' | 'pagina'

export interface Entity {
  type: EntityType
  title: string
  path: string
  hint: string
  keywords: string
}

export const typeLabel: Record<EntityType, string> = {
  trofeo: 'Trofeo',
  missione: 'Missione',
  secondaria: 'Secondaria',
  cheat: 'Cheat',
  luogo: 'Luogo',
  regione: 'Regione',
  wiki: 'Wiki',
  pagina: 'Pagina',
}

export const pages: Entity[] = [
  { type: 'pagina', title: 'Trofei', path: '/trofei', hint: 'Tutti i 55 trofei', keywords: 'trofei risultati platino achievement' },
  { type: 'pagina', title: 'Roadmap al Platino', path: '/roadmap-platino', hint: 'Fasi, tempi, mancabili, rarità', keywords: 'platino roadmap guida 100% mancabili' },
  { type: 'pagina', title: 'Missioni', path: '/missioni', hint: '94 missioni e secondarie', keywords: 'missioni storia capitoli secondarie' },
  { type: 'pagina', title: 'Mappa di Leonida', path: '/mappa', hint: 'Mappa interattiva', keywords: 'mappa luoghi collezionabili' },
  { type: 'pagina', title: 'Cheat code', path: '/cheat', hint: '61 cheat', keywords: 'cheat codici trucchi' },
  { type: 'pagina', title: 'Wiki', path: '/wiki', hint: 'Personaggi, gang, veicoli, glossario', keywords: 'wiki personaggi gang veicoli glossario' },
  { type: 'pagina', title: 'Fonti e metodo', path: '/fonti', hint: 'Come verifichiamo i dati', keywords: 'fonti metodo licenze attribuzione' },
  { type: 'pagina', title: 'Backup e condivisione progressi', path: '/progressi', hint: 'Esporta, importa, condividi', keywords: 'progressi backup esporta importa condividi' },
  { type: 'pagina', title: 'Novità e aggiornamenti', path: '/novita', hint: 'Registro delle modifiche', keywords: 'novità changelog aggiornamenti' },
  { type: 'pagina', title: 'Privacy', path: '/privacy', hint: 'Dati e analytics', keywords: 'privacy cookie analytics' },
]

export const entities: Entity[] = [
  ...pages,
  ...trophies.map((t) => ({ type: 'trofeo' as const, title: t.name, path: trophyPath(t), hint: `${t.grade} · ${t.gs} G`, keywords: `${t.desc} ${t.orig} ${t.category}` })),
  ...storyMissions.map((m) => ({ type: 'missione' as const, title: m.title, path: storyPath(m), hint: `Cap. ${m.chapter} · n. ${m.n}`, keywords: `${m.summary} ${m.trophy ?? ''}` })),
  ...sideMissions.map((m) => ({ type: 'secondaria' as const, title: m.title, path: sidePath(m), hint: m.kind, keywords: `${m.summary} ${m.giver} ${m.where} ${m.trophy ?? ''}` })),
  ...cheats.map((c) => ({ type: 'cheat' as const, title: c.name, path: cheatPath(c), hint: c.category, keywords: `${c.effect} ${c.unlock}` })),
  ...pois.map((p) => ({ type: 'luogo' as const, title: p.name, path: poiPath(p), hint: `${p.sq} · ${poiCats[p.cat].label}`, keywords: `${p.desc} ${p.tip ?? ''}` })),
  ...regions.map((r) => ({ type: 'regione' as const, title: r.name, path: regionPath(r), hint: r.county, keywords: `${r.tagline} ${r.desc}` })),
  ...wiki.map((w) => ({ type: 'wiki' as const, title: w.name, path: wikiPath(w), hint: wikiCats[w.cat].label, keywords: w.summary })),
]

export const allPaths = (): string[] => [...new Set(['/', ...entities.map((e) => e.path)])]

export { chapters, slugify }
