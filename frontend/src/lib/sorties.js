import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

// Ce qui vient de sortir : chapitres, épisodes, musiques, nouvelles créations (30 jours). Le serveur donne les dates (/sorties).
// Plusieurs chapitres d'une même œuvre sortis en deux jours font une seule nouvelle.
const NOM = { chapter: ["Chapitre", "nouveaux chapitres", "Nouveau chapitre"], episode: ["Épisode", "nouveaux épisodes", "Nouvel épisode"], track: ["Titre", "nouvelles musiques", "Nouvelle musique"], oeuvre: ["", "", "Nouvelle création"] };
export const cleSortie = (x) => `${x.id}:${x.unit}:${x.uid || x.index}`;
export const surSortie = (x) => (x.n > 1 ? `${x.n} ${NOM[x.unit][1]}` : NOM[x.unit]?.[2] || "Nouveauté");
export const quoiSortie = (x) => (x.unit === "oeuvre" ? "Nouvelle création" : x.n > 1 ? `${x.n} ${NOM[x.unit][1]}` : [x.unit === "track" ? "" : `${NOM[x.unit]?.[0] || ""} ${x.index}`.trim(), propre(x.title, x.unit)].filter(Boolean).join(" · "));
const propre = (t = "", unit) => (unit === "track" ? t || "Une musique" : t.replace(/^(chapitre|épisode|episode)\s*\d+\s*[:.\-–—]*\s*/i, "").trim());
export const ilYa = (at) => { const j = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(at).setHours(0, 0, 0, 0)) / 864e5); return j <= 0 ? "Aujourd'hui" : j === 1 ? "Hier" : `Il y a ${j} jours`; };
export function grouper(L = []) {
  const G = []; [...L].sort((a, b) => (a.at < b.at ? 1 : -1)).forEach((x) => { const g = G.find((y) => y.id === x.id && y.unit === x.unit && x.unit !== "oeuvre" && Math.abs(new Date(y.at) - new Date(x.at)) < 48 * 36e5);
    if (!g) { G.push({ ...x, n: 1, cles: [cleSortie(x)] }); return; } g.n++; g.cles.push(cleSortie(x)); if (x.index < g.index) Object.assign(g, { index: x.index, uid: x.uid, title: x.title }); });
  return G; }
// une œuvre que le public voit sans pouvoir l'ouvrir encore : annoncée, ou rangée « À venir » avant que les dates existent
export const aVenir = (c) => !!c && !c.brouillon && (!!c.coming_soon || (c.category === "avenir" && !c.sorti_le && !c.engage));
// la prochaine sortie, pour de vrai : la date la plus proche parmi les œuvres annoncées et la suite d'une œuvre en ligne.
// Sans date, une œuvre annoncée se montre sans compte à rebours. Rien d'annoncé : rien.
export function useProchaine(all) {
  const { data } = useQuery({ queryKey: ["sorties"], queryFn: () => api.get("/sorties").then((r) => r.data), staleTime: 5 * 60e3, retry: 1 });
  return useMemo(() => { const t = Date.now(), A = (all || []).filter(aVenir), n = data?.next, it = n && (all || []).find((c) => c.id === n.id);
    const D = [...A.filter((c) => c.sort_le && new Date(c.sort_le) > t).map((c) => ({ it: c, at: c.sort_le, unit: "oeuvre" })), ...(it && new Date(n.at) > t ? [{ it, at: n.at, unit: n.unit, suite: quoiSortie({ ...n, n: 1 }) }] : [])].sort((a, b) => new Date(a.at) - new Date(b.at));
    if (D.length) return D[0]; const s = [...A].sort((a, b) => (a.order || 0) - (b.order || 0))[0]; return s ? { it: s, at: "", unit: "oeuvre" } : null; }, [data, all]);
}
export function useSorties(all) {
  const { data } = useQuery({ queryKey: ["sorties"], queryFn: () => api.get("/sorties").then((r) => r.data), staleTime: 5 * 60e3, retry: 1 });
  return useMemo(() => { const m = Object.fromEntries((all || []).map((c) => [c.id, c])); return grouper((data?.recent || []).filter((x) => m[x.id])).map((x) => ({ ...x, it: m[x.id] })); }, [data, all]);
}
// ouvrir la sortie elle-même : le chapitre, l'épisode ; une musique ou une création ouvre son monde
export const ouvrirSortie = (x) => window.dispatchEvent(new CustomEvent("nx-start", { detail: { id: x.id, unite: /^(chapter|episode)$/.test(x.unit) ? { unit: x.unit, uid: x.uid || "", index: (x.index || 1) - 1 } : null } }));
