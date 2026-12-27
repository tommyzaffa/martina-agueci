# Martina Agueci — portfolio

Sito statico (HTML, CSS e JavaScript, nessuna libreria), online su https://tommyzaffa.github.io/martina-agueci/.
Le pagine `.html` sono generate: si modificano i file qui sotto e poi si lancia

```bash
node build.mjs
```

Per vederlo in locale:

```bash
python3 -m http.server 5178
```

## Dove si cambiano le cose

| Cosa | File |
| --- | --- |
| Lavori (titoli, testi, colori, foto, video, crediti) | `js/data.js` → `WORKS` |
| Email, telefono, social | `js/data.js` → `SITE` |
| Chi sono, percorso, formazione | `js/data.js` → `ABOUT`, `PATH`, `SCHOOL` |
| Struttura delle pagine | `build.mjs` |
| Colori, font, impaginazione | `css/style.css` (variabili in `:root`) |
| Hero: ordine e colori dei personaggi | `js/hero.js` → `SHOW` |
| Barre dei lavori | `js/bars.js` |
| Come si muovono i disegni | `js/cast.js` |
| Titoli elastici, passaggi fra le pagine, galleria | `js/main.js` |

Non modificare a mano `index.html`, `chi-sono/`, `contatti/`, `lavori/`, `404.html` e `sitemap.xml`: vengono riscritti a ogni `node build.mjs`.
Il comando va rilanciato anche dopo una modifica a CSS o JavaScript, così i browser non tengono la versione vecchia.

### Aggiungere un lavoro
Copia un blocco in `WORKS`, cambia `id`, testi e immagini, scegli un `color` chiaro (il testo sopra è nero) e dividi il titolo in righe con `lines`.
Le immagini vanno in `assets/works/<id>/` (meglio in `.webp`, max ~1600 px). Tutti i campi sono spiegati all'inizio di `js/data.js`.

### Impaginare una scheda
L'ordine di `media` è quello della galleria.

- `mosaic: [3, 2]` dispone tre elementi nella prima riga e due nella seconda. Senza `mosaic` gli elementi si affiancano a coppie.
- `"feature"` raggruppa quattro elementi: uno orizzontale, uno verticale e due dettagli, come in µtopia e MERGE.
- `ratio` è larghezza / altezza (predefinito 16/9). Per le pagine A4 usa `tall: true`, per i reel `vertical: true`.
- Per immagini con molto testo indica l'anteprima in `src` e il file grande in `full`. Le pagine con lo stesso `series` si sfogliano insieme.

I video partono senza audio quando entrano in vista. Per ripetere una clip breve usa `loop: true`.
Per il trailer di µtopia, `src` è il lettore Vimeo e `link` la scheda su Swiss Films: se il lettore non si carica resta la copertina con il link.

### I disegni
I personaggi vengono dai file fatti da Martina con la tavoletta. Ognuno è un solo `.webp` in `assets/cast/` con i pezzi separati (corpo, pupille, palpebre, braccia, coda); `js/cast-data.js` dice dove va ogni pezzo.
Tremano, sbattono gli occhi, seguono il puntatore e si possono tirare. Con «riduci movimento» attivo nel sistema restano fermi.
