export interface Walkthrough {
  n: number
  titolo: string
  sblocco?: string
  obiettivi?: string[]
  opzionali?: string[]
  scelte?: string[]
  consigli?: string[]
  errori?: string[]
  durata?: string | null
  fonti?: { nome: string; url: string }[]
  confidenza?: 'alta' | 'media' | 'bassa'
}

const files = import.meta.glob('./ch*.json', { eager: true, import: 'default' }) as Record<string, Walkthrough[]>

export const walkthroughs: Record<number, Walkthrough> = {}
for (const list of Object.values(files)) {
  if (Array.isArray(list)) for (const w of list) if (w && typeof w.n === 'number') walkthroughs[w.n] = w
}
