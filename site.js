/* Tout ce qui bouge sur le site : le rouleau qui descend, l'avant et après, la carte, les formulaires.
   Sans ce fichier, les pages restent complètes et lisibles. La page descend toujours normalement : rien n'arrête le défilement. */
(() => {
  const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const racine = document.documentElement, calme = matchMedia("(prefers-reduced-motion:reduce)").matches, borne = (v, a, b) => Math.min(b, Math.max(a, v));
  const chemin = (n) => "/cg-habitat/img/decor/" + n + ".webp"; // le dossier des décors, le même pour toutes les pages
  const voit = (l, f, o) => { const i = new IntersectionObserver((x) => x.forEach((e) => { if (e.isIntersecting) { i.unobserve(e.target); f(e.target); } }), o); [].concat(l).forEach((e) => e && i.observe(e)); };

  /* ---------- en-tête : le menu des travaux, et le menu du téléphone ---------- */
  const tete = $(".tete");
  if (tete) {
    const b = $(".liens button", tete), v = $(".volet", tete), met = (o) => { v.hidden = !o; b.setAttribute("aria-expanded", o); };
    b.onclick = () => met(v.hidden);
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !v.hidden) { met(false); b.focus(); } });
    addEventListener("pointerdown", (e) => { if (!v.hidden && !tete.contains(e.target)) met(false); });
    const m = $(".menu"), o = $(".burger", tete);
    const ferme = () => { m.classList.remove("la"); o.setAttribute("aria-expanded", false); setTimeout(() => m.open && !m.classList.contains("la") && m.close(), calme ? 0 : 400); };
    o.onclick = () => { m.showModal(); o.setAttribute("aria-expanded", true); $(".burger", m).focus({ preventScroll: true }); requestAnimationFrame(() => requestAnimationFrame(() => m.classList.add("la"))); };
    m.addEventListener("cancel", (e) => { e.preventDefault(); ferme(); });
    m.addEventListener("click", (e) => { if (e.target.closest(".burger")) ferme(); else if (e.target.closest("a")) setTimeout(ferme, 60); });
  }

  /* ---------- barre d'appel : toujours là, sauf pendant qu'on écrit ---------- */
  const barre = $(".barre");
  if (barre) { const vus = new Set(), io = new IntersectionObserver((l) => { l.forEach((e) => vus[e.isIntersecting ? "add" : "delete"](e.target)); barre.classList.toggle("tot", vus.size > 0); }); $$("form.devis [type=submit]").forEach((b) => io.observe(b)); const maj = (e) => barre.classList.toggle("non", e.type === "focusin" && e.target.matches("input:not([type=checkbox]),textarea")); addEventListener("focusin", maj); addEventListener("focusout", maj); }

  /* ---------- le rouleau qui peint une image : il descend, se décale, remonte. o : n passes, de x0 à x1 et de y0 à y1 (parts de la zone), ms par passe, reste : passes laissées à faire ---------- */
  const peindre = (z, o) => new Promise((fini) => {
    const C = $(".pc", z), R = $(".pr", z), W = z.offsetWidth, H = z.offsetHeight, X = o.x0 * W, l = (o.x1 * W - X) / o.n, A = o.y0 * H, B = o.y1 * H, N = o.n - (o.reste || 0), r = (x, y, w, h) => `M${x.toFixed(1)} ${y.toFixed(1)}h${w.toFixed(1)}v${h.toFixed(1)}h${(-w).toFixed(1)}z`, doux = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
    const base = (X > 0 ? r(0, 0, X + 1, H) : "") + (A > 0 ? r(0, 0, W, A + 1) : ""); z.style.setProperty("--l", l + "px"); z.classList.add("peint-la"); let t0;
    const image = (n) => {
      t0 ??= n; const t = Math.min(N - 0.0001, (n - t0) / o.ms), k = Math.floor(t), f = t - k, bas = k % 2 === 0, d = k ? Math.min(1, f / 0.16) : 1, g = doux(k ? borne((f - 0.16) / 0.84, 0, 1) : f), y = bas ? A + (B - A) * g : B - (B - A) * g; let c = base;
      for (let i = 0; i < k; i++) c += r(X + i * l, A, l + 1, H - A);
      if (d === 1) c += bas ? r(X + k * l, A, l + 1, y - A) : r(X + k * l, y, l + 1, H - y);
      C.style.clipPath = `path("${c || "M0 0z"}")`; R.style.transform = `translate(${(X + (k + 0.5 - (1 - doux(d))) * l).toFixed(1)}px,${y.toFixed(1)}px)`;
      if (n - t0 < N * o.ms) return requestAnimationFrame(image);
      z.classList.add("fait"); C.style.clipPath = ""; if (!o.garde) z.classList.remove("peint-la"); fini();
    };
    requestAnimationFrame(image);
  });
  const pretes = (z) => Promise.all($$("img", z).map((x) => { x.loading = "eager"; return x.decode().catch(() => {}); })), grand0 = innerWidth >= 1000;
  voit($$(".titre,.passes,.methode li,.route"), (e) => e.classList.add("vu"), { rootMargin: "0px 0px -12% 0px" });
  if (!calme) {
    /* le film du haut de page : un vrai chantier se fait repeindre, puis le suivant prend sa place */
    $$("[data-film]").forEach((z) => { const T = JSON.parse(z.dataset.film), A = $(".av", z), C = $(".pc", z), R = $(".pr", z), dort = (t) => new Promise((r) => setTimeout(r, t)); let vu = true; new IntersectionObserver(([e]) => (vu = e.isIntersecting)).observe(z);
      const charge = (im, src) => { im.src = src; return im.decode().catch(() => {}); };
      (async () => { await pretes(z); for (let i = 0; ; i = (i + 1) % T.length) { if (i || z.classList.contains("fait")) { const p = "/cg-habitat/photos/" + T[i].cle; await charge(A, p + "-avant.webp"); C.style.opacity = 0; await dort(650); C.style.clipPath = 'path("M0 0z")'; z.classList.remove("fait"); ($("figcaption span", z) || $("figcaption", z)).textContent = T[i].nom; await Promise.all([charge(C, p + "-apres.webp"), charge(R, chemin("rouleau" + T[i].rl))]); C.style.opacity = 1; await dort(900); } else await dort(350); await peindre(z, { n: 3, x0: 0, x1: 1, y0: 0, y1: 1, ms: 900 }); await dort(2600); while (!vu) await dort(400); } })(); });
    $$("[data-piece]").forEach((z) => pretes(z).then(() => peindre(z, grand0 ? { n: 3, x0: 0.64, x1: 1, y0: 0, y1: 0.8, ms: 850 } : { n: 3, x0: 0, x1: 1, y0: 0.52, y1: 0.7, ms: 700 })));
    /* les travaux, sur ordinateur : les photos se suivent, la souris choisit */
    $$("[data-visite]").forEach((z) => { const L = $$(".tr-l li", z), P = $$(".tr-pin", z); let i = 0, vu = false, libre = true; const va = (k) => { i = k; L.forEach((l, n) => l.classList.toggle("la", n === k)); P.forEach((l, n) => l.classList.toggle("la", n === k)); }; P.forEach((l, k) => { l.onmouseenter = () => { libre = false; va(k); }; l.onmouseleave = () => (libre = true); }); new IntersectionObserver(([e]) => (vu = e.isIntersecting), { threshold: 0.3 }).observe(z); setInterval(() => vu && libre && va((i + 1) % L.length), 2800); L.forEach((l, k) => { l.onmouseenter = () => { libre = false; va(k); }; l.onmouseleave = () => (libre = true); }); });
    voit($$("[data-repeint]"), (z) => pretes(z).then(() => peindre(z, { n: 2, x0: 0, x1: 1, y0: 0, y1: 1, ms: 1150 })), { threshold: 0.4 });
    voit($$("[data-plafond]"), (z) => pretes(z).then(() => { const x0 = 0, x1 = 1; z.style.setProperty("--reste", (1 - x0 - ((x1 - x0) * 3) / 4) * 100 + "%"); peindre(z, { n: 4, x0, x1, y0: 0, y1: 0.78, ms: 1100, reste: 1, garde: true }); }), { threshold: 0.45 });
  }
  /* le salon : le rouleau pose les couleurs l'une après l'autre. Si on en touche une, il pose celle-là et s'arrête là */
  $$("[data-salon]").forEach((z) => { const T = JSON.parse(z.dataset.salon), L = $$(".co-l button"), C = $(".pc", z), R = $(".pr", z); let i = 0, vu = false, joue = false, veut = null, main = false;
    const pose = async (n) => { if (joue) return void (veut = n); joue = true; i = n; const [nom, c, rl] = T[i]; L.forEach((x, k) => x.setAttribute("aria-pressed", k === i)); $(".co-q").textContent = nom; if (!calme) { R.src = chemin("rouleau" + rl); await R.decode().catch(() => {}); C.style.background = c; await peindre(z, { n: 5, x0: 0, x1: 1, y0: 0, y1: 0.66, ms: main ? 330 : 520 }); } z.style.background = c; C.style.background = "none"; joue = false; if (veut !== null) { const v = veut; veut = null; pose(v); } else if (!main) setTimeout(suite, 2400); };
    const suite = () => { if (vu && !main && !joue && !calme) pose((i + 1) % T.length); };
    L.forEach((b, k) => (b.onclick = () => { main = true; pose(k); })); new IntersectionObserver(([e]) => { vu = e.isIntersecting; if (vu) pretes(z).then(() => setTimeout(suite, 900)); }, { threshold: 0.4 }).observe(z); });

  /* ---------- le rouleau : son tracé est calculé une seule fois, d'après la vraie place des blocs. Il tourne entre deux parties, passe derrière les fiches, et ne passe jamais sous un texte posé sur le mur ---------- */
  /* les questions : une seule ouverte à la fois, et la liste garde la hauteur de la plus longue réponse. La page ne change jamais de hauteur : le rouleau ne bouge pas. */
  $$(".fq-l").forEach((l) => { const D = $$("details", l).filter((d) => getComputedStyle(d).display !== "none");
    const regle = () => { const o = D.find((d) => d.open); l.style.minHeight = ""; D.forEach((d) => (d.open = false)); const h0 = l.offsetHeight; let m = 0; D.forEach((d) => { d.open = true; m = Math.max(m, l.offsetHeight - h0); d.open = false; }); if (o) o.open = true; l.style.minHeight = h0 + m + "px"; };
    regle(); document.fonts && document.fonts.ready.then(regle); let w = innerWidth; addEventListener("resize", () => { if (innerWidth !== w) { w = innerWidth; regle(); } });
    D.forEach((d) => d.addEventListener("toggle", () => { if (d.open) D.forEach((x) => x !== d && x.open && (x.open = false)); })); });
  const voie = $(".voie");
  if (voie) {
    const svg = $("svg", voie), G = $$(".voie-g", voie), S = $(".voie-s", voie), img = $(".rouleau", voie), pose = $(".pose"); let vieux = "", mvt = [], suit = null;
    const trace = () => {
      const o = voie.getBoundingClientRect(), W = o.width, H = o.height, V = o.top + scrollY, grand = innerWidth >= 1000, p = img.offsetWidth / 1.6556, A = parseFloat(getComputedStyle(S).top), base = pose ? Math.round(pose.getBoundingClientRect().top - o.top) : A;
      const cle = [W, H, base, A].map(Math.round).join(); if (cle === vieux || !p) return; vieux = cle; voie.style.setProperty("--base", base + "px"); $(".voie-p", voie).style.clipPath = `inset(${base + 7}px 0 0)`; // le cache ne mord jamais sur le haut de page
      const R = W - parseFloat(getComputedStyle($(".in", $("main"))).paddingLeft) - p / 2 - (grand ? 0 : 9);
      /* les textes posés à même le mur, ligne par ligne */
      const murs = []; $$("main :is(h2,.surmur,.zo-p,.fq-a,.cherche label,.pa-m,.h-act .bts .bt,.atouts picture,.ap-t p,.co-t p,.co-q,.qr-t p,.qr-t a,.faits li,.eventail li,.puces a,.co-g>.bt,.ap-lien,.dehors-t *,.tr-t p,.hm-v figcaption,.qui-p figcaption,.hm-b>p,.tr-l a)").forEach((e) => { if (e.closest(".fiche,.dehors,.degat,.qui,.dm,.fq,.opaque") && !e.matches(".faits li")) return; const g = document.createRange(); g.selectNodeContents(e); [...(e.matches("li,a,picture,.surmur") ? [e.getBoundingClientRect()] : g.getClientRects())].forEach((r) => r.width && murs.push([r.left - o.left - 10, r.right - o.left + 10, r.top - o.top - 6, r.bottom - o.top + 6])); });
      /* de grandes courbes régulières : à droite à la hauteur de chaque titre, puis un large passage vers la gauche derrière les fiches. Jamais de coude : la pente est limitée partout */
      const V2 = [], cos = (u) => (1 + Math.cos(Math.PI * Math.min(1, Math.abs(u)))) / 2, X = (y, l) => { let x = R; for (const v of l) if (y > v.y - v.h && y < v.y + v.d) x -= v.a * cos(y < v.y ? (y - v.y) / v.h : (y - v.y) / v.d); return x; };
      const libre = (v) => murs.every(([g, d, h, b]) => { if (b < v.y - v.h || h > v.y + v.d) return true; for (let y = Math.max(h, v.y - v.h); y <= Math.min(b, v.y + v.d); y += 8) { const x = X(y, [v]), k = (X(y + 2, [v]) - X(y - 2, [v])) / 4, m = (p / 2) * Math.hypot(1, k) + 16; if (x - m < d && x + m > g && R - x > 8) return false; } return true; });
      if (!calme) {
        const D = [base]; $$("main h2").forEach((e) => { if (e.closest(".fiche,.dehors,.degat,.qui,.dm,.fq,.opaque")) return; const r = e.getBoundingClientRect(), y = (r.top + r.bottom) / 2 - o.top; if (r.height && y - D[D.length - 1] > 260) D.push(y); }); const de0 = $(".dehors"); if (de0) { D.push(de0.getBoundingClientRect().top - o.top + 40); D.sort((a, b) => a - b); } if (H - D[D.length - 1] > 260) D.push(H - 120);
        const PENTE = grand ? 0.48 : 0.42, large = grand ? Math.min(W * 0.42, 560) : R - p * 0.6, pas = grand ? 1500 : 1200;
        for (let i = 1; i < D.length; i++) { const n = Math.max(1, Math.round((D[i] - D[i - 1]) / pas)), L = (D[i] - D[i - 1]) / n;
          for (let k = 0; k < n; k++) { const a0 = D[i - 1] + k * L; let best = null;
            for (const q of [1, 0.72, 0.5]) for (const f of [0.5, 0.42, 0.58, 0.34, 0.66, 0.28, 0.72]) { const h = Math.min(L * f, (L * q) / 2 / (q === 1 ? Math.min(f, 1 - f) * 2 : 1) * (q === 1 ? 9 : 1)), d = q === 1 ? L - h : Math.min(h, L - L * f); if (Math.min(h, d) < 230) continue; const haut = Math.min((Math.min(h, d) * 2 * PENTE) / Math.PI, large); for (let a = haut; a > 24 && (!best || a > best.a * 1.12); a -= 10) { const v = { y: a0 + L * f, h, d, a }; if (libre(v)) { best = v; break; } } }
            if (best) V2.push(best); } }
      }
      /* le tracé est relevé tous les 4 px puis lissé trois fois : la pente change petit à petit, le rouleau ne tourne jamais d'un coup */
      const PAS = 4, Y0 = base - 200, N = Math.ceil((H + 400 - Y0) / PAS); let C = Float64Array.from({ length: N }, (_, i) => X(Y0 + i * PAS, V2));
      for (let t = 0; t < 3; t++) { const s = new Float64Array(N + 1), n = C.length, r = 11; for (let i = 0; i < n; i++) s[i + 1] = s[i] + C[i]; C = C.map((_, i) => { const a = Math.max(0, i - r), b = Math.min(n - 1, i + r); return (s[b + 1] - s[a]) / (b - a + 1); }); }
      const x = (y) => { const u = borne((y - Y0) / PAS, 0, N - 1.001), i = Math.floor(u); return C[i] + (C[i + 1] - C[i]) * (u - i); }, pente = (y) => (x(y + 8) - x(y - 8)) / 16;
      /* la bande : ses bords sont ceux d'un vrai coup de rouleau (relevés sur la bande peinte), son grain est celui de la peinture */
      const BG = "JOHOKGKLLJKKMHKQKIHLKKIJNLNJGLOLLKNRQRQOQPKNOMOUURIINQRVRJKPONQRSRLIMPPPKJLNNPLJKMOJJJNRLJMLIKILPOJJIIILLJSQLNQUQLOOQROKMPVWWWSMOPMORWVRPNMPLJHIMMMMPPOPQOQKKHNNMOMKIIKNNQJNOJNPKMJKRPSOUVTQRSQUQQLHKPOP", BD = "RPOJKMRSTPMONQQMMMMLJJGFHF??@CC?DHLKHOJKBANMMIFFKKOPOOPMJLEGIHFKNMLKNONRQUPNOKILOSQIJMPPPMMPPPOMONNNQOMJFNMMJDJGJLMMLIHNKJLOKJILMNMMMJKLKNMMLPNPPLJLJJKJKKJHHFDLGKJHFHIEHKJIDFKNFKNJKIHFFHKMKJKKPNRPPRRO", pas = p * 0.0171, cote = (b, c) => { const o = []; for (let y = base, n = 0; y < H + 20; y += pas, n++) { const k = pente(y), q = Math.hypot(1, k), e = (c * p) / 2 + ((b.charCodeAt(n % 200) - 77) / 1000) * p; o.push((x(y) + e / q).toFixed(1) + " " + (y - (e * k) / q).toFixed(1)); } return o; };
      const d = "M" + cote(BG, -1).concat(cote(BD, 1).reverse()).join("L") + "z", gr = chemin("grain"), gl = p * 0.68, gh = gl * (976 / 208);
      svg.setAttribute("width", W); svg.setAttribute("height", H); svg.innerHTML = `<defs><pattern id="grain" width="${gl}" height="${gh}" patternUnits="userSpaceOnUse"><image href="${gr}" width="${gl}" height="${gh}" preserveAspectRatio="none"/></pattern></defs><path d="${d}" style="fill:var(--teinte)"/><path d="${d}" fill="url(#grain)"/>`;
      /* le virage : de côté et penché comme le tracé */
      const etat = (y) => `translateX(${x(y).toFixed(2)}px) rotate(${(-Math.atan(pente(y))).toFixed(4)}rad)`, max = document.documentElement.scrollHeight - document.documentElement.clientHeight, de = (s) => borne(s - V + A, base, H);
      mvt.forEach((m) => m.cancel()); mvt = []; if (suit) removeEventListener("scroll", suit); suit = null;
      if ("ScrollTimeline" in window && max > 0) { const n = Math.min(900, Math.ceil(max / 14)), K = []; for (let i = 0; i <= n; i++) K.push({ transform: etat(de((i / n) * max)) }); const tl = new ScrollTimeline({ source: document.documentElement }); mvt = G.map((g) => g.animate(K, { fill: "both", easing: "linear", timeline: tl })); }
      else { let q = 0; const f = () => { q = 0; const e = etat(de(scrollY)); G.forEach((g) => (g.style.transform = e)); }; suit = () => { if (!q) q = requestAnimationFrame(f); }; f(); addEventListener("scroll", suit, { passive: true }); }
      voie.classList.add("pret");
    };
    trace(); let q; const refait = () => { clearTimeout(q); q = setTimeout(trace, 60); }; addEventListener("resize", refait); new ResizeObserver(refait).observe($("main")); addEventListener("load", refait); if (document.fonts) document.fonts.ready.then(refait);
  }

  /* ---------- les photos : chargées et préparées à l'avance, dans l'ordre de la page, trois à la fois. Quand on arrive dessus, elles sont déjà là ---------- */
  { const L = $$("img[loading=lazy]"); let k = 0; const va = () => { const e = L[k++]; if (!e) return; e.loading = "eager"; e.decode().catch(() => {}).then(va); }; const part = () => { va(); va(); va(); }; if (document.readyState === "complete") part(); else addEventListener("load", part); }

  /* ---------- le pistolet : il balaie le mur de haut en bas et la peinture se dépose là où il vise. Ensuite, à chaque passage ou si on le touche, il redonne un coup ---------- */
  const spray = $("[data-airless]");
  if (spray && calme) spray.classList.add("peint");
  else if (spray) {
    const A = $(".airless", spray), pret = Promise.all($$("img", A).map((x) => { x.loading = "eager"; return x.decode().catch(() => {}); })); let fait = false, joue = false;
    const HAUT = 90, doux = (t) => t * t * (3 - 2 * t), grand = () => innerWidth >= 1000;
    /* l'angle du pistolet pendant le geste : il lève la buse, descend, remonte, redescend, puis se repose */
    const T = [0, 0.12, 0.42, 0.68, 0.88, 1], angle = (t, k) => { const N = grand() ? [0, -15, 13, -7, 9, 0] : [0, -13, 40, 4, 34, 0]; let i = 1; while (i < T.length - 1 && t > T[i]) i++; return k * (N[i - 1] + (N[i] - N[i - 1]) * doux(borne((t - T[i - 1]) / (T[i] - T[i - 1]), 0, 1))); };
    const gouttes = () => Array.from({ length: 6 }, () => { const c = document.createElement("canvas"), n = 180; c.width = c.height = n; const g = c.getContext("2d"); for (let i = 0; i < 1500; i++) { const a = Math.random() * 6.283, r = Math.min(0.49, Math.sqrt(-2 * Math.log(1 - Math.random())) * 0.17) * n, q = 0.45 + Math.random() ** 4 * 1.5; g.fillStyle = Math.random() < 0.2 ? "#0a5cb0" : "#0050a0"; g.beginPath(); g.arc(n / 2 + Math.cos(a) * r, n / 2 + Math.sin(a) * r, q, 0, 6.283); g.fill(); } return c; });
    const tire = () => {
      if (joue) return; joue = true; const peint = !fait, dure = peint ? 2700 : 1100, k = peint ? 1 : 0.35; fait = true;
      let toile, c, S, z, ox, oy, L, HT; const w = A.offsetWidth, h = w * (983 / 1100), px = w * 0.3, py = h * 0.5;
      if (peint) {
        toile = document.createElement("canvas"); toile.className = "toile"; L = spray.offsetWidth; HT = Math.min(spray.offsetHeight, grand() ? 860 : 700); z = Math.min(devicePixelRatio || 1, 1.5); HT += HAUT; toile.style.top = -HAUT + "px"; toile.width = L * z; toile.height = HT * z; toile.style.height = HT + "px"; $(".brume", spray).after(toile);
        c = toile.getContext("2d"); c.scale(z, z); c.translate(0, HAUT); S = gouttes(); ox = A.offsetLeft; oy = A.offsetTop;
      }
      spray.classList.add("tire"); let t0, passe = 0;
      const image = (n) => {
        t0 ??= n; const t = Math.min(1, (n - t0) / dure), a = angle(t, k), r = (a * Math.PI) / 180, on = t > 0.09 && t < 0.9, sec = on ? Math.sin(n / 17) * 0.8 : 0;
        const recul = t > 0.09 && t < 0.2 ? -9 * (1 - (t - 0.09) / 0.11) ** 2 : 0; A.style.transform = `translate(${(sec + recul).toFixed(2)}px,${(sec * 0.6).toFixed(2)}px) rotate(${a.toFixed(2)}deg)`; spray.classList.toggle("jette", on);
        if (peint && on) { const bx = w * 0.98 - px, by = h * 0.235 - py, X0 = ox + px + bx * Math.cos(r) - by * Math.sin(r), Y0 = oy + py + bx * Math.sin(r) + by * Math.cos(r), port = grand() ? L * 0.62 : L * 0.95, m = Math.min(14, Math.max(3, Math.round((n - (passe || n - 16)) / 2.2)));
          for (let i = 0; i < m; i++) { const l = 26 + Math.random() ** 0.8 * port, e = r + (Math.random() + Math.random() - 1) * (grand() ? 0.3 : 0.34), q = 46 + l * (grand() ? 0.42 : 0.5); c.drawImage(S[(Math.random() * 6) | 0], X0 + Math.cos(e) * l - q / 2, Y0 + Math.sin(e) * l - q / 2, q, q); } passe = n; }
        if (peint && t > 0.5) spray.classList.add("peint");
        if (t < 1) return requestAnimationFrame(image);
        A.style.transform = ""; spray.classList.remove("tire", "jette"); joue = false; if (toile) toile.animate({ opacity: 0 }, { duration: 600, delay: 200, fill: "both" }).onfinish = () => toile.remove();
      };
      requestAnimationFrame(image);
    };
    let dehors = true; new IntersectionObserver(([e]) => { if (!e.isIntersecting) return void (dehors = true); if (dehors) { dehors = false; pret.then(tire); } }, { rootMargin: "0px 0px -30% 0px" }).observe(A);
    A.addEventListener("click", tire);
  }

  /* ---------- la carte : on tape sa commune ---------- */
  const ch = $("[data-cherche]"), ca = $("[data-panneau]");
  if (ch && ca) {
    const champ = $("input", ch), liste = $("ul", ch), rep = ca, net = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\bst(e?)\b/g, "saint$1").replace(/[^a-z0-9]+/g, " ").trim(), a = (n) => (n.startsWith("Les ") ? "aux " + n.slice(4) : n.startsWith("Le ") ? "au " + n.slice(3) : "à " + n);
    let C, L = [], i = 0; const charge = () => (C = C || fetch(ch.dataset.cherche).then((r) => r.json()).then((d) => ({ r: d.rayon, v: d.v.map((x) => [...x, net(x[0])]) })));
    const ferme = () => { liste.hidden = true; champ.setAttribute("aria-expanded", false); };
    const prend = async (v) => { const c = await charge(); champ.value = v[0]; ferme(); rep.textContent = v[1] < 1 ? "On est d’ici !" : v[1] <= c.r ? `Oui, on vient ${a(v[0])}. C’est à ${v[1]} km de chez nous.` : `${v[0]} est à ${v[1]} km. C’est un peu loin, mais appelez : on regarde.`; };
    const ecrit = () => { liste.replaceChildren(...L.map((v, k) => { const li = document.createElement("li"), s = document.createElement("span"); li.setAttribute("role", "option"); li.setAttribute("aria-selected", k === i); li.textContent = v[0]; s.textContent = v[1] + " km"; li.append(s); li.onpointerdown = (e) => { e.preventDefault(); prend(v); }; return li; })); liste.hidden = !L.length; champ.setAttribute("aria-expanded", !!L.length); };
    champ.addEventListener("focus", charge); champ.addEventListener("blur", () => setTimeout(ferme, 120));
    champ.addEventListener("input", async () => { const q = net(champ.value), c = await charge(); i = 0; L = q.length < 2 ? [] : [...c.v.filter((v) => v[3].startsWith(q)), ...c.v.filter((v) => !v[3].startsWith(q) && v[3].includes(" " + q))].slice(0, 5); ecrit(); });
    champ.addEventListener("keydown", (e) => { if (e.key === "Enter") e.preventDefault(); if (!L.length || liste.hidden) return; if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); i = borne(i + (e.key === "ArrowDown" ? 1 : -1), 0, L.length - 1); ecrit(); } if (e.key === "Enter") prend(L[i]); if (e.key === "Escape") ferme(); });
  }

  /* ---------- formulaires : photos allégées avant l'envoi, un seul envoi ---------- */
  const reduit = async (f) => { try { const i = await createImageBitmap(f, { imageOrientation: "from-image" }), k = Math.min(1, 1600 / Math.max(i.width, i.height)), c = document.createElement("canvas"); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); const b = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.82)); return b && b.size < f.size ? new File([b], f.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : f; } catch { return f; } };
  $$('form[action$="/api/contact"]').forEach((f) => {
    const etat = $("[role=status]", f), bt = $("[type=submit]", f), dit = bt.textContent, champ = $("[type=file]", f); let prep = false;
    if (champ) {
      const liste = $(".photos-champ ul", f), mot = $(".ajout span", f); let P = [];
      const range = (l) => { const d = new DataTransfer(); l.forEach((p) => d.items.add(p.f)); champ.files = d.files; P = l; mot.textContent = l.length ? (l.length > 3 ? "4 photos, c’est le maximum" : "Ajouter une photo") : "Ajouter des photos"; champ.disabled = false; liste.hidden = !l.length;
        liste.replaceChildren(...l.map((p, i) => { const li = document.createElement("li"), im = document.createElement("img"), b = document.createElement("button"); im.src = p.u; im.alt = "Photo " + (i + 1); b.type = "button"; b.textContent = "×"; b.setAttribute("aria-label", "Retirer la photo " + (i + 1)); b.onclick = () => range(P.filter((x) => x !== p)); li.append(im, b); return li; })); };
      champ.onchange = async () => { const neuves = [...champ.files].filter((x) => !P.some((p) => p.f === x)).slice(0, 4 - P.length); prep = true; mot.textContent = "On prépare vos photos"; const l = await Promise.all(neuves.map(async (x) => { const r = await reduit(x); return { f: r, u: URL.createObjectURL(r) }; })); prep = false; range([...P, ...l]); };
    }
    f.addEventListener("submit", (e) => { if (prep) return e.preventDefault(); if (racine.dataset.apercu !== undefined) { e.preventDefault(); etat.textContent = "Aperçu : le message n’est pas envoyé. Sur le vrai site, " + racine.dataset.apercu + " le reçoit tout de suite."; f.reset(); return; } bt.disabled = true; bt.textContent = "Envoi en cours"; });
    addEventListener("pageshow", () => { bt.disabled = false; bt.textContent = dit; });
  });
  if (new URLSearchParams(location.search).has("erreur")) $$(".form-e").forEach((e) => (e.hidden = false));

  /* ---------- mesure des visites : seulement après « D'accord », et seulement si elle est réglée ---------- */
  const me = $("#mesure");
  if (me) {
    const M = JSON.parse(me.textContent), lit = () => { try { return localStorage.getItem("cookies"); } catch { return null; } };
    const lance = () => { if (window.gtag) return; window.dataLayer = []; window.gtag = function () { dataLayer.push(arguments); }; gtag("js", new Date()); [M.ga, M.ads].filter(Boolean).forEach((i) => gtag("config", i)); const s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + (M.ga || M.ads); document.head.append(s);
      addEventListener("click", (e) => { if (e.target.closest && e.target.closest('a[href^="tel:"]')) { gtag("event", "appel"); if (M.ads && M.appel) gtag("event", "conversion", { send_to: M.ads + "/" + M.appel }); } });
      if ($(".merci")) { gtag("event", "generate_lead"); if (M.ads && M.formulaire) gtag("event", "conversion", { send_to: M.ads + "/" + M.formulaire }); } };
    const demande = () => { if ($(".cookies")) return; const d = document.createElement("div"); d.className = "cookies"; d.setAttribute("role", "region"); d.setAttribute("aria-label", "Cookies"); d.innerHTML = "<p>On aimerait savoir combien de personnes passent sur ce site" + (M.ads ? " et si nos publicités Google servent à quelque chose" : "") + '. D’accord ?</p><div><button type="button" class="bt creux">Non</button><button type="button" class="bt creux">D’accord</button></div>'; $$("button", d).forEach((b, i) => (b.onclick = () => { try { localStorage.setItem("cookies", i ? "oui" : "non"); } catch {} d.remove(); if (i) lance(); })); document.body.append(d); };
    if (lit() === "oui") lance(); else if (lit() !== "non") demande(); $$("[data-cookies]").forEach((b) => (b.onclick = demande));
  }
})();
