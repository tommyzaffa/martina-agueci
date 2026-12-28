/* ==========================================================
   MARTINA AGUECI
   Passaggi fluidi fra le pagine, titoli elastici, gallerie.
   Nessuna libreria. Senza JavaScript le pagine funzionano lo stesso.
   ========================================================== */
(() => {
  "use strict";
  const T = window.T, { clamp, lerp } = T;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  history.scrollRestoration = "manual";
  $$('head link[rel*="icon"]').forEach((l) => (l.href = l.href)); // indirizzo assoluto: resta giusto anche dopo un cambio pagina

  /* ---------- titoli elastici ----------
     Ogni riga riempie la larghezza: vicino al puntatore le lettere si allargano, le altre si stringono. */
  const font = Promise.resolve(document.fonts?.load('800 100px "Anybody"', "Aµ")).catch(() => {}), fontReady = Promise.race([font, wait(2500)]);
  class Stretch {
    constructor(el, signal) {
      this.el = el; this.open = T.calm ? 1 : 0; this.tick = this.tick.bind(this);
      if (!el.hasAttribute("aria-label") && /^H\d$/.test(el.tagName)) el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
      this.lines = $$(".ln", el).map((ln) => {
        const text = ln.textContent; ln.textContent = "";
        return { ln, ch: [...text].map((c) => { const s = document.createElement("span"); s.textContent = c === " " ? "\u00a0" : c; s.setAttribute("aria-hidden", "true"); ln.appendChild(s); return { s, k: 0 }; }) };
      });
      fontReady.then(() => {
        if (signal.aborted) return;
        this.measure(); this.fit();
        const io = new IntersectionObserver(([e]) => { this.on = e.isIntersecting; if (this.on && !T.calm) T.run(this.tick); else T.stop(this.tick); if (T.calm) this.lay(0); });
        io.observe(el);
        const ro = new ResizeObserver(() => { this.fit(); this.lay(0); }); ro.observe(el);
        signal.addEventListener("abort", () => { io.disconnect(); ro.disconnect(); T.stop(this.tick); });
        el.classList.add("is-ready");
        let late = true; font.then(() => (late = false)); // rete lenta: quando il font arriva si rimisura
        Promise.resolve().then(() => late && font.then(() => { if (!signal.aborted) { this.measure(); this.fit(); this.lay(0); } }));
      });
    }
    measure() { // larghezza di ogni lettera a 50, 100 e 150
      this.el.style.fontSize = "100px";
      for (const [i, w] of [50, 100, 150].entries()) {
        this.lines.forEach((l) => l.ch.forEach((c) => (c.s.style.fontVariationSettings = `"wdth" ${w}`)));
        this.lines.forEach((l) => l.ch.forEach((c) => ((c.w ||= [])[i] = c.s.getBoundingClientRect().width / 100)));
      }
      this.lines.forEach((l) => l.ch.forEach((c) => (c.v = null)));
    }
    adv(c, t) { return t < 0.5 ? lerp(c.w[0], c.w[1], t * 2) : lerp(c.w[1], c.w[2], t * 2 - 1); }
    fit() {
      const cs = getComputedStyle(this.el), W = (this.W = this.el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight));
      const cap = (T.vh() * (parseFloat(cs.getPropertyValue("--tall")) || 0.5)) / this.lines.length;
      this.lines.forEach((l) => {
        const mid = l.ch.reduce((a, c) => a + this.adv(c, 0.22), 0);
        const max = l.ch.reduce((a, c) => a + c.w[2], 0);
        l.S = Math.min(cap * 1.4, Math.max(Math.min(cap, W / mid), W / max)); l.ln.style.fontSize = l.S.toFixed(1) + "px";
      });
    }
    lay(dt) {
      const e = 1 - Math.pow(1 - this.open, 4), near = T.fine && performance.now() - T.ptr.t < 4000;
      this.lines.forEach((l) => {
        const r = near ? l.ln.getBoundingClientRect() : null, W = this.W * lerp(0.5, 1, e);
        const reach = r ? clamp(1 - Math.max(0, Math.abs(T.ptr.y - (r.top + r.height / 2)) - r.height * 0.5) / 160, 0, 1) : 0;
        let x = 0;
        l.ch.forEach((c) => {
          const w = this.adv(c, c.t ?? 0.22) * l.S, d = r ? (T.ptr.x - r.left - x - w / 2) / (this.W * 0.13) : 9; x += w;
          c.k = lerp(c.k, reach * Math.exp(-d * d) * 0.75, dt ? 1 - Math.pow(0.002, dt) : 1);
        });
        let a = -1, b = 1;
        for (let i = 0; i < 14; i++) { const m = (a + b) / 2, s = l.ch.reduce((q, c) => q + this.adv(c, clamp(m + c.k, 0, 1)), 0) * l.S; if (s > W) b = m; else a = m; }
        l.ch.forEach((c) => { c.t = clamp((a + b) / 2 + c.k, 0, 1); const v = (50 + c.t * 100).toFixed(1); if (v !== c.v) { c.v = v; c.s.style.fontVariationSettings = `"wdth" ${v}`; } });
      });
    }
    tick(dt) { this.open = Math.min(1, this.open + dt / 0.9); this.lay(dt); }
  }

  /* ---------- video: partono quando si vedono, una pausa manuale resta tale ---------- */
  const VIMEO = "https://player.vimeo.com", byScroll = new WeakSet();
  const say = (f, method, value) => f.contentWindow?.postMessage({ method, value }, VIMEO);
  function trailer(f, on) {
    f.toggleAttribute("data-visible", on);
    if (!f.inert && !f.hasAttribute("data-paused")) say(f, on ? "play" : "pause");
  }
  addEventListener("message", (e) => { // finché il lettore non risponde resta la copertina con il link
    if (e.origin !== VIMEO) return;
    const f = $("iframe[data-vimeo]"); if (!f || e.source !== f.contentWindow) return;
    let m = e.data; if (typeof m === "string") { try { m = JSON.parse(m); } catch { return; } }
    const on = f.hasAttribute("data-visible");
    if (m?.event === "ready") { f.inert = false; for (const n of ["play", "pause", "ended"]) say(f, "addEventListener", n); if (!on) say(f, "pause"); }
    else if (m?.event === "play") { f.removeAttribute("data-paused"); if (!on) say(f, "pause"); }
    else if (m?.event === "ended" || (m?.event === "pause" && on)) f.setAttribute("data-paused", "");
  });
  document.addEventListener("click", (e) => { // Vimeo si carica solo se si preme: prima, nessun contatto e nessun cookie
    const a = e.target.closest("[data-trailer]"), f = a?.previousElementSibling; if (!f || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (!f.hasAttribute("src")) { f.src = f.dataset.vimeo; f.asked = performance.now(); a.classList.add("is-loading"); setTimeout(() => a.classList.remove("is-loading"), 5000); }
    else if (performance.now() - f.asked > 5000) return; // il lettore non risponde: il link porta a Swiss Films
    e.preventDefault();
  });
  const halt = (v) => { if (v.matches("iframe")) return trailer(v, false); if (!v.paused) { byScroll.add(v); v.pause(); } };
  const watch = new IntersectionObserver((es) => es.forEach(({ target: v, intersectionRatio: q }) => {
    if (q < 0.1) return halt(v);
    if (v.matches("iframe")) return trailer(v, true);
    if (T.calm || !v.paused || v.ended || (v.played.length && !byScroll.has(v))) return;
    byScroll.delete(v); v.play().catch(() => {});
  }), { threshold: 0.1 });
  let media = [];
  function videos(on) { watch.disconnect(); watch.takeRecords(); media.forEach(halt); media = on ? $$(".g video, .g iframe[data-vimeo]") : []; media.forEach((v) => watch.observe(v)); }

  /* ---------- immagini a tutto schermo ---------- */
  const WORDS = {
    it: { box: "Immagini del lavoro", close: "Chiudi", out: "Riduci", prev: "Immagine precedente", next: "Immagine successiva" },
    en: { box: "Project images", close: "Close", out: "Zoom out", prev: "Previous image", next: "Next image" },
  };
  const word = (k) => WORDS[document.documentElement.lang === "en" ? "en" : "it"][k];
  const box = document.createElement("dialog"); box.className = "box";
  box.innerHTML = `<div class="box__bar"><button type="button" data-x autofocus></button><span data-t aria-live="polite"></span><button type="button" data-z aria-pressed="false">Zoom</button><span data-n><button type="button" data-p>←</button><button type="button" data-s>→</button></span></div><div class="box__stage"><img alt="" /></div>`;
  document.body.appendChild(box);
  const im = $("img", box), stage = $(".box__stage", box), zb = $("[data-z]", box); let set = [], at = 0;
  const zoom = (on) => { stage.classList.toggle("is-zoomed", on); zb.setAttribute("aria-pressed", String(on)); zb.textContent = on ? word("out") : "Zoom"; stage.scrollTo(0, 0); };
  function step(d) {
    at = (at + d + set.length) % set.length; const f = set[at]; zoom(false);
    im.classList.toggle("is-page", !!f.dataset.series); im.src = f.dataset.full; im.alt = $("img", f).alt;
    if (!T.calm && d) im.animate([{ transform: `translateX(${d * 40}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 320, easing: "cubic-bezier(.2,.9,.2,1)" });
    $("[data-t]", box).textContent = $("figcaption", f)?.textContent || im.alt;
  }
  function show(f) { set = $$(".m--img").filter((x) => x.dataset.series === f.dataset.series); at = set.indexOf(f); $("[data-n]", box).hidden = set.length < 2; step(0); box.showModal(); videos(false); }
  const toggle = (e) => {
    if (zb.hidden) return;
    const r = im.getBoundingClientRect(), on = !stage.classList.contains("is-zoomed"); zoom(on);
    if (on && e.target === im) stage.scrollTo(((e.clientX - r.left) / r.width) * im.width - stage.clientWidth / 2, ((e.clientY - r.top) / r.height) * im.height - stage.clientHeight / 2);
  };
  const fits = () => { if (!box.open || stage.classList.contains("is-zoomed")) return; const f = im.width >= im.naturalWidth; zb.hidden = f; im.classList.toggle("fits", f); };
  im.addEventListener("load", fits); new ResizeObserver(fits).observe(im); im.addEventListener("click", toggle); zb.addEventListener("click", toggle);
  $("[data-p]", box).addEventListener("click", () => step(-1)); $("[data-s]", box).addEventListener("click", () => step(1)); $("[data-x]", box).addEventListener("click", () => box.close());
  stage.addEventListener("click", (e) => { if (e.target === stage) box.close(); });
  box.addEventListener("close", () => { im.removeAttribute("src"); set = []; videos(true); });
  box.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
  document.addEventListener("visibilitychange", () => videos(!document.hidden && !box.open));

  /* ---------- quello che succede in ogni pagina ---------- */
  let page = null;
  function start() {
    box.setAttribute("aria-label", word("box")); $("[data-x]", box).textContent = word("close"); $("[data-p]", box).setAttribute("aria-label", word("prev")); $("[data-s]", box).setAttribute("aria-label", word("next"));
    page?.abort(); page = new AbortController();
    const signal = page.signal, main = $("#main");
    const stages = $$(".stage").map((el) => new T.Stage(el, signal));
    $$("[data-hero]", main).forEach((el) => new T.Hero(el, signal));
    $$("[data-bars]", main).forEach((el) => new T.Bars(el, signal, stages));
    $$("[data-stretch]", main).forEach((el) => new Stretch(el, signal));
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px" });
    $$("[data-in]", main).forEach((el) => io.observe(el)); signal.addEventListener("abort", () => io.disconnect());
    videos(true);

    const of = (sel) => stages.find((s) => s.el.matches(sel));
    const tina = of("[data-tina]");
    if (tina) { tina.el.addEventListener("actor:in", () => setTimeout(() => tina.actor.wave(2.2), 650), { signal }); tina.el.addEventListener("actor:tap", () => tina.actor.cheer(1.6), { signal }); }
    $$("[data-copy]", main).forEach((b) => b.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(b.dataset.copy); b.dataset.label ??= b.textContent; b.textContent = b.dataset.done; const g = of("[data-greeter]"); if (g) g.actor.hop(3); setTimeout(() => (b.textContent = b.dataset.label), 1800); }
      catch { location.href = "mailto:" + b.dataset.copy; }
    }, { signal }));
    main.addEventListener("click", (e) => {
      const read = e.target.closest("[data-read]"), f = read ? $(".m--img", read.parentNode.nextElementSibling) : e.target.closest(".m--img button")?.parentNode;
      if (f) show(f);
    }, { signal });
    $$("[data-drag]", main).forEach((el) => drag(el, signal));
  }
  // fila di foto: si trascina col mouse e continua per inerzia (col dito scorre da sola)
  function drag(el, signal) {
    let x = 0, v = 0, down = false;
    const glide = (dt) => { if (down) return; el.scrollLeft -= v * dt; v *= Math.pow(0.04, dt); if (Math.abs(v) < 8) T.stop(glide); };
    el.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; x = e.clientX; v = 0; el.setPointerCapture(e.pointerId); el.classList.add("is-held"); }, { signal });
    el.addEventListener("pointermove", (e) => { if (!down) return; el.scrollLeft -= e.clientX - x; x = e.clientX; v = T.ptr.vx; }, { signal });
    const up = () => { if (!down) return; down = false; el.classList.remove("is-held"); if (!T.calm && performance.now() - T.ptr.t < 60) T.run(glide); };
    el.addEventListener("pointerup", up, { signal }); el.addEventListener("pointercancel", up, { signal }); signal.addEventListener("abort", () => T.stop(glide));
  }

  /* ---------- navigazione in alto ---------- */
  const nav = $("[data-nav]"), meta = $('meta[name="theme-color"]'); let lastY = scrollY;
  // la barra del browser prende il colore della pagina, o il bianco quando si è scesi
  T.tint = () => { const c = nav.classList.contains("is-past") ? "#ffffff" : getComputedStyle(document.body).getPropertyValue("--c").trim(); if (meta.content !== c) meta.content = c; };
  function onScroll() {
    const y = scrollY, p = document.body.dataset.page, line = p === "home" ? innerHeight * 0.7 : 40;
    nav.classList.toggle("is-past", y > line); T.tint();
    document.body.classList.toggle("is-down", y > line && !$("[data-foot]").hidden); // più giù la pagina è bianca
    if (y > 160 && y > lastY + 4) nav.classList.add("is-away"); else if (y < lastY - 4 || y <= 160) nav.classList.remove("is-away");
    // col dito, nella copertina il menu sta solo in cima: più giù passerebbe sopra le frasi e il nome
    if (!T.fine && p === "home" && y > 12 && y <= line) nav.classList.add("is-away");
    // al computer i filtri dei lavori stanno in cima alla sezione: lì il menu si toglie di mezzo
    const top = T.fine && p === "home" && innerWidth >= 760 ? $("[data-bars]").getBoundingClientRect().top : 1e4;
    if (top < 50 && top > -60) nav.classList.add("is-away");
    lastY = y;
  }
  addEventListener("scroll", onScroll, { passive: true });
  nav.addEventListener("focusin", () => nav.classList.remove("is-away"));

  /* ---------- passaggi fra le pagine ----------
     Il colore della pagina nuova sale come un'onda; dalle barre, è la barra stessa che si apre. */
  const veil = document.createElement("div"); veil.className = "veil"; veil.hidden = true; veil.setAttribute("aria-hidden", "true");
  veil.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path /></svg><i></i>`; document.body.appendChild(veil);
  const wavePath = $("path", veil), pane = $("i", veil);
  function rise(color) {
    veil.hidden = false; pane.style.display = "none"; wavePath.setAttribute("fill", color); wavePath.setAttribute("d", "");
    if (T.calm) { wavePath.setAttribute("d", "M0 0H100V100H0Z"); return Promise.resolve(); }
    return new Promise((ok) => {
      let p = 0; const safety = setTimeout(() => { p = 1; T.stop(f); ok(); }, 1100);
      const f = (dt) => {
        p = Math.min(1, p + dt / 0.62); const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2, A = Math.sin(p * Math.PI) * 13;
        let d = "M0 100"; for (let i = 0; i <= 28; i++) { const x = i / 28; d += `L${(x * 100).toFixed(2)} ${(100 - e * 108 + 4 * (1 - e) + Math.sin(x * 6.3 * (innerWidth > 760 ? 1.1 : 0.7) + p * 6) * A).toFixed(2)}`; }
        wavePath.setAttribute("d", d + "L100 100Z");
        if (p >= 1) { clearTimeout(safety); T.stop(f); ok(); }
      };
      T.run(f);
    });
  }
  async function unfold(color, r) {
    veil.hidden = false; wavePath.setAttribute("d", ""); pane.style.display = "block"; pane.style.background = color;
    if (T.calm) { pane.style.inset = "0"; return; }
    const from = `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px)`;
    const a = pane.animate([{ clipPath: from, opacity: 0 }, { clipPath: from, opacity: 1, offset: 0.22 }, { clipPath: "inset(0px 0px 0px 0px)", opacity: 1 }], { duration: 620, easing: "cubic-bezier(.7,0,.15,1)", fill: "both" });
    await Promise.race([a.finished, wait(900)]);
  }
  const cache = new Map();
  const pull = (url) => { const u = url.split("#")[0]; if (!cache.has(u)) cache.set(u, fetch(u).then((r) => { if (!r.ok) throw r.status; return r.text(); }).catch((e) => { cache.delete(u); throw e; })); return cache.get(u); };
  let busy = false, shown = location.pathname;
  async function go(url, { push = true, from = null, y = 0 } = {}) {
    if (busy) return; busy = true;
    const guess = from?.color;
    try {
      const got = pull(url).then((h) => new DOMParser().parseFromString(h, "text/html"));
      let doc; const run = from ? unfold(guess, from.rect) : got.then((d) => rise(d.body.dataset.color));
      [doc] = await Promise.all([got, run]);
      if (!$("#main", doc)) throw 0;
      if (push) { history.replaceState({ ...(history.state || {}), y: scrollY }, ""); history.pushState({}, "", url); }
      // gli indirizzi relativi della pagina nuova valgono rispetto al suo percorso
      for (const a of ["href", "src", "poster", "data-src", "data-full"]) $$(`[${a}]`, doc.body).forEach((n) => { const v = n.getAttribute(a); if (v && !/^(#|mailto:|tel:|data:)/.test(v)) n.setAttribute(a, new URL(v, url.split("#")[0]).href); });
      page?.abort(); videos(false); if (box.open) box.close();
      $("#main").replaceWith(document.adoptNode($("#main", doc)));
      $("[data-foot]").replaceWith(document.adoptNode($("[data-foot]", doc)));
      $("nav", nav).replaceWith(document.adoptNode($("[data-nav] nav", doc)));
      $(".nav__brand", nav).href = $(".nav__brand", doc).href;
      Object.assign(document.body.dataset, { page: doc.body.dataset.page, color: doc.body.dataset.color }); document.body.setAttribute("style", doc.body.getAttribute("style"));
      document.documentElement.lang = doc.documentElement.lang; $(".skip").textContent = $(".skip", doc).textContent;
      document.title = doc.title; shown = new URL(url).pathname;
      for (const s of ['meta[name="theme-color"]', 'meta[name="description"]']) $(s)?.setAttribute("content", $(s, doc)?.getAttribute("content") || "");
      $('link[rel="canonical"]').href = $('link[rel="canonical"]', doc).href;
      const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      scrollTo({ top: target && !y ? target.getBoundingClientRect().top + scrollY : y, behavior: "instant" });
      start(); lastY = scrollY; onScroll(); $("#main").focus({ preventScroll: true });
      if (!T.calm) await veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: "ease-out" }).finished;
      veil.hidden = true; pane.getAnimations().forEach((a) => a.cancel());
    } catch (e) { location.href = url; return; }
    busy = false;
    if (location.pathname !== shown) go(location.href, { push: false, y: history.state?.y || 0 }); // «indietro» premuto durante il passaggio
  }
  const inside = (a) => a && a.origin === location.origin && !a.target && !a.hasAttribute("download") && a.pathname.startsWith(new URL(T.root).pathname);
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]"); if (!inside(a) || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    if (a.classList.contains("skip")) return;
    const same = a.pathname.replace(/index\.html$/, "") === location.pathname.replace(/index\.html$/, "");
    e.preventDefault();
    if (same) {
      const t = a.hash ? document.getElementById(a.hash.slice(1)) : null;
      scrollTo({ top: t ? t.getBoundingClientRect().top + scrollY : 0, behavior: T.calm ? "auto" : "smooth" });
      if (a.hash !== location.hash) history.replaceState(history.state, "", a.hash || location.pathname);
      return;
    }
    if (a.dataset.lang != null) return void go(a.href, { y: scrollY }); // cambio di lingua: si resta allo stesso punto della pagina
    const card = a.closest(".bar, .next");
    go(a.href, { from: card ? { color: getComputedStyle(card).getPropertyValue("--c").trim(), rect: card.getBoundingClientRect() } : null });
  });
  const warm = (e) => { const a = e.target.closest?.("a[href]"); if (inside(a) && a.pathname !== location.pathname) pull(a.href).catch(() => {}); };
  document.addEventListener("pointerover", warm, { passive: true }); document.addEventListener("focusin", warm);
  let path = location.pathname;
  addEventListener("popstate", (e) => { if (location.pathname === path) return; path = location.pathname; go(location.href, { push: false, y: e.state?.y || 0 }); });
  const keep = history.pushState; history.pushState = function (...a) { keep.apply(this, a); path = location.pathname; };

  start(); onScroll();
  if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
})();
