# Leonida Guide

Guida non ufficiale in italiano a Grand Theft Auto VI: trofei, missioni, mappa interattiva di Leonida e cheat code.

- Vite + React + TypeScript, routing a hash (`#/trofei`, `#/missioni`, `#/mappa`, `#/cheat`).
- Grafica interamente CSS/SVG, font locali via `@fontsource` (nessuna richiesta esterna).
- Il progresso (trofei, missioni, cheat) resta in `localStorage`.

```bash
npm install
npm run dev      # sviluppo
npm run build    # typecheck + build in dist/
npm run preview  # anteprima su http://127.0.0.1:4173
```

## Dati e fonti

I dati stanno in `src/data/` e portano etichette di affidabilità:

- **Ufficiale**: confermato da Rockstar (sito, mappa ufficiale, trailer).
- **Dal gioco**: rilevato nel gioco uscito il 19 novembre 2026 e riportato da testate/database terzi.
- **Non confermato**: una sola fonte o dato contestato.

Fonti principali: rockstargames.com/VI, GTABase (trofei), Vice Atlas e PC Gamer (missioni), Who Finished (cheat), MyGTA (quadranti della mappa ufficiale). Le descrizioni sono tradotte e riassunte; i nomi restano in inglese come nel gioco. Grand Theft Auto è un marchio di Take-Two Interactive; progetto di fan non affiliato a Rockstar Games.

## Mappa reale: tile, fonti e licenza

La sezione Mappa usa Leaflet (BSD-2) con `leaflet.markercluster` (MIT) su una piramide di tile generata dalla **mappa ufficiale di Leonida** che Rockstar offre come download gratuito (`Leonida_Map_Poster_Printable.zip` su rockstargames.com/VI/downloads, pubblicata il 19 novembre 2026). Le tile sono self-hosted in `public/tiles/` (WebP, 970 file, circa 7 MB): la mappa originale a 5775x7900 px viene ridotta a 6 livelli di zoom con una griglia 256 px.

- **Licenza:** il poster resta © Rockstar Games / Take-Two Interactive. Non esiste una licenza open esplicita: il riuso si appoggia alla [policy di Take-Two sul materiale protetto](https://support.rockstargames.com/articles/7bNaeoMFTV0iUDGhStTXvz/policy-on-posting-copyrighted-rockstar-games-material) (uso non commerciale, senza spoiler, revocabile in qualsiasi momento). Il sito non ha pubblicità né paywall e riporta attribuzione e disclaimer. Se Take-Two chiede la rimozione, basta cancellare `public/tiles/` o cambiare l'URL in `MapPage.tsx`.
- **Non usate:** i PMTiles di GTAVIMap (Jean Ropke) e le tile di Leonidaverse sono immagini Rockstar ospitate su CDN di terzi, senza licenza di riuso: non sono state né scaricate né collegate. Il codice di GTAVIMap richiede il permesso dell'autore e i suoi dati sono riusabili solo "subject to the rights of the game's owners": sono stati presi solo i pattern UX.
- **Coordinate:** `src/data/map.ts` usa la griglia ufficiale (colonne 1-9, righe A-M). I luoghi "Ufficiale" sono letti a mano dalle etichette del poster; i luoghi "Dal gioco" senza coordinate pubbliche hanno posizione indicativa (`approx`).
- **Rigenerare le tile:** vedi `scripts/make-tiles.py`.
