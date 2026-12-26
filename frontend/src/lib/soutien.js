import { decorOf } from "@/lib/decors";
import { ICI } from "@/lib/station";
import { mediaUrl, posterUrl } from "@/lib/api";
// Ce qu'un palier donne : d'abord ce que la Station ouvre toute seule (compté par le serveur), puis ce que l'artiste a écrit.
export const offerts = (t) => { const o = t?.offert || {}; return [...(o.oeuvres ? [o.oeuvres > 1 ? `${o.oeuvres} œuvres payantes comprises` : "Une œuvre payante comprise"] : []), ...(o.avance ? [`Les suites ${o.avance} jour${o.avance > 1 ? "s" : ""} avant tout le monde`] : [])]; };
export const avantages = (t) => [...offerts(t), ...(t?.perks || [])];
export const prixDit = (n) => `${Number(n || 0).toLocaleString("fr-FR", { minimumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2 })} €`;
export const jourDit = (d) => (d ? new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", ...(new Date(d).getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" }) }) : "");
export const moisDit = (d) => (d ? new Date(d).toLocaleDateString("fr-FR", { month: "long", year: "numeric" }) : "");
// l'image d'une carte tant que l'artiste n'en a pas choisi : l'affiche de sa dernière œuvre
export const derniere = (all) => [...(all || [])].filter((c) => c.has_poster && c.category !== "avenir").sort((a, b) => String(b.sorti_le || b.created_at || "").localeCompare(String(a.sorti_le || a.created_at || "")))[0];

/* Des cartes toutes prêtes, avec nos décors : une image et la couleur qui lui va. On en touche une, puis on change ce qu'on veut. */
export const MODELES = [
  ["Japon", [["estampe-006", "#e5484d", "Le mont Fuji rouge"], ["estampe-020", "#4089ff", "Les rizières"], ["anim-sakura", "#d9698a", "L'étang aux cerisiers"], ["anim-sakura-nuit", "#7a5cff", "L'étang, la nuit"], ["estampe-036", "#c23b5a", "Le Fuji sous l'orage"], ["estampe-007", "#2f9e6f", "Le Fuji et la colline"]]],
  ["Espace", [["feony-galaxie", "#7a5cff", "La galaxie"], ["esp-06", "#e5484d", "Le lever d'astre"], ["esp-03", "#4089ff", "La planète bleue"], ["esp-01", "#d9772b", "La nébuleuse"], ["esp-05", "#1f9aa8", "La Terre, de près"], ["nuages-lune", "#8a93a6", "Sous la lune"]]],
  ["Nature", [["sommet", "#4089ff", "Le sommet"], ["anim-clairiere", "#2f9e6f", "La clairière"], ["nuages-blanc-or", "#c98a2b", "Les nuages d'or"], ["foret-peinte", "#2f9e6f", "La forêt"], ["hiver-001", "#1f9aa8", "L'hiver"], ["desert", "#d9772b", "Le désert"]]],
  ["Ville", [["ville-ambre", "#c98a2b", "La ville ambre"], ["ville-violette", "#c23b5a", "La ville au crépuscule"], ["ville-nuit", "#7a5cff", "La ville, la nuit"]]],
  ["Rêve", [["feony-cristaux", "#7a5cff", "Les cristaux"], ["feony-champignons", "#c98a2b", "Les champignons"], ["licinio-01", "#c98a2b", "Le navire"], ["ocean-nuit", "#4089ff", "La pleine lune"]]],
];
const M = "modele:";
export const modele = (id) => M + id;
// les images réservées de nos packs ne servent que sur la Station qui les a achetées
export const modeles = () => MODELES.map(([f, L]) => [f, L.map(([id, couleur, nom]) => ({ id, couleur, nom, d: decorOf(id) })).filter((x) => x.d?.full && !(x.d.prive && ICI))]).filter(([, L]) => L.length);
export const imageDe = (t, affiche) => { const i = t?.image || ""; const d = i.startsWith(M) ? decorOf(i.slice(M.length)) : null; return d?.full || (i && !i.startsWith(M) ? mediaUrl(i) : affiche ? posterUrl(affiche.id, affiche.updated_at, 720) : ""); };
