// L'atelier de l'affiche, dans la publication : un modèle, un style, et c'est prêt. Régler se fait à part.
// Rien de React ici : de grandes toiles qu'on peint soixante fois par seconde. AfficheStudio.js l'ouvre et le ferme.
import { TOUR, POLICES, FAMILLES, signeP, lum, peindre, AMBIANCES, SIGNES_VIVANTS, SIGNE, MODELES, DECORS, stylesDe, CAM } from "@/lib/affiche/moteur";
import { pret, lue, logo, modeles, enImage, origines, derriere, enFilm, enFichier, lireFichier, surAppareil, SIGNES, decorSrc, FIXE, DEBOUT, UNE, FOND, FOND_V, PARTAGE } from "@/lib/affiche/atelier";
import { ICONES } from "@/lib/affiche/icones";

const el = (t, o = {}, ...k) => { const e = document.createElement(t); for (const [a, v] of Object.entries(o)) if (a === "html") e.innerHTML = v; else if (a.startsWith("on")) e[a] = v; else if (v != null && v !== false) e.setAttribute(a, v === true ? "" : v); e.append(...k.filter((x) => x != null)); return e; };
const ico = (k) => el("i", { html: ICONES[k], "aria-hidden": "true", class: "ic" });
const FONDS = ["#d5180f", "#e8622a", "#f3b02a", "#2e6b52", "#2d4a6d", "#1f5fd0", "#5b3a86", "#df3e81", "#f3cfd4", "#ebe3d3", "#8a8f98", "#131318"];
const enTemps = (t) => (t < 3 * TOUR ? Math.max(0, t) : TOUR + (t % TOUR));
const calme = () => { const h = document.documentElement.classList; return matchMedia("(prefers-reduced-motion:reduce)").matches || h.contains("nx-calme"); };

export function ouvrirStudio(racine, { oeuvre, depart, fermer, garder, erreur, choisir }) {
  const o = { ...oeuvre, images: [...(oeuvre.images || [])] }; let a = depart ? { ...depart } : { entier: 1 }; // une nouvelle affiche part de l'image entière ; on détoure seulement si on le demande
  let mort = false, live = null, ecr = "", tout = false, dernier = "", neufs = [];
  const tete = el("header"), page = el("main"), fichier = el("input", { type: "file", accept: "image/*", hidden: true }), feuille = el("div", { class: "feuille", hidden: true }), reprise = el("input", { type: "file", accept: ".json,application/json", hidden: true });
  racine.replaceChildren(tete, page, fichier, reprise, feuille);
  let sortieEnCours = 0; const plier = () => { sortieEnCours++; feuille.hidden = true; if (live) live.gel = false; };
  const deplier = (titre, ...k) => { feuille.replaceChildren(el("div", { role: "dialog", "aria-label": titre }, el("div", { class: "tf" }, el("h2", {}, titre), el("button", { class: "rond", "aria-label": "Fermer", onclick: plier }, ico("ferme"))), ...k)); feuille.hidden = false; }; feuille.onclick = (e) => { if (e.target === feuille) plier(); };
  const ecran = (nom, titre, ret, outils, ...k) => { ecr = nom; retour = ret; if (live) live.mort = true; live = null; tete.replaceChildren(el("button", { class: "rond", "aria-label": ret === fermer ? "Fermer" : "Revenir", onclick: () => retour(), "data-testid": "affiche-retour" }, ico(ret === fermer ? "ferme" : "retour")), el("h2", {}, titre), ...outils); page.className = "e-" + nom; page.replaceChildren(...k); racine.scrollTop = 0; };
  let retour = fermer;

  // le regard : le doigt ou la souris déplace un peu les plans
  let cx = 0, cy = 0; const bouge = (e) => { cx = (e.clientX / window.innerWidth) * 2 - 1; cy = (e.clientY / window.innerHeight) * 2 - 1; }; window.addEventListener("pointermove", bouge, { passive: true });
  const battement = (n) => { if (mort) return; requestAnimationFrame(battement); if (!live || live.mort || document.hidden || live.gel) return; CAM.x += (cx - CAM.x) * 0.06; CAM.y += (cy - CAM.y) * 0.06; live.tour(n); }; requestAnimationFrame(battement);
  const mesure = (b, cv, q = 1, max = 1000) => { const w = b.clientWidth, h = b.clientHeight, dp = Math.min(window.devicePixelRatio || 1, 2), d = dp * Math.min(1, max / (Math.max(w, h) * dp)) * q, W = Math.max(2, Math.round(w * d)), H = Math.max(2, Math.round(h * d)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } };

  // le générique nomme l'auteur d'une image ou d'un fond qui le demande (CC BY), et l'oublie quand on en change
  const CC = /(\s·\s)?Décor : [^·]*\(CC BY 4\.0\)/g, seuls = (L) => [...new Set(L.filter(Boolean))];
  const nommer = (p) => { const g = a.credits ?? o.credits ?? "", c = { creditI: a.creditI || "", creditF: a.creditF ?? (g.match(CC)?.[0] || "").replace(/^\s·\s/, ""), ...p }; return { ...c, credits: [g.replace(CC, "").replace(/^\s*·\s*/, "").trim(), ...seuls([c.creditI, c.creditF])].filter(Boolean).join(" · ") }; };
  const parti = () => /Décor : ([^·]*) \(CC BY 4\.0\)/.exec(a.credits ?? "")?.[1];
  const ajouter = (u, quoi) => { for (const [q, k] of [["fond", "fondImg"], ["logo", "logo"]]) if (quoi === q && o.images[a[k]]) { o.images[a[k]] = u; return a[k]; } if (o.images.length < 8) return o.images.push(u) - 1; let i = 7; while (i === a.img || i === a.fondImg || i === a.logo) i--; o.images[i] = u; return i; }; // huit images au plus : on ne jette jamais celle qui sert
  let credit = ""; async function demanderImage(quoi = "") { credit = ""; if (choisir) { const r = await choisir(quoi), x = r?.x; if (!x || mort) return -1; credit = r.credit || ""; const u = typeof x === "string" ? x : URL.createObjectURL(x); if (typeof x !== "string") neufs.push(u); if (!(await lue(u))) { erreur("Cette image ne se laisse pas relire : enregistre-la, puis prends-la dans « Mon appareil »."); return -1; } return ajouter(u, quoi); }
    return new Promise((ok) => { fichier.value = ""; fichier.onchange = async () => { const f = fichier.files[0]; if (!f) { ok(-1); return; } const u = URL.createObjectURL(f); neufs.push(u); if (!(await lue(u))) { erreur("Cette image ne s'ouvre pas : essaie un JPG, un PNG ou un WebP."); ok(-1); return; } ok(ajouter(u, quoi)); }; fichier.click(); }); }

  // ---------- la salle : de grandes affiches qu'on fait glisser ; celle du milieu vit ----------
  function salle(L, prendre, mot, debut = 0) {
    const rail = el("div", { class: "rail", tabindex: 0, "aria-label": "Les affiches" }), fil = el("div", { class: "fil" }), nom = el("b"), go = el("button", { class: "fort", onclick: () => k >= 0 && prendre(L[k]), "data-testid": "affiche-prendre" }, mot); let k = -1; const S = [];
    const aller = (i, doux = true) => { const b = L[i]?.b; if (b) rail.scrollTo({ left: b.offsetLeft - (rail.clientWidth - b.offsetWidth) / 2, behavior: doux ? "smooth" : "instant" }); };
    L.forEach((x, i) => { x.cv = el("canvas", { "aria-hidden": "true" }); x.b = el("button", { class: "vue", "aria-label": x.nom, onclick: () => (i === k ? prendre(x) : aller(i)) }, x.cv); x.p = el("canvas", { width: 88, height: 132, "aria-hidden": "true" }); x.pb = el("button", { "aria-label": x.nom, onclick: () => aller(i) }, x.p); rail.append(x.b); fil.append(x.pb); });
    const me = { mort: false, q: 1, t0: 0, lent: 0, der: 0 };
    const fixe = (i) => { const x = L[i]; if (!S[i]) return; mesure(x.b, x.cv, 1, 760); const av = [CAM.x, CAM.y]; CAM.x = CAM.y = 0; peindre(x.cv.getContext("2d"), x.cv.width, x.cv.height, S[i], FIXE); [CAM.x, CAM.y] = av; x.p.getContext("2d").drawImage(x.cv, 0, 0, 88, 132); x.fait = 1; };
    const vise = () => { const c = rail.scrollLeft + rail.clientWidth / 2; let b = 0, d = 1e9; L.forEach((x, i) => { const e = Math.abs(x.b.offsetLeft + x.b.offsetWidth / 2 - c); if (e < d) { d = e; b = i; } }); if (b === k) return; const av = k; k = b; me.t0 = performance.now(); me.q = 1; L.forEach((x, i) => { x.b.classList.toggle("la", i === k); x.pb.setAttribute("aria-current", String(i === k)); }); nom.textContent = L[k].nom; const pb = L[k].pb; fil.scrollTo({ left: pb.offsetLeft - fil.clientWidth / 2 + 22, behavior: "smooth" }); if (L[av]?.fait) fixe(av); };
    rail.addEventListener("scroll", () => { me.bouge = performance.now(); vise(); }, { passive: true });
    rail.addEventListener("keydown", (e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); aller(Math.max(0, Math.min(L.length - 1, k + d))); } if (e.key === "Enter" && k >= 0) { e.preventDefault(); prendre(L[k]); } });
    me.tour = (n) => { if (!S[k] || calme() || n - (me.bouge || 0) < 90) return; const x = L[k]; if (me.vu !== k) { me.vu = k; me.t0 = n; } mesure(x.b, x.cv, me.q); const d = performance.now(); peindre(x.cv.getContext("2d"), x.cv.width, x.cv.height, S[k], enTemps((n - me.t0) / 1000)); me.lent = me.lent * 0.85 + (performance.now() - d) * 0.15; if (me.lent > 24 && me.q > 0.5 && n - me.der > 700) { me.q *= 0.8; me.der = n; } };
    const boite = el("div", { class: "salle" }, rail, fil, el("div", { class: "bas" }, nom, go));
    boite.vivre = async () => { live = me; await new Promise(requestAnimationFrame); aller(debut, false); vise(); const ordre = L.map((_, i) => i).sort((x, y) => Math.abs(x - debut) - Math.abs(y - debut)); const ro = new ResizeObserver(() => L.forEach((x, i) => i !== k && x.fait && fixe(i))); ro.observe(rail); for (const i of ordre) { if (me.mort || mort) break; S[i] = await pret({ ...a, ...L[i].a }, o); if (me.mort || mort) break; fixe(i); await new Promise((r) => setTimeout(r, 0)); } if (me.mort || mort) ro.disconnect(); };
    return boite;
  }

  const ouvrirFichier = () => { reprise.value = ""; reprise.onchange = async () => { const f = reprise.files[0]; if (!f) return; const r = await lireFichier(f); if (mort) return; if (!r) { erreur("Ce fichier n'est pas une affiche de la Station."); return; } o.images = r.sources; ["sous", "accroche", "genre", "credits", "signe"].forEach((k) => { if (!o[k]) o[k] = r.oeuvre[k]; }); if (a.titre === undefined && o.titre) delete r.a.titre; a = r.a; fini(choixStyle); }; reprise.click(); };
  // retirer une image de la liste : les autres gardent leur place dans les réglages
  const oter = (n) => { o.images.splice(n, 1); for (const k of ["img", "fondImg", "logo"]) { if (a[k] === n) a[k] = undefined; else if (a[k] > n) a[k]--; } };
  const mettreLogo = async () => { const i = await demanderImage("logo"); if (i < 0) return false; if (!(await logo(o.images[i]))) { oter(i); erreur("Je ne vois rien dans cette image : essaie un logo sur fond transparent ou uni."); return false; } a = { ...a, logo: i, logoT: 1, logoTeinte: undefined }; return true; };
  // entière ou détourée : proposé seulement quand le détourage est propre
  const decoupe = (S, apres) => (S.coupe ? el("div", { class: "deux", role: "group", "aria-label": "Ton image" }, ...[["Image entière", 1], ["Détourée", 0]].map(([n, v]) => el("button", { "aria-pressed": String(!!S.fig === !v), onclick: () => { if (!!S.fig === !v) return; a.entier = v; apres(); }, "data-testid": v ? "affiche-entiere" : "affiche-detouree" }, n))) : null);
  // ---------- 1. le modèle ----------
  async function choixModele() {
    ecran("attente", "Le modèle", fermer, []); const S = await pret({ modele: "signe", fond: "#2d4a6d", police: "dela", img: a.img, entier: a.entier, fondImg: a.fondImg, logo: a.logo }, o); if (mort) return;
    const { L, reste } = modeles(S, tout), s = salle(L, (x) => { dernier = x.cle; a = { ...texteDe(a), ...x.a }; choixStyle(); }, "Choisir", Math.max(0, L.findIndex((x) => x.cle === (dernier || a.modele))));
    const image = async () => { const i = await demanderImage("image"); if (i >= 0) { a = { ...a, img: i, entier: 1, ...(credit || parti() ? nommer({ creditI: credit }) : {}) }; dernier = ""; choixModele(); } };
    const fond = async () => { const i = await demanderImage("fond"); if (i >= 0) { a = { ...a, fondImg: i, fondX: 0.5, ...(credit || parti() ? nommer({ creditF: credit }) : {}) }; choixModele(); } };
    s.prepend(el("div", { class: "source" }, el("button", { class: "calme", onclick: image, "data-testid": "affiche-image" }, ico("image"), S.fig || S.photo ? "Changer l'image" : "Mettre une image"), el("button", { class: "calme", onclick: async () => { if (await mettreLogo()) choixModele(); }, "data-testid": "affiche-logo" }, o.images[a.logo] ? "Changer le logo" : "Mettre un logo"), S.fig || !S.photo ? el("button", { class: "calme", onclick: fond, "data-testid": "affiche-fond-direct" }, o.images[a.fondImg] ? "Changer le fond" : "Mettre un fond") : null, decoupe(S, () => { dernier = ""; choixModele(); })));
    ecran("choix", "Modèle", fermer, [el("button", { class: "calme", onclick: ouvrirFichier, "aria-label": "Ouvrir une affiche enregistrée", "data-testid": "affiche-ouvrir" }, "Ouvrir"), reste > 0 && !tout ? el("button", { class: "calme", onclick: () => { tout = true; choixModele(); }, "data-testid": "affiche-tout" }, "Voir tout") : null].filter(Boolean), s); s.vivre();
  }
  const texteDe = (x) => Object.fromEntries(["titre", "sous", "accroche", "credits", "signe", "kv", "img", "vie", "fondImg", "fondX", "entier", "creditI", "creditF", "tome", "logo", "logoT", "logoTeinte"].filter((k) => x[k] !== undefined).map((k) => [k, x[k]]));
  // ---------- 2. le style ----------
  async function choixStyle() {
    ecran("attente", "Le style", choixModele, []); const S = await pret({ ...a, fond: "#2d4a6d", police: "dela", decor: "" }, o); if (mort) return;
    const L = stylesDe(a.modele, S.coul).map((s) => ({ nom: s.nom, a: { fond: s.fond, vif: s.vif, police: s.police, amb: s.amb, decor: s.decor } }));
    if (L.length < 2) { a = { ...a, ...L[0].a }; fini(choixModele); return; }
    const s = salle(L, (x) => { a = { ...a, ...x.a }; fini(choixStyle); }, "Choisir", Math.max(0, L.findIndex((x) => x.a.fond === a.fond && x.a.police === a.police))); ecran("choix", "Le style", choixModele, [], s); s.vivre();
  }

  // ---------- une ou deux toiles qui vivent ensemble ----------
  function vivantes(vues, entree) {
    const me = { mort: false, t0: performance.now(), q: 1, lent: 0, der: 0, S: null, n: 0 };
    vues.forEach((v) => { v.cv = el("canvas", { "aria-hidden": "true" }); v.b.append(v.cv); }); const visibles = () => vues.filter((v) => v.b.clientWidth);
    const pose = () => visibles().forEach((v) => { mesure(v.b, v.cv, me.q); peindre(v.cv.getContext("2d"), v.cv.width, v.cv.height, me.S, FIXE); });
    me.maj = async () => { const n = ++me.n, S = await pret(a, o); if (n !== me.n || me.mort || mort) return; me.S = S; if (calme()) pose(); }; me.rejouer = () => { me.t0 = performance.now(); };
    let tr = 0; me.tour = (n) => { if (!me.S || calme()) return; const V = visibles(); if (!V.length) return; const d = performance.now(), t = enTemps((n - me.t0) / 1000), L = me.lent > 14 && V.length > 1 ? [V[tr++ % V.length]] : V; L.forEach((v) => { mesure(v.b, v.cv, me.q); peindre(v.cv.getContext("2d"), v.cv.width, v.cv.height, me.S, t); }); const ms = performance.now() - d; me.lent = me.lent * 0.88 + ms * 0.12; if (me.lent > 24 && me.q > 0.5 && n - me.der > 700) { me.q *= 0.8; me.der = n; } };
    const ro = new ResizeObserver(() => { if (me.mort || mort) ro.disconnect(); else if (me.S && calme()) pose(); }); vues.forEach((v) => ro.observe(v.b));
    live = me; me.maj().then(() => { me.t0 = performance.now() - (entree ? 0 : TOUR * 1000); }); return me;
  }

  // ---------- 3. l'affiche : à l'étagère et à la une ----------
  function fini(ret, entree = true) {
    const u = el("button", { class: "toile large", "aria-label": "À la une. Rejouer" }), d = el("button", { class: "toile debout", "aria-label": "Sur l'étagère et la page de l'œuvre. Rejouer" });
    const ok = el("button", { class: "fort", "data-testid": "affiche-garder", onclick: async () => { ok.disabled = true; ok.textContent = "Un instant"; try { await rendre(); } catch (_) { erreur("L'affiche n'a pas pu se faire. Essaie une autre image."); } if (!mort) { ok.disabled = false; ok.textContent = "Garder cette affiche"; } } }, "Garder cette affiche");
    ecran("fini", o.titre || "L'affiche", ret, depart ? [el("button", { class: "calme", onclick: choixModele, "data-testid": "affiche-autre-modele" }, "Autre modèle")] : [], el("div", { class: "vues" }, u, d), el("div", { class: "bas" }, el("button", { class: "calme", onclick: () => regler(ret), "data-testid": "affiche-modifier" }, ico("crayon"), "Modifier"), el("button", { class: "calme", onclick: sortir, "aria-label": "Télécharger sur mon appareil", "data-testid": "affiche-sortir" }, ico("charger"), "Télécharger"), ok));
    const v = vivantes([{ b: u }, { b: d }], entree); u.onclick = d.onclick = v.rejouer;
  }
  // ---------- la garder sur son appareil : des images, un fond de téléphone, ou le fichier qu'on pourra modifier ----------
  function sortir() {
    const nom = (a.titre ?? o.titre ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") || "affiche", bl = async (d) => (await fetch(d)).blob();
    const L = [["image", "Affiche debout", "Image", "debout.jpg", async (S) => bl(await enImage(S, DEBOUT))], ["image", "À la une", "Image en 16/9", "une.jpg", async (S) => bl(await enImage(S, UNE))], ["image", "Fond de téléphone", "Image", "telephone.jpg", async (S) => bl(await enImage(S, PARTAGE.story))], ["film", "Fond de téléphone animé", "Vidéo de 8 secondes, en boucle", "telephone", (S, p, stop) => enFilm(S, { ...PARTAGE.story, debit: 6e6, t0: TOUR, tours: 1 }, p, stop)], ["crayon", "Fichier modifiable", "Pour la rouvrir et tout changer, décor compris", "modifiable.json", async () => enFichier(a, o, await origines(o.images, a.fondImg))]];
    deplier("Télécharger", ...L.map(([ic, n, d, fin, faire]) => el("button", { class: "ligne", "data-testid": "sortie-" + fin.split(".")[0], onclick: async () => {
      const moi = ++sortieEnCours, j = el("i"); if (live) live.gel = true; deplier(n, el("div", { class: "jauge" }, j)); const stop = () => moi !== sortieEnCours || mort;
      try { const S = await pret(a, o), b = await faire(S, (k) => { j.style.transform = `scaleX(${k})`; }, stop); if (!b || stop()) return; const f = `${nom}-${fin}${fin === "telephone" ? (b.type.includes("webm") ? ".webm" : ".mp4") : ""}`; const g = el("button", { class: "fort", "data-testid": "sortie-garder", onclick: async () => { try { const r = await surAppareil(b, f); if (r === false) erreur("Impossible de l'enregistrer sur cet appareil."); else if (r) plier(); } catch (_) { erreur("L'enregistrement n'a pas marché. Réessaie."); } } }, "Enregistrer"); const u = URL.createObjectURL(b); neufs.push(u); const vu = b.type.startsWith("image") ? el("img", { src: u, alt: n }) : b.type.startsWith("video") ? el("video", { src: u, autoplay: true, loop: true, playsinline: true }) : el("p", {}, "Dans la Station : Composer, puis « Ouvrir »."); if (vu.tagName === "VIDEO") vu.muted = true; j.style.transform = "scaleX(1)"; deplier(n, vu, g); } catch (_) { if (!stop()) { plier(); erreur("Ça n'a pas marché sur cet appareil."); } } } }, ico(ic), el("span", {}, el("b", {}, n), el("small", {}, d)))));
  }
  async function rendre() {
    const S = await pret(a, o), poster = await enImage(S, DEBOUT), une = await enImage(S, UNE), fond = await enImage(derriere(S), FOND), fond_v = await enImage(derriere(S), FOND_V); const bons = []; let img = a.img, fi, li;
    const i0 = S.i0; for (let i = 0; i < o.images.length; i++) if (await lue(o.images[i])) { if (i === i0) img = bons.length; if (i === a.fondImg) fi = bons.length; if (i === a.logo) li = bons.length; bons.push(o.images[i]); }
    const sources = await origines(bons, fi, img), { images, ...reste } = o; // eslint-disable-line no-unused-vars
    await garder({ poster, une, fond, fond_v, reglages: { ...a, ...(bons.length ? { img } : {}), fondImg: fi, logo: li }, sources, oeuvre: reste });
  }

  // ---------- régler ----------
  function regler(ret, onglet = "texte") {
    const d = el("div", { class: "toile debout" }), u = el("div", { class: "toile large" }), scene = el("div", { class: "scene" }, d, u), bloc = el("div", { class: "bloc" }), tabs = el("div", { class: "onglets", role: "tablist" });
    let redire = null; const pose = (x) => { Object.assign(a, x); return v.maj().then(() => redire?.()); };
    const curseur = (nom, k, min, max, def) => { const i = el("input", { type: "range", min, max, step: 0.01, "data-k": k }); i.value = a[k] ?? def; i.oninput = () => pose({ [k]: +i.value }); return el("label", {}, nom, i); };
    const groupe = (nom, cls, L, val, clic) => { const g = el("div", { class: "cases " + cls }); L.forEach((x) => { const b = el("button", { "aria-pressed": String(x.v === val()), "aria-label": x.nom, "data-v": x.v, style: x.style }, x.c ?? x.nom); b.onclick = () => { clic(x.v); [...g.querySelectorAll("button")].forEach((q, i) => q.setAttribute("aria-pressed", String(L[i] && L[i].v === val()))); }; g.append(b); }); return el("div", {}, el("p", {}, nom), g); };
    const grand = (mot, id, clic) => el("button", { class: "calme choisir", "data-testid": id, onclick: clic }, ico("image"), mot);
    const fonds = () => { const boite = el("div", { class: "quoi" }), g = el("div", { class: "cases decors" }), mot = el("p", { class: "dit", role: "status" }), cote = el("div");
      const tracer = () => { const mien = o.images[a.fondImg]; g.replaceChildren(...(mien ? [el("button", { "aria-label": "Mon fond", "aria-pressed": "true" }, el("img", { src: mien, alt: "" }))] : []), ...[["", ["Aucun fond"]], ...Object.entries(DECORS)].map(([k, x]) => el("button", { "aria-label": x[0], "data-v": k, "aria-pressed": String(!mien && k === (a.decor || "")), onclick: () => { if (mien) oter(a.fondImg); pose({ decor: k, decorChoisi: 1, fondImg: undefined, ...(parti() ? nommer({ creditF: "" }) : {}) }); tracer(); } }, k ? el("img", { src: decorSrc(k), alt: "", loading: "lazy" }) : ico("ferme"))));
        cote.replaceChildren(...(mien ? [curseur("Fond : gauche, droite", "fondX", 0, 1, 0.5)] : [])); dire(); };
      const dire = () => { const L = [parti() && `Un fond de ${parti()} : son nom est ajouté au générique.`, o.images[a.fondImg] && v.S && v.S.photo && !v.S.fig && "Ton image est entière, elle cache le fond. Pour le voir derrière, prends une image au fond transparent ou un personnage de la Station."].filter(Boolean); mot.textContent = L.join(" "); mot.hidden = !L.length; };
      redire = dire; tracer(); boite.append(el("p", {}, "Le fond"), grand("Choisir le fond", "affiche-fond", async () => { const i = await demanderImage("fond"); if (i >= 0) { await pose({ fondImg: i, fondX: 0.5, decor: "", ...(credit || parti() ? nommer({ creditF: credit }) : {}) }); tracer(); } }), mot, cote, g); return boite; };
    // les lettrages, par famille : chacun écrit le titre
    let fam = (POLICES.find((p) => p.id === a.police) || POLICES[0]).g; const lettrages = () => { const b = el("div", { class: "lettrages" }), dire = () => ((a.titre ?? o.titre) || "").trim().slice(0, 16) || null;
      const tracer = () => b.replaceChildren(el("p", {}, "Lettres"), el("div", { class: "fam" }, ...FAMILLES.map(([k, n]) => el("button", { "aria-pressed": String(k === fam), "data-fam": k, onclick: () => { fam = k; tracer(); } }, n))), el("div", { class: "cases lettres" }, ...POLICES.filter((p) => p.g === fam).map((p) => el("button", { "aria-pressed": String(p.id === a.police), "aria-label": p.nom, "data-v": p.id, style: `font-family:${p.f.replaceAll('"', "'")}`, onclick: () => { pose({ police: p.id }); tracer(); } }, el("span", {}, p.maj ? (dire() || p.nom).toLocaleUpperCase("fr") : dire() || p.nom)))));
      tracer(); return b; };
    const vues = {
      texte: () => { const ch = (nom, k) => { const i = el("input", { type: "text", maxlength: 120, autocomplete: "off", "data-k": k }); i.value = a[k] ?? o[k] ?? ""; i.oninput = () => pose({ [k]: i.value }); return el("label", {}, nom, i); }; const P = signeP({ police: "mincho" }).replaceAll('"', "'"); const leLogo = () => { const mien = o.images[a.logo], b = el("div", { class: "quoi", "data-testid": "affiche-bloc-logo" }, el("p", {}, "Le logo du titre"), grand(mien ? "Changer le logo" : "Mettre un logo à la place du titre", "affiche-logo-texte", async () => { if (await mettreLogo()) { await v.maj(); va("texte"); } }));
          if (mien) b.append(el("div", { class: "logo-vu" }, el("img", { src: mien, alt: "Ton logo" }), el("button", { class: "calme", onclick: async () => { oter(a.logo); await v.maj(); va("texte"); }, "data-testid": "affiche-logo-oter" }, "Revenir au titre écrit")), el("div", { class: "deux", role: "group", "aria-label": "Les couleurs du logo" }, ...[["Ses couleurs", 0], ["Celle du titre", 1]].map(([n, k]) => el("button", { "aria-pressed": String(!!v.S?.logoTeinte === !!k), "data-testid": "logo-couleur-" + k, onclick: async () => { await pose({ logoTeinte: k }); va("texte"); } }, n))), curseur("Taille du logo", "logoT", 0.5, 1.6, 1)); return b; };
        const num = ch("Numéro (tome, épisode)", "tome"); num.lastChild.maxLength = 5; num.lastChild.placeholder = "01";
        return [leLogo(), ch(o.images[a.logo] ? "Titre (le logo le remplace sur l'affiche)" : "Titre (vide : aucun titre)", "titre"), num, ch("Sous-titre", "sous"), ch("Phrase d'accroche", "accroche"), ch("Générique", "credits"), lettrages(), (() => { const l = ch("Signe : écris le tien, un à quatre caractères", "signe"); l.lastChild.maxLength = 4; return l; })(), groupe("Ou choisis-le", "", [{ v: "", nom: "Aucun signe", c: ico("ferme") }, ...[...new Set([o.signe, ...SIGNES])].filter(Boolean).map((s) => ({ v: s, nom: s, style: `font-family:${P}` }))], () => a.signe ?? o.signe ?? "", (x) => pose({ signe: x }))]; },
      image: () => { const g = el("div", { class: "cases images" }), F = fonds(); const trace = () => { g.replaceChildren(); o.images.forEach((s, i) => i !== a.fondImg && i !== a.logo && g.append(el("button", { "aria-label": "Image " + (i + 1), "aria-pressed": String((a.img ?? v.S?.i0 ?? 0) === i), onclick: () => { pose({ img: i }); trace(); } }, el("img", { src: s, alt: "" })))); g.hidden = !g.children.length; }; trace();
        return [el("div", { class: "quoi" }, el("p", {}, "Ton image"), grand("Changer l'image", "affiche-perso", async () => { const i = await demanderImage("image"); if (i >= 0) { await pose({ img: i, entier: 1, ...(credit || parti() ? nommer({ creditI: credit }) : {}) }); va("image"); } }), v.S ? decoupe(v.S, async () => { await v.maj(); va("image"); }) : null, g, curseur("Taille", "figT", v.S?.fig ? 0.5 : 1, 1.8, 1), curseur("Gauche, droite", "figX", -0.5, 0.5, 0), curseur("Haut, bas", "figY", -0.4, 0.4, 0)), F]; },
      couleur: () => { const S = v.S || { coul: [] }, T = [...new Set([...S.coul, ...FONDS])]; const ligne = (nom, k, val) => { const b = groupe(nom, "teintes", T.map((c) => ({ v: c, nom: c, c: "", style: `background:${c};--m:${lum(c) > 150 ? "#111" : "#fff"}` })), val, (x) => pose({ [k]: x })); const i = el("input", { type: "color", "aria-label": nom + ", une autre couleur" }); i.value = val() || "#888888"; i.oninput = () => pose({ [k]: i.value }); b.lastChild.append(el("label", {}, ico("plus"), i)); return b; }; return [ligne("Fond", "fond", () => a.fond), ligne("Couleur vive", "vif", () => a.vif || v.S?.c.vif)]; },
      vie: () => [groupe("Dans l'air", "mots", AMBIANCES.map(([k, n]) => ({ v: k, nom: n })), () => a.amb || "", (x) => pose({ amb: x })), SIGNE.vu ? groupe("Le signe", "mots", SIGNES_VIVANTS.map(([k, n]) => ({ v: k, nom: n })), () => a.kv || "", (x) => pose({ kv: x })) : null, curseur("Mouvement", "vie", 0, 2, 1), el("button", { class: "calme", onclick: () => v.rejouer() }, ico("rejouer"), "Rejouer l'entrée")],
    };
    const va = (k) => { [...tabs.children].forEach((b) => b.setAttribute("aria-selected", String(b.dataset.k === k))); bloc.replaceChildren(...vues[k]().filter(Boolean)); };
    [["texte", "Texte"], ["image", "Image"], ["couleur", "Couleur"], ["vie", "Vie"]].forEach(([k, n]) => tabs.append(el("button", { role: "tab", "data-k": k, onclick: () => va(k) }, ico(k), n)));
    const fin = () => fini(ret, false); ecran("regler", "Modifier", fin, [el("button", { class: "fort petit", onclick: fin, "data-testid": "affiche-ok" }, "C'est bon")], scene, el("div", { class: "outils" }, tabs, bloc)); const v = vivantes([{ b: d }, { b: u }], false); va(onglet);
  }

  (async () => { // une image illisible (un autre site qui refuse) ne reste pas dans la liste
    ecran("attente", "L'affiche", fermer, []); const bons = []; for (const s of o.images) if (await lue(s)) bons.push(s); if (mort) return; if (o.images.length && !bons.length) erreur("Cette image vient d'un site qui ne la prête pas : ajoute-la depuis ton appareil."); o.images = bons; if (!o.signe && !bons.length) o.signe = "夢";
    if (depart?.modele && MODELES[depart.modele]) fini(fermer, true); else choixModele();
  })().catch(() => { if (!mort) { erreur("L'atelier de l'affiche ne s'est pas ouvert."); fermer(); } });

  return { retour: () => { if (!feuille.hidden) { plier(); return false; } if (retour === fermer) return true; retour(); return false; }, detruire: () => { mort = true; if (live) live.mort = true; window.removeEventListener("pointermove", bouge); setTimeout(() => neufs.forEach((u) => URL.revokeObjectURL(u)), 6e4); racine.replaceChildren(); }, get ecran() { return ecr; }, get reglages() { return a; } };
}
