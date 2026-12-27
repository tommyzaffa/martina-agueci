# Martina Agueci — portfolio

Sito statico (HTML + CSS + JS, nessuna libreria). Si apre con un qualsiasi server statico:

```bash
python3 -m http.server 8000
```

## Dove si cambiano le cose

| Cosa | File |
| --- | --- |
| Lavori (titoli, testi, foto, video, crediti) | `js/data.js` → `WORKS` |
| Email, telefono, social | `js/data.js` → `SITE` |
| Chi sono, percorso, formazione | `index.html` |
| Colori, font, impaginazione | `css/style.css` (variabili in `:root`) |
| Animazioni di Tina e dei personaggi | `js/main.js` |

### Aggiungere un lavoro
Copia un blocco in `WORKS`, cambia `id`, testi e immagini. Le immagini vanno in `assets/works/<id>/` (meglio in `.webp`, max ~1600 px).
`size` decide la forma della vignetta: `xl` grande, `t` alta, `w` larga, `s` piccola.

### Impaginare una scheda
In `js/data.js` puoi alternare immagini e video in `media`. L'ordine è quello della galleria.

- `mosaic: [3, 2]` dispone tre elementi nella prima riga e due nella seconda. Senza `mosaic` gli elementi si affiancano a coppie.
- `"feature"` raggruppa quattro elementi. Usa nell'ordine un contenuto orizzontale, uno verticale e due dettagli, come in µtopia e MERGE.
- `ratio` è il rapporto tra larghezza e altezza. Il valore predefinito è 16/9. Per le pagine A4 usa `tall: true` e per i reel `vertical: true`.
- Per immagini con molto testo puoi indicare un'anteprima in `src` e il file ad alta risoluzione in `full`. Le pagine con lo stesso valore di `series` si sfogliano insieme. Per MERGE, `bookPage` abbina le due versioni in `assets/works/merge/partnerbook-en/`.

I video partono senza audio quando entrano in vista. Per ripetere una clip breve usa `loop: true`.
Per il trailer di µtopia, `src` indica il lettore Vimeo e `link` rimanda alla scheda su Swiss Films. Se il lettore non si carica, resta visibile il collegamento sulla copertina.

### I disegni
I personaggi sono ritagliati dai quaderni di Martina e salvati come "sprite" da 3 fotogrammi (la linea che trema).
Tina è una marionetta di carta in 4 pezzi (`assets/avatar/`): dietro, braccio sinistro, braccio destro, davanti.

## Da confermare
I lavori con `verify: true` in `data.js` hanno descrizioni scritte guardando solo i file: vanno controllate con Martina.
