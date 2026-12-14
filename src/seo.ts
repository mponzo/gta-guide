import { SITE_NAME, SITE_URL, jsonLd, type Meta } from './routes'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

export function headTags(meta: Meta): string {
  const url = SITE_URL ? `${SITE_URL}${meta.path === '/' ? '/' : meta.path}` : meta.path
  const img = SITE_URL ? `${SITE_URL}/og.png` : '/og.png'
  const tags = [
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    meta.noindex ? '<meta name="robots" content="noindex,follow" />' : '<meta name="robots" content="index,follow,max-image-preview:large" />',
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:locale" content="it_IT" />`,
    `<meta property="og:type" content="${meta.type ?? 'website'}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    SITE_URL ? `<meta property="og:url" content="${esc(url)}" />` : '',
    `<meta property="og:image" content="${esc(img)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    ...jsonLd(meta).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`),
  ]
  return tags.filter(Boolean).join('\n    ')
}

function setMeta(sel: string, attr: string, value: string, create: () => HTMLElement) {
  let el = document.head.querySelector<HTMLElement>(sel)
  if (!el) {
    el = create()
    document.head.appendChild(el)
  }
  el.setAttribute(attr, value)
}

export function applyHead(meta: Meta) {
  if (typeof document === 'undefined') return
  document.title = meta.title
  const url = SITE_URL ? `${SITE_URL}${meta.path}` : meta.path
  const mk = (tag: string, attrs: Record<string, string>) => () => {
    const e = document.createElement(tag)
    Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v))
    return e
  }
  setMeta('meta[name="description"]', 'content', meta.description, mk('meta', { name: 'description' }))
  setMeta('link[rel="canonical"]', 'href', url, mk('link', { rel: 'canonical' }))
  setMeta('meta[name="robots"]', 'content', meta.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large', mk('meta', { name: 'robots' }))
  setMeta('meta[property="og:title"]', 'content', meta.title, mk('meta', { property: 'og:title' }))
  setMeta('meta[property="og:description"]', 'content', meta.description, mk('meta', { property: 'og:description' }))
  setMeta('meta[property="og:type"]', 'content', meta.type ?? 'website', mk('meta', { property: 'og:type' }))
  setMeta('meta[name="twitter:title"]', 'content', meta.title, mk('meta', { name: 'twitter:title' }))
  setMeta('meta[name="twitter:description"]', 'content', meta.description, mk('meta', { name: 'twitter:description' }))
  document.head.querySelectorAll('script[type="application/ld+json"]').forEach((n) => n.remove())
  jsonLd(meta).forEach((j) => {
    const s = document.createElement('script')
    s.type = 'application/ld+json'
    s.textContent = JSON.stringify(j)
    document.head.appendChild(s)
  })
}
