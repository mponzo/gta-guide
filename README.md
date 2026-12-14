# Leonida Guide

Guida non ufficiale in italiano a Grand Theft Auto VI: trofei, missioni, mappa interattiva di Leonida e cheat code.

- Vite + React + TypeScript con URL puliti (`/trofei`, `/missioni/storia/coming-home`, `/mappa?p=ID`...) e pagine pre-generate in build (SSR statico con `react-dom/server`): ogni trofeo, missione, cheat, luogo, regione e voce di wiki ha la sua pagina HTML. I vecchi link `#/...` sono reindirizzati.
- Grafica interamente CSS/SVG, font locali via `@fontsource` (nessuna richiesta esterna).
- Il progresso (trofei, missioni, cheat) resta in `localStorage`.

```bash
npm install
npm run dev      # sviluppo
npm run build    # typecheck + build client + build SSR + pre-generazione HTML in dist/
npm run preview  # anteprima su http://127.0.0.1:4173
```

## Dati e fonti

I dati stanno in `src/data/` e portano etichette di affidabilità:

- **Ufficiale**: confermato da Rockstar (sito, mappa ufficiale, trailer).
- **Dal gioco**: rilevato nel gioco uscito il 19 novembre 2026 e riportato da testate/database terzi.
- **Non confermato**: una sola fonte o dato contestato.

Fonti principali: rockstargames.com/VI, GTABase (trofei), Vice Atlas e PC Gamer (missioni), Who Finished (cheat), MyGTA (quadranti della mappa ufficiale). Le descrizioni sono tradotte e riassunte; i nomi restano in inglese come nel gioco. Grand Theft Auto è un marchio di Take-Two Interactive; progetto di fan non affiliato a Rockstar Games.

## Mappa reale: tile, fonti e licenza

La sezione Mappa usa Leaflet (BSD-2) con `leaflet.markercluster` (MIT) su una piramide di tile generata dalla **mappa ufficiale di Leonida** che Rockstar offre come download gratuito (`Leonida_Map_Poster_Printable.zip` su rockstargames.com/VI/downloads, pubblicata il 19 novembre 2026). Le tile sono self-hosted in `public/tiles/` (WebP, 3.822 file, circa 18 MB): zoom 0-5 ricavati dalla mappa originale a 5775x7900 px (lo zoom 5 è la risoluzione nativa, WebP q90) e zoom 6 a 11550x15800 px ottenuto con super-risoluzione FSRCNN x2 (WebP q80). Gli schermi retina usano lo zoom 6 con tile da 128 px; lo zoom massimo della mappa è 7.

- **Licenza:** il poster resta © Rockstar Games / Take-Two Interactive. Non esiste una licenza open esplicita: il riuso si appoggia alla [policy di Take-Two sul materiale protetto](https://support.rockstargames.com/articles/7bNaeoMFTV0iUDGhStTXvz/policy-on-posting-copyrighted-rockstar-games-material) (uso non commerciale, senza spoiler, revocabile in qualsiasi momento). Il sito non ha pubblicità né paywall e riporta attribuzione e disclaimer. Se Take-Two chiede la rimozione, basta cancellare `public/tiles/` o cambiare l'URL in `MapPage.tsx`.
- **Non usate:** i PMTiles di GTAVIMap (Jean Ropke) e le tile di Leonidaverse sono immagini Rockstar ospitate su CDN di terzi, senza licenza di riuso: non sono state né scaricate né collegate. Il codice di GTAVIMap richiede il permesso dell'autore e i suoi dati sono riusabili solo "subject to the rights of the game's owners": sono stati presi solo i pattern UX.
- **Coordinate:** `src/data/map.ts` usa la griglia ufficiale (colonne 1-9, righe A-M). I luoghi "Ufficiale" sono letti a mano dalle etichette del poster; i luoghi "Dal gioco" senza coordinate pubbliche hanno posizione indicativa (`approx`).
- **Rigenerare le tile:** vedi `scripts/make-tiles.py`.

## Pagine, SEO e PWA

- `src/content.ts` costruisce l'indice delle schede (slug, percorsi, ricerca globale); `src/routes.ts` risolve i percorsi e genera titoli, descrizioni, canonical e JSON-LD (BreadcrumbList, Article, WebSite).
- `scripts/prerender.mjs` scrive `dist/<percorso>/index.html` e `dist/<percorso>.html` (425 pagine), `404.html`, `robots.txt` e `pages.txt`. **`sitemap.xml` e i canonical assoluti richiedono l'URL pubblico**: costruisci con `SITE_URL=https://dominio npm run build` (o `VITE_SITE_URL`). Senza, i canonical sono relativi e la sitemap non viene generata.
- `vercel.json` abilita `cleanUrls`; su altri host serve che `/trofei` risolva a `trofei.html` o `trofei/index.html`.
- PWA: `public/manifest.webmanifest`, `public/sw.js` (cache di pagine, asset, tile e dati; `__BUILD_ID__` sostituito in build). La mappa offre «Scarica la mappa per l'uso offline».
- Analytics opzionali senza cookie (spenti di default): imposta `VITE_ANALYTICS_URL` e `VITE_ANALYTICS_ID` (Umami) oppure anche `VITE_ANALYTICS_PROVIDER=plausible`. Rispettano Do Not Track e un opt-out in `/privacy`.
- Progressi: tutto in `localStorage` (`leonida:*`); `/progressi` esporta/importa un JSON o un link compresso, senza server.

## Dati aperti della mappa (CC BY 4.0)

`scripts/build-atlas.py` converte nella griglia del poster ufficiale i marker di **Open GTA 6 Map** (fbritoferreira, CC BY 4.0) e gli edifici di **gtadb.org** (CC BY 4.0) in `public/data/atlas.json` (circa 9.700 punti) e `public/data/gtadb.json` (circa 2.000). Registrazione: trasformazione scala+traslazione ottenuta massimizzando la sovrapposizione tra le coste della fonte e la terraferma del poster (IoU 0,83; coste verificate a vista). Attribuzione e modifiche sono dichiarate in `/fonti` e nel pannello della mappa. Le descrizioni restano in inglese come nella fonte.

## Walkthrough

`src/data/walkthroughs/ch1..5.json`: schede in italiano per le 94 missioni, scritte da riassunti di più fonti pubbliche (indicate per ogni missione) con livello di confidenza. Non copiano testi di terzi.
