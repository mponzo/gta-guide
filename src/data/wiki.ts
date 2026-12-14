import { cheats } from './cheats'
import { slugify, uniqueSlugs } from '../lib/slug'

export type WikiCat = 'personaggi' | 'gang' | 'veicoli' | 'glossario'

export const wikiCats: Record<WikiCat, { label: string; blurb: string }> = {
  personaggi: { label: 'Personaggi', blurb: 'Protagonisti e volti ricorrenti della storia e delle missioni secondarie.' },
  gang: { label: 'Gang', blurb: 'Le nove gang delle operazioni illegali (39 colpi) e le fazioni citate nelle missioni.' },
  veicoli: { label: 'Veicoli', blurb: 'Veicoli dei cheat e auto citate dalla storia e dalle missioni.' },
  glossario: { label: 'Glossario', blurb: 'Sistemi, app e oggetti di gioco che ricorrono nei trofei e nelle missioni.' },
}

export interface WikiEntry {
  slug: string
  cat: WikiCat
  name: string
  summary: string
  facts?: string[]
  src: 'ufficiale' | 'gioco' | 'segnalato'
  sources: string[]
  links?: { label: string; to: string }[]
  image?: WikiImage
}

export interface WikiImage {
  file: string
  alt: string
  focus?: string
  page: string
}

const RS_PAGE = 'https://www.rockstargames.com/VI/only-in-leonida'

export const wikiImageCredit = {
  owner: 'Rockstar Games',
  note: 'Immagine promozionale tratta dalla scheda personaggio sul sito ufficiale di GTA VI, ridimensionata e compressa. © Rockstar Games / Take-Two Interactive; usata senza scopo di lucro per illustrare la scheda. Se i titolari ne chiedono la rimozione, la togliamo.',
}

const imageDefs: Record<string, { file: string; alt: string; page: string; focus?: string }> = {
  'Jason Duval': { file: 'jason-duval', alt: 'Jason Duval al volante, con canottiera e cappellino, tra le palme', page: 'jason', focus: '45% 40%' },
  'Lucia Caminos': { file: 'lucia-caminos', alt: 'Lucia Caminos a bordo piscina con un cocktail', page: 'lucia', focus: '50% 45%' },
  'Boobie Ike': { file: 'boobie-ike', alt: 'Boobie Ike in primo piano con catene d\'oro e un drink', page: 'boobie', focus: '75% 40%' },
  'Dre\'Quan Priest': { file: 'dre-quan-priest', alt: 'Dre\'Quan Priest in una discoteca, braccia incrociate', page: 'drequan', focus: '65% 45%' },
  'Real Dimez': { file: 'real-dimez', alt: 'Bae-Luxe e Roxy, le Real Dimez, in studio di registrazione', page: 'dimez', focus: '30% 45%' },
  'Raul Bautista': { file: 'raul-bautista', alt: 'Raul Bautista al telefono con occhiali da vista', page: 'raul', focus: '60% 40%' },
  'Brian Heder': { file: 'brian-heder', alt: 'Brian Heder appoggiato al finestrino di un\'auto con occhiali da sole verdi', page: 'brian', focus: '40% 35%' },
  'Cal': { file: 'cal', alt: 'Cal Hampton con camicia hawaiana e mazza da minigolf', page: 'cal', focus: '65% 35%' },
}

export const noImageNote =
  'Nessuna immagine ufficiale pubblicata da Rockstar per questo personaggio: segnaposto al suo posto. La aggiungeremo se uscirà materiale utilizzabile.'

type Raw = Omit<WikiEntry, 'slug'>

const personaggi: Raw[] = [
  {
    cat: 'personaggi',
    name: 'Jason Duval',
    summary:
      'Uno dei due protagonisti. Cresciuto tra truffatori e criminali, ha provato a scrollarsi di dosso un\'adolescenza difficile nell\'esercito, poi si è ritrovato nelle Keys a lavorare per spacciatori locali. Vuole una vita facile, ma le cose peggiorano.',
    facts: ['Gioca la prima parte del gioco da solo.', 'Vive in una proprietà di Brian Heder in cambio di aiuto nelle riscossioni.'],
    src: 'ufficiale',
    sources: ['rockstar-vi', 'vice-atlas-missions'],
    links: [{ label: 'Gone Fishing (prima missione di Jason)', to: '/missioni/storia/gone-fishing' }],
  },
  {
    cat: 'personaggi',
    name: 'Lucia Caminos',
    summary:
      'L\'altra protagonista. Il gioco si apre con lei in carcere, durante un colloquio con la sua consulente; esce nella missione «Coming Home», quando Jason la va a prendere.',
    facts: ['Dopo l\'uscita le missioni si giocano in coppia e si può passare da un personaggio all\'altro.'],
    src: 'ufficiale',
    sources: ['rockstar-vi', 'vice-atlas-missions'],
    links: [
      { label: 'Prologue', to: '/missioni/storia/prologue' },
      { label: 'Coming Home', to: '/missioni/storia/coming-home' },
    ],
  },
  {
    cat: 'personaggi',
    name: 'Boobie Ike',
    summary:
      'Leggenda locale di Vice City, e se ne comporta da tale. Ha trasformato gli anni di strada in un impero fra immobili, uno strip club e uno studio di registrazione; sorride finché non si parla di affari.',
    src: 'ufficiale',
    sources: ['rockstar-vi'],
    links: [{ label: 'Boobie Time', to: '/missioni/storia/boobie-time' }],
  },
  {
    cat: 'personaggi',
    name: 'Dre\'Quan Priest',
    summary:
      'Più un imbroglione che un gangster: spacciava per tirare avanti ma il suo obiettivo è sempre stato la musica. Dirige la Only Raw Records e ha appena firmato le Real Dimez.',
    src: 'ufficiale',
    sources: ['rockstar-vi'],
    links: [{ label: 'Welcome to Vice City', to: '/missioni/storia/welcome-to-vice-city' }],
  },
  {
    cat: 'personaggi',
    name: 'Real Dimez',
    summary:
      'Bae-Luxe e Roxy, amiche dal liceo: hanno trasformato le estorsioni ai pusher locali in rap virale e presenza social. Dopo un primo successo con il rapper DWNPLY ora sono sotto contratto con la Only Raw Records.',
    src: 'ufficiale',
    sources: ['rockstar-vi'],
    links: [{ label: 'Headliners', to: '/missioni/storia/headliners' }],
  },
  {
    cat: 'personaggi',
    name: 'Raul Bautista',
    summary: 'Rapinatore di banche esperto e carismatico, sempre in cerca di talenti pronti a rischiare per i colpi più grossi.',
    src: 'ufficiale',
    sources: ['rockstar-vi'],
    links: [{ label: 'First Impressions', to: '/missioni/storia/first-impressions' }],
  },
  {
    cat: 'personaggi',
    name: 'Brian Heder',
    summary:
      'Trafficante classico dell\'età d\'oro del contrabbando nelle Keys. Muove merce dal suo cantiere nautico con la terza moglie, Lori. Ospita Jason in una sua proprietà in cambio di aiuto nelle riscossioni e della sangria di Lori.',
    src: 'ufficiale',
    sources: ['rockstar-vi'],
    links: [{ label: 'Lab Fees', to: '/missioni/storia/lab-fees' }],
  },
  {
    cat: 'personaggi',
    name: 'Cal',
    summary: 'Compare nei primi lavori di Jason nel Capitolo 1. Dopo «Feng Shui» ti scrive e segna i punti di pesca: batterlo in una sfida vale un trofeo.',
    src: 'gioco',
    sources: ['gtabase-trophies', 'vice-atlas-missions'],
    links: [{ label: 'Trofeo «Baited My Tackle»', to: '/trofei/baited-my-tackle' }],
  },
  {
    cat: 'personaggi',
    name: 'Donnie',
    summary: 'Pilota che lavora con Jason ai trasporti di contrabbando del Capitolo 1.',
    src: 'gioco',
    sources: ['vice-atlas-missions'],
    links: [{ label: 'Gone Fishing', to: '/missioni/storia/gone-fishing' }],
  },
  {
    cat: 'personaggi',
    name: 'Randy',
    summary: 'Ha una lista dei desideri di 16 auto sportive: portale al suo garage a ovest di Vice City. Più sono in buone condizioni, più pagano.',
    src: 'gioco',
    sources: ['gtabase-trophies'],
    links: [{ label: 'Trofeo «Supply & Demand»', to: '/trofei/supply-e-demand' }],
  },
  {
    cat: 'personaggi',
    name: 'Tyrone',
    summary: 'Dà a Jason l\'incarico di distruggere i laboratori sintetici di Vice City, segnati in viola sulla mappa. Il lavoro finale è «Shut Down the Labs».',
    src: 'gioco',
    sources: ['gtabase-trophies'],
    links: [{ label: 'Trofeo «Spin On This!»', to: '/trofei/spin-on-this' }],
  },
  {
    cat: 'personaggi',
    name: 'Yasmani',
    summary: 'Ricettatore di Vice City che paga meglio le banconote segnate e vende soffiate sui furgoni blindati. I suoi lavori nelle gioiellerie danno la Snap Gun.',
    src: 'gioco',
    sources: ['gtabase-trophies'],
    links: [{ label: 'Trofeo «Sneakthief»', to: '/trofei/sneakthief' }],
  },
  {
    cat: 'personaggi',
    name: 'Moses',
    summary: 'Gestisce il garage di Port Gellhorn dove si riverniciano e si registrano i veicoli rubati con l\'app Scooter Bros.',
    src: 'gioco',
    sources: ['gtabase-trophies'],
    links: [{ label: 'Moses (missione)', to: '/missioni/storia/moses' }],
  },
  {
    cat: 'personaggi',
    name: 'Billy',
    summary: 'Pilota di dirt bike al Thrillbilly Mud Club, in Kelly County. I suoi cinque lavori partono dopo «Coffee Break».',
    src: 'gioco',
    sources: ['gtabase-trophies', 'vice-atlas-missions'],
    links: [{ label: 'Trofeo «The Lone Rider»', to: '/trofei/the-lone-rider' }],
  },
  {
    cat: 'personaggi',
    name: 'Bret',
    summary: 'Cacciatore: ti manda a caccia degli animali dei suoi Target Deck (icone viola) da portargli come Jason. I mazzi sono 15.',
    src: 'gioco',
    sources: ['gtabase-trophies'],
    links: [{ label: 'Trofeo «Fair Game»', to: '/trofei/fair-game' }],
  },
  {
    cat: 'personaggi',
    name: 'Andy',
    summary: 'Le sue cinque missioni si giocano solo con Lucia e partono a Belville nel Capitolo 3. L\'ultima, «Puff Puff Pass», dà un trofeo.',
    src: 'gioco',
    sources: ['gtabase-trophies'],
    links: [{ label: 'Trofeo «Road to Rehabilitation»', to: '/trofei/road-to-rehabilitation' }],
  },
  {
    cat: 'personaggi',
    name: 'Kenton',
    summary: 'Ti ingaggia a Key Lento per recuperare il tesoro di 7 relitti con il metal detector. Sparisce dopo il Capitolo 1 e ti riscrive più avanti.',
    src: 'gioco',
    sources: ['gtabase-trophies'],
    links: [{ label: 'Trofeo «This Was No Boat Accident»', to: '/trofei/this-was-no-boat-accident' }],
  },
]

const gangNames: [string, string][] = [
  ['Criminals', ''],
  ['Final Chapter', ''],
  ['Kingfishers', 'Jason e Brian li incontrano nella missione «Swamped» del Capitolo 1.'],
  ['Kolt & Associates', 'Controllano il Kingpin Bowling di Port Gellhorn, una delle operazioni illegali (trofeo «Let\'s Go Bowling»).'],
  ['La Polilla Negra', ''],
  ['M7', 'Lucia ci ha a che fare nella missione «South Leonida Real Estate».'],
  ['PTT Youngin$', ''],
  ['San4San', ''],
  ['The Guardia Brothers', ''],
]

const gang: Raw[] = gangNames.map(([name, extra]) => ({
  cat: 'gang' as const,
  name,
  summary: `${extra ? extra + ' ' : ''}È una delle 9 gang che hanno operazioni illegali da rapinare (39 in totale): per «Pest Control» ne serve una per gang. Dettagli sulla fazione non ancora verificati.`.trim(),
  src: 'segnalato' as const,
  sources: ['open-gta6-map', 'gtabase-trophies'],
  links: [{ label: 'Trofeo «Pest Control»', to: '/trofei/pest-control' }],
}))

const veicoliCheat: Raw[] = cheats
  .filter((c) => c.category === 'Veicoli')
  .map((c) => ({
    cat: 'veicoli' as const,
    name: c.name.replace(/\s*\(.*\)$/, ''),
    summary: `Veicolo evocabile con un cheat. Sblocco: ${c.unlock.toLowerCase()}.`,
    facts: [c.seq ? 'Sequenza nota.' : 'Sequenza non ancora nota.'],
    src: 'gioco' as const,
    sources: ['whofinished-cheats'],
    links: [{ label: 'Scheda cheat', to: `/cheat/${slugify(c.name)}` }],
  }))

const veicoliStory: Raw[] = [
  {
    cat: 'veicoli',
    name: "Ganado del '70",
    summary: 'L\'auto di Jason nei primi capitoli: la fai riparare nella missione «Just A Scratch».',
    src: 'gioco',
    sources: ['vice-atlas-missions'],
    links: [{ label: 'Just A Scratch', to: '/missioni/storia/just-a-scratch' }],
  },
  {
    cat: 'veicoli',
    name: 'Zorrusso',
    summary: 'Auto di lusso da rubare per Randy nella missione «Clonin\' Keys, Makin\' Gs» (alcune guide la chiamano «Steal the Zorrusso for Randy»). La missione ti dà il Key Cloner.',
    src: 'gioco',
    sources: ['vice-atlas-missions'],
    links: [{ label: "Clonin' Keys, Makin' Gs", to: '/missioni/storia/clonin-keys-makin-gs' }],
  },
]

const glossario: Raw[] = [
  { cat: 'glossario', name: 'WAiNK', summary: 'App del telefono che scansiona luoghi e veicoli (Su sulla croce, poi R1 / RB). Serve per «You WAiNKer!» (100 scansioni), «Whip It Good» (100 veicoli) e la lista di Randy.', src: 'gioco', sources: ['gtabase-trophies'], links: [{ label: 'You WAiNKer!', to: '/trofei/you-wainker' }] },
  { cat: 'glossario', name: 'Focus di combattimento', summary: 'Abilità che rallenta l\'azione (premi entrambe le levette mentre miri). Dura pochi secondi; si riempie mangiando, bevendo o lavandosi a casa e dura di più con l\'Adrenalina. I poligoni ne alzano il livello.', src: 'gioco', sources: ['gtabase-trophies'], links: [{ label: 'Gunslinger', to: '/trofei/gunslinger' }] },
  { cat: 'glossario', name: 'Profilo Criminale', summary: 'Contatore delle azioni che definiscono il tuo stile. 500 azioni sbloccano un trofeo; il profilo «Irredeemable» è permanente e va evitato.', src: 'gioco', sources: ['gtabase-trophies'], links: [{ label: 'Actions Speak Louder', to: '/trofei/actions-speak-louder' }] },
  { cat: 'glossario', name: 'Livello di ricercato e zona rossa', summary: 'Perdere la polizia conta solo quando sei fuori dalla zona rossa. I caveau bancari danno sempre 4 stelle; un tunnel ferroviario a nord di Ambrosia aiuta a seminare auto ed elicotteri.', src: 'gioco', sources: ['gtabase-trophies'], links: [{ label: 'Hot Together', to: '/trofei/hot-together' }] },
  { cat: 'glossario', name: "Pay 'n' Spray", summary: 'Officine per cambiare colore e targa: dal Capitolo 3 qualsiasi Pay \'n\' Spray registra anche i veicoli con localizzatore per Scooter Bros; rapine riuscite possono finire qui per perdere la polizia.', src: 'gioco', sources: ['gtabase-trophies'] },
  { cat: 'glossario', name: 'BuckMe e Family Savings', summary: 'App bancaria aperta in «Buck Me». Il conto Family Savings conserva i soldi oltre il punto di non ritorno del Capitolo 1; il contante fuori dal conto va perso.', src: 'gioco', sources: ['vice-atlas-missions'], links: [{ label: 'Buck Me', to: '/missioni/storia/buck-me' }] },
  { cat: 'glossario', name: 'Key Cloner', summary: 'Gadget ottenuto in «Clonin\' Keys, Makin\' Gs». Serve per aprire alcune auto, ad esempio la Banshee blu dell\'autosalone di «Capital Offense».', src: 'gioco', sources: ['gtabase-trophies'], links: [{ label: 'Capital Offense', to: '/trofei/capital-offense' }] },
  { cat: 'glossario', name: 'Snap Gun', summary: 'Strumento dei lavori di Yasmani nelle gioiellerie: apre la porta sul retro senza far scattare l\'allarme.', src: 'gioco', sources: ['gtabase-trophies'], links: [{ label: 'Sneakthief', to: '/trofei/sneakthief' }] },
  { cat: 'glossario', name: 'Dye Pack Jammer', summary: 'Ottenuto in «Credit Check»: permette di rapinare banche e Payday Loans e poi riciclare le banconote segnate presso i ricettatori.', src: 'gioco', sources: ['gtabase-trophies'], links: [{ label: 'Dime on the Dollar', to: '/trofei/dime-on-the-dollar' }] },
  { cat: 'glossario', name: 'Scooter Bros', summary: 'App ottenuta nella missione «Moses»: registri i veicoli rubati dopo averli riverniciati nel garage di Moses a Port Gellhorn.', src: 'gioco', sources: ['gtabase-trophies'], links: [{ label: 'On the Spot', to: '/trofei/on-the-spot' }] },
  { cat: 'glossario', name: 'Vice City Real Estate', summary: 'App per comprare proprietà, disponibile dopo «Daily Driver». Vende 8 garage per circa 160.000 $ in totale (i 4 garage regalati dalla storia non contano).', src: 'gioco', sources: ['gtabase-trophies'], links: [{ label: 'Little Boxes', to: '/trofei/little-boxes' }] },
  { cat: 'glossario', name: 'Target Deck', summary: 'Mazzi di animali da cacciare per Bret, segnati con icone viola. Sono 15 e servono tutti per il 100%.', src: 'gioco', sources: ['gtabase-trophies'], links: [{ label: 'Fair Game', to: '/trofei/fair-game' }] },
  { cat: 'glossario', name: 'Top Fun', summary: 'Gare di droni in 14 location (42 gare in totale). Una vittoria per location basta per il trofeo, ma il 100% le vuole tutte.', src: 'gioco', sources: ['gtabase-trophies'], links: [{ label: 'Top Fun', to: '/trofei/top-fun' }] },
]

const raw: Raw[] = [...personaggi, ...gang, ...veicoliStory, ...veicoliCheat, ...glossario]
const slugs = uniqueSlugs(raw.map((r) => r.name))
export const wiki: WikiEntry[] = raw.map((r, i) => {
  const d = imageDefs[r.name]
  const image: WikiImage | undefined = d
    ? { file: d.file, alt: d.alt, focus: d.focus, page: d.page }
    : undefined
  return { ...r, slug: slugs[i], image }
})

export const wikiImagePage = (img: WikiImage) => `${RS_PAGE}/${img.page}`
