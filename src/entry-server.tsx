import { renderToString } from 'react-dom/server'
import App from './App'
import { allPaths } from './content'
import { RouterProvider } from './router'
import { matchRoute, metaFor, SITE_URL } from './routes'
import { headTags } from './seo'

export function render(url: string) {
  const path = url.split('?')[0]
  const meta = metaFor(matchRoute(path))
  const html = renderToString(
    <RouterProvider url={url}>
      <App />
    </RouterProvider>,
  )
  return { html, head: headTags(meta), title: meta.title, noindex: !!meta.noindex }
}

export { allPaths, SITE_URL }
