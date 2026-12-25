// L'image d'un lieu : celle que l'artiste a posée sur sa porte, sinon sa bannière, sinon un tableau (domaine public) toujours le même.
import { API } from "@/lib/api";
import { decorOf } from "@/lib/decors";
import { banniereUrl, fondDe } from "./base";

const TABLEAUX = ["nocturne-063", "nostalgie-078", "nocturne-009", "nostalgie-025", "nostalgie-030", "nocturne-052", "nostalgie-113", "vienne-038", "nostalgie-007", "nocturne-029"];
const deja = (v) => /^(data|blob):/.test(v); // l'image qu'on est en train de choisir, pas encore envoyée
const img = (s, quoi) => { const v = s?.deco?.[quoi]; return !v ? "" : deja(v) ? v : `${API}/voyage/porte-image/${s.slug}/${quoi}?v=${v}`; };
export const logoPorte = (s) => img(s, "logo");
export const fondLieu = (s) => {
  const d0 = s?.deco; const b = img(s, "img") || (d0?.decor && decorOf(d0.decor)?.full) || (s?.banniere ? banniereUrl(s) : s?.bannUrl); if (b) return `url(${JSON.stringify(b)})`;
  const n = [...String(s?.slug || s?.nom || "nexus")].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); const d = decorOf(TABLEAUX[n % TABLEAUX.length]);
  return d?.full ? `url(${d.full})` : fondDe(s);
};
export const styleLieu = (s) => ({ backgroundImage: fondLieu(s), backgroundPosition: `${s?.deco?.x ?? 50}% ${s?.deco?.y ?? 50}%` });
export const FORMES = [["emboite", "Emboîtée"], ["droite", "Coulissante"], ["diagonale", "En biais"], ["leve", "Qui se lève"]];
export const LUMIERES = [["Ambre", "#ffcf7d"], ["Blanche", "#f1efe8"], ["Ciel", "#8fd6ff"], ["Menthe", "#86f2be"], ["Violette", "#bda2ff"], ["Rose", "#ff9ecb"], ["Corail", "#ff9670"], ["Rouge", "#ff5f55"]];
export const habitPorte = (s) => { const d = s?.deco || {}; return { className: " f-" + (d.forme || "emboite"), style: { "--l": (LUMIERES[d.lumiere || 0] || LUMIERES[0])[1] } }; };
