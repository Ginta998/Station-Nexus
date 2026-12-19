import { openJaquette } from "@/components/nexus/JaquetteHost";
import { copierTexte } from "@/lib/copier";
import { CreditLine } from "@/components/nexus/Credits";
import { editUnivers } from "@/components/nexus/UniversHost";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLaunchSync } from "@/lib/launchSound";
import { useJaqDefault, mergeJaq, edOfIt, kindOfCreation, FORMAT_KEYS } from "@/lib/jaquette";
import { useNavigate } from "react-router-dom";
import { IoColorPaletteOutline, IoPlay, IoClose, IoMusicalNotes, IoLinkOutline, IoDocumentTextOutline, IoArrowUndo, IoCreateOutline, IoStar, IoStarOutline, IoBookmark, IoBookmarkOutline, IoArrowBack, IoArrowForward } from "react-icons/io5";
import { toast } from "sonner";
import { raison } from "@/lib/raison";
import { posterUrl, bgUrl, updateCreation, listJournal } from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";
import { useApp } from "@/context/AppContext";
import { Face, Rail } from "@/components/atelier/AlexCore";
import { ContextMenuHost, pressMenu } from "@/components/atelier/ContextMenu";
import Box3D from "@/components/nexus/Box3D";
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
const FMT_LABEL = { livre: "LIVRE", codex: "CODEX", vhs: "CASSETTE", vinyle: "DISQUE", bd: "BD", manga: "MANGA", tableau: "TABLEAU", cd: "CD" };
const UNIT = { chapters: "chapitre", episodes: "épisode" };
const readJ = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (_) { return null; } };

// Où le visiteur en est : chapitre en cours, dernier épisode vu.
function progressOf(it) {
  if (it.launch_type === "chapters" && it.chapters?.length) {
    const p = readJ("sx_progress_" + it.id); if (!p) return null;
    const n = it.chapters.length; const i = Math.min(p.chapter || 0, n - 1);
    return { label: `Chapitre ${i + 1} / ${n}`, ratio: (i + (p.ratio || 0)) / n, resume: true };
  }
  if (it.launch_type === "episodes" && it.episodes?.length) {
    const last = readJ("sx_eplast_" + it.id); if (last == null) return null;
    const n = it.episodes.length; const i = Math.min(Number(last) + 1, n - 1);
    return { label: `Épisode ${i + 1} / ${n}`, ratio: (Number(last) + 1) / n };
  }
  return null;
}

// Expérience Nexus : les créations en objets, avec les trois manières de regarder de l'accueil (rayons, carte, vitrine).
// La barre d'outils (recherche, thèmes, choix de la vue) est celle de l'accueil, passée telle quelle.
// Les étagères en cartes : la même étagère (rayon, flèches, clavier), mais chaque œuvre est une carte, son affiche en grand
const FMT_CARTE = { livre: "LIVRE", vhs: "VHS", vinyle: "VINYLE", cassette: "CASSETTE", jeu: "JEU", bd: "BD", manga: "MANGA" };
function CartesRail({ code, label, list, kanji, covers, selId, onSel, onOpen, menuFor }) {
  const rail = useRef(null); const k = list.findIndex((b) => b.id === selId);
  useEffect(() => { const box = rail.current; const el = box?.querySelector(".nx-carte.sel"); if (!el) return; box.scrollTo({ left: el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2, behavior: "smooth" }); }, [selId]);
  const move = (d) => { const x = list[Math.max(0, Math.min(list.length - 1, (k < 0 ? 0 : k) + d))]; if (x) onSel(x.id); };
  const page = (d) => rail.current?.scrollBy({ left: d * rail.current.clientWidth * 0.7, behavior: "smooth" });
  return (
    <div className="ax-rack nx-cartes">
      <span className="ax-rack-k" aria-hidden="true">{kanji}</span>
      <button className="ax-step l" onClick={() => (k < 0 ? page(-1) : move(-1))} aria-label="Précédent"><IoArrowBack size={17} /></button>
      <div className="nx-cartes-r" ref={rail} tabIndex={0} onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); move(1); } if (e.key === "ArrowLeft") { e.preventDefault(); move(-1); } if (e.key === "Enter" && k >= 0) onOpen(list[k]); }}>
        {list.map((b, i) => { const cv = covers[b.id]; const pm = menuFor ? pressMenu(menuFor(b)) : {};
          return (
            <button key={b.id} type="button" className={"nx-carte" + (i === k ? " sel" : "") + (cv ? "" : " nu") + (b.up ? " up" : "")} style={{ "--i": i }} onClick={() => onOpen(b)} {...pm} data-testid={`nx-carte-${b.id}`} aria-label={b.title}>
              <span className="nx-carte-img">{cv ? <img src={cv} alt="" loading="lazy" draggable={false} /> : <b aria-hidden="true">{b.emblem}</b>}
                <i className="mono">{b.cote}</i><em className="mono">{b.up ? "À PARAÎTRE" : (FMT_CARTE[b.format] || String(b.format || "").toUpperCase())}</em></span>
              <span className="nx-carte-tx"><strong>{b.title}</strong><small className="mono">{String(b.roomLabel || "").toUpperCase()}{b.sub ? " · " + b.sub : ""}</small></span>
            </button>); })}
      </div>
      <button className="ax-step r" onClick={() => (k < 0 ? page(1) : move(1))} aria-label="Suivant"><IoArrowForward size={17} /></button>
      <p className="ax-rack-tag mono"><b>{code}</b><span>{label}</span><i>{list.length} ŒUVRE{list.length > 1 ? "S" : ""}</i></p>
    </div>
  );
}

export default function NexusHome({ all = [], cats = [], settings, query = "", view = "rails", toolbar, onEditItem, onFeature, isFeatured, hideQuick = false }) {
  useLaunchSync();
  const nav = useNavigate();
  const { sfx, playAmbient, isAdmin, favorites = [], uiVolume = 0.6, muted, wishlist = [], toggleWish, isWished } = useApp();
  const qc = useQueryClient();
  const [sel, setSel] = useState(null);       // œuvre choisie : sa notice est ouverte
  const [mapCat, setMapCat] = useState("__all__");
  const [arcCat, setArcCat] = useState("__all__");
  const catOf = useMemo(() => Object.fromEntries(cats.map((c) => [c.key, c])), [cats]);
  const sortedCats = useMemo(() => [...cats].sort((a, b) => (a.order || 0) - (b.order || 0)), [cats]);

  const jd = useJaqDefault();
  const books = useMemo(() => [...all].sort((a, b) => (a.order || 0) - (b.order || 0)).map((it, i) => {
    const c = catOf[it.category];
    return { id: it.id, it, title: it.title || "Sans titre", sub: it.tagline || "", format: fmtOfCreation(it, c?.label), emblem: it.kanji || c?.kanji || "核", cote: `SN-${String(i + 1).padStart(3, "0")}`, roomLabel: c?.label || "Station", house: "STATION NEXUS", up: it.category === "avenir", kind: kindOfCreation(it, fmtOfCreation(it, c?.label)), spine: mergeJaq(jd, it.jaquette), ...edOfIt(it, jd) };
  }), [all, catOf, jd]);
  const covers = useMemo(() => Object.fromEntries(all.filter((x) => x.has_poster).map((x) => [x.id, posterUrl(x.id, x.updated_at, 480)])), [all]);
  const shown = useMemo(() => { const s = query.trim().toLowerCase(); return s ? books.filter(({ it }) => `${it.title} ${it.tagline || ""} ${it.synopsis || ""}`.toLowerCase().includes(s)) : books; }, [books, query]);
  const shelves = useMemo(() => sortedCats.map((c) => ({ ...c, list: shown.filter((x) => x.it.category === c.key) })).filter((s) => s.list.length), [sortedCats, shown]);
  const mapList = useMemo(() => (mapCat === "__all__" ? shown : shown.filter((x) => x.it.category === mapCat)), [shown, mapCat]);
  const arcList = useMemo(() => (arcCat === "__all__" ? shown : shown.filter((x) => x.it.category === arcCat)), [shown, arcCat]);

  // Accès rapide : ce qu'on a commencé d'abord, puis ce qu'on a ouvert récemment, puis la une
  const quick = useMemo(() => {
    const byId = Object.fromEntries(books.map((x) => [x.id, x]));
    const feat = Array.isArray(settings?.featured_ids) ? settings.featured_ids : [];
    return [...new Set([...books.filter((x) => progressOf(x.it)).map((x) => x.id), ...(readJ("sx_recent") || []), ...feat])].map((id) => byId[id]).filter(Boolean).slice(0, 6);
  }, [books, settings]);

  // Coups de cœur : les œuvres marquées d'un cœur, de la plus récente à la plus ancienne
  const favs = useMemo(() => { const byId = Object.fromEntries(books.map((x) => [x.id, x])); return [...favorites].reverse().map((id) => byId[id]).filter(Boolean); }, [books, favorites]);
  const [pile, setPile] = useState(() => { try { return localStorage.getItem("nx-pile") || "wish"; } catch (_) { return "wish"; } });
  useEffect(() => { try { localStorage.setItem("nx-pile", pile); } catch (_) {} }, [pile]);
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
  const arcCur = (cur && arcList.includes(cur) && cur) || arcList[0];
  const pick = (id) => { sfx?.("nav"); setSel(id); };
  // Seul l'accès rapide reprend la lecture ; partout ailleurs (rayons, carte, arcade) on entre dans l'univers, sur son accueil.
  // Le lancement (l'objet qui s'ouvre, puis l'entrée dans le monde) est celui de toute la Station : LaunchHost.
  const start = useCallback((x, quick = false) => { if (!x) return; window.dispatchEvent(new CustomEvent("nx-start", { detail: { id: x.id, quick } })); }, []);
  useEffect(() => { setSel(null); }, [view]);

  const menuFor = (x) => () => ({ title: x.title, entries: [
    { label: "Lancer", icon: <IoPlay size={14} />, onClick: () => start(x) },
    { label: "Voir la notice", icon: <IoDocumentTextOutline size={14} />, onClick: () => pick(x.id) },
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

  // Admin : l'œuvre passe en tête de son rayon, donc de face (l'ordre est celui des créations, le même qu'en Classique)
  const toFront = async (x) => {
    const min = Math.min(...all.filter((c) => c.category === x.it.category).map((c) => c.order || 0));
    try { await updateCreation(x.id, { ...x.it, order: min - 1 }); await qc.invalidateQueries({ queryKey: ["creations"] }); toast.success(`« ${x.title} » est de face`); } catch (e) { toast.error("Impossible de changer l'ordre : " + raison(e)); }
  };

  // Arcade : la tuile choisie reste visible
  const arcRail = useRef(null);
  useEffect(() => { if (view !== "arcade") return; const el = arcRail.current?.querySelector(".on"); el?.scrollIntoView?.({ inline: "center", block: "nearest", behavior: "smooth" }); }, [arcCur, view]);

  // Clavier ou manette : ← → dans un rayon ou dans l'arcade, ↑ ↓ d'un rayon à l'autre, Entrée lance, Échap referme.
  useEffect(() => {
    const k = (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName) || e.target?.isContentEditable || document.querySelector(".at-ctx-wrap,[role=dialog]")) return;
      if (document.querySelector(".nx-launchfx")) return;
      if (view === "arcade") {
        const i = arcList.indexOf(arcCur);
        if (e.key === "ArrowRight" && arcList[i + 1]) { e.preventDefault(); pick(arcList[i + 1].id); }
        if (e.key === "ArrowLeft" && i > 0) { e.preventDefault(); pick(arcList[i - 1].id); }
        if (e.key === "Enter" && arcCur) { e.preventDefault(); start(arcCur); }
        return;
      }
      if (!cur) return;
      if (e.key === "Escape") { e.preventDefault(); setSel(null); return; }
      if (e.target?.closest?.(".ax-rail")) return;
      if (e.key === "Enter") { e.preventDefault(); start(cur); return; }
      const list = view === "map" ? [mapList] : shelves.map((s) => s.list);
      const si = list.findIndex((l) => l.includes(cur)); const l = list[si]; const i = l ? l.indexOf(cur) : -1;
      let n = null;
      if (e.key === "ArrowRight") n = l?.[i + 1]; if (e.key === "ArrowLeft") n = l?.[i - 1];
      if (view !== "map" && (e.key === "ArrowDown" || e.key === "ArrowUp")) { const t = list[si + (e.key === "ArrowDown" ? 1 : -1)]; n = t?.[Math.min(i, t.length - 1)]; }
      if (n) { e.preventDefault(); pick(n.id); setTimeout(() => document.querySelector(".nx-notice")?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 40); }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });

  // La notice de l'œuvre choisie (sous son rayon, ou au-dessus de la grille de la carte)
  const notice = (x, withCover) => (
    <div className={"ax-notice nx-notice" + (withCover ? " cv" : "")} key={x.id} data-testid="nx-sheet">
      {withCover && <span className="ax-notice-cv"><Face b={x} cover={covers[x.id]} upcoming={x.up} /></span>}
      <p className="mono meta">{x.cote} · {String(x.roomLabel || "").toUpperCase()} · {FMT_LABEL[x.format]}{UNIT[x.it.launch_type] && x.it[x.it.launch_type]?.length ? ` · ${x.it[x.it.launch_type].length} ${UNIT[x.it.launch_type].toUpperCase()}${x.it[x.it.launch_type].length > 1 ? "S" : ""}` : ""}</p>
      <h3>{x.title}</h3>
      {x.sub && <p className="sub">{x.sub}</p>}
      {x.it.synopsis && <p className="ab">{x.it.synopsis}</p>}
      <CreditLine it={x.it} />
      {progressOf(x.it) && <p className="mono nx-prog">{progressOf(x.it).label}<span className="nx-qbar"><i style={{ width: `${Math.round(progressOf(x.it).ratio * 100)}%` }} /></span></p>}
      <div className="ax-acts">
        <button className="at-btn" onClick={() => start(x)} data-testid="nx-launch"><IoPlay size={14} /> {x.up ? "Découvrir" : "Lancer"}</button>
        {playAmbient && <button className="ax-ghost" onClick={() => playAmbient(x.id)}><IoMusicalNotes size={15} /> Ambiance</button>}
        <button className="ax-ghost" onClick={() => setSel(null)}><IoClose size={15} /> Fermer</button>
      </div>
    </div>
  );
  const objGrid = (list) => (
    <div className="ax-grid nx-xgrid">
      {list.map((x, i) => (
        <button key={x.id} className={"ax-gc" + (x.id === sel ? " on" : "") + (x.up ? " up" : "")} style={{ animationDelay: `${Math.min(i, 30) * 22}ms` }} onClick={() => (x.id === sel ? start(x) : pick(x.id))} onDoubleClick={() => start(x)} {...pressMenu(menuFor(x))} data-testid={`nx-gc-${x.id}`}>
          <Face b={x} cover={covers[x.id]} upcoming={x.up} />
          <b>{x.title}</b>{x.sub && <small>{x.sub}</small>}
        </button>
      ))}
    </div>
  );

  return (
    <div className="nx-root ax-view" data-testid="nexus-home">
      {!hideQuick && quick.length > 0 && !query && (
        <section className="nx-quick" data-testid="nx-quick">
          <div className="seclabel"><div className="lt"><h2>Accès rapide</h2><span className="kj">続</span></div></div>
          <div className="nx-qrow">
            {quick.map((x) => { const p = progressOf(x.it); return (
              <button key={x.id} className="nx-qcard" onClick={() => start(x, true)} {...pressMenu(menuFor(x))} data-testid={`nx-quick-${x.id}`}>
                <span className="nx-qart"><Face b={x} cover={covers[x.id]} upcoming={x.up} /><em><IoPlay size={16} /></em></span>
                <span className="nx-qtx"><small className="mono">{FMT_LABEL[x.format]} · {String(x.roomLabel || "").toUpperCase()}</small><b>{x.title}</b><small className="mono nx-qp">{p ? p.label : x.up ? "À VENIR" : "LANCER"}</small>{p && <span className="nx-qbar"><i style={{ width: `${Math.round(p.ratio * 100)}%` }} /></span>}</span>
              </button>
            ); })}
          </div>
        </section>
      )}

      {(wished.length > 0 || favs.length > 0) && !query && (() => { const t = pile === "favs" && favs.length ? "favs" : wished.length ? "wish" : "favs"; return (
        <section className="nx-quick nx-favs nx-pile" data-testid="nx-pile">
          <div className="seclabel"><div className="lt"><h2>Ta pile</h2><span className="kj">{t === "wish" ? "待" : "愛"}</span></div>
            <div className="nx-pile-tabs" role="tablist">
              {wished.length > 0 && <button type="button" role="tab" aria-selected={t === "wish"} className={t === "wish" ? "on" : ""} onClick={() => setPile("wish")} data-testid="nx-pile-wish">Ma liste <i>{wished.length}</i></button>}
              {favs.length > 0 && <button type="button" role="tab" aria-selected={t === "favs"} className={t === "favs" ? "on" : ""} onClick={() => setPile("favs")} data-testid="nx-pile-favs">Coups de cœur <i>{favs.length}</i></button>}
            </div>
          </div>
          <div className="nx-qrow">
            {t === "wish" ? <>
              {wished.map((x) => (
              <button key={x.id} className="nx-qcard" onClick={() => { if (news[x.id]) { markSeen(x.id); nav(`/journal/${news[x.id].id}`); } else start(x); }} {...pressMenu(menuFor(x))} data-testid={`nx-wish-${x.id}`}>
                <span className="nx-qart"><Face b={x} cover={covers[x.id]} upcoming={x.up} />{news[x.id] && <i className="nx-wish-new mono">NOUVEAU</i>}</span>
                <span className="nx-qtx"><small className="mono">{FMT_LABEL[x.format]} · {String(x.roomLabel || "").toUpperCase()}</small><b>{x.title}</b><small className="mono nx-qp">{news[x.id] ? `✦ ${news[x.id].title || "JOURNAL DE BORD"}` : "◷ DANS TA LISTE"}</small></span>
              </button>
            ))}
            </> : <>
            {favs.map((x) => (
              <button key={x.id} className="nx-qcard" onClick={() => start(x)} {...pressMenu(menuFor(x))} data-testid={`nx-fav-${x.id}`}>
                <span className="nx-qart"><Face b={x} cover={covers[x.id]} upcoming={x.up} /><em><IoPlay size={16} /></em></span>
                <span className="nx-qtx"><small className="mono">{FMT_LABEL[x.format]} · {String(x.roomLabel || "").toUpperCase()}</small><b>{x.title}</b><small className="mono nx-qp">♥ COUP DE CŒUR</small></span>
              </button>
            ))}
            </>}
          </div>
        </section>); })()}

      <div className="nx-sep" aria-hidden="true" />
      <div className="nx-toolbar">{toolbar}</div>
      {!shown.length && <div className="empty">Aucune création{query ? " pour cette recherche." : "."}</div>}

      {/* RAYONS : la première œuvre de chaque rayon est de face, les autres en tranche */}
      {view === "rails" && shelves.map((s, n) => {
        const mine = cur && cur.it.category === s.key;
        // 19 déc. (Brichel) : chaque créateur choisit ses étagères en objets ou en cartes ; seules les étagères changent
        if (((settings?.demarrage || {}).etageres || settings?.etageres) === "cartes") return (
          <section key={s.key} className="nx-shelf nx-shelf-cartes" data-testid={`nx-shelf-${s.key}`}>
            <CartesRail code={`RAYON ${String(n + 1).padStart(2, "0")}`} label={s.label.toUpperCase()} list={s.list} kanji={s.kanji} covers={covers}
              selId={mine ? cur.id : null} onSel={pick} onOpen={(b) => (sel === b.id ? start(b) : pick(b.id))} menuFor={menuFor} />
            {mine && notice(cur, false)}
          </section>);
        return (
          <section key={s.key} className="nx-shelf" data-testid={`nx-shelf-${s.key}`}>
            <Rail code={`RAYON ${String(n + 1).padStart(2, "0")}`} label={s.label.toUpperCase()} list={s.list} upFrom={s.list.findIndex((x) => x.up) < 0 ? s.list.length : s.list.findIndex((x) => x.up)}
              selId={mine ? cur.id : s.list[0].id} onSel={pick} covers={covers} wish={[]} onOpen={(b) => (sel === b.id ? start(b) : pick(b.id))} kanji={s.kanji} menuFor={(b) => menuFor(b)} />
            {mine && notice(cur, false)}
          </section>
        );
      })}

      {/* CARTE : les secteurs en constellation, puis leurs œuvres en objets */}
      {view === "map" && (
        <div>
          <div className="const nx-const">
            <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
              {sortedCats.map((c, i) => { const a = (i / Math.max(1, sortedCats.length)) * Math.PI * 2 - Math.PI / 2; return <line key={c.key} x1="50%" y1="50%" x2={`${50 + Math.cos(a) * 32}%`} y2={`${50 + Math.sin(a) * 32}%`} stroke="var(--border-c)" strokeWidth="1" />; })}
            </svg>
            {[...sortedCats.map((c, i) => { const a = (i / Math.max(1, sortedCats.length)) * Math.PI * 2 - Math.PI / 2; return { key: c.key, label: c.label, kanji: c.kanji, x: 50 + Math.cos(a) * 32, y: 50 + Math.sin(a) * 32 }; }), { key: "__all__", label: "Tout", kanji: "全", x: 50, y: 50 }].map((nd) => (
              <div key={nd.key} className={"cnode" + (mapCat === nd.key ? " sel" : "")} onClick={() => { sfx?.("select"); setMapCat(nd.key); setSel(null); }}
                style={{ position: "absolute", left: `${nd.x}%`, top: `${nd.y}%`, transform: "translate(-50%,-50%)", cursor: "pointer", textAlign: "center" }}>
                <div className="cdisc">{nd.kanji}</div><div className="cnm">{nd.label}</div>
              </div>
            ))}
          </div>
          <div className="nx-mapres">
            {cur && mapList.includes(cur) && notice(cur, true)}
            {objGrid(mapList)}
          </div>
        </div>
      )}

      {/* ARCADE : l'objet en grand sur sa scène, la rangée en dessous, comme une console */}
      {view === "arcade" && (
        <div className="arc">
          <div className="arc-filters">
            {[{ key: "__all__", label: "Tout" }, ...sortedCats].map((c) => <button key={c.key} className={"arc-chip" + (arcCat === c.key ? " on" : "")} onClick={() => { sfx?.("nav"); setArcCat(c.key); setSel(null); }}>{c.label}</button>)}
          </div>
          {arcCur && (
            <div className="nx-arc-stage" key={arcCur.id}>
              {covers[arcCur.id] && <div className="nx-arc-bg" style={{ backgroundImage: `url(${covers[arcCur.id]})` }} />}
              <div className="nx-arc-obj" onClick={() => start(arcCur)}><Face b={arcCur} cover={covers[arcCur.id]} upcoming={arcCur.up} /></div>
              <div className="nx-arc-info">
                <p className="mono meta">◆ {arcCur.cote} · {arcCur.roomLabel.toUpperCase()} · {FMT_LABEL[arcCur.format]}</p>
                <h2>{arcCur.title}</h2>
                {arcCur.sub && <p className="sub">{arcCur.sub}</p>}
                {arcCur.it.synopsis && <p className="ab">{arcCur.it.synopsis}</p>}
                {progressOf(arcCur.it) && <p className="mono nx-prog">{progressOf(arcCur.it).label}<span className="nx-qbar"><i style={{ width: `${Math.round(progressOf(arcCur.it).ratio * 100)}%` }} /></span></p>}
                <div className="ax-acts"><button className="at-btn" onClick={() => start(arcCur)} data-testid="nx-arc-launch"><IoPlay size={14} /> Lancer</button>{playAmbient && <button className="ax-ghost" onClick={() => playAmbient(arcCur.id)}><IoMusicalNotes size={15} /> Ambiance</button>}</div>
              </div>
            </div>
          )}
          <div className="arc-railwrap">
            <button className="arc-nav prev" aria-label="Précédent" onClick={() => { const i = arcList.indexOf(arcCur); if (i > 0) pick(arcList[i - 1].id); }}>‹</button>
            <div className="arc-rail nx-arc-rail" ref={arcRail}>
              {arcList.map((x) => <button key={x.id} className={"nx-arc-tile" + (x === arcCur ? " on" : "")} onClick={() => (x === arcCur ? start(x) : pick(x.id))} {...pressMenu(menuFor(x))} data-testid={`nx-arc-${x.id}`}><Face b={x} cover={covers[x.id]} upcoming={x.up} /></button>)}
            </div>
            <button className="arc-nav next" aria-label="Suivant" onClick={() => { const i = arcList.indexOf(arcCur); if (arcList[i + 1]) pick(arcList[i + 1].id); }}>›</button>
          </div>
        </div>
      )}
      <p className="mono nx-keys" aria-hidden="true">← → CHOISIR · {view === "rails" ? "↑ ↓ CHANGER DE RAYON · " : ""}ENTRÉE LANCER · ÉCHAP FERMER · CLIC DROIT ACTIONS</p>

      <ContextMenuHost />
    </div>
  );
}
