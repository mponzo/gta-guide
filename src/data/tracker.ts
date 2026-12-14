export type TrackerGroup = 'Esplorazione' | 'Crimine' | 'Attività' | 'Collezioni'

export interface TrackerItem {
  id: string
  label: string
  total: number
  group: TrackerGroup
  need?: string
  note: string
}

export const trackerGroups: TrackerGroup[] = ['Esplorazione', 'Crimine', 'Attività', 'Collezioni']

export const tracker: TrackerItem[] = [
  { id: 'tk-med', label: 'Meditazioni', total: 18, group: 'Esplorazione', need: '15 per il 100%', note: 'In coppia un punto vale doppio.' },
  { id: 'tk-wmon', label: 'WAiNK · Monumenti', total: 31, group: 'Esplorazione', need: '100 scansioni WAiNK in totale', note: 'Scansione con il telefono (Su sulla croce, poi R1 / RB).' },
  { id: 'tk-wcur', label: 'WAiNK · Curiosità', total: 35, group: 'Esplorazione', need: '100 scansioni WAiNK in totale', note: 'Contano per «You WAiNKer!».' },
  { id: 'tk-wscu', label: 'WAiNK · Sculture', total: 23, group: 'Esplorazione', need: '100 scansioni WAiNK in totale', note: 'Contano per «You WAiNKer!».' },
  { id: 'tk-veh', label: 'Veicoli scansionati', total: 277, group: 'Esplorazione', need: '200 per il 100%', note: 'Basta scansionarli dal bordo strada.' },
  { id: 'tk-ani', label: 'Animali studiati', total: 255, group: 'Esplorazione', need: '100 per il 100%', note: 'Con il binocolo.' },
  { id: 'tk-bridge', label: 'Voli sotto i ponti', total: 202, group: 'Esplorazione', note: 'Parte delle 397 acrobazie.' },
  { id: 'tk-jump', label: 'Salti acrobatici', total: 130, group: 'Esplorazione', note: 'Parte delle 397 acrobazie.' },
  { id: 'tk-knife', label: 'Voli con coltello', total: 40, group: 'Esplorazione', note: 'Parte delle 397 acrobazie.' },
  { id: 'tk-base', label: 'Base jump', total: 25, group: 'Esplorazione', note: 'Parte delle 397 acrobazie.' },
  { id: 'tk-wreck', label: 'Relitti di Kenton', total: 7, group: 'Esplorazione', note: 'Forzieri viola sott\'acqua; serve il metal detector.' },
  { id: 'tk-vault', label: 'Caveau bancari', total: 8, group: 'Crimine', need: 'Tutti per il 100%', note: 'Fino a 205.000 $ l\'uno, sempre 4 stelle.' },
  { id: 'tk-gang', label: 'Operazioni di gang', total: 39, group: 'Crimine', need: 'Tutte per il 100%', note: '9 gang; un\'operazione per gang basta per «Pest Control».' },
  { id: 'tk-range', label: 'Poligoni di tiro (ori)', total: 42, group: 'Attività', need: 'Tutti per il 100%', note: '12 poligoni, 42 sfide.' },
  { id: 'tk-drone', label: 'Gare con drone Top Fun', total: 42, group: 'Attività', need: 'Tutte per il 100%', note: '14 location; una vittoria per location dà il trofeo.' },
  { id: 'tk-race', label: 'Corse vinte', total: 40, group: 'Attività', need: '20 per il trofeo', note: 'Rivincere la stessa corsa non conta.' },
  { id: 'tk-chal', label: 'Sfide completate', total: 80, group: 'Attività', need: '70 per il 100%', note: 'Progressi > Sfide.' },
  { id: 'tk-deck', label: 'Target Deck di Bret', total: 15, group: 'Attività', need: 'Tutti per il 100%', note: 'Caccia come Jason.' },
  { id: 'tk-card', label: 'Set di carte collezionabili', total: 18, group: 'Collezioni', need: '3 per il trofeo', note: 'Es. Vice City Flamingos: 24 carte.' },
  { id: 'tk-gar', label: 'Garage acquistati', total: 8, group: 'Collezioni', note: 'App Vice City Real Estate; ~160.000 $ in totale.' },
]
