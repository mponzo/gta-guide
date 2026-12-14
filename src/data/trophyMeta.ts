import { rarityPS5 } from './rarity'
import type { Trophy } from './trophies'

export type Phase = 'storia' | 'checklist' | 'pulizia'

export const phaseInfo: Record<Phase, { label: string; hours: string; blurb: string }> = {
  storia: {
    label: 'Fase 1 · Storia e contenuti che compaiono lungo la strada',
    hours: '40-50 ore solo storia; 60-80 con esplorazione',
    blurb:
      'Gioca i cinque capitoli e prendi le missioni opzionali man mano che compaiono, perché molte restano disponibili solo per un po\'. Strada facendo scansiona veicoli con WAiNK, studia animali con il binocolo, medita con entrambi i personaggi e attiva le notifiche di progresso e raccolta nelle impostazioni. Evita il profilo criminale «Irredeemable»: è permanente.',
  },
  checklist: {
    label: 'Fase 2 · Lista del 100%',
    hours: 'circa 100 ore (stima GTABase)',
    blurb:
      'Dopo i titoli di coda apri Progressi > Statistiche > Completamento 100% e lavora su ciò che manca: rapine, caveau, operazioni di gang, scoperte subacquee, poligoni, gare con drone, Target Deck e 70 sfide su 80. Molti trofei minori scattano nel frattempo.',
  },
  pulizia: {
    label: 'Fase 3 · Sconosciuti, personaggi e pulizia',
    hours: 'variabile',
    blurb:
      'Gli Sconosciuti non servono per il 100%, ma «Strangers & Freaks» ne richiede 8 filoni, e diversi trofei vengono dalle missioni dei personaggi (Andy, Kenton, Billy, Randy, Tyrone, Bret). Poi controlla l\'elenco dei trofei rimasti.',
  },
}

const CHECKLIST = new Set([
  'A Long Road',
  'Cunning Stunts',
  'The Shootist',
  'Top Fun',
  'Earn Cash, Not Kudos',
  'Whip It Good',
  'You WAiNKer!',
  'One Last Thing',
  'Positive Mental Attitude',
  'Maximum Withdrawal',
  'A Classic Blitz Play',
  'Pest Control',
  'The Goodtime State',
  "Don't Touch My Deck",
  'Fair Game',
  'Dime on the Dollar',
  'Master of None',
])

export interface TrophyExtras {
  phase: Phase
  missable: 'no' | 'forse'
  missableNote?: string
  rarity?: number
}

export function trophyExtras(t: Trophy): TrophyExtras {
  const phase: Phase = t.category === 'Storia' ? 'storia' : CHECKLIST.has(t.name) ? 'checklist' : 'pulizia'
  const rarity = rarityPS5[t.name]
  if (t.name === 'Positive Mental Attitude')
    return {
      phase,
      rarity,
      missable: 'forse',
      missableNote:
        'Alcune guide lo avevano segnalato come mancabile per la meditazione del Capitolo 1 a casa di Jason. È stato poi chiarito che non serve: i 18 punti restano disponibili dopo la storia.',
    }
  return { phase, rarity, missable: 'no' }
}

export const rarityLabel = (r?: number) => {
  if (r === undefined) return null
  if (r >= 50) return 'comune'
  if (r >= 10) return 'non comune'
  if (r >= 2) return 'raro'
  return 'rarissimo'
}
