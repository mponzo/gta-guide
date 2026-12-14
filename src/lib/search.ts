import { entities, type Entity } from '../content'
import { norm } from '../components/ui'

const synonyms: Record<string, string[]> = {
  soldi: ['money', '250,000', 'cash', 'dollari'],
  denaro: ['money', 'cash'],
  trucchi: ['cheat'],
  codice: ['cheat', 'sequenza'],
  armatura: ['body armor'],
  munizioni: ['ammo'],
  platino: ['platinum', 'vice got a price'],
  aeroporto: ['airport', 'vcia'],
  rapina: ['robbery', 'heist', 'bank'],
  banca: ['bank'],
  caveau: ['vault'],
}

const index = entities.map((e) => ({ e, title: norm(e.title), hay: norm(`${e.title} ${e.keywords} ${e.hint}`) }))

export function searchEntities(q: string, limit = 12): Entity[] {
  const tokens = norm(q.trim()).split(/\s+/).filter(Boolean)
  if (!tokens.length) return []
  const scored: [number, Entity][] = []
  for (const it of index) {
    let score = 0
    let ok = true
    for (const t of tokens) {
      const alts = [t, ...(synonyms[t] ?? []).map(norm)]
      let best = 0
      for (const a of alts) {
        if (it.title === a) best = Math.max(best, 100)
        else if (it.title.startsWith(a)) best = Math.max(best, 60)
        else if (it.title.includes(a)) best = Math.max(best, 40)
        else if (it.hay.includes(a)) best = Math.max(best, a === t ? 12 : 8)
      }
      if (!best) {
        ok = false
        break
      }
      score += best
    }
    if (ok) scored.push([score + (it.e.type === 'pagina' ? 5 : 0), it.e])
  }
  return scored.sort((a, b) => b[0] - a[0]).slice(0, limit).map((x) => x[1])
}
