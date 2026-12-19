import M from "@/data/sonsPrives.json";
import { trackUrls } from "@/lib/albums";

// Les sons privés de la Station de Brichel (packs d'interface de jeux, musiques de menu, claviers enregistrés).
// Les fichiers ne sont pas dans le code : Brichel les importe une fois (Paramètres › Son › Albums), ils vivent sur le serveur
// ou sur R2, et la Station demande des liens d'écoute signés. Une autre Station n'a pas ces fichiers : ces sons y restent muets.
// Un son privé s'écrit « p:<dossier>/<fichier>.mp3 » dans les branchements.
export const PACKS_PRIVES = M.packs;
export const PACKS_UI = M.packs.filter((p) => p.genre === "ui");
export const CLAVIERS = M.packs.filter((p) => p.genre === "clavier");
export const MUSIQUES_MENU = M.packs.filter((p) => p.genre === "musique");
export const TOUS_FICHIERS = M.packs.flatMap((p) => p.files);
export const estPrive = (id) => typeof id === "string" && id.startsWith("p:");
const NOMS = {};
M.packs.forEach((p) => p.files.forEach((f) => { NOMS[f] = `${p.label} · ${f.split("/")[1].replace(/\.mp3$/, "").replace(/-/g, " ")}`; }));
export const nomPrive = (id) => NOMS[id.slice(2)] || id.slice(2);
export const packDe = (f) => M.packs.find((p) => p.files.includes(f)) || null;

const cache = new Map(); const attente = new Set(); let minuterie = 0;
// l'adresse d'un son, tout de suite si on l'a déjà ; sinon on la demande (le son joue la fois suivante)
export function urlPrive(f) {
  const c = cache.get(f); if (c && c.exp > Date.now()) return c.u;
  attente.add(f); clearTimeout(minuterie); minuterie = setTimeout(() => chargerPrives([...attente]), 40);
  return "";
}
export async function chargerPrives(files) {
  const L = [...new Set(files)].filter((f) => !(cache.get(f)?.exp > Date.now() + 600000)); files.forEach((f) => attente.delete(f));
  for (let i = 0; i < L.length; i += 80) {
    const lot = L.slice(i, i + 80);
    try { const u = await trackUrls(lot); lot.forEach((f, k) => { if (u[k]) cache.set(f, { u: u[k], exp: Date.now() + 50 * 60000 }); }); } catch (_) { /* pas de stockage : silence */ }
  }
  return files.map((f) => cache.get(f)?.u || "");
}
export const precharger = (pack) => { const p = typeof pack === "string" ? M.packs.find((x) => x.key === pack) : pack; if (p) chargerPrives(p.files); };
// appliquer un pack d'interface : chaque moment qu'il sait jouer reçoit son son
export const branchementsDuPack = (p) => Object.fromEntries(Object.entries(p.roles || {}).filter(([, l]) => l && l.length).map(([m, l]) => [m, "p:" + l[0]]));
