export type Dir = 'U' | 'D' | 'L' | 'R'

export type CheatCategory = 'Giocatore' | 'Combattimento' | 'Veicoli' | 'Ambiente' | 'Filtri'

export type CheatStatus = 'confermato' | 'segnalato' | 'ignoto'

export interface Cheat {
  id: string
  name: string
  category: CheatCategory
  effect: string
  seq: Dir[] | null
  status: CheatStatus
  unlock: string
  platforms: ('PS5' | 'Xbox Series X|S')[]
  note?: string
}

const seq = (s: string): Dir[] => s.split('') as Dir[]
const ALL: Cheat['platforms'] = ['PS5', 'Xbox Series X|S']

type C = [name: string, category: CheatCategory, effect: string, code: string | null, unlock: string, extra?: Partial<Cheat>]

const rows: C[] = [
  ['$250,000', 'Giocatore', 'Aggiunge 250.000 $', 'URDLULDR', 'Finire la storia (una fonte lo lega alla vendita di merce ricettata)'],
  ['Drunk', 'Giocatore', 'Ubriaca te e il tuo partner', 'ULRUULRULR', 'Spendere 2.500 $ in alcolici', { status: 'segnalato', note: 'Sequenza riportata da una sola fonte primaria: provala su un salvataggio separato.' }],
  ['Raise Heat Level', 'Giocatore', 'Aumenta il livello di calore', 'LDRDUDU', 'Perdere 25 volte un livello di ricercato a 3 stelle'],
  ['Raise Wanted Level', 'Giocatore', 'Aumenta il livello di ricercato', 'LDRDURU', 'Perdere 50 volte un livello di ricercato a 3 stelle', { note: 'Una fonte riporta una sequenza leggermente diversa.' }],
  ['Unlimited Focus', 'Giocatore', 'Il Focus non finisce mai', 'DUUDUDUDUR', 'Finire la storia', { note: 'Una fonte riporta una sequenza leggermente diversa.' }],
  ['No Fall Damage', 'Giocatore', 'Le cadute non fanno danni', null, 'Sopravvivere 20 volte a una caduta da 40 piedi'],
  ['Parachute', 'Giocatore', 'Aggiunge un paracadute', null, '50 lanci o base jump da almeno 300 piedi'],
  ['Body Armor', 'Giocatore', 'Aggiunge un giubbotto antiproiettile', 'DULUUUUUDD', '100 allenamenti'],
  ['Repair Vehicle', 'Giocatore', 'Ripara completamente il veicolo', null, 'Vincere 10 corse a Gellhorn Raceway, Thrillbilly Mud Club e Boone Speedway'],
  ['Unlimited Nitrous', 'Giocatore', 'Nitro e carburante infiniti', null, '50 salti acrobatici'],

  ['Max Ammo', 'Combattimento', 'Riempie le munizioni di tutte le armi', 'DURDLLUUDL', '25 medaglie di bronzo o meglio ai poligoni'],
  ['Infinite Ammo', 'Combattimento', 'Munizioni infinite', 'DURDLLUDDD', '25 medaglie d\'argento o meglio ai poligoni'],
  ['No Reload', 'Combattimento', 'Munizioni infinite, nessuna ricarica', 'DURDLLUDDU', '25 medaglie d\'oro ai poligoni'],
  ['All Explosive Weapons', 'Combattimento', 'Tutte le armi esplosive, cariche', null, 'Lanciare 100 granate'],
  ['Incendiary Ammo', 'Combattimento', 'I proiettili danno fuoco ai bersagli', null, 'Dare fuoco a 100 nemici'],
  ['Exploding Bottles', 'Combattimento', 'Le bottiglie esplodono se colpite', null, 'Lanciare 100 molotov'],
  ['Explosive Shotgun', 'Combattimento', 'Fucile a pompa con cartucce esplosive', null, 'Colpire 100 nemici con danno esplosivo'],
  ['Hauners H-AT', 'Combattimento', 'Aggiunge l\'Hauners H-AT alle armi', null, 'Distruggere 100 veicoli'],
  ['Attack Force', 'Combattimento', 'Colpi e pugni scagliano via i bersagli', 'DULLRDDUD', 'Finire la storia'],
  ['Exploding Balls', 'Combattimento', 'Le palle sportive esplodono all\'impatto', 'DULLRDDUR', 'Colpire 20 nemici con danno esplosivo'],
  ['Vehicle Force', 'Combattimento', 'I veicoli scagliano via le persone all\'impatto', 'DULLRDLUD', 'Uccidere 25 nemici con un veicolo'],

  ['Interstate Ambulance', 'Veicoli', 'Genera il veicolo', null, 'Scoprirlo'],
  ['Airboat 09', 'Veicoli', 'Genera il veicolo', null, '5 sfide di sopravvivenza'],
  ['Bravado Banshee', 'Veicoli', 'Genera il veicolo', null, 'Tutte le sfide di combattimento'],
  ['Tuff BMX', 'Veicoli', 'Genera il veicolo', null, '5 sfide di fitness'],
  ['Maibatsu Boomazoom', 'Veicoli', 'Genera il veicolo', 'LURDLLUL', '5 sfide di shopping'],
  ['Nagasaki Carbon RS', 'Veicoli', 'Genera il veicolo', null, 'Tutte le sfide di esplorazione'],
  ["'65 Vapid Dominator", 'Veicoli', 'Genera il veicolo', null, 'Tutte le sfide di fitness'],
  ['Progen Emerus', 'Veicoli', 'Genera il veicolo', null, 'Tutte le sfide sui veicoli'],
  ['Inflatable Flamingo', 'Veicoli', 'Genera il veicolo', null, 'Distruggere 50 fenicotteri di cocaina'],
  ['MTL Pumper (camion dei pompieri)', 'Veicoli', 'Genera il veicolo', 'LURDLRRU', 'Scoprirlo'],
  ['Vapid Stanier G2 Taxi', 'Veicoli', 'Genera il veicolo', null, '5 sfide sportive'],
  ['Hauners P-996 Lazer', 'Veicoli', 'Genera il veicolo', null, 'Tutte le sfide'],
  ['HVY Bulldozer', 'Veicoli', 'Genera il veicolo', 'LURDLRRD', 'Scoprirlo'],
  ['Lapwing Mallard', 'Veicoli', 'Genera il veicolo', null, '5 sfide sui veicoli'],
  ['Brimstone Golfer', 'Veicoli', 'Genera il veicolo', null, 'Tutte le sfide sportive'],
  ['Hauners Rhino Tank', 'Veicoli', 'Genera il veicolo', null, 'Tutte le sfide di sopravvivenza'],
  ['Maibatsu Sanchez', 'Veicoli', 'Genera il veicolo', null, '5 sfide criminali'],
  ['Nagasaki Sea Sparrow', 'Veicoli', 'Genera il veicolo', null, '5 sfide di esplorazione'],
  ['Speeder 700 GT', 'Veicoli', 'Genera il veicolo', null, '5 sfide di combattimento'],
  ['Truffade Thrax', 'Veicoli', 'Genera il veicolo', null, 'Tutte le sfide di shopping'],
  ['Western Zombie Bobber', 'Veicoli', 'Genera il veicolo', null, 'Tutte le sfide criminali'],

  ['Move Time Forward', 'Ambiente', 'Fa avanzare l\'orologio', null, 'Trovare 10 orologi collezionabili'],
  ['Pause Time of Day', 'Ambiente', 'Blocca l\'orologio', null, 'Trovare 20 orologi collezionabili'],
  ['Cycle Weather', 'Ambiente', 'Cambia il meteo', 'DRUDRUR', 'Non confermato: le fonti dicono o finire la storia o svelare tutta la mappa', { note: 'Una fonte riporta una sequenza leggermente diversa; non esiste un cheat per l\'uragano.' }],

  ['Golden Hour', 'Filtri', 'Tinta dorata con bande nere larghe', null, 'Tenere la mano del partner per 4 ore'],
  ['Powdered Sugar', 'Filtri', 'Mondo bianco con scintille', null, 'Scansionare con WAiNK tutti i detriti spaziali'],
  ['Pinhole', 'Filtri', 'Effetto fotocamera stenopeica', null, 'Completare 25 operazioni di gang con il partner'],
  ['Neon Jungle', 'Filtri', 'Contorni al neon ovunque', null, 'Scoprire tutti i 16 veicoli Girlypop'],
  ['Yesteryear', 'Filtri', 'Vecchia TV in bianco e nero', null, 'Scoprire la Ridgeway'],
  ['Cataclysm', 'Filtri', 'Fumo denso sul mondo', 'DDURRULLRR', 'Scoprire Martha\'s Vamos'],
  ['Videotape', 'Filtri', 'Effetto videocassetta', null, '50 attività con il partner'],
  ['Dark Mirror', 'Filtri', 'Mondo nero e capovolto', null, 'Guadagnare 500.000 $ vendendo veicoli'],
  ['Migraine', 'Filtri', 'Schermo sfocato e distorto', null, 'Sopravvivere 6 minuti con 6 stelle'],
  ['Dollhouse', 'Filtri', 'Colori vivaci, inquadratura stretta', 'DDURRULLDR', 'Passare 8 ore con il partner'],
  ['Bubblegum', 'Filtri', 'Mondo viola e giallo con scintille', null, 'Trovare tutte le 24 carte Vice City Flamingos'],
  ['Fast Forward', 'Filtri', 'Sfocatura di movimento e nuvole veloci', null, '50 meditazioni'],
  ['Fisheye', 'Filtri', 'Obiettivo fisheye', null, 'Pescare 100 pesci'],
  ['Faded Glory', 'Filtri', 'Vecchia TV a colori', 'DDURRULLLR', 'Rapinare 50 negozi con il partner'],
  ['Pixel Art', 'Filtri', 'Schermo pixelato', null, 'Guadagnare 250.000 $ vendendo oggetti da collezione'],
  ['Hellscape', 'Filtri', 'Mondo rosso e arancio con aria rovente', null, 'Rubare 100 veicoli della polizia'],
]

export const cheats: Cheat[] = rows.map(([name, category, effect, code, unlock, extra], i) => ({
  id: `c${String(i + 1).padStart(2, '0')}`,
  name,
  category,
  effect,
  seq: code ? seq(code) : null,
  status: code ? 'confermato' : 'ignoto',
  unlock,
  platforms: ALL,
  ...extra,
}))

export const dirGlyph: Record<Dir, string> = { U: '↑', D: '↓', L: '←', R: '→' }
export const dirWord: Record<Dir, string> = { U: 'Su', D: 'Giù', L: 'Sinistra', R: 'Destra' }

export const seqToText = (s: Dir[]) => s.map((d) => dirGlyph[d]).join(' ')
