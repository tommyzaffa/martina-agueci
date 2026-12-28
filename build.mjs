/* Genera le pagine del sito a partire da js/data.js.   →   node build.mjs   */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
// se c'è il file CNAME gli indirizzi sono quelli del dominio, altrimenti quelli di GitHub (vedi README)
const SITE_URL = fs.existsSync(path.join(ROOT, "CNAME")) ? `https://${read("CNAME").trim()}/` : "https://tommyzaffa.github.io/martina-agueci/";
const ver = (f) => f + "?v=" + crypto.createHash("md5").update(read(f)).digest("hex").slice(0, 8);

const window = {};
const box = vm.createContext({ window });
for (const f of ["js/data.js", "js/data.en.js"]) vm.runInContext(read(f), box);

/* ---------- lingue ----------
   L'italiano sta alla radice, l'inglese sotto en/. I testi inglesi sono in js/data.en.js: italiano → inglese. */
const SLUG = {
  it: { home: "", about: "chi-sono/", contact: "contatti/", work: "lavori/", privacy: "privacy/", termini: "termini/", cookie: "cookie/" },
  en: { home: "en/", about: "en/about/", contact: "en/contact/", work: "en/work/", privacy: "en/privacy/", termini: "en/terms/", cookie: "en/cookies/" },
};
const HASH = { it: { work: "lavori", path: "percorso", school: "formazione" }, en: { work: "work", path: "path", school: "education" } };
const where = (lang, page, id) => SLUG[lang][page] + (id ? id + "/" : "");
const same = new Set(window.EN_SAME), missing = new Map(), used = new Set();
function english(s, ctx = "") { // ctx: il campo in cui si trova, per le parole che cambiano senso (credits:Fotografia)
  const k = window.EN[`${ctx}:${s}`] != null ? `${ctx}:${s}` : s; used.add(k);
  if (window.EN[k] != null) return window.EN[k];
  if (s && !same.has(s)) missing.set(s, ctx);
  return s;
}
const KEEP = new Set(["id", "color", "cats", "year", "cover", "preview", "pos", "fit", "zoom", "type", "src", "full", "poster", "url", "actor", "email", "phone", "name", "mosaic"]);
const deep = (v, key) => typeof v === "string" ? english(v, key)
  : Array.isArray(v) ? v.map((x) => deep(x, key))
  : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, KEEP.has(k) || (k === "link" && typeof x === "string") ? x : deep(x, k)])) : v;

for (const lang of ["it", "en"]) {
const other = lang === "it" ? "en" : "it", hash = HASH[lang];
const t = lang === "it" ? (s) => s : (s) => english(s);
const { SITE, WORKS, ABOUT, PATH, SCHOOL } = lang === "it" ? window : deep({ SITE: window.SITE, WORKS: window.WORKS, ABOUT: window.ABOUT, PATH: window.PATH, SCHOOL: window.SCHOOL });
const LEGAL = lang === "it" ? window.LEGAL : window.LEGAL_EN;
const CAT = { video: t("Video"), motion: t("Motion"), grafica: t("Grafica"), foto: t("Foto") };
const LILAC = "#C5ABF2", YELLOW = "#FFE75E", ORANGE = "#FF9D57", BLUE = "#83BFF2", GREEN = "#8FD0AC";
const strip = (t) => t.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&");
const attr = (t) => strip(t).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const cats = (w) => w.cats.map((c) => CAT[c]).join(", ");
const year = (w) => (w.year && w.year !== "—" ? w.year : "");
const lines = (l) => l.map((t) => `<span class="ln">${t}</span>`).join(" ");
const ext = 'target="_blank" rel="noopener"';
const legal = (R, page) => LEGAL.pages.map((p) => `<a href="${R}${where(lang, p.id)}"${p.id === page ? ' aria-current="page"' : ""}>${p.label}</a>`).join("");

function layout({ page, id, file = where(lang, page, id) + "index.html", title, desc, color, main, footer = true }) {
  const depth = file.split("/").length - 1, R = "../".repeat(depth), to = (p, i) => R + where(lang, p, i) || "./", home = to("home");
  const twin = page === "lost" ? where(other, "home") : where(other, page, id); // la stessa pagina nell'altra lingua
  const url = SITE_URL + file.replace(/index\.html$/, "");
  const here = (p) => (p === page ? ' aria-current="page"' : "");
  const html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>${title}</title>
  <meta name="description" content="${attr(desc)}" />
  <meta name="theme-color" content="${color}" />
  <link rel="canonical" href="${url}" />${page === "lost" ? "" : `
  <link rel="alternate" hreflang="it" href="${SITE_URL}${where("it", page, id)}" />
  <link rel="alternate" hreflang="en" href="${SITE_URL}${where("en", page, id)}" />
  <link rel="alternate" hreflang="x-default" href="${SITE_URL}${where("it", page, id)}" />`}
  <meta property="og:title" content="${attr(title)}" />
  <meta property="og:description" content="${attr(desc)}" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="${lang === "it" ? "it_CH" : "en_GB"}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${SITE_URL}assets/og.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" type="image/png" href="${R}assets/favicon.png" />
  <link rel="apple-touch-icon" href="${R}assets/apple-touch-icon.png" />
  <link rel="preload" as="font" type="font/woff2" href="${R}assets/fonts/anybody-latin.woff2" crossorigin />
  ${page === "home" ? `<link rel="preload" as="image" href="${R}assets/cast/tina.webp" />\n  ` : ""}<link rel="stylesheet" href="${R}${ver("css/style.css")}" />
  <script>
    document.documentElement.classList.add("js");${page === "home" && lang === "it" ? `
    (function (h) { // vecchi indirizzi (#/lavori/utopia, #chi-sono…)
      var m = h.match(/^#\\/lavori\\/([\\w-]+)/);
      if (m) location.replace("lavori/" + m[1] + "/");
      else if (/^#(chi-sono|percorso|formazione)$/.test(h)) location.replace("chi-sono/" + (h === "#chi-sono" ? "" : h));
      else if (h === "#contatti") location.replace("contatti/");
    })(location.hash);` : ""}
  </script>
</head>
<body data-page="${page}" data-color="${color}" style="--c:${color}">
  <a class="skip" href="#main">${t("Salta al contenuto")}</a>
  <header class="nav" data-nav>
    <a class="nav__brand" href="${home}">Martina<span> Agueci</span></a>
    <nav aria-label="${t("Principale")}">
      <a href="${home}#${hash.work}"${page === "work" ? ' aria-current="true"' : ""}>${t("Lavori")}</a>
      <a href="${to("about")}"${here("about")}>${t("Chi sono")}</a>
      <a href="${to("contact")}"${here("contact")}>${t("Contatti")}</a>
      <a class="nav__lang" href="${R + twin || "./"}" hreflang="${other}" lang="${other}" aria-label="${other === "en" ? "EN, English version" : "IT, versione italiana"}" data-lang><span>${other.toUpperCase()}</span></a>
    </nav>
  </header>
  <main id="main" tabindex="-1">
${main(R, to)}
  </main>
  <footer class="foot" data-foot${footer ? "" : " hidden"}>
    <a class="foot__mail" href="mailto:${SITE.email}">${SITE.email}</a>
    <p>${SITE.socials.map((s) => `<a href="${s.url}" ${ext}>${s.label}</a>`).join("")}</p>
    <p class="foot__legal">${legal(R, page)}<span>© 2026 Martina Agueci</span><span>${t("Sito di")} <a href="${SITE.credit.url}" ${ext}>${SITE.credit.name}</a></span></p>
    <div class="stage foot__cat" data-actor="gattino" data-enter="no" aria-hidden="true"></div>
  </footer>
  <script src="${R}${ver("js/cast-data.js")}" defer></script>
  <script src="${R}${ver("js/cast.js")}" defer></script>
  <script src="${R}${ver("js/hero.js")}" defer></script>
  <script src="${R}${ver("js/bars.js")}" defer></script>
  <script src="${R}${ver("js/main.js")}" defer></script>
</body>
</html>
`;
  fs.mkdirSync(path.join(ROOT, path.dirname(file)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, file), html);
  console.log("✓", file);
}

/* ---------- home: copertina + lavori ---------- */
const count = (f) => WORKS.filter((w) => w.cats.includes(f)).length;
layout({
  page: "home", color: LILAC,
  title: t("Martina Agueci — video editor, motion & graphic designer"),
  desc: t("Portfolio di Martina Agueci: montaggio e post-produzione, motion design, grafica, fotografia e disegno. Losone, Ticino."),
  main: (R, to) => `    <section class="hero" data-hero>
      <h1 class="vh">Martina Agueci</h1>
      <canvas aria-hidden="true"></canvas>
      <p class="hero__note">${t("Tutti i disegnini del sito li ho fatti io!")}</p>
      <button class="hero__swap" type="button" data-swap>${t("Cambia personaggio")}</button>
      <p class="hero__who">${t("Video editor, motion e graphic designer.")}<br />${t("Monto video, animo cose e disegno maghi.")}</p>
      <a class="hero__go" href="#${hash.work}">${t("Guarda i lavori")}</a>
    </section>
    <section class="shelf" id="${hash.work}" data-bars style="--n:${WORKS.length}" aria-labelledby="t-work">
      <div class="shelf__pin">
        <h2 class="vh" id="t-work">${t("Lavori")}</h2>
        <div class="filters" role="group" aria-label="${t("Filtra i lavori")}">
          <button type="button" data-filter="all" aria-pressed="true">${t("Tutto")}</button>
${Object.keys(CAT).filter(count).map((c) => `          <button type="button" data-filter="${c}" aria-pressed="false">${CAT[c]}</button>`).join("\n")}
        </div>
        <div class="stage shelf__cat" data-actor="gattone" data-cat aria-hidden="true"></div>
        <div class="bars">
${WORKS.map((w) => `          <a class="bar" href="${to("work", w.id)}" data-cats="${w.cats.join(" ")}" style="--c:${w.color}${w.fit ? `;--fit:${w.fit}` : ""}${w.pos ? `;--pos:${w.pos}` : ""}${w.zoom ? `;--zi:${w.zoom[0]};--zv:${w.zoom[1]}` : ""}" aria-label="${attr(w.title)}. ${attr(w.summary)}">
            <span class="bar__media"><img src="${R}${w.cover}" alt="" loading="lazy" decoding="async" />${w.preview ? `<video muted loop playsinline preload="none" data-src="${R}${w.preview}" aria-hidden="true" tabindex="-1"></video>` : ""}</span>
            <span class="bar__spine">${w.title}</span>
            <span class="bar__cap"><strong>${w.title}</strong><span>${w.summary}</span><small>${[year(w), cats(w), w.badge].filter(Boolean).join(" · ")}</small></span>
          </a>`).join("\n")}
        </div>
      </div>
    </section>`,
});

/* ---------- chi sono ---------- */
const row = (r) => `        <li class="row" data-in>
          <p class="row__year">${r.year}</p>
          <div><h3>${r.role}</h3>${r.where ? `<p class="row__where">${r.where}</p>` : ""}</div>
          ${r.list ? `<ul class="row__text">${r.list.map(([a, b]) => `<li><b>${a}</b>, ${b}</li>`).join("")}</ul>` : `<p class="row__text">${r.text}</p>`}
        </li>`;
layout({
  page: "about", color: YELLOW,
  title: `${t("Chi sono")} — Martina Agueci`,
  desc: t("Video editor e visual designer, specializzata in montaggio e post-produzione al CISA. Losone, Ticino."),
  main: (R) => `    <section class="top about">
      <h1 class="big" data-stretch>${lines(ABOUT.lead)}</h1>
      <figure class="about__photo" data-in>
        <img src="${R}${ABOUT.photo.src}" width="${ABOUT.photo.w}" height="${ABOUT.photo.h}" alt="${ABOUT.photo.alt}" />
        <figcaption>${ABOUT.photo.caption}</figcaption>
      </figure>
      <div class="about__body" data-in>${ABOUT.body.map((p) => `<p>${p}</p>`).join("")}</div>
    </section>
    <section class="sheet" aria-labelledby="t-scheda">
      <div class="stage sheet__tina" data-actor="tina" data-tina role="img" aria-label="${t("Tina, l’avatar disegnato da Martina")}"></div>
      <div class="sheet__data">
        <h2 id="t-scheda" data-in>${t("Scheda personaggio")}</h2>
        <dl data-in>${ABOUT.sheet.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}<div><dt>${t("Poteri speciali")}</dt><dd><ul>${ABOUT.powers.map((p) => `<li>${p}</li>`).join("")}</ul></dd></div><div><dt>${t("Inventario")}</dt><dd>${ABOUT.inventory.join(", ")}</dd></div></dl>
      </div>
    </section>
    <section class="list" id="${hash.path}" aria-labelledby="t-percorso">
      <h2 id="t-percorso" data-in>${t("Percorso")}</h2>
      <ol>
${PATH.map(row).join("\n")}
      </ol>
    </section>
    <section class="photos" aria-label="${t("Foto")}" data-drag>
      <div class="photos__track">
${ABOUT.photos.map((p) => `        <figure><img src="${R}${p.src}" width="${p.w}" height="${p.h}" alt="${p.alt}" loading="lazy" draggable="false" /><figcaption>${p.caption}</figcaption></figure>`).join("\n")}
      </div>
    </section>
    <section class="list" id="${hash.school}" aria-labelledby="t-formazione">
      <h2 id="t-formazione" data-in>${t("Formazione")}</h2>
      <ol>
${SCHOOL.map(row).join("\n")}
      </ol>
    </section>`,
});

/* ---------- contatti ---------- */
layout({
  page: "contact", color: ORANGE, footer: false,
  title: `${t("Contatti")} — Martina Agueci`,
  desc: t("Un montaggio, un titolo animato, un logo, una locandina, un mago. Scrivimi."),
  main: (R) => `    <section class="top contact">
      <h1 class="big" data-stretch>${lines([t("Facciamo"), t("qualcosa insieme?")])}</h1>
      <div class="contact__body" data-in>
        <p>${t("Un montaggio, un titolo animato, un logo, una locandina, un mago. Scrivimi.")}</p>
        <p class="contact__mail"><a href="mailto:${SITE.email}">${SITE.email}</a><button type="button" data-copy="${SITE.email}" data-done="${t("Copiata!")}" aria-live="polite">${t("Copia")}</button></p>
        ${SITE.phone ? `<p><a href="tel:${SITE.phone.replace(/\s+/g, "")}">${SITE.phone}</a></p>` : ""}
        <p class="contact__links">${SITE.socials.map((s) => `<a href="${s.url}" ${ext}>${s.label}</a>`).join("")}<span>${SITE.place}</span></p>
        <p class="contact__legal">${legal(R)}</p>
      </div>
      <div class="stage contact__cat" data-actor="papillon" data-greeter aria-hidden="true"></div>
    </section>`,
});

/* ---------- un lavoro ---------- */
const ratioOf = (m) => m.ratio || (m.vertical ? 9 / 16 : m.tall ? 1 / Math.SQRT2 : 16 / 9);
function figure(m, title, R) {
  const ratio = ratioOf(m);
  const label = attr(m.alt || (m.caption ? `${m.caption} — ${title}` : title));
  const cap = m.caption ? `<figcaption>${m.caption}</figcaption>` : "";
  if (m.type === "vimeo") return `<figure class="m m--video" style="--ratio:${ratio}">
          <div class="m__trailer">
            <iframe inert title="${label}" data-vimeo="${m.src}&amp;autoplay=1&amp;playsinline=1&amp;dnt=1" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>
            <a href="${m.link}" ${ext} data-trailer><img src="${R}${m.poster}" alt="" /><span><b>${t("Guarda il trailer")}</b><small>${t("Si apre il lettore di Vimeo")}</small></span></a>
          </div>
          <figcaption>${m.caption}, ${t("su")} <a href="${m.link}" ${ext}>Swiss Films</a></figcaption>
        </figure>`;
  if (m.type === "video") return `<figure class="m m--video" style="--ratio:${ratio}">
          <video muted playsinline controls preload="metadata" aria-label="${label}"${m.loop ? " loop" : ""}${m.poster ? ` poster="${R}${m.poster}"` : ""} src="${R}${m.src}"></video>${cap}
        </figure>`;
  return `<figure class="m m--img" style="--ratio:${ratio}" data-full="${R}${m.full || m.src}" data-series="${m.series || ""}">
          <button type="button" aria-label="${t("Ingrandisci")} ${label}" aria-haspopup="dialog"><img src="${R}${m.src}" alt="${label}" loading="lazy" decoding="async" /></button>${cap}
        </figure>`;
}
function gallery(w, R) {
  let html = "", start = 0;
  for (let r = 0; start < w.media.length; r++) {
    const l = w.mosaic?.[r] || 2, feature = l === "feature" && w.media.length - start >= 4, n = feature ? 4 : l > 0 ? l : 2;
    const items = w.media.slice(start, start + n), series = items[0].series;
    if (series && series !== w.media[start - 1]?.series) html += `
      <div class="g__series"><h2>${series}</h2><button type="button" data-read aria-haspopup="dialog">${t("Sfoglia")}</button></div>`;
    const f = items.map((m) => figure(m, w.title, R)), kind = feature ? "feature" : items.length;
    const inner = kind === 4 ? `<div class="g__pair">${f.slice(0, 2).join("")}</div><div class="g__pair">${f.slice(2).join("")}</div>` : f.join("\n        ");
    html += `
      <div class="g__row g__row--${kind}${feature && items[1].vertical ? " g__row--reel" : ""}${kind === 2 && items.every((m) => m.type === "img" && ratioOf(m) >= 0.9) ? " g__row--wide" : ""}">
        ${inner}
      </div>`;
    start += items.length;
  }
  return html;
}
WORKS.forEach((w, i) => {
  const next = WORKS[(i + 1) % WORKS.length];
  const meta = [[t("Anno"), w.year], [t("Cliente"), w.client], [t("Ruolo"), w.role], [t("Strumenti"), w.tools]].filter(([, v]) => v && v !== "—");
  if (w.link) meta.push([t("Sito"), `<a href="${w.link.url}" ${ext}>${w.link.label.replace(" ↗", "")}</a>`]);
  layout({
    page: "work", id: w.id, color: w.color,
    title: `${w.title} — Martina Agueci`, desc: w.summary + ".",
    main: (R, to) => `    <article>
    <header class="top work">
      <h1 class="big" data-stretch>${lines(w.lines)}</h1>
      <div class="work__body" data-in>${w.body.map((p) => `<p>${p}</p>`).join("")}</div>
      <dl class="work__meta" data-in>${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${v.replaceAll(" · ", "&nbsp;· ")}</dd></div>`).join("")}</dl>
    </header>${w.festivals ? `
    <section class="fest" aria-labelledby="t-fest"><h2 id="t-fest">${t("Selezioni ufficiali")}</h2><ul>${w.festivals.map(([n, d]) => `<li data-in><b>${n}</b><span>${d}</span></li>`).join("")}</ul></section>` : ""}
    <div class="g">${gallery(w, R)}
    </div>${w.credits ? `
    <section class="credits" aria-labelledby="t-cred"><h2 id="t-cred">${t("Crediti")}</h2><dl>${w.credits.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl></section>` : ""}
    </article>
    <a class="next" href="${to("work", next.id)}" style="--c:${next.color}" data-next><span>${t("Prossimo lavoro")}</span><strong class="big" data-stretch>${lines(next.lines)}</strong></a>`,
  });
});

/* ---------- privacy, termini, cookie ---------- */
LEGAL.pages.forEach((p) => layout({
  page: p.id, color: GREEN, title: `${p.label} — Martina Agueci`, desc: p.desc,
  main: () => `    <section class="top legal">
      <h1 class="big" data-stretch>${lines(p.lines)}</h1>
      <div class="stage legal__who" data-actor="${p.actor}" aria-hidden="true"></div>
    </section>
    <div class="list legal__text">
${p.rows.map(([h, t]) => `      <section class="row"><h2>${h}</h2><div>${t.map((x) => `<p>${x}</p>`).join("")}</div></section>`).join("\n")}
      <p class="legal__date">${t("Ultimo aggiornamento")}: ${LEGAL.updated}</p>
    </div>`,
}));


/* ---------- 404: una sola per tutto il sito, nelle due lingue ---------- */
if (lang === "it") layout({
  file: "404.html", page: "lost", color: "#83BFF2", footer: false, title: "Pagina non trovata — Martina Agueci", desc: "Questa pagina non esiste.",
  main: () => `    <section class="top lost">
      <h1 class="big" data-stretch>${lines(["Qui non", "c’è niente"])}</h1>
      <p><a href="${SITE_URL}">Torna all’inizio</a></p>
      <p lang="en">Nothing here. <a href="${SITE_URL}en/">Back to the start</a></p>
      <div class="stage lost__who" data-actor="testa" aria-hidden="true"></div>
    </section>`,
});
}

let e404 = read("404.html"); // la 404 viene servita da qualsiasi percorso: indirizzi assoluti
e404 = e404.replace(/(href|src)="(?!https?:|#|mailto:|data:)(?:\.\/)?([^"]*)"/g, `$1="${new URL(SITE_URL).pathname}$2"`);
fs.writeFileSync(path.join(ROOT, "404.html"), e404);

/* ---------- per i motori di ricerca ---------- */
const all = [["home"], ["about"], ["contact"], ...window.WORKS.map((w) => ["work", w.id]), ...window.LEGAL.pages.map((p) => [p.id])];
const twins = (p) => ["it", "en"].map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE_URL}${where(l, ...p)}"/>`).join("");
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${["it", "en"].flatMap((l) => all.map((p) => `  <url><loc>${SITE_URL}${where(l, ...p)}</loc>${twins(p)}</url>`)).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`);
console.log("Indirizzo del sito:", SITE_URL);
// le traduzioni vanno di pari passo con i testi italiani: qui si vede se ne manca una
for (const [s, ctx] of missing) console.log(`⚠ manca l'inglese (js/data.en.js): ${ctx ? `[${ctx}] ` : ""}${s}`);
window.LEGAL.pages.forEach((p, i) => { if (window.LEGAL_EN.pages[i]?.rows.length !== p.rows.length) console.log("⚠ righe diverse fra italiano e inglese:", p.label); });
for (const k of Object.keys(window.EN)) if (!used.has(k)) console.log("· traduzione non più usata:", k);
