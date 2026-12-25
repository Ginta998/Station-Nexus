// L'image d'un lieu : la bannière de l'artiste, sinon un tableau (domaine public), toujours le même pour la même Station.
import { decorOf } from "@/lib/decors";
import { banniereUrl, fondDe } from "./base";

const TABLEAUX = ["nocturne-063", "nostalgie-078", "nocturne-009", "nostalgie-025", "nostalgie-030", "nocturne-052", "nostalgie-113", "vienne-038", "nostalgie-007", "nocturne-029"];
export const fondLieu = (s) => {
  const b = s?.banniere ? banniereUrl(s) : s?.bannUrl; if (b) return `url(${JSON.stringify(b)})`;
  const n = [...String(s?.slug || s?.nom || "nexus")].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); const d = decorOf(TABLEAUX[n % TABLEAUX.length]);
  return d?.full ? `url(${d.full})` : fondDe(s);
};
