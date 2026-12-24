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
export function useSorties(all) {
  const { data } = useQuery({ queryKey: ["sorties"], queryFn: () => api.get("/sorties").then((r) => r.data), staleTime: 5 * 60e3, retry: 1 });
  return useMemo(() => { const m = Object.fromEntries((all || []).map((c) => [c.id, c])); return grouper((data?.recent || []).filter((x) => m[x.id])).map((x) => ({ ...x, it: m[x.id] })); }, [data, all]);
}
// ouvrir la sortie elle-même : le chapitre, l'épisode ; une musique ou une création ouvre son monde
export const ouvrirSortie = (x) => window.dispatchEvent(new CustomEvent("nx-start", { detail: { id: x.id, unite: /^(chapter|episode)$/.test(x.unit) ? { unit: x.unit, uid: x.uid || "", index: (x.index || 1) - 1 } : null } }));
