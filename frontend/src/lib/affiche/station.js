// Les images de la Station qu'on a le droit de mettre dans une affiche publique. Licences relues chez leurs auteurs le 28 décembre 2026.
//  - « tous » : domaine public, CC0 ou CC BY (l'auteur est alors nommé dans le générique de l'affiche) ;
//  - « moi » : permis à celui qui a pris le pack, y compris pour vendre, mais pas aux autres artistes : CraftPix refuse les applis où
//    l'on repart avec ses dessins, Potat0Master et FeonY interdisent de les redistribuer, Corwin-zx ne le précise pas.
// Volontairement absents : les portraits Noir, Illustré et Rétro, les personnages de la Station, windrise (inspiré de Genshin Impact),
// anim-sakura et anim-clairiere (page de l'auteur introuvable). Tout le détail : backend/docs_vision/licences-affiches.md.
import { DECORS, FAMILLES } from "@/lib/decors";
import { portraitsOf } from "@/lib/portraits";

const NON = /^(windrise|anim-sakura|anim-clairiere)/;
const CCBY = (d) => (/^(licinio|konett)/.test(d.coll || "") ? d.artist : d.id === "ville-lointaine" ? "LuckyLoops" : "");
const pourTous = (d) => d.fam === "tableaux" || d.fam === "chaordic" || d.id === "anim-pluie" || !!CCBY(d);

// les fonds, par famille ; l'espace est déjà dans la liste des décors de l'affiche
export function fondsStation(moi) {
  return FAMILLES.filter(([k]) => k !== "espace").map(([k, nom]) => ({ k, nom, L: DECORS.filter((d) => d.fam === k && !NON.test(d.id) && (moi || pourTous(d))).map((d) => ({ id: "f" + d.id, url: d.hd || d.full, thumb: d.thumb, title: d.label, par: d.artist || "", credit: CCBY(d) ? `Décor : ${CCBY(d)} (CC BY 4.0)` : "", decor: d })) })).filter((g) => g.L.length);
}
export function portraitsStation(moi) {
  return moi ? [["aventure", "Aventuriers"], ["bestiaire", "Bestiaire"]].map(([k, nom]) => ({ k, nom, L: portraitsOf(k).map((p) => ({ id: "p" + k + p.id, url: p.url, thumb: p.url, title: nom, credit: "", portrait: p.id })) })) : [];
}

const lire = (src) => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = src; });
const toile = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const fichier = (c, nom) => new Promise((ok, non) => c.toBlob((b) => (b ? ok(new File([b], nom + ".png", { type: "image/png" })) : non(new Error("image"))), "image/png"));
// le pixel art s'agrandit carré par carré, sinon il devient flou
const grandir = (c, k) => { const g = toile(c.width * k, c.height * k), x = g.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, g.width, g.height); return g; };
// les portraits CraftPix ont un rond violet derrière eux : on l'enlève depuis les bords, le personnage reste entier
const VIOLETS = new Set([0x25131a, 0x3d253b]);
function detourer(c) {
  const x = c.getContext("2d", { willReadFrequently: true }), I = x.getImageData(0, 0, c.width, c.height), D = I.data, w = c.width, h = c.height, vu = new Uint8Array(w * h), P = [];
  const va = (p) => { if (!vu[p] && VIOLETS.has((D[p * 4] << 16) | (D[p * 4 + 1] << 8) | D[p * 4 + 2])) { vu[p] = 1; P.push(p); } };
  for (let i = 0; i < w; i++) { va(i); va((h - 1) * w + i); } for (let j = 0; j < h; j++) { va(j * w); va(j * w + w - 1); }
  while (P.length) { const p = P.pop(), i = p % w; D[p * 4 + 3] = 0; if (i) va(p - 1); if (i < w - 1) va(p + 1); if (p >= w) va(p - w); if (p < w * (h - 1)) va(p + w); }
  x.putImageData(I, 0, 0); return c;
}
// rend un fichier prêt pour l'affiche, ou l'adresse de l'image quand elle convient telle quelle
export async function preparerStation(e) {
  if (e.portrait) { const i = await lire(e.url), c = toile(i.width, i.height); c.getContext("2d").drawImage(i, 0, 0); return fichier(grandir(/^c-/.test(e.portrait) ? c : detourer(c), Math.ceil(1000 / i.width)), "portrait"); }
  const d = e.decor; if (!d?.pixel) return e.url;
  const L = d.layers.length ? await Promise.all(d.layers.map((l) => lire(l.src))) : [await lire(d.full)], c = toile(d.w, d.h), x = c.getContext("2d"); x.imageSmoothingEnabled = false;
  for (const i of L) x.drawImage(i, 0, 0, d.w, d.h);
  return fichier(grandir(c, Math.max(1, Math.round(1500 / d.w))), "decor");
}
