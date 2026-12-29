import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, listRoadmap } from "@/lib/api";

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
// Tout ce qui a une date, au même endroit (28 déc. 2026, Brichel : « j'ai mis LC II pour le 31 et le compte à rebours ne s'affiche pas »).
// Le compte à rebours de l'accueil et la page Planning lisent cette liste : une œuvre, la suite d'une œuvre en ligne, ou un évènement écrit à la main.
// `cachee` : l'artiste seul la voit, pour qu'une date gardée ne disparaisse jamais sans explication.
const sansHeure = (x) => !/T\d/.test(String(x || "")); const minuit = (j) => new Date(`${String(j).slice(0, 10)}T00:00:00`).toISOString();
export const finie = (d) => !!d.at && (d.jour ? new Date(d.at).setHours(24, 0, 0, 0) <= Date.now() : new Date(d.at) <= Date.now());
export function datesDe(all, next, road, moi, cal) {
  const L = all || [], par = Object.fromEntries(L.map((c) => [c.id, c])), D = [], NOMS = { chapter: "Chapitre", episode: "Épisode", track: "Titre" };
  const suite = (it, n) => D.push({ cle: "s" + it.id, genre: "suite", it, at: n.at, jour: !!n.jour, unit: n.unit, uid: n.uid || n.id || "", index: n.index || 0, texte: n.mot || "", rappels: n.rappels, titre: it.title, suite: n.dit || [`${NOMS[n.unit] || ""} ${n.index || ""}`.trim(), propre(n.title, n.unit)].filter(Boolean).join(" · ") });
  L.forEach((c) => { const v = aVenir(c); if (v || (moi && c.brouillon && c.sort_le)) D.push({ cle: "o" + c.id, genre: "oeuvre", it: c, at: c.sort_le || "", unit: "oeuvre", titre: c.title, texte: c.sortie_mot || "", suite: c.tagline || "", cachee: !v, quand: [c.release_month, c.release_year].filter(Boolean).join(" ") });
    else if (moi && !c.brouillon && c.next_release?.at) suite(c, c.next_release); });
  (road || []).forEach((e) => { const c = par[e.creation_id];
    if (e.auto) { if (c && !D.some((d) => d.it?.id === c.id)) { const n = next?.id === c.id ? { ...next, mot: e.description } : null; suite(c, n || { at: e.at || minuit(e.release_date), jour: !e.at, unit: "", dit: e.subtitle || "", mot: e.description }); } return; }
    const exact = e.date_type !== "approx" && e.release_date, passe = exact && finie({ at: sansHeure(e.release_date) ? minuit(e.release_date) : e.release_date, jour: sansHeure(e.release_date) });
    if (c && !passe && D.some((d) => d.it?.id === c.id && d.at)) return; const k = c && exact && !passe ? D.findIndex((d) => d.it?.id === c.id && !d.at) : -1; if (k >= 0) D.splice(k, 1);
    D.push({ cle: "e" + e.id, genre: "event", e, it: c || null, at: exact ? (sansHeure(e.release_date) ? minuit(e.release_date) : e.release_date) : "", jour: !!exact && sansHeure(e.release_date), unit: "event", titre: e.title || c?.title || "Évènement", suite: e.subtitle || "", texte: e.description || "", poster: (e.poster || "").length > 4 ? e.poster : "", quand: exact ? "" : e.approx_label || "" }); });
  if (next && par[next.id] && !D.some((d) => d.it?.id === next.id)) suite(par[next.id], next);
  // 29 déc. (Brichel : la sortie du 31 était dans l'Atelier, pas ici) : pour l'artiste, le calendrier de l'Atelier fait foi. Rien de ce qu'il contient ne manque.
  (cal || []).forEach((e, i) => { if (!e.cid || !e.le || (e.genre !== "oeuvre" && e.genre !== "suite")) return; const at = new Date(`${e.le}T${e.heure || "00:00"}`), c = par[e.cid]; if (Number.isNaN(+at) || at <= new Date()) return;
    if (D.some((d) => d.it?.id === e.cid && d.at && Math.abs(new Date(d.at) - at) < 36e5 * (e.heure ? 0.1 : 24))) return; const k = D.findIndex((d) => d.it?.id === e.cid && !d.at); if (e.genre === "oeuvre" && k >= 0) D.splice(k, 1);
    const deja = e.genre === "oeuvre" && !!c && !c.brouillon && !aVenir(c); // une date restée sur une œuvre déjà ouverte à tous
    D.push({ deja, cle: "c" + i + e.cid, genre: e.genre === "oeuvre" ? "oeuvre" : "suite", it: c || { id: e.cid, title: e.oeuvre, has_poster: true, updated_at: e.v, brouillon: true, sort_le: at.toISOString() }, at: at.toISOString(), jour: !e.heure, unit: e.genre === "oeuvre" ? "oeuvre" : "", page: deja || e.genre !== "oeuvre", titre: e.oeuvre, suite: e.genre === "oeuvre" ? c?.tagline || "" : e.titre, cachee: !c || !!c.brouillon }); });
  return D.sort((a, b) => (a.at || "9").localeCompare(b.at || "9"));
}
export function useDates(all, moi = false) {
  const { data } = useQuery({ queryKey: ["sorties"], queryFn: () => api.get("/sorties").then((r) => r.data), staleTime: 5 * 60e3, retry: 1 });
  const { data: road, isLoading } = useQuery({ queryKey: ["roadmap"], queryFn: listRoadmap, staleTime: 60e3, retry: 1 });
  const { data: cal } = useQuery({ queryKey: ["admin-calendrier"], queryFn: () => api.get("/admin/calendrier").then((r) => r.data), staleTime: 15000, enabled: !!moi, retry: 1 });
  return { attente: isLoading, dates: useMemo(() => datesDe(all, data?.next, road, moi, moi ? cal : null), [all, data, road, moi, cal]) };
}
// la prochaine : la date la plus proche. Sans aucune date, une œuvre annoncée se montre sans compte à rebours.
export function useProchaine(all, moi = false) {
  const { dates } = useDates(all, moi);
  return useMemo(() => dates.find((d) => d.at && !finie(d) && !d.deja) || dates.filter((d) => !d.at && d.genre === "oeuvre").sort((a, b) => (a.it.order || 0) - (b.it.order || 0))[0] || null, [dates]);
}
export function useSorties(all) {
  const { data } = useQuery({ queryKey: ["sorties"], queryFn: () => api.get("/sorties").then((r) => r.data), staleTime: 5 * 60e3, retry: 1 });
  return useMemo(() => { const m = Object.fromEntries((all || []).map((c) => [c.id, c])); return grouper((data?.recent || []).filter((x) => m[x.id])).map((x) => ({ ...x, it: m[x.id] })); }, [data, all]);
}
// ouvrir la sortie elle-même : le chapitre, l'épisode ; une musique ou une création ouvre son monde
export const ouvrirSortie = (x) => window.dispatchEvent(new CustomEvent("nx-start", { detail: { id: x.id, unite: /^(chapter|episode)$/.test(x.unit) ? { unit: x.unit, uid: x.uid || "", index: (x.index || 1) - 1 } : null } }));
