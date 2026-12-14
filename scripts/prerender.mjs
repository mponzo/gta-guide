// Pre-genera l'HTML di ogni pagina (home, sezioni, schede) dopo `vite build` e `vite build --ssr`.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const dist = path.join(root, 'dist')
const ssr = await import(pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.js')).href)
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const SITE = (process.env.VITE_SITE_URL || process.env.SITE_URL || '').replace(/\/$/, '')

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

function page(url) {
  const { html, head, title } = ssr.render(url)
  return template
    .replace(/<title>.*?<\/title>/s, `<title>${esc(title)}</title>`)
    .replace('<!--head-->', head)
    .replace('<!--app-->', html)
}

const write = (file, content) => {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, content)
}

const paths = ssr.allPaths()
paths.push('/cerca', '/progressi')
let n = 0
for (const p of paths) {
  const out = page(p)
  if (p === '/') write(path.join(dist, 'index.html'), out)
  else {
    write(path.join(dist, p.slice(1), 'index.html'), out)
    write(path.join(dist, `${p.slice(1)}.html`), out)
  }
  n++
}
write(path.join(dist, '404.html'), page('/pagina-inesistente'))

const indexable = paths.filter((p) => !['/cerca', '/progressi'].includes(p))
if (SITE) {
  const urls = indexable.map((p) => `  <url><loc>${SITE}${p === '/' ? '/' : p}</loc><lastmod>2026-12-14</lastmod></url>`).join('\n')
  write(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
}
write(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /cerca\nDisallow: /progressi\n${SITE ? `\nSitemap: ${SITE}/sitemap.xml\n` : ''}`)
write(path.join(dist, 'pages.txt'), indexable.join('\n') + '\n')

const build = Date.now().toString(36)
const sw = path.join(dist, 'sw.js')
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace('__BUILD_ID__', build))

console.log(`prerender: ${n} pagine${SITE ? ', sitemap.xml' : ' (nessun SITE_URL: sitemap.xml non generata)'}`)
