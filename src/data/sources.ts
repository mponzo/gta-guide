export const LAST_CHECK = '2026-12-14'

export const LAST_CHECK_LABEL = '14 dicembre 2026'

export interface Source {
  id: string
  name: string
  url: string
  kind: 'ufficiale' | 'stampa' | 'database' | 'dati-aperti' | 'software'
  license?: string
  note?: string
}

export const sources: Source[] = [
  { id: 'rockstar-vi', name: 'Rockstar Games · Grand Theft Auto VI', url: 'https://www.rockstargames.com/VI', kind: 'ufficiale', note: 'Personaggi, regioni, data di uscita.' },
  { id: 'rockstar-map', name: 'Rockstar Games · Mappa ufficiale di Leonida', url: 'https://www.rockstargames.com/VI/downloads', kind: 'ufficiale', license: '© Rockstar Games / Take-Two Interactive', note: 'Poster scaricabile con griglia A–M / 1–9: nomi e quadranti. Non è più la base della mappa.' },
  { id: 'leonidapedia-map', name: 'LeonidaPedia · Mappa di gioco e vista aerea (non ufficiale)', url: 'https://leonidapedia.wiki/downloads/maps', kind: 'database', license: 'Ricavata dai file di gioco © Rockstar Games / Take-Two Interactive; nessuna licenza di riuso', note: 'Materiale di terzi non ufficiale: base cartografica 14.336 × 16.384 px e nomi dei luoghi.' },
  { id: 'rockstar-policy', name: 'Rockstar · Policy sul materiale protetto', url: 'https://support.rockstargames.com/articles/7bNaeoMFTV0iUDGhStTXvz/policy-on-posting-copyrighted-rockstar-games-material', kind: 'ufficiale', note: 'Uso non commerciale e senza spoiler.' },
  { id: 'gtabase-trophies', name: 'GTABase · Trofei e risultati', url: 'https://www.gtabase.com/articles/gta-6/gta-6-achievements-trophies-list-ps5-xbox-series', kind: 'database', note: 'Elenco dei 55 trofei, consigli, roadmap.' },
  { id: 'gamesradar-trophies', name: 'GamesRadar+ · Lista trofei', url: 'https://www.gamesradar.com/games/grand-theft-auto/gta-6-trophy-achievement-list/', kind: 'stampa' },
  { id: 'pushsquare-trophies', name: 'Push Square · Guida ai trofei', url: 'https://www.pushsquare.com/guides/gta-6-trophy-guide-and-roadmap', kind: 'stampa' },
  { id: 'exophase', name: 'Exophase · Rarità dei trofei PS5', url: 'https://www.exophase.com/game/grand-theft-auto-vi-psn/trophies/', kind: 'database', note: 'Campione di giocatori che sincronizzano il profilo: indicativo, non un censimento.' },
  { id: 'vice-atlas-missions', name: 'Vice Atlas · Lista missioni', url: 'https://www.vice-atlas.com/briefings/gta6-mission-list/', kind: 'stampa' },
  { id: 'pcgamer-missions', name: 'PC Gamer · Lista missioni', url: 'https://www.pcgamer.com/games/grand-theft-auto/gta-6-mission-list/', kind: 'stampa' },
  { id: 'whofinished-cheats', name: 'Who Finished · Cheat code', url: 'https://whofinished.com/en/guides/gta-6-cheat-codes', kind: 'database', note: 'Compilazione di circa 12 testate.' },
  { id: 'redbull-cheats', name: 'Red Bull · Cheat code', url: 'https://www.redbull.com/int-en/gta-6-cheat-codes', kind: 'stampa' },
  { id: 'polygon-cheats', name: 'Polygon · Cheat code', url: 'https://www.polygon.com/gta-6-cheat-codes-list-unlock/', kind: 'stampa' },
  { id: 'mygta-map', name: 'MyGTA · Mappa e quadranti', url: 'https://mygta.co/map/', kind: 'database', note: 'Controllo incrociato dei quadranti ufficiali.' },
  {
    id: 'open-gta6-map',
    name: 'Open GTA 6 Map (fbritoferreira)',
    url: 'https://github.com/fbritoferreira/gta6',
    kind: 'dati-aperti',
    license: 'CC BY 4.0',
    note: 'Marker (collezionabili, attività, servizi) con coordinate, convertiti nella griglia del poster ufficiale.',
  },
  {
    id: 'gtadb',
    name: 'GTA VI Landmarks Data (gtadb.org e collaboratori)',
    url: 'https://map.gtadb.org',
    kind: 'dati-aperti',
    license: 'CC BY 4.0',
    note: 'Edifici con controparte reale. Repository: github.com/rolux/gtadb.org.',
  },
  { id: 'leaflet', name: 'Leaflet', url: 'https://leafletjs.com', kind: 'software', license: 'BSD-2-Clause' },
  { id: 'markercluster', name: 'Leaflet.markercluster', url: 'https://github.com/Leaflet/Leaflet.markercluster', kind: 'software', license: 'MIT' },
]

export const sourceById = (id: string) => sources.find((s) => s.id === id)
