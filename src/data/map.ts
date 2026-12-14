export type RegionId = 'vice-city' | 'keys' | 'grassrivers' | 'port-gellhorn' | 'ambrosia' | 'kalaga' | 'altro'

export type PoiCat = 'citta' | 'landmark' | 'natura' | 'trasporti' | 'storia' | 'crimine' | 'attivita' | 'segreto'

export type PoiSource = 'ufficiale' | 'gioco'

export interface Region {
  id: RegionId
  name: string
  squares: string
  county: string
  tagline: string
  desc: string
  color: string
  cx: number
  cy: number
  lx: number
  ly: number
}

export const regions: Region[] = [
  {
    id: 'vice-city',
    name: 'Vice City',
    squares: 'G7',
    county: 'Vice-Dale County',
    tagline: 'La capitale del sole e del divertimento d\'America.',
    desc: 'La città principale di Leonida, sulla costa est: Downtown, Little Cuba, Vice Beach e Ocean Beach, Tisha-Wocka e il porto. Neon, locali, strip club e studi di registrazione.',
    color: '#ff4f8b',
    cx: 6.55,
    cy: 7.2,
    lx: 6.35,
    ly: 8.45,
  },
  {
    id: 'keys',
    name: 'Leonida Keys',
    squares: 'K6 – L3',
    county: 'Mariana County',
    tagline: 'Un arcipelago tropicale dove la vita non è appariscente, ma è facile.',
    desc: 'Catena di isole a sud con bar sulla spiaggia, feste in barca e acque pericolose. Qui inizia la storia di Jason e qui lavora per Brian Heder.',
    color: '#19e3d1',
    cx: 4.1,
    cy: 11.3,
    lx: 4.0,
    ly: 12.2,
  },
  {
    id: 'grassrivers',
    name: 'Grassrivers',
    squares: 'I4 – I5',
    county: 'Leonida',
    tagline: 'Le paludi selvagge di Leonida.',
    desc: 'Coccodrilli, mangrovie e hovercraft: una zona di zone umide con predatori ben più pericolosi e scoperte più strane.',
    color: '#8bdc5a',
    cx: 4.3,
    cy: 8.9,
    lx: 4.4,
    ly: 9.1,
  },
  {
    id: 'port-gellhorn',
    name: 'Port Gellhorn',
    squares: 'E3',
    county: 'Kelly County',
    tagline: 'La costa dimenticata di Leonida.',
    desc: 'Una località di vacanza sbiadita: motel economici, attrazioni chiuse e centri commerciali vuoti. Qui si apre il Capitolo 2.',
    color: '#ffb347',
    cx: 2.75,
    cy: 4.5,
    lx: 2.6,
    ly: 5.45,
  },
  {
    id: 'ambrosia',
    name: 'Ambrosia',
    squares: 'E5 – E6',
    county: 'Kelly County',
    tagline: 'Il cuore industriale dello stato.',
    desc: 'Lo zuccherificio Allied Crystal dà lavoro a tutti, una gang di motociclisti si occupa quasi di tutto il resto. Pista da corsa, rodeo e il lago Leonida.',
    color: '#ff8a4a',
    cx: 5.0,
    cy: 4.5,
    lx: 5.2,
    ly: 5.45,
  },
  {
    id: 'kalaga',
    name: 'Mount Kalaga',
    squares: 'C5',
    county: 'Lummox County',
    tagline: 'Il parco nazionale a nord.',
    desc: 'Caccia, pesca, sentieri fuoristrada e un\'umanità fuori dal comune. Qui si trovano Grayson, Bonanza e la miniera d\'oro MacAlister.',
    color: '#5aa7ff',
    cx: 4.2,
    cy: 2.5,
    lx: 3.4,
    ly: 3.1,
  },
]

export const poiCats: Record<PoiCat, { label: string; color: string; hidden?: boolean }> = {
  citta: { label: 'Città e quartieri', color: '#ff4f8b' },
  landmark: { label: 'Luoghi iconici', color: '#ffb347' },
  natura: { label: 'Natura e parchi', color: '#8bdc5a' },
  trasporti: { label: 'Aeroporti e porti', color: '#5aa7ff' },
  storia: { label: 'Missioni e rifugi', color: '#ff6b4a' },
  crimine: { label: 'Rapine e gang', color: '#ffd23f' },
  attivita: { label: 'Corse, sport e locali', color: '#19e3d1' },
  segreto: { label: 'Segreti e trucchi (spoiler)', color: '#e6edf2', hidden: true },
}

export const poiGroups: { id: string; label: string; cats: PoiCat[] }[] = [
  { id: 'luoghi', label: 'Luoghi', cats: ['citta', 'landmark', 'natura', 'trasporti'] },
  { id: 'storia', label: 'Storia e crimine', cats: ['storia', 'crimine'] },
  { id: 'attivita', label: 'Attività', cats: ['attivita'] },
  { id: 'segreti', label: 'Segreti', cats: ['segreto'] },
]

export interface Poi {
  id: string
  name: string
  cat: PoiCat
  region: RegionId
  sq?: string
  x: number
  y: number
  src: PoiSource
  desc: string
  tip?: string
}

type P = [
  name: string,
  cat: PoiCat,
  region: RegionId,
  sq: string | undefined,
  x: number,
  y: number,
  src: PoiSource,
  desc: string,
  tip?: string,
]

const rows: P[] = [
  // Vice City
  ['Downtown', 'citta', 'vice-city', 'G7', 6.5, 6.5, 'ufficiale', 'Il centro di Vice City: grattacieli, traffico e il cuore degli affari della città.'],
  ['Little Cuba', 'citta', 'vice-city', 'G7', 6.15, 6.75, 'ufficiale', 'Quartiere accanto a Downtown, con negozi, locali e i Payday Loans di una missione del Capitolo 3.'],
  ['Sahara Arena', 'landmark', 'vice-city', 'G7', 6.8, 6.3, 'ufficiale', 'L\'arena sul lungomare vicino a Downtown.'],
  ['Vice Beach', 'citta', 'vice-city', 'G8', 7.5, 6.35, 'ufficiale', 'L\'isola barriera di fronte alla baia di Vice City: hotel, spiaggia e vita notturna.'],
  ['Ocean Beach', 'citta', 'vice-city', 'G8', 7.55, 6.8, 'ufficiale', 'Il lato atlantico di Vice Beach, con hotel dai vialetti pieni di auto sportive e un rooftop bar.'],
  ['Port Vice City', 'trasporti', 'vice-city', 'H8', 7.5, 7.5, 'ufficiale', 'Il porto sulle isole a est di Downtown.'],
  ['VC International Airport (VCIA)', 'trasporti', 'vice-city', 'H6', 5.5, 7.5, 'ufficiale', 'L\'aeroporto a ovest della città. Protagonista di un grande colpo nel Capitolo 4 e dei jet fermi ai gate.', 'I gate E3 ed E4 sono i più semplici per «Catch Me If You Can».'],
  ['Rockridge', 'citta', 'vice-city', undefined, 6.2, 6.25, 'ufficiale', 'Zona di Vice City indicata sulla mappa ufficiale. Posizione stilizzata.'],
  ['Tisha-Wocka', 'citta', 'vice-city', undefined, 6.75, 7.0, 'ufficiale', 'Quartiere di Vice City citato nelle descrizioni ufficiali. Posizione stilizzata.'],
  ['Ocean View Rooftop Bar', 'attivita', 'vice-city', 'G8', 7.7, 6.6, 'gioco', 'Rooftop bar di Ocean Beach.', 'Ordina una Apple Martini e bevila in piedi vicino al bancone per un trofeo nascosto.'],
  ['Y Hotel / VYB', 'storia', 'vice-city', 'G8', 7.35, 6.55, 'gioco', 'Hotel di Vice Beach dove Jason e Lucia si stabiliscono nel Capitolo 4; il VYB ospita il concerto delle Real Dimez.'],
  ['Richardson Jewelry & Diamonds', 'crimine', 'vice-city', undefined, 6.35, 6.0, 'gioco', 'Una delle gioiellerie a nord di Vice City. Posizione indicativa.', 'Ottima per rapinare senza allarmi con la Snap Gun.'],
  ['Garage di Randy', 'storia', 'vice-city', undefined, 5.95, 7.0, 'gioco', 'Garage a ovest di Vice City dove consegni le auto sportive della lista di Randy. Posizione indicativa.'],
  ['Autosalone sud', 'segreto', 'vice-city', undefined, 6.35, 7.65, 'gioco', 'Autosalone a sud di Vice City con una Banshee blu in vetrina. Posizione indicativa.', 'Serve il Key Cloner per «Capital Offense».'],

  // Ambrosia
  ['Allied Crystal', 'landmark', 'ambrosia', 'E5', 4.5, 4.55, 'ufficiale', 'Lo zuccherificio che dà lavoro ad Ambrosia.'],
  ['Lake Leonida', 'natura', 'ambrosia', 'E6', 5.55, 4.6, 'ufficiale', 'Il grande lago appena a est di Ambrosia.'],
  ['Ambrosia Raceway Park', 'attivita', 'ambrosia', 'D5', 4.5, 3.55, 'ufficiale', 'Pista da corsa a nord di Ambrosia.'],
  ['Ambrosia Rodeo Association', 'attivita', 'ambrosia', 'E5', 4.8, 4.25, 'ufficiale', 'Arena del rodeo di Ambrosia. Posizione stilizzata.'],
  ['Irons Building Supply', 'crimine', 'ambrosia', undefined, 4.25, 4.9, 'gioco', 'Operazione di gang con motociclisti raggruppati: ottima per «Gunslinger» sparando dal tetto. Posizione indicativa.'],
  ['Tunnel ferroviario a nord di Ambrosia', 'segreto', 'ambrosia', undefined, 5.1, 3.9, 'gioco', 'In Kelly County: perfetto per seminare polizia ed elicotteri a 4 stelle. Posizione indicativa.'],

  // Port Gellhorn / Kelly County
  ['Port Gellhorn', 'citta', 'port-gellhorn', 'E3', 2.55, 4.5, 'ufficiale', 'Cittadina portuale in declino: qui inizia il Capitolo 2.'],
  ['Draper Island', 'natura', 'port-gellhorn', 'E3', 2.1, 4.1, 'ufficiale', 'Isola al largo di Port Gellhorn. Posizione stilizzata.'],
  ['Draper Bay', 'natura', 'port-gellhorn', 'E3', 2.25, 4.8, 'ufficiale', 'Baia sulla costa di Port Gellhorn. Posizione stilizzata.'],
  ['Wild Hog Airfield', 'trasporti', 'port-gellhorn', 'E3', 2.95, 4.15, 'ufficiale', 'Pista d\'atterraggio di Port Gellhorn. Posizione stilizzata.'],
  ['Starlet Motel', 'storia', 'port-gellhorn', undefined, 2.85, 4.85, 'gioco', 'Il motel dove Jason e Lucia si nascondono nel Capitolo 2 e rifugio di Port Gellhorn. Posizione indicativa.'],
  ['Kingpin Bowling', 'crimine', 'port-gellhorn', undefined, 3.1, 4.5, 'gioco', 'Operazione di gang nel bowling di Kolt & Associates. Posizione indicativa.', 'Servono orologio di lusso, shotgun e cassaforte per «Let\'s Go Bowling».'],
  ['Garage di Moses', 'storia', 'port-gellhorn', undefined, 2.7, 4.75, 'gioco', 'Qui registri i veicoli rubati con l\'app Scooter Bros. Posizione indicativa.'],
  ['Thrillbilly Mud Club', 'attivita', 'port-gellhorn', undefined, 3.55, 4.05, 'gioco', 'Il club fuoristrada di Billy in Kelly County. Posizione indicativa.'],
  ['Buckskin Swamp', 'natura', 'port-gellhorn', 'G5', 4.4, 6.45, 'ufficiale', 'Zona umida in Kelly County.'],
  ['Capri', 'citta', 'altro', 'G3', 2.5, 6.5, 'ufficiale', 'Cittadina sulla costa ovest.'],

  // Mount Kalaga
  ['Mount Kalaga National Park', 'natura', 'kalaga', 'C5', 4.55, 2.55, 'ufficiale', 'Colline e foreste di Lummox County: caccia, pesca e sentieri.'],
  ['Grayson', 'citta', 'kalaga', 'C4', 3.5, 2.5, 'ufficiale', 'Cittadina sul lato ovest del parco nazionale.'],
  ['Bonanza', 'citta', 'kalaga', 'B5', 4.5, 1.5, 'ufficiale', 'Cittadina sulla costa nord.'],
  ['MacAlister Gold Mine', 'landmark', 'kalaga', 'C5', 4.7, 2.15, 'ufficiale', 'La miniera d\'oro appena a sud di Bonanza.'],
  ['Hyde Island', 'natura', 'kalaga', 'B6', 5.55, 1.5, 'ufficiale', 'Isola davanti alla costa nord.'],
  ['Waning Sands', 'citta', 'altro', 'E7', 6.55, 4.5, 'ufficiale', 'Cittadina balneare sulla costa nord-est.'],
  ['Richard Barebone State Park', 'natura', 'altro', 'D7', 6.5, 3.55, 'ufficiale', 'Parco costiero a nord di Waning Sands.'],

  // Grassrivers
  ['Watson Bay', 'citta', 'grassrivers', 'J4', 3.55, 9.5, 'ufficiale', 'Cittadina sulla costa delle Grassrivers.'],
  ['Pelican Valley', 'natura', 'grassrivers', undefined, 4.25, 8.65, 'ufficiale', 'Località delle Grassrivers citata sulla mappa ufficiale. Posizione stilizzata.'],
  ['Paradise RV Park', 'landmark', 'grassrivers', undefined, 4.8, 9.1, 'ufficiale', 'Campeggio per camper nelle paludi. Posizione stilizzata.'],
  ['Cottonmouth Lake', 'natura', 'grassrivers', undefined, 4.9, 8.4, 'ufficiale', 'Lago nelle Grassrivers. Posizione stilizzata.'],
  ['Breakwater Quarry', 'landmark', 'altro', 'H4', 3.5, 7.5, 'ufficiale', 'Cava a ovest dell\'aeroporto.'],
  ['Hamlet', 'citta', 'altro', 'I6', 5.5, 8.55, 'ufficiale', 'Cittadina a sud dell\'aeroporto, con l\'Hamlet Correctional da cui esce Lucia.'],

  // Keys
  ['Key Lento', 'citta', 'keys', 'K6', 5.55, 10.5, 'ufficiale', 'Dove l\'arcipelago incontra la terraferma: base di Jason all\'inizio della storia.', 'Kenton ti ingaggia qui per recuperare i tesori dei relitti.'],
  ['Shoeless Keys', 'natura', 'keys', undefined, 4.7, 11.05, 'ufficiale', 'Gruppo di isolette delle Keys. Posizione stilizzata.'],
  ['Maroon Key', 'natura', 'keys', undefined, 3.9, 11.4, 'ufficiale', 'Isola delle Keys. Posizione stilizzata.'],
  ['Abismo Key', 'natura', 'keys', undefined, 3.2, 11.6, 'ufficiale', 'Isola delle Keys. Posizione stilizzata.'],
  ['Southwind', 'citta', 'keys', 'L3', 2.55, 11.7, 'ufficiale', 'Cittadina accanto alla Mile Zero Air Station.'],
  ['Mile Zero Air Station', 'trasporti', 'keys', 'L3', 2.3, 11.35, 'ufficiale', 'La base aerea all\'estremità dell\'arcipelago, in Mariana County.', 'Qui puoi rubare un carro armato per «Challenging Tank».'],  ['Punto UFO · Kelly County', 'segreto', 'port-gellhorn', undefined, 2.6, 4.55, 'gioco', 'Easter egg: dopo le 2 di notte, sulla strada a nord-ovest dello Starlet Motel, cerca un\'auto ferma con le luci lampeggianti. Posizione indicativa.', 'Vai da solo; se l\'evento non compare, allontanati e torna.'],
  ['Hamlet Correctional', 'storia', 'altro', 'I6', 5.62, 8.7, 'gioco', 'Il penitenziario da cui esce Lucia in «Coming Home». Posizione indicativa dentro Hamlet.'],
  ['Cantiere di Brian Heder', 'storia', 'keys', undefined, 5.3, 10.75, 'ufficiale', 'Il cantiere nautico di Brian, trafficante storico delle Keys, che ospita Jason in una delle sue proprietà. Posizione indicativa.'],
]

export const pois: Poi[] = rows.map(([name, cat, region, sq, x, y, src, desc, tip], i) => ({
  id: `p${String(i + 1).padStart(2, '0')}`,
  name,
  cat,
  region,
  sq,
  x,
  y,
  src,
  desc,
  tip,
}))

export const GRID = { cols: 9, rows: 12, cell: 100 }

export const landPath =
  'M3.2 1.3 L4.0 1.15 L5.0 1.2 L5.8 1.8 L6.4 2.6 L6.95 3.2 L7.05 4.2 L7.15 5.2 L7.0 5.9 L7.1 6.8 L7.05 7.9 L6.7 8.9 L6.35 9.8 L6.1 10.3 L5.55 10.2 L4.7 10.5 L3.6 10.2 L3.0 9.5 L2.75 8.8 L2.25 8.0 L1.9 7.0 L1.8 6.0 L1.65 5.0 L1.8 4.2 L2.2 3.4 L2.5 2.5 Z'

export const barrierIsland = 'M7.55 5.7 L7.95 6.0 L8.0 7.3 L7.85 8.1 L7.5 8.0 L7.35 7.0 L7.3 6.1 Z'

export const keysIslands: { x: number; y: number; rx: number; ry: number; rot: number }[] = [
  { x: 5.55, y: 10.55, rx: 0.4, ry: 0.15, rot: 15 },
  { x: 4.95, y: 10.85, rx: 0.3, ry: 0.1, rot: 20 },
  { x: 4.6, y: 11.05, rx: 0.2, ry: 0.08, rot: 25 },
  { x: 3.9, y: 11.4, rx: 0.3, ry: 0.1, rot: 10 },
  { x: 3.25, y: 11.6, rx: 0.25, ry: 0.09, rot: 5 },
  { x: 2.5, y: 11.55, rx: 0.4, ry: 0.15, rot: 0 },
]

export const grassriversPath =
  'M3.5 8.2 L4.4 8.0 L5.3 8.3 L5.55 9.0 L5.2 9.8 L4.3 9.9 L3.6 9.5 L3.3 8.8 Z'

export const lakes: { name: string; x: number; y: number; rx: number; ry: number }[] = [
  { name: 'Lake Leonida', x: 5.55, y: 4.65, rx: 0.42, ry: 0.26 },
  { name: 'Cottonmouth Lake', x: 4.9, y: 8.4, rx: 0.26, ry: 0.15 },
]
