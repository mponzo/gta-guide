export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' e ')
    .replace(/['’`*]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export function uniqueSlugs(names: string[]): string[] {
  const seen = new Map<string, number>()
  return names.map((n) => {
    const base = slugify(n) || 'voce'
    const c = seen.get(base) ?? 0
    seen.set(base, c + 1)
    return c ? `${base}-${c + 1}` : base
  })
}
