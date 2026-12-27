/* =========================================================
   CONTENUTI DEL SITO
   ---------------------------------------------------------
   Qui si modificano testi, lavori, contatti.
   Dopo ogni modifica: node build.mjs (rigenera le pagine).
   Ogni lavoro ha:
     id        → usato nell'indirizzo (lavori/id/)
     title     → titolo
     year      → anno ("—" = non mostrato)
     cats      → categorie: video | motion | grafica | foto
     color     → colore della barra e della testata
     lines     → il titolo diviso in righe (ogni riga riempie la larghezza)
     cover     → immagine dentro la barra
     pos / fit → (facoltativi) taglio della copertina: pos "bottom", fit "contain" = intera
     zoom      → (facoltativo) [foto, video] ingrandisce la copertina per nascondere le bande nere
     preview   → (facoltativo) video muto che parte quando la barra si apre
     badge     → (facoltativo) nota accanto all’anno
     summary   → frase breve sotto il titolo
     client / role / tools → righe della scheda
     link      → (facoltativo) { label, url } sito esterno
     body      → paragrafi di descrizione
     festivals → (facoltativo) selezioni ai festival
     mosaic    → elementi per riga, "feature" per un orizzontale, un verticale e due dettagli
     media     → foto e video in ordine, ratio = larghezza / altezza, full = file per lo zoom
     credits   → (facoltativo) crediti
   ========================================================= */

window.SITE = {
  name: "Martina Agueci",
  email: "agutina2874@gmail.com",
  phone: "", // vuoto = il pulsante del telefono non compare
  place: "Losone, Ticino (CH)",
  credit: { name: "Thomas Zaffalon", url: "https://tommyzaffa.com/" }, // chi ha fatto il sito, nel piede
  socials: [
    { label: "Instagram", url: "https://www.instagram.com/_tina0.__/" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/martina-agueci-1a70b9258/" },
  ],
};

window.ABOUT = {
  lead: ["Sono una video editor", "e visual designer."],
  body: [
    "Mi sono specializzata in montaggio e post-produzione al CISA, dopo la formazione in Interactive Media Design al CSIA.",
    "Unisco audiovisivo, grafica e comunicazione visiva, con un debole per il <b>documentario</b> e per le opere <b>sperimentali</b>. Ho fatto parte del comitato di selezione del MERGE Film Festival di Massagno, il primo festival in Svizzera dedicato al cinema e all’intelligenza artificiale.",
    "p.s. nel tempo libero disegno. Tantissimo.",
  ],
  photo: { src: "assets/me/camera.webp", w: 1400, h: 935, alt: "Martina con la macchina fotografica in mano", caption: "Questa sono io. Quella vera." },
  sheet: [
    ["Nome", "Martina «Tina» Agueci"],
    ["Classe", "Video editor · Motion &amp; graphic designer"],
    ["Base", "Losone, Ticino (CH)"],
    ["Lingue", "Italiano (madrelingua) · Inglese (B1)"],
  ],
  powers: ["Montaggio e post-produzione", "Motion graphics", "Grafica e web design", "Camera live e fotografia", "Presa diretta", "Animazione, 3D (base), disegno a mano e digitale"],
  inventory: ["Premiere Pro", "After Effects", "DaVinci Resolve", "Photoshop", "Illustrator", "InDesign", "Adobe XD", "Krita", "Biro blu"],
  // foto in fila sotto il percorso
  photos: [
    { src: "assets/me/bts-camera-1.webp", w: 817, h: 1200, alt: "Martina dietro una telecamera durante un evento", caption: "dietro la camera" },
    { src: "assets/me/bts-cisa-1.webp", w: 1200, h: 900, alt: "Martina riprende con la telecamera a spalla in un palazzetto", caption: "camera a spalla" },
    { src: "assets/props/ritratto-1.webp", w: 1600, h: 912, alt: "Ritratto in movimento con una mano sugli occhi", caption: "tempi lunghi" },
    { src: "assets/props/ritratto-2.webp", w: 1600, h: 975, alt: "Il volto di profilo nella luce della proiezione", caption: "" },
    { src: "assets/props/badge-mib.webp", w: 420, h: 592, alt: "Tesserino Men in Black di Martina, fatto per carnevale", caption: "tesserino ufficiale (era carnevale)" },
  ],
};

window.PATH = [
  { year: "2026", role: "Selezionatrice, graphic designer e video editor", where: "MERGE Film Festival, Massagno", text: "Membro del comitato di selezione dei film. Grafiche animate e montaggi per il web." },
  { year: "2026", role: "Video editor", where: "Lugano Dance Project", text: "Montaggi video per social, YouTube e Instagram." },
  { year: "2026", role: "Fonica e data wrangler", where: "Spring Academy", text: "Presa diretta per un corto di Lin Yihan; data wrangling per un corto di Anastassya Angelova." },
  { year: "2023 – 2026", role: "Live camera operator e video editor", where: "Locarno Film Festival", text: "Contenuti video da interviste ed eventi per Instagram e YouTube. Supervisione dei montaggi degli studenti CISA." },
  { year: "2025", role: "Camera operator", where: "Winterland Locarno · Sconfinare Festival, Bellinzona", text: "Riprese live di concerti sotto palco e di interviste." },
  { year: "2024", role: "Live camera operator e video editor", where: "JazzAscona", text: "Contenuti video da interviste e concerti live per Instagram e YouTube." },
  { year: "2022", role: "Camera operator e video editor", where: "Studio Media Tree di Vito Robbiani · 5 giorni", text: "Intervista sulla mostra «Uomini in blu» dell’artista Mario Comensoli." },
  { year: "2019 – 2022", role: "Stage in studi grafici", where: "", list: [
    ["Tipografia Pedrazzini", "Locarno — poligrafia"],
    ["Key-Design", "Cadenazzo — video editing e web design"],
    ["Lucas Design", "Giubiasco — graphic design e animazione"],
  ] },
];

window.SCHOOL = [
  { year: "2025 – 2026", role: "Montaggio e post-produzione", where: "Specializzazione SPD", text: "CISA – Conservatorio internazionale di scienze audiovisive" },
  { year: "2023 – 2025", role: "Designer visivo", where: "Scuola specializzata superiore SSS", text: "CISA – Conservatorio internazionale di scienze audiovisive" },
  { year: "2018 – 2023", role: "Interactive Media Design", where: "Formazione", text: "CSIA – Centro scolastico per le industrie artistiche" },
];

const V = "assets/video/";
const W = "assets/works/";

function bookPage(n, caption) {
  const src = W + "merge/partnerbook-en/" + n;
  return { type: "img", src: src + ".webp", full: src + "-hd.webp", caption, tall: true, series: "Partner Book 2027 · EN" };
}

window.WORKS = [
  {
    id: "utopia",
    color: "#FF9D57", lines: ["µtopia"],
    title: "µtopia",
    year: "2026",
    cats: ["video", "motion", "grafica"],
    cover: W + "utopia/still-01.webp", pos: "bottom", zoom: [1.16, 1.36],
    preview: V + "utopia-clip.mp4",
    badge: "3 festival",
    summary: "Montaggio, locandina e titoli per il documentario di Leonardo Saldarini",
    client: "CISA – Conservatorio internazionale di scienze audiovisive",
    role: "Montaggio · locandina · title design · titoli di testa e di coda",
    tools: "Premiere Pro · After Effects · Illustrator · Photoshop · InDesign",
    body: [
      "Periferia di Genova, fine anni ’80: inizia la costruzione di un enorme complesso di edilizia popolare che i genovesi soprannominano «le lavatrici». µtopia è il documentario di Leonardo Saldarini (20′46″), con Yussef Calone, prodotto dal CISA.",
      "Ho montato il film e ne ho curato tutta la parte grafica: la locandina, il title design con la µ al posto della u, il cartello iniziale e i titoli di testa e di coda, in italiano e in inglese.",
    ],
    festivals: [
      ["Internationale Kurzfilmtage Winterthur", "30ª edizione · Swiss Film School Day · novembre 2026"],
      ["Filmmaker Festival, Milano", "Concorso Prospettive · novembre 2026"],
      ["Solothurner Filmtage", "Soletta · gennaio 2027"],
    ],
    mosaic: ["feature", 3, 3],
    media: [
      {
        type: "vimeo", src: "https://player.vimeo.com/video/1216447673?h=89ec5fcc65",
        poster: W + "utopia/still-01.webp", caption: "Trailer",
        link: "https://www.swissfilms.ch/fr/movie/mtopia/1766ed99b94c49e59972c1b9440ed589",
      },
      { type: "img", src: W + "utopia/locandina.webp", caption: "Locandina finale", tall: true },
      { type: "img", src: W + "utopia/titolo-studio-1.webp", caption: "Prove di titolo: «greve»", ratio: 4/3 },
      { type: "img", src: W + "utopia/titolo-studio-2.webp", caption: "Prove di titolo: «meno truzzo»", ratio: 4/3 },
      { type: "img", src: W + "utopia/locandina-v1.webp", caption: "Studio di locandina", tall: true },
      { type: "img", src: W + "utopia/locandina-v3.webp", caption: "…e un’altra versione", tall: true },
      { type: "video", src: V + "utopia-cartello.mp4", caption: "Cartello iniziale", loop: true },
      { type: "img", src: W + "utopia/tramonto.webp", alt: "Il tramonto attraverso l’apertura circolare", ratio: 2484/1878 },
      { type: "img", src: W + "utopia/corridoio.webp", alt: "Una figura in fondo al corridoio", ratio: 2484/1878 },
      { type: "img", src: W + "utopia/sera.webp", alt: "Le luci di Genova al crepuscolo", ratio: 2484/1868 },
    ],
    credits: [
      ["Regia", "Leonardo Saldarini"],
      ["Con", "Yussef Calone"],
      ["Produzione", "CISA"],
      ["Produttore", "Marco Poloni"],
      ["Coordinamento", "Enea Solcà"],
      ["Fotografia", "Veronica Valerio"],
      ["Montaggio", "Martina Agueci"],
      ["Presa diretta", "Gaia Galimberti"],
    ],
  },
  {
    id: "merge",
    color: "#C5ABF2", lines: ["MERGE", "Film Festival"],
    title: "MERGE Film Festival",
    year: "2026",
    cats: ["motion", "grafica", "video"],
    cover: V + "merge-reel.webp", fit: "contain",
    preview: V + "merge-reel-prev.mp4",
    summary: "Comitato di selezione, grafiche animate, montaggi e Partner Book",
    client: "MERGE Film Festival, Massagno",
    role: "Selezione film · motion graphics · video editing · impaginazione",
    tools: "After Effects · Premiere Pro · Photoshop · InDesign",
    body: [
      "MERGE è il primo festival in Svizzera dedicato al cinema e all’intelligenza artificiale: prima edizione dal 1° al 4 ottobre 2026 al Cinema Lux di Massagno.",
      "Ho fatto parte del comitato di selezione dei film e ho realizzato le grafiche animate e i montaggi per il web, con intro e outro in formato orizzontale e verticale. Ho preparato il «tappo» per lo schermo in sala e impaginato il Partner Book per l’edizione 2027.",
    ],
    mosaic: ["feature", 4, 4],
    media: [
      { type: "video", src: V + "merge-intro.mp4", poster: V + "merge-prev.webp", caption: "Intro del festival", loop: true },
      { type: "video", src: V + "merge-intro-reel.mp4", poster: V + "merge-reel.webp", caption: "Intro in versione reel", vertical: true, loop: true },
      { type: "video", src: V + "merge-outro.mp4", caption: "Outro con i loghi", loop: true },
      { type: "img", src: W + "merge/tappo.webp", caption: "Il «tappo» per lo schermo" },
      bookPage(1, "Copertina"),
      bookPage(2, "Indice"),
      bookPage(3, "La prima edizione"),
      bookPage(4, "I numeri del 2026"),
      bookPage(7, "La seconda edizione"),
      bookPage(9, "La mostra digitale"),
      bookPage(10, "Formazione"),
      bookPage(12, "Gli spazi"),
    ],
  },
  {
    id: "kuray",
    color: "#F7A8CF", lines: ["Kuray"],
    title: "Kuray",
    year: "2024",
    cats: ["video"],
    cover: W + "kuray/copertina.webp",
    preview: V + "kuray-prev.mp4",
    summary: "Corto documentario su un rapper ticinese emergente",
    client: "—",
    role: "Regia · fotografia · montaggio · suono",
    tools: "Premiere Pro",
    body: [
      "Un cortometraggio documentario su Kuray, rapper ticinese emergente che fa parte anche di un gruppo rap ticinese: la scrittura dei testi sul telefono, le sessioni in studio, il palco.",
      "Qui ho fatto tutto io: regia, fotografia, montaggio e suono.",
    ],
    mosaic: [2, 3, 2],
    media: [
      { type: "img", src: W + "kuray/copertina.webp", alt: "Copertina del documentario" },
      { type: "img", src: W + "kuray/cortile.webp", alt: "Kuray nel cortile rosso" },
      { type: "img", src: W + "kuray/studio.webp", alt: "Le luci dello studio" },
      { type: "img", src: W + "kuray/tracce.webp", alt: "Le tracce sul portatile" },
      { type: "img", src: W + "kuray/registrazione.webp", alt: "Una sessione di registrazione" },
      { type: "img", src: W + "kuray/ritratto.webp", alt: "Primo piano di Kuray durante le prove" },
      { type: "img", src: W + "kuray/microfono.webp", alt: "Kuray al microfono" },
    ],
  },
  {
    id: "comensoli",
    color: "#83BFF2", lines: ["Mario Comensoli", "a Chiasso"],
    title: "Mario Comensoli a Chiasso",
    year: "2022",
    cats: ["video"],
    cover: V + "comensoli-prev.webp",
    preview: V + "comensoli-prev.mp4",
    summary: "Video sulla mostra «Uomini in blu», tra riprese e montaggio",
    client: "Studio Media Tree di Vito Robbiani · Fondazione Mario e Hélène Comensoli",
    role: "Riprese e montaggio",
    tools: "Premiere Pro",
    body: [
      "La mostra «Uomini in blu» del pittore Mario Comensoli allo Spazio Officina di Chiasso (29 maggio – 24 luglio 2022), raccontata attraverso un’intervista e le opere.",
      "Cinque giorni con lo Studio Media Tree di Vito Robbiani: ho girato insieme a lui e ho montato il video.",
    ],
    media: [
      { type: "video", src: V + "comensoli.mp4", poster: V + "comensoli-prev.webp", caption: "Il video completo (9′09″)" },
    ],
    credits: [
      ["Documentazione video", "Vito Robbiani"],
      ["Montaggio", "Martina Agueci"],
      ["Riprese", "Vito Robbiani, Martina Agueci"],
      ["Produzione", "Fondazione Mario e Hélène Comensoli"],
    ],
  },
  {
    id: "these-are-not-songs",
    color: "#FFE75E", lines: ["These Are", "Not Songs"],
    title: "These Are Not Songs",
    year: "2026",
    cats: ["grafica", "foto"],
    cover: W + "album/cover.webp",
    summary: "Copertina d’album per Thomas Zaffalon: foto e grafica",
    client: "Thomas Zaffalon",
    role: "Fotografia · copertina · lettering",
    tools: "Photoshop · Illustrator · Krita",
    body: [
      "Copertina per l’album «These Are Not Songs» di Thomas Zaffalon. Ho scattato io la foto, di notte col flash, e poi ci ho scritto sopra il titolo a mano, con qualche stella disegnata.",
    ],
    mosaic: [2, 2],
    media: [
      { type: "img", src: W + "album/cover.webp", caption: "Copertina finale", ratio: 1 },
      { type: "img", src: W + "album/cover-v2.webp", caption: "Versione su fondo oliva", ratio: 1 },
      { type: "img", src: W + "album/cover-v3.webp", caption: "Prova con firma", ratio: 1 },
      { type: "img", src: W + "album/foto.webp", caption: "Lo scatto di partenza", ratio: 4/3 },
    ],
  },
  {
    id: "idros",
    color: "#F6DCA8", lines: ["Idros"],
    title: "Idros",
    year: "2026",
    cats: ["grafica"],
    cover: W + "idros/logo-3.webp",
    summary: "Logo per un nuovo ristorante a Milano Marittima",
    client: "IDROS Milano Marittima — ristorante, cena spettacolo e club",
    role: "Logo · icona · palette",
    tools: "Illustrator · Photoshop",
    link: { label: "idrosmilanomarittima.it ↗", url: "https://idrosmilanomarittima.it" },
    body: [
      "Il logo di IDROS, ristorante con cena spettacolo e club appena aperto a Milano Marittima, disegnato per l’inaugurazione del locale: logotipo, icona e palette (blu notte, verde scuro, bordeaux e crema).",
      "La storia è partita da un altro nome: la prima proposta era il logo di un ipotetico ristorante chiamato KÓTA. Poi il nome è cambiato ed è nato IDROS.",
    ],
    mosaic: [2, 3, 3],
    media: [
      { type: "img", src: W + "idros/logo-1.webp", caption: "Logo" },
      { type: "img", src: W + "idros/logo-3.webp", caption: "Logo su blu notte" },
      { type: "img", src: W + "idros/icona.webp", caption: "Icona" },
      { type: "img", src: W + "idros/palette.webp", caption: "Declinazioni", ratio: 621/1400 },
      { type: "img", src: W + "idros/palette-2.webp", caption: "Palette", ratio: 638/1400 },
      { type: "img", src: W + "kota/logo.webp", caption: "Prima proposta: KÓTA", ratio: 1.414 },
      { type: "img", src: W + "kota/logo-bn.webp", caption: "KÓTA in positivo e negativo", ratio: 1.414 },
      { type: "img", src: W + "kota/logo-idroscalo.webp", caption: "KÓTA, variante", ratio: 1.414 },
    ],
  },
  {
    id: "fodup",
    color: "#D5D6D3", lines: ["Fod’UP"],
    title: "Fod’UP",
    year: "2026",
    cats: ["grafica"],
    cover: W + "fodup/logo-2.webp",
    summary: "Logo ed etichette per un laboratorio di tessuti upcycled",
    role: "Logo ed etichette",
    tools: "Illustrator · InDesign",
    body: [
      "Fod’UP — upcycled textiles è un laboratorio di tessuti riciclati. Il marchio è fatto di ritagli che girano intorno a un centro, come pezzi di stoffa ricuciti: logo completo, simbolo, versioni in positivo e negativo, etichette.",
    ],
    mosaic: [3, 4],
    media: [
      { type: "img", src: W + "fodup/logo-1.webp", caption: "Logo completo", tall: true },
      { type: "img", src: W + "fodup/logo-2.webp", caption: "Simbolo", tall: true },
      { type: "img", src: W + "fodup/logo-3.webp", caption: "Timbro", tall: true },
      { type: "img", src: W + "fodup/logo-5.webp", caption: "In negativo", tall: true },
      { type: "img", src: W + "fodup/logo-4.webp", caption: "Etichette", tall: true },
      { type: "img", src: W + "fodup/logo-6.webp", caption: "Orizzontale", tall: true },
      { type: "img", src: W + "fodup/schizzo.webp", caption: "Dove è nato: il primo schizzo", ratio: 3/4 },
    ],
  },
  {
    id: "fallen-hot-dogs",
    color: "#FF7F66", lines: ["The Fallen", "Hot-Dogs"],
    title: "The Fallen Hot-Dogs",
    year: "2024",
    cats: ["grafica"],
    cover: W + "fallen/mockup-1.webp",
    summary: "Logo per una band",
    client: "The Fallen Hot-Dogs",
    role: "Logo design",
    tools: "Illustrator",
    body: ["Il logo della band The Fallen Hot-Dogs, in versione positiva e negativa, più un mockup… un po’ tragico."],
    media: [
      { type: "img", src: W + "fallen/logo-1.webp", caption: "Logo", tall: true },
      { type: "img", src: W + "fallen/mockup-1.webp", caption: "Mockup", tall: true },
    ],
  },
  {
    id: "bosco",
    color: "#7CC49B", lines: ["Nel bosco"],
    title: "Nel bosco",
    year: "—",
    cats: ["foto"],
    cover: W + "bosco/6548.webp",
    summary: "Shooting fotografico per un amico",
    client: "—",
    role: "Fotografia",
    tools: "Sony",
    body: ["Uno shooting fotografico per un amico, nel bosco mentre la luce se ne va: verdi profondi, blu, pelle chiara."],
    mosaic: [3, 2, 3],
    media: [6548, 6539, 6542, 6560, 6557, 6590, 6578, 6584].map((n) => ({
      type: "img",
      ratio: [6548, 6557, 6590].includes(n) ? 1600/1069 : 1069/1600,
      src: W + "bosco/" + n + ".webp",
    })),
  },
];

/* ---------- privacy, termini, cookie ----------
   [titolo, testo]. Se il sito cambia (statistiche, moduli, nuovi video esterni…) vanno aggiornati. */
const mail = `<a href="mailto:${window.SITE.email}">${window.SITE.email}</a>`;
const out = (url, label) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;
window.LEGAL = {
  updated: "28 dicembre 2026",
  pages: [
    {
      id: "privacy", label: "Privacy", lines: ["Privacy"], actor: "gattone",
      desc: "Come vengono trattati i dati di chi visita il sito di Martina Agueci.",
      rows: [
        ["In breve", ["Questo sito non raccoglie dati su di te. Non ci sono statistiche, pubblicità, moduli da compilare o profili."]],
        ["Chi se ne occupa", [`Il sito è mio: Martina Agueci, Losone, Ticino (Svizzera). Per qualsiasi domanda sui tuoi dati scrivimi a ${mail}.`]],
        ["Chi ospita il sito", [`Le pagine stanno su GitHub Pages, un servizio di GitHub Inc. (Stati Uniti). Quando ne apri una, GitHub registra il tuo indirizzo IP per ragioni di sicurezza. È indispensabile per mostrarti il sito e proteggerlo, e io quei dati non li vedo. I dettagli sono nell’${out("https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement", "informativa di GitHub")}.`]],
        ["Se mi scrivi", ["La tua email arriva in una casella Gmail, gestita da Google. Uso il tuo indirizzo e quello che mi scrivi solo per risponderti e per l’eventuale lavoro insieme. Non li passo a nessun altro e li tengo finché servono, o finché lo chiede la legge."]],
        ["Il trailer di µtopia", [`Il video sta su Vimeo (Vimeo.com Inc., Stati Uniti) e si carica solo se premi «Guarda il trailer». Da quel momento Vimeo riceve il tuo indirizzo IP e i dati del browser, secondo la ${out("https://vimeo.com/legal/privacy/policy", "sua informativa")}.`]],
        ["Link ad altri siti", ["Instagram, LinkedIn, Swiss Films e gli altri siti collegati hanno le loro regole. Finché non apri un link, non ricevono nulla da qui."]],
        ["I tuoi diritti", ["Puoi chiedermi quali dati ho su di te, farli correggere o cancellare, e opporti al loro uso. Valgono la legge svizzera sulla protezione dei dati (LPD) e, se ti trovi nell’Unione europea, il GDPR.", "Se qualcosa non ti convince puoi rivolgerti all’Incaricato federale della protezione dei dati e della trasparenza (IFPDT) o all’autorità del tuo Paese."]],
      ],
    },
    {
      id: "termini", label: "Termini e condizioni", lines: ["Termini", "e condizioni"], actor: "mago",
      desc: "Le condizioni d’uso del sito di Martina Agueci.",
      rows: [
        ["Il sito", ["È il mio portfolio: si guarda liberamente e non vende nulla. Se lo usi, accetti queste condizioni."]],
        ["Disegni e testi", [`I disegni e i testi sono miei, tutti i diritti riservati. Per usarli, anche solo in parte, chiedimi prima il permesso a ${mail}.`]],
        ["Lavori", [`Film, loghi, foto e video fatti per o con altre persone, scuole, festival e aziende appartengono anche ai rispettivi titolari. Qui li mostro per raccontare il mio lavoro. Se qualcosa che ti riguarda non dovrebbe esserci, scrivimi e lo sistemo.`]],
        ["Condividere", ["I link alle pagine si possono condividere quanto si vuole."]],
        ["Altri siti", ["Alcuni link portano fuori da qui. Non controllo quei siti e non rispondo di quello che contengono."]],
        ["Errori e interruzioni", ["Curo il sito, ma può contenere sbagli o non essere raggiungibile. Nei limiti della legge, non rispondo dei danni che derivano dal suo uso."]],
        ["Font", [`Il carattere è ${out("https://github.com/Etcetera-Type-Co/Anybody", "Anybody")}, di Etcetera Type Company, con licenza SIL Open Font License.`]],
        ["Legge applicabile", ["Vale il diritto svizzero. Il foro è in Canton Ticino, salvo quelli che la legge impone."]],
      ],
    },
    {
      id: "cookie", label: "Cookie", lines: ["Niente cookie"], actor: "goblin",
      desc: "Il sito di Martina Agueci non usa cookie.",
      rows: [
        ["Questo sito", ["Non usa cookie, non salva nulla nel tuo browser e non ti segue in giro. Per questo non hai visto nessun banner."]],
        ["Font e immagini", ["Sono tutti ospitati qui. Aprire una pagina non chiama Google né altri servizi esterni."]],
        ["L’unica eccezione", [`Il trailer nella pagina di µtopia sta su Vimeo. Parte solo se lo premi, e a quel punto Vimeo può mettere cookie suoi, per esempio __cf_bm, che serve a distinguere le persone dai bot e dura mezz’ora. Ho chiesto al lettore di non tracciarti. Se non lo premi non succede niente. Qui c’è la ${out("https://vimeo.com/legal/privacy/cookies", "pagina di Vimeo sui cookie")}.`]],
        ["Come cancellarli", ["Dalle impostazioni del tuo browser, alla voce privacy o dati dei siti."]],
      ],
    },
  ],
};
