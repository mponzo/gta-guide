export type RegionId = 'vice-city' | 'keys' | 'grassrivers' | 'port-gellhorn' | 'ambrosia' | 'kalaga' | 'altro'

export type PoiCat = 'citta' | 'landmark' | 'natura' | 'trasporti' | 'storia' | 'crimine' | 'attivita' | 'segreto'

export type PoiSource = 'ufficiale' | 'gioco'

/**
 * Sistema di coordinate "griglia": gx va da 0 a 9 (colonne 1-9 della mappa ufficiale),
 * gy da 0 a 13 (righe A-M). Il quadrante G7 corrisponde a gx 6-7, gy 6-7.
 */
export const POSTER = {
  width: 5775,
  height: 7900,
  originX: 193,
  originY: 49,
  cell: 598,
  cols: 9,
  rows: 13,
}

/**
 * Base cartografica: mappa di gioco e vista aerea di LeonidaPedia (materiale di terzi, non ufficiale),
 * 14336x16384 px a 1,5 m/px, zoom nativo 6. kx/ky/ox/oy portano i pixel del poster (sistema griglia A-M / 1-9)
 * sui pixel della base; la relazione è la stessa usata per convertire i marker Open GTA 6 Map
 * (unità = metri di gioco: px_base = (32 u - 2048) / 1,5 in x e (32 v - 3072) / 1,5 in y).
 */
export const BASE = {
  width: 14336,
  height: 16384,
  nativeZoom: 6,
  kx: 1.7711754761777176,
  ox: 2040.6419985991895,
  ky: 1.7810165370560687,
  oy: 1305.7953612071276,
}

export const ROW_LETTERS = 'ABCDEFGHIJKLM'.split('')

export const squareOf = (gx: number, gy: number) => {
  const c = Math.floor(gx) + 1
  const r = Math.floor(gy)
  return c >= 1 && c <= POSTER.cols && r >= 0 && r < POSTER.rows ? `${ROW_LETTERS[r]}${c}` : null
}

export interface Region {
  id: RegionId
  name: string
  squares: string
  county: string
  tagline: string
  desc: string
  color: string
  bounds: [x0: number, y0: number, x1: number, y1: number]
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
    bounds: [4.9, 5.5, 8.3, 8.7],
  },
  {
    id: 'keys',
    name: 'Leonida Keys',
    squares: 'K6 – L3',
    county: 'Mariana County',
    tagline: 'Un arcipelago tropicale dove la vita non è appariscente, ma è facile.',
    desc: 'Catena di isole a sud con bar sulla spiaggia, feste in barca e acque pericolose. Qui inizia la storia di Jason e qui lavora per Brian Heder.',
    color: '#19e3d1',
    bounds: [1.6, 9.8, 6.6, 12.2],
  },
  {
    id: 'grassrivers',
    name: 'Grassrivers',
    squares: 'I4 – I5',
    county: 'Leonida',
    tagline: 'Le paludi selvagge di Leonida.',
    desc: 'Coccodrilli, mangrovie e hovercraft: una zona di zone umide con predatori ben più pericolosi e scoperte più strane.',
    color: '#8bdc5a',
    bounds: [3.0, 8.0, 5.5, 10.3],
  },
  {
    id: 'port-gellhorn',
    name: 'Port Gellhorn',
    squares: 'E3',
    county: 'Kelly County',
    tagline: 'La costa dimenticata di Leonida.',
    desc: 'Una località di vacanza sbiadita: motel economici, attrazioni chiuse e centri commerciali vuoti. Qui si apre il Capitolo 2.',
    color: '#ffb347',
    bounds: [1.6, 3.6, 3.3, 5.9],
  },
  {
    id: 'ambrosia',
    name: 'Ambrosia',
    squares: 'E5 – E6',
    county: 'Kelly County',
    tagline: 'Il cuore industriale dello stato.',
    desc: 'Lo zuccherificio Allied Crystal dà lavoro a tutti, una gang di motociclisti si occupa quasi di tutto il resto. Pista da corsa, rodeo e il lago Leonida.',
    color: '#ff8a4a',
    bounds: [3.8, 3.5, 6.0, 5.5],
  },
  {
    id: 'kalaga',
    name: 'Mount Kalaga',
    squares: 'C5',
    county: 'Lummox County',
    tagline: 'Il parco nazionale a nord.',
    desc: 'Caccia, pesca, sentieri fuoristrada e un\'umanità fuori dal comune. Qui si trovano Grayson, Bonanza e la miniera d\'oro MacAlister.',
    color: '#5aa7ff',
    bounds: [3.0, 1.0, 6.3, 3.4],
  },
]

export const poiCats: Record<PoiCat, { label: string; color: string; hidden?: boolean }> = {
  citta: { label: 'Città e quartieri', color: '#ff4f8b' },
  landmark: { label: 'Luoghi iconici', color: '#ffb347' },
  natura: { label: 'Isole, natura e parchi', color: '#8bdc5a' },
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
  gx: number
  gy: number
  sq: string
  approx: boolean
  src: PoiSource
  desc: string
  tip?: string
}

const OFF = 'Etichetta della mappa ufficiale Rockstar.'

/* Posizioni lette sulla mappa ufficiale Rockstar (src 'ufficiale'); per i luoghi "dal gioco"
   senza coordinate pubbliche la posizione è solo indicativa (approx = true). */
type P = [name: string, cat: PoiCat, region: RegionId, gx: number, gy: number, src: PoiSource, desc: string, tip?: string, approx?: boolean]

const rows: P[] = [
  // Vice City
  ['Downtown', 'citta', 'vice-city', 6.45, 6.92, 'ufficiale', 'Il centro di Vice City: grattacieli, traffico e il cuore degli affari della città.'],
  ['Little Cuba', 'citta', 'vice-city', 6.06, 6.95, 'ufficiale', 'Quartiere accanto a Downtown, con negozi, locali e i Payday Loans di una missione del Capitolo 3.'],
  ['Sahara Arena', 'landmark', 'vice-city', 6.64, 6.73, 'ufficiale', 'L\'arena sul lungomare vicino a Downtown.'],
  ['Vice Beach', 'citta', 'vice-city', 7.9, 6.38, 'ufficiale', 'L\'isola barriera di fronte alla baia di Vice City: hotel, spiaggia e vita notturna.'],
  ['Ocean Beach', 'citta', 'vice-city', 7.99, 6.82, 'ufficiale', 'Il lato atlantico di Vice Beach, con hotel dai vialetti pieni di auto sportive e un rooftop bar.'],
  ['Port Vice City', 'trasporti', 'vice-city', 7.45, 7.26, 'ufficiale', 'Il porto sulle isole a est di Downtown.'],
  ['VC International Airport (VCIA)', 'trasporti', 'vice-city', 5.14, 7.45, 'ufficiale', 'L\'aeroporto a ovest della città. Protagonista di un grande colpo nel Capitolo 4 e dei jet fermi ai gate.', 'I gate E3 ed E4 sono i più semplici per «Catch Me If You Can».'],
  ['Rockridge', 'citta', 'vice-city', 5.98, 6.48, 'ufficiale', 'Zona di Vice City indicata sulla mappa ufficiale.'],
  ['Tisha-Wocka Flea Market', 'landmark', 'vice-city', 5.02, 6.53, 'ufficiale', 'Mercato delle pulci a ovest di Vice City.'],
  ['Salton', 'citta', 'vice-city', 5.68, 7.06, 'ufficiale', OFF],
  ['Starfish Island', 'natura', 'vice-city', 7.25, 6.71, 'ufficiale', 'Isola nella baia di Vice City.'],
  ['Waxman Island', 'natura', 'vice-city', 7.12, 6.95, 'ufficiale', 'Isola nella baia di Vice City.'],
  ['Decor District', 'citta', 'vice-city', 6.68, 5.64, 'ufficiale', OFF],
  ['Stockyard', 'citta', 'vice-city', 6.65, 5.86, 'ufficiale', OFF],
  ['La Perle', 'citta', 'vice-city', 6.24, 6.05, 'ufficiale', OFF],
  ['Bayside', 'citta', 'vice-city', 6.62, 6.16, 'ufficiale', OFF],
  ['Rialto Islands', 'natura', 'vice-city', 7.08, 6.1, 'ufficiale', 'Isole nella baia di Vice City.'],
  ['Casanova Island', 'natura', 'vice-city', 7.33, 6.17, 'ufficiale', 'Isola nella baia di Vice City.'],
  ['Catalan Island', 'natura', 'vice-city', 6.88, 6.29, 'ufficiale', 'Isola nella baia di Vice City.'],
  ['Vespucci Island', 'natura', 'vice-city', 7.16, 6.35, 'ufficiale', 'Isola nella baia di Vice City.'],
  ['Washington Island', 'natura', 'vice-city', 7.69, 5.64, 'ufficiale', 'Isola lungo la costa di Vice Beach.'],
  ['Penmarch Isle', 'natura', 'vice-city', 7.39, 5.77, 'ufficiale', 'Isola nella baia a nord di Vice Beach.'],
  ['Oldby Island', 'natura', 'vice-city', 7.75, 5.97, 'ufficiale', 'Isola lungo la costa di Vice Beach.'],
  ['Leaf Links', 'attivita', 'vice-city', 7.16, 5.43, 'ufficiale', 'Area verde a nord di Vice Beach segnalata sulla mappa ufficiale.'],
  ['Tequesta', 'citta', 'vice-city', 6.18, 7.78, 'ufficiale', 'Quartiere a sud di Downtown.'],
  ['Tequesta Retreat', 'citta', 'vice-city', 6.71, 7.74, 'ufficiale', OFF],
  ['Vice City Oceanarium', 'landmark', 'vice-city', 6.79, 8.02, 'ufficiale', 'L\'acquario di Vice City.'],
  ['Catalan Key', 'natura', 'vice-city', 6.71, 8.4, 'ufficiale', 'Isola a sud di Vice City collegata dalla statale 1A.'],
  ['Gloriana Key', 'natura', 'vice-city', 7.37, 8.17, 'ufficiale', 'Isola a est di Catalan Key.'],
  ['Dalton Island', 'natura', 'vice-city', 8.03, 7.78, 'ufficiale', 'Isola di fronte a Port Vice City.'],
  ['Y Hotel / VYB', 'storia', 'vice-city', 7.82, 6.55, 'gioco', 'Hotel di Vice Beach dove Jason e Lucia si stabiliscono nel Capitolo 4; il VYB ospita il concerto delle Real Dimez. Posizione indicativa.', undefined, true],
  ['Ocean View Rooftop Bar', 'attivita', 'vice-city', 8.02, 6.72, 'gioco', 'Rooftop bar di Ocean Beach. Posizione indicativa.', 'Ordina una Apple Martini e bevila in piedi vicino al bancone per un trofeo nascosto.', true],
  ['Richardson Jewelry & Diamonds', 'crimine', 'vice-city', 6.4, 6.35, 'gioco', 'Una delle gioiellerie a nord di Vice City. Posizione indicativa.', 'Ottima per rapinare senza allarmi con la Snap Gun.', true],
  ['Garage di Randy', 'storia', 'vice-city', 5.75, 6.85, 'gioco', 'Garage a ovest di Vice City dove consegni le auto sportive della lista di Randy. Posizione indicativa.', undefined, true],
  ['Autosalone sud', 'segreto', 'vice-city', 6.35, 7.5, 'gioco', 'Autosalone a sud di Vice City con una Banshee blu in vetrina. Posizione indicativa.', 'Serve il Key Cloner per «Capital Offense».', true],

  // Ambrosia / Kelly County
  ['Ambrosia', 'citta', 'ambrosia', 5.04, 4.63, 'ufficiale', 'La cittadina industriale attorno allo zuccherificio.'],
  ['Allied Crystal', 'landmark', 'ambrosia', 4.97, 4.85, 'ufficiale', 'Lo zuccherificio che dà lavoro ad Ambrosia.'],
  ['Ambrosia Raceway Park', 'attivita', 'ambrosia', 4.88, 3.96, 'ufficiale', 'Pista da corsa a nord di Ambrosia.'],
  ['Ambrosia Rodeo Association', 'attivita', 'ambrosia', 4.78, 4.28, 'ufficiale', 'Arena del rodeo di Ambrosia.'],
  ['Lake Leonida', 'natura', 'ambrosia', 5.54, 4.06, 'ufficiale', 'Il grande lago appena a est di Ambrosia.'],
  ['Thrillbilly Mud Club', 'attivita', 'ambrosia', 4.32, 4.06, 'ufficiale', 'Il club fuoristrada di Billy in Kelly County, con piste nel fango.'],
  ['Irons Building Supply', 'crimine', 'ambrosia', 4.75, 4.95, 'gioco', 'Operazione di gang con motociclisti raggruppati: ottima per «Gunslinger» sparando dal tetto. Posizione indicativa.', undefined, true],
  ['Tunnel ferroviario a nord di Ambrosia', 'segreto', 'ambrosia', 5.0, 3.6, 'gioco', 'In Kelly County: perfetto per seminare polizia ed elicotteri a 4 stelle. Posizione indicativa.', undefined, true],
  ['Belville', 'citta', 'altro', 5.95, 5.15, 'ufficiale', OFF],
  ['Chateau Cellerica', 'landmark', 'altro', 5.79, 4.94, 'ufficiale', OFF],
  ['Manifest Canyon', 'natura', 'altro', 3.44, 3.81, 'ufficiale', OFF],
  ['Emerald Springs', 'citta', 'altro', 4.11, 5.47, 'ufficiale', OFF],
  ['Buckskin Swamp', 'natura', 'altro', 4.31, 6.17, 'ufficiale', 'Zona umida in Kelly County.'],
  ['Leonida State Prison', 'landmark', 'altro', 3.59, 5.99, 'ufficiale', 'Il penitenziario statale di Leonida.'],

  // Port Gellhorn
  ['Port Gellhorn', 'citta', 'port-gellhorn', 2.59, 4.63, 'ufficiale', 'Cittadina portuale in declino: qui inizia il Capitolo 2.'],
  ['Draper Island', 'natura', 'port-gellhorn', 2.06, 3.88, 'ufficiale', 'Isola al largo di Port Gellhorn.'],
  ['Wild Hog Airfield', 'trasporti', 'port-gellhorn', 2.25, 4.89, 'ufficiale', 'Pista d\'atterraggio di Port Gellhorn.'],
  ['Gellhorn Raceway', 'attivita', 'port-gellhorn', 2.58, 5.66, 'ufficiale', 'Circuito a sud di Port Gellhorn.'],
  ['Starlet Motel', 'storia', 'port-gellhorn', 2.52, 4.82, 'gioco', 'Il motel dove Jason e Lucia si nascondono nel Capitolo 2 e rifugio di Port Gellhorn. Posizione indicativa.', undefined, true],
  ['Kingpin Bowling', 'crimine', 'port-gellhorn', 2.75, 4.5, 'gioco', 'Operazione di gang nel bowling di Kolt & Associates. Posizione indicativa.', 'Servono orologio di lusso, shotgun e cassaforte per «Let\'s Go Bowling».', true],
  ['Garage di Moses', 'storia', 'port-gellhorn', 2.7, 4.72, 'gioco', 'Qui registri i veicoli rubati con l\'app Scooter Bros. Posizione indicativa.', undefined, true],
  ['Punto UFO · Kelly County', 'segreto', 'port-gellhorn', 2.3, 4.45, 'gioco', 'Easter egg: dopo le 2 di notte, sulla strada a nord-ovest dello Starlet Motel, cerca un\'auto ferma con le luci lampeggianti. Posizione indicativa.', 'Vai da solo; se l\'evento non compare, allontanati e torna.', true],
  ['Capri', 'citta', 'altro', 2.46, 6.88, 'ufficiale', 'Cittadina sulla costa ovest.'],
  ['Belpoint', 'natura', 'altro', 1.37, 7.17, 'ufficiale', 'Penisola sabbiosa sulla costa ovest.'],
  ['Bobcat Key', 'natura', 'altro', 2.85, 8.39, 'ufficiale', 'Isola lungo la costa del golfo.'],

  // Mount Kalaga / Lummox County
  ['Mount Kalaga National Park', 'natura', 'kalaga', 4.48, 2.91, 'ufficiale', 'Colline e foreste di Lummox County: caccia, pesca e sentieri.'],
  ['Grayson', 'citta', 'kalaga', 3.36, 2.8, 'ufficiale', 'Cittadina sul lato ovest del parco nazionale.'],
  ['Bonanza', 'citta', 'kalaga', 4.32, 1.79, 'ufficiale', 'Cittadina sulla costa nord.'],
  ['MacAlister Gold Mine', 'landmark', 'kalaga', 4.22, 2.15, 'ufficiale', 'La miniera d\'oro appena a sud di Bonanza.'],
  ['Hyde Island', 'natura', 'kalaga', 5.22, 1.44, 'ufficiale', 'Isola davanti alla costa nord.'],
  ['Moreau', 'citta', 'kalaga', 4.65, 2.11, 'ufficiale', OFF],
  ['Tallaloko Lakeside Resort', 'landmark', 'kalaga', 5.54, 2.37, 'ufficiale', OFF],
  ['Saint Attaway Islands', 'natura', 'kalaga', 4.79, 1.66, 'ufficiale', 'Isolette davanti a Bonanza.'],
  ['Frampton Islands', 'natura', 'kalaga', 5.87, 1.86, 'ufficiale', 'Isole sulla costa nord-est.'],
  ['Featherstone Islands', 'natura', 'kalaga', 3.35, 1.98, 'ufficiale', 'Isole sulla costa nord-ovest.'],
  ['Millport', 'citta', 'altro', 5.95, 2.96, 'ufficiale', 'Cittadina sul lato nord-est, affacciata su Millport Basin.'],
  ['Waning Sands', 'citta', 'altro', 6.81, 4.18, 'ufficiale', 'Cittadina balneare sulla costa nord-est.'],
  ['Vinewood Beach', 'natura', 'altro', 7.3, 4.34, 'ufficiale', 'Spiaggia a est di Waning Sands.'],
  ['Richard Barebone State Park', 'natura', 'altro', 6.58, 3.42, 'ufficiale', 'Parco costiero a nord di Waning Sands.'],

  // Grassrivers e sud
  ['Watson Bay', 'citta', 'grassrivers', 3.85, 9.21, 'ufficiale', 'Cittadina sulla costa delle Grassrivers.'],
  ['Paradise RV Park', 'landmark', 'grassrivers', 4.22, 8.89, 'ufficiale', 'Campeggio per camper nelle paludi.'],
  ['Pelican Valley', 'natura', 'grassrivers', 4.72, 9.58, 'ufficiale', 'Località delle Grassrivers citata sulla mappa ufficiale.'],
  ['Cottonmouth Lake', 'natura', 'grassrivers', 4.59, 10.05, 'ufficiale', 'Lago nelle Grassrivers.'],
  ['Three Toe Lake', 'natura', 'altro', 4.31, 7.27, 'ufficiale', OFF],
  ['Breakwater Quarry', 'landmark', 'altro', 3.87, 7.62, 'ufficiale', 'Cava a ovest dell\'aeroporto.'],
  ['Henry J Edwards Airport', 'trasporti', 'altro', 3.2, 8.59, 'ufficiale', 'Piccolo aeroporto sulla costa del golfo.'],
  ['Hamlet', 'citta', 'altro', 5.09, 8.97, 'ufficiale', 'Cittadina a sud dell\'aeroporto, con l\'Hamlet Correctional da cui esce Lucia.'],
  ['Hamlet Correctional Institution', 'storia', 'altro', 5.0, 8.77, 'gioco', 'Il penitenziario da cui esce Lucia in «Coming Home».'],
  ['Boone Speedway', 'attivita', 'altro', 4.97, 9.13, 'ufficiale', 'Circuito a Hamlet: ospita corse che contano per uno dei cheat.'],
  ['Bluegrass', 'citta', 'altro', 5.09, 8.27, 'ufficiale', OFF],
  ['Southside', 'citta', 'altro', 5.65, 8.5, 'ufficiale', OFF],
  ['Corsair Key', 'natura', 'altro', 6.2, 9.64, 'ufficiale', 'Isola lungo la statale 1A verso le Keys.'],

  // Keys
  ['Key Lento', 'citta', 'keys', 5.16, 10.92, 'ufficiale', 'Dove l\'arcipelago incontra la terraferma: base di Jason all\'inizio della storia.', 'Kenton ti ingaggia qui per recuperare i tesori dei relitti.'],
  ['Shoeless Keys', 'natura', 'keys', 5.52, 9.93, 'ufficiale', 'Gruppo di isolette delle Keys.'],
  ['Maroon Key', 'natura', 'keys', 4.02, 11.27, 'ufficiale', 'Isola delle Keys.'],
  ['Abismo Key', 'natura', 'keys', 4.02, 11.7, 'ufficiale', 'Isola delle Keys.'],
  ['Permit Keys', 'natura', 'keys', 3.2, 11.05, 'ufficiale', 'Isolette delle Keys.'],
  ['Goose Key', 'natura', 'keys', 2.37, 11.1, 'ufficiale', 'Parte nord dell\'isola della base aerea.'],
  ['Riquezas Keys', 'natura', 'keys', 1.79, 10.87, 'ufficiale', 'Isolette a ovest della base aerea.'],
  ['Southwind', 'citta', 'keys', 2.9, 11.2, 'ufficiale', 'Cittadina accanto alla Mile Zero Air Station.'],
  ['Mile Zero Air Station', 'trasporti', 'keys', 2.34, 11.36, 'ufficiale', 'La base aerea all\'estremità dell\'arcipelago, in Mariana County.', 'Qui puoi rubare un carro armato per «Challenging Tank».'],
  ['Cantiere di Brian Heder', 'storia', 'keys', 5.0, 10.82, 'ufficiale', 'Il cantiere nautico di Brian, trafficante storico delle Keys, che ospita Jason in una delle sue proprietà. Posizione indicativa.', undefined, true],
]

/* Posizioni dei nomi che compaiono anche sulla mappa di gioco (LeonidaPedia): più precise della lettura a mano sul poster. */
const GAME_POS: Record<string, [gx: number, gy: number]> = {
  'Downtown': [6.454, 7.012],
  'Little Cuba': [5.988, 6.945],
  'Ocean Beach': [7.897, 6.715],
  'Port Vice City': [7.245, 7.367],
  'VC International Airport (VCIA)': [5.117, 7.445],
  'Rockridge': [5.964, 6.472],
  'Salton': [5.628, 7.023],
  'Starfish Island': [7.264, 6.732],
  'Waxman Island': [7.147, 6.954],
  'Decor District': [6.673, 5.644],
  'Stockyard': [6.559, 5.841],
  'La Perle': [6.199, 6.055],
  'Bayside': [6.59, 6.133],
  'Rialto Islands': [7.103, 6.167],
  'Casanova Island': [7.317, 6.191],
  'Catalan Island': [6.911, 6.278],
  'Vespucci Island': [7.111, 6.243],
  'Washington Island': [7.678, 5.65],
  'Penmarch Isle': [7.44, 5.766],
  'Oldby Island': [7.771, 5.962],
  'Leaf Links': [7.177, 5.455],
  'Tequesta': [6.199, 7.707],
  'Tequesta Retreat': [6.671, 7.691],
  'Catalan Key': [6.671, 8.289],
  'Gloriana Key': [7.307, 7.997],
  'Dalton Island': [7.924, 7.846],
  'Ambrosia': [4.99, 4.54],
  'Lake Leonida': [5.57, 3.971],
  'Belville': [5.993, 5.112],
  'Manifest Canyon': [3.355, 3.768],
  'Buckskin Swamp': [4.327, 6.263],
  'Leonida State Prison': [3.525, 5.979],
  'Port Gellhorn': [2.642, 4.546],
  'Draper Island': [2.038, 3.936],
  'Gellhorn Raceway': [2.466, 5.82],
  'Capri': [2.42, 6.899],
  'Belpoint': [1.392, 7.091],
  'Bobcat Key': [2.82, 8.37],
  'Mount Kalaga National Park': [4.38, 2.978],
  'Grayson': [3.232, 2.761],
  'Bonanza': [4.269, 1.752],
  'MacAlister Gold Mine': [4.18, 2.12],
  'Hyde Island': [5.168, 1.444],
  'Moreau': [4.548, 2.094],
  'Saint Attaway Islands': [4.735, 1.624],
  'Frampton Islands': [5.721, 1.848],
  'Featherstone Islands': [3.295, 1.926],
  'Millport': [5.947, 2.966],
  'Waning Sands': [6.66, 4.175],
  'Vinewood Beach': [7.155, 4.254],
  'Richard Barebone State Park': [6.643, 3.48],
  'Watson Bay': [3.801, 9.1],
  'Cottonmouth Lake': [4.583, 10.034],
  'Three Toe Lake': [4.321, 7.256],
  'Hamlet': [5.052, 9.054],
  'Boone Speedway': [4.832, 9.159],
  'Bluegrass': [5.119, 8.285],
  'Southside': [5.618, 8.361],
  'Corsair Key': [6.179, 9.562],
  'Key Lento': [5.205, 10.872],
  'Shoeless Keys': [5.329, 10.044],
  'Maroon Key': [4.0, 11.277],
  'Abismo Key': [3.946, 11.598],
  'Permit Keys': [3.119, 10.925],
  'Goose Key': [2.362, 11.206],
  'Riquezas Keys': [1.741, 10.733],
  'Southwind': [2.768, 11.031],
  'Mile Zero Air Station': [2.362, 11.143],
}

export const pois: Poi[] = rows.map(([name, cat, region, gx0, gy0, src, desc, tip, approx], i) => {
  const [gx, gy] = GAME_POS[name] ?? [gx0, gy0]
  return {
    id: `p${String(i + 1).padStart(2, '0')}`,
    name,
    cat,
    region,
    gx,
    gy,
    sq: squareOf(gx, gy) ?? '—',
    approx: !!approx,
    src,
    desc,
    tip,
  }
})
