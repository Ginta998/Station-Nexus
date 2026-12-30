// 24 déc. (Brichel : « les profils sont assez faibles, je dois tout mettre à la main ») : ce qu'un profil pose sur le bureau.
// 1. les fonds, le thème, les couleurs ; 2. une image du profil dans CHAQUE widget qui sait en porter une, même s'il n'en avait pas ;
// 3. son mur d'inspiration, un hologramme et un pins, s'il n'y en a pas déjà. Aucun de tes widgets ne bouge ni ne disparaît.
const FOND = { horloge: () => true, meteo: () => true, radio: (w) => !w.v || w.v === "disque", vinyles: (w) => !w.v, mot: () => true, sortie: () => true, sorties: () => true, focus: () => true, carnets: () => true, chiffres: () => true, publication: () => true };
// ceux qui dessinent eux-mêmes leur fond ; pour les autres, le bureau le pose derrière (NexusOS, rendWg)
export const fondGenerique = (w) => !!FOND[w.t]?.(w) && !(w.t === "horloge" || w.t === "meteo" || (w.t === "radio" && !w.v));
export const porteFond = (w) => !!FOND[w?.t]?.(w);
const bonne = (u) => typeof u === "string" && u.length > 4 && !/^img\//.test(u); // « img/… » : une image de l'archive qui n'est jamais partie
const hasard = (L) => { const A = [...L]; for (let i = A.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [A[i], A[j]] = [A[j], A[i]]; } return A; };
const forme = (w) => (w.s === "m" || w.s === "b" || w.s === "xl" ? "large" : "carre");

// un tirage : jamais deux fois la même image tant qu'il en reste, et une image large pour un widget large
// les grands fonds composés (un aplat, un kanji) ne vont que dans les widgets larges : coupés en carré, ils ne montrent plus rien
export function tirage(pool0, gal = [], pris = [], fonds = []) {
  const F = new Set(fonds); const nets = pool0.filter((u) => !F.has(u)); if (nets.length >= 2 && nets.length < pool0.length) { const a = tirage(nets, gal, pris), b = tirage(pool0.filter((u) => F.has(u)), gal, pris); let n = 0; return (f, voulu = []) => (f === "large" && !voulu.some((u) => !F.has(u)) && n++ % 2 ? b(f, voulu) : a(f, voulu)); }
  const pool = pool0;
  const dim = new Map(gal.map((x) => [x.src, x.w && x.h ? x.w / x.h : 0])); const ratio = (u) => dim.get(u) || 1; let reste = hasard(pool.filter((u) => !pris.includes(u)));
  const note = (u, f) => (f === "large" ? -Math.abs(Math.min(ratio(u), 1.9) - 1.8) : f === "haut" ? -ratio(u) : -Math.abs(ratio(u) - 0.95));
  return (f = "carre", voulu = []) => { if (!pool.length) return ""; if (!reste.length) reste = hasard(pool); const v = voulu.find((u) => reste.includes(u)); const u = v || reste.reduce((a, b) => (note(b, f) > note(a, f) + 0.12 ? b : a)); reste = reste.filter((x) => x !== u); return u; };
}
// une image du profil dans un widget (tel qu'il est : sa place, sa taille, son style)
export function habilleWidget(w, prendre, { idMur, cur = {}, police } = {}) {
  if (w.t === "photo" && w.v === "mur") return idMur ? { ...w, mur: idMur } : w;
  if (w.t === "photo") { const n = Math.max(1, Math.min(6, Array.isArray(w.imgs) && w.imgs.length ? w.imgs.length : 5)); const L = [...new Set(Array.from({ length: n }, (_, i) => prendre(forme(w), i ? [] : cur.photo)))].filter(Boolean); return L.length ? { ...w, imgs: L, ...(L.length > 1 && !w.tour ? { tour: "diapo" } : {}) } : w; }
  if (w.t === "holo") { if (w.forme === "pixel" || w.mt === "video") return w; const u = prendre("carre", cur.holo); return u ? { ...w, src: u, mt: "image", cadre: w.cadre || "remplir", cx: 50, cy: w.cy ?? 35, cz: 1 } : w; }
  if (porteFond(w)) { const u = prendre(forme(w), cur[w.t]); return u ? { ...w, fond: "img", fimg: u, ...(police && !w.police && ["horloge", "meteo", "radio"].includes(w.t) ? { police } : {}) } : w; }
  return w;
}
// toutes les images d'un profil : les siennes, puis le reste de sa collection dans Ma galerie
export function imagesDuProfil(p, gal = [], max = 60) {
  const P = p.S || {}; const pw = (P.pages || []).flat().filter(Boolean); const vu = new Set(); const L = []; const aj = (u) => { if (bonne(u) && !vu.has(u)) { vu.add(u); L.push(u); } };
  (p.mur?.imgs || []).forEach(aj);
  const cur = {}; const range = (k, u) => { if (bonne(u)) (cur[k] = cur[k] || []).push(u); aj(u); };
  pw.forEach((w) => { if (w.fond === "img") range(w.t, w.fimg); if (w.t === "holo" && w.mt !== "video") range("holo", w.src); if (w.t === "photo") (w.imgs || []).forEach((u) => range("photo", typeof u === "string" ? u : u?.src)); });
  const t = {}; gal.forEach((x) => { if (vu.has(x.src)) (x.t || []).forEach((k) => { t[k] = (t[k] || 0) + 1; }); }); const nom = String(p.nom || "").toLowerCase();
  const col = Object.entries(t).filter(([k, n]) => k.toLowerCase() === nom || (n >= 3 && n >= L.length * 0.6)).sort((a, b) => b[1] - a[1])[0]?.[0]; const col2 = col || gal.flatMap((x) => x.t || []).find((k) => k.toLowerCase() === nom);
  if (col2) gal.forEach((x) => { if ((x.t || []).includes(col2) && !x.vid) aj(x.src); });
  const fonds = [...(Array.isArray(P.imgs) ? P.imgs.map((x) => (typeof x === "string" ? x : x?.src)) : []), P.img, P.imgP].filter(bonne);
  if (L.length < 4) fonds.forEach(aj); // un petit profil : ses fonds servent aussi dans les widgets
  const F = new Set(fonds); const nets = L.filter((u) => !F.has(u)); const range2 = nets.length >= 5 ? nets : [...nets, ...L.filter((u) => F.has(u))]; // le mur montre d'abord les vraies images
  return { L: range2.slice(0, max), cur, fonds, police: pw.find((w) => w.t === "horloge" && w.police)?.police };
}
// ce qu'un profil change dans le bureau S : l'habillage, les pages, et les widgets à poser en plus
export function poserProfil(p, S, { murs = [], gal = [], uid, murMax = 60 }) {
  const P = p.S || {}; const copie = (v) => JSON.parse(JSON.stringify(v)); const { L, cur, police, fonds } = imagesDuProfil(p, gal, murMax);
  const imgs = (Array.isArray(P.imgs) ? P.imgs : []).map((x) => (typeof x === "string" ? { src: x, acc: "" } : x)).filter((x) => bonne(x?.src));
  const dim = new Map(gal.map((x) => [x.src, x.w && x.h ? x.h / x.w : 0])); const debout = [...L].sort((a, b) => (dim.get(b) || 0) - (dim.get(a) || 0))[0];
  // les fonds repartent de zéro : rien du profil d'avant ne reste collé (sur le téléphone, son ancienne image passait devant)
  const look = { img: bonne(P.img) ? P.img : "", acc: P.acc || "", imgs: copie(imgs), imgP: bonne(P.imgP) ? P.imgP : (dim.get(debout) || 0) > 1.25 ? debout : "", accP: P.accP || "", accPerso: P.accPerso || "", imgTour: P.imgTour || "visite", imgPetite: false };
  if (!look.img && !look.imgs.length && L.length) { const large = [...L].sort((a, b) => (dim.get(a) || 9) - (dim.get(b) || 9))[0]; if (P.theme !== "" && dim.get(large) && dim.get(large) < 0.85) look.img = large; }
  ["cartT", "plq"].forEach((k) => { if (P[k] !== undefined) look[k] = P[k]; });
  const idMur = "mur-" + p.id; const mur = L.length ? { id: idMur, nom: p.mur?.nom || p.nom, imgs: L, profil: p.id } : null; const prendre = tirage(L, gal, [look.imgP], fonds.filter((u) => u !== P.imgP));
  const pages = L.length ? (S.pages || [[]]).map((pg) => pg.map((w) => habilleWidget(w, prendre, { idMur, cur, police }))) : S.pages;
  // s'il manque un mur, un hologramme ou un pins, le profil les pose là où il reste de la place ; retirés une fois, ils ne reviennent pas
  const tous = (pages || []).flat(); const deja = Array.isArray(S.prPoses) ? S.prPoses : []; const aPoser = []; const prPoses = [...deja];
  const veut = (k, ok, w) => { if (ok || !L.length) return; if (deja.includes(k)) return; prPoses.push(k); aPoser.push(habilleWidget({ id: uid(), ...w }, prendre, { idMur, cur })); };
  veut("mur", tous.some((w) => w.t === "photo" && w.v === "mur"), { t: "photo", v: "mur", s: "l" });
  veut("holo", tous.some((w) => w.t === "holo" && w.forme !== "pins"), { t: "holo", s: "s", forme: "holo" });
  veut("pins", tous.some((w) => w.t === "holo" && w.forme === "pins"), { t: "holo", s: "s", forme: "pins" });
  return { ...look, profilMis: p.id, prPoses, ...(pages ? { pages } : {}), ...(S._l && L.length ? { _l: S._l.map((pg) => pg.map((w) => habilleWidget(w, prendre, { idMur, cur, police }))) } : {}), ...(mur ? { murs: [mur, ...murs.filter((m) => m.id !== idMur)] } : {}), aPoser };
}
// un widget ajouté plus tard prend tout de suite une image du profil en place
export function habilleNouveau(w, S) {
  if (!S.profilMis || w.fimg || w.src || (w.imgs || []).length || w.mur || w.fond) return w; const m = (S.murs || []).find((x) => x.id === "mur-" + S.profilMis); if (!m?.imgs?.length) return w;
  const pris = (S.pages || []).flat().flatMap((x) => [x.fimg, x.src]).filter(Boolean); return habilleWidget(w, tirage(m.imgs, S.galerie || [], pris), { idMur: m.id });
}
