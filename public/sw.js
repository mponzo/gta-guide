/* Service worker: uso offline di pagine, mappa e dati. Versione sostituita in build. */
const BUILD = '__BUILD_ID__'
const SHELL = `leonida-shell-${BUILD}`
const STATIC = 'leonida-static-v1'
const TILES = 'leonida-tiles-v2'
const DATA = 'leonida-data-v1'

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(['/', '/favicon.svg', '/manifest.webmanifest'])).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => (k.startsWith('leonida-shell-') && k !== SHELL) || (k.startsWith('leonida-tiles-') && k !== TILES)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

const put = async (name, req, res) => {
  if (res && res.ok) (await caches.open(name)).put(req, res.clone())
  return res
}

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== location.origin) return

  if (url.pathname.startsWith('/tiles/') || url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/') || url.pathname.startsWith('/img/')) {
    const name = url.pathname.startsWith('/tiles/') ? TILES : STATIC
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => put(name, req, res))))
    return
  }

  if (url.pathname.startsWith('/data/')) {
    e.respondWith(
      caches.match(req).then((hit) => {
        const net = fetch(req).then((res) => put(DATA, req, res)).catch(() => hit)
        return hit || net
      }),
    )
    return
  }

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => put(SHELL, req, res))
        .catch(() => caches.match(req).then((hit) => hit || caches.match('/') || Response.error())),
    )
  }
})
