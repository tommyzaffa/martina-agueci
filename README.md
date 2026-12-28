# Martina Agueci — portfolio

Sito statico (HTML, CSS e JavaScript, nessuna libreria), online su https://martinagueci.com/.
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
| Privacy, termini e cookie | `js/data.js` → `LEGAL` |
| Tutti i testi in inglese | `js/data.en.js` |
| Struttura delle pagine | `build.mjs` |
| Colori, font, impaginazione | `css/style.css` (variabili in `:root`) |
| Hero: ordine e colori dei personaggi | `js/hero.js` → `SHOW` |
| Barre dei lavori | `js/bars.js` |
| Come si muovono i disegni | `js/cast.js` |
| Titoli elastici, passaggi fra le pagine, galleria | `js/main.js` |

Non modificare a mano `index.html`, `chi-sono/`, `contatti/`, `lavori/`, `privacy/`, `termini/`, `cookie/`, `en/`, `404.html`, `robots.txt` e `sitemap.xml`: vengono riscritti a ogni `node build.mjs`.
Il comando va rilanciato anche dopo una modifica a CSS o JavaScript, così i browser non tengono la versione vecchia.

### Le due lingue
L'italiano sta alla radice, l'inglese sotto `en/`; il pulsante IT/EN nel menu porta alla stessa pagina nell'altra lingua.
In `js/data.en.js` ogni testo italiano ha accanto la sua traduzione. Se si cambia o si aggiunge un testo italiano, `node build.mjs` avvisa quale traduzione manca (intanto la pagina inglese mostra l'italiano). Nomi e titoli uguali nelle due lingue vanno in `EN_SAME`; le pagine legali hanno il loro blocco, `LEGAL_EN`.

### Aggiungere un lavoro
Copia un blocco in `WORKS`, cambia `id`, testi e immagini, scegli un `color` chiaro (il testo sopra è nero) e dividi il titolo in righe con `lines`.
Le immagini vanno in `assets/works/<id>/` (meglio in `.webp`, max ~1600 px). Tutti i campi sono spiegati all'inizio di `js/data.js`.

### Impaginare una scheda
L'ordine di `media` è quello della galleria.

- `mosaic: [3, 2]` dispone tre elementi nella prima riga e due nella seconda. Senza `mosaic` gli elementi si affiancano a coppie.
- `"feature"` raggruppa quattro elementi: uno orizzontale, uno verticale e due dettagli, come in µtopia e MERGE.
- `ratio` è larghezza / altezza (predefinito 16/9). Per le pagine A4 usa `tall: true`, per i reel `vertical: true`.
- Per immagini con molto testo indica l'anteprima in `src` e il file grande in `full`. Le pagine con lo stesso `series` si sfogliano insieme.

I video del sito partono senza audio quando entrano in vista. Per ripetere una clip breve usa `loop: true`.
Per il trailer di µtopia, `src` è il lettore Vimeo, che parte al clic, e `link` la scheda su Swiss Films: se il lettore non si carica resta la copertina con il link.

### I disegni
I personaggi vengono dai file fatti da Martina con la tavoletta. Ognuno è un solo `.webp` in `assets/cast/` con i pezzi separati (corpo, pupille, palpebre, braccia, coda); `js/cast-data.js` dice dove va ogni pezzo.
Tremano, sbattono gli occhi, seguono il puntatore e si possono tirare. Al computer le barre dei lavori seguono il mouse e la pagina scorre libera; sul telefono si aprono scorrendo. Con «riduci movimento» attivo nel sistema restano fermi.

## Il dominio martinagueci.com

Il dominio è registrato su Porkbun e punta a GitHub Pages con due record DNS:

| Tipo | Host | Valore |
| --- | --- | --- |
| `ALIAS` | vuoto | `tommyzaffa.github.io` |
| `CNAME` | `www` | `tommyzaffa.github.io` |

Il file `CNAME` dice a GitHub quale dominio usare: non va cancellato né rinominato finché il dominio è attivo.
`build.mjs` lo legge e usa quell'indirizzo in sitemap, robots, indirizzi canonici e anteprime social. I vecchi link `tommyzaffa.github.io/martina-agueci` portano da soli al dominio.
Se un giorno il dominio non venisse rinnovato, si toglie il file `CNAME`, si rilancia `node build.mjs` e il sito torna all'indirizzo di GitHub.

## Cookie e servizi esterni

Il sito non usa cookie e non chiama servizi esterni: il font Anybody sta in `assets/fonts/` (licenza OFL inclusa). L'unica eccezione è il trailer di µtopia, che carica Vimeo solo quando si preme «Guarda il trailer».
Se si aggiungono statistiche, moduli o altri video esterni vanno aggiornati i testi in `LEGAL`, con la data.
