// L'accueil composé par l'artiste (31 déc. 2026, Brichel) : ce qu'il montre, dans quel ordre, en cartes ou en objets. Le style, lui, vient toujours du thème.
// Rangé à côté des thèmes, sous la clé « accueil » : lu en même temps qu'eux, gardé sur l'appareil, donc là dès le premier affichage ; le serveur ne change pas.
import { useMemo, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { poserDoc, docDe, useThemeState } from "@/lib/themeStore";
import { BLOCS, blocOf, figee } from "@/lib/blocs";
import { cleSortie, quoiSortie } from "@/lib/sorties";

const CLE = "accueil";
// Ce qu'on montre et la manière de le montrer ne dépendent plus l'un de l'autre (1er janv. 2027, Brichel) : tout présentoir va avec n'importe quelles œuvres, en cartes ou en objets. Seule la tranche demande un objet.
const COMMUNS = [["face", "De face", 1], ["numeros", "Les chiffres", 2], ["comptoir", "Sur l'estrade", 1], ["vitrine", "Les vitrines", 1], ["constellation", "Constellation", 3], ["eventail", "En éventail", 3], ["paysage", "Paysage", 1], ["grand", "Grand écran", 1], ["liste", "La liste", 1]];
export const DISPO = { cartes: COMMUNS, objets: [COMMUNS[0], ["tranche", "Sur la tranche", 3], ...COMMUNS.slice(1)] };
export const dispoDe = (r) => DISPO[r.o ? "objets" : "cartes"];
// « Paysage » est un format de carte, pas une façon de poser : il se choisit dans « Le format »
export const posesDe = (r) => dispoDe(r).filter(([k]) => r.o || k !== "paysage");
// ce qu'une rangée montre : la question, séparée du reste
export const SOURCES = [["tout", "Mes œuvres", "Toutes, dans ton ordre"], ["g", "Un genre", "Films, livres, séries…"], ["w", "Mon choix", "Celles que tu choisis"], ["d", "Dernières sorties", "Les plus récentes"], ["reprendre", "Reprendre", "Là où le visiteur s'est arrêté"], ["coeurs", "Coups de cœur", "Ce que le visiteur a aimé"]];
export const sourceDe = (s = {}) => (s.r === "nouveautes" || s.u ? "d" : s.r || (s.w ? "w" : s.d ? "d" : s.g ? "g" : "tout"));
// les rangées du visiteur (1er janv. 2027, Brichel) : reprendre, ses coups de cœur, ce qui vient de sortir. Elles remplacent « Ta pile » et les chiffres.
export const PERSO = { reprendre: ["Reprendre", "続", "Là où le visiteur s'est arrêté"], coeurs: ["Coups de cœur", "愛", "Ce qu'il a aimé ou mis de côté"], nouveautes: ["Nouveautés", "新", "Ce qui vient de sortir, tout seul"] };
// chacune son présentoir : elles ne se confondent jamais avec les étagères
export const MODELE_PERSO = { reprendre: { o: 1, v: "comptoir" }, coeurs: { o: 1, v: "vitrine" }, nouveautes: { o: 0, v: "numeros" } };
const DES_PERSO = Object.keys(PERSO).map((k) => ({ id: "p_" + k, s: { r: k }, ...MODELE_PERSO[k] }));
export const poseDe = (v) => ({ eventail: "eventail", tranche: "tranches" })[v] || "droites";
export const vraieDispo = (r, n) => { const x = dispoDe(r).find(([k]) => k === r.v); return x && n >= x[2] ? r.v : "face"; };

// les œuvres d'une rangée : un choix à soi, les dernières, un genre, ou tout
const quand = (x) => x.it.sorti_le || x.it.created_at || "";
export function oeuvresDe(r, rayons, toutes, perso) {
  const s = r.s || {}; if (s.r) return perso?.[s.r] || []; if (s.w) return s.w.map((id) => toutes.find((x) => x.id === id)).filter(Boolean);
  if (s.u) return s.u.map((u) => { const x = toutes.find((y) => y.id === u.id); return x && { ...x, u, cle: cleSortie(u), sub: u.unit === "oeuvre" ? x.sub : quoiSortie({ ...u, n: 1 }) }; }).filter(Boolean); // des sorties choisies une par une : une œuvre, un chapitre, un épisode, un titre
  const L = s.g ? rayons.find((k) => k.key === s.g)?.list || [] : toutes; return s.d ? [...L].sort((a, b) => (quand(a) < quand(b) ? 1 : -1)).slice(0, s.d) : L;
}
export function nomDe(r, rayons, n) {
  if (r.t) return r.t; if (PERSO[r.s?.r]) return PERSO[r.s.r][0]; const s = r.s || {}, g = s.g && rayons.find((k) => k.key === s.g)?.label;
  if (s.u) return n === 1 ? "Vient de sortir" : "Mes dernières sorties";
  if (s.d) return s.d === 1 ? (g ? `${g}, ma dernière sortie` : "Vient de sortir") : g ? `${g}, mes dernières sorties` : "Mes dernières sorties";
  if (s.w) return n === 1 ? "À l'affiche" : "Mon choix"; return g || "Toutes mes œuvres";
}
export const kanjiDe = (r, rayons) => (PERSO[r.s?.r] ? PERSO[r.s.r][1] : r.s?.g ? rayons.find((k) => k.key === r.s.g)?.kanji : r.s?.d || r.s?.u ? "新" : r.s?.w ? "選" : "全") || "全";

// tant que l'artiste n'a rien composé, l'accueil reste celui qu'il avait : sa vue de l'Explorer et ses trois genres
export function rangeesDepart({ vue, montres, objets, look }) {
  const o = objets ? 1 : 0, p = objets ? look.objet.poseo : look.carte.pose;
  if (vue === "ecran") return [{ id: "tout", s: {}, o, v: "grand" }]; if (vue === "carte") return [{ id: "tout", s: {}, o: 0, v: "constellation" }];
  const v = vue === "paysage" ? "paysage" : o ? (p === "tranches" ? "tranche" : "face") : p === "eventail" ? "eventail" : "face";
  return montres.map((g) => ({ id: "g_" + g.key, s: { g: g.key }, o, v }));
}
// Les types de fiche (1er janv. 2027, Brichel : « il y en a qui ne sont pas du tout kanji »)
export const FICHES = [["origine", "Nexus", "Son image en fond, son kanji en filigrane"], ["cinema", "Cinéma", "L'image remplit tout, le titre dessus"], ["affiche", "Affiche", "L'affiche, l'œuvre en fond"], ["image", "Grande image", "Son image en haut, d'un bord à l'autre"], ["sobre", "Sobre", "Le fond du thème, rien derrière"], ["objet", "Objet", "L'œuvre en volume, à tourner du doigt"], ["vitrine", "Vitrine", "Elle tourne seule sur son socle"], ["kanji", "Kanji", "Son kanji plein, en couleur"], ["papier", "Papier", "Une page claire, à l'encre"]];
const propre = (L) => (Array.isArray(L) ? L.filter((r) => r && r.id && r.s && typeof r.s === "object").slice(0, 40) : null);
export function useAccueil() { const { docs } = useThemeState(); return useMemo(() => { const d = docs.find((x) => x.key === CLE) || {}; return { rangees: propre(d.rangees), blocs: d.blocs?.order ? d.blocs : null, sorties: d.sorties === 0 || d.sorties === 1 ? d.sorties : null, page: Array.isArray(d.page) ? d.page.filter((k) => typeof k === "string").slice(0, 80) : null, fiche: d.fiche === "plein" ? "plein" : "page", ftype: FICHES.some(([k]) => k === d.ftype) ? d.ftype : "origine", hab: d.hab || {}, mod: d.mod || {}, style: d.style || null, notes: d.notes || {}, sout: d.sout || {}, ombre: !!d.ombre, avantT: !!d.avantT }; }, [docs]); }
// le bloc lui-même (fond, titre, place…) : ce que l'artiste a réglé pour tous, puis pour celui-ci ; sans rien, celui du thème
export const habDe = (acc, k) => ({ ...(acc.hab.tous || {}), ...(acc.hab[k] || {}) });
export const regleBloc = (k, p) => { const H = docDe(CLE)?.hab || {}; garder({ page: VU.page, rangees: VU.rangees, hab: k === "tous" ? Object.fromEntries([["tous", { ...H.tous, ...p }], ...Object.entries(H).filter(([x]) => x !== "tous").map(([x, h]) => [x, Object.fromEntries(Object.entries(h).filter(([y]) => !(y in p)))])]) : { ...H, [k]: { ...H[k], ...p } } }); };
const PAGE = { rangees: null, blocs: null, sorties: null, page: null, mod: {}, style: null, hab: {}, garde: null };
// « Garder ma page » : elle reste telle quelle sous un autre thème. « Celle du thème » : la tienne est mise de côté, on y revient quand on veut.
export const garderMaPage = (look, cle) => garder({ garde: docDe(CLE)?.garde || figee(look, cle) });
export const depuisLeTheme = (look, cle) => { const d = docDe(CLE) || {}; garder({ ...PAGE, avantT: { ...Object.fromEntries(Object.entries(PAGE).map(([k, v]) => [k, d[k] ?? v])), garde: d.garde || (look ? figee(look, cle) : null) } }); };
export const revenirAMaPage = () => { const a = docDe(CLE)?.avantT; if (a) garder({ ...a, avantT: null }); };
// Texte et image, et les mots du soutien (1er janv. 2027, Brichel)
// un texte écrit prend le fond des autres blocs du thème : il se lit sur n'importe quel décor
export const fondNote = (b) => { const fond = b.hab.vision?.fond || b.hab.explorer?.fond; return fond ? { fond } : {}; };
export const estNote = (k) => k.startsWith("t:");
export const SOUTIEN_DIT = { t: "Fais vivre \nla station", x: "Ton soutien ne finance pas une plateforme. Il finance la suite : les prochaines œuvres, les chapitres à venir, et le temps de créer librement.", b: "Soutiens la station" };
export const LIENS = [["", "Aucun", ""], ["soutien", "Soutenir", "Me soutenir"], ["journal", "Journal", "Lire le journal"], ["a-propos", "À propos", "Me découvrir"], ["planning", "Planning", "Voir ce qui arrive"], ["travailler", "Travailler avec moi", "Travailler avec moi"], ["url", "Une adresse", "Voir"]];
export const ecrisNote = (k, p) => { const N = docDe(CLE)?.notes || {}; garder({ notes: { ...N, [k]: { ...N[k], ...p } } }); };
export const ecrisSoutien = (p) => garder({ sout: { ...(docDe(CLE)?.sout || {}), ...p } });
// l'ordre des blocs : celui de Composer s'il existe, sinon celui du thème
export function blocsAccueil(blocs0, acc) {
  const blocs = { ...blocs0, hab: Object.fromEntries([...Object.entries(blocs0.hab), ...(acc.page || []).filter(estNote).map((k) => [k, fondNote(blocs0)])].map(([k, h]) => [k, { ...h, ...habDe(acc, k) }])), v: { ...blocs0.v, ...Object.fromEntries(Object.entries(acc.mod).filter(([k, v]) => blocOf(k)?.v.some(([x]) => x === v))) } };
  if (!acc.blocs) return blocs; const connus = acc.blocs.order.filter((k) => blocOf(k)), neufs = BLOCS.filter((b) => !connus.includes(b.key));
  return { ...blocs, order: [...connus, ...neufs.map((b) => b.key)], off: new Set([...(acc.blocs.off || []), ...neufs.filter((b) => b.off).map((b) => b.key)]) };
}

// Une seule liste pour toute la page : les blocs et les rangées (« r:… ») à la suite, pour glisser n'importe quoi entre deux rangées.
export const estRangee = (k) => k.startsWith("r:"), idDe = (k) => k.slice(2);
export function pageDe(blocs, acc, depart) {
  const genres = acc.rangees || depart, R = acc.page ? genres : [...DES_PERSO.filter((p) => !genres.some((r) => r.s.r === p.s.r)), ...genres], rang = R.map((r) => "r:" + r.id);
  if (acc.page) { const P = [...new Set(acc.page)].filter((k) => (estRangee(k) ? R.some((r) => r.id === idDe(k)) : blocOf(k))); const perdues = rang.filter((k) => !P.includes(k)); return { page: [...P, ...perdues], rangees: R }; }
  const P = blocs.order.filter((k) => k !== "sorties" && k !== "rapide" && (k === "explorer" || !blocs.off.has(k))), i = P.indexOf("explorer"); P.splice(i < 0 ? P.length : i, i < 0 ? 0 : 1, ...rang); return { page: P, rangees: R };
}
let VU = { page: [], rangees: [] }; export const pageVue = (p) => { VU = p; }; // ce que l'accueil montre : le départ de toute modification
const ecris = (page, rangees = VU.rangees) => garder({ page, rangees: rangees.filter((r) => page.includes("r:" + r.id)) });
export const deplace = (k, d) => { const P = [...VU.page], i = P.indexOf(k), j = i + d; if (i < 0 || j < 0 || j >= P.length) return; [P[i], P[j]] = [P[j], P[i]]; ecris(P); };
export const enleve = (k) => { const { page, rangees } = VU; ecris(page.filter((x) => x !== k)); return () => garder({ page, rangees }); };
export const glisse = (i, k, r) => { const j = VU.page.indexOf(k), P = VU.page.filter((x) => x !== k); P.splice(Math.min(j >= 0 && j < i ? i - 1 : i, P.length), 0, k); ecris(P, r ? [...VU.rangees.filter((x) => x.id !== r.id), r] : VU.rangees); };
export const changeRangee = (id, p) => garder({ page: VU.page, rangees: VU.rangees.map((r) => (r.id === id ? { ...r, ...p } : r)) });

// le modèle d'un bloc (sans choix : celui du thème), et le style des rangées
// le format des cartes d'une rangée : debout, carré ou paysage
export const formatRangee = (id, f) => { const H = docDe(CLE)?.hab || {}, k = "r:" + id; garder({ page: VU.page, rangees: VU.rangees.map((r) => (r.id === id ? { ...r, v: f === "paysage" ? "paysage" : "face" } : r)), hab: { ...H, [k]: { ...H[k], fo: f === "carre" ? "carre" : "" } } }); };
export const modele = (k, v) => garder({ mod: { ...(docDe(CLE)?.mod || {}), [k]: v } });
export const stylePartout = (st) => garder({ style: st, page: VU.page, rangees: VU.rangees.map(({ st: _, ...r }) => r) });

// écrire : tout de suite à l'écran, puis au serveur dès que la main s'arrête.
// Un serveur qui tarde ne fait plus rien perdre (2 janv. 2027, Brichel : « j'ai souvent le même message ») : ce qui n'est pas parti reste sur l'appareil
// et repart tout seul, jusqu'à ce qu'il soit reçu. On ne le dit que si ça dure, une fois, et on dit quand c'est gardé.
const AGARDER = "nx-accueil-a-garder"; let attente = 0, envoi = false, rate = 0, dit = false;
let partis = []; // les versions déjà parties : si l'une est arrivée sans qu'on le sache, on la reconnaît
const retenir = (d) => { try { if (d) localStorage.setItem(AGARDER, JSON.stringify({ d, partis })); else localStorage.removeItem(AGARDER); } catch (_) { /* appareil plein : l'envoi suffit */ } };
const plusTard = (ms) => { clearTimeout(attente); attente = setTimeout(envoyer, ms); };
async function envoyer() {
  clearTimeout(attente); attente = 0; if (envoi) return; const d = docDe(CLE); if (!d) return; envoi = true;
  if (d.rev && !partis.includes(d.rev)) { partis = [...partis, d.rev].slice(-12); retenir(d); }
  try {
    const r = (await api.put(`/admin/themes/${CLE}`, d, { timeout: 45000 })).data; rate = 0; envoi = false;
    const n = docDe(CLE), suite = n && n.rev !== d.rev; if (n && r?.updated_at) { const m = { ...n, updated_at: r.updated_at }; poserDoc(m); if (suite) retenir(m); }
    if (suite) { plusTard(50); return; } // on a continué à régler pendant l'envoi
    partis = []; retenir(null); if (dit) { dit = false; toast.success("Ton accueil est gardé.", { id: "nx-accueil" }); }
  } catch (e) {
    envoi = false; rate += 1; const st = e?.response?.status;
    if (st === 401 || st === 403) { if (!dit) { dit = true; toast.error("Ta session est fermée : reconnecte-toi, tes réglages t'attendent sur cet appareil.", { id: "nx-accueil" }); } return; }
    if (rate >= 3 && !dit) { dit = true; toast("Ta Station tarde à répondre. Tes réglages sont sur cet appareil et partiront tout seuls.", { id: "nx-accueil", duration: 6000 }); }
    plusTard(Math.min(60000, 2000 * 2 ** (rate - 1)));
  }
}
export function garder(p) { const d = { rangees: null, blocs: null, sorties: null, ...(docDe(CLE) || {}), ...p, key: CLE, enabled: true, public: true, rev: Math.random().toString(36).slice(2, 10) }; poserDoc(d); retenir(d); if (!envoi) plusTard(600); }
// l'artiste rouvre sa Station : ce qui n'était pas parti repart. Les thèmes viennent d'être lus (loadThemes) ; le brouillon de cet appareil passe devant s'il est parti de la même version.
export function reprendreAccueil() {
  let g = null; try { g = JSON.parse(localStorage.getItem(AGARDER)); } catch (_) { /* rien */ } const d = g?.d; if (!d) return; partis = g.partis || [];
  const s = docDe(CLE); if (s && s.updated_at && d.updated_at !== s.updated_at && !partis.includes(s.rev)) { retenir(null); return; } // modifié ailleurs depuis : la version du serveur gagne
  poserDoc(d); plusTard(300);
}
if (typeof window !== "undefined") { window.addEventListener("pagehide", () => { if (attente) envoyer(); }); window.addEventListener("online", () => { if (attente) envoyer(); }); }

// l'état de Composer : ouvert ou non, la rangée qu'on règle et l'étape
let C = { on: false, sel: "", et: 0, avant: null, otee: null }; const S = new Set();
export const useCompo = () => useSyncExternalStore((f) => { S.add(f); return () => S.delete(f); }, () => C);
export const compo = (p) => { C = { ...C, ...p }; const h = document.documentElement; if (p.sel !== undefined && p.sel !== "b:une") C.depart = null; if (C.on) h.dataset.compo = C.sel ? "panneau" : "oui"; else delete h.dataset.compo; S.forEach((f) => f()); };
export const ouvrirCompo = () => { const d = docDe(CLE) || {}; compo({ on: true, sel: "", et: 0, otee: null, avant: { rangees: d.rangees || null, blocs: d.blocs || null, sorties: d.sorties ?? null, page: d.page || null, fiche: d.fiche || null, ftype: d.ftype || null, hab: d.hab || null, mod: d.mod || null, style: d.style || null, notes: d.notes || null, sout: d.sout || null, ombre: d.ombre ? 1 : 0, garde: d.garde || null, avantT: d.avantT || null } }); };
export const annulerCompo = () => { if (C.avant) garder(C.avant); compo({ on: false, sel: "", otee: null }); };
