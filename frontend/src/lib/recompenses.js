/* Les récompenses de quête, à la façon de FF14 : une seule par quête, bien visible avant d'accepter.
   Quatre sortes : un artefact (installé dans l'Atelier), un thème (il apparaît dans la liste des thèmes),
   un fond (un décor animé, réservé jusqu'à la quête) ou un album (il apparaît dans la Radio).
   L'admin choisit la récompense de chaque quête dans la tour de contrôle › Équipe (réglage « quetes_recompenses »).
   Tant qu'une récompense n'est pas gagnée, elle reste verrouillée : on ne la trouve ni au Nexus Shop ni dans les listes.
   Garder le Shop rempli : une récompense de quête retire un objet de la vente ; la tour affiche combien il en reste en vente. */
import { THEMES } from "@/lib/themes";
import ALBUMS from "@/data/albums.json";
import DECORS_MAN from "@/assets/decors/decors.json";
import { QUETES } from "@/data/equipe/quetes";

export const ARTEFACTS = [["alex", "Alexandrie"], ["tpl", "Templates"], ["pen", "Manuscrit"], ["carnet", "Carnet"], ["radio", "Radio"],
  ["cine", "Cinéma"], ["yt", "Vidéothèque"], ["news", "Newsletter"], ["stats", "Chiffres"], ["drive", "Drive"], ["inbox", "Inbox"], ["cock", "Cockpit"],
  ["vis", "Vision"], ["focus", "Focus"], ["emu", "Émulateur"]];
// où retrouver une récompense gagnée
export const OU_REC = { artefact: "installé dans ton Atelier", theme: "dans Paramètres › Apparence › Thèmes", fond: "dans Paramètres › Apparence › Thèmes, onglet Fond", album: "dans la Radio" };
export const SORTES = { artefact: "Artefact", theme: "Thème", fond: "Fond animé", album: "Album", aucune: "Aucune" };
export const CATALOGUE = {
  artefact: ARTEFACTS.map(([id, nom]) => ({ id, nom, shop: true })),
  theme: THEMES.map((t) => ({ id: t.key, nom: t.name, shop: false })),
  fond: DECORS_MAN.map((d) => ({ id: d.id, nom: d.label || d.id, shop: false })),
  album: (ALBUMS.albums || []).filter((a) => !a.prive).map((a) => ({ id: a.key, nom: a.title || a.key, shop: false })),
  aucune: [],
};
export const nomDe = (r) => (r && r.type && r.type !== "aucune" ? (CATALOGUE[r.type] || []).find((x) => x.id === r.id)?.nom || r.id : "");

// la récompense d'une quête : le réglage de l'admin, sinon celle prévue dans la quête
export function recompenseDe(q, settings) {
  const Q = typeof q === "string" ? QUETES.find((x) => x.id === q) : q; if (!Q) return null;
  const o = settings?.quetes_recompenses?.[Q.id]; const r = o || Q.recompense || {};
  return r.type ? { type: r.type, id: r.id || "" } : r.theme ? { type: "theme", id: r.theme } : null;
}
// verrouillé : promis comme récompense d'une quête pas encore finie (on le cache des listes et du Shop)
export function verrouille(type, id, settings, m) {
  const fin = (qid) => ((m || {}).q || {})[qid] === "fin";
  return QUETES.some((Q) => { const r = recompenseDe(Q, settings); return r && r.type === type && r.id === id && !fin(Q.id); });
}
export function verrouilles(type, settings, m) { return new Set((CATALOGUE[type] || []).map((x) => x.id).filter((id) => verrouille(type, id, settings, m))); }

// donner la récompense, à la fin de la quête (le créateur est l'admin de sa Station)
export async function donner(r) {
  if (!r || !r.type || r.type === "aucune") return;
  if (r.type === "theme") { const { debloquerTheme } = await import("@/lib/themeStore"); await debloquerTheme(r.id); }
  if (r.type === "artefact") {
    const { atelierApi } = await import("@/lib/atelier"); const cfg = await atelierApi.config();
    const mods = cfg?.modules || []; if (!mods.includes(r.id)) await atelierApi.setConfig({ modules: [...mods, r.id] });
  }
  if (r.type === "album") {
    const { getSettings, updateSettings } = await import("@/lib/api"); const st = await getSettings();
    if ((st.albums_hidden || []).includes(r.id)) await updateSettings({ ...st, albums_hidden: st.albums_hidden.filter((k) => k !== r.id) });
  }
  // un fond : rien à écrire, il se déverrouille de lui-même (la quête est finie)
}

// 21 déc. : le sort de chaque récompense (une icône du pack de sorts, toujours la même pour une même récompense).
// Chaque sorte puise dans sa famille : l'arcane pour un artefact, le feu pour un thème, la nature pour un fond, les spirales pour un album.
const FAMILLES = { artefact: [0, 1, 2, 4, 5, 16, 26, 27, 30, 31, 32, 33, 41, 42, 44, 45, 87, 88, 89, 99], theme: [9, 10, 11, 12, 20, 22, 28, 29, 60, 73, 74, 77, 78, 79],
  fond: [6, 7, 8, 13, 23, 49, 60, 61, 63, 76, 84], album: [34, 35, 36, 37, 38, 83, 84, 85, 86, 74], aucune: [93, 94, 95] };
export function sortDe(r) {
  if (!r || !r.type) return 0; const f = FAMILLES[r.type] || FAMILLES.aucune;
  const h = [...`${r.type}:${r.id || ""}`].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5381); return f[h % f.length];
}
