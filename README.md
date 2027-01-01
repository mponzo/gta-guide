# Leonida Guide

Guida non ufficiale in italiano a Grand Theft Auto VI (uscito il 19 novembre 2026 su PS5 e Xbox Series X|S): trofei, missioni, mappa di Leonida, cheat code e wiki.

Il sito è un progetto di fan, senza pubblicità e senza account. I progressi restano nel browser. Grand Theft Auto è un marchio di Take-Two Interactive; questo progetto non è affiliato a Rockstar Games.

## Sito

**https://gta-guide-mponzos-projects.vercel.app**

Al 1 gennaio 2027 l’accesso può richiedere il login Vercel finché la protezione del deploy (Deployment Protection) non viene tolta.

## Sezioni principali

La navigazione del sito copre queste aree:

- **Trofei** (`/trofei`): i 55 trofei PS5 e i risultati Xbox, con grado, Gamerscore, rarità, come sbloccarli e cosa è segreto. C’è anche la roadmap al Platino (`/roadmap-platino`).
- **Missioni** (`/missioni`): le 94 missioni della storia in cinque capitoli, ciascuna con walkthrough in italiano, più 37 filoni secondari (sconosciuti e strani, personaggi, rapine, attività, raccolte).
- **Mappa** (`/mappa`): mappa interattiva di Leonida (vista di gioco e vista aerea) con filtri, ricerca, quadranti A–M / 1–9 e schede di luoghi e regioni. Sulla mappa compaiono i luoghi curati del sito e i marker dei dataset aperti Open GTA 6 Map e gtadb.org (CC BY 4.0). Dalla mappa si può usare «Scarica la mappa per l’uso offline».
- **Cheat** (`/cheat`): i 61 cheat catalogati, con sequenza sulla croce direzionale quando è nota, requisiti di sblocco, preferiti e avvisi su trofei e salvataggi.
- **Wiki** (`/wiki`): schede su personaggi, gang, veicoli e glossario, con i link a trofei e missioni.

Altre funzioni del sito:

- **Ricerca globale**: pulsante Cerca, oppure Ctrl/Comando + K (o `/` fuori dalla mappa). Cerca trofei, missioni, cheat, luoghi e voci wiki.
- **Progressi** (`/progressi`): trofei, missioni, luoghi e cheat segnati restano in `localStorage`. Si possono esportare o importare in JSON, oppure condividere con un link compresso. Non c’è un server né un account.
- **PWA**: si può installare il sito come app. Il service worker mette in cache pagine, asset, tile e dati visitati, per l’uso anche offline.
- **Fonti, novità e privacy**: `/fonti`, `/novita`, `/privacy`. I dati portano le etichette Ufficiale, Dal gioco e Non confermato. Ultima verifica dei dati indicata sul sito: 14 dicembre 2026.

Ogni trofeo, missione, cheat, luogo, regione e voce wiki ha un URL pulito (per esempio `/trofei`, `/missioni/storia/coming-home`, `/mappa?p=ID`). In build vengono pre-generate le pagine HTML. I vecchi link `#/...` vengono reindirizzati.

## Sviluppo in locale

Serve Node.js. Dalla root del repository:

```bash
npm install
npm run dev      # sviluppo su http://127.0.0.1:5173
npm run build    # typecheck, build client, build SSR e pre-generazione HTML in dist/
```

Per l’anteprima della build: `npm run preview` (http://127.0.0.1:4173).

I dati stanno in `src/data/`. Le tile della mappa stanno in `public/tiles/`. Per sitemap e canonical assoluti, costruisci con `SITE_URL` (o `VITE_SITE_URL`) impostato sull’URL pubblico; senza quella variabile i canonical restano relativi e la sitemap non viene generata.

## Deploy

Il deploy parte da un push su `main` verso Vercel (progetto `gta-guide`). Vercel esegue la build e pubblica il sito.
