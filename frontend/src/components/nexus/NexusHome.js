import { lireUne, largeDe } from "@/lib/une";
import { openJaquette } from "@/components/nexus/JaquetteHost";
import { copierTexte } from "@/lib/copier";
import { editUnivers } from "@/components/nexus/UniversHost";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLaunchSync } from "@/lib/launchSound";
import { useJaqDefault, mergeJaq, edOfIt, kindOfCreation, FORMAT_KEYS } from "@/lib/jaquette";
import { useNavigate } from "react-router-dom";
import { IoColorPaletteOutline, IoPlay, IoMusicalNotes, IoLinkOutline, IoDocumentTextOutline, IoArrowUndo, IoCreateOutline, IoStar, IoStarOutline, IoBookmark, IoBookmarkOutline } from "react-icons/io5";
import { toast } from "sonner";
import { raison } from "@/lib/raison";
import { posterUrl, updateCreation, listJournal } from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";
import { useApp } from "@/context/AppContext";
import { Nexus, useObjets } from "./Explorer";
import { quoiSortie, ilYa, ouvrirSortie } from "@/lib/sorties";
import PageOeuvre from "./PageOeuvre";
import { ContextMenuHost, pressMenu } from "@/components/atelier/ContextMenu";
import "@/components/atelier/alexandrie.css";
import "@/components/nexus/nexus.css";
import { urlIci } from "@/lib/station";

// L'objet qui porte une œuvre : un livre pour ce qui se lit, une cassette pour ce qui se regarde ou se joue, un vinyle pour ce qui s'écoute.
export const fmtOfCreation = (it, catLabel = "") => {
  if (FORMAT_KEYS.includes(it.jaquette?.format)) return it.jaquette.format; // choisi dans Jaquette et reliure
  if (FORMAT_KEYS.includes(it.object_format)) return it.object_format; // choisi dans l'éditeur
  if (it.launch_type === "album" || /musi|son|album|audio|disque|ost/i.test(`${it.category} ${catLabel}`)) return "vinyle";
  if (["episodes", "film", "game"].includes(it.launch_type)) return "vhs";
  return "livre";
};
const readJ = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (_) { return null; } };

// Où le visiteur en est : chapitre en cours, dernier épisode vu.
function progressOf(it) {
  if (it.launch_type === "chapters" && (it.chapters?.length || it.chapters_count)) { // la liste de l'accueil arrive sans les chapitres, seulement leur nombre
    const p = readJ("sx_progress_" + it.id); if (!p) return null;
    const n = it.chapters?.length || it.chapters_count; const i = Math.min(p.chapter || 0, n - 1);
    return { label: `Chapitre ${i + 1}/${n}`, ratio: (i + (p.ratio || 0)) / n, resume: true };
  }
  if (it.launch_type === "episodes" && it.episodes?.length) {
    const last = readJ("sx_eplast_" + it.id); if (last == null) return null;
    const n = it.episodes.length; const i = Math.min(Number(last) + 1, n - 1);
    return { label: `Épisode ${i + 1}/${n}`, ratio: (Number(last) + 1) / n };
  }
  return null;
}

// Ce que l'accueil Nexus partage avec ses rangées (1er janv. 2027) : les œuvres, leurs images, où en est le visiteur, et la fiche qui s'ouvre par-dessus.
// Toucher une œuvre ouvre toujours sa fiche ; c'est elle qui propose Reprendre et Lancer.
export default function NexusHome({ all = [], cats = [], settings, sorties = [], fiche = "page", ftype = "origine", onChercher, onEditItem, onFeature, isFeatured, children }) {
  useLaunchSync();
  const nav = useNavigate();
  const { sfx, playAmbient, isAdmin, favorites = [], wishlist = [], toggleWish, isWished } = useApp();
  const qc = useQueryClient();
  const [vise, setVise] = useState(null); // le chapitre ou l'épisode que la rangée montrait
  const [sel, setSel] = useState(null);       // œuvre choisie : sa notice est ouverte
  const catOf = useMemo(() => Object.fromEntries(cats.map((c) => [c.key, c])), [cats]);
  const sortedCats = useMemo(() => [...cats].sort((a, b) => (a.order || 0) - (b.order || 0)), [cats]);

  const jd = useJaqDefault();
  const books = useMemo(() => { const une = lireUne(settings); return [...all].sort((a, b) => (a.order || 0) - (b.order || 0)).map((it, i) => {
    const c = catOf[it.category];
    return { id: it.id, it, title: it.title || "Sans titre", sub: it.tagline || "", format: fmtOfCreation(it, c?.label), emblem: it.kanji || c?.kanji || "核", cote: `SN-${String(i + 1).padStart(3, "0")}`, roomLabel: c?.label || "Station", house: "STATION NEXUS", up: it.category === "avenir", kind: kindOfCreation(it, fmtOfCreation(it, c?.label)), spine: mergeJaq(jd, it.jaquette), ...edOfIt(it, jd), ...largeDe(it, une) };
  }); }, [all, catOf, jd, settings]);
  const covers = useMemo(() => Object.fromEntries(all.filter((x) => x.has_poster).map((x) => [x.id, posterUrl(x.id, x.updated_at, 480)])), [all]);
    const shelves = useMemo(() => sortedCats.map((c) => ({ ...c, list: books.filter((x) => x.it.category === c.key) })).filter((s) => s.list.length), [sortedCats, books]);

  const quick = useMemo(() => {
    const byId = Object.fromEntries(books.map((x) => [x.id, x]));
    const vus = readJ("sx_recent") || [], rang = (id) => { const i = vus.indexOf(id); return i < 0 ? 99 : i; };
    return books.filter((x) => progressOf(x.it)).map((x) => x.id).sort((a, b) => rang(a) - rang(b)).map((id) => byId[id]).slice(0, 12); // seulement ce qui est commencé, le dernier ouvert d'abord
  }, [books]);

  // Coups de cœur : les œuvres marquées d'un cœur, de la plus récente à la plus ancienne
  const favs = useMemo(() => { const byId = Object.fromEntries(books.map((x) => [x.id, x])); return [...favorites].reverse().map((id) => byId[id]).filter(Boolean); }, [books, favorites]);
  // Ma liste : les œuvres attendues ; une nouvelle du journal de bord (publiée après l'ajout) les marque « NOUVEAU »
  const wished = useMemo(() => { const byId = Object.fromEntries(books.map((x) => [x.id, x])); return [...wishlist].reverse().map((id) => byId[id]).filter(Boolean); }, [books, wishlist]);
  const [news, setNews] = useState({}); // id → dernière entrée nouvelle
  useEffect(() => {
    if (!wishlist.length) return undefined; let alive = true;
    listJournal({ limit: 60 }).then((d) => {
      if (!alive) return; const list = Array.isArray(d) ? d : d?.items || d?.entries || [];
      let seen = {}; try { seen = JSON.parse(localStorage.getItem("sx_wish_seen") || "{}"); } catch (_) { /* rien */ }
      const out = {};
      list.filter((e) => e.published !== false && wishlist.includes(e.creation_id)).forEach((e) => { const at = e.created_at || e.date || ""; if (at > (seen[e.creation_id] || "") && (!out[e.creation_id] || at > (out[e.creation_id].created_at || out[e.creation_id].date || ""))) out[e.creation_id] = e; });
      setNews(out);
      const ids = Object.keys(out); if (!ids.length) return;
      const first = out[ids[0]]; const w = books.find((x) => x.id === ids[0]);
      toast(`Du nouveau sur ${w?.title || "une œuvre de ta liste"}`, { description: first.title || "Une nouvelle page du journal de bord", action: { label: "Lire", onClick: () => { markSeen(ids[0]); nav(`/journal/${first.id}`); } }, duration: 9000 });
    }).catch(() => {});
    return () => { alive = false; };
  }, [wishlist.join(","), books.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const markSeen = (id) => { try { const seen = JSON.parse(localStorage.getItem("sx_wish_seen") || "{}"); seen[id] = new Date().toISOString(); localStorage.setItem("sx_wish_seen", JSON.stringify(seen)); } catch (_) { /* rien */ } setNews((n) => { const m = { ...n }; delete m[id]; return m; }); };
  const cur = sel && books.find((x) => x.id === sel);
  const objets = useObjets(settings);
  const pick = (id, u) => { sfx?.("nav"); setVise(u && u.unit !== "oeuvre" ? u : null); setSel(id); if (news[id]) markSeen(id); };
  // Seul l'accès rapide reprend la lecture ; partout ailleurs (rayons, carte, arcade) on entre dans l'univers, sur son accueil.
  // Le lancement (l'objet qui s'ouvre, puis l'entrée dans le monde) est celui de toute la Station : LaunchHost.
  const start = useCallback((x, quick = false) => { if (!x) return; window.dispatchEvent(new CustomEvent("nx-start", { detail: { id: x.id, quick } })); }, []);

  const menuFor = (x) => () => ({ title: x.title, entries: [
    { label: "Lancer", icon: <IoPlay size={14} />, onClick: () => start(x) },
    { label: "En savoir plus", icon: <IoDocumentTextOutline size={14} />, onClick: () => pick(x.id) },
    toggleWish && (x.up || isWished?.(x.id)) && { label: isWished?.(x.id) ? "Retirer de ma liste" : "Ajouter à ma liste", icon: isWished?.(x.id) ? <IoBookmark size={14} /> : <IoBookmarkOutline size={14} />, onClick: () => { toggleWish(x.id); toast.success(isWished?.(x.id) ? "Retirée de ta liste" : "Ajoutée à ta liste : tu seras prévenu des nouvelles du journal de bord"); } },
    playAmbient && { label: "Écouter l'ambiance", icon: <IoMusicalNotes size={14} />, onClick: () => playAmbient(x.id) },
    isAdmin && x.it && onEditItem && "-",
    isAdmin && x.it && { label: "Jaquette et reliure…", icon: <IoColorPaletteOutline size={14} />, onClick: () => onEditItem ? onEditItem(x.it, "objet") : openJaquette({ id: x.id, b: x, cover: covers[x.id] }) },
    isAdmin && x.it && onEditItem && { label: "Modifier la création", icon: <IoCreateOutline size={14} />, onClick: () => onEditItem(x.it) },
    isAdmin && x.it && onEditItem && { label: "Crédits…", icon: <IoCreateOutline size={14} />, onClick: () => onEditItem(x.it, "credits") },
    isAdmin && x.it && { label: "Ranger dans un univers…", icon: <IoCreateOutline size={14} />, onClick: () => editUnivers({ ids: [x.id] }) },
    isAdmin && x.it && onFeature && { label: isFeatured?.(x.id) ? "Retirer de la une" : "Mettre à la une", icon: isFeatured?.(x.id) ? <IoStar size={14} /> : <IoStarOutline size={14} />, onClick: () => onFeature(x.it) },
    isAdmin && { label: "Mettre de face (en tête du rayon)", icon: <IoArrowUndo size={14} />, onClick: () => toFront(x) },
    "-",
    { label: "Copier le lien", icon: <IoLinkOutline size={14} />, onClick: () => { copierTexte(`${urlIci()}/oeuvre/${x.id}`).catch(() => {}); toast.success("Lien copié"); } },
  ] });

  // l'accueil ne se redessine pas quand une page s'ouvre par-dessus : ses gestes gardent la même identité
  const vif = useRef({}); vif.current = { menuFor, pick, start }; const menuS = useCallback((x) => () => vif.current.menuFor(x)(), []), ouvreS = useCallback((x) => vif.current.pick(x.id, x.u), []), sortieS = useCallback((x) => ouvrirSortie({ ...x.u, id: x.id }), []), lanceS = useCallback((x, vite) => vif.current.start(x, vite === true), []);

  // Reprendre, Coups de cœur (avec Ma liste), Nouveautés
  const neuves = useMemo(() => { const m = new Map(); sorties.forEach((x) => { if (!m.has(x.id)) m.set(x.id, x); }); return m; }, [sorties]);
  const perso = useMemo(() => { const byId = Object.fromEntries(books.map((x) => [x.id, x])); return { reprendre: quick, coeurs: [...favs, ...wished.filter((x) => !favs.includes(x))], nouveautes: [...neuves.keys()].map((id) => byId[id]).filter(Boolean).slice(0, 10) }; }, [books, quick, favs, wished, neuves]);
  const etat = useCallback((x, k) => { if (k === "reprendre") { const p = progressOf(x.it); return p ? { dit: p.label, ratio: p.ratio, va: () => lanceS(x, true) } : { dit: "" }; } if (k === "nouveautes") { const n = neuves.get(x.id); return { dit: !n ? "" : n.unit === "oeuvre" ? ilYa(n.at) : quoiSortie(n) }; } const nv = news[x.id]; return { dit: nv ? `Nouveau : ${nv.title || "le journal de bord"}` : favorites.includes(x.id) ? x.roomLabel : "Dans ta liste", genre: !nv }; }, [neuves, news, favorites, lanceS]);

  // Admin : l'œuvre passe en tête de son rayon, donc de face (l'ordre est celui des créations, le même qu'en Classique)
  const toFront = async (x) => {
    const min = Math.min(...all.filter((c) => c.category === x.it.category).map((c) => c.order || 0));
    try { await updateCreation(x.id, { ...x.it, order: min - 1 }); await qc.invalidateQueries({ queryKey: ["creations"] }); toast.success(`« ${x.title} » est de face`); } catch (e) { toast.error("Impossible de changer l'ordre : " + raison(e)); }
  };

  const toutes = useMemo(() => shelves.flatMap((r) => r.list), [shelves]), chR = useRef(null); chR.current = onChercher; const chercher = useCallback(() => chR.current?.(), []);
  const partage = useMemo(() => ({ rayons: shelves, toutes, perso, covers, objets, etat, admin: !!isAdmin, chercher, onOuvrir: ouvreS, onLancer: lanceS, onSortie: sortieS, menuFor: menuS }), [shelves, toutes, perso, covers, objets, etat, isAdmin, chercher, ouvreS, lanceS, menuS]);
  useEffect(() => { const f = (e) => { if (e.detail?.id) { setVise(null); setSel(e.detail.id); } }; window.addEventListener("nx-fiche", f); return () => window.removeEventListener("nx-fiche", f); }, []);
  return (<Nexus.Provider value={partage}>{children}
    {cur && <PageOeuvre key={cur.id} x={cur} vise={vise} cover={covers[cur.id]} plein={fiche === "plein"} type={ftype} objets={objets} progresDe={progressOf} onFermer={() => setSel(null)} onLancer={start} />}
    <ContextMenuHost /></Nexus.Provider>);
}
