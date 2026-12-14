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

La sezione Mappa usa Leaflet (BSD-2) con `leaflet.markercluster` (MIT) su due piramidi di tile self-hosted generate da immagini di **LeonidaPedia** (mappa di gioco e vista aerea, 14336x16384 px, 1,5 m/px, ricavate dai file di GTA VI build 1.0.2.1): `public/tiles/mappa/` (tile da 512 px, WebP q92 e lossless alla risoluzione nativa) e `public/tiles/aerea/` (WebP q76). Lo zoom nativo della mappa è 6, quello massimo 8; circa 20 MB in 2.394 file (il limite di pubblicazione è 5.000 file). I nomi di contee, quartieri e luoghi sono in `public/data/labels.json` (`scripts/build-labels.py`).

- **Licenza:** è materiale di terzi **non ufficiale**: grafica © Rockstar Games / Take-Two Interactive ricavata dai file di gioco, senza licenza di riuso né approvazione di Rockstar. È una scelta consapevole per la risoluzione (il poster ufficiale è 5775x7900); il sito non ha pubblicità né paywall, dichiara l'origine nella mappa e in `/fonti` e va rimossa su richiesta dei titolari (basta cancellare `public/tiles/` e `public/data/labels.json`).
- **Non usate:** i PMTiles di GTAVIMap (Jean Ropke) e le tile di Leonidaverse (immagini Rockstar su CDN di terzi, nessuna licenza di riuso, nessun hotlink). Il poster Rockstar resta la fonte di nomi e quadranti A-M / 1-9.
- **Coordinate:** `src/data/map.ts` usa la griglia ufficiale (colonne 1-9, righe A-M) e `BASE` per riportarla sulla mappa di gioco. I luoghi "Ufficiale" sono letti a mano dalle etichette del poster; quando il nome compare anche sulla mappa di gioco la posizione è quella dell'etichetta (`GAME_POS`). I marker Open GTA 6 Map usano metri di gioco: px = (32 u - 2048) / 1,5 in x e (32 v - 3072) / 1,5 in y.
- **Rigenerare le tile:** `python3 scripts/make-tiles.py pause-map.png aerial.jpg` (sorgenti nello script).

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
