import {
  cheatBySlug,
  cheatPath,
  poiBySlug,
  poiPath,
  regionById,
  sideBySlug,
  sidePath,
  storyBySlug,
  storyPath,
  trophyBySlug,
  trophyPath,
  wikiBySlug,
  wikiPath,
} from './content'
import { cheats } from './data/cheats'
import { pois, regions } from './data/map'
import { sideMissions, storyMissions } from './data/missions'
import { trophies } from './data/trophies'
import { wiki, wikiCats } from './data/wiki'

export type Match =
  | { name: 'home' }
  | { name: 'trofei' }
  | { name: 'trofeo'; slug: string }
  | { name: 'roadmap' }
  | { name: 'missioni' }
  | { name: 'storia'; slug: string }
  | { name: 'secondaria'; slug: string }
  | { name: 'mappa' }
  | { name: 'luogo'; slug: string }
  | { name: 'regione'; id: string }
  | { name: 'cheat' }
  | { name: 'cheat-voce'; slug: string }
  | { name: 'wiki' }
  | { name: 'wiki-voce'; slug: string }
  | { name: 'fonti' }
  | { name: 'progressi' }
  | { name: 'novita' }
  | { name: 'privacy' }
  | { name: 'cerca' }
  | { name: 'nontrovata' }

export function matchRoute(path: string): Match {
  const seg = path.split('/').filter(Boolean)
  const [a, b, c] = seg
  if (seg.length === 0) return { name: 'home' }
  if (a === 'trofei') {
    if (seg.length === 1) return { name: 'trofei' }
    if (seg.length === 2 && trophyBySlug(b)) return { name: 'trofeo', slug: b }
  }
  if (a === 'roadmap-platino' && seg.length === 1) return { name: 'roadmap' }
  if (a === 'missioni') {
    if (seg.length === 1) return { name: 'missioni' }
    if (seg.length === 3 && b === 'storia' && storyBySlug(c)) return { name: 'storia', slug: c }
    if (seg.length === 3 && b === 'secondarie' && sideBySlug(c)) return { name: 'secondaria', slug: c }
  }
  if (a === 'mappa' && seg.length === 1) return { name: 'mappa' }
  if (a === 'luoghi' && seg.length === 2 && poiBySlug(b)) return { name: 'luogo', slug: b }
  if (a === 'regioni' && seg.length === 2 && regionById(b)) return { name: 'regione', id: b }
  if (a === 'cheat') {
    if (seg.length === 1) return { name: 'cheat' }
    if (seg.length === 2 && cheatBySlug(b)) return { name: 'cheat-voce', slug: b }
  }
  if (a === 'wiki') {
    if (seg.length === 1) return { name: 'wiki' }
    if (seg.length === 2 && wikiBySlug(b)) return { name: 'wiki-voce', slug: b }
  }
  if (seg.length === 1) {
    if (a === 'fonti') return { name: 'fonti' }
    if (a === 'progressi') return { name: 'progressi' }
    if (a === 'novita') return { name: 'novita' }
    if (a === 'privacy') return { name: 'privacy' }
    if (a === 'cerca') return { name: 'cerca' }
  }
  return { name: 'nontrovata' }
}

export const SITE_NAME = 'Leonida Guide'
export const SITE_URL = ((import.meta.env.VITE_SITE_URL as string | undefined) ?? '').replace(/\/$/, '')
export const LAST_MOD = '2026-12-14'

export interface Meta {
  title: string
  description: string
  path: string
  noindex?: boolean
  type?: 'website' | 'article'
  breadcrumbs?: { name: string; path: string }[]
}

const cut = (s: string, n = 158) => {
  const t = s.replace(/\s+/g, ' ').trim()
  return t.length <= n ? t : `${t.slice(0, n - 1).replace(/[\s,.;:]+\S*$/, '')}…`
}

const crumbs = (...items: [string, string][]) => [{ name: 'Home', path: '/' }, ...items.map(([name, path]) => ({ name, path }))]

export function metaFor(m: Match): Meta {
  switch (m.name) {
    case 'home':
      return {
        title: 'Leonida Guide: guida italiana a GTA VI, trofei, missioni, mappa e cheat',
        description: 'La guida in italiano a Grand Theft Auto VI: 55 trofei, 94 missioni, mappa interattiva di Leonida con migliaia di luoghi, cheat code e wiki. Senza pubblicità, anche offline.',
        path: '/',
      }
    case 'trofei':
      return { title: 'Trofei GTA 6: lista completa dei 55 trofei PS5 e risultati Xbox', description: 'Tutti i trofei e risultati di GTA VI con grado, Gamerscore, rarità, come sbloccarli e cosa è mancabile. Segna i tuoi progressi.', path: '/trofei', breadcrumbs: crumbs(['Trofei', '/trofei']) }
    case 'trofeo': {
      const t = trophyBySlug(m.slug)
      return {
        title: `${t.name}: trofeo GTA 6 (${t.grade}) e come sbloccarlo`,
        description: cut(`${t.desc} ${t.howTo}`),
        path: trophyPath(t),
        type: 'article',
        breadcrumbs: crumbs(['Trofei', '/trofei'], [t.name, trophyPath(t)]),
      }
    }
    case 'roadmap':
      return { title: 'Roadmap al Platino di GTA 6: fasi, tempi e trofei mancabili', description: 'Come arrivare al Platino di GTA VI in 3 fasi: storia, lista del 100% e pulizia. Tempi stimati, cosa evitare e rarità dei trofei.', path: '/roadmap-platino', breadcrumbs: crumbs(['Trofei', '/trofei'], ['Roadmap al Platino', '/roadmap-platino']) }
    case 'missioni':
      return { title: 'Missioni GTA 6: tutte le 94 missioni della storia e le secondarie', description: 'Elenco ordinato dei cinque capitoli di GTA VI con walkthrough, trofei collegati, punti di non ritorno e missioni secondarie per il 100%.', path: '/missioni', breadcrumbs: crumbs(['Missioni', '/missioni']) }
    case 'storia': {
      const x = storyBySlug(m.slug)
      return {
        title: `${x.title}: walkthrough della missione ${x.n} di GTA 6 (Capitolo ${x.chapter})`,
        description: cut(`${x.summary} ${x.note ?? ''} Passi, consigli e trofei collegati.`),
        path: storyPath(x),
        type: 'article',
        breadcrumbs: crumbs(['Missioni', '/missioni'], [x.title, storyPath(x)]),
      }
    }
    case 'secondaria': {
      const x = sideBySlug(m.slug)
      return { title: `${x.title}: missioni secondarie di GTA 6`, description: cut(`${x.summary} ${x.unlock}`), path: sidePath(x), type: 'article', breadcrumbs: crumbs(['Missioni', '/missioni'], [x.title, sidePath(x)]) }
    }
    case 'mappa':
      return { title: 'Mappa interattiva di GTA 6: Leonida con collezionabili, rapine e quadranti', description: 'Mappa di Leonida ad alta risoluzione con migliaia di luoghi: banche, rifugi, poligoni, meditazioni, collezionabili. Filtri, ricerca, griglia A–M e progressi salvati.', path: '/mappa', breadcrumbs: crumbs(['Mappa', '/mappa']) }
    case 'luogo': {
      const p = poiBySlug(m.slug)
      return { title: `${p.name}: luogo di GTA 6 (quadrante ${p.sq})`, description: cut(`${p.desc} ${p.tip ?? ''}`), path: poiPath(p), type: 'article', breadcrumbs: crumbs(['Mappa', '/mappa'], [p.name, poiPath(p)]) }
    }
    case 'regione': {
      const r = regionById(m.id)!
      return { title: `${r.name}: regione di GTA 6, mappa e luoghi`, description: cut(`${r.tagline} ${r.desc}`), path: `/regioni/${r.id}`, type: 'article', breadcrumbs: crumbs(['Mappa', '/mappa'], [r.name, `/regioni/${r.id}`]) }
    }
    case 'cheat':
      return { title: 'Cheat code GTA 6: tutti i 61 trucchi per PS5 e Xbox', description: 'Lista dei cheat di GTA VI con sequenze sulla croce direzionale, requisiti di sblocco, preferiti, stampa e avvisi su trofei e salvataggi.', path: '/cheat', breadcrumbs: crumbs(['Cheat', '/cheat']) }
    case 'cheat-voce': {
      const c = cheatBySlug(m.slug)
      return { title: `Cheat ${c.name} in GTA 6: codice e come sbloccarlo`, description: cut(`${c.effect}. Sblocco: ${c.unlock}.`), path: cheatPath(c), type: 'article', breadcrumbs: crumbs(['Cheat', '/cheat'], [c.name, cheatPath(c)]) }
    }
    case 'wiki':
      return { title: 'Wiki GTA 6: personaggi, gang, veicoli e glossario', description: 'Schede brevi e verificate sui protagonisti, le gang, i veicoli e i sistemi di gioco di GTA VI, con i link a trofei e missioni.', path: '/wiki', breadcrumbs: crumbs(['Wiki', '/wiki']) }
    case 'wiki-voce': {
      const w = wikiBySlug(m.slug)!
      return { title: `${w.name}: ${wikiCats[w.cat].label.toLowerCase()} di GTA 6`, description: cut(w.summary), path: wikiPath(w), type: 'article', breadcrumbs: crumbs(['Wiki', '/wiki'], [w.name, wikiPath(w)]) }
    }
    case 'fonti':
      return { title: 'Fonti, metodo e licenze di Leonida Guide', description: 'Come verifichiamo i dati di GTA VI, cosa significano Ufficiale, Dal gioco e Non confermato, quali dataset CC BY usiamo e la nota sulla mappa Rockstar.', path: '/fonti', breadcrumbs: crumbs(['Fonti e metodo', '/fonti']) }
    case 'progressi':
      return { title: 'Backup e condivisione dei progressi', description: 'Esporta, importa e condividi i tuoi progressi di GTA VI (trofei, missioni, luoghi, cheat) senza account.', path: '/progressi', noindex: true }
    case 'novita':
      return { title: 'Novità e aggiornamenti di Leonida Guide', description: 'Registro delle modifiche del sito e data dell\'ultima verifica dei dati.', path: '/novita', breadcrumbs: crumbs(['Novità', '/novita']) }
    case 'privacy':
      return { title: 'Privacy: nessun cookie, nessun account', description: 'Leonida Guide non usa cookie né pubblicità. I progressi restano sul tuo dispositivo; gli analytics sono opzionali e anonimi.', path: '/privacy', breadcrumbs: crumbs(['Privacy', '/privacy']) }
    case 'cerca':
      return { title: 'Cerca in Leonida Guide', description: 'Cerca trofei, missioni, cheat, luoghi e voci della wiki.', path: '/cerca', noindex: true }
    default:
      return { title: 'Pagina non trovata', description: 'La pagina cercata non esiste.', path: '/404', noindex: true }
  }
}

export function jsonLd(meta: Meta): object[] {
  const abs = (p: string) => `${SITE_URL}${p}`
  const out: object[] = []
  if (meta.breadcrumbs && meta.breadcrumbs.length > 1) {
    out.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: meta.breadcrumbs.map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: b.name, ...(SITE_URL ? { item: abs(b.path) } : {}) })),
    })
  }
  if (meta.type === 'article')
    out.push({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: meta.title,
      description: meta.description,
      inLanguage: 'it',
      dateModified: LAST_MOD,
      author: { '@type': 'Organization', name: SITE_NAME },
      ...(SITE_URL ? { mainEntityOfPage: abs(meta.path) } : {}),
    })
  else if (meta.path === '/')
    out.push({ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, inLanguage: 'it', description: meta.description, ...(SITE_URL ? { url: abs('/') } : {}) })
  return out
}

export const countSummary = {
  trofei: trophies.length,
  storia: storyMissions.length,
  secondarie: sideMissions.length,
  cheat: cheats.length,
  luoghi: pois.length,
  regioni: regions.length,
  wiki: wiki.length,
}
