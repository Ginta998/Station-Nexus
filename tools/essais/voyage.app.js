(() => {
const REI = { sourire: "__REI_SOURIRE__", heureuse: "__REI_HEUREUSE__", surprise: "__REI_SURPRISE__", serieuse: "__REI_SERIEUSE__", neutre: "__REI_NEUTRE__" }, MINA = "__MINA__";
const POSTERS = __POSTERS__;
const I = { moins: '<path d="M5 12h14"/>', plus: '<path d="M12 5v14M5 12h14"/>', son: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>', muet: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9.5l5 5M22 9.5l-5 5"/>', tampon: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M3 12h18"/>', ok: '<path d="m5 12 5 5 9-10"/>', non: '<path d="M6 6l12 12M18 6 6 18"/>', maison: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', arrivee: '<path d="M3 19h18"/><path d="M4 9l3 1 2-4 2 1-1 4 6 2c1.5.5 2 2 1 3l-15-4z"/>', reglage: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>', oeil: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', plume: '<path d="M20 4c-6 0-12 5-13 13l-3 3"/><path d="M7 17c5-1 9-4 11-9"/>', rideau: '<path d="M4 3h16"/><path d="M6 3c0 6 2 10 5 18"/><path d="M18 3c0 6-2 10-5 18"/>', mains: '<path d="M7 11V6a1.5 1.5 0 0 1 3 0v5"/><path d="M10 10V5a1.5 1.5 0 0 1 3 0v6"/><path d="M13 11V6.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6 7s-5-2-6.5-4.5L2.8 14a1.5 1.5 0 0 1 2.4-1.8L7 14"/>', cadenas: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', avion: '<path d="M2 16l20-8-20-8 4 8-4 8z" transform="translate(0 4)"/>', lettre: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>', etoile: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>', boite: '<path d="M3 7l9-4 9 4-9 4z"/><path d="M3 7v10l9 4 9-4V7"/>', monde: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', lien: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', livre: '<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-4a2 2 0 0 0-2 2"/>' };
/* ---- les sons : le pack Crépuscule (Atelier Magicae), joués en Web Audio, coupables ---- */
const SONS = __SONS__;
let AC = null, muet = false; const BUF = {};
try { muet = localStorage.getItem("nx-voyage-muet") === "1"; } catch (_) { /* rien */ }
const actx = () => { if (!AC) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; AC = new A(); } if (AC.state === "suspended") AC.resume().catch(() => {}); return AC; };
const decode = (k) => BUF[k] || (BUF[k] = new Promise((ok, ko) => { const c = actx(), b = Uint8Array.from(atob(SONS[k].split(",")[1]), (x) => x.charCodeAt(0)).buffer; c.decodeAudioData(b, ok, ko); }));
function son(k, { at = 0, rate = 1, gain = 0.5, lp } = {}) {
  if (muet || !SONS[k]) return; const c = actx(); if (!c) return; const t0 = c.currentTime;
  decode(k).then((buf) => { const src = c.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate; const g = c.createGain(); g.gain.value = gain; let n = src;
    if (lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = lp; n.connect(f); n = f; } n.connect(g); g.connect(c.destination); src.start(Math.max(c.currentTime, t0 + at)); }).catch(() => {});
}
// le navigateur n'autorise le son qu'après un vrai geste (un toucher relâché, un clic, une touche) :
// à ce moment-là on réveille l'audio avec un son muet, et on décode tout pour que les sons partent à l'heure
const GESTES = ["click", "touchend", "pointerup", "keydown"];
function debloquer() {
  const c = actx(); if (!c) return;
  try { const b = c.createBuffer(1, 1, 22050), src = c.createBufferSource(); src.buffer = b; src.connect(c.destination); src.start(0); } catch (_) { /* rien */ }
  Object.keys(SONS).forEach(decode);
  if (c.state === "running") GESTES.forEach((g) => removeEventListener(g, debloquer, true));
}
GESTES.forEach((g) => addEventListener(g, debloquer, true));
// le faisceau : des tics qui montent pendant le balayage, puis la validation
const sonScan = (dur, fin = dur) => { for (let i = 0; i < 7; i++) son("hover", { at: (dur * i) / 7, rate: 1.3 + i * 0.09, gain: 0.16, lp: 3200 }); son("grant", { at: fin, gain: 0.55 }); };
const ARRSON = { futuriste: [0.5, 1200], pinceau: [0.75, 2200], cozy: [0.9, 2600], fantasy: [0.65, 1800], dark: [0.4, 900] };
const ic = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const TH = { neon: ["Ville néon", "#04060d", "#3f86ff"], lanterne: ["Lanterne", "#231a13", "#e2a45c"], large: ["Grand Large", "#bfe3f2", "#cf4f36"], akatsuki: ["Akatsuki", "#08070a", "#c0302f"], cozy: ["Cozy", "#fbefdc", "#d9785a"], holo: ["Holo", "#020b0c", "#2ff0c8"], hotaru: ["Hotaru", "#030906", "#3ddc84"] };
const CX = [["lames", "Lames", "linear-gradient(165deg,#50565f,#2b2f35 45%,#1a1d21)"], ["fume", "Lames fumées", "linear-gradient(165deg,#2a2c33,#131418 50%,#08090b)"], ["cristal", "Cristal", "linear-gradient(170deg,#4a6078,#1b2633 55%,#0b1017)"], ["strates", "Strates", "linear-gradient(90deg,#15181d 62%,#e07a3c 62%)"], ["ceram", "Céramique", "linear-gradient(90deg,#2f4a46 62%,#c2643d 62%)"], ["holo", "Holo", "linear-gradient(90deg,#121318 55%,#b9a6ff 64%,#7fe0d6 76%,#ffd58a 88%,#ffb3c7)"], ["circuit", "Circuit", "linear-gradient(90deg,#0a1019 62%,#38d6ff 62%)"]];
const img = (i) => POSTERS[i % POSTERS.length].img;
const ST = [
  { id: "sakura", arr: "pinceau", nom: "Station Sakura", art: "Hana Sato", genre: "Manga", th: "akatsuki", ban: 0, oe: [["Lame de brume", "Manga · tome 1", 0], ["Les Cerisiers de fer", "Manga", 2], ["Kitsune Express", "Court métrage", 3]], co: ["Lame de brume, tome 2 : storyboard", "Recherches de personnages"], table: [["Hana", "Une scène où nos deux mondes se croisent dans un train de nuit ?"]], cache: 1, porte: "A03" },
  { id: "okonkwo", arr: "fantasy", nom: "Station Okonkwo", art: "Mira Okonkwo", genre: "BD", th: "lanterne", ban: 1, oe: [["Le Fleuve d'or", "BD · intégrale", 1], ["Les Masques", "Roman", 4]], co: ["Soleil noir, tome 2 : découpage"], table: [["Mira", "Je cherche une coloriste pour Soleil noir."]], cache: 2, porte: "B12" },
  { id: "marchal", arr: "futuriste", nom: "Atelier Marchal", art: "Théo Marchal", genre: "BD", th: "neon", ban: 2, oe: [["Les Veilleurs", "BD · tome 1", 2], ["Néon Paris", "Artbook", 0]], co: ["Les Veilleurs, tome 2 : couverture", "Carnet de croquis"], table: [], cache: 0, porte: "C07" },
  { id: "brume", arr: "futuriste", nom: "Brume", art: "Collectif Brume", genre: "Musique", th: "holo", ban: 3, oe: [["Courant d'air", "Album", 3], ["Live au Phare", "Concert", 1]], co: ["Maquettes du prochain album"], table: [["Brume", "On a un thème qui irait bien avec ta série."]], cache: 1, porte: "A11" },
  { id: "sauvage", arr: "cozy", nom: "Atelier Sauvage", art: "Atelier Sauvage", genre: "Illustration", th: "large", ban: 4, oe: [["Bestiaire du Nord", "Illustration", 4], ["Les Glaces", "Estampes", 2]], co: ["Bestiaire, planche 12"], table: [], cache: 0, porte: "D02" },
  { id: "tsubame", arr: "dark", nom: "Tsubame", art: "Kaito Mori", genre: "Manga", th: "hotaru", ban: 0, oe: [["Ronin 2099", "Manga", 0], ["Tsubame : le jeu", "Jeu vidéo", 3]], co: ["Ronin 2099 : chapitre 7"], table: [], cache: 1, porte: "B04" },
  { id: "lumen", arr: "cozy", nom: "Atelier Lumen", art: "Lina Duarte", genre: "Photographie", th: "cozy", ban: 1, oe: [["Lisbonne, 5 h du matin", "Série photo", 1]], co: ["Tirages à choisir"], table: [], cache: 0, porte: "C15" },
];
const AMIS = ["Camila Ramos", "Étienne", "Lou Vasseur", "Nadia K."];
const NIV = [["regard", "Regarder", "ses œuvres, en lecture", "oeil"], ["notes", "Écrire", "lui laisser des notes", "plume"], ["coulisses", "Coulisses", "brouillons, travaux en cours", "rideau"], ["ensemble", "Ensemble", "créer à plusieurs", "mains"]];
const DUR = [["24h", "24 heures", 864e5], ["7j", "7 jours", 6048e5], ["30j", "30 jours", 2592e6], ["resident", "Résident", null]];
const nv = (k) => NIV.find((n) => n[0] === k) || NIV[0], du = (k) => DUR.find((n) => n[0] === k) || DUR[1], rg = (k) => NIV.findIndex((n) => n[0] === k);
const sOf = (id) => ST.find((s) => s.id === id);
function hash(s) { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }

// la mémoire de l'essai : des visas déjà dans tous les états, pour tout tester
const K = "nx-voyage-essai5"; let P = null; try { P = JSON.parse(localStorage.getItem(K) || "null"); } catch (_) { /* rien */ }
function semer() { const n = Date.now(); P = { dec: 0, cx: (P && P.cx) || "lames", suivis: ["okonkwo"], tps: [{ id: "lumen", d: n - 40 * 864e5, niv: "regard" }, { id: "okonkwo", d: n - 6 * 864e5, niv: "notes" }],
  visas: { okonkwo: { niveau: "notes", duree: "7j", statut: "actif", debut: n - 6 * 864e5, fin: n + 20 * 36e5 }, lumen: { niveau: "regard", duree: "resident", statut: "actif", debut: n - 40 * 864e5, fin: null }, marchal: { niveau: "coulisses", duree: "30j", statut: "demande", d: n - 3 * 36e5 } },
  file: [{ nom: "Hana Sato", id: "sakura", niveau: "coulisses", duree: "7j", msg: "Je prépare un manga dans le même monde que le tien." }, { nom: "Collectif Brume", id: "brume", niveau: "notes", duree: "24h", msg: "On aimerait composer pour ta série." }],
  invits: [{ nom: "Camila Ramos", niveau: "ensemble", duree: "30j", statut: "envoyee", d: n - 864e5 }], venus: [{ nom: "Théo Marchal", id: "marchal", niveau: "coulisses", duree: "30j", debut: n - 4 * 864e5, fin: n + 26 * 864e5, vu: [{ d: n - 4 * 864e5, t: "est entré dans ta Station" }, { d: n - 3 * 864e5, t: "a lu Born X Burn, chapitre 3" }, { d: n - 2 * 864e5, t: "a ouvert tes coulisses : storyboard de S.A.M" }, { d: n - 2 * 864e5, t: "t'a laissé une note" }] }], bloques: [], mask: ["inbox"], route: [{ id: "okonkwo", d: n - 5 * 864e5, t: "ses œuvres, une note" }, { id: "lumen", d: n - 40 * 864e5, t: "ses œuvres" }],
  recues: [{ de: "Théo Marchal", d: n - 2 * 864e5, t: "Ta planche d'ouverture de Born X Burn m'a mis une claque." }], envoyees: [], table: {} }; save(); }
function save() { try { localStorage.setItem(K, JSON.stringify(P)); } catch (_) { /* rien */ } }
if (!P || !P.visas) semer();
const now = () => Date.now() + P.dec, reste = (v) => (v && v.fin ? v.fin - now() : Infinity);
const mot = (m) => (m === Infinity ? "sans limite" : m <= 0 ? "expiré" : m < 1728e5 ? Math.max(1, Math.round(m / 36e5)) + " h" : Math.round(m / 864e5) + " jours");
const actif = (s) => { const v = P.visas[s.id]; return v && v.statut === "actif" && reste(v) > 0; };
const quand = (d) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
const avs = (s, nom = s.art) => `<span class="av" style="--a:${TH[s.th][1]};--b:${TH[s.th][2]}">${esc(nom[0])}</span>`;
const etatTag = (s) => { const v = P.visas[s.id]; if (actif(s)) return reste(v) < 1728e5 ? `<span class="tag">Visa · ${mot(reste(v))}</span>` : `<span class="tag" style="--c:#3ddc84">Visa ${NOMV[v.niveau]}</span>`; if (v && v.statut === "demande") return `<span class="tag" style="--c:#e2a45c">En attente</span>`; if (v && v.statut === "refuse") return `<span class="tag" style="--c:#9b8f88">Refusé</span>`; return ""; };
const nPass = () => "NX-" + (hash("toi") % 9000 + 1000) + "-" + (hash("passeport") % 900 + 100);

/* ---- Rei parle (le texte s'écrit) ---- */
let tape = 0;
function boutonSon() { let b = $("#sonBtn"); if (!b) { b = el("button", { id: "sonBtn", className: "btn ghost sm" }); $(".top").append(b); b.onclick = () => { muet = !muet; try { localStorage.setItem("nx-voyage-muet", muet ? "1" : "0"); } catch (_) { /* rien */ } boutonSon(); if (!muet) son("select", { gain: 0.4 }); }; }
  b.innerHTML = ic(muet ? "muet" : "son") + (muet ? "Sons coupés" : "Sons"); b.setAttribute("aria-pressed", String(!muet)); }
function dire(t, e = "sourire") { $("#reiImg").src = REI[e] || REI.sourire; clearInterval(tape); const p = $("#reiTxt"), brut = t.replace(/\*([^*]+)\*/g, "$1"), fin = esc(t).replace(/\*([^*]+)\*/g, "<em>$1</em>"); let i = 0;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { p.innerHTML = fin; return; }
  tape = setInterval(() => { i += 2; p.textContent = brut.slice(0, i); if (i >= brut.length) { clearInterval(tape); p.innerHTML = fin; } }, 14); }

/* ---- le passeport, objet Codex ---- */
const EMB = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40"/><ellipse cx="50" cy="50" rx="16" ry="40"/><path d="M10 50h80M16 30h68M16 70h68"/></svg>';
// la photo et l'image du passeport : un fichier importé (réduit et gardé dans ce navigateur) ou une image de la Station (« p:2 »)
const srcImg = (v) => (!v ? "" : v.startsWith("p:") ? img(+v.slice(2)) : v);
const couv = () => (P.couv ? `<i class="couv" style="background-image:url(${srcImg(P.couv)})"></i>` : "");
const photo = () => (P.photo ? `<span class="ph" style="background-image:url(${srcImg(P.photo)})" role="img" aria-label="Ta photo"></span>` : `<span class="ph">T</span>`);
function reduire(file, max, fin) {
  const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); fin(c.toDataURL("image/jpeg", 0.82)); }; im.onerror = () => toast("Cette image ne s'ouvre pas"); im.src = r.result; }; r.readAsDataURL(file);
}
const passObj = () => `<span class="pp cxt-${P.cx}${P.couv ? " avec-couv" : ""}"><span class="plat">${couv()}<i class="k a"></i><i class="k b"></i><i class="k c"></i><i class="k d"></i><i class="vent"></i><span class="em">${EMB}</span><span class="plaque"><b>PASSEPORT</b><small>NEXUS · ${nPass()}</small></span><i class="fente"></i><i class="rf"></i></span><i class="lame"></i></span>`;
const miniPP = () => `<span class="pp mini cxt-${P.cx}${P.couv ? " avec-couv" : ""}"><span class="plat">${couv()}<i class="k a"></i><i class="k b"></i><i class="k c"></i><i class="k d"></i><span class="em">${EMB}</span></span></span>`;
// la signalétique : toujours les mêmes quatre panneaux, celui où l'on est s'allume
function mini() { const ou = { accueil: "accueil", voyager: "voyager", fiche: "voyager", visite: "voyager", inviter: "inviter", passeport: "passeport" }[vue];
  $("#panneaux").innerHTML = [["accueil", "Terminal", ic("maison")], ["voyager", "Départs", ic("avion")], ["inviter", "Arrivées", ic("arrivee")], ["passeport", "Passeport", miniPP()]].map(([k, t, i]) => `<button class="pn${ou === k ? " on" : ""}" data-go="${k}" aria-current="${ou === k ? "page" : "false"}">${i}<span>${t}</span>${k === "inviter" && P.file.length ? `<b class="pastille">${P.file.length}</b>` : ""}</button>`).join(""); }


/* ---- les sceaux holographiques : une forme et une teinte par Station ---- */
function tampon(s, d, niv, t = 96, neuf = false) {
  const h = hash(s.id), f = h % 4, c = TH[s.th][2], id = "a" + h.toString(36) + t + Math.round(d / 1e5);
  const pt = (a, R) => (50 + R * Math.cos(a)).toFixed(1) + "," + (50 + R * Math.sin(a)).toFixed(1), poly = (n, R, o = 0) => Array.from({ length: n }, (_, i) => pt((i / n) * Math.PI * 2 + o, R)).join(" ");
  const forme = (R) => f === 0 ? `<circle cx="50" cy="50" r="${R}"/>` : f === 1 ? `<polygon points="${poly(8, R + 1, Math.PI / 8)}"/>` : f === 2 ? `<polygon points="${poly(6, R + 1)}"/>` : `<polygon points="${Array.from({ length: 40 }, (_, i) => pt((i / 40) * Math.PI * 2, i % 2 ? R - 4 : R + 1)).join(" ")}"/>`;
  const N = NOMV[niv].toUpperCase(), D = quand(d).toUpperCase();
  return `<svg class="sceau${neuf ? " apparait" : ""}" viewBox="0 0 100 100" width="${t}" height="${t}" style="--sc:${c}" role="img" aria-label="Sceau de ${esc(s.nom)}">
    <defs><path id="${id}" d="M50,50 m-34,0 a34,34 0 1,1 68,0 a34,34 0 1,1 -68,0"/><clipPath id="c${id}">${forme(46)}</clipPath></defs>
    <g clip-path="url(#c${id})"><rect width="100" height="100" fill="url(#holo)"/><rect width="100" height="100" fill="url(#holoL)"/><rect class="reflet" x="-60" width="40" height="100" fill="url(#holoR)"/></g>
    <g fill="none" stroke="${c}" stroke-width="1.6" opacity=".9">${forme(45)}<circle cx="50" cy="50" r="27" stroke-width=".8"/></g>
    <g fill="#14161c" opacity=".82"><text font-size="6.6" letter-spacing="1.3" font-family="JetBrains Mono,monospace" font-weight="700"><textPath href="#${id}" startOffset="3%">${esc(s.nom.toUpperCase().slice(0, 22))} · NEXUS ·</textPath></text>
    <text x="50" y="44" text-anchor="middle" font-size="5" letter-spacing="1.2" font-family="JetBrains Mono,monospace">${esc(N)}</text><text x="50" y="60" text-anchor="middle" font-size="19" font-weight="700" font-family="Chakra Petch,sans-serif">${esc(s.art[0])}</text><text x="50" y="69" text-anchor="middle" font-size="5" letter-spacing="1" font-family="JetBrains Mono,monospace">${esc(D)}</text></g></svg>`;
}

/* ---- le tableau des départs : chaque lettre bascule jusqu'à la bonne ---- */
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const sansAccent = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 ]/g, " ").toUpperCase();
const flaps = (txt, n, cls = "", st = "", k = "") => `<span class="flaps ${cls}" style="${st}" data-k="${k}" data-t="${esc(sansAccent(txt).padEnd(n).slice(0, n))}">${'<i class="fl"> </i>'.repeat(n)}</span>`;
function animerFlaps(root) {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mem = P.vuTab || (P.vuTab = {}); let row = 0;
  $$(".flaps", root).forEach((f) => { const T = f.dataset.t, k = f.dataset.k, pareil = k && mem[k] === T; if (k) mem[k] = T; if (!pareil) { row++; if (row <= 6 && !calme) for (let j = 0; j < 4; j++) son("hover", { at: row * 0.11 + j * 0.07, rate: 2 + (j % 2) * 0.3, gain: 0.07, lp: 2600 }); }
    $$(".fl", f).forEach((c, i) => { const cible = T[i] || " ";
    if (calme || pareil || cible === " ") { c.textContent = cible; return; }
    let k = 0; const n = 3 + ((i * 7 + row * 3) % 6); const pas = () => { c.classList.remove("go"); void c.offsetWidth; c.classList.add("go"); c.textContent = k < n ? ABC[hash(i + ":" + k + ":" + row) % 36] : cible; if (k++ < n) setTimeout(pas, 65); }; setTimeout(pas, row * 110 + i * 16); }); });
  save();
}
function etatDe(s) { const v = P.visas[s.id]; return actif(s) ? (reste(v) < 1728e5 ? ["EXPIRE", "#ffcf4a"] : ["VISA OK", "#7fe3a0"]) : v && v.statut === "demande" ? ["ATTENTE", "#ffcf4a"] : v && v.statut === "refuse" ? ["REFUSE", "#ff7a6b"] : ["OUVERT", "#9aa1ab"]; }
const NL = () => (matchMedia("(min-width: 900px)").matches ? 20 : 15);
function tableau(L) {
  return `<div class="depart"><div class="t">DÉPARTS <span>${new Date(now()).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</span></div>${L.length ? L.map((s) => { const [t, c] = etatDe(s); return `<button class="dl" data-s="${s.id}" aria-label="${esc(s.nom)}, ${esc(s.art)} : ${t}"><i class="vig" style="background-image:url(${img(s.ban)})"></i><span class="nm"><span class="porteN">${s.porte}${P.suivis.includes(s.id) ? " ★" : ""}</span>${flaps(s.nom, NL(), "", "", "n-" + s.id)}<small>${esc(s.art)} · ${esc(s.genre)}</small></span>${flaps(t, 7, "stat", `--ec:${c}`, "e-" + s.id)}</button>`; }).join("") : '<p class="vide">Aucun départ ne répond à cette recherche.</p>'}</div>`;
}

/* ---- la navigation ---- */
let vue = "accueil";
function aller(v, arg) { vue = v; const T = { accueil: "Le <em>terminal</em>", voyager: "Les <em>départs</em>", fiche: "Le <em>guichet</em>", visite: "En <em>visite</em>", inviter: "Les <em>arrivées</em>", passeport: "Mon <em>passeport</em>" };
  $("#titre").innerHTML = T[v]; $("#vue").className = ""; void $("#vue").offsetWidth; $("#vue").className = "vue"; $("#vue").onclick = null;
  ({ accueil, voyager, fiche, visite, inviter, passeport })[v](arg); mini(); scrollTo({ top: 0, behavior: "smooth" }); }
const retour = (t = "← Le terminal", v = "accueil") => `<button class="btn ghost sm retour" data-go="${v}">${t}</button>`;
document.addEventListener("click", (e) => { const g = e.target.closest("[data-go]"); if (g) return aller(g.dataset.go); const b = e.target.closest("[data-s]"); if (b) aller("fiche", b.dataset.s); });

/* ---- la carte d'embarquement ---- */
function carteEmb(s, v, titre = "Carte d'embarquement", cls = "") {
  return `<div class="carte ${cls}" id="carte"><div class="g"><div class="w">${avs(s)}<div><small>${esc(titre)}</small><b>${esc(s.nom)}</b></div></div>
    <div><small>Passager</small><span>Toi</span></div><div><small>Porte</small><span>${s.porte}</span></div><div><small>Visa</small><span>${NOMV[v.niveau]}</span></div>
    <div><small>Validité</small><span>${v.duree === "resident" ? "Résident" : v.fin ? mot(reste(v)) : esc(du(v.duree)[1])}</span></div><div><small>Hôte</small><span>${esc(s.art)}</span></div><div><small>Passeport</small><span style="font:700 11px JetBrains Mono,monospace">${nPass()}</span></div></div>
    <div class="souche"><div><small>${cls.includes("mini") ? "Porte" : "Embarquement"}</small><span style="font:700 22px var(--fd)">${s.porte}</span></div><div class="code"></div></div></div>`;
}

/* ---- l'entrée : tu veux voyager ou inviter ? ---- */
function accueil() {
  const exp = ST.find((s) => actif(s) && reste(P.visas[s.id]) < 1728e5), att = P.file.length;
  dire(exp ? `Bienvenue au terminal ! Au fait, votre visa pour ${exp.nom} expire dans ${mot(reste(P.visas[exp.id]))}. Vous souhaitez voyager, ou recevoir quelqu'un ?` : att ? `Bienvenue au terminal ! ${att} artiste${att > 1 ? "s" : ""} attend${att > 1 ? "ent" : ""} à votre guichet. Vous souhaitez voyager, ou recevoir quelqu'un ?` : "Bienvenue au terminal ! Vous souhaitez voyager, ou recevoir quelqu'un ?", "sourire");
  $("#vue").innerHTML = `<div class="portes">
    <button class="porte" data-go="voyager"><span class="obj">${passObj()}</span><span><b>Je veux voyager</b><small>Visiter la Station d'un autre artiste : demander un visa, se faire valider, embarquer.</small></span></button>
    <button class="porte" data-go="inviter"><span class="obj"><span style="width:min(100%,340px)">${carteEmb({ nom: "Ta Station", art: "Toi", porte: "A01", th: "neon", id: "toi" }, { niveau: "regard", duree: "30j" }, "Invitation", "mini")}</span></span><span><b>J'invite quelqu'un</b><small>Ouvrir ta Station à un artiste, valider les demandes, choisir ce que personne ne voit.${att ? ` <span class="tag">${att} en attente</span>` : ""}</small></span></button>
  </div>`;
}

/* ---- voyager ---- */
let q = "", filtre = "tout";
const filtrees = () => { const t = q.trim().toLowerCase(); return ST.filter((s) => (!t || [s.nom, s.art, s.genre, TH[s.th][0]].join(" ").toLowerCase().includes(t)) && (filtre === "tout" || (filtre === "suivis" ? P.suivis.includes(s.id) : filtre === "visas" ? actif(s) : s.genre === filtre))); };
// le goût du voyage : chaque Station a son affiche, comme une destination de vacances
const ACC = { sakura: "Des cerisiers de fer et des trains de nuit", okonkwo: "Un fleuve d'or et des masques qui parlent", marchal: "Paris sous les néons, des veilleurs sur les toits", brume: "Une musique qui sent le sel et le vent", sauvage: "Un bestiaire du Nord, des glaces et des estampes", tsubame: "Un ronin en 2099, une hirondelle d'acier", lumen: "Lisbonne à cinq heures du matin" };
const ETIQ = { "VISA OK": "Visa en cours", EXPIRE: "Visa bientôt fini", ATTENTE: "Demande envoyée", REFUSE: "Guichet ouvert", OUVERT: "Guichet ouvert" };
const duJour = () => ST[Math.floor(Date.now() / 864e5) % ST.length]; // la destination du jour change chaque jour
function affiche(s, grande = false) {
  const [t, c] = etatDe(s);
  return `<button class="affiche${grande ? " grande" : ""}" data-s="${s.id}" style="--a:${TH[s.th][1]};--b:${TH[s.th][2]}" aria-label="${esc(s.nom)}, ${esc(s.art)}">
    <span class="aff-img" style="background-image:url(${img(s.ban)})"></span>${grande ? '<span class="aff-une">Destination du jour</span>' : ""}
    <span class="aff-txt"><small class="aff-k">Porte ${s.porte} · ${esc(s.genre)} · ${TH[s.th][0]}</small><b>${esc(s.nom)}</b><em>${esc(ACC[s.id] || "")}</em>
      <span class="aff-oe">${s.oe.slice(0, 3).map(([tt, , i]) => `<i style="background-image:url(${img(i)})" title="${esc(tt)}"></i>`).join("")}</span>
      <span class="aff-pied"><span>${esc(s.art)}</span><span class="tag" style="--c:${c}">${ETIQ[t]}</span></span></span></button>`;
}
function voyager() {
  dire("Où partez-vous aujourd'hui ? La destination du jour, vos Stations, et toutes les autres. Ou laissez-moi choisir pour vous.", "sourire");
  const une = duJour(), amis = ST.filter((s) => s !== une && (P.suivis.includes(s.id) || actif(s))), ailleurs = ST.filter((s) => s !== une && !amis.includes(s));
  const F = [["tout", "Toutes"], ["suivis", "Suivies"], ["visas", "Mes visas"], ...[...new Set(ST.map((s) => s.genre))].map((g) => [g, g])];
  $("#vue").innerHTML = `<section class="alaune">${affiche(une, true)}</section>
    ${amis.length ? `<h3 class="vh">Stations suivies</h3><div class="rail">${amis.map((s) => affiche(s)).join("")}</div>` : ""}
    <h3 class="vh">Envie d'ailleurs ?</h3><div class="rail">${ailleurs.map((s) => affiche(s)).join("")}</div>
    <button class="surprise" data-a="surprise">${ic("etoile")}Je me laisse surprendre</button>
    <h3 class="vh">Tous les départs</h3>
    <div class="cherche"><input class="in" id="q" value="${esc(q)}" placeholder="Chercher une Station, un artiste" aria-label="Chercher une Station"><select class="in filtre-sel" id="fsel" aria-label="Filtrer les départs">${F.map(([k, t]) => `<option value="${esc(k)}"${filtre === k ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></div>
    <div id="tab">${tableau(filtrees())}</div>`;
  animerFlaps($("#vue"));
  $("#q").oninput = (e) => { q = e.target.value; $("#tab").innerHTML = tableau(filtrees()); animerFlaps($("#tab")); };
  $("#fsel").onchange = (e) => { filtre = e.target.value; $("#tab").innerHTML = tableau(filtrees()); animerFlaps($("#tab")); };
  $("#vue").onclick = (e) => { if (e.target.closest("[data-a=surprise]")) surprise(); };
}
// je me laisse surprendre : le panneau fait défiler les destinations et s'arrête sur une
function surprise() {
  const L = ST.filter((s) => !actif(s)), s = (L.length ? L : ST)[Math.floor(Math.random() * (L.length || ST.length))];
  const f = el("div", { className: "voile", role: "dialog", "aria-label": "Destination surprise" });
  f.innerHTML = `<div class="depart roulette"><div class="t">DESTINATION SURPRISE <span>PORTE ${s.porte}</span></div><div class="dl">${flaps(s.nom, NL(), "", "", "surprise-" + Date.now())}</div><p class="muted" style="margin-top:10px">Inès cherche un siège libre…</p></div>`;
  document.body.append(f); animerFlaps(f); son("open", { rate: 0.7, gain: 0.3 });
  setTimeout(() => { son("grant", { gain: 0.5 }); $("p", f).textContent = `Cap sur ${s.nom} : ${ACC[s.id] || ""}`; }, 1500);
  setTimeout(() => { f.remove(); aller("fiche", s.id); }, 2900);
}

/* ---- le visa : une page de Codex ; les accès sont quatre portes qui s'ouvrent dans l'ordre ---- */
// chaque niveau ouvre une porte de plus : c'est tout ce qu'il y a à comprendre
const NOMV = { regard: "Visiteur", notes: "Correspondant", coulisses: "Confident", ensemble: "Collaborateur" };
const PORTES = { hote: ["Ton Atelier", "T'écrire", "Tes coulisses", "Créer avec toi"], voy: ["Son Atelier", "Lui écrire", "Ses coulisses", "Créer ensemble"] };
const PIC = ["oeil", "plume", "rideau", "mains"];
const COURT = { "24h": "24 h", "7j": "7 jours", "30j": "30 jours", resident: "Résident" };
const finDe = (d, depuis = now()) => { const ms = du(d)[2]; return ms ? new Date(depuis + ms).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) : "sans limite"; };
const phDuree = (d) => (d === "resident" ? "Sans limite, jusqu'à ce que le visa soit retiré." : "Jusqu'au " + finDe(d) + ".");
// change le visa affiché sans rien recharger : les portes s'ouvrent ou se ferment, le texte suit
function majVisa(w, o) {
  if (!w) return; const r = rg(o.niveau);
  $$(".pa", w).forEach((p, i) => { const ouv = i <= r, avant = p.classList.contains("ouverte"); p.classList.toggle("ouverte", ouv); p.setAttribute("aria-checked", String(i === r)); if (ouv !== avant) { $(".arche", p).innerHTML = ic(ouv ? PIC[i] : "cadenas"); p.classList.remove("bouge"); void p.offsetWidth; p.classList.add("bouge"); } });
  $(".vnom", w).textContent = NOMV[o.niveau];
  const ph = $$(".vph", w); ph[0].textContent = phrase(o.qui, o.niveau, o.cote); if (ph[1]) ph[1].textContent = phDuree(o.duree);
  $$(".vd button", w).forEach((b) => b.classList.toggle("on", b.dataset.d === o.duree));
  $$(".vdl dd", w).forEach((dd, i) => { if (o.champs[i]) dd.textContent = o.champs[i][1]; });
  son("hover", { rate: 1 + r * 0.15, gain: 0.18 });
}
const phrase = (qui, niv, cote) => { const r = rg(niv), L = cote === "hote" ? ["voir ton Atelier (mondes et fiches)", "te laisser des notes", "voir tes brouillons et travaux en cours", "créer avec toi sur la table commune"] : ["voir son Atelier (mondes et fiches)", "lui laisser des notes", "voir ses brouillons et travaux en cours", "créer avec elle ou lui sur la table commune"]; const t = L.slice(0, r + 1); return `${qui} ${qui === "Tu" ? "pourras" : "pourra"} ${t.length > 1 ? t.slice(0, -1).join(", ") + " et " + t.at(-1) : t[0]}.`; };
// le visa, modifiable ou non : { cote: "hote"|"voy", titre, champs:[[k,v]], niveau, duree, edit, demande:{niveau,duree}, qui }
function visaCodex(o) {
  const r = rg(o.niveau);
  const portes = `<div class="portes4" role="${o.edit ? "radiogroup" : "list"}" aria-label="Accès">${PORTES[o.cote].map((t, i) => `<${o.edit ? "button" : "span"} class="pa${i <= r ? " ouverte" : ""}" ${o.edit ? `data-n="${NIV[i][0]}" role="radio" aria-checked="${i === r}"` : ""}><i class="arche">${ic(i <= r ? PIC[i] : "cadenas")}</i><b>${t}</b>${o.demande && o.demande.niveau === NIV[i][0] ? '<em class="dm">demandé</em>' : ""}</${o.edit ? "button" : "span"}>`).join("")}</div>`;
  const durees = o.edit ? `<div class="vd">${DUR.map((d) => `<button class="${o.duree === d[0] ? "on" : ""}${o.demande && o.demande.duree === d[0] ? " dm" : ""}" data-d="${d[0]}" ${o.demande && o.demande.duree === d[0] ? 'title="Demandé"' : ""}>${COURT[d[0]]}</button>`).join("")}</div>` : `<p class="vval">${COURT[o.duree]}</p>`;
  return `<div class="cxt-${P.cx}"><div class="lm visa"><div class="coeur">
    <div class="vt"><h3>${esc(o.titre)}</h3><span class="vnom">${NOMV[o.niveau]}</span></div>
    <dl class="vdl">${o.champs.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
    <p class="vlab">Accès${o.edit ? " · touche une porte" : ""}</p>${portes}<p class="vph">${esc(phrase(o.qui, o.niveau, o.cote))}</p>
    <p class="vlab">Durée</p>${durees}<p class="vph">${phDuree(o.duree)}</p>
    ${o.bas || ""}</div></div></div>`;
}

/* ---- la fiche : le guichet de la destination ---- */
const cv = { niveau: "regard", duree: "7j", mot: "" };
const pub = (s) => `<div class="publique"><div><b>Sa Station publique</b><span class="muted">Ouverte à tous les créateurs, sans visa : ses œuvres, son journal de bord.</span></div><button class="btn" data-a="visiter">${ic("avion")}Embarquer porte ${s.porte}</button></div>
  <h3 class="vh">Aller plus loin : un visa</h3><p class="muted small" style="margin:-4px 0 12px">Pour son Atelier, lui écrire, ses coulisses ou créer ensemble. C'est ${esc(s.art)} qui valide.</p>`;
function fiche(id) {
  const s = sOf(id), v = P.visas[id], suivi = P.suivis.includes(id); let corps = "";
  if (actif(s)) { const m = reste(v);
    corps = `${carteEmb(s, v, "Carte d'embarquement", "sort")}${m < 1728e5 ? `<div class="etat alerte"><span>Ton visa expire dans ${mot(m)}.</span><button class="btn sm" data-a="prolonger">Demander une prolongation</button></div>` : ""}
      <div class="row"><button class="btn" data-a="entrer">${ic("avion")}Embarquer porte ${s.porte}</button>${rg(v.niveau) < 3 ? `<button class="btn ghost" data-a="plus">Demander plus d'accès</button>` : ""}</div>${(P.visitees || []).includes(id) ? `<p class="rejouer"><button class="lien-btn" data-a="rejouer">Revoir l'embarquement en entier</button></p>` : ""}`;
    dire(m < 1728e5 ? `Votre visa expire bientôt. Je peux demander à ${s.art} de le prolonger.` : `Votre carte d'embarquement pour ${s.nom}. Porte ${s.porte}, bon voyage.`, "heureuse"); }
  else if (v && v.statut === "demande") {
    corps = `${pub(s)}${visaCodex({ cote: "voy", titre: "Demande de visa · " + s.nom, champs: [["Titulaire", "Toi"], ["Hôte", s.art], ["Envoyée", v.d ? "il y a " + mot(now() - v.d) : "à l'instant"]], niveau: v.niveau, duree: v.duree, qui: "Tu", bas: '<div class="casetamp"><span>En attente de validation</span></div>' })}
      <div class="row"><button class="btn ghost sm" data-a="annuler">Annuler la demande</button></div>
      <div class="row"><span class="essai">Essai :</span><button class="btn sm" data-a="ok">L'artiste valide</button><button class="btn ghost sm" data-a="non">L'artiste refuse</button></div>`;
    dire(`Votre demande attend le sceau de ${s.art}. Je vous préviens dès qu'il arrive.`, "neutre"); }
  else {
    corps = `${pub(s)}${v && v.statut === "refuse" ? `<p class="note">${esc(s.art)} avait refusé ta dernière demande. Tu peux réessayer.</p>` : ""}
      <div id="vx">${visaCodex({ cote: "voy", titre: "Demande de visa · " + s.nom, champs: [["Titulaire", "Toi"], ["Hôte", s.art]], niveau: cv.niveau, duree: cv.duree, edit: true, qui: "Tu",
        bas: `<details class="mot"><summary>Ajouter un mot pour ${esc(s.art)}</summary><textarea class="in" id="mot" maxlength="300" placeholder="Pourquoi tu aimerais venir">${esc(cv.mot)}</textarea></details>` })}</div>
      <div class="row" style="justify-content:flex-end"><button class="btn" data-a="demander">Envoyer la demande</button></div>`;
    dire(`*Elle ouvre la brochure.* La Station publique de ${s.art.split(" ")[0]} vous est ouverte, sans visa : embarquez quand vous voulez. Pour aller plus loin, son Atelier ou ses coulisses, il faut un visa, qu'elle valide elle-même.`, "sourire"); }
  $("#vue").innerHTML = `${retour("← Les départs", "voyager")}
    <article class="panel fiche"><div class="ban" style="background-image:url(${img(s.ban)})"></div><div class="tete">${avs(s)}<div style="flex:1;min-width:0"><h2>${esc(s.nom)}</h2><small class="muted">${esc(s.art)} · ${esc(s.genre)} · thème ${TH[s.th][0]}</small></div><button class="chip${suivi ? " on" : ""}" data-a="suivre" style="display:inline-flex;gap:6px;align-items:center">${ic("etoile")} ${suivi ? "Suivie" : "Suivre"}</button></div><div class="pad"><p class="broch">${esc(ACC[s.id] || "")}</p><div class="oeuvres-b">${s.oe.map(([tt, g, i]) => `<span class="ob"><i style="background-image:url(${img(i)})"></i><b>${esc(tt)}</b><small>${esc(g)}</small></span>`).join("")}</div>${corps}</div></article>`;
  const m = $("#mot"); if (m) m.oninput = (e) => { cv.mot = e.target.value; };
  $("#vue").onclick = (e) => { const b = e.target.closest("button"); if (!b) return;
    const oV = () => ({ cote: "voy", champs: [["Titulaire", "Toi"], ["Hôte", s.art]], niveau: cv.niveau, duree: cv.duree, qui: "Tu" });
    if (b.dataset.n) { cv.niveau = b.dataset.n; return majVisa($("#vx"), oV()); } if (b.dataset.d) { cv.duree = b.dataset.d; return majVisa($("#vx"), oV()); }
    const a = b.dataset.a;
    if (a === "suivre") { const i = P.suivis.indexOf(id); i < 0 ? P.suivis.push(id) : P.suivis.splice(i, 1); save(); toast(i < 0 ? `Tu suis ${s.nom} : ses nouveautés iront dans ta bibliothèque` : "Tu ne suis plus cette Station"); fiche(id); }
    if (a === "demander") { P.visas[id] = { niveau: cv.niveau, duree: cv.duree, statut: "demande", d: now() }; cv.mot = ""; save(); toast(`Demande envoyée à ${s.art}`); fiche(id); }
    if (a === "annuler") { delete P.visas[id]; save(); fiche(id); }
    if (a === "ok") validerVisa(s);
    if (a === "non") { P.visas[id] = { ...P.visas[id], statut: "refuse" }; save(); fiche(id); }
    if (a === "prolonger") { P.visas[id] = { ...P.visas[id], statut: "demande", d: now() }; save(); toast("Demande de prolongation envoyée"); fiche(id); }
    if (a === "plus") { cv.niveau = NIV[rg(P.visas[id].niveau) + 1][0]; cv.duree = P.visas[id].duree; delete P.visas[id]; save(); fiche(id); }
    if (a === "rejouer") { P.visitees = (P.visitees || []).filter((x) => x !== id); save(); }
    if (a === "visiter") return embarquer(s);
    if (a === "entrer" || a === "rejouer") { son("close", { rate: 1.4, gain: 0.3 }); $("#carte").classList.add("dechire"); setTimeout(() => embarquer(s), 550); }
  };
}
// le sceau : le passeport s'ouvre sur la page des sceaux et le nouveau tombe dessus
function validerVisa(s) {
  const id = s.id, w = { ...P.visas[id], statut: "actif", debut: now() }; delete w.d; w.fin = du(w.duree)[2] ? now() + du(w.duree)[2] : null; P.visas[id] = w;
  P.tps.push({ id, d: now(), niv: w.niveau, neuf: 1 }); save(); passPage = Math.floor((P.tps.length - 1) / 6); aller("passeport", { neuf: 1, puis: id });
}

/* ---- l'embarquement, puis la visite ---- */
function embarquer(s) {
  const v = P.visas[s.id], calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const t = el("div", { className: "trip", style: `background-image:url(${img(s.ban)})` }); document.body.append(t);
  let tm = 0, etape = 0;
  const suite = () => { clearTimeout(tm); etape++;
    if (etape === 1) { t.innerHTML = `<div class="controle"><p class="k">Contrôle des passeports · porte ${s.porte}</p><div class="scanpp">${passObj()}<i class="faisceau"></i></div><p class="ctl-ok">${actif(s) ? `<span class="mini-sc">${tampon(s, now(), v.niveau, 46, true)}</span>Visa ${NOMV[v.niveau]} valide · ${v.fin ? "jusqu'au " + new Date(v.fin).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) : "résident"}` : `<span class="ok-rond">${ic("ok")}</span>Passeport valide · visite publique`}</p></div>`; son("open", { rate: 0.6, lp: 1500, gain: 0.35 }); sonScan(1.1, 1.25); tm = setTimeout(suite, calme ? 900 : 2000); }
    else if (etape === 2) { t.innerHTML = `<div class="card glass"><img src="${MINA}" alt="Mina"><div><b class="k">Mina · au micro</b><p style="margin-top:4px">Porte ${s.porte}, embarquement terminé. Cap sur ${esc(s.nom)}.</p></div><span class="barre"><i></i></span></div>`; son("select", { gain: 0.5 }); son("select", { at: 0.32, rate: 0.75, gain: 0.5 }); tm = setTimeout(suite, calme ? 900 : 1900); }
    else if (etape === 3) { t.remove(); arriveeFx(s, () => { P.route.unshift({ id: s.id, d: now(), t: actif(s) ? "avec visa" : "sa Station publique" }); save(); aller("visite", { id: s.id, o: "oeuvres", arrive: 1 }); }); }
  };
  // déjà venu : on saute le contrôle et l'annonce, seule l'arrivée se joue
  const deja = (P.visitees || []).includes(s.id); P.visitees = [...new Set([...(P.visitees || []), s.id])]; save();
  if (deja) { etape = 2; }
  t.onclick = suite; suite();
}
// l'arrivée : l'animation que l'artiste a choisie pour sa Station (futuriste, pinceau, cozy, fantasy, dark fantasy)
const ARR = { futuriste: "Futuriste", pinceau: "Peinture", cozy: "Cozy", fantasy: "Fantasy", dark: "Dark fantasy" };
function arriveeFx(s, fin) {
  const st = s.arr || "futuriste", bg = `background-image:url(${img(s.ban)})`;
  const couches = st === "pinceau" ? Array.from({ length: 6 }, (_, i) => `<i class="trait" style="${bg};--i:${i}"></i>`).join("") : st === "futuriste" ? Array.from({ length: 9 }, (_, i) => `<i class="tranche" style="${bg};--i:${i}"></i>`).join("") + '<i class="grille"></i>' : `<i class="fond" style="${bg}"></i>`;
  const poussiere = st === "cozy" || st === "fantasy" ? Array.from({ length: 22 }, (_, i) => `<b style="--x:${(i * 37) % 100}%;--d:${(i % 7) * 0.12}s;--y:${60 + ((i * 13) % 40)}%"></b>`).join("") : "";
  const f = el("div", { className: `arr-fx arr-${st}`, "data-th": s.th, html: `${couches}${poussiere}<div class="arr-t"><small>Arrivée · ${ARR[st]}</small><h2 style="font-family:var(--fd)">${esc(s.nom)}</h2><p>${esc(s.art)}</p></div>` });
  document.body.append(f); { const [r, lp] = ARRSON[st]; son("open", { rate: r, lp, gain: 0.55 }); son("grant", { at: 1.45, rate: r + 0.2, gain: 0.5 }); }
  let fait = false; const ok = () => { if (fait) return; fait = true; f.classList.add("sort"); setTimeout(() => f.remove(), 400); fin(); };
  f.onclick = ok; setTimeout(ok, matchMedia("(prefers-reduced-motion: reduce)").matches ? 600 : 2300);
}
// le résumé du visa du voyageur : ce qu'il peut faire chez son hôte, jusqu'à quand, qui l'a délivré
function resumeVisa(s, v) {
  const r = rg(v.niveau), fin = v.fin ? new Date(v.fin).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) : "";
  return `<div class="cxt-${P.cx} resume-w"><div class="lm visa resume"><div class="coeur">
    <div class="vt"><h3>Ton visa · ${esc(s.nom)}</h3><span class="vnom">${NOMV[v.niveau]}</span></div>
    <div class="portes4 petit" role="list">${PORTES.voy.map((t, i) => `<span class="pa${i <= r ? " ouverte" : ""}" role="listitem"><i class="arche">${ic(i <= r ? PIC[i] : "cadenas")}</i><b>${t}</b></span>`).join("")}</div>
    <p class="vph">${esc(phrase("Tu", v.niveau, "voy").replace("Tu pourras", "Tu peux"))}</p>
    <dl class="vdl" style="margin-top:12px"><dt>Valable</dt><dd>${v.fin ? `encore ${mot(reste(v))}, jusqu'au ${fin}` : "sans limite (résident)"}</dd><dt>Délivré par</dt><dd>${esc(s.art)}</dd><dt>Passeport</dt><dd style="font:700 12px JetBrains Mono,monospace">${nPass()}</dd></dl>
    <div class="row" style="margin-top:12px">${r < 3 ? `<button class="btn sm" data-a="plus1">Demander plus d'accès</button>` : ""}<button class="btn ghost sm" data-a="visa">Replier</button></div>
  </div></div></div>`;
}
let voirVisa = false;
const ONG = [["oeuvres", "Sa Station", "maison", -1], ["atelier", "Son Atelier", "monde", 0], ["ecrire", "Lui écrire", "plume", 1], ["coulisses", "Ses coulisses", "rideau", 2], ["ensemble", "Créer ensemble", "mains", 3]];
function visite({ id, o, arrive }) {
  if (arrive) voirVisa = true;
  const s = sOf(id), v = actif(sOf(id)) ? P.visas[id] : null, r = v ? rg(v.niveau) : -1, O = ONG.find((x) => x[0] === o), ouvert = r >= O[3];
  if (arrive && !v) voirVisa = false;
  let corps;
  if (!ouvert) corps = `<div class="verrou">${ic("cadenas")}<b>${v ? "Ton visa n'ouvre pas cette porte" : "Cette porte demande un visa"}</b><span class="muted">Il faut le visa ${NOMV[NIV[O[3]][0]]}, que ${esc(s.art)} valide.</span><button class="btn sm" data-a="plus">${v ? "Demander plus d'accès" : "Demander un visa"}</button></div>`;
  else if (o === "oeuvres") { const [u, ...rest] = s.oe, J = s.jr || [[3, `Nouvelle page de ${s.oe[0][0]}`, "Une planche en avant-première pour les visiteurs."], [9, "Retour de convention", "Merci à toutes celles et ceux qui sont passés au stand."]];
    corps = `<section class="une" style="background-image:linear-gradient(90deg,var(--bg) 30%,transparent),url(${img(u[2])})"><p class="k">À la une</p><h3>${esc(u[0])}</h3><p class="muted">${esc(u[1])}</p><button class="btn sm" data-a="lire">${ic("livre")}Ouvrir</button></section>
      <h3 class="vh">Ses œuvres</h3><div class="etagere">${s.oe.map(([t, g, i], k) => k === 0 ? `<button class="obj face" data-a="lire" style="background-image:url(${img(i)})" aria-label="${esc(t)}"></button>` : `<button class="obj tranche-l" data-a="lire" style="--c:${TH[s.th][2]}" aria-label="${esc(t)}"><span>${esc(t)}</span></button>`).join("")}<i class="planche"></i></div>
      <h3 class="vh">Journal de bord</h3><div class="jdb">${J.map(([j, t, x]) => `<article><small>il y a ${j} jours</small><b>${esc(t)}</b><p class="muted">${esc(x)}</p></article>`).join("")}</div>${s.cache ? `<p class="small muted" style="margin-top:14px;display:flex;gap:8px;align-items:center">${ic("cadenas")}${s.cache} endroit${s.cache > 1 ? "s" : ""} gardé${s.cache > 1 ? "s" : ""} fermé${s.cache > 1 ? "s" : ""} par l'artiste.</p>` : ""}`; }
  else if (o === "atelier") corps = `<div class="fiches">${s.oe.map(([t, g]) => `<button class="fiche-v" data-a="lire"><b>${esc(t)}</b><span class="muted">Monde · ${esc(g)} · ${3 + (hash(t) % 9)} fiches</span></button>`).join("")}</div>`;
  else if (o === "ecrire") corps = `<label class="f">Une note pour ${esc(s.art)}<textarea class="in" id="tn" maxlength="600" placeholder="Ce qui t'a touché, une idée, une question…"></textarea></label><div class="row" style="margin-top:10px"><button class="btn" data-a="note">Déposer la note</button></div>${P.envoyees.filter((n) => n.id === id).map((n) => `<div class="ligne" style="margin-top:10px"><span>${esc(n.t)}</span><small class="muted">${quand(n.d)}</small></div>`).join("")}`;
  else if (o === "coulisses") corps = s.co.map((c) => `<div class="ligne">${ic("rideau")}<span>${esc(c)}</span><span class="tag">En cours</span></div>`).join("");
  else { const T = [...s.table, ...(P.table[id] || []).map((t) => ["Toi", t, 1])]; corps = `<div class="postits">${T.map((t) => `<div class="postit${t[2] ? " moi" : ""}"><b>${esc(t[0])}</b>${esc(t[1])}</div>`).join("") || '<p class="muted">La table est vide.</p>'}</div><label class="f" style="margin-top:14px">Une idée à poser sur la table<textarea class="in" id="tt" maxlength="300" style="min-height:70px"></textarea></label><div class="row" style="margin-top:10px"><button class="btn" data-a="poser">Poser sur la table</button></div>`; }
  $("#vue").innerHTML = `<div class="row retour"><button class="btn ghost sm" data-go="voyager">← Revenir au terminal</button>${v ? `<button class="btn ghost sm visa-btn${voirVisa ? " on" : ""}" data-a="visa" aria-expanded="${voirVisa}">${ic("tampon")}Visa ${NOMV[v.niveau]} · ${mot(reste(v))}</button>` : `<span class="small muted">Visite publique, sans visa</span>`}</div>${voirVisa && v ? resumeVisa(s, v) : ""}
    <article class="visite" data-th="${s.th}"><div class="ban" style="background-image:url(${img(s.ban)})"></div><div class="tete">${avs(s)}<div><p class="k">${arrive ? "Bienvenue sur" : "Tu visites"}</p><h2>${esc(s.nom)}</h2><small class="muted">${esc(s.art)} · ${esc(s.genre)}</small></div></div>
    <nav class="onglets">${ONG.map((x) => `<button class="og${x[0] === o ? " on" : ""}${r >= x[3] ? "" : " ferme"}" data-o="${x[0]}">${ic(r >= x[3] ? x[2] : "cadenas")}<span>${x[1]}${r >= x[3] ? "" : `<small>Visa ${NOMV[NIV[x[3]][0]]}</small>`}</span></button>`).join("")}</nav><div class="corps">${corps}</div></article>`;
  dire(arrive ? (v ? `*Elle vous rend votre passeport.* Bienvenue chez ${s.art.split(" ")[0]}. Voici votre visa.` : `*Elle vous rend votre passeport.* Bienvenue chez ${s.art.split(" ")[0]}. Sa Station publique vous est ouverte. Les onglets au cadenas demandent un visa.`) : ouvert ? { oeuvres: `Ce que ${s.art} montre à tout le monde.`, atelier: `Ses mondes et ses fiches, en lecture.`, ecrire: `Votre note arrivera dans la boîte de ${s.art}.`, coulisses: "*Elle baisse la voix.* Ce qui n'est pas encore sorti. Discrétion, n'est-ce pas ?", ensemble: "Ce que vous préparez ensemble." }[o] : (v ? `*Elle vérifie votre visa.* Cette porte reste fermée. Je peux demander plus d'accès à ${s.art}.` : `Cette porte demande un visa. Je peux le demander à ${s.art} pour vous.`), arrive ? "heureuse" : ouvert ? "sourire" : "serieuse");
  $("#vue").onclick = (e) => { const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.o) return visite({ id, o: b.dataset.o });
    const a = b.dataset.a;
    if (a === "visa") { voirVisa = !voirVisa; const y = scrollY; visite({ id, o }); return scrollTo(0, y); }
    if (a === "plus1") { cv.niveau = NIV[r + 1][0]; cv.duree = v ? v.duree : "7j"; delete P.visas[id]; save(); return aller("fiche", id); }
    if (a === "lire") return toast("Dans la vraie Station : l'œuvre s'ouvre dans son lecteur");
    if (a === "plus") { cv.niveau = NIV[O[3]][0]; cv.duree = v ? v.duree : "7j"; if (v) delete P.visas[id]; save(); aller("fiche", id); }
    if (a === "note") { const t = $("#tn").value.trim(); if (!t) return; P.envoyees.unshift({ id, d: now(), t }); P.route.unshift({ id, d: now(), t: "une note" }); save(); toast(`Note déposée chez ${s.art}`); visite({ id, o }); }
    if (a === "poser") { const t = $("#tt").value.trim(); if (!t) return; (P.table[id] = P.table[id] || []).push(t); save(); visite({ id, o }); }
  };
}

/* ---- inviter : les arrivées ---- */
const ci = { qui: "", niveau: "regard", duree: "7j" }; let journalDe = -1;
const ZONES = [["born", "Born X Burn", "monde"], ["sam", "S.A.M", "monde"], ["inbox", "Mes brouillons", "boite"], ["manu", "Mes manuscrits", "livre"]];
const mini4 = (niv) => `<span class="mini4">${PIC.map((p, k) => `<i class="${k <= rg(niv) ? "on" : ""}">${ic(p)}</i>`).join("")}</span>`;
// les Arrivées : une seule page, de haut en bas : ce qui t'attend, qui est chez toi, le reste replié
function inviter() {
  const nf = P.file.length, nv = P.venus.length;
  dire(nf ? `${nf} artiste${nf > 1 ? "s" : ""} attend${nf > 1 ? "ent" : ""} votre réponse. « Valider » ouvre son visa : vous le relisez, vous ajustez, vous validez.` : nv ? `Personne n'attend. ${nv} artiste${nv > 1 ? "s sont" : " est"} chez vous en ce moment.` : "Personne n'attend et personne n'est chez vous. Vous pouvez inviter quelqu'un.", nf ? "surprise" : "sourire");
  const attente = P.file.map((x, i) => { const s = sOf(x.id); return `<article class="dem">${avs(s, x.nom)}<div class="dem-c"><p><b>${esc(x.nom)}</b> <span class="muted">· ${esc(s.nom)}</span></p><q>${esc(x.msg)}</q>
      <p class="dem-v">${mini4(x.niveau)}<span class="nw">Demande un visa ${NOMV[x.niveau]} · ${COURT[x.duree]}</span></p>
      <div class="row"><button class="btn" data-i="${i}" data-a="tamp">${ic("tampon")}Valider</button><button class="lien-btn" data-i="${i}" data-a="refus">Refuser</button></div></div></article>`; }).join("");
  const chez = P.venus.map((x, i) => { const s = sOf(x.id) || ST[2]; return `<article class="dem">${avs(s, x.nom)}<div class="dem-c"><p><b>${esc(x.nom)}</b> <span class="muted">· ${esc(s.nom)}</span></p>
      <p class="dem-v">${mini4(x.niveau)}<span class="nw">Visa ${NOMV[x.niveau]} · ${x.fin ? "encore " + mot(x.fin - now()) : "résident"}</span></p>
      ${journalDe === i ? `<ol class="journal">${(x.vu || []).map((j) => `<li><small>${quand(j.d)}</small> ${esc(j.t)}</li>`).join("") || "<li>Rien consulté pour l'instant.</li>"}</ol>` : ""}
      <div class="row"><button class="btn ghost sm" data-i="${i}" data-a="journal">${journalDe === i ? "Masquer" : "Ce qu'il a consulté"}</button><button class="btn ghost sm" data-i="${i}" data-a="retirer">Retirer le visa</button><button class="lien-btn" data-i="${i}" data-a="bloquer">Bloquer</button></div></div></article>`; }).join("");
  const nZ = P.mask.length;
  $("#vue").innerHTML = `<div class="actions-arr">
      <button class="grand" data-a="nouvelle">${ic("lettre")}<span><b>Inviter quelqu'un</b><small>Tu choisis ce qu'il peut voir et pour combien de temps.</small></span></button>
      <button class="grand ghost" data-a="fermes">${ic("cadenas")}<span><b>Fermé à tous</b><small>${nZ ? `${nZ} endroit${nZ > 1 ? "s" : ""} que personne ne voit` : "Choisir ce que personne ne voit"}</small></span></button></div>
    <section class="bloc-arr"><h2>${ic("tampon")}À valider${nf ? ` <span class="n">${nf}</span>` : ""}</h2><p class="muted sous-t">Ils demandent un visa pour venir chez toi.</p>${attente || '<p class="note">Personne n\'attend au guichet.</p>'}</section>
    <section class="bloc-arr"><h2>${ic("maison")}Chez toi${nv ? ` <span class="n">${nv}</span>` : ""}</h2><p class="muted sous-t">Ils ont un visa en cours. Tu peux le retirer à tout moment.</p>${chez || '<p class="note">Personne chez toi pour l\'instant.</p>'}</section>
    ${P.invits.length ? `<details class="repli"><summary>Invitations envoyées <span class="n">${P.invits.length}</span></summary>${P.invits.map((x, i) => `<div class="ligne">${ic("lettre")}<span><b>${esc(x.nom)}</b><br><small class="muted">${NOMV[x.niveau]} · ${COURT[x.duree]} · ${x.statut === "acceptee" ? "a accepté" : "envoyée le " + quand(x.d)}</small></span>${x.statut === "envoyee" ? `<button class="btn sm ghost" data-j="${i}" data-a="accepte">Essai : accepte</button>` : '<span class="tag" style="--c:#3ddc84">Acceptée</span>'}</div>`).join("")}</details>` : ""}
    <details class="repli"><summary>Notes reçues <span class="n">${P.recues.length}</span></summary>${P.recues.map((n) => `<div class="ligne">${ic("plume")}<span><b>${esc(n.de)}</b><br>${esc(n.t)}</span><small class="muted">${quand(n.d)}</small></div>`).join("") || '<p class="muted">Pas encore de note.</p>'}</details>
    ${P.bloques.length ? `<details class="repli"><summary>Bloqués <span class="n">${P.bloques.length}</span></summary>${P.bloques.map((n, i) => `<div class="ligne">${ic("non")}<span>${esc(n)}<br><small class="muted">Ses demandes ne t'arrivent plus.</small></span><button class="btn ghost sm" data-k="${i}" data-a="debloquer">Débloquer</button></div>`).join("")}</details>` : ""}`;
  $("#vue").onclick = (e) => { const b = e.target.closest("button"); if (!b) return;
    const a = b.dataset.a, i = +b.dataset.i;
    if (a === "nouvelle") return invitation();
    if (a === "fermes") return fermes();
    if (a === "tamp") return guichetTampon(i);
    if (a === "refus") { P.file.splice(i, 1); save(); toast("Demande refusée, gentiment"); mini(); inviter(); }
    if (a === "journal") { journalDe = journalDe === i ? -1 : i; return inviter(); }
    if (a === "retirer") { const v = P.venus.splice(i, 1)[0]; save(); toast(`Visa de ${v.nom} retiré : il ne peut plus entrer`); journalDe = -1; return inviter(); }
    if (a === "bloquer") { const v = P.venus.splice(i, 1)[0]; P.bloques.push(v.nom); save(); toast(`${v.nom} est bloqué`); journalDe = -1; return inviter(); }
    if (a === "debloquer") { P.bloques.splice(+b.dataset.k, 1); save(); return inviter(); }
    if (a === "accepte") { const z = P.invits[+b.dataset.j]; z.statut = "acceptee"; accueillir(z.nom, "marchal", z.niveau, z.duree); save(); toast(`${z.nom} a accepté ton invitation`); inviter(); }
  };
}
// inviter : une fenêtre, le visa se remplit sous tes yeux (rien ne se recharge)
function invitation() {
  const f = el("div", { className: "voile", role: "dialog", "aria-label": "Inviter quelqu'un" });
  const o = () => ({ cote: "hote", titre: "Invitation · Ta Station", champs: [["Pour", ci.qui.trim() || "…"]], niveau: ci.niveau, duree: ci.duree, edit: true, qui: ci.qui.trim() || "Ton invité" });
  f.innerHTML = `<div class="feuille"><div class="row" style="justify-content:space-between"><h2>Inviter quelqu'un</h2><button class="btn ghost sm" data-x="1">Fermer</button></div>
    <input class="in" id="qui" list="amis" value="${esc(ci.qui)}" placeholder="Son nom ou sa Station"><datalist id="amis">${AMIS.map((n) => `<option value="${esc(n)}">`).join("")}</datalist>
    <div id="vx">${visaCodex(o())}</div>
    <div class="row" style="justify-content:flex-end"><button class="btn ghost" data-a="lien">${ic("lien")}Copier un lien</button><button class="btn" data-a="inviter">${ic("lettre")}Envoyer l'invitation</button></div></div>`;
  document.body.append(f);
  dire("Son nom, les portes qu'il pourra ouvrir, puis la durée.", "sourire");
  $("#qui", f).oninput = (e) => { ci.qui = e.target.value; majVisa($("#vx", f), o()); };
  f.onclick = (e) => { if (e.target === f || e.target.closest("[data-x]")) { f.remove(); return inviter(); }
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.n) { ci.niveau = b.dataset.n; return majVisa($("#vx", f), o()); } if (b.dataset.d) { ci.duree = b.dataset.d; return majVisa($("#vx", f), o()); }
    if (b.dataset.a === "inviter") { if (!ci.qui.trim()) { $("#qui", f).focus(); return toast("Écris qui tu invites"); } P.invits.unshift({ nom: ci.qui.trim(), niveau: ci.niveau, duree: ci.duree, statut: "envoyee", d: now() }); ci.qui = ""; save(); toast("Invitation envoyée"); f.remove(); inviter(); }
    if (b.dataset.a === "lien") { const u = "stationexus.store/v/" + (hash(String(Date.now())) % 1e7).toString(36); try { navigator.clipboard.writeText("https://" + u).then(() => toast("Lien copié : " + u), () => toast(u)); } catch (_) { toast(u); } }
  };
}
// fermé à tous : ce que tu fermes ici, personne ne le voit, même avec le plus grand visa
function fermes() {
  const f = el("div", { className: "voile", role: "dialog", "aria-label": "Fermé à tous" });
  f.innerHTML = `<div class="feuille"><div class="row" style="justify-content:space-between"><h2>Fermé à tous</h2><button class="btn ghost sm" data-x="1">Fermer</button></div>
    <p class="muted">Ce que tu fermes ici, personne ne le voit, même avec un visa Collaborateur. Touche pour ouvrir ou fermer.</p>
    ${ZONES.map(([k, n, i]) => `<button class="zone${P.mask.includes(k) ? " ferme" : ""}" data-z="${k}" aria-pressed="${P.mask.includes(k)}">${ic(i)}<span>${esc(n)}</span><em>${P.mask.includes(k) ? "Fermé" : "Ouvert"}</em></button>`).join("")}</div>`;
  document.body.append(f);
  f.onclick = (e) => { if (e.target === f || e.target.closest("[data-x]")) { f.remove(); return inviter(); }
    const b = e.target.closest("[data-z]"); if (!b) return; const L = P.mask, i = L.indexOf(b.dataset.z); i < 0 ? L.push(b.dataset.z) : L.splice(i, 1); save();
    const ferme = L.includes(b.dataset.z); b.classList.toggle("ferme", ferme); b.setAttribute("aria-pressed", ferme); $("em", b).textContent = ferme ? "Fermé" : "Ouvert"; son("hover", { rate: ferme ? 0.8 : 1.2, gain: 0.2 });
  };
}
function accueillir(nom, id, niveau, duree) { const ms = du(duree)[2]; P.venus.push({ nom, id, niveau, duree, debut: now(), fin: ms ? now() + ms : null, vu: [] }); }

/* ---- le passeport : un Codex qu'on ouvre et qu'on feuillette ---- */
let passPage = 0;
function passeport(opt = {}) {
  const A = ST.filter(actif), pages = Math.max(1, Math.ceil(P.tps.length / 6)); passPage = Math.max(0, Math.min(passPage, pages - 1));
  const T = P.tps.slice(passPage * 6, passPage * 6 + 6);
  const mrz1 = ("P<NXS<TOI<<" + nPass().replace(/-/g, "")).padEnd(44, "<"), mrz2 = ("TOI<<NEXUS<<" + P.tps.length + "<<" + A.length).padEnd(44, "<");
  dire(opt.neuf ? `*Bip.* Validé. ${sOf(opt.puis).art} vous ouvre sa Station.` : `${P.tps.length} sceau${P.tps.length > 1 ? "x" : ""}, ${A.length} visa${A.length > 1 ? "s" : ""} en cours. Vous pouvez mettre votre photo et une couverture sur votre passeport.`, "heureuse");
  $("#vue").innerHTML = `${retour()}
    <div class="cxt-${P.cx}"><div class="ouvert">
      <div class="lm"><div class="coeur"><h3>Passeport · Nexus</h3><div class="idt">${photo()}<dl><dt>Nom</dt><dd>Toi</dd><dt>Station</dt><dd>Ta Station</dd><dt>N°</dt><dd style="font:700 12px JetBrains Mono,monospace">${nPass()}</dd><dt>Délivré</dt><dd>${quand(Date.now() - 60 * 864e5)}</dd></dl></div>
        <h3 style="margin-top:18px">Visas en cours</h3>${A.map((s) => `<div class="mono" style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px dashed rgba(127,127,127,.35)"><span>${esc(s.nom.toUpperCase())}</span><span>${mot(reste(P.visas[s.id])).toUpperCase()}</span></div>`).join("") || '<p class="mono">AUCUN</p>'}
        <div class="mrz"><span>${esc(mrz1)}</span><span>${esc(mrz2)}</span></div></div></div>
      <div class="lm${opt.neuf || opt.tourne ? " tourne" : ""}"><div class="coeur"><h3>Sceaux · page ${passPage + 1} / ${pages}</h3><div class="tps">${T.map((t) => tampon(sOf(t.id), t.d, t.niv || "regard", 92, !!t.neuf)).join("")}${'<i class="vide"></i>'.repeat(6 - T.length)}</div></div></div>
    </div></div>
    <div class="feuil"><button class="btn ghost sm" data-a="debut" ${passPage ? "" : "disabled"}>↞ Revenir au début</button><button class="btn ghost sm" data-a="prec" ${passPage ? "" : "disabled"}>← Page précédente</button><button class="btn ghost sm" data-a="suiv" ${passPage < pages - 1 ? "" : "disabled"}>Page suivante →</button></div>
    ${opt.puis ? `<div class="row" style="justify-content:center;margin-top:14px"><button class="btn" data-a="carte">${ic("avion")}Voir ma carte d'embarquement</button></div>` : ""}
    <div class="row" style="justify-content:center;margin-top:8px"><button class="btn ghost sm" data-a="perso">${ic("reglage")}Personnaliser mon passeport</button></div>
    <section><h2>Carnet de route</h2><ol class="route">${P.route.map((r) => `<li><b>${esc(sOf(r.id).nom)}</b> · <small>${quand(r.d)}</small><br><small>${esc(r.t)}</small></li>`).join("") || '<li class="muted">Le carnet se remplit à chaque voyage.</li>'}</ol></section>
    <details class="essai-d"><summary>Outils d'essai</summary><div class="row"><button class="btn ghost sm" data-a="av">Avancer de 6 jours</button><button class="btn ghost sm" data-a="mt">Revenir à aujourd'hui</button><button class="btn ghost sm" data-a="raz">Tout remettre au départ</button>${P.dec ? `<span class="muted small">+${Math.round(P.dec / 864e5)} jours</span>` : ""}</div></details>`;
  if (opt.neuf) { son("hover", { rate: 1.6, gain: 0.2 }); son("grant", { at: 0.35, gain: 0.55 }); }
  P.tps.forEach((t) => delete t.neuf); save();
  $("#vue").onclick = (e) => { const b = e.target.closest("button"); if (!b) return;
    const a = b.dataset.a; if (!a) return;
    if (a === "perso") return personnaliser();
    if (a === "debut") { passPage = 0; return passeport({ tourne: 1 }); } if (a === "prec") { passPage--; return passeport({ tourne: 1 }); } if (a === "suiv") { passPage++; return passeport({ tourne: 1 }); }
    if (a === "carte") return aller("fiche", opt.puis);
    if (a === "av") P.dec += 6 * 864e5; if (a === "mt") P.dec = 0; if (a === "raz") semer(); save(); passeport();
  };
}
/* ---- valider : choisir les conditions, relire le visa (un Codex), poser le sceau ---- */
const DIT = {
  regard: ["Regarder", "Voir tes œuvres publiées, comme un lecteur.", ["Voir tes œuvres"]],
  notes: ["Écrire", "Voir tes œuvres et te laisser des notes, que toi seul lis.", ["Voir tes œuvres", "Te laisser des notes"]],
  coulisses: ["Coulisses", "En plus : tes brouillons et travaux en cours, sauf ce que tu fermes au public.", ["Voir tes œuvres", "Te laisser des notes", "Voir tes coulisses"]],
  ensemble: ["Ensemble", "En plus : la table commune, pour créer à plusieurs.", ["Voir tes œuvres", "Te laisser des notes", "Voir tes coulisses", "Créer avec toi"]],
};
const DUREE_DIT = { "24h": "Le temps d'une visite", "7j": "Une semaine", "30j": "Un mois", resident: "Jusqu'à ce que tu le retires" };
const TOUS = DIT.ensemble[2];
function guichetTampon(i) {
  const x = P.file[i], s = sOf(x.id), c = { niveau: x.niveau, duree: x.duree };
  const f = el("div", { className: "voile", role: "dialog", "aria-label": "Valider le visa de " + x.nom });
  const num = () => "V-" + (hash(x.nom + x.id) % 90000 + 10000);
  const oG = () => ({ cote: "hote", champs: [["Titulaire", x.nom], ["Venant de", s.nom], ["N°", num()]], niveau: c.niveau, duree: c.duree, qui: x.nom });
  const rendu = () => { f.innerHTML = `<div class="feuille">
    ${visaCodex({ cote: "hote", titre: "Visa · Ta Station", champs: [["Titulaire", x.nom], ["Venant de", s.nom], ["N°", num()]], niveau: c.niveau, duree: c.duree, edit: true, demande: x, qui: x.nom, bas: '<div class="casetamp" id="caseT"><span>Zone de scan</span></div>' })}
    <div class="row" style="justify-content:space-between;margin-top:12px"><button class="btn ghost" data-x="1">Annuler</button><button class="btn" data-a="poser">${ic("tampon")}Valider</button></div></div>`; };
  rendu(); document.body.append(f);
  dire(`Le visa de ${x.nom}, tel qu'il est demandé. Ouvrez ou fermez des portes si vous le souhaitez, puis validez.`, "sourire");
  f.onclick = (e) => { if (e.target === f || e.target.closest("[data-x]")) { f.remove(); return inviter(); }
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.n) { c.niveau = b.dataset.n; return majVisa($(".feuille", f), oG()); } if (b.dataset.d) { c.duree = b.dataset.d; return majVisa($(".feuille", f), oG()); }
    if (b.dataset.a === "poser") { b.disabled = true;
      const z = $("#caseT"); z.classList.add("scanne"); z.innerHTML = '<span>Scan en cours…</span>'; sonScan(0.9);
      setTimeout(() => { z.innerHTML = tampon({ id: "ta-station", nom: "Ta Station", art: "Toi", th: "neon" }, now(), c.niveau, 112, true); }, 900);
      setTimeout(() => { P.file.splice(i, 1); accueillir(x.nom, x.id, c.niveau, c.duree); P.venus.at(-1).vu.push({ d: now(), t: "est entré·e dans ta Station" }); if (rg(c.niveau) >= 1) P.recues.unshift({ de: x.nom, d: now(), t: "Merci pour le visa ! J'ai hâte de découvrir ta Station." }); save(); f.remove(); toast(`Scan validé : ${x.nom} : ${NOMV[c.niveau]}, ${COURT[c.duree]}`); mini(); inviter(); }, 2300); }
  };
}

// personnaliser : une fenêtre à part, avec le passeport fermé qui change sous tes yeux
// recadrer : glisser pour placer, curseur pour zoomer ; ce qui est dans le cadre devient l'image
function recadrer(src, ratio, outW, fin) {
  const f = el("div", { className: "voile", role: "dialog", "aria-label": "Recadrer l'image" });
  f.innerHTML = `<div class="feuille"><div class="row" style="justify-content:space-between"><h2>Recadrer</h2><button class="btn ghost sm" data-x="1">Annuler</button></div>
    <p class="muted">Glisse l'image pour la placer, zoome avec le curseur.</p>
    <div class="cadre" style="aspect-ratio:${ratio}"><img src="${src}" alt="" draggable="false"></div>
    <label class="zoom">${ic("moins")}<input type="range" min="1" max="3" step="0.01" value="1" aria-label="Zoom">${ic("plus")}</label>
    <div class="row" style="justify-content:flex-end"><button class="btn" data-a="ok">${ic("ok")}Valider</button></div></div>`;
  document.body.append(f);
  const cadre = $(".cadre", f), im = $("img", f), zm = $("input", f); let z = 1, x = 0, y = 0, W = 0, H = 0, cw = 0, ch = 0;
  const borne = () => { const w = W * z, h = H * z; x = Math.min(0, Math.max(cw - w, x)); y = Math.min(0, Math.max(ch - h, y)); im.style.width = w + "px"; im.style.height = h + "px"; im.style.transform = `translate(${x}px,${y}px)`; };
  const pret = () => { cw = cadre.clientWidth; ch = cadre.clientHeight; const k = Math.max(cw / im.naturalWidth, ch / im.naturalHeight); W = im.naturalWidth * k; H = im.naturalHeight * k; x = (cw - W) / 2; y = (ch - H) / 2; borne(); };
  im.complete ? pret() : (im.onload = pret);
  zm.oninput = () => { const cx = (cw / 2 - x) / (W * z), cy = (ch / 2 - y) / (H * z); z = +zm.value; x = cw / 2 - cx * W * z; y = ch / 2 - cy * H * z; borne(); };
  let dep = null;
  cadre.onpointerdown = (e) => { dep = { px: e.clientX, py: e.clientY, x, y }; cadre.setPointerCapture(e.pointerId); };
  cadre.onpointermove = (e) => { if (!dep) return; x = dep.x + e.clientX - dep.px; y = dep.y + e.clientY - dep.py; borne(); };
  cadre.onpointerup = cadre.onpointercancel = () => { dep = null; };
  f.onclick = (e) => { if (e.target === f || e.target.closest("[data-x]")) return f.remove();
    if (e.target.closest("[data-a=ok]")) { const c = document.createElement("canvas"), k = outW / cw; c.width = outW; c.height = Math.round(outW / ratio); c.getContext("2d").drawImage(im, x * k, y * k, W * z * k, H * z * k); f.remove(); fin(c.toDataURL("image/jpeg", 0.85)); }
  };
}
const CADRES = { photo: [84 / 104, 320], couv: [176 / 256, 480] };
function personnaliser() {
  const f = el("div", { className: "voile", role: "dialog", "aria-label": "Personnaliser mon passeport" });
  const choix = (cle, max) => `<div class="choix-img" data-cle="${cle}">
      <label class="ci-imp">${ic("plus")}<span>Importer</span><input type="file" accept="image/*" data-imp="${cle}" data-max="${max}" hidden></label>
      ${P[cle] && !P[cle].startsWith("p:") ? `<button class="ci-v on moi" data-recadre="${cle}" style="background-image:url(${P[cle]})" aria-label="Recadrer ton image"><span>Recadrer</span></button>` : ""}
      ${POSTERS.map((_, i) => `<button class="ci-v${P[cle] === "p:" + i ? " on" : ""}" data-v="p:${i}" style="background-image:url(${img(i)})" aria-label="Image ${i + 1} de ta Station"></button>`).join("")}
      <button class="ci-non${P[cle] ? "" : " on"}" data-v="">Aucune</button></div>`;
  const corps = () => `<div class="apercu"><div class="ap-dbl">${passObj()}<div class="cxt-${P.cx}"><div class="lm mini-id"><div class="coeur"><div class="idt">${photo()}<dl><dt>Nom</dt><dd>Toi</dd><dt>N°</dt><dd style="font:700 11px JetBrains Mono,monospace">${nPass()}</dd></dl></div></div></div></div></div></div>
    <p class="etape"><b>1</b>Ta photo<small>Ton portrait, ou une image qui te ressemble</small></p>${choix("photo", 360)}
    <p class="etape"><b>2</b>L'image de couverture<small>Imprimée sur le dessus du passeport</small></p>${choix("couv", 560)}
    <p class="etape"><b>3</b>La matière<small>Le cadre du passeport</small></p><div class="matieres">${CX.map(([k, n, sw]) => `<button class="${P.cx === k ? "on" : ""}" data-cx="${k}" style="--sw:${sw}"><i></i>${n}</button>`).join("")}</div>`;
  f.innerHTML = `<div class="feuille panel"><div class="row" style="justify-content:space-between"><h2>Mon passeport</h2><button class="btn ghost sm" data-x="1">Fermer</button></div><div id="pz">${corps()}</div></div>`;
  document.body.append(f);
  const maj = () => { const fe = $(".feuille", f), y = fe.scrollTop; $("#pz", f).innerHTML = corps(); fe.scrollTop = y; mini(); son("hover", { rate: 1.2, gain: 0.18 }); };
  const poser = (cle, src) => recadrer(src, CADRES[cle][0], CADRES[cle][1], (u) => { P[cle] = u; P[cle + "Src"] = src; save(); maj(); toast(cle === "photo" ? "Photo posée sur ton passeport" : "Couverture posée"); });
  f.onchange = (e) => { const inp = e.target.closest("[data-imp]"); if (!inp || !inp.files[0]) return; const cle = inp.dataset.imp; reduire(inp.files[0], 1200, (src) => poser(cle, src)); inp.value = ""; };
  f.onclick = (e) => { if (e.target === f || e.target.closest("[data-x]")) { f.remove(); return passeport(); }
    const c = e.target.closest("[data-cx]"); if (c) { P.cx = c.dataset.cx; save(); return maj(); }
    const rc = e.target.closest("[data-recadre]"); if (rc) return poser(rc.dataset.recadre, P[rc.dataset.recadre + "Src"] || P[rc.dataset.recadre]);
    const v = e.target.closest("button[data-v]"); if (v) { const cle = v.closest("[data-cle]").dataset.cle; P[cle] = v.dataset.v || null; delete P[cle + "Src"]; save(); maj(); }
  };
}
document.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b || b.disabled || b.matches(".pa,.vd button,.zone,.matieres button,#sonBtn,[data-a=surprise]")) return; son(b.matches(".pn,.dl,.affiche,.og") ? "hover" : b.matches(".ghost,.retour,.lien-btn") ? "close" : "select", b.matches(".pn,.dl,.affiche,.og") ? { rate: 1.1, gain: 0.35 } : { gain: 0.3, rate: 1.15 }); }, true);
boutonSon(); aller("accueil");
})();
