const PREFIX = 'leonida:'
const SKIP = ['leonida:analytics:off']

export interface Backup {
  app: 'leonida-guide'
  version: 1
  exportedAt: string
  data: Record<string, string>
}

export function collect(): Record<string, string> {
  const out: Record<string, string> = {}
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k && k.startsWith(PREFIX) && !SKIP.includes(k)) out[k] = localStorage.getItem(k) ?? ''
    }
  } catch {
    /* storage non disponibile */
  }
  return out
}

export const makeBackup = (): Backup => ({ app: 'leonida-guide', version: 1, exportedAt: new Date().toISOString(), data: collect() })

export function parseBackup(text: string): Backup {
  const b = JSON.parse(text) as Partial<Backup>
  if (b.app !== 'leonida-guide' || b.version !== 1 || typeof b.data !== 'object' || b.data === null) throw new Error('File non valido')
  for (const [k, v] of Object.entries(b.data)) if (!k.startsWith(PREFIX) || typeof v !== 'string') throw new Error('File non valido')
  return b as Backup
}

export function applyBackup(b: Backup, mode: 'sostituisci' | 'unisci') {
  for (const [k, v] of Object.entries(b.data)) {
    if (mode === 'unisci') {
      try {
        const cur = localStorage.getItem(k)
        const a = cur ? JSON.parse(cur) : null
        const n = JSON.parse(v)
        if (Array.isArray(a) && Array.isArray(n)) {
          localStorage.setItem(k, JSON.stringify([...new Set([...a, ...n])]))
          continue
        }
        if (a && n && typeof a === 'object' && typeof n === 'object' && !Array.isArray(a) && !Array.isArray(n)) {
          const merged: Record<string, unknown> = { ...a }
          for (const [kk, vv] of Object.entries(n as Record<string, unknown>)) merged[kk] = typeof vv === 'number' && typeof merged[kk] === 'number' ? Math.max(vv, merged[kk] as number) : vv
          localStorage.setItem(k, JSON.stringify(merged))
          continue
        }
      } catch {
        /* ripiega sulla sostituzione */
      }
    }
    localStorage.setItem(k, v)
  }
}

const b64u = (bytes: Uint8Array) => {
  let s = ''
  bytes.forEach((b) => (s += String.fromCharCode(b)))
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
const unb64u = (s: string) => {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream) {
  const writer = stream.writable.getWriter()
  void writer.write(bytes as unknown as BufferSource)
  void writer.close()
  return new Uint8Array(await new Response(stream.readable).arrayBuffer())
}

export async function encodeShare(data: Record<string, string>): Promise<string> {
  const raw = new TextEncoder().encode(JSON.stringify(data))
  if (typeof CompressionStream !== 'undefined') return `z.${b64u(await pipe(raw, new CompressionStream('gzip')))}`
  return `r.${b64u(raw)}`
}

export async function decodeShare(code: string): Promise<Record<string, string>> {
  const [kind, body] = [code.slice(0, 1), code.slice(2)]
  const bytes = unb64u(body)
  const raw = kind === 'z' ? await pipe(bytes, new DecompressionStream('gzip')) : bytes
  const data = JSON.parse(new TextDecoder().decode(raw)) as Record<string, string>
  for (const [k, v] of Object.entries(data)) if (!k.startsWith(PREFIX) || typeof v !== 'string') throw new Error('Link non valido')
  return data
}

export const summarize = (data: Record<string, string>) => {
  const count = (k: string) => {
    try {
      const v = JSON.parse(data[k] ?? 'null')
      return Array.isArray(v) ? v.length : 0
    } catch {
      return 0
    }
  }
  return {
    trofei: count('leonida:trophies'),
    missioni: count('leonida:missions') + count('leonida:side'),
    luoghi: count('leonida:map:found:v2') + count('leonida:map:found:v3'),
    cheat: count('leonida:cheats') + count('leonida:cheats:fav'),
  }
}
