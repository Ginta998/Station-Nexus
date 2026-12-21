/* Les jeux de la Station, dans l'Arcade (21 déc.) : échecs, dames, Duel de sorts, Mémoire des sorts, Puissance 4,
   Huit américain, Yams, morpion. À deux sur le même écran ou contre la Station (trois niveaux).
   Chaque partie en cours est gardée (on la retrouve en rouvrant le jeu), les scores restent sur la Station. */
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
if (Q.get("dans") === "arcade" && Q.get("jeu")) document.documentElement.classList.add("direct");

// ---------- les packs réservés de la Station (pièces, cartes, plateaux, sorts) ; sans eux, un dessin à nous ----------
const PR = (() => { try { return parent !== window && parent.NX_PRIVES ? parent.NX_PRIVES : null; } catch (_) { return null; } })();
const purl = (n) => (PR ? PR.url(n) : "");
const pgrille = (n) => (PR ? PR.grille(n) : null);
function sprite(nom, i, w, h) { const g = pgrille(nom), u = purl(nom + ".webp"); if (!g || !u) return null; const cols = g.cols, rows = Math.ceil((g.n || (g.ordre || []).length) / cols);
  return { backgroundImage: `url(${u})`, backgroundSize: `${cols * w}px ${rows * h}px`, backgroundPosition: `${-(i % cols) * w}px ${-Math.floor(i / cols) * h}px` }; }

// ---------- le son : de petits bruits synthétisés (bois, prise, victoire), qu'on peut couper ----------
let sonOn = (() => { try { return localStorage.getItem("nx-jeux-son") !== "0"; } catch (_) { return true; } })(); let AC = null;
const btnSon = $("#son"); const majSon = () => { btnSon.classList.toggle("off", !sonOn); btnSon.setAttribute("aria-label", sonOn ? "Couper le son" : "Remettre le son"); };
btnSon.onclick = () => { sonOn = !sonOn; try { localStorage.setItem("nx-jeux-son", sonOn ? "1" : "0"); } catch (_) { /* rien */ } majSon(); }; majSon();
function bip(k) {
  if (!sonOn) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { return; }
  const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
  const S = { pose: [520, 0.06, "triangle", 0.12], prise: [180, 0.12, "square", 0.08], des: [300, 0.05, "sawtooth", 0.05], carte: [880, 0.04, "sine", 0.08], erreur: [140, 0.15, "sine", 0.1], gagne: [660, 0.5, "triangle", 0.12], perd: [220, 0.5, "triangle", 0.1] }[k] || [440, 0.05, "sine", 0.08];
  o.type = S[2]; o.frequency.setValueAtTime(S[0], t); if (k === "gagne") { o.frequency.setValueAtTime(523, t); o.frequency.setValueAtTime(659, t + 0.12); o.frequency.setValueAtTime(784, t + 0.24); } if (k === "perd") o.frequency.exponentialRampToValueAtTime(110, t + 0.45);
  g.gain.setValueAtTime(S[3], t); g.gain.exponentialRampToValueAtTime(0.0001, t + S[1]); o.start(t); o.stop(t + S[1] + 0.02);
}

// ---------- la mémoire : scores et parties en cours (sur la Station ; sur l'appareil en secours) ----------
let MEM = { scores: {}, parties: {} };
const LK = "nx-jeux-memoire";
try { const l = JSON.parse(localStorage.getItem(LK) || "null"); if (l) MEM = { scores: l.scores || {}, parties: l.parties || {} }; } catch (_) { /* rien */ }
function garder() { try { localStorage.setItem(LK, JSON.stringify(MEM)); } catch (_) { /* rien */ } PONT.garder("jeux", MEM); }
function noter(jeu, qui) { const s = (MEM.scores[jeu] = MEM.scores[jeu] || {}); s[qui] = (s[qui] || 0) + 1; garder(); }
function scoreTxt(jeu) { const s = MEM.scores[jeu]; if (!s) return "Aucune partie terminée."; const p = []; if (s.toi || s.station) p.push(`Toi ${s.toi || 0} · Station ${s.station || 0}`); if (s.nul) p.push(`${s.nul} nulle${s.nul > 1 ? "s" : ""}`); if (s.j1 || s.j2) p.push(`à deux : ${s.j1 || 0} – ${s.j2 || 0}`); if (s.record != null) p.push(`record : ${s.record}`); return p.join(" · ") || "Aucune partie terminée."; }
const partie = (id) => MEM.parties[id] || null; const garderPartie = (id, v) => { if (v) MEM.parties[id] = v; else delete MEM.parties[id]; garder(); };

const JEUX = [
  ["echecs", "Échecs", "♞", "Le roi des jeux de plateau. Toutes les règles, trois forces.", "linear-gradient(135deg,#3b2a5a,#151027)", "1-2"],
  ["dames", "Dames", "⛂", "Dames internationales : 10 × 10, rafle maximale, dames volantes.", "linear-gradient(135deg,#7a4a2a,#2c170c)", "1-2"],
  ["duel", "Duel de sorts", "✦", "Six éléments, de la mana, frappes, gardes et soins. Révélez en même temps.", "linear-gradient(135deg,#2b3d8c,#0b1238)", "1-2"],
  ["memoire", "Mémoire des sorts", "◈", "Retrouve les paires. Trois tailles, un chrono, ton record.", "linear-gradient(135deg,#1f6b6b,#082a2a)", "1-2"],
  ["p4", "Puissance 4", "●", "Aligne quatre jetons avant l'autre.", "linear-gradient(135deg,#2c5a8c,#0f2440)", "1-2"],
  ["huit", "Huit américain", "♠", "Jusqu'à quatre joueurs. Le 8 change la couleur, le 2 fait piocher.", "linear-gradient(135deg,#1e6b3c,#08250f)", "1-4"],
  ["yams", "Yams", "⚄", "Cinq dés, trois lancers, une feuille. Jusqu'à quatre, la Station comprise.", "linear-gradient(135deg,#9a5a12,#3a1d02)", "1-4"],
  ["morpion", "Morpion", "✕", "Trois en ligne. En niveau fort, la Station ne perd jamais.", "linear-gradient(135deg,#8c2b3d,#2e0a12)", "1-2"],
];
const V = $("#vue");
function accueil() { V.className = ""; V.replaceChildren(el("div", { className: "grille" }, JEUX.map(([id, n, ic, d, g, j]) => el("button", { className: "boite", on: { click: () => ouvrir(id) }, "data-jeu": id },
  el("span", { className: "couv", style: { "--g": g } }, el("i", {}, "STATION · JEU"), el("u", {}, j + " J"), el("b", {}, ic), partie(id) ? el("em", {}, "PARTIE EN COURS") : null),
  el("span", { className: "txt" }, el("b", {}, n), el("small", {}, d)))))); scrollTo(0, 0); }
let fermer = null; // nettoie le jeu en cours (Worker, minuteries)
function ouvrir(id) { if (fermer) { fermer(); fermer = null; } V.replaceChildren(); V.className = "jeu-" + id; const f = { echecs, dames, duel, memoire, p4, huit, yams, morpion }[id]; if (f) fermer = f() || null; scrollTo(0, 0); }
function enTete(titre, regles) {
  const R = el("ol", { className: "regles", hidden: true }, regles.map((r) => el("li", {}, r)));
  return el("div", {}, el("div", { className: "titre-jeu" }, el("button", { className: "btn", on: { click: () => { if (fermer) { fermer(); fermer = null; } accueil(); } } }, "← Jeux"), el("h2", {}, titre),
    el("button", { className: "btn", on: { click: () => { R.hidden = !R.hidden; } } }, "Règles")), el("div", { className: "bloc", style: { marginBottom: "12px" }, hidden: true, id: "regles-bloc" }, R));
}
function reglesBloc(head) { const b = head.querySelector("#regles-bloc"); const R = head.querySelector(".regles"); head.querySelector(".titre-jeu .btn:last-child").onclick = () => { b.hidden = !b.hidden; R.hidden = false; }; }
function seg(options, val, sur) { const s = el("div", { className: "seg" }); options.forEach(([k, t]) => s.append(el("button", { className: k === val ? "on" : "", "aria-pressed": String(k === val), on: { click: (e) => { s.querySelectorAll("button").forEach((b) => { b.classList.toggle("on", b === e.currentTarget); b.setAttribute("aria-pressed", String(b === e.currentTarget)); }); sur(k); } } }, t))); return s; }
const NIVEAUX = [["1", "Facile"], ["2", "Moyen"], ["3", "Fort"]];
// la machine NX autour d'un plateau : un cadre de laiton, quatre cristaux qui l'alimentent, un conduit dessous
const machine = (n) => el("div", { className: "nx-machine" }, ["hg", "hd", "bg", "bd"].map((k) => el("i", { className: "nx-cristal-coin " + k, "aria-hidden": "true" })), n);

// ====================== ÉCHECS ======================
function echecs() {
  const E = window.NXEchecs; if (!E) { V.append(el("p", {}, "Le moteur d'échecs n'a pas pu se charger.")); return null; }
  const GL = { 6: "♚", 5: "♛", 4: "♜", 3: "♝", 2: "♞", 1: "♟" }, IDX = { 6: 0, 5: 1, 3: 2, 2: 3, 4: 4, 1: 5 }, VALP = { 1: 1, 2: 3, 3: 3, 4: 5, 5: 9, 6: 0 };
  const cfg = Object.assign({ adv: "station", niv: "2", camp: 0 }, (partie("echecs") || {}).cfg || {});
  let S, hist = [], sel = null, cibles = [], fini = false, pense = false, conseil = null, promoAttente = null, flip = false, idR = 0;
  // la réflexion dans un Worker (l'écran ne gèle pas) ; à défaut, sur la page
  let W = null; try { W = new Worker(window.NX_ECHECS_URL || "echecs-moteur.js"); } catch (_) { W = null; }
  const reflechir = (s, opt) => new Promise((res) => {
    if (!W) { setTimeout(() => res(E.chercher(s, opt)), 30); return; }
    const id = ++idR; const f = (e) => { if (e.data.id !== id) return; W.removeEventListener("message", f); res(e.data.r); }; W.addEventListener("message", f); W.postMessage({ s, opt, id });
  });
  const OPT = { 1: { ms: 350, prof: 3, alea: 140 }, 2: { ms: 900, alea: 18 }, 3: { ms: 2600 } };
  const head = enTete("Échecs", ["Toutes les règles : roque, prise en passant, promotion au choix.", "La partie est nulle par pat, par triple répétition, après 50 coups sans prise ni mouvement de pion, ou s'il ne reste pas assez de pièces pour mater.", "Touche une pièce, puis sa case d'arrivée (les points montrent les coups possibles).", "« Un conseil » demande à la Station le coup qu'elle jouerait."]); reglesBloc(head);
  const etat = el("p", { className: "etat" }), pl = el("div", { className: "plateau", style: { gridTemplateColumns: "repeat(8,1fr)" } });
  const capH = el("div", { className: "capt" }), capB = el("div", { className: "capt" }), coups = el("div", { className: "coups" }), evalB = el("i", { style: { width: "50%" } });
  const fond = purl("plateau-nx.webp"); if (fond) { pl.classList.add("img"); pl.style.backgroundImage = `url(${fond})`; }
  const nivSeg = seg(NIVEAUX, cfg.niv, (k) => { cfg.niv = k; sauver(); });
  const campSeg = seg([["0", "Je joue les blancs"], ["1", "Je joue les noirs"]], String(cfg.camp), (k) => { cfg.camp = +k; nouvelle(); });
  const bConseil = el("button", { className: "btn", on: { click: aider } }, "Un conseil");
  V.append(head, el("div", { className: "barre" }, seg([["station", "Contre la Station"], ["deux", "À deux, ici"]], cfg.adv, (k) => { cfg.adv = k; nivSeg.hidden = campSeg.hidden = k !== "station"; nouvelle(); }), nivSeg, campSeg),
    el("div", { className: "jeu" }, el("div", {}, etat, machine(pl)), el("div", { className: "cote" },
      el("div", { className: "bloc" }, el("p", { className: "k" }, "Prises"), capH, capB, el("div", { className: "eval", title: "L'avantage, selon la Station" }, evalB)),
      el("div", { className: "bloc" }, el("p", { className: "k" }, "Coups"), coups),
      el("div", { className: "barre" }, el("button", { className: "btn", on: { click: annuler } }, "Annuler"), bConseil, el("button", { className: "btn", on: { click: () => { flip = !flip; dessin(); } } }, "Tourner"), el("button", { className: "btn plein", on: { click: nouvelle } }, "Nouvelle partie")),
      el("div", { className: "bloc" }, el("p", { className: "k" }, "Scores"), el("p", { className: "muted", id: "sc" }, scoreTxt("echecs"))))));
  nivSeg.hidden = campSeg.hidden = cfg.adv !== "station";
  const moiCamp = () => (cfg.adv === "station" ? cfg.camp : S.t);
  const tourStation = () => cfg.adv === "station" && S.t !== cfg.camp;
  function sauver() { garderPartie("echecs", fini ? null : { cfg, coups: hist.map((h) => h.m) }); }
  function dessin() {
    pl.replaceChildren(); const st = E.statut(S); const ech = !st.fin && st.echec ? S.b.indexOf(6 | (S.t ? 8 : 0)) : -1; const der = hist.length ? hist[hist.length - 1].m : null;
    const bas = cfg.adv === "station" ? cfg.camp : 0, retourne = (bas === 1) !== flip;
    for (let k = 0; k < 64; k++) { const i = retourne ? 63 - k : k, p = S.b[i], x = i & 7, y = i >> 3;
      const c = el("button", { className: "case " + ((x + y) % 2 ? "fo" : "cl"), "aria-label": E.nom(i) + (p ? " " + ["", "pion", "cavalier", "fou", "tour", "dame", "roi"][p & 7] + (p & 8 ? " noir" : " blanc") : ""), on: { click: () => clic(i) } });
      if (i === sel) c.classList.add("sel"); if (der && (der.de === i || der.a === i)) c.classList.add("der"); if (i === ech) c.classList.add("echec");
      if (conseil && (conseil.de === i || conseil.a === i)) c.classList.add("conseil");
      const m = cibles.find((q) => q.a === i); if (m) { c.classList.add("cible"); if (m.pris) c.classList.add("prend"); }
      if ((k & 7) === 7) c.append(el("span", { className: "coord r" }, String(8 - y))); if (k >= 56) c.append(el("span", { className: "coord c" }, "abcdefgh"[x]));
      if (p) { const w = Math.max(20, (pl.clientWidth || 480) / 8 * 0.88), st2 = sprite("pieces", IDX[p & 7] + (p & 8 ? 6 : 0), w, w);
        const pe = st2 ? el("i", { className: "pc", style: st2 }) : el("i", { className: "pc glyphe " + (p & 8 ? "n" : "b") }, GL[p & 7]); pe.dataset.sq = i; c.append(pe); }
      pl.append(c); }
    // la pièce qui vient de bouger glisse depuis sa case
    if (der) { const pe = pl.querySelector(`.pc[data-sq="${der.a}"]`), from = [...pl.children].find((c) => c.getAttribute("aria-label").startsWith(E.nom(der.de)));
      if (pe && from && !der.anime) { der.anime = true; const a = pe.getBoundingClientRect(), b = from.getBoundingClientRect(); pe.style.transition = "none"; pe.style.transform = `translate(${b.left - a.left}px,${b.top - a.top}px)`; requestAnimationFrame(() => { pe.style.transition = ""; pe.style.transform = ""; }); } }
    if (promoAttente) { const t = S.t; pl.append(el("div", { className: "promo" }, el("div", {}, [5, 4, 3, 2].map((k) => el("button", { "aria-label": ["", "", "Cavalier", "Fou", "Tour", "Dame"][k], on: { click: () => { const m = promoAttente.find((q) => q.pr === k); promoAttente = null; faire(m); } } }, GL[k]))))); void t; }
    // prises et matériel
    const cnt = {}; S.b.forEach((p) => { if (p) cnt[p] = (cnt[p] || 0) + 1; }); const init = { 1: 8, 2: 2, 3: 2, 4: 2, 5: 1 }; let mat = 0;
    capH.replaceChildren(); capB.replaceChildren();
    for (const [k, n] of Object.entries(init)) { const kb = +k, kn = +k | 8; for (let i = cnt[kb] || 0; i < n; i++) { capB.append(el("span", {}, GL[k])); mat -= VALP[k]; } for (let i = cnt[kn] || 0; i < n; i++) { capH.append(el("span", {}, GL[k])); mat += VALP[k]; } }
    if (mat) (mat > 0 ? capH : capB).append(el("small", { className: "muted" }, " +" + Math.abs(mat)));
  }
  function liste() { coups.replaceChildren(); hist.forEach((h, i) => { if (i % 2 === 0) coups.append(el("span", { className: "n" }, (i / 2 + 1) + ".")); coups.append(el("span", {}, h.san)); }); coups.scrollTop = 1e6; }
  function statut() {
    const st = E.statut(S);
    if (st.fin) { fini = true; etat.className = "etat fin";
      if (st.gagnant === null) { etat.textContent = `Partie nulle (${st.raison}).`; noter("echecs", "nul"); bip("perd"); }
      else { const g = st.gagnant === 0 ? "Blancs" : "Noirs"; etat.textContent = `Échec et mat. Les ${g} gagnent.`; if (cfg.adv === "station") { const moi = st.gagnant === cfg.camp; noter("echecs", moi ? "toi" : "station"); bip(moi ? "gagne" : "perd"); } else { noter("echecs", st.gagnant === 0 ? "j1" : "j2"); bip("gagne"); } }
      $("#sc").textContent = scoreTxt("echecs"); sauver(); return; }
    etat.className = "etat"; const qui = S.t === 0 ? "blancs" : "noirs";
    etat.textContent = (st.echec ? "Échec ! " : "") + (cfg.adv === "station" ? (tourStation() ? "La Station réfléchit…" : `À toi (${qui}).`) : `Aux ${qui}.`);
  }
  function faire(m) { const san = E.notation(S, m); hist.push({ S, m: { de: m.de, a: m.a, pr: m.pr || 0 }, san }); bip(m.pris ? "prise" : "pose"); S = E.jouer(S, m); sel = null; cibles = []; conseil = null; dessin(); liste(); statut(); sauver(); if (!fini && tourStation()) station(); }
  async function station() { pense = true; bConseil.disabled = true; const r = await reflechir(S, OPT[cfg.niv]); pense = false; bConseil.disabled = false; if (!r || fini || !tourStation()) return;
    const m = E.legaux(S).find((q) => q.de === r.coup.de && q.a === r.coup.a && (q.pr || 0) === (r.coup.pr || 0)); if (r.score != null) evalB.style.width = Math.max(4, Math.min(96, 50 + (S.t === 0 ? r.score : -r.score) / 12)) + "%"; if (m) faire(m); }
  async function aider() { if (pense || fini || tourStation()) return; bConseil.disabled = true; bConseil.textContent = "La Station regarde…"; const r = await reflechir(S, { ms: 900 }); bConseil.disabled = false; bConseil.textContent = "Un conseil"; if (r) { conseil = r.coup; dessin(); } }
  function clic(i) { if (fini || pense || tourStation() || promoAttente) return; const p = S.b[i];
    const ms = cibles.filter((q) => q.a === i); if (sel != null && ms.length) { if (ms.length > 1) { promoAttente = ms; dessin(); return; } return faire(ms[0]); }
    if (p && ((p & 8) ? 1 : 0) === S.t) { sel = i; cibles = E.legaux(S).filter((q) => q.de === i); bip("carte"); } else { sel = null; cibles = []; } dessin(); }
  function annuler() { if (pense || !hist.length) return; let n = cfg.adv === "station" ? 2 : 1; if (cfg.adv === "station" && hist.length % 2 === (cfg.camp === 0 ? 1 : 0) && !fini && n === 2) n = 1;
    while (n-- && hist.length) S = hist.pop().S; fini = false; sel = null; cibles = []; conseil = null; dessin(); liste(); statut(); sauver(); if (tourStation()) station(); }
  function nouvelle() { S = E.nouveau(); hist = []; sel = null; cibles = []; fini = false; conseil = null; promoAttente = null; dessin(); liste(); statut(); sauver(); if (tourStation()) station(); }
  // reprendre la partie gardée
  const sv = partie("echecs"); S = E.nouveau();
  if (sv && Array.isArray(sv.coups) && sv.coups.length) { for (const c of sv.coups) { const m = E.legaux(S).find((q) => q.de === c.de && q.a === c.a && (q.pr || 0) === (c.pr || 0)); if (!m) break; hist.push({ S, m: c, san: E.notation(S, m) }); S = E.jouer(S, m); } }
  new ResizeObserver(() => dessin()).observe(pl); dessin(); liste(); statut(); if (!fini && tourStation()) station();
  return () => { if (W) W.terminate(); };
}

// ====================== DAMES (internationales) ======================
function dames() {
  const D = window.NXDames; const cfg = Object.assign({ adv: "station", niv: "2", n: 10 }, (partie("dames") || {}).cfg || {});
  let S, hist = [], sel = null, pas = [], fini = false, pense = false, der = null;
  const OPT = { 1: { ms: 250, alea: 60 }, 2: { ms: 800, alea: 8 }, 3: { ms: 2200 } };
  const head = enTete("Dames", ["Dames internationales (FMJD). Les blancs commencent.", "Les pions avancent d'une case en diagonale, et prennent en avant comme en arrière.", "Prendre est obligatoire, et il faut jouer la rafle qui prend le plus de pièces (à égalité, au choix).", "Les pièces prises ne sont retirées qu'à la fin de la rafle ; on ne saute jamais deux fois la même.", "Un pion qui s'arrête sur la dernière rangée devient dame. La dame vole sur toute la diagonale, prend de loin et s'arrête où elle veut derrière.", "Pour une rafle, touche le pion, puis chaque case d'arrivée, une à une.", "Nulle : 25 coups de dames de chaque côté sans prise ni mouvement de pion."]); reglesBloc(head);
  const etat = el("p", { className: "etat" }), pl = el("div", { className: "plateau" }), prises = el("p", { className: "muted" });
  const nivSeg = seg(NIVEAUX, cfg.niv, (k) => { cfg.niv = k; sauver(); });
  V.append(head, el("div", { className: "barre" }, seg([["station", "Contre la Station"], ["deux", "À deux, ici"]], cfg.adv, (k) => { cfg.adv = k; nivSeg.hidden = k !== "station"; nouvelle(); }), nivSeg, seg([["10", "10 × 10"], ["8", "8 × 8"]], String(cfg.n), (k) => { cfg.n = +k; nouvelle(); })),
    el("div", { className: "jeu" }, el("div", {}, etat, machine(pl)), el("div", { className: "cote" }, el("div", { className: "bloc" }, el("p", { className: "k" }, "Pièces"), prises),
      el("div", { className: "barre" }, el("button", { className: "btn", on: { click: annuler } }, "Annuler"), el("button", { className: "btn plein", on: { click: nouvelle } }, "Nouvelle partie")),
      el("div", { className: "bloc" }, el("p", { className: "k" }, "Scores"), el("p", { className: "muted", id: "sc" }, scoreTxt("dames"))))));
  nivSeg.hidden = cfg.adv !== "station";
  const tourStation = () => cfg.adv === "station" && S.t === -1;
  function sauver() { garderPartie("dames", fini ? null : { cfg, S }); }
  function candidats() { const L = D.coups(S); if (sel == null) return L; return L.filter((m) => m.de === sel && pas.every((p, i) => m.chemin[i] === p)); }
  function dessin() {
    const n = S.n; pl.style.gridTemplateColumns = `repeat(${n},1fr)`; pl.replaceChildren();
    const L = fini ? [] : candidats(); const suivants = sel != null ? new Set(L.map((m) => m.chemin[pas.length]).filter((x) => x != null)) : new Set(); const doit = fini ? new Set() : new Set(D.coups(S).map((m) => m.de));
    const prisEnCours = sel != null && L.length ? new Set(L[0].pris.slice(0, pas.length)) : new Set();
    for (let i = 0; i < n * n; i++) { const x = i % n, y = (i / n) | 0, p = S.b[i]; const c = el("button", { className: "case " + ((x + y) & 1 ? "fo" : "cl"), on: { click: () => clic(i) } });
      if (i === sel || pas.includes(i)) c.classList.add("sel"); if (suivants.has(i)) c.classList.add("cible"); if (der && (der.de === i || der.chemin.includes(i))) c.classList.add("der");
      if (!fini && sel == null && doit.has(i) && D.coups(S)[0].pris.length && !tourStation()) c.classList.add("conseil");
      if (p) c.append(el("i", { className: "pion " + (p > 0 ? "b" : "n"), style: prisEnCours.has(i) ? { opacity: ".35" } : null }, Math.abs(p) === 2 ? "♛" : ""));
      pl.append(c); }
    const nb = (f) => S.b.filter(f).length; const tot = cfg.n === 10 ? 20 : 12;
    prises.textContent = `Blancs : ${nb((p) => p > 0)} pièce(s) dont ${nb((p) => p === 2)} dame(s) · Noirs : ${nb((p) => p < 0)} dont ${nb((p) => p === -2)} dame(s). Prises : ${tot - nb((p) => p < 0)} pour les blancs, ${tot - nb((p) => p > 0)} pour les noirs.`;
  }
  function statut() {
    const st = D.statut(S);
    if (st.fin) { fini = true; etat.className = "etat fin";
      if (!st.gagnant) { etat.textContent = `Partie nulle (${st.raison}).`; noter("dames", "nul"); }
      else { etat.textContent = (st.gagnant === 1 ? "Les blancs gagnent" : "Les noirs gagnent") + ` (${st.raison === "bloqué" ? "l'adversaire est bloqué" : "plus de pièces en face"}).`;
        if (cfg.adv === "station") { noter("dames", st.gagnant === 1 ? "toi" : "station"); bip(st.gagnant === 1 ? "gagne" : "perd"); } else { noter("dames", st.gagnant === 1 ? "j1" : "j2"); bip("gagne"); } }
      $("#sc").textContent = scoreTxt("dames"); sauver(); return; }
    const L = st.coups, mx = L[0].pris.length; etat.className = "etat";
    etat.textContent = (tourStation() ? "La Station réfléchit…" : (S.t === 1 ? "Aux blancs." : "Aux noirs.")) + (mx && !tourStation() ? ` Prise obligatoire : ${mx} pièce${mx > 1 ? "s" : ""}.` : "");
  }
  function faire(m) { hist.push(S); der = m; bip(m.pris.length ? "prise" : "pose"); S = D.jouer(S, m); sel = null; pas = []; dessin(); statut(); sauver(); if (!fini && tourStation()) station(); }
  async function station() { pense = true; await pause(250); const m = await new Promise((r) => setTimeout(() => r(D.chercher(S, OPT[cfg.niv])), 20)); pense = false; if (m && !fini && tourStation()) faire(m); }
  function clic(i) { if (fini || pense || tourStation()) return;
    if (sel != null) { const L = candidats(); const suite = L.filter((m) => m.chemin[pas.length] === i);
      if (suite.length) { pas.push(i); const fin = suite.filter((m) => m.chemin.length === pas.length); if (fin.length && suite.every((m) => m.chemin.length === pas.length)) return faire(fin[0]); bip("carte"); dessin(); return; } }
    const L = D.coups(S); if (L.some((m) => m.de === i)) { sel = i; pas = []; bip("carte"); } else { sel = null; pas = []; if (S.b[i] && Math.sign(S.b[i]) === S.t) { etat.textContent = L[0].pris.length ? "Une autre pièce doit prendre (rafle maximale)." : "Cette pièce ne peut pas bouger."; bip("erreur"); } } dessin(); }
  function annuler() { if (pense || !hist.length) return; let n = cfg.adv === "station" ? 2 : 1; while (n-- && hist.length) S = hist.pop(); if (tourStation() && hist.length) S = hist.pop(); fini = false; sel = null; pas = []; der = null; dessin(); statut(); sauver(); }
  function nouvelle() { S = D.nouveau(cfg.n); hist = []; sel = null; pas = []; fini = false; der = null; dessin(); statut(); sauver(); }
  const sv = partie("dames"); if (sv && sv.S && sv.S.b) S = sv.S; else S = D.nouveau(cfg.n);
  dessin(); statut(); if (tourStation()) station();
  return null;
}

// ====================== LES SORTS ======================
const ELEM = [["Feu", "#ff7a2f", "🜂"], ["Nature", "#58c04a", "🜃"], ["Foudre", "#8f8cff", "ϟ"], ["Eau", "#33b6e6", "🜄"], ["Ombre", "#b04ad8", "☾"], ["Arcane", "#e8c25a", "✶"]];
const SORTS_EL = [[9, 10, 11, 12, 20, 22, 28, 29, 60, 73, 77, 78, 79], [6, 7, 8, 49, 60, 61, 63, 76, 88], [26, 27, 30, 31, 32, 38, 39, 81, 82, 83], [0, 1, 2, 3, 4, 5, 13, 16, 17, 18, 41, 42, 84, 85, 86], [14, 15, 25, 45, 46, 47, 53, 56, 66, 67, 72], [19, 33, 34, 43, 44, 48, 51, 87, 89, 90, 91, 92]];
const NOMS = { frappe: [["Brasier", "Comète", "Fournaise", "Phénix"], ["Ronces", "Épines", "Racines", "Liane"], ["Éclair", "Orage", "Arc", "Fulgur"], ["Marée", "Torrent", "Geyser", "Ressac"], ["Éclipse", "Néant", "Hantise", "Abîme"], ["Prisme", "Glyphe", "Rayon", "Oracle"]],
  garde: [["Mur de flammes"], ["Écorce"], ["Champ statique"], ["Voile de brume"], ["Linceul"], ["Sceau"]], soin: [["Braise douce"], ["Sève"], ["Étincelle vive"], ["Source"], ["Murmure"], ["Aube"]] };
const bat = (a, b) => (b - a + 6) % 6 === 1 || (b - a + 6) % 6 === 2; // a bat b
function sortVisuel(icone, e, taille = 64) { const st = sprite("sorts", icone, taille, taille); const v = el("i", { className: "sort" + (st ? "" : " rune"), style: { width: taille + "px", height: taille + "px", "--el": ELEM[e][1] } }); if (st) Object.entries(st).forEach(([k, x]) => (v.style[k] = x)); else v.textContent = ELEM[e][2]; return v; }
function elementDuTheme() { try { const c = getComputedStyle(document.documentElement).getPropertyValue("--acc").trim(); const x = document.createElement("canvas").getContext("2d"); x.fillStyle = c; const m = /^#(..)(..)(..)/.exec(x.fillStyle); if (!m) return -1;
  const [r, g, b] = m.slice(1).map((h) => parseInt(h, 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx - mn < 0.12) return 4; let h = mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4; h = (h * 60 + 360) % 360;
  return h < 45 || h >= 330 ? 0 : h < 75 ? 5 : h < 160 ? 1 : h < 205 ? 3 : h < 260 ? 2 : 4; } catch (_) { return -1; } }

function duel() {
  const cfg = Object.assign({ adv: "station" }, (partie("duel") || {}).cfg || {});
  const fav = elementDuTheme();
  function carte() { let e = alea(6); if (fav >= 0 && Math.random() < 0.22) e = fav; const r = Math.random(); const type = r < 0.62 ? "frappe" : r < 0.82 ? "garde" : "soin";
    const p = type === "frappe" ? 2 + alea(8) : type === "garde" ? 3 + alea(6) : 2 + alea(5); const L = SORTS_EL[e];
    return { e, type, p, cout: Math.max(1, Math.ceil(p / 2) - (type === "soin" ? 0 : 0)), ic: L[alea(L.length)], nom: NOMS[type][e][alea(NOMS[type][e].length)] }; }
  let J, tour = 0, attente = null, fini = false, manche = 1;
  const head = enTete("Duel de sorts", ["Chacun commence avec 30 points de vie, 5 sorts en main et 3 de mana. La mana remonte de 1 à chaque manche (8 au plus).", "Chaque manche, les deux duellistes choisissent un sort en secret, puis on dévoile.", "Frappe : inflige sa puissance, moins la garde de l'autre. Deux frappes : seule la plus forte touche, de la différence.", "Garde : bloque autant que sa puissance. Soin : rend sa puissance en points de vie.", "Un élément qui bat celui d'en face double sa puissance. Feu > Nature, Foudre · Nature > Foudre, Eau · Foudre > Eau, Ombre · Eau > Ombre, Arcane · Ombre > Arcane, Feu · Arcane > Feu, Nature.", "Pas de sort qui te plaît ? « Méditer » : tu ne lances rien, et tu gagnes 2 de mana de plus."]); reglesBloc(head);
  const etat = el("p", { className: "etat" }), arene = el("div", { className: "arene" }), barres = el("div", {}), mainEl = el("div", { className: "mainS" }), journal = el("div", { className: "journal" });
  const bMed = el("button", { className: "btn", on: { click: () => choisir(tour, -1) } }, "Méditer (+2 mana)");
  V.append(head, el("div", { className: "barre" }, seg([["station", "Contre la Station"], ["deux", "À deux, ici"]], cfg.adv, (k) => { cfg.adv = k; nouvelle(); })),
    el("div", { className: "jeu" }, el("div", { style: { minWidth: 0 } }, etat, barres, arene, mainEl, el("div", { className: "barre", style: { marginTop: "10px" } }, bMed)),
      el("div", { className: "cote" }, el("div", { className: "bloc" }, el("p", { className: "k" }, "Le cycle"), el("div", { className: "cycle" }, ELEM.map((e, i) => [el("b", { style: { color: e[1] } }, e[2] + " " + e[0]), el("span", {}, "bat " + ELEM[(i + 1) % 6][0] + ", " + ELEM[(i + 2) % 6][0])]))),
        el("div", { className: "bloc" }, el("p", { className: "k" }, "Journal"), journal),
        el("div", { className: "bloc" }, el("p", { className: "k" }, "Scores"), el("p", { className: "muted", id: "sc" }, scoreTxt("duel"))), el("button", { className: "btn plein", on: { click: nouvelle } }, "Nouveau duel"))));
  const nomJ = (j) => (j === 0 ? (cfg.adv === "station" ? "Toi" : "Joueur 1") : cfg.adv === "station" ? "La Station" : "Joueur 2");
  function vue(c, on, dis) { return el("button", { className: "cs", style: { "--el": ELEM[c.e][1] }, disabled: !!dis, on: on ? { click: on } : null, title: `${c.nom} · ${c.type} ${c.p} · coût ${c.cout}` },
    el("span", { className: "cout" }, c.cout + "◆"), sortVisuel(c.ic, c.e, 52), el("b", {}, c.p), el("span", { className: "ef" }, c.type === "frappe" ? "FRAPPE" : c.type === "garde" ? "GARDE" : "SOIN"), el("small", {}, c.nom + " · " + ELEM[c.e][0])); }
  function dessinBarres() { barres.replaceChildren(...[0, 1].map((j) => el("div", { style: { margin: "4px 0 10px" } }, el("div", { className: "muted" }, `${nomJ(j)} · ${Math.max(0, J[j].pv)} / 30 PV`), el("div", { className: "pv" }, el("i", { style: { width: Math.max(0, J[j].pv) / 30 * 100 + "%" } })), el("div", { className: "mana", title: J[j].mana + " de mana" }, Array.from({ length: 10 }, (_, k) => el("i", { className: k < J[j].mana ? "on" : "" })))))); }
  function dessinMain() { mainEl.replaceChildren(); if (fini) return; const j = tour; etat.className = "etat";
    etat.textContent = cfg.adv === "deux" ? `Manche ${manche} · ${nomJ(j)} : choisis ton sort (l'autre regarde ailleurs).` : `Manche ${manche} · Choisis ton sort.`;
    J[j].main.forEach((c, i) => mainEl.append(vue(c, () => choisir(j, i), c.cout > J[j].mana))); bMed.hidden = false; }
  function log(t) { journal.prepend(el("p", {}, t)); }
  function ia() { const me = J[1], lui = J[0]; let best = -1, bv = -1e9;
    me.main.forEach((c, i) => { if (c.cout > me.mana) return; let v = 0; const adv = (e) => J[0].main.filter((x) => bat(x.e, e)).length;
      if (c.type === "frappe") v = c.p * 1.4 - adv(c.e) * 1.2 + (lui.pv <= c.p ? 20 : 0); if (c.type === "garde") v = c.p * 0.8 + (me.pv < 12 ? 3 : 0); if (c.type === "soin") v = me.pv < 18 ? c.p * 1.3 : -2;
      v -= c.cout * 0.3; v += Math.random() * 2.5; if (v > bv) { bv = v; best = i; } });
    return me.mana < 2 && best < 0 ? -1 : best; }
  async function choisir(j, i) {
    let c = null; if (i >= 0) { c = J[j].main[i]; if (c.cout > J[j].mana) return; J[j].mana -= c.cout; J[j].main.splice(i, 1); J[j].main.push(carte()); } else J[j].mana += 2;
    bip("carte");
    if (cfg.adv === "deux" && j === 0) { attente = c; tour = 1; mainEl.replaceChildren(); bMed.hidden = true; etat.textContent = "Passe l'appareil au joueur 2."; dessinBarres(); await pause(1100); dessinMain(); return; }
    let a, b; if (cfg.adv === "deux") { a = attente; b = c; } else { a = c; const k = ia(); if (k >= 0) { b = J[1].main[k]; J[1].mana -= b.cout; J[1].main.splice(k, 1); J[1].main.push(carte()); } else { b = null; J[1].mana += 2; } }
    tour = 0; resoudre(a, b); }
  async function resoudre(a, b) {
    mainEl.replaceChildren(); bMed.hidden = true;
    const ef = (x, y) => (x ? x.p * (y && bat(x.e, y.e) ? 2 : 1) : 0);
    const pa = ef(a, b), pb = ef(b, a); const va = a ? vue(a, null, true) : el("span", { className: "muted" }, "médite"), vb = b ? vue(b, null, true) : el("span", { className: "muted" }, "médite");
    arene.replaceChildren(va, el("span", { className: "vs" }, "contre"), vb); await pause(450); va.classList && va.classList.add("choc"); vb.classList && vb.classList.add("choc"); bip("prise");
    const dmg = [0, 0], soin = [0, 0];
    const ta = a && a.type, tb = b && b.type;
    if (ta === "frappe" && tb === "frappe") { if (pa > pb) dmg[1] = pa - pb; else if (pb > pa) dmg[0] = pb - pa; }
    else { if (ta === "frappe") dmg[1] = Math.max(0, pa - (tb === "garde" ? pb : 0)); if (tb === "frappe") dmg[0] = Math.max(0, pb - (ta === "garde" ? pa : 0)); }
    if (ta === "soin") soin[0] = pa; if (tb === "soin") soin[1] = pb;
    for (const j of [0, 1]) { J[j].pv = Math.min(30, J[j].pv + soin[j]) - dmg[j]; }
    const d = (j) => (dmg[j] ? `${nomJ(j)} perd ${dmg[j]}` : "") + (soin[j] ? `${dmg[j] ? ", " : ""}${nomJ(j)} se soigne de ${soin[j]}` : "");
    const txt = [d(0), d(1)].filter(Boolean).join(" · ") || "Les sorts s'annulent.";
    etat.textContent = txt; log(`Manche ${manche} : ${a ? a.nom + " (" + pa + ")" : "méditation"} contre ${b ? b.nom + " (" + pb + ")" : "méditation"}. ${txt}`);
    J[0].mana = Math.min(10, J[0].mana + 1); J[1].mana = Math.min(10, J[1].mana + 1); manche++; dessinBarres(); await pause(900);
    if (J[0].pv <= 0 || J[1].pv <= 0) { fini = true; etat.className = "etat fin"; const g = J[0].pv === J[1].pv ? -1 : J[0].pv > J[1].pv ? 0 : 1;
      etat.textContent = g < 0 ? "Les deux duellistes tombent : égalité." : cfg.adv === "station" ? (g === 0 ? "Tu gagnes le duel !" : "La Station gagne le duel.") : `${nomJ(g)} gagne le duel !`;
      noter("duel", g < 0 ? "nul" : cfg.adv === "station" ? (g === 0 ? "toi" : "station") : g === 0 ? "j1" : "j2"); bip(g === 0 || cfg.adv === "deux" ? "gagne" : "perd"); $("#sc").textContent = scoreTxt("duel"); garderPartie("duel", null); return; }
    garderPartie("duel", { cfg, J, manche }); dessinMain(); }
  function nouvelle() { J = [0, 1].map(() => ({ pv: 30, mana: 3, main: [carte(), carte(), carte(), carte(), carte()] })); tour = 0; fini = false; attente = null; manche = 1; journal.replaceChildren(); arene.replaceChildren(el("span", { className: "muted" }, "L'arène attend deux sorts.")); dessinBarres(); dessinMain(); }
  const sv = partie("duel"); if (sv && sv.J) { J = sv.J; manche = sv.manche || 1; arene.replaceChildren(el("span", { className: "muted" }, "Le duel reprend.")); dessinBarres(); dessinMain(); } else nouvelle();
  return null;
}

function memoire() {
  const TAILLES = { petit: [8, 4], moyen: [12, 6], grand: [18, 6] };
  let joueurs = 1, taille = "moyen", cartes, vus = [], j = 0, pts = [0, 0], coupsN = 0, bloque = false, t0 = 0, tic = null;
  const head = enTete("Mémoire des sorts", ["Retourne deux cartes. Si ce sont les mêmes sorts, elles restent ; sinon elles se cachent.", "Seul : finis en un minimum de coups (ton record est gardé pour chaque taille).", "À deux : une paire trouvée, tu rejoues ; le plus de paires gagne."]); reglesBloc(head);
  const etat = el("p", { className: "etat" }), G = el("div", { className: "mem" });
  V.append(head, el("div", { className: "barre" }, seg([["1", "Seul"], ["2", "À deux, ici"]], "1", (k) => { joueurs = +k; nouvelle(); }), seg([["petit", "8 paires"], ["moyen", "12 paires"], ["grand", "18 paires"]], taille, (k) => { taille = k; nouvelle(); }), el("button", { className: "btn plein", on: { click: nouvelle } }, "Mélanger")), etat, machine(G), el("p", { className: "muted", id: "sc", style: { marginTop: "10px" } }, ""));
  const rec = () => (MEM.scores.memoire || {})["record-" + taille];
  function nouvelle() { const [np, cols] = TAILLES[taille]; const fav = elementDuTheme(); const pool = []; ELEM.forEach((_, e) => SORTS_EL[e].forEach((ic) => pool.push({ ic, e }))); melanger(pool);
    if (fav >= 0) pool.sort((a, b) => (b.e === fav) - (a.e === fav)); const vus2 = new Set(); const choix = pool.filter((c) => !vus2.has(c.ic) && vus2.add(c.ic)).slice(0, np);
    cartes = melanger([...choix, ...choix].map((c, i) => ({ ...c, id: i, ok: false }))); G.style.gridTemplateColumns = `repeat(${cols},1fr)`;
    vus = []; j = 0; pts = [0, 0]; coupsN = 0; t0 = 0; clearInterval(tic); tic = null; dessin(); dire(); $("#sc").textContent = rec() ? `Ton record en ${np} paires : ${rec()} coups.` : ""; }
  const chrono = () => (t0 ? Math.floor((Date.now() - t0) / 1000) : 0);
  function dire() { etat.className = "etat"; etat.textContent = joueurs === 1 ? `${coupsN} coup${coupsN > 1 ? "s" : ""} · ${chrono()} s` : `Joueur ${j + 1} · ${pts[0]} – ${pts[1]}`; }
  function dessin() { const w = Math.max(40, (G.clientWidth || 500) / (TAILLES[taille][1]) * 0.86);
    G.replaceChildren(...cartes.map((c, i) => { const b = el("button", { className: (c.ok ? "ok" : "") + (vus.includes(i) ? " vu" : ""), "aria-label": c.ok || vus.includes(i) ? "sort " + ELEM[c.e][0] : "carte cachée", on: { click: () => clic(i) } }); const s = sortVisuel(c.ic, c.e, w); s.style.width = "100%"; s.style.height = "100%"; b.append(s); return b; })); }
  async function clic(i) { if (bloque || cartes[i].ok || vus.includes(i)) return; if (!t0) { t0 = Date.now(); tic = setInterval(dire, 1000); } vus.push(i); bip("carte"); dessin(); if (vus.length < 2) return; coupsN++; bloque = true; const [a, b] = vus;
    if (cartes[a].ic === cartes[b].ic) { cartes[a].ok = cartes[b].ok = true; pts[j]++; bip("pose"); } else { await pause(850); j = joueurs === 2 ? 1 - j : 0; }
    vus = []; bloque = false; dessin(); dire();
    if (cartes.every((c) => c.ok)) { clearInterval(tic); etat.className = "etat fin"; bip("gagne");
      if (joueurs === 1) { const r = rec(); const nouveau = !r || coupsN < r; etat.textContent = `Toutes les paires en ${coupsN} coups et ${chrono()} s.` + (nouveau ? " Nouveau record !" : ""); if (nouveau) { MEM.scores.memoire = MEM.scores.memoire || {}; MEM.scores.memoire["record-" + taille] = coupsN; garder(); } }
      else { etat.textContent = pts[0] === pts[1] ? `Égalité, ${pts[0]} partout.` : `Le joueur ${pts[0] > pts[1] ? 1 : 2} gagne, ${Math.max(...pts)} paires.`; noter("memoire", pts[0] === pts[1] ? "nul" : pts[0] > pts[1] ? "j1" : "j2"); } } }
  new ResizeObserver(() => cartes && dessin()).observe(G); nouvelle();
  return () => clearInterval(tic);
}

// ====================== PUISSANCE 4 ======================
function p4() {
  const cfg = Object.assign({ adv: "station", niv: "2", premier: 1 }, (partie("p4") || {}).cfg || {});
  let g, t, fini, pense = false, derniere = -1, hist = [];
  const head = enTete("Puissance 4", ["Les jetons tombent au plus bas de la colonne choisie.", "Le premier qui aligne quatre jetons (en ligne, en colonne ou en diagonale) gagne.", "Grille pleine sans alignement : partie nulle."]); reglesBloc(head);
  const etat = el("p", { className: "etat" }), P = el("div", { className: "p4" });
  const nivSeg = seg(NIVEAUX, cfg.niv, (k) => { cfg.niv = k; });
  const premSeg = seg([["1", "Je commence"], ["2", "La Station commence"]], String(cfg.premier), (k) => { cfg.premier = +k; nouvelle(); });
  V.append(head, el("div", { className: "barre" }, seg([["station", "Contre la Station"], ["deux", "À deux, ici"]], cfg.adv, (k) => { cfg.adv = k; nivSeg.hidden = premSeg.hidden = k !== "station"; nouvelle(); }), nivSeg, premSeg),
    el("div", { className: "jeu" }, el("div", {}, etat, machine(P)), el("div", { className: "cote" }, el("div", { className: "barre" }, el("button", { className: "btn", on: { click: annuler } }, "Annuler"), el("button", { className: "btn plein", on: { click: nouvelle } }, "Nouvelle partie")),
      el("div", { className: "bloc" }, el("p", { className: "k" }, "Scores"), el("p", { className: "muted", id: "sc" }, scoreTxt("p4"))))));
  nivSeg.hidden = premSeg.hidden = cfg.adv !== "station";
  const lignes = (() => { const L = []; for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const c = []; for (let k = 0; k < 4; k++) { const xx = x + dx * k, yy = y + dy * k; if (xx < 0 || xx > 6 || yy < 0 || yy > 5) break; c.push(yy * 7 + xx); } if (c.length === 4) L.push(c); } return L; })();
  const gagne = (b) => { for (const l of lignes) { const v = b[l[0]]; if (v && l.every((i) => b[i] === v)) return { v, l }; } return null; };
  const bas = (b, x) => { for (let y = 5; y >= 0; y--) if (!b[y * 7 + x]) return y * 7 + x; return -1; };
  function score(b, moi) { const lui = 3 - moi; let s = 0; for (const l of lignes) { let a = 0, h = 0; for (const i of l) { if (b[i] === moi) a++; else if (b[i] === lui) h++; } if (a && h) continue; s += [0, 1, 8, 60, 0][a] - [0, 1, 9, 80, 0][h]; } for (let y = 0; y < 6; y++) { if (b[y * 7 + 3] === moi) s += 5; if (b[y * 7 + 3] === lui) s -= 5; } return s; }
  const ORDRE = [3, 2, 4, 1, 5, 0, 6];
  function nm(b, d, a, be, joueur, moi) { const w = gagne(b); if (w) return w.v === moi ? 100000 + d : -100000 - d; if (!d || b.every(Boolean)) return score(b, moi) * (joueur === moi ? 1 : 1);
    if (joueur === moi) { let v = -Infinity; for (const x of ORDRE) { const i = bas(b, x); if (i < 0) continue; b[i] = joueur; v = Math.max(v, nm(b, d - 1, a, be, 3 - joueur, moi)); b[i] = 0; a = Math.max(a, v); if (a >= be) break; } return v; }
    let v = Infinity; for (const x of ORDRE) { const i = bas(b, x); if (i < 0) continue; b[i] = joueur; v = Math.min(v, nm(b, d - 1, a, be, 3 - joueur, moi)); b[i] = 0; be = Math.min(be, v); if (a >= be) break; } return v; }
  function dessin(win, vise = -1) { P.replaceChildren(...g.map((v, i) => { const y = (i / 7) | 0; const b = el("button", { className: (v ? "j" + v : "") + (i === derniere ? " tombe" : "") + (win && win.l.includes(i) ? " gagne" : "") + (!v && i === vise ? " vise" : ""), style: { "--h": y + 1 }, "aria-label": `colonne ${i % 7 + 1}` + (v ? (v === 1 ? ", jaune" : ", rouge") : ""), on: { click: () => clic(i % 7), pointerenter: () => { if (!fini && !pense) dessinVise(i % 7); } } }); return b; })); }
  function dessinVise(x) { const i = bas(g, x); P.querySelectorAll("button.vise").forEach((b) => b.classList.remove("vise")); if (i >= 0 && P.children[i]) P.children[i].classList.add("vise"); }
  const tourStation = () => cfg.adv === "station" && t === 2;
  function poser(x) { const i = bas(g, x); if (i < 0) { bip("erreur"); return false; } hist.push(g.slice()); g[i] = t; derniere = i; bip("pose"); const w = gagne(g); dessin(w);
    if (w || g.every(Boolean)) { fini = true; etat.className = "etat fin";
      if (w) { etat.textContent = cfg.adv === "station" ? (w.v === 1 ? "Tu gagnes !" : "La Station gagne.") : `Le joueur ${w.v} (${w.v === 1 ? "jaune" : "rouge"}) gagne !`; noter("p4", cfg.adv === "station" ? (w.v === 1 ? "toi" : "station") : "j" + w.v); bip(cfg.adv === "deux" || w.v === 1 ? "gagne" : "perd"); }
      else { etat.textContent = "Grille pleine : nulle."; noter("p4", "nul"); }
      $("#sc").textContent = scoreTxt("p4"); garderPartie("p4", null); return true; }
    t = 3 - t; etat.className = "etat"; etat.textContent = cfg.adv === "station" ? (t === 1 ? "À toi (jaune)." : "La Station réfléchit…") : `Au joueur ${t} (${t === 1 ? "jaune" : "rouge"}).`; garderPartie("p4", { cfg, g, t }); return true; }
  async function station() { pense = true; await pause(380); const prof = { 1: 2, 2: 5, 3: 8 }[cfg.niv];
    let cands = []; for (const c of ORDRE) { const i = bas(g, c); if (i < 0) continue; g[i] = 2; const v = nm(g, prof, -Infinity, Infinity, 1, 2); g[i] = 0; cands.push([c, v]); }
    const best = Math.max(...cands.map((x) => x[1])); const tol = cfg.niv === "1" ? 40 : 0; const ok = cands.filter((x) => x[1] >= best - tol); const bx = (cfg.niv === "1" && Math.random() < 0.25 ? cands[alea(cands.length)] : ok[alea(ok.length)])[0];
    pense = false; if (!fini) poser(bx); }
  async function clic(x) { if (fini || pense || tourStation()) return; if (!poser(x) || fini) return; if (tourStation()) station(); }
  function annuler() { if (pense || !hist.length) return; g = hist.pop(); t = 3 - t; if (cfg.adv === "station" && t === 2 && hist.length) { g = hist.pop(); t = 1; } fini = false; derniere = -1; dessin(); etat.className = "etat"; etat.textContent = t === 1 ? "À toi (jaune)." : "Au joueur 2 (rouge)."; }
  function nouvelle() { g = Array(42).fill(0); t = cfg.adv === "station" ? cfg.premier : 1; fini = false; derniere = -1; hist = []; etat.className = "etat"; etat.textContent = cfg.adv === "station" ? (t === 1 ? "À toi (jaune)." : "La Station commence…") : "Au joueur 1 (jaune)."; dessin(); garderPartie("p4", null); if (tourStation()) station(); }
  const sv = partie("p4"); if (sv && sv.g) { g = sv.g; t = sv.t; fini = false; hist = []; etat.textContent = t === 1 ? "La partie reprend : à toi (jaune)." : "La partie reprend."; dessin(); if (tourStation()) station(); } else nouvelle();
  return null;
}

// ====================== HUIT AMÉRICAIN ======================
function huit() {
  const CO = ["s", "h", "d", "c"], SYM = { s: "♠", h: "♥", d: "♦", c: "♣" }, NOMC = { s: "pique", h: "cœur", d: "carreau", c: "trèfle" }, NV = { 1: "A", 11: "V", 12: "D", 13: "R" };
  let nb = 2, pioche, defausse, J, couleur, tour, sens, aPiocher, fini, choixC = false, apresPioche = null;
  const head = enTete("Huit américain", ["Pose une carte de la même couleur ou de la même valeur que celle du dessus.", "Le 8 se pose sur tout et change la couleur demandée.", "Le 2 fait piocher 2 cartes au suivant, qui passe son tour — sauf s'il répond avec un 2 : la punition s'additionne.", "Le Valet fait sauter le tour du suivant. L'As change le sens (à deux, tu rejoues).", "Si tu ne peux pas jouer, tu pioches une carte ; si elle va, tu peux la poser tout de suite.", "Le premier qui n'a plus de cartes gagne."]); reglesBloc(head);
  const etat = el("p", { className: "etat" }), advs = el("div", { className: "adv" }), tab = el("div", { className: "table-c" }), mm = el("div", { className: "main" });
  const bPioche = el("button", { className: "btn", on: { click: piocher } }, "Piocher"), bPasse = el("button", { className: "btn", hidden: true, on: { click: passer } }, "Garder et passer");
  V.append(head, el("div", { className: "barre" }, el("span", { className: "muted" }, "Joueurs :"), seg([["2", "Toi + 1"], ["3", "Toi + 2"], ["4", "Toi + 3"]], "2", (k) => { nb = +k; nouvelle(); })),
    etat, advs, tab, el("p", { className: "k", style: { marginTop: "6px" } }, "Ta main"), mm, el("div", { className: "barre", style: { marginTop: "12px" } }, bPioche, bPasse, el("button", { className: "btn plein", on: { click: nouvelle } }, "Nouvelle donne"), el("span", { className: "muted", id: "sc" }, scoreTxt("huit"))));
  const idx = (c) => CO.indexOf(c.c) * 13 + c.v - 1;
  function vueC(c, jouable, on, cls = "") { const st = sprite("cartes", c ? idx(c) : 52, 72, 108); const b = el("button", { className: "cte " + cls + (jouable ? " jouable" : on ? " inerte" : "") + (st ? "" : " texte" + (!c ? " dos" : c.c === "h" || c.c === "d" ? " r" : "")), on: on ? { click: on } : null, "aria-label": c ? `${NV[c.v] || c.v} de ${NOMC[c.c]}` : "pioche" });
    if (st) Object.entries(st).forEach(([k, x]) => (b.style[k] = x)); else b.textContent = c ? (NV[c.v] || c.v) + SYM[c.c] : "✦"; return b; }
  const dessus = () => defausse[defausse.length - 1];
  const peut = (c) => (aPiocher ? c.v === 2 : c.v === 8 || c.c === couleur || c.v === dessus().v);
  const nomJ = (j) => (j === 0 ? "Toi" : `Station ${j}`);
  function dessin() {
    advs.replaceChildren(...J.map((m, j) => j === 0 ? null : el("div", { className: tour === j && !fini ? "tour" : "" }, el("b", {}, nomJ(j)), el("small", {}, `${m.length} carte${m.length > 1 ? "s" : ""}`))));
    tab.replaceChildren(vueC(null, false, null), vueC(dessus(), false, null, "vole"), el("div", {}, el("p", { className: "muted", style: { margin: 0 } }, `Couleur demandée : ${SYM[couleur]} ${NOMC[couleur]}`), el("p", { className: "muted", style: { margin: 0 } }, `Sens : ${sens > 0 ? "↻" : "↺"} · pioche ${pioche.length}` + (aPiocher ? ` · punition en cours : +${aPiocher}` : ""))));
    if (choixC) { mm.replaceChildren(el("div", {}, el("p", { className: "muted" }, "Ton 8 : quelle couleur ?"), el("div", { className: "couleurs" }, CO.map((c) => el("button", { className: "btn", "aria-label": NOMC[c], on: { click: () => { couleur = c; choixC = false; suivant(dessus()); } } }, SYM[c]))))); return; }
    const monTour = tour === 0 && !fini;
    mm.replaceChildren(...J[0].sort((a, b) => CO.indexOf(a.c) - CO.indexOf(b.c) || a.v - b.v).map((c) => vueC(c, monTour && peut(c) && (!apresPioche || c === apresPioche), () => jouer(c))));
    bPioche.disabled = !monTour || !!apresPioche; bPioche.textContent = aPiocher ? `Piocher ${aPiocher}` : "Piocher"; bPasse.hidden = !apresPioche;
  }
  function tirer() { if (!pioche.length) { const h = defausse.pop(); pioche = melanger(defausse); defausse = [h]; } return pioche.pop(); }
  function jouer(c) { if (tour !== 0 || fini || choixC || !peut(c) || (apresPioche && c !== apresPioche)) return; apresPioche = null; J[0].splice(J[0].indexOf(c), 1); defausse.push(c); couleur = c.c; bip("carte");
    if (c.v === 8 && J[0].length) { choixC = true; dessin(); return; } suivant(c); }
  function piocher() { if (tour !== 0 || fini || choixC || apresPioche) return;
    if (aPiocher) { for (let k = 0; k < aPiocher; k++) { const c = tirer(); if (c) J[0].push(c); } etat.textContent = `Tu pioches ${aPiocher} cartes et tu passes.`; aPiocher = 0; bip("erreur"); avancer(1); return; }
    const c = tirer(); if (!c) return avancer(1); J[0].push(c); bip("carte"); if (peut(c)) { apresPioche = c; etat.textContent = "Tu as pioché une carte qui va : pose-la, ou garde-la."; dessin(); return; } etat.textContent = "Pioché. Au suivant."; avancer(1); }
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
  function avancer(k) { tour = (tour + sens * k + J.length * 4) % J.length; dessin(); garderPartie("huit", fini ? null : { nb, pioche, defausse, J, couleur, tour, sens, aPiocher }); if (!fini && tour !== 0) station(); else if (!fini) etat.textContent = aPiocher ? `Punition : réponds avec un 2, ou pioche ${aPiocher}.` : "À toi."; }
  async function station() { const j = tour; etat.textContent = `${nomJ(j)} joue…`; await pause(700); if (fini || tour !== j) return;
    const M = J[j], ok = M.filter(peut);
    if (ok.length) { // garde les 8 pour la fin, préfère les cartes qui gênent le suivant quand il a peu de cartes
      const proch = J[(j + sens + J.length) % J.length].length; ok.sort((a, b) => (a.v === 8) - (b.v === 8) || ((proch <= 2 ? (b.v === 2 || b.v === 11) : 0) - (proch <= 2 ? (a.v === 2 || a.v === 11) : 0)));
      const c = ok[0]; M.splice(M.indexOf(c), 1); defausse.push(c); couleur = c.c; bip("carte");
      if (c.v === 8) { const n = {}; M.forEach((x) => { n[x.c] = (n[x.c] || 0) + 1; }); couleur = Object.keys(n).sort((a, b) => n[b] - n[a])[0] || c.c; etat.textContent = `${nomJ(j)} pose un 8 et demande ${SYM[couleur]}.`; }
      suivant(c); return; }
    if (aPiocher) { for (let k = 0; k < aPiocher; k++) { const c = tirer(); if (c) M.push(c); } etat.textContent = `${nomJ(j)} pioche ${aPiocher}.`; aPiocher = 0; avancer(1); return; }
    const c = tirer(); if (c) { M.push(c); if (peut(c) && c.v !== 8) { M.splice(M.indexOf(c), 1); defausse.push(c); couleur = c.c; suivant(c); return; } } avancer(1); }
  function finir(j) { fini = true; etat.className = "etat fin"; etat.textContent = j === 0 ? "Plus de cartes : tu gagnes !" : `${nomJ(j)} a posé sa dernière carte.`; noter("huit", j === 0 ? "toi" : "station"); bip(j === 0 ? "gagne" : "perd"); $("#sc").textContent = scoreTxt("huit"); garderPartie("huit", null); dessin(); }
  function nouvelle() { const p = []; CO.forEach((c) => { for (let v = 1; v <= 13; v++) p.push({ c, v }); }); pioche = melanger(p); J = Array.from({ length: nb }, () => []); const n = nb === 2 ? 8 : 7;
    for (let i = 0; i < n; i++) J.forEach((m) => m.push(pioche.pop()));
    let h = pioche.pop(); while ([8, 2, 11, 1].includes(h.v)) { pioche.unshift(h); h = pioche.pop(); } defausse = [h]; couleur = h.c; tour = 0; sens = 1; aPiocher = 0; fini = false; choixC = false; apresPioche = null;
    etat.className = "etat"; etat.textContent = "À toi : même couleur ou même valeur, ou un 8."; dessin(); }
  const sv = partie("huit"); if (sv && sv.J) { ({ nb, pioche, defausse, J, couleur, tour, sens, aPiocher } = sv); fini = false; choixC = false; apresPioche = null; etat.textContent = "La partie reprend."; dessin(); if (tour !== 0) station(); } else nouvelle();
  return null;
}

// ====================== YAMS ======================
function yams() {
  const CASES = [["1", "As", "total des 1"], ["2", "Deux", "total des 2"], ["3", "Trois", "total des 3"], ["4", "Quatre", "total des 4"], ["5", "Cinq", "total des 5"], ["6", "Six", "total des 6"],
    ["brelan", "Brelan", "3 dés pareils : somme des dés"], ["carre", "Carré", "4 dés pareils : somme des dés"], ["full", "Full", "3 + 2 pareils : 25"], ["ps", "Petite suite", "4 qui se suivent : 30"], ["gs", "Grande suite", "5 qui se suivent : 40"], ["yams", "Yams", "5 pareils : 50"], ["chance", "Chance", "somme des dés"]];
  let joueurs = [{ nom: "Toi", ia: false }, { nom: "Station", ia: true }], J, j, des, garde, lancers, fini, roule = false;
  const head = enTete("Yams", ["Trois lancers par tour : après chaque lancer, touche les dés à garder, puis relance les autres.", "Inscris ensuite ton score dans une case libre (0 si la combinaison n'y est pas). Chaque case ne sert qu'une fois.", "Bonus de 35 points si la partie haute (As à Six) atteint 63.", "Après 13 tours, le plus grand total gagne."]); reglesBloc(head);
  const etat = el("p", { className: "etat" }), D = el("div", { className: "des" }), tableEl = el("div", { style: { overflowX: "auto" } }), lancer = el("button", { className: "btn plein" }, "Lancer");
  const cfgJ = el("div", { className: "barre" });
  function dessinCfg() { cfgJ.replaceChildren(el("span", { className: "muted" }, "Joueurs :"), ...joueurs.map((p, k) => el("button", { className: "btn", title: "Changer", on: { click: () => { if (k === 0) return; p.ia = !p.ia; p.nom = p.ia ? "Station" + (joueurs.filter((x) => x.ia).length > 1 ? " " + k : "") : "J" + (k + 1); dessinCfg(); nouvelle(); } } }, (p.ia ? "◆ " : "● ") + p.nom)),
    joueurs.length < 4 ? el("button", { className: "btn", on: { click: () => { joueurs.push({ nom: "J" + (joueurs.length + 1), ia: false }); dessinCfg(); nouvelle(); } } }, "+ Humain") : null,
    joueurs.length < 4 ? el("button", { className: "btn", on: { click: () => { joueurs.push({ nom: "Station " + joueurs.length, ia: true }); dessinCfg(); nouvelle(); } } }, "+ Station") : null,
    joueurs.length > 1 ? el("button", { className: "btn", on: { click: () => { joueurs.pop(); dessinCfg(); nouvelle(); } } }, "− Retirer") : null); }
  V.append(head, cfgJ, el("div", { className: "jeu" }, el("div", {}, etat, D, el("div", { className: "barre" }, lancer, el("span", { className: "muted" }, "Touche un dé pour le garder."))), el("div", { className: "cote" }, el("div", { className: "bloc" }, tableEl), el("button", { className: "btn", on: { click: nouvelle } }, "Nouvelle partie"))));
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function pts(k, d) { const c = [0, 0, 0, 0, 0, 0, 0]; d.forEach((v) => c[v]++); const s = d.reduce((a, b) => a + b, 0), mx = Math.max(...c), u = new Set(d), suite = (L) => L.every((v) => u.has(v));
    if (/^[1-6]$/.test(k)) return c[+k] * +k; if (k === "brelan") return mx >= 3 ? s : 0; if (k === "carre") return mx >= 4 ? s : 0; if (k === "full") return c.includes(3) && c.includes(2) ? 25 : 0;
    if (k === "ps") return suite([1, 2, 3, 4]) || suite([2, 3, 4, 5]) || suite([3, 4, 5, 6]) ? 30 : 0; if (k === "gs") return suite([1, 2, 3, 4, 5]) || suite([2, 3, 4, 5, 6]) ? 40 : 0; if (k === "yams") return mx === 5 ? 50 : 0; return s; }
  const haut = (f) => [1, 2, 3, 4, 5, 6].reduce((a, k) => a + (f[k] || 0), 0), total = (f) => Object.values(f).reduce((a, b) => a + b, 0) + (haut(f) >= 63 ? 35 : 0);
  function dessinDes(anim) { D.replaceChildren(...des.map((v, i) => { const b = el("button", { className: "de" + (garde[i] ? " garde" : "") + (anim && !garde[i] ? " roule" : ""), "aria-label": `dé ${v || "?"}` + (garde[i] ? " gardé" : ""), "aria-pressed": String(!!garde[i]), on: { click: () => { if (!lancers || fini || lancers >= 3 || joueurs[j].ia || roule) return; garde[i] = !garde[i]; bip("des"); dessinDes(); } } }); for (let k = 0; k < 9; k++) { const p = el("i"); if (v && PIPS[v].includes(k)) p.style.opacity = 1; b.append(p); } return b; })); }
  function dessinTable() { const t = el("table", { className: "score" }); t.append(el("tr", {}, el("th", {}, ""), J.map((p, k) => el("th", { style: k === j && !fini ? { color: "var(--acc)" } : null }, p.nom))));
    CASES.forEach(([k, nom, aide], r) => t.append(el("tr", { className: r === 6 ? "sep" : "" }, el("td", { title: aide }, nom), J.map((p, q) => { const pris = p.f[k] != null; const ok = q === j && !pris && lancers > 0 && !fini && !p.ia && !roule; const v = ok ? pts(k, des) : null;
      return el("td", { className: "v" + (ok ? " ok" : "") + (ok && !v ? " zero" : ""), on: ok ? { click: () => inscrire(k) } : null, title: ok ? "Inscrire ici" : null }, pris ? String(p.f[k]) : ok ? (v ? "+" + v : "0") : "·"); }))));
    t.append(el("tr", { className: "total" }, el("td", {}, "Bonus (63)"), J.map((p) => el("td", { className: "v" }, haut(p.f) >= 63 ? "35" : `${haut(p.f)}/63`))));
    t.append(el("tr", { className: "total" }, el("td", {}, "Total"), J.map((p) => el("td", { className: "v" }, String(total(p.f)))))); tableEl.replaceChildren(t); }
  async function lancerDes() { if (fini || lancers >= 3 || roule) return; roule = true; lancers++; bip("des"); des = des.map((v, i) => (garde[i] && v ? v : 1 + alea(6))); dessinDes(true); await pause(450); roule = false; dire(); dessinTable(); }
  lancer.onclick = () => { if (!joueurs[j].ia) lancerDes(); };
  function dire() { etat.className = "etat"; const p = J[j]; etat.textContent = `${p.nom} · lancer ${lancers}/3` + (lancers && !p.ia ? (lancers < 3 ? " — garde des dés et relance, ou inscris une case." : " — inscris une case.") : ""); lancer.disabled = lancers >= 3 || p.ia || fini; }
  function inscrire(k) { J[j].f[k] = pts(k, des); bip("pose");
    if (J.every((p) => Object.keys(p.f).length === CASES.length)) { fini = true; dessinTable(); const best = J.map((p) => total(p.f)); const m = Math.max(...best); const g = J.filter((p, q) => best[q] === m); etat.className = "etat fin";
      etat.textContent = g.map((p) => p.nom).join(" et ") + ` gagne${g.length > 1 ? "nt" : ""} avec ${m} points.`; bip(g[0].ia ? "perd" : "gagne");
      const s = (MEM.scores.yams = MEM.scores.yams || {}); if (!J[0].ia) s.record = Math.max(s.record || 0, total(J[0].f)); if (J.some((p) => p.ia)) noter("yams", g.some((p) => !p.ia) ? "toi" : "station"); else garder();
      garderPartie("yams", null); return; }
    j = (j + 1) % J.length; des = [0, 0, 0, 0, 0]; garde = [0, 0, 0, 0, 0]; lancers = 0; dessinDes(); dessinTable(); dire(); garderPartie("yams", { joueurs, J, j }); if (J[j].ia) tourIA(); }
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
  async function tourIA() { const p = J[j]; lancer.disabled = true;
    for (let r = 0; r < 3; r++) { await pause(650); await lancerDes(); const fin = CASES.filter(([k]) => p.f[k] == null).some(([k]) => (k === "yams" && pts(k, des)) || (k === "gs" && pts(k, des)) || (k === "full" && pts(k, des) && r > 0)); if (fin || r === 2) break; garde = garderIA(des, p.f); dessinDes(); }
    await pause(600); let bk = null, bv = -1e9; for (const [k] of CASES) { if (p.f[k] != null) continue; const v = valeurCase(k, des, p.f); if (v > bv) { bv = v; bk = k; } }
    etat.textContent = `${p.nom} inscrit ${pts(bk, des)} en ${CASES.find((c) => c[0] === bk)[1]}.`; await pause(700); inscrire(bk); }
  function nouvelle() { J = joueurs.map((p) => ({ nom: p.nom, ia: p.ia, f: {} })); j = 0; des = [0, 0, 0, 0, 0]; garde = [0, 0, 0, 0, 0]; lancers = 0; fini = false; dessinDes(); dessinTable(); dire(); garderPartie("yams", null); }
  const sv = partie("yams"); dessinCfg();
  if (sv && sv.J) { joueurs = sv.joueurs; dessinCfg(); J = sv.J; j = sv.j; des = [0, 0, 0, 0, 0]; garde = [0, 0, 0, 0, 0]; lancers = 0; fini = false; dessinDes(); dessinTable(); dire(); if (J[j].ia) tourIA(); } else nouvelle();
  return null;
}

// ====================== MORPION ======================
function morpion() {
  const cfg = { adv: "station", niv: "3", premier: "x" };
  let g, t, fini;
  const head = enTete("Morpion", ["Chacun son tour, pose ta marque dans une case libre.", "Trois marques alignées (ligne, colonne ou diagonale) gagnent.", "En niveau fort, la Station joue parfaitement : le mieux à espérer, c'est la nulle."]); reglesBloc(head);
  const etat = el("p", { className: "etat" }), M = el("div", { className: "mor" });
  const nivSeg = seg(NIVEAUX, cfg.niv, (k) => { cfg.niv = k; nouvelle(); }), premSeg = seg([["x", "Je commence"], ["o", "La Station commence"]], cfg.premier, (k) => { cfg.premier = k; nouvelle(); });
  V.append(head, el("div", { className: "barre" }, seg([["station", "Contre la Station"], ["deux", "À deux, ici"]], cfg.adv, (k) => { cfg.adv = k; nivSeg.hidden = premSeg.hidden = k !== "station"; nouvelle(); }), nivSeg, premSeg),
    el("div", { className: "jeu" }, el("div", {}, etat, machine(M)), el("div", { className: "cote" }, el("div", { className: "bloc" }, el("p", { className: "k" }, "Scores"), el("p", { className: "muted", id: "sc" }, scoreTxt("morpion"))), el("button", { className: "btn plein", on: { click: nouvelle } }, "Nouvelle partie"))));
  const L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const gagne = (b) => L.find((l) => b[l[0]] && l.every((i) => b[i] === b[l[0]]));
  function mm(b, joueur, d) { const w = gagne(b); if (w) return b[w[0]] === "o" ? 10 - d : d - 10; if (b.every(Boolean)) return 0; const v = []; b.forEach((c, i) => { if (c) return; b[i] = joueur; v.push(mm(b, joueur === "o" ? "x" : "o", d + 1)); b[i] = ""; }); return joueur === "o" ? Math.max(...v) : Math.min(...v); }
  function dessin(w) { M.replaceChildren(...g.map((v, i) => el("button", { className: v + (w && w.includes(i) ? " gagne" : ""), "aria-label": v ? (v === "x" ? "croix" : "rond") : "case vide", on: { click: () => clic(i) } }, v ? el("span", {}, v === "x" ? "✕" : "◯") : ""))); }
  const tourStation = () => cfg.adv === "station" && t === "o";
  function poser(i) { g[i] = t; bip("pose"); const w = gagne(g); dessin(w);
    if (w || g.every(Boolean)) { fini = true; etat.className = "etat fin"; if (w) { const q = g[w[0]]; etat.textContent = cfg.adv === "station" ? (q === "x" ? "Tu as battu la Station !" : "La Station gagne.") : `${q === "x" ? "✕" : "◯"} gagne !`; noter("morpion", cfg.adv === "station" ? (q === "x" ? "toi" : "station") : q === "x" ? "j1" : "j2"); bip(q === "x" || cfg.adv === "deux" ? "gagne" : "perd"); } else { etat.textContent = "Nulle. Bien défendu."; noter("morpion", "nul"); } $("#sc").textContent = scoreTxt("morpion"); return; }
    t = t === "x" ? "o" : "x"; etat.className = "etat"; etat.textContent = cfg.adv === "station" ? (t === "x" ? "À toi (✕)." : "La Station réfléchit…") : `Au tour de ${t === "x" ? "✕" : "◯"}.`; }
  async function station() { await pause(320); const libres = g.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
    let bi; const erreur = cfg.niv === "1" ? 0.6 : cfg.niv === "2" ? 0.2 : 0;
    if (Math.random() < erreur) bi = libres[alea(libres.length)];
    else { let bv = -Infinity; const sc = libres.map((k) => { g[k] = "o"; const v = mm(g, "x", 1); g[k] = ""; return [k, v]; }); bv = Math.max(...sc.map((x) => x[1])); const ok = sc.filter((x) => x[1] === bv); bi = ok[alea(ok.length)][0]; }
    if (!fini) poser(bi); }
  function clic(i) { if (fini || g[i] || tourStation()) return; poser(i); if (!fini && tourStation()) station(); }
  function nouvelle() { g = Array(9).fill(""); t = cfg.adv === "station" ? cfg.premier : "x"; fini = false; etat.className = "etat"; etat.textContent = t === "x" ? (cfg.adv === "station" ? "À toi (✕)." : "Au tour de ✕.") : "La Station commence…"; dessin(); if (tourStation()) station(); }
  nouvelle();
  return null;
}

// ---------- départ : la mémoire de la Station, puis le jeu demandé (?jeu=) ou la grille ----------
(async () => { try { const d = await PONT.charger("jeux"); if (d && (d.scores || d.parties)) MEM = { scores: d.scores || {}, parties: d.parties || {} }; } catch (_) { /* rien */ }
  const id = Q.get("jeu"); if (id && JEUX.some((x) => x[0] === id)) ouvrir(id); else accueil(); })();
})();
