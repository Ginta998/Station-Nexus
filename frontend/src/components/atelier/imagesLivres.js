// Installer des images dans les livres d'Alexandrie, d'un seul fichier (29 déc. 2026, Brichel : Bloodborne et Elden Ring).
// Le fichier porte les images et leur place : { nexus: "alexandrie-images", images: { nom: "data:image/…" }, livres: { id: { couverture: nom, images: [{ ch, i, mode, cap, credit }] } } }.
// Les images vont dans la Station de l'artiste, jamais dans le code : elles appartiennent à leurs auteurs.
import { uploadJournalImage } from "@/lib/api";
import { chapKey } from "@/components/atelier/AlexCore";

const FIG = /^\s*@(img|art)\s/;
export async function lirePack(file) {
  let p; try { p = JSON.parse(await file.text()); } catch (_) { throw new Error("ce fichier n'est pas un fichier d'images de la Station"); }
  if (p?.nexus !== "alexandrie-images" || !p.images || !p.livres) throw new Error("ce fichier n'est pas un fichier d'images de la Station");
  Object.values(p.images).forEach((x) => { if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x)) throw new Error("une image du fichier est abîmée"); });
  return p;
}
export async function envoyerImages(images, pas) {
  const url = {}, N = Object.keys(images); let k = 0;
  for (const n of N) { pas?.(k += 1, N.length); const b = await (await fetch(images[n])).blob(); url[n] = (await uploadJournalImage(new File([b], `${n}.${b.type.split("/")[1]}`, { type: b.type }))).url; }
  return url;
}
// parts : les blocs du livre. Dans chaque chapitre, une image prend la place d'une image déjà là (celle du code, ou la tienne) ; le texte ne bouge pas.
// Une pleine page va à la fin du chapitre : au milieu, elle laisserait un grand blanc avant elle. Les autres restent dans le texte.
const net = (s) => String(s || "").replace(/[|\n]/g, " ").trim();
const ligne = (x, u) => `@img ${/^(pleine|contour)( gauche)?$/.test(x.mode || "") ? x.mode + " " : ""}${u} | ${net(x.cap)} | ${net(x.credit)}`.replace(/(\s*\|\s*)+$/, "");
export const poser = (L, url) => (parts) => { [...new Set(L.map((x) => x.ch))].forEach((ch) => { const M = L.filter((x) => x.ch === ch && url[x.i]);
  const a = parts.findIndex((b) => b?.trim().startsWith("# ") && chapKey(b) === chapKey("# " + ch)); if (a < 0 || !M.length) return; let z = parts.findIndex((b, i) => i > a && b?.trim().startsWith("# ")); if (z < 0) z = parts.length;
  const D = parts.slice(a, z), places = D.map((b, i) => (FIG.test(b || "") ? i : -1)).filter((i) => i >= 0).slice(0, M.length), fin = [];
  M.forEach((x, k) => { const l = ligne(x, url[x.i]); if (/^pleine/.test(x.mode || "")) { if (places[k] != null) D[places[k]] = null; fin.push(l); } else if (places[k] != null) D[places[k]] = l; else D[Math.min(1, D.length - 1)] += `\n\n${l}`; });
  parts.splice(a, z - a, ...D, ...fin); }); };
