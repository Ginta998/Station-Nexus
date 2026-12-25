// Toutes les œuvres de l'artiste, sur une seule liste : publiées, en cours, à venir, et ce qui reste à faire pour chacune.
// La page « Publier » et son widget lisent la même chose. Rien n'est stocké ici : tout vient des créations, des manuscrits et des tâches.
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { listCreations, posterUrl, mediaUrl } from "@/lib/api";
import { isOeuvre, stripHtml } from "@/lib/atelier";

export const useCreations = () => useQuery({ queryKey: ["creations"], queryFn: () => listCreations() }).data || [];
export const enCours = (items) => [...(items || [])].filter((i) => i.fields?.manuscrit && !i.fields?.template).sort((a, b) => String(b.updated_at || "").localeCompare(String(a.updated_at || "")));

// le même nom, à un accent ou une ponctuation près
const norm = (t) => String(t || "").toLocaleLowerCase("fr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\d]+/gu, " ").trim();
const plein = (s) => stripHtml(s?.content || "").trim().length > 0;
// les chapitres d'un manuscrit : combien sont écrits, et lesquels attendent d'être publiés
export function chapitresDe(ms, scenes) {
  const L = []; let c = null;
  for (const n of ms?.fields?.manuscrit?.plan || []) { if (n.type === "chapter") { c = { id: n.id, titre: n.title || "Chapitre", publie: !!(n.published || n.published_j), ecrit: false }; L.push(c); } else if (c && n.type === "scene" && plein(scenes.get(n.id))) c.ecrit = true; }
  return L;
}
const MOT = { chapters: ["chapitre", "chapitres"], episodes: ["épisode", "épisodes"], album: ["titre", "titres"] };
export const motDe = (c, n = 1) => { const f = /pisode/i.test(c?.unit_label || "") ? MOT.episodes : MOT[c?.launch_type]; return f ? f[n > 1 ? 1 : 0] : ""; };
export const dateDe = (d, court) => new Date(d).toLocaleDateString("fr-FR", court ? { weekday: "short", day: "numeric", month: "short" } : { weekday: "long", day: "numeric", month: "long" });
export const heureDe = (d) => new Date(d).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", " h ");

// ce qui manque avant de montrer une œuvre : seulement l'essentiel (de quoi la voir, la reconnaître, la classer)
function manques(w) {
  const { c, chaps } = w; if (!c) return w.o ? [{ k: "page", t: "Préparer sa page" }] : [...(chaps.some((x) => x.ecrit) ? [] : [{ k: "manuscrit", t: "Écrire le premier chapitre" }]), { k: "page", t: "Préparer sa page" }];
  const R = []; const n = c.units_count ?? c.chapters_count ?? 0; const t = c.launch_type;
  if (["chapters", "episodes", "album"].includes(t) && !n) {
    if (w.ms && !chaps.some((x) => x.ecrit)) R.push({ k: "manuscrit", t: `Écrire le premier ${motDe(c) || "chapitre"}` });
    else if (w.ms) R.push({ k: "chapitre", t: `Y mettre le premier ${motDe(c) || "chapitre"}` });
    else R.push({ k: "content", t: `Ajouter le premier ${motDe(c)}` });
  }
  if (t === "film" && !c.film_url && !c.has_film) R.push({ k: "content", t: "Ajouter le film" });
  if (!c.has_poster) R.push({ k: "id", t: "Lui faire une affiche" });
  if (!c.tagline) R.push({ k: "id", t: "Écrire son accroche" });
  if (!c.rating) R.push({ k: "credits", t: "Dire à partir de quel âge" });
  return R;
}
const parDate = (a, b) => String(a.due || "9").localeCompare(String(b.due || "9"));
// les choses à faire d'une œuvre : reliées à elle, ou rangées sous son nom
const dElle = (t, titre, ids) => (t.item_id ? ids.includes(t.item_id) : !!t.group && norm(t.group) === norm(titre));
export const tachesDe = (at, titre, ids) => (at.tasks || []).filter((t) => !t.done && dElle(t, titre, ids.filter(Boolean))).sort(parDate);
export function oeuvresDe(at, cr) {
  const items = at.items || [], sc = new Map((at.allItems || items).filter((i) => i.kind === "scene").map((i) => [i.id, i]));
  const O = items.filter((i) => isOeuvre(i) && !i.fields?.template), M = enCours(items); const T = at.tasks || []; const pris = new Set(); const W = [];
  const ajoute = (c, o, ms) => {
    const ids = [o?.id, ms?.id].filter(Boolean); const titre = c?.title || o?.title || ms?.title || "Sans titre";
    const taches = T.filter((t) => dElle(t, titre, ids)); taches.forEach((t) => pris.add(t.id));
    const w = { id: c?.id || o?.id || ms?.id, titre, c, o, ms, chaps: ms ? chapitresDe(ms, sc) : [], taches: taches.filter((t) => !t.done).sort(parDate) };
    const nr = c?.next_release?.at; const avenir = !!c && !c.brouillon && (c.category === "avenir" || c.coming_soon);
    w.etat = !c || (c.brouillon && !c.sort_le) ? "cours" : c.brouillon || avenir ? "prevu" : "ligne"; w.avenir = avenir;
    w.date = c?.brouillon ? c.sort_le || "" : nr && new Date(nr) > new Date() ? nr : "";
    w.prets = w.etat === "ligne" ? w.chaps.filter((x) => x.ecrit && !x.publie) : [];
    w.reste = w.etat === "ligne" || avenir ? [] : manques(w);
    const sien = [o?.image, ms?.image].find((x) => x && !/\/creations\/[^/]+\/poster/.test(x)); // (l'adresse d'une affiche qui n'existe pas encore n'est pas une image)
    w.im = c?.has_poster ? posterUrl(c.id, c.updated_at, 480) : sien ? mediaUrl(sien) : "";
    w.maj = String(c?.updated_at || o?.updated_at || ms?.updated_at || ""); W.push(w);
  };
  const oPris = new Set(), mPris = new Set();
  // une fiche ou un manuscrit du même nom, jamais reliés, sont la même œuvre : une seule affiche pour l'artiste
  const ids = new Set(cr.map((c) => c.id)); const seul = (v) => !v || !ids.has(v); const meme = (x, c) => norm(c.title) && norm(x.title) === norm(c.title);
  cr.forEach((c) => { const fo = O.filter((x) => !oPris.has(x.id) && (x.fields?.creation_id === c.id || (seul(x.fields?.creation_id) && meme(x, c)))), fm = M.filter((x) => !mPris.has(x.id) && (x.fields.manuscrit.creation_id === c.id || (seul(x.fields.manuscrit.creation_id) && meme(x, c))));
    fo.forEach((x) => oPris.add(x.id)); fm.forEach((x) => mPris.add(x.id)); ajoute(c, fo.find((x) => x.fields?.creation_id === c.id) || fo[0], fm.find((x) => x.fields.manuscrit.creation_id === c.id) || fm[0]); });
  // une œuvre ou un manuscrit reliés à une création qui n'est plus là restent visibles : ils n'ont simplement plus de page
  O.forEach((o) => { if (oPris.has(o.id)) return; O.filter((x) => x === o || (norm(o.title) && norm(x.title) === norm(o.title))).forEach((x) => oPris.add(x.id)); const ms = M.find((x) => !mPris.has(x.id) && norm(o.title) && norm(x.title) === norm(o.title)); if (ms) mPris.add(ms.id); ajoute(null, o, ms); });
  M.filter((m) => !mPris.has(m.id)).forEach((m) => ajoute(null, null, m));
  return { W, libres: T.filter((t) => !t.done && !pris.has(t.id)).sort(parDate) };
}
export function useOeuvres(at) { const cr = useCreations(); return useMemo(() => oeuvresDe(at, cr), [at.items, at.allItems, at.tasks, cr]); } // eslint-disable-line react-hooks/exhaustive-deps

// une seule phrase par œuvre : la prochaine chose à faire, ou ce qui arrive
export function suiteDe(w) {
  const { c } = w;
  if (w.etat === "ligne") {
    if (w.prets.length) return w.prets.length > 1 ? `${w.prets.length} chapitres prêts` : `${w.prets[0].titre} est prêt`;
    if (w.date) { const r = c.next_release; const m = { chapter: "Chapitre", episode: "Épisode", track: "Titre" }[r.unit]; return `${m && r.index ? `${m} ${r.index}` : r.title || "Suite"}, ${dateDe(w.date, true)}`; }
    if (w.taches[0]) return w.taches[0].title;
    const n = c.units_count ?? c.chapters_count ?? 0; return n && motDe(c) ? `${n} ${motDe(c, n)}` : "En ligne";
  }
  if (w.avenir) return [c.release_month, c.release_year].filter(Boolean).join(" ") || "Annoncée";
  if (w.date) return `${dateDe(w.date, true)}, ${heureDe(w.date)}`;
  return w.reste[0]?.t || w.taches[0]?.title || "Prête à sortir";
}
