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
