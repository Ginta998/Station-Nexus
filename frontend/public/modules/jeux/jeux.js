/* Les jeux de la Station, dans l'Arcade : échecs, dames, Duel de sorts, Mémoire des sorts, Puissance 4,
   Huit américain, Yams, morpion. À deux sur le même écran ou contre la Station (trois niveaux).
   Chaque partie en cours est gardée (on la retrouve en rouvrant le jeu), les scores restent sur la Station.
   22 déc. : refaits. Un seul écran par jeu (l'état, le plateau, les gestes), tout le reste dans « Réglages » ; la Station réfléchit
   toujours à part (l'écran ne gèle plus) ; relancer pendant son tour ne mélange plus deux parties (voir GEN). */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const PONT = window.NXPONT || { charger: async () => null, garder() {}, dansStation: false };
function el(t, a = {}, ...k) { const e = document.createElement(t); for (const [n, v] of Object.entries(a || {})) { if (v == null || v === false) continue; if (n === "on") Object.entries(v).forEach(([ev, f]) => e.addEventListener(ev, f)); else if (n === "style" && typeof v === "object") Object.entries(v).forEach(([p, x]) => (p.startsWith("--") ? e.style.setProperty(p, x) : (e.style[p] = x))); else if (n in e && typeof v !== "string") e[n] = v; else if (n === "className") e.className = v; else e.setAttribute(n, v); } k.flat(Infinity).forEach((c) => c != null && c !== false && e.append(c)); return e; }
const alea = (n) => Math.floor(Math.random() * n);
const melanger = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = alea(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const Q = new URLSearchParams(location.search);
if (Q.get("dans") === "arcade") document.documentElement.classList.add("arcade");

// ---------- les images de la Station (pièces, planches, pions, cartes, sorts) ; sans elles, un dessin à nous ----------
const PR = (() => { try { return parent !== window && parent.NX_PRIVES ? parent.NX_PRIVES : null; } catch (_) { return null; } })();
const purl = (n) => (PR ? PR.url(n) : "");
const pgrille = (n) => (PR ? PR.grille(n) : null);
// une case d'une planche d'images, en pourcentages : elle suit la taille de son bloc sans jamais être recalculée
function sprite(nom, i) { const g = pgrille(nom), u = purl(nom + ".webp"); if (!g || !u) return null; const cols = g.cols, rows = Math.ceil((g.n || (g.ordre || []).length) / cols);
  return { backgroundImage: `url(${u})`, backgroundSize: `${cols * 100}% ${rows * 100}%`, backgroundPosition: `${cols > 1 ? (i % cols) / (cols - 1) * 100 : 0}% ${rows > 1 ? Math.floor(i / cols) / (rows - 1) * 100 : 0}%` }; }

// ---------- le son : de petits bruits synthétisés (bois, prise, victoire), qu'on peut couper ----------
let sonOn = (() => { try { return localStorage.getItem("nx-jeux-son") !== "0"; } catch (_) { return true; } })(); let AC = null;
function bip(k) {
  if (!sonOn) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { return; }
  const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
  const S = { pose: [520, 0.06, "triangle", 0.12], prise: [180, 0.12, "square", 0.08], des: [300, 0.05, "sawtooth", 0.05], carte: [880, 0.04, "sine", 0.08], erreur: [140, 0.15, "sine", 0.1], gagne: [660, 0.5, "triangle", 0.12], perd: [220, 0.5, "triangle", 0.1] }[k] || [440, 0.05, "sine", 0.08];
  o.type = S[2]; o.frequency.setValueAtTime(S[0], t); if (k === "gagne") { o.frequency.setValueAtTime(523, t); o.frequency.setValueAtTime(659, t + 0.12); o.frequency.setValueAtTime(784, t + 0.24); } if (k === "perd") o.frequency.exponentialRampToValueAtTime(110, t + 0.45);
  g.gain.setValueAtTime(S[3], t); g.gain.exponentialRampToValueAtTime(0.0001, t + S[1]); o.start(t); o.stop(t + S[1] + 0.02);
}


// ---------- la mémoire : scores et parties en cours (sur la Station ; sur l'appareil en secours) ----------
let MEM = { scores: {}, parties: {}, gouts: {} };
const LK = "nx-jeux-memoire";
try { const l = JSON.parse(localStorage.getItem(LK) || "null"); if (l) MEM = { scores: l.scores || {}, parties: l.parties || {}, gouts: l.gouts || {} }; } catch (_) { /* rien */ }
function garder() { try { localStorage.setItem(LK, JSON.stringify(MEM)); } catch (_) { /* rien */ } PONT.garder("jeux", MEM); }
function noter(jeu, qui) { const s = (MEM.scores[jeu] = MEM.scores[jeu] || {}); s[qui] = (s[qui] || 0) + 1; garder(); }
function scoreTxt(jeu) { const s = MEM.scores[jeu]; if (!s) return "Aucune partie terminée."; const p = []; if (s.toi || s.station) p.push(`Toi ${s.toi || 0} · Station ${s.station || 0}`); if (s.nul) p.push(`${s.nul} nulle${s.nul > 1 ? "s" : ""}`); if (s.j1 || s.j2) p.push(`à deux : ${s.j1 || 0} – ${s.j2 || 0}`); if (s.record != null) p.push(`record : ${s.record}`); return p.join(" · ") || "Aucune partie terminée."; }
const partie = (id) => MEM.parties[id] || null; const garderPartie = (id, v) => { if (v) MEM.parties[id] = v; else delete MEM.parties[id]; garder(); };

const gout = (k, d) => (MEM.gouts && MEM.gouts[k]) || d; const garderGout = (k, v) => { (MEM.gouts = MEM.gouts || {})[k] = v; garder(); };

// ---------- la partie en cours : chaque nouvelle partie (ou fermeture) change GEN ; une réflexion lancée avant s'arrête d'elle-même ----------
let GEN = 0;
// la réflexion de la Station, dans un Worker fabriqué sur place ; s'il ne part pas ou tarde trop, on calcule ici, plus court
function penseur(source) {
  let W = null, mort = !source, n = 0; const att = new Map();
  const tuer = () => { mort = true; if (W) { try { W.terminate(); } catch (_) { /* rien */ } } W = null; const L = [...att.values()]; att.clear(); L.forEach((f) => f({ err: 1 })); };
  const lancer = () => { if (W || mort) return; try { W = new Worker(URL.createObjectURL(new Blob([source], { type: "text/javascript" }))); W.onerror = tuer; W.onmessage = (e) => { const f = att.get(e.data.id); if (f) { att.delete(e.data.id); f(e.data); } }; } catch (_) { mort = true; } };
  return { fin: () => { att.clear(); tuer(); }, demander: (msg, ici, max) => new Promise((res) => { lancer(); if (mort) { setTimeout(() => res(ici()), 30); return; }
    const id = ++n, t = setTimeout(() => { if (att.delete(id)) { tuer(); res(ici()); } }, max); att.set(id, (d) => { clearTimeout(t); res(d.err ? ici() : d.r); });
    try { W.postMessage({ ...msg, id }); } catch (_) { att.delete(id); clearTimeout(t); res(ici()); } }) };
}

const JEUX = [["echecs", "Échecs"], ["dames", "Dames"], ["duel", "Duel de sorts"], ["memoire", "Mémoire des sorts"], ["p4", "Puissance 4"], ["huit", "Huit américain"], ["yams", "Yams"], ["morpion", "Morpion"]];
const V = $("#vue"); let fermer = null;
function quitter() { GEN++; if (fermer) fermer(); fermer = null; V.replaceChildren(); }
function accueil() { quitter(); V.className = ""; V.append(el("div", { className: "liste" }, JEUX.map(([id, n]) => el("button", { on: { click: () => ouvrir(id) } }, n)))); }
function ouvrir(id) { quitter(); V.className = "jeu-" + id; const f = { echecs, dames, duel, memoire, p4, huit, yams, morpion }[id]; if (f) fermer = f() || null; }

const IC = { reglages: "M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5", regles: "M5 4.5h10.5a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3zM9 9h6M9 13h6", annuler: "M9 6 4.5 10.5 9 15M5 10.5h9a5 5 0 0 1 0 10h-3", conseil: "M9 18h6M10 21h4M12 3a6 6 0 0 1 3.6 10.8c-.6.5-.9 1-.9 1.7H9.3c0-.7-.3-1.2-.9-1.7A6 6 0 0 1 12 3z", tourner: "M4.5 12a7.5 7.5 0 0 1 13-5l2 2M19.5 4v5h-5M19.5 12a7.5 7.5 0 0 1-13 5l-2-2M4.5 20v-5h5", neuf: "M12 5v14M5 12h14" };
const icone = (k) => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", IC[k]); s.append(p); return s; };
const geste = (ic, nom, f, cls = "") => el("button", { className: "geste " + cls, on: { click: f } }, icone(ic), el("span", {}, nom));
function choix(options, val, sur) { const s = el("div", { className: "choix" }); options.forEach(([k, t]) => s.append(el("button", { className: k === val ? "on" : "", "aria-pressed": String(k === val), on: { click: (e) => { s.querySelectorAll("button").forEach((b) => { const o = b === e.currentTarget; b.classList.toggle("on", o); b.setAttribute("aria-pressed", String(o)); }); sur(k); } } }, t))); return s; }
const reglage = (nom, n) => el("div", { className: "reglage" }, el("b", {}, nom), n);
const ADV = [["station", "La Station"], ["deux", "À deux, ici"]], NIVEAUX = [["1", "Facile"], ["2", "Moyen"], ["3", "Fort"]];
const reglageSon = () => reglage("Son", choix([["1", "Avec"], ["0", "Sans"]], sonOn ? "1" : "0", (k) => { sonOn = k === "1"; try { localStorage.setItem("nx-jeux-son", k); } catch (_) { /* rien */ } if (sonOn) bip("pose"); }));

// le cadre commun : une ligne (ce qui se passe, réglages, règles), la scène, les gestes, puis le reste
function cadre({ jeu, regles, reglages = [], scene, gestes = [], plus = [] }) {
  const etat = el("p", { className: "etat", role: "status" }), R = el("div", { className: "volet", hidden: true }, reglages, reglageSon()), L = el("ol", { className: "volet regles", hidden: true }, regles.map((r) => el("li", {}, r)));
  const bR = el("button", { className: "ico", "aria-label": "Réglages", "aria-expanded": "false" }, icone("reglages")), bL = el("button", { className: "ico", "aria-label": "Règles du jeu", "aria-expanded": "false" }, icone("regles"));
  const bascule = (a, ba, b, bb) => { a.hidden = !a.hidden; b.hidden = true; ba.classList.toggle("on", !a.hidden); bb.classList.remove("on"); ba.setAttribute("aria-expanded", String(!a.hidden)); bb.setAttribute("aria-expanded", "false"); };
  bR.onclick = () => bascule(R, bR, L, bL); bL.onclick = () => bascule(L, bL, R, bR);
  const sc = el("p", { className: "score" }, scoreTxt(jeu)), S = el("div", { className: "scene" }, scene);
  V.append(el("div", { className: "haut" }, etat, bR, bL), R, L, el("div", { className: "table" }, el("div", { className: "centre" }, S, el("div", { className: "gestes" }, gestes)), el("div", { className: "cote" }, plus, sc)));
  return {
    dire: (t, pense) => { etat.textContent = t[0].toUpperCase() + t.slice(1); etat.classList.toggle("pense", !!pense); },
    commence: () => { GEN++; const f = $(".fin", S); if (f) f.remove(); return GEN; },
    replier: () => { R.hidden = L.hidden = true; bR.classList.remove("on"); bL.classList.remove("on"); },
    // la fin : le résultat sur la scène, avec « Rejouer » ; on peut l'écarter pour regarder le plateau
    fin: (t, qui, rejouer) => { etat.textContent = t; etat.classList.remove("pense"); if (qui) noter(jeu, qui); sc.textContent = scoreTxt(jeu); bip(qui === "station" || qui === "nul" ? "perd" : "gagne"); const g = GEN;
      setTimeout(() => { if (g !== GEN) return; S.append(el("div", { className: "fin" }, el("div", {}, el("b", {}, t), el("div", { className: "fin-b" }, el("button", { className: "plein", on: { click: rejouer } }, "Rejouer"), el("button", { on: { click: (e) => e.currentTarget.closest(".fin").remove() } }, "Voir la partie"))))); }, 700); } };
}

// ---------- les planches et les pions (Wenrexa) : les mêmes pour les échecs et les dames, chacun garde la sienne ----------
const PLANCHES = pgrille("planches") || [], PIONS = (pgrille("pions") || {}).ordre || [];
const cache10 = {};
async function poserPlanche(pl, k, n) { const u = k && purl(`planche-${k}.webp`); pl.classList.toggle("img", !!u); if (!u) { pl.style.backgroundImage = ""; return; }
  if (n !== 10) { pl.style.backgroundImage = `url(${u})`; return; }
  // 10 × 10 : on recompose le damier avec les cases de la planche
  if (!cache10[k]) { try { const im = new Image(); im.src = u; await im.decode(); const c = im.width / 8, cv = document.createElement("canvas"); cv.width = cv.height = c * 10; const x = cv.getContext("2d"); for (let i = 0; i < 100; i++) { const a = i % 10, b = (i / 10) | 0; x.drawImage(im, (a % 8) * c, (b % 8) * c, c, c, a * c, b * c, c, c); } cache10[k] = cv.toDataURL("image/jpeg", 0.9); } catch (_) { pl.classList.remove("img"); return; } }
  pl.style.backgroundImage = `url(${cache10[k]})`; }
function choixPlanche(jeu, defaut, sur) { if (!PLANCHES.length) return null; const val = gout("planche-" + jeu, defaut);
  return reglage("Planche", el("div", { className: "vignettes" }, PLANCHES.map(([k, n]) => el("button", { className: k === val ? "on" : "", "aria-label": n, on: { click: (e) => { const b = e.currentTarget; b.parentNode.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); garderGout("planche-" + jeu, k); sur(k); } } }, el("i", { style: { backgroundImage: `url(${purl(`planche-${k}.webp`)})` } }), el("span", {}, n))))); }
// une pièce qui glisse d'une case à l'autre (en cases : dx, dy), en passant par des étapes
const glisser = (n, pas, ms = 210) => { try { n.animate(pas.map(([x, y]) => ({ transform: `translate(${x * 100}%,${y * 100}%)` })), { duration: ms * (pas.length - 1), easing: pas.length > 2 ? "ease-in-out" : "cubic-bezier(.2,.8,.2,1)" }); } catch (_) { /* rien */ } };

// ====================== ÉCHECS ======================
function echecs() {
  const E = window.NXEchecs; if (!E) { V.append(el("p", {}, "Le moteur d'échecs n'a pas pu se charger.")); return null; }
  const GL = { 6: "♚", 5: "♛", 4: "♜", 3: "♝", 2: "♞", 1: "♟" }, IDX = { 6: 0, 5: 1, 3: 2, 2: 3, 4: 4, 1: 5 }, VALP = { 1: 1, 2: 3, 3: 3, 4: 5, 5: 9, 6: 0 }, NOMP = ["", "pion", "cavalier", "fou", "tour", "dame", "roi"];
  const cfg = Object.assign({ adv: "station", niv: "2", camp: 0 }, (partie("echecs") || {}).cfg || {});
  const OPT = { 1: { ms: 350, prof: 3, alea: 140 }, 2: { ms: 900, alea: 18 }, 3: { ms: 2600 } };
  const P = penseur((window.NX_MOTEURS || {}).echecs);
  const reflechir = (s, opt) => P.demander({ s, opt }, () => E.chercher(s, { ...opt, ms: Math.min(500, opt.ms) }), opt.ms * 3 + 2500);
  let S, hist = [], sel = null, cibles = [], fini = false, conseil = null, promo = null, flip = false, occupe = false;
  const pl = el("div", { className: "plateau", style: { gridTemplateColumns: "repeat(8,1fr)" } }), capH = el("div", { className: "capt" }), capB = el("div", { className: "capt" }), coups = el("div", { className: "coups" });
  const pieceVue = (p) => { const s = sprite("pieces", IDX[p & 7] + (p & 8 ? 6 : 0)); return s ? el("i", { className: "pc", style: s }) : el("i", { className: "pc glyphe " + (p & 8 ? "n" : "b") }, GL[p & 7]); };
  const rNiv = reglage("Force", choix(NIVEAUX, cfg.niv, (k) => { cfg.niv = k; sauver(); })), rCamp = reglage("Je joue", choix([["0", "Les blancs"], ["1", "Les noirs"]], String(cfg.camp), (k) => { cfg.camp = +k; nouvelle(); }));
  const bConseil = geste("conseil", "Conseil", aider);
  const C = cadre({ jeu: "echecs", scene: pl, gestes: [geste("annuler", "Annuler", annuler), bConseil, geste("tourner", "Tourner", () => { flip = !flip; dessin(); }), geste("neuf", "Nouvelle", nouvelle)],
    regles: ["Touche une pièce, puis la case où elle va.", "Toutes les règles y sont : roque (déplace le roi de deux cases), prise en passant, promotion au choix.", "Nulle par pat, triple répétition, cinquante coups sans prise ni pion, ou matériel insuffisant."],
    reglages: [choixPlanche("echecs", "noyer", (k) => poserPlanche(pl, k, 8)), reglage("Contre", choix(ADV, cfg.adv, (k) => { cfg.adv = k; voir(); nouvelle(); })), rNiv, rCamp], plus: [el("div", { className: "prises" }, capH, capB), coups] });
  const voir = () => { rNiv.hidden = rCamp.hidden = bConseil.hidden = cfg.adv !== "station"; }; voir(); poserPlanche(pl, gout("planche-echecs", "noyer"), 8);
  const tourStation = () => cfg.adv === "station" && S.t !== cfg.camp;
  const retourne = () => ((cfg.adv === "station" ? cfg.camp : 0) === 1) !== flip;
  function sauver() { garderPartie("echecs", { cfg, coups: fini ? [] : hist.map((h) => h.m) }); }
  function dessin(anime) {
    const st = E.statut(S), ech = st.echec || (st.fin && st.gagnant != null) ? S.b.indexOf(6 | (S.t ? 8 : 0)) : -1, der = hist.length ? hist[hist.length - 1].m : null, rt = retourne(), voirI = (i) => (rt ? 63 - i : i);
    pl.replaceChildren(...Array.from({ length: 64 }, (_, k) => { const i = rt ? 63 - k : k, p = S.b[i], x = i & 7, y = i >> 3;
      const c = el("button", { className: "case " + ((x + y) % 2 ? "fo" : "cl"), "aria-label": E.nom(i) + (p ? ` ${NOMP[p & 7]} ${p & 8 ? "noir" : "blanc"}` : ""), on: { click: () => clic(i) } });
      if (i === sel) c.classList.add("sel"); if (der && (der.de === i || der.a === i)) c.classList.add("der"); if (i === ech) c.classList.add("echec"); if (conseil && (conseil.de === i || conseil.a === i)) c.classList.add("conseil");
      const m = cibles.find((q) => q.a === i); if (m) c.classList.add(m.pris ? "prend" : "cible");
      if (!(k & 7)) c.append(el("span", { className: "coord r" }, String(8 - y))); if (k >= 56) c.append(el("span", { className: "coord c" }, "abcdefgh"[x]));
      if (p) { const pe = pieceVue(p); c.append(pe); if (anime && der && der.a === i) { const a = voirI(der.de), b = k; glisser(pe, [[(a & 7) - (b & 7), (a >> 3) - (b >> 3)], [0, 0]]); } }
      return c; }));
    if (promo) pl.append(el("div", { className: "promo" }, [5, 4, 3, 2].map((k) => el("button", { "aria-label": NOMP[k], on: { click: () => { const m = promo.find((q) => (q.pr & 7) === k); promo = null; if (m) faire(m); } } }, pieceVue(k | (S.t ? 8 : 0))))));
    const cnt = {}; S.b.forEach((p) => { if (p) cnt[p] = (cnt[p] || 0) + 1; }); let mat = 0; capH.replaceChildren(); capB.replaceChildren();
    for (const [k, n] of [[5, 1], [4, 2], [3, 2], [2, 2], [1, 8]]) { for (let i = cnt[k] || 0; i < n; i++) { capB.append(pieceVue(k)); mat -= VALP[k]; } for (let i = cnt[k | 8] || 0; i < n; i++) { capH.append(pieceVue(k | 8)); mat += VALP[k]; } }
    if (mat) (mat > 0 ? capH : capB).append(el("small", {}, "+" + Math.abs(mat)));
    coups.replaceChildren(...hist.flatMap((h, i) => [i % 2 ? null : el("span", { className: "n" }, i / 2 + 1 + "."), el("span", {}, h.san)]).filter(Boolean)); coups.scrollLeft = 1e6;
  }
  function statut() { const st = E.statut(S);
    if (st.fin) { fini = true; sauver(); if (st.gagnant == null) return C.fin(`Partie nulle (${st.raison}).`, "nul", nouvelle);
      if (cfg.adv === "station") { const moi = st.gagnant === cfg.camp; return C.fin(moi ? "Échec et mat. Tu gagnes !" : "Échec et mat. La Station gagne.", moi ? "toi" : "station", nouvelle); }
      return C.fin(`Échec et mat. Les ${st.gagnant ? "noirs" : "blancs"} gagnent.`, st.gagnant ? "j2" : "j1", nouvelle); }
    C.dire((st.echec ? "Échec ! " : "") + (cfg.adv === "station" ? (tourStation() ? "La Station réfléchit" : "À toi de jouer") : `Aux ${S.t ? "noirs" : "blancs"} de jouer`), tourStation()); }
  function faire(m) { hist.push({ S, m: { de: m.de, a: m.a, pr: m.pr || 0 }, san: E.notation(S, m) }); bip(m.pris ? "prise" : "pose"); S = E.jouer(S, m); sel = null; cibles = []; conseil = null; C.replier(); dessin(true); statut(); if (!fini) { sauver(); if (tourStation()) station(); } }
  async function station() { const g = GEN; const r = (await Promise.all([reflechir(S, OPT[cfg.niv]), pause(420)]))[0]; if (g !== GEN || fini || !tourStation()) return;
    const L = E.legaux(S), m = (r && L.find((q) => q.de === r.coup.de && q.a === r.coup.a && (q.pr || 0) === (r.coup.pr || 0))) || L[0]; if (m) faire(m); }
  async function aider() { if (occupe || fini || tourStation()) return; const g = GEN, n = hist.length; occupe = true; C.dire("La Station regarde", true); const r = await reflechir(S, { ms: 900 }); occupe = false; if (g !== GEN || n !== hist.length) return; if (r) conseil = r.coup; dessin(); statut(); }
  function clic(i) { if (fini || promo || tourStation()) return; const p = S.b[i], ms = cibles.filter((q) => q.a === i);
    if (sel != null && ms.length) { if (ms.length > 1) { promo = ms; return dessin(); } return faire(ms[0]); }
    if (p && i !== sel && (p & 8 ? 1 : 0) === S.t) { sel = i; cibles = E.legaux(S).filter((q) => q.de === i); bip("carte"); } else { sel = null; cibles = []; } dessin(); }
  function annuler() { if (!hist.length) return; C.commence(); do S = hist.pop().S; while (hist.length && tourStation()); fini = false; sel = null; cibles = []; conseil = promo = null; dessin(); statut(); sauver(); if (tourStation()) station(); }
  function nouvelle() { C.commence(); S = E.nouveau(); hist = []; sel = conseil = promo = null; cibles = []; fini = false; dessin(); statut(); sauver(); if (tourStation()) station(); }
  const sv = partie("echecs"); S = E.nouveau();
  if (sv && Array.isArray(sv.coups)) for (const c of sv.coups) { const m = E.legaux(S).find((q) => q.de === c.de && q.a === c.a && (q.pr || 0) === (c.pr || 0)); if (!m) break; hist.push({ S, m: c, san: E.notation(S, m) }); S = E.jouer(S, m); }
  dessin(); statut(); if (!fini && tourStation()) station();
  return P.fin;
}

// ====================== DAMES (internationales) ======================
function dames() {
  const D = window.NXDames, cfg = Object.assign({ adv: "station", niv: "2", n: 10 }, (partie("dames") || {}).cfg || {});
  const OPT = { 1: { ms: 250, alea: 60 }, 2: { ms: 800, alea: 8 }, 3: { ms: 2200 } }, P = penseur((window.NX_MOTEURS || {}).dames);
  let S, hist = [], sel = null, pas = [], fini = false, der = null, jeuP = gout("pions", "verre");
  const pl = el("div", { className: "plateau" }), prises = el("div", { className: "prises" });
  const rang = () => Math.max(0, PIONS.findIndex(([k]) => k === jeuP));
  const pionVue = (p) => { const s = sprite("pions", rang() * 2 + (p > 0 ? 0 : 1)); return el("i", { className: "pion " + (p > 0 ? "b" : "n") + (s ? " img" : "") + (Math.abs(p) === 2 ? " dame" : "") }, Math.abs(p) === 2 ? el("i", { className: "sous", style: s }) : null, el("i", { className: "disque", style: s }), Math.abs(p) === 2 ? el("b", {}, "♛") : null); };
  const rNiv = reglage("Force", choix(NIVEAUX, cfg.niv, (k) => { cfg.niv = k; sauver(); }));
  const rPions = PIONS.length ? reglage("Pions", el("div", { className: "vignettes pions" }, PIONS.map(([k, n], j) => el("button", { className: k === jeuP ? "on" : "", "aria-label": n, on: { click: (e) => { const b = e.currentTarget; b.parentNode.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); jeuP = k; garderGout("pions", k); dessin(); } } }, el("em", {}, el("i", { style: sprite("pions", j * 2) }), el("i", { style: sprite("pions", j * 2 + 1) })), el("span", {}, n))))) : null;
  const C = cadre({ jeu: "dames", scene: pl, gestes: [geste("annuler", "Annuler", annuler), geste("neuf", "Nouvelle", nouvelle)],
    regles: ["Les pions avancent d'une case en diagonale et prennent en avant comme en arrière.", "Prendre est obligatoire, et il faut jouer la rafle qui prend le plus de pièces. Les pions qui doivent prendre sont signalés.", "Pour une rafle, touche le pion, puis chaque case d'arrivée, une à une.", "Un pion qui s'arrête sur la dernière rangée devient dame : elle file sur toute la diagonale.", "Nulle après 25 coups de dames de chaque côté sans prise."],
    reglages: [choixPlanche("dames", "acajou", (k) => poserPlanche(pl, k, cfg.n)), rPions, reglage("Contre", choix(ADV, cfg.adv, (k) => { cfg.adv = k; rNiv.hidden = k !== "station"; nouvelle(); })), rNiv, reglage("Damier", choix([["10", "10 × 10"], ["8", "8 × 8"]], String(cfg.n), (k) => { cfg.n = +k; nouvelle(); }))], plus: [prises] });
  rNiv.hidden = cfg.adv !== "station";
  const tourStation = () => cfg.adv === "station" && S.t === -1;
  const sauver = () => garderPartie("dames", { cfg, S: fini ? null : S });
  const candidats = () => { const L = D.coups(S); return sel == null ? L : L.filter((m) => m.de === sel && pas.every((p, i) => m.chemin[i] === p)); };
  function dessin(m) { const n = S.n; pl.style.gridTemplateColumns = `repeat(${n},1fr)`;
    const L = fini ? [] : candidats(), tous = fini ? [] : D.coups(S), suiv = new Set(sel != null ? L.map((q) => q.chemin[pas.length]) : []), doit = new Set(tous.length && tous[0].pris.length && !tourStation() ? tous.map((q) => q.de) : []);
    const ici = pas.length ? pas[pas.length - 1] : sel, partis = new Set(pas.length && L.length ? L[0].pris.slice(0, pas.length) : []);
    pl.replaceChildren(...Array.from({ length: n * n }, (_, i) => { const x = i % n, y = (i / n) | 0, p = pas.length && i === ici ? S.b[sel] : pas.length && i === sel ? 0 : S.b[i];
      const c = el("button", { className: "case " + ((x + y) & 1 ? "fo" : "cl"), "aria-label": `case ${x + 1}, ${y + 1}` + (p ? (p > 0 ? ", blanc" : ", noir") + (Math.abs(p) === 2 ? " (dame)" : "") : ""), on: { click: () => clic(i) } });
      if (i === ici) c.classList.add("sel"); if (suiv.has(i)) c.classList.add("cible"); if (der && (der.de === i || der.chemin.includes(i))) c.classList.add("der"); if (sel == null && doit.has(i)) c.classList.add("conseil");
      if (p) { const pe = pionVue(p); if (partis.has(i)) pe.style.opacity = ".3"; c.append(pe); if (m && m.chemin[m.chemin.length - 1] === i) glisser(pe, [m.de, ...m.chemin].map((q) => [q % n - x, ((q / n) | 0) - y]), 190); }
      else if (m && m.pris.includes(i)) { const pe = pionVue(S.t); pe.classList.add("parti"); c.append(pe); }
      return c; }));
    const nb = (f) => S.b.filter(f).length, tot = n === 10 ? 20 : 12; prises.replaceChildren(...[[1, "Blancs"], [-1, "Noirs"]].map(([s, t]) => el("div", { className: "compte" }, pionVue(s), el("b", {}, String(nb((p) => p * s > 0))), el("small", {}, `${t} · ${tot - nb((p) => p * s < 0)} prises`)))); }
  function statut() { const st = D.statut(S);
    if (st.fin) { fini = true; sauver(); if (!st.gagnant) return C.fin(`Partie nulle (${st.raison}).`, "nul", nouvelle); const b = st.gagnant === 1; return cfg.adv === "station" ? C.fin(b ? "Tu gagnes !" : "La Station gagne.", b ? "toi" : "station", nouvelle) : C.fin(b ? "Les blancs gagnent." : "Les noirs gagnent.", b ? "j1" : "j2", nouvelle); }
    const mx = st.coups[0].pris.length; C.dire(tourStation() ? "La Station réfléchit" : (cfg.adv === "station" ? "À toi" : S.t === 1 ? "Aux blancs" : "Aux noirs") + (mx ? ` : prise obligatoire${mx > 1 ? ` (${mx} pièces)` : ""}` : cfg.adv === "station" ? " de jouer" : ""), tourStation()); }
  function faire(m) { hist.push(S); der = m; bip(m.pris.length ? "prise" : "pose"); S = D.jouer(S, m); sel = null; pas = []; C.replier(); dessin(m); statut(); if (!fini) { sauver(); if (tourStation()) station(m.chemin.length * 190); } }
  async function station(att = 0) { const g = GEN, o = OPT[cfg.niv]; const m = (await Promise.all([P.demander({ s: S, opt: o }, () => D.chercher(S, { ...o, ms: 300 }), o.ms * 3 + 2500), pause(380 + att)]))[0]; if (g !== GEN || fini || !tourStation()) return; const L = D.coups(S); faire((m && L.find((q) => q.de === m.de && q.chemin.join() === m.chemin.join() && q.pris.join() === m.pris.join())) || L[0]); }
  function clic(i) { if (fini || tourStation()) return;
    if (sel != null) { const s = candidats().filter((m) => m.chemin[pas.length] === i); if (s.length) { const etape = pas.length; pas.push(i); if (s.every((m) => m.chemin.length === etape + 1)) { const m = s[0]; if (etape) { hist.push(S); der = m; S = D.jouer(S, m); sel = null; pas = []; bip("prise"); dessin(); statut(); if (!fini) { sauver(); if (tourStation()) station(); } return undefined; } return faire(m); } bip("carte"); return dessin(); } if (i === sel || pas.length) { sel = null; pas = []; return dessin(); } }
    const L = D.coups(S); if (L.some((m) => m.de === i)) { sel = i; pas = []; bip("carte"); statut(); } else { sel = null; if (S.b[i] && Math.sign(S.b[i]) === S.t) { C.dire(L[0].pris.length ? "Une autre pièce doit prendre" : "Cette pièce ne peut pas bouger"); bip("erreur"); } } dessin(); return undefined; }
  function annuler() { if (!hist.length) return; C.commence(); do S = hist.pop(); while (hist.length && tourStation()); fini = false; sel = der = null; pas = []; dessin(); statut(); sauver(); }
  function nouvelle() { C.commence(); S = D.nouveau(cfg.n); hist = []; sel = der = null; pas = []; fini = false; poserPlanche(pl, gout("planche-dames", "acajou"), cfg.n); dessin(); statut(); sauver(); }
  const sv = partie("dames"); S = sv && sv.S && sv.S.b ? sv.S : D.nouveau(cfg.n); cfg.n = S.n; poserPlanche(pl, gout("planche-dames", "acajou"), cfg.n);
  dessin(); statut(); if (!fini && tourStation()) station();
  return P.fin;
}

// ====================== LES SORTS ======================
const ELEM = [["Feu", "#ff7a2f", "🜂"], ["Nature", "#58c04a", "🜃"], ["Foudre", "#8f8cff", "ϟ"], ["Eau", "#33b6e6", "🜄"], ["Ombre", "#b04ad8", "☾"], ["Arcane", "#e8c25a", "✶"]];
const SORTS_EL = [[9, 10, 11, 12, 20, 22, 28, 29, 60, 73, 77, 78, 79], [6, 7, 8, 49, 60, 61, 63, 76, 88], [26, 27, 30, 31, 32, 38, 39, 81, 82, 83], [0, 1, 2, 3, 4, 5, 13, 16, 17, 18, 41, 42, 84, 85, 86], [14, 15, 25, 45, 46, 47, 53, 56, 66, 67, 72], [19, 33, 34, 43, 44, 48, 51, 87, 89, 90, 91, 92]];
const NOMS = { frappe: [["Brasier", "Comète", "Fournaise", "Phénix"], ["Ronces", "Épines", "Racines", "Liane"], ["Éclair", "Orage", "Arc", "Fulgur"], ["Marée", "Torrent", "Geyser", "Ressac"], ["Éclipse", "Néant", "Hantise", "Abîme"], ["Prisme", "Glyphe", "Rayon", "Oracle"]],
  garde: [["Mur de flammes"], ["Écorce"], ["Champ statique"], ["Voile de brume"], ["Linceul"], ["Sceau"]], soin: [["Braise douce"], ["Sève"], ["Étincelle vive"], ["Source"], ["Murmure"], ["Aube"]] };
const bat = (a, b) => (b - a + 6) % 6 === 1 || (b - a + 6) % 6 === 2; // a bat b
function sortVisuel(icone, e) { const st = sprite("sorts", icone); const v = el("i", { className: "sort" + (st ? "" : " rune"), style: { "--el": ELEM[e][1], ...(st || {}) } }); if (!st) v.textContent = ELEM[e][2]; return v; }
function elementDuTheme() { try { const c = getComputedStyle(document.documentElement).getPropertyValue("--acc").trim(); const x = document.createElement("canvas").getContext("2d"); x.fillStyle = c; const m = /^#(..)(..)(..)/.exec(x.fillStyle); if (!m) return -1;
  const [r, g, b] = m.slice(1).map((h) => parseInt(h, 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx - mn < 0.12) return 4; let h = mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4; h = (h * 60 + 360) % 360;
  return h < 45 || h >= 330 ? 0 : h < 75 ? 5 : h < 160 ? 1 : h < 205 ? 3 : h < 260 ? 2 : 4; } catch (_) { return -1; } }

const TYPE = { frappe: "Frappe", garde: "Garde", soin: "Soin" };
function duel() {
  const cfg = Object.assign({ adv: "station" }, (partie("duel") || {}).cfg || {}), fav = elementDuTheme();
  function carte() { let e = alea(6); if (fav >= 0 && Math.random() < 0.22) e = fav; const r = Math.random(), type = r < 0.62 ? "frappe" : r < 0.82 ? "garde" : "soin", p = type === "frappe" ? 2 + alea(8) : type === "garde" ? 3 + alea(6) : 2 + alea(5), L = SORTS_EL[e];
    return { e, type, p, cout: Math.max(1, Math.ceil(p / 2)), ic: L[alea(L.length)], nom: NOMS[type][e][alea(NOMS[type][e].length)] }; }
  let J, tour = 0, attente = null, fini = false, manche = 1, libre = true;
  const haut = el("div", { className: "duelliste" }), bas = el("div", { className: "duelliste" }), arene = el("div", { className: "arene" }), mainEl = el("div", { className: "sorts" }), journal = el("div", { className: "journal" });
  const bMed = geste("neuf", "Méditer (+2)", () => choisir(tour, -1));
  const C = cadre({ jeu: "duel", scene: el("div", { className: "duel" }, haut, arene, bas, mainEl), gestes: [bMed, geste("tourner", "Nouveau duel", nouvelle)],
    regles: ["Chacun a 30 points de vie. À chaque manche, les deux choisissent un sort en secret, puis on dévoile.", "Frappe : inflige sa puissance, moins la garde de l'autre. Entre deux frappes, seule la plus forte touche, de la différence.", "Garde : bloque autant que sa puissance. Soin : rend sa puissance en points de vie.", "Un élément qui bat celui d'en face double sa puissance (le cycle est sous l'arène).", "Un sort coûte du mana ; il remonte de 2 par manche. « Méditer » : aucun sort, mais 2 de mana en plus."],
    reglages: [reglage("Contre", choix(ADV, cfg.adv, (k) => { cfg.adv = k; nouvelle(); }))],
    plus: [el("div", { className: "cycle" }, ELEM.map((e, i) => el("p", {}, el("b", {}, e[0]), ` bat ${ELEM[(i + 1) % 6][0]} et ${ELEM[(i + 2) % 6][0]}`))), journal] });
  const nomJ = (j) => (cfg.adv === "station" ? (j ? "La Station" : "Toi") : `Joueur ${j + 1}`);
  const vue = (c, on, dis) => el(on ? "button" : "div", { className: "cs", disabled: !!dis, on: on ? { click: on } : null, "aria-label": `${c.nom}, ${ELEM[c.e][0]}, ${TYPE[c.type]} ${c.p}, coûte ${c.cout}` }, sortVisuel(c.ic, c.e), el("span", { className: "cout" }, String(c.cout)), el("b", {}, String(c.p)), el("small", {}, TYPE[c.type]), el("em", {}, ELEM[c.e][0]));
  const vide = (t) => el("div", { className: "cs vide" }, t);
  function barres() { [bas, haut].forEach((n, j) => { const pv = Math.max(0, J[j].pv); n.replaceChildren(el("b", {}, nomJ(j)), el("span", { className: "pv" }, el("i", { style: { transform: `scaleX(${pv / 30})` } })), el("em", {}, String(pv)), el("small", {}, `${J[j].mana} mana`)); }); }
  function mainVue() { const j = tour; mainEl.replaceChildren(...(fini ? [] : J[j].main.map((c, i) => vue(c, () => choisir(j, i), c.cout > J[j].mana)))); bMed.disabled = fini; bMed.classList.toggle("appel", !fini && J[j].main.every((c) => c.cout > J[j].mana)); libre = !fini; if (!fini) C.dire(cfg.adv === "deux" ? `${nomJ(j)} : choisis ton sort` : `Manche ${manche} : choisis ton sort`); }
  function ia() { const me = J[1], lui = J[0]; let best = -1, bv = 0.5; me.main.forEach((c, i) => { if (c.cout > me.mana) return; let v = c.type === "frappe" ? c.p * 1.4 + (lui.pv <= c.p ? 20 : 0) : c.type === "garde" ? c.p * 0.8 + (me.pv < 12 ? 3 : 0) : me.pv < 18 ? c.p * 1.3 : -2; v += Math.random() * 2.5 - c.cout * 0.3; if (v > bv) { bv = v; best = i; } }); return best; }
  const prendre = (j, i) => { if (i < 0) { J[j].mana = Math.min(10, J[j].mana + 2); return null; } const c = J[j].main[i]; J[j].mana -= c.cout; J[j].main[i] = carte(); return c; };
  async function choisir(j, i) { if (!libre || fini || (i >= 0 && J[j].main[i].cout > J[j].mana)) return; libre = false; bMed.disabled = true; const g = GEN; C.replier(); const c = prendre(j, i); bip("carte");
    if (cfg.adv === "deux" && j === 0) { attente = c; tour = 1; mainEl.replaceChildren(); arene.replaceChildren(vide("?"), vide("")); barres(); C.dire("Passe l'appareil au joueur 2"); await pause(1300); if (g === GEN) mainVue(); return; }
    const [a, b] = cfg.adv === "deux" ? [attente, c] : [c, prendre(1, ia())]; tour = 0; resoudre(a, b, g); }
  async function resoudre(a, b, g) {
    const ef = (x, y) => (x ? x.p * (y && bat(x.e, y.e) ? 2 : 1) : 0), pa = ef(a, b), pb = ef(b, a), ta = a && a.type, tb = b && b.type, va = a ? vue(a) : vide("Médite"), vb = b ? vue(b) : vide("Médite");
    if (a && pa > a.p) va.append(el("u", {}, "×2")); if (b && pb > b.p) vb.append(el("u", {}, "×2")); mainEl.querySelectorAll("button").forEach((x) => (x.disabled = true)); va.dataset.q = nomJ(0); vb.dataset.q = nomJ(1); arene.replaceChildren(va, vb); C.dire(`${a ? a.nom : "Méditation"} contre ${b ? b.nom : "méditation"}`); await pause(650); if (g !== GEN) return; bip("prise");
    const dmg = [0, 0], soin = [ta === "soin" ? pa : 0, tb === "soin" ? pb : 0];
    if (ta === "frappe" && tb === "frappe") { if (pa > pb) dmg[1] = pa - pb; else dmg[0] = pb - pa; } else { if (ta === "frappe") dmg[1] = Math.max(0, pa - (tb === "garde" ? pb : 0)); if (tb === "frappe") dmg[0] = Math.max(0, pb - (ta === "garde" ? pa : 0)); }
    [0, 1].forEach((j) => { J[j].pv = Math.min(30, J[j].pv + soin[j]) - dmg[j]; J[j].mana = Math.min(10, J[j].mana + 2); const n = [va, vb][j]; if (dmg[j]) { n.classList.add("touche"); n.append(el("i", { className: "chiffre" }, "−" + dmg[j])); } else if (soin[j]) n.append(el("i", { className: "chiffre soin" }, "+" + soin[j])); });
    const V2 = cfg.adv === "station" ? ["Tu perds", "La Station perd", "tu te soignes", "la Station se soigne"] : ["Joueur 1 perd", "Joueur 2 perd", "joueur 1 se soigne", "joueur 2 se soigne"], t = [0, 1].map((j) => [dmg[j] ? `${V2[j]} ${dmg[j]}` : "", soin[j] ? `${V2[j + 2]} de ${soin[j]}` : ""].filter(Boolean).join(", ")).filter(Boolean).join(" · ") || "Les sorts s'annulent";
    const T = t[0].toUpperCase() + t.slice(1); C.dire(T); journal.prepend(el("p", {}, `${manche}. ${a ? a.nom : "Méditation"} contre ${b ? b.nom : "méditation"} : ${t}.`)); manche++; barres(); await pause(1300); if (g !== GEN) return;
    if (J[0].pv <= 0 || J[1].pv <= 0) { fini = true; mainVue(); garderPartie("duel", { cfg }); const q = J[0].pv === J[1].pv ? -1 : J[0].pv > J[1].pv ? 0 : 1; return C.fin(q < 0 ? "Égalité : les deux tombent." : cfg.adv === "station" ? (q ? "La Station gagne le duel." : "Tu gagnes le duel !") : `${nomJ(q)} gagne le duel !`, q < 0 ? "nul" : cfg.adv === "station" ? (q ? "station" : "toi") : q ? "j2" : "j1", nouvelle); }
    garderPartie("duel", { cfg, J, manche }); mainVue(); return undefined; }
  function pret() { arene.replaceChildren(vide(nomJ(0)), vide(nomJ(1))); barres(); mainVue(); }
  function nouvelle() { C.commence(); J = [0, 1].map(() => ({ pv: 30, mana: 3, main: Array.from({ length: 5 }, carte) })); tour = 0; fini = false; attente = null; manche = 1; journal.replaceChildren(); garderPartie("duel", { cfg }); pret(); }
  const sv = partie("duel"); if (sv && sv.J) { J = sv.J; manche = sv.manche || 1; pret(); } else nouvelle();
  return null;
}

function memoire() {
  const TAILLES = { petit: 8, moyen: 12, grand: 18 };
  let joueurs = 1, taille = gout("memoire", "moyen"), cartes, vus = [], j = 0, pts = [0, 0], n = 0, bloque = false, t0 = 0, tic = null, fini = false;
  const G = el("div", { className: "mem" });
  const C = cadre({ jeu: "memoire", scene: G, gestes: [geste("tourner", "Mélanger", nouvelle)], regles: ["Retourne deux cartes : le même sort, elles restent ; sinon elles se cachent.", "Seul, le but est de finir en peu de coups : ton record est gardé pour chaque taille.", "À deux, une paire trouvée fait rejouer."],
    reglages: [reglage("Joueurs", choix([["1", "Seul"], ["2", "À deux, ici"]], "1", (k) => { joueurs = +k; nouvelle(); })), reglage("Cartes", choix([["petit", "8 paires"], ["moyen", "12 paires"], ["grand", "18 paires"]], taille, (k) => { taille = k; garderGout("memoire", k); nouvelle(); }))] });
  const rec = () => (MEM.scores.memoire || {})["record-" + taille], chrono = () => (t0 ? Math.floor((Date.now() - t0) / 1000) : 0);
  const dire = () => { if (!fini) C.dire(joueurs === 1 ? (n ? `${n} coup${n > 1 ? "s" : ""} · ${chrono()} s` : rec() ? `Ton record : ${rec()} coups` : "Trouve les paires") : `Joueur ${j + 1} · ${pts[0]} à ${pts[1]}`); };
  function nouvelle() { C.commence(); clearInterval(tic); const fav = elementDuTheme(), pool = []; ELEM.forEach((_, e) => SORTS_EL[e].forEach((ic) => pool.push({ ic, e }))); melanger(pool); if (fav >= 0) pool.sort((a, b) => (b.e === fav) - (a.e === fav));
    const deja = new Set(), choisis = pool.filter((c) => !deja.has(c.ic) && deja.add(c.ic)).slice(0, TAILLES[taille]); cartes = melanger([...choisis, ...choisis].map((c) => ({ ...c, ok: false }))); G.dataset.n = TAILLES[taille]; vus = []; j = 0; pts = [0, 0]; n = 0; t0 = 0; bloque = fini = false;
    G.replaceChildren(...cartes.map((c, i) => (c.el = el("button", { "aria-label": "carte cachée", on: { click: () => clic(i) } }, el("span", {}, el("i", { className: "dos" }, "術"), sortVisuel(c.ic, c.e)))))); dire(); }
  const montrer = (i, o) => { cartes[i].el.classList.toggle("vu", o); cartes[i].el.setAttribute("aria-label", o ? "sort " + ELEM[cartes[i].e][0] : "carte cachée"); };
  async function clic(i) { if (bloque || fini || cartes[i].ok || vus.includes(i)) return; const g = GEN; C.replier(); if (!t0) { t0 = Date.now(); tic = setInterval(dire, 1000); } vus.push(i); montrer(i, true); bip("carte"); if (vus.length < 2) return; n++; bloque = true; const [a, b] = vus;
    if (cartes[a].ic === cartes[b].ic) { await pause(260); if (g !== GEN) return; [a, b].forEach((k) => { cartes[k].ok = true; cartes[k].el.classList.add("ok"); }); pts[j]++; bip("pose"); } else { await pause(850); if (g !== GEN) return; montrer(a, false); montrer(b, false); if (joueurs === 2) j = 1 - j; }
    vus = []; bloque = false; dire(); if (!cartes.every((c) => c.ok)) return; const s = chrono(); fini = true; clearInterval(tic);
    if (joueurs === 1) { const r = rec(), neuf = !r || n < r; if (neuf) { (MEM.scores.memoire = MEM.scores.memoire || {})["record-" + taille] = n; garder(); } C.fin(`${n} coups, ${s} s.${neuf ? " Nouveau record !" : ` Record : ${r}.`}`, null, nouvelle); } else C.fin(pts[0] === pts[1] ? "Égalité !" : `Le joueur ${pts[0] > pts[1] ? 1 : 2} gagne !`, pts[0] === pts[1] ? "nul" : pts[0] > pts[1] ? "j1" : "j2", nouvelle); }
  nouvelle(); return () => clearInterval(tic);
}

// ====================== PUISSANCE 4 ======================
// le moteur (dans le Worker) : alpha-bêta en approfondissement progressif, alignements comptés au fil des coups
const MOTEUR_P4 = function (G) {
  const L = [], CASE = Array.from({ length: 42 }, () => []); for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const X = x + dx * 3, Y = y + dy * 3; if (X > 6 || Y < 0 || Y > 5) continue; const l = [0, 1, 2, 3].map((k) => (y + dy * k) * 7 + x + dx * k); l.forEach((i) => CASE[i].push(L.length)); L.push(l); }
  const PD = [0, 1, 7, 45, 0], ORDRE = [3, 2, 4, 1, 5, 0, 6];
  function chercher(g0, { ms = 800, prof = 20, alea = 0 }) { const g = g0.slice(), n1 = new Int8Array(L.length), n2 = new Int8Array(L.length), h = new Int8Array(7); let nb = 0, ev = 0, noeuds = 0, stop = false; const fin = Date.now() + ms, val = (k) => (n1[k] && n2[k] ? 0 : PD[n1[k]] - PD[n2[k]]);
    const pose = (i, j, s) => { let w = false; const N = j === 1 ? n1 : n2; for (const k of CASE[i]) { ev -= val(k); N[k] += s; if (N[k] === 4) w = true; ev += val(k); } g[i] = s > 0 ? j : 0; nb += s; h[i % 7] += s; return w; }; const G0 = g0.slice(); g.fill(0); for (let i = 41; i >= 0; i--) if (G0[i]) pose(i, G0[i], 1);
    const nm = (j, d, a, b) => { if (nb === 42) return 0; if (!(++noeuds & 1023) && Date.now() > fin) stop = true; if (stop) return 0; let v = -1e9; for (const x of ORDRE) { if (h[x] > 5) continue; const i = (5 - h[x]) * 7 + x, w = pose(i, j, 1); const s = w ? 100000 - nb : d <= 1 ? (j === 1 ? ev : -ev) : -nm(3 - j, d - 1, -b, -a); pose(i, j, -1); if (s > v) v = s; if (v > a) a = v; if (a >= b) break; } return v; };
    let bon = null; for (let d = 1; d <= prof && !stop; d++) { const R = []; for (const x of ORDRE) { if (h[x] > 5) continue; const i = (5 - h[x]) * 7 + x, w = pose(i, 2, 1); const s = w ? 100000 - nb : d <= 1 ? -ev : -nm(1, d - 1, -1e9, 1e9); pose(i, 2, -1); if (stop) break; R.push([x, s]); } if (stop && bon) break; if (R.length) bon = R; if (R.some((r) => r[1] > 90000)) break; }
    const mx = Math.max(...bon.map((r) => r[1])), ok = bon.filter((r) => r[1] >= mx - (mx > 90000 ? 0 : alea)); return ok[Math.floor(Math.random() * ok.length)][0]; }
  if (typeof document === "undefined") G.addEventListener("message", (e) => { const { g, opt, id } = e.data; try { G.postMessage({ id, r: chercher(g, opt) }); } catch (err) { G.postMessage({ id, err: String(err) }); } }); else G.NXP4 = { chercher, L };
};
MOTEUR_P4(window);
function p4() {
  const cfg = Object.assign({ adv: "station", niv: "2", premier: 1 }, (partie("p4") || {}).cfg || {}), OPT = { 1: { ms: 200, prof: 2, alea: 14 }, 2: { ms: 500, prof: 6, alea: 1 }, 3: { ms: 1500, prof: 30 } }, P = penseur("(" + MOTEUR_P4 + ")(self)");
  let g, t, fini, hist = [];
  const grille = el("div", { className: "p4-jetons" }), T = el("div", { className: "p4" }, grille, el("div", { className: "p4-face", "aria-hidden": "true" }), el("div", { className: "p4-cols" }, Array.from({ length: 7 }, (_, x) => el("button", { "aria-label": `Colonne ${x + 1}`, on: { click: () => clic(x) } }))));
  const rNiv = reglage("Force", choix(NIVEAUX, cfg.niv, (k) => { cfg.niv = k; garderPartie("p4", { cfg, g, t }); })), rPrem = reglage("Commence", choix([["1", "Moi"], ["2", "La Station"]], String(cfg.premier), (k) => { cfg.premier = +k; nouvelle(); })), voir = () => { rNiv.hidden = rPrem.hidden = cfg.adv !== "station"; };
  const C = cadre({ jeu: "p4", scene: T, gestes: [geste("annuler", "Annuler", annuler), geste("neuf", "Nouvelle", nouvelle)], regles: ["Touche une colonne : ton jeton tombe tout en bas.", "Le premier qui aligne quatre jetons, dans n'importe quel sens, gagne."], reglages: [reglage("Contre", choix(ADV, cfg.adv, (k) => { cfg.adv = k; voir(); nouvelle(); })), rNiv, rPrem] }); voir();
  const gagne = () => window.NXP4.L.find((l) => g[l[0]] && l.every((i) => g[i] === g[l[0]])), bas = (x) => { for (let y = 5; y >= 0; y--) if (!g[y * 7 + x]) return y * 7 + x; return -1; }, tourStation = () => cfg.adv === "station" && t === 2;
  const dessin = (neuf = -1, w = null) => grille.replaceChildren(...g.map((v, i) => el("i", { className: v ? `j${v}` + (i === neuf ? " tombe" : "") + (w && w.includes(i) ? " gagne" : "") : "", style: { "--h": ((i / 7) | 0) + 1 } })));
  const dire = () => C.dire(tourStation() ? "La Station réfléchit" : cfg.adv === "station" ? "À toi : choisis une colonne" : `Au joueur ${t} (${t === 1 ? "rouge" : "ivoire"})`, tourStation());
  function poser(x) { const i = bas(x); if (i < 0) { bip("erreur"); return; } hist.push(g.slice()); g[i] = t; bip("pose"); C.replier(); const w = gagne(); dessin(i, w);
    if (w || g.every(Boolean)) { fini = true; garderPartie("p4", { cfg }); const q = w && g[w[0]]; C.fin(!w ? "Grille pleine : nulle." : cfg.adv === "station" ? (q === 1 ? "Quatre alignés, tu gagnes !" : "La Station aligne quatre.") : `Le joueur ${q} gagne !`, !w ? "nul" : cfg.adv === "station" ? (q === 1 ? "toi" : "station") : "j" + q, nouvelle); return; }
    t = 3 - t; dire(); garderPartie("p4", { cfg, g, t }); if (tourStation()) station(); }
  async function station() { const n = GEN, o = OPT[cfg.niv], x = (await Promise.all([P.demander({ g, opt: o }, () => window.NXP4.chercher(g, { ...o, ms: 250 }), o.ms * 3 + 2500), pause(600)]))[0]; if (n === GEN && !fini && tourStation()) poser(x); }
  function clic(x) { if (!fini && !tourStation()) poser(x); }
  function annuler() { if (!hist.length) return; C.commence(); if (fini) t = 3 - t; fini = false; do { g = hist.pop(); t = 3 - t; } while (hist.length && tourStation()); if (tourStation()) t = cfg.premier; dessin(); dire(); garderPartie("p4", { cfg, g, t }); if (tourStation()) station(); }
  function nouvelle() { C.commence(); g = Array(42).fill(0); t = cfg.adv === "station" ? cfg.premier : 1; fini = false; hist = []; dessin(); dire(); garderPartie("p4", { cfg }); if (tourStation()) station(); }
  const sv = partie("p4"); if (sv && sv.g) { g = sv.g; t = sv.t; fini = false; dessin(); dire(); if (tourStation()) station(); } else nouvelle();
  return P.fin;
}

// ====================== HUIT AMÉRICAIN ======================
function huit() {
  const CO = ["s", "h", "d", "c"], SYM = { s: "♠", h: "♥", d: "♦", c: "♣" }, NOMC = { s: "pique", h: "cœur", d: "carreau", c: "trèfle" }, NV = { 1: "A", 11: "V", 12: "D", 13: "R" };
  let nb = 2, pioche, defausse, J, couleur, tour, sens, aPiocher, fini, choixC = false, apresPioche = null;
  const advs = el("div", { className: "advs" }), tab = el("div", { className: "tapis" }), mm = el("div", { className: "main" });
  const bPioche = geste("neuf", "Piocher", piocher), bPasse = geste("tourner", "Garder et passer", passer);
  nb = gout("huit-joueurs", 2); let styleC = gout("cartes", "nettes");
  const C = cadre({ jeu: "huit", scene: el("div", { className: "huit" }, advs, tab, mm), gestes: [bPioche, bPasse, geste("tourner", "Nouvelle donne", nouvelle)],
    regles: ["Pose une carte de la même couleur ou de la même valeur que celle du dessus. Les cartes possibles sont levées.", "Le 8 se pose sur tout et change la couleur demandée.", "Le 2 fait piocher 2 cartes au suivant, sauf s'il répond avec un 2 : la punition s'additionne.", "Le Valet fait sauter un tour. L'As change le sens (à deux, tu rejoues).", "Le premier qui n'a plus de cartes gagne."],
    reglages: [reglage("Adversaires", choix([["2", "1"], ["3", "2"], ["4", "3"]], String(nb), (k) => { nb = +k; garderGout("huit-joueurs", nb); nouvelle(); })), pgrille("cartes") ? reglage("Cartes", choix([["nettes", "Nettes"], ["pixel", "Pixel"]], styleC, (k) => { styleC = k; garderGout("cartes", k); dessin(); })) : null] });
  const idx = (c) => CO.indexOf(c.c) * 13 + c.v - 1;
  function vueC(c, jouable, on, cls = "") { const st = styleC === "pixel" ? sprite("cartes", c ? idx(c) : 52) : null; const b = el(on ? "button" : "div", { className: "cte " + cls + (jouable ? " jouable" : "") + (st ? " pix" : c ? (c.c === "h" || c.c === "d" ? " r" : "") : " dos"), style: st, on: on ? { click: on } : null, "aria-label": c ? `${NV[c.v] || c.v} de ${NOMC[c.c]}` : "pioche" });
    if (!st && c) b.append(el("span", {}, NV[c.v] || String(c.v), el("i", {}, SYM[c.c])), el("b", {}, SYM[c.c])); return b; }
  const dessus = () => defausse[defausse.length - 1];
  const peut = (c) => (aPiocher ? c.v === 2 : c.v === 8 || c.c === couleur || c.v === dessus().v);
  const nomJ = (j) => (j === 0 ? "Toi" : nb > 2 ? `Station ${j}` : "La Station"); let dit = ""; // ce que la Station vient de faire, lisible avant le coup suivant
  function dessin() {
    advs.replaceChildren(...J.slice(1).map((m, k) => el("div", { className: "advj" + (tour === k + 1 && !fini ? " tour" : "") }, el("span", { className: "eventail" }, m.slice(0, 7).map((_, q, a) => el("i", { style: { "--q": q - (Math.min(7, a.length) - 1) / 2 } }))), el("b", {}, nb > 2 ? `Station ${k + 1}` : "La Station"), el("small", {}, `${m.length} carte${m.length > 1 ? "s" : ""}`))));
    const monTour = tour === 0 && !fini && !choixC, pi = vueC(null, false, piocher, monTour && !apresPioche && !J[0].some(peut) ? "appel" : "");
    tab.replaceChildren(pi, vueC(dessus(), false, null, "vole"), el("div", { className: "demande" + (couleur === "h" || couleur === "d" ? " r" : "") }, el("b", {}, SYM[couleur]), el("small", {}, aPiocher ? `Punition : +${aPiocher}` : NOMC[couleur])));
    J[0].sort((a, b) => CO.indexOf(a.c) - CO.indexOf(b.c) || a.v - b.v);
    if (choixC) mm.replaceChildren(el("div", { className: "couleurs" }, CO.map((c) => el("button", { className: c === "h" || c === "d" ? "r" : "", "aria-label": NOMC[c], on: { click: () => { couleur = c; choixC = false; suivant(dessus()); } } }, SYM[c]))));
    else { const n = J[0].length; mm.style.setProperty("--n", Math.max(2, Math.min(n, 9))); mm.replaceChildren(...Array.from({ length: Math.ceil(n / 9) }, (_, r) => el("div", { className: "rang" }, J[0].slice(r * 9, r * 9 + 9).map((c) => vueC(c, monTour && peut(c) && (!apresPioche || c === apresPioche), () => jouer(c), monTour ? "" : "attend"))))); }
    bPioche.disabled = !monTour || !!apresPioche; bPioche.lastChild.textContent = aPiocher ? `Piocher ${aPiocher}` : "Piocher"; bPasse.hidden = !apresPioche;
  }
  function tirer() { if (!pioche.length) { const h = defausse.pop(); pioche = melanger(defausse); defausse = [h]; } return pioche.pop(); }
  function jouer(c) { if (tour !== 0 || fini || choixC || !peut(c) || (apresPioche && c !== apresPioche)) return; apresPioche = null; J[0].splice(J[0].indexOf(c), 1); defausse.push(c); couleur = c.c; bip("carte");
    C.replier(); if (c.v === 8 && J[0].length) { choixC = true; dessin(); C.dire("Ton 8 : quelle couleur demandes-tu ?"); return; } suivant(c); }
  function piocher() { if (tour !== 0 || fini || choixC || apresPioche) return;
    if (aPiocher) { for (let k = 0; k < aPiocher; k++) { const c = tirer(); if (c) J[0].push(c); } dit = `Tu pioches ${aPiocher} cartes et tu passes`; aPiocher = 0; bip("erreur"); avancer(1); return; }
    const c = tirer(); if (!c) return avancer(1); J[0].push(c); bip("carte"); if (peut(c)) { apresPioche = c; C.dire("Cette carte va : pose-la, ou garde-la"); dessin(); return; } dit = "Rien à poser : tu passes"; avancer(1); }
  function passer() { apresPioche = null; avancer(1); }
  // l'effet d'une carte posée, puis le joueur suivant
  function suivant(c) {
    if (!J[tour].length) return finir(tour);
    let saut = 1;
    if (c.v === 2) aPiocher += 2;
    if (c.v === 11) saut = 2;
    if (c.v === 1) { sens = -sens; if (J.length === 2) saut = 2; }
    avancer(saut);
  }
  function avancer(k) { tour = (tour + sens * k + J.length * 4) % J.length; dessin(); garderPartie("huit", fini ? null : { nb, pioche, defausse, J, couleur, tour, sens, aPiocher }); if (!fini && tour !== 0) station(); else if (!fini) { const x = dit; dit = ""; C.dire(aPiocher ? `Réponds avec un 2, ou pioche ${aPiocher}` : x ? `${x}. À toi` : "À toi de jouer"); } }
  async function station() { const j = tour, g = GEN; C.dire(aPiocher || !dit ? `${nomJ(j)} joue` : dit, true); await pause(dit ? 1300 : 850); dit = ""; if (g !== GEN || fini || tour !== j) return;
    const M = J[j], ok = M.filter(peut);
    if (ok.length) { // garde les 8 pour la fin, préfère les cartes qui gênent le suivant quand il a peu de cartes
      const proch = J[(j + sens + J.length) % J.length].length; ok.sort((a, b) => (a.v === 8) - (b.v === 8) || ((proch <= 2 ? (b.v === 2 || b.v === 11) : 0) - (proch <= 2 ? (a.v === 2 || a.v === 11) : 0)));
      const c = ok[0]; M.splice(M.indexOf(c), 1); defausse.push(c); couleur = c.c; bip("carte");
      if (c.v === 8) { const n = {}; M.forEach((x) => { n[x.c] = (n[x.c] || 0) + 1; }); couleur = Object.keys(n).sort((a, b) => n[b] - n[a])[0] || c.c; dit = `${nomJ(j)} pose un 8 et demande ${NOMC[couleur]}`; }
      suivant(c); return; }
    if (aPiocher) { for (let k = 0; k < aPiocher; k++) { const c = tirer(); if (c) M.push(c); } dit = `${nomJ(j)} pioche ${aPiocher} cartes`; aPiocher = 0; avancer(1); return; }
    const c = tirer(); if (c) { M.push(c); if (peut(c) && c.v !== 8) { M.splice(M.indexOf(c), 1); defausse.push(c); couleur = c.c; suivant(c); return; } } avancer(1); }
  function finir(j) { fini = true; garderPartie("huit", null); dessin(); C.fin(j === 0 ? "Plus de cartes : tu gagnes !" : `${nomJ(j)} a posé sa dernière carte.`, j === 0 ? "toi" : "station", nouvelle); }
  function nouvelle() { C.commence(); dit = ""; const p = []; CO.forEach((c) => { for (let v = 1; v <= 13; v++) p.push({ c, v }); }); pioche = melanger(p); J = Array.from({ length: nb }, () => []); const n = nb === 2 ? 8 : 7;
    for (let i = 0; i < n; i++) J.forEach((m) => m.push(pioche.pop()));
    let h = pioche.pop(); while ([8, 2, 11, 1].includes(h.v)) { pioche.unshift(h); h = pioche.pop(); } defausse = [h]; couleur = h.c; tour = 0; sens = 1; aPiocher = 0; fini = false; choixC = false; apresPioche = null;
    dessin(); C.dire("À toi : même couleur, même valeur, ou un 8"); }
  const sv = partie("huit"); if (sv && sv.J) { ({ nb, pioche, defausse, J, couleur, tour, sens, aPiocher } = sv); fini = false; choixC = false; apresPioche = null; dessin(); C.dire("La partie reprend : à toi"); if (tour !== 0) station(); } else nouvelle();
  return null;
}

// ====================== YAMS ======================
function yams() {
  const CASES = [["1", "As", "total des 1"], ["2", "Deux", "total des 2"], ["3", "Trois", "total des 3"], ["4", "Quatre", "total des 4"], ["5", "Cinq", "total des 5"], ["6", "Six", "total des 6"],
    ["brelan", "Brelan", "3 dés pareils : somme des dés"], ["carre", "Carré", "4 dés pareils : somme des dés"], ["full", "Full", "3 + 2 pareils : 25"], ["ps", "Petite suite", "4 qui se suivent : 30"], ["gs", "Grande suite", "5 qui se suivent : 40"], ["yams", "Yams", "5 pareils : 50"], ["chance", "Chance", "somme des dés"]];
  let joueurs = [{ nom: "Toi", ia: false }, { nom: "Station", ia: true }], J, j, des, garde, lancers, fini, roule = false;
  const D = el("div", { className: "des" }), feuille = el("div", { className: "feuille" }), lancer = el("button", { className: "lancer", on: { click: () => { if (!joueurs[j].ia) lancerDes(); } } }, "Lancer les dés"), rJ = el("div", { className: "choix" });
  const C = cadre({ jeu: "yams", scene: el("div", { className: "yams" }, D, lancer, feuille), gestes: [geste("neuf", "Nouvelle", nouvelle)],
    regles: ["Trois lancers par tour. Touche les dés à garder, puis relance les autres.", "Inscris ensuite ton score dans une case libre : 0 si la combinaison n'y est pas.", "Full 25, petite suite 30, grande suite 40, yams 50 ; brelan, carré et chance : la somme des dés.", "63 points ou plus de As à Six : 35 points de bonus."], reglages: [reglage("Joueurs", rJ)] });
  // qui joue : toi, puis jusqu'à trois autres (Station ou personne)
  const nommer = () => { let h = 1; const ia = joueurs.filter((p) => p.ia).length; let s = 0; joueurs.forEach((p, k) => { if (!k) return; p.nom = p.ia ? "Station" + (ia > 1 ? " " + ++s : "") : "Joueur " + ++h; }); };
  function dessinCfg() { nommer(); rJ.replaceChildren(...joueurs.map((p, k) => el("button", { className: "on", title: k ? "Retirer" : "", on: { click: () => { if (!k || joueurs.length < 2) return; joueurs.splice(k, 1); dessinCfg(); nouvelle(); } } }, p.nom + (k ? "  ×" : ""))), ...(joueurs.length < 4 ? [["+ Une personne", false], ["+ La Station", true]].map(([t, ia]) => el("button", { on: { click: () => { joueurs.push({ nom: "", ia }); dessinCfg(); nouvelle(); } } }, t)) : [])); }
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function pts(k, d) { const c = [0, 0, 0, 0, 0, 0, 0]; d.forEach((v) => c[v]++); const s = d.reduce((a, b) => a + b, 0), mx = Math.max(...c), u = new Set(d), suite = (L) => L.every((v) => u.has(v));
    if (/^[1-6]$/.test(k)) return c[+k] * +k; if (k === "brelan") return mx >= 3 ? s : 0; if (k === "carre") return mx >= 4 ? s : 0; if (k === "full") return c.includes(3) && c.includes(2) ? 25 : 0;
    if (k === "ps") return suite([1, 2, 3, 4]) || suite([2, 3, 4, 5]) || suite([3, 4, 5, 6]) ? 30 : 0; if (k === "gs") return suite([1, 2, 3, 4, 5]) || suite([2, 3, 4, 5, 6]) ? 40 : 0; if (k === "yams") return mx === 5 ? 50 : 0; return s; }
  const haut = (f) => [1, 2, 3, 4, 5, 6].reduce((a, k) => a + (f[k] || 0), 0), total = (f) => Object.values(f).reduce((a, b) => a + b, 0) + (haut(f) >= 63 ? 35 : 0);
  const peutGarder = () => lancers > 0 && lancers < 3 && !fini && !J[j].ia && !roule;
  function dessinDes(anim) { D.replaceChildren(...des.map((v, i) => { const b = el("button", { className: "de" + (garde[i] ? " garde" : "") + (v ? "" : " vierge") + (anim && !garde[i] ? " roule" : ""), "aria-label": `dé ${v || "pas encore lancé"}` + (garde[i] ? ", gardé" : ""), "aria-pressed": String(!!garde[i]), on: { click: () => { if (!peutGarder()) return; garde[i] = garde[i] ? 0 : 1; bip("des"); b.classList.toggle("garde", !!garde[i]); b.setAttribute("aria-pressed", String(!!garde[i])); dire(); } } }); for (let k = 0; k < 9; k++) b.append(el("i", { className: PIPS[v || 1 + ((i * 2 + 4) % 6)].includes(k) ? "p" : "" })); return b; })); }
  function dessinTable() { const bloc = (L, pied) => el("table", {}, el("tr", {}, el("th", {}, ""), J.map((p, k) => el("th", { className: k === j && !fini ? "moi" : "" }, p.nom))), L.map(([k, nom, aide]) => el("tr", {}, el("td", { title: aide }, nom), J.map((p, q) => { const pris = p.f[k] != null, ok = q === j && !pris && lancers > 0 && !fini && !p.ia && !roule, v = ok ? pts(k, des) : null;
      return el("td", {}, ok ? el("button", { className: v ? "" : "zero", "aria-label": `Inscrire ${v} en ${nom}`, on: { click: () => inscrire(k) } }, String(v)) : pris ? String(p.f[k]) : ""); }))), pied);
    const ligne = (n, f) => el("tr", { className: "total" }, el("td", {}, n), J.map((p) => el("td", {}, f(p)))); feuille.className = "feuille" + (J.length > 2 ? " large" : "");
    feuille.replaceChildren(bloc(CASES.slice(0, 6), ligne("Bonus", (p) => (haut(p.f) >= 63 ? "+35" : `${haut(p.f)}/63`))), bloc(CASES.slice(6), ligne("Total", (p) => String(total(p.f))))); }
  async function lancerDes() { if (fini || lancers >= 3 || roule || (lancers && garde.every(Boolean))) return; const g = GEN; roule = true; lancers++; C.replier(); bip("des"); lancer.disabled = true; des = des.map((v, i) => (garde[i] && v ? v : 1 + alea(6))); dessinDes(true); dessinTable(); await pause(480); if (g !== GEN) return; roule = false; dire(); dessinTable(); }
  function dire() { const p = J[j], reste = 3 - lancers; lancer.hidden = p.ia || fini; lancer.disabled = !reste || roule || (lancers > 0 && garde.every(Boolean)); lancer.textContent = !lancers ? "Lancer les dés" : reste ? `Relancer (encore ${reste})` : "Choisis une case";
    C.dire(p.ia ? `${p.nom} joue` : (J.filter((x) => !x.ia).length > 1 ? p.nom + " : " : "") + (!lancers ? "lance les dés" : reste ? "garde des dés, ou inscris une case" : "inscris une case"), p.ia); }
  function inscrire(k) { J[j].f[k] = pts(k, des); bip("pose");
    if (J.every((p) => Object.keys(p.f).length === CASES.length)) { fini = true; dessinTable(); lancer.hidden = true; const b = J.map((p) => total(p.f)), m = Math.max(...b), g = J.filter((p, q) => b[q] === m), s = (MEM.scores.yams = MEM.scores.yams || {}); s.record = Math.max(s.record || 0, b[0]); garderPartie("yams", null);
      return C.fin(g.length > 1 ? `Égalité à ${m} points.` : g[0] === J[0] ? `Tu gagnes avec ${m} points !` : `${g[0].nom} gagne avec ${m} points.`, J.length < 2 ? null : g.length > 1 ? "nul" : g[0] === J[0] ? "toi" : g[0].ia ? "station" : null, nouvelle); }
    j = (j + 1) % J.length; tourNeuf(); garderPartie("yams", { joueurs, J, j }); return undefined; }
  function tourNeuf() { des = [0, 0, 0, 0, 0]; garde = [0, 0, 0, 0, 0]; lancers = 0; roule = false; dessinDes(); dessinTable(); dire(); if (J[j].ia && !fini) tourIA(); }
  // la Station au yams : elle vise la combinaison la plus payante encore libre
  function valeurCase(k, d, f) { const v = pts(k, d); const libres = CASES.filter(([c]) => f[c] == null).length;
    if (/^[1-6]$/.test(k)) { const n = v / +k; return v + (n >= 3 ? 12 : n === 2 ? -3 : -8) + (haut(f) + v >= 63 && haut(f) < 63 ? 30 : 0); }
    if (k === "chance") return libres > 3 ? v - 14 : v; if (k === "yams") return v ? 60 : (libres <= 2 ? 0 : -30); return v; }
  function garderIA(d, f) { const c = [0, 0, 0, 0, 0, 0, 0]; d.forEach((v) => c[v]++); const u = new Set(d);
    for (const L of [[1, 2, 3, 4, 5], [2, 3, 4, 5, 6]]) if (L.every((v) => u.has(v)) && f.gs == null) return d.map(() => 1);
    if (f.ps == null || f.gs == null) for (const L of [[3, 4, 5, 6], [2, 3, 4, 5], [1, 2, 3, 4]]) if (L.every((v) => u.has(v))) { const pris = new Set(); return d.map((v) => (L.includes(v) && !pris.has(v) && pris.add(v) ? 1 : 0)); }
    if (c.includes(3) && c.includes(2) && f.full == null) return d.map(() => 1);
    let best = 6, bn = -1; for (let v = 6; v >= 1; v--) { const score = c[v] * 10 + v + (f[v] == null ? 4 : 0); if (score > bn) { bn = score; best = v; } }
    return d.map((v) => (v === best ? 1 : 0)); }
  async function tourIA() { const p = J[j], g = GEN, attendre = async (ms) => { await pause(ms); return g === GEN; };
    for (let r = 0; r < 3; r++) { if (!(await attendre(600))) return; await lancerDes(); if (g !== GEN) return; const fin = CASES.filter(([k]) => p.f[k] == null).some(([k]) => (/^(yams|gs)$/.test(k) || (k === "full" && r > 0)) && pts(k, des)); if (fin || r === 2) break; garde = garderIA(des, p.f); if (garde.every(Boolean)) break; if (!(await attendre(350))) return; dessinDes(); }
    if (!(await attendre(500))) return; let bk = null, bv = -1e9; for (const [k] of CASES) { if (p.f[k] != null) continue; const v = valeurCase(k, des, p.f); if (v > bv) { bv = v; bk = k; } }
    C.dire(`${p.nom} inscrit ${pts(bk, des)} en ${CASES.find((c) => c[0] === bk)[1]}`, true); if (!(await attendre(1000))) return; inscrire(bk); }
  function nouvelle() { C.commence(); J = joueurs.map((p) => ({ nom: p.nom, ia: p.ia, f: {} })); j = 0; fini = false; garderPartie("yams", null); tourNeuf(); }
  const sv = partie("yams"); if (sv && sv.J) { joueurs = sv.joueurs; dessinCfg(); J = sv.J; j = sv.j; fini = false; tourNeuf(); } else { dessinCfg(); nouvelle(); }
  return null;
}

// ====================== MORPION ======================
function morpion() {
  const cfg = { adv: "station", niv: gout("morpion", "2"), premier: "x" }; let g, t, fini;
  const M = el("div", { className: "mor" }), trait = (v) => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 100 100"); s.innerHTML = v === "x" ? '<path pathLength="1" d="M24 24 76 76"/><path pathLength="1" d="M76 24 24 76"/>' : '<circle pathLength="1" cx="50" cy="50" r="28" transform="rotate(-90 50 50)"/>'; return s; };
  const rNiv = reglage("Force", choix(NIVEAUX, cfg.niv, (k) => { cfg.niv = k; garderGout("morpion", k); nouvelle(); })), rPrem = reglage("Commence", choix([["x", "Moi"], ["o", "La Station"]], cfg.premier, (k) => { cfg.premier = k; nouvelle(); }));
  const C = cadre({ jeu: "morpion", scene: M, gestes: [geste("neuf", "Nouvelle", nouvelle)], regles: ["Trois marques alignées gagnent.", "En force « Fort », la Station ne perd jamais : vise la nulle."], reglages: [reglage("Contre", choix(ADV, cfg.adv, (k) => { cfg.adv = k; rNiv.hidden = rPrem.hidden = k !== "station"; nouvelle(); })), rNiv, rPrem] });
  const L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const gagne = (b) => L.find((l) => b[l[0]] && l.every((i) => b[i] === b[l[0]]));
  function mm(b, joueur, d) { const w = gagne(b); if (w) return b[w[0]] === "o" ? 10 - d : d - 10; if (b.every(Boolean)) return 0; const v = []; b.forEach((c, i) => { if (c) return; b[i] = joueur; v.push(mm(b, joueur === "o" ? "x" : "o", d + 1)); b[i] = ""; }); return joueur === "o" ? Math.max(...v) : Math.min(...v); }
  const dessin = (neuf, w) => M.replaceChildren(...g.map((v, i) => el("button", { className: v + (i === neuf ? " neuf" : "") + (w && w.includes(i) ? " gagne" : w ? " perdu" : ""), "aria-label": v ? (v === "x" ? "croix" : "rond") : "case vide", on: { click: () => clic(i) } }, v ? trait(v) : null)));
  const tourStation = () => cfg.adv === "station" && t === "o", dire = () => C.dire(tourStation() ? "La Station joue" : cfg.adv === "station" ? "À toi de jouer" : `Aux ${t === "x" ? "croix" : "ronds"}`, tourStation());
  function poser(i) { g[i] = t; bip("pose"); C.replier(); const w = gagne(g); dessin(i, w);
    if (w || g.every(Boolean)) { fini = true; const q = w && g[w[0]]; return C.fin(!w ? "Nulle. Bien défendu." : cfg.adv === "station" ? (q === "x" ? "Tu bats la Station !" : "La Station gagne.") : `Les ${q === "x" ? "croix" : "ronds"} gagnent !`, !w ? "nul" : cfg.adv === "station" ? (q === "x" ? "toi" : "station") : q === "x" ? "j1" : "j2", nouvelle); }
    t = t === "x" ? "o" : "x"; dire(); if (tourStation()) station(); return undefined; }
  async function station() { const n = GEN; await pause(480); if (n !== GEN || fini || !tourStation()) return; const libres = g.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
    if (Math.random() < ({ 1: 0.6, 2: 0.2 }[cfg.niv] || 0)) return poser(libres[alea(libres.length)]);
    const sc = libres.length === 9 ? [[[0, 2, 4, 6, 8][alea(5)], 0]] : libres.map((k) => { g[k] = "o"; const v = mm(g, "x", 1); g[k] = ""; return [k, v]; }), bv = Math.max(...sc.map((x) => x[1])), ok = sc.filter((x) => x[1] === bv); return poser(ok[alea(ok.length)][0]); }
  function clic(i) { if (!fini && !g[i] && !tourStation()) poser(i); }
  function nouvelle() { C.commence(); g = Array(9).fill(""); t = cfg.adv === "station" ? cfg.premier : "x"; fini = false; dessin(); dire(); if (tourStation()) station(); }
  nouvelle();
  return null;
}

// ---------- départ : la mémoire de la Station, puis le jeu demandé (?jeu=) ou la grille ----------
(async () => { try { const d = await PONT.charger("jeux"); if (d && (d.scores || d.parties || d.gouts)) MEM = { scores: d.scores || {}, parties: d.parties || {}, gouts: d.gouts || {} }; } catch (_) { /* rien */ }
  const id = Q.get("jeu"); if (id && JEUX.some((x) => x[0] === id)) ouvrir(id); else accueil(); })();
})();
