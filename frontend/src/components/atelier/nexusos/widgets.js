import { MotW } from "@/components/compagnie/MotsBureau";
import { useSorties, quoiSortie, ilYa, cleSortie } from "@/lib/sorties";
import { useOeuvres, suiteDe } from "./oeuvres";
import { MurDefile, MurRelais } from "@/components/atelier/nexusos/MurVivant";
import { fondGenerique } from "@/components/atelier/nexusos/profilPose";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery } from "@tanstack/react-query";
import { IoPlay, IoPause, IoPlaySkipForward, IoPlaySkipBack, IoAdd, IoCheckmark, IoLibraryOutline, IoGameControllerOutline, IoFilmOutline, IoCheckboxOutline, IoFolderOpenOutline, IoTimerOutline, IoJournalOutline, IoBookOutline, IoPaperPlaneOutline, IoRadioOutline, IoCafeOutline, IoStatsChartOutline, IoBrushOutline, IoSparklesOutline, IoFileTrayOutline, IoChatbubbleEllipsesOutline, IoPartlySunnyOutline, IoCreateOutline, IoCalendarOutline, IoImagesOutline, IoTimeOutline } from "react-icons/io5";
import { RefIcon, PAGES } from "@/components/atelier/groups";
import { isOeuvre, oeuvreFmt, imgSrc, stripHtml, atelierApi } from "@/lib/atelier";
import { listCreations, posterUrl, listJournal, getStats } from "@/lib/api";
import { WL_CAT } from "@/data/watchlist";
import { meteoDe, meteoOf } from "@/lib/meteo";
import { ArcadeV, ARCADE_VARS } from "@/components/atelier/nexusos/arcadeWidgets";
import { useAlexCatalog } from "@/lib/alexLive";
import { habiller } from "@/lib/jaquette";
import { ChezW, DiscussionW, GensW } from "@/components/atelier/nexusos/compagnieWidgets";
import { mergeCovers } from "@/data/alexandrie/covers";
import { vhsCover, vhsBox } from "@/components/atelier/VhsShelf";
import { ObjetFace, ObjetsEtagere, ObjetsFaces } from "@/components/atelier/nexusos/objets";
import { ChoisirGalerie, useMurs, ouvrirMur } from "@/components/atelier/nexusos/galerie";
import { Dalle, GalerieBoucles, useBoucles, bouclesDe } from "@/components/atelier/nexusos/boucles";
import { Vinyles, VinylesPerso, EX_DISQUES } from "@/components/atelier/nexusos/disques";
import { scInfo, runShortcut } from "@/components/atelier/Shortcuts";
import { Cartouche, Eventail } from "@/components/atelier/nexusos/Cartouche";
import SceneCompose from "@/components/SceneCompose";
import { DECORS, FAMILLES } from "@/lib/decors";
import { useApp } from "@/context/AppContext";
import { themeDef, useThemeState } from "@/lib/themeStore";
import { useDecorCourant } from "@/lib/lumiere";

// ============ Les widgets de Nexus OS ============
// Chacun lit les vraies données de l'Atelier (tes œuvres, tes tâches, tes manuscrits, ta radio…) et ouvre son appli d'un toucher.
// Tailles : S (2×2), M (4×2), L (4×4), XL (8×4). « app » : l'appli qu'il ouvre (le widget n'apparaît que si elle est installée).
export const SZ = { b: [4, 1], s: [2, 2], m: [4, 2], l: [4, 4], xl: [8, 4] };
export const SZN = { b: "Bande", s: "S", m: "M", l: "L", xl: "XL" };
// 29 déc. (Brichel : « elle doit être classée par artefact ; quand je tape Nexus Drive, j'ai les widgets de Nexus Drive ») :
// l'artefact d'un widget est l'appli qu'il ouvre ; ceux qui n'en ouvrent aucune sont rangés ici
export const ART_DE = { gens: "@discussion", photo: "@galerie", holo: "@galerie", vinyles: "radio", focus: "@focus", oeuvre: "creations" };
export const artDe = (k) => ART_DE[k] || WIDGETS[k]?.app || "";
// d'autres mots pour les trouver, à côté de leur nom, de leurs styles et de leur artefact
export const MOTS_W = { univers: "univers monde worldbuilding", drive: "dossier fichiers univers explorer", acces: "accès rapide fichiers", une: "affiche diaporama", gens: "messages notifications communauté", chez: "visa amis porte", raccourcis: "applis icônes", cart: "appli icône", dossier: "groupe applis", vinyles: "disque musique album", radio: "musique lecture", photo: "image diaporama mur inspiration", cinema: "film", watchlist: "film série", lecture: "livre lire", chiffres: "statistiques visiteurs", mot: "citation" };
const pad = (n) => String(n).padStart(2, "0");
const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"], MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const MOTS = [["Le cinéma, c'est l'écriture moderne dont l'encre est la lumière.", "Jean Cocteau"], ["On ne voit bien qu'avec le cœur.", "Antoine de Saint-Exupéry"], ["Tout ce qui vaut la peine d'être fait vaut la peine d'être mal fait d'abord.", "G. K. Chesterton"],
  ["Ne fais rien qui ne serve à rien.", "Miyamoto Musashi"], ["Tombe sept fois, relève-toi huit.", "Proverbe japonais"], ["Ne cherche pas à suivre les traces des anciens ; cherche ce qu'ils cherchaient.", "Matsuo Bashō"], ["Le travail est l'amour rendu visible.", "Khalil Gibran"], ["Être artiste, c'est ne jamais détourner les yeux.", "Akira Kurosawa"], ["Fais de ton art un monde.", "Station Nexus"]];
const ago = (iso) => { if (!iso) return ""; const s = (Date.now() - new Date(iso).getTime()) / 1000; if (s < 3600) return `il y a ${Math.max(1, Math.round(s / 60))} min`; if (s < 86400) return `il y a ${Math.round(s / 3600)} h`; const j = Math.round(s / 86400); return j === 1 ? "hier" : `il y a ${j} jours`; };
// 18 déc. : les petites icônes des titres (avant, « at-radio » ou « ic:meteo » ne trouvaient rien et tombaient toutes sur la même icône floue)
const WT_IC = { "at-alexandrie": IoLibraryOutline, "at-arcade": IoGameControllerOutline, "at-cinema": IoFilmOutline, "at-cockpit": IoCheckboxOutline, "at-drive": IoFolderOpenOutline, "at-focus": IoTimerOutline, "at-journal": IoJournalOutline, "at-manuscrit": IoBookOutline, "at-publish": IoPaperPlaneOutline, "at-radio": IoRadioOutline, "at-salon": IoCafeOutline, "at-stats": IoStatsChartOutline, "c-dessiner": IoBrushOutline, creations: IoSparklesOutline, "ic:at-inbox": IoFileTrayOutline, "ic:citation": IoChatbubbleEllipsesOutline, "ic:meteo": IoPartlySunnyOutline, "ic:note": IoCreateOutline, "ic:planning": IoCalendarOutline, "ic:photo": IoImagesOutline, "ic:heure": IoTimeOutline };
const Wt = ({ ic, children }) => { const I = WT_IC[ic]; return <div className="wt">{I ? <I size={13} aria-hidden="true" /> : <RefIcon r={ic} size={13} fallback="home" />}{children}</div>; };
const useHeure = (ms = 1000) => { const [t, setT] = useState(new Date()); useEffect(() => { const i = setInterval(() => setT(new Date()), ms); return () => clearInterval(i); }, [ms]); return t; };
const useCreations = () => useQuery({ queryKey: ["creations", "all"], queryFn: () => listCreations(), staleTime: 60000 }).data || [];

// L'horloge se personnalise (crayon) : la police, un fond (le thème, un décor fixe ou animé, un tableau) et un effet (neige, sakura)
export const POLICES_H = [["points", "Points", "var(--fd)", 900], ["fine", "Fine", "var(--fu)", 200], ["affiche", "Affiche", "var(--font-display,var(--ft))", 700], ["serif", "Classique", "\"Playfair Display\",Georgia,serif", 600], ["mono", "Machine", "var(--fm)", 500]];
export const EFFETS_H = [["", "Aucun"], ["neige", "Neige"], ["sakura", "Sakura"]];
function FondTheme() {
  const { theme } = useApp(); const st = useThemeState(); const d = themeDef(theme, st); const L = d?.bg?.type === "compose" ? d.bg.layers : null;
  const cur = useDecorCourant(theme, L);
  return L ? <SceneCompose layers={{ ...L, decor: cur || L.decor }} /> : <div className="whf-t" />;
}
export function FondHorloge({ w }) {
  if (!w?.fond) return null;
  return (<div className="whf" aria-hidden="true">{w.fond === "img" ? (w.fimg ? <div className="whf-img" style={{ backgroundImage: `url(${w.fimg})` }} /> : null) : w.fond === "theme" ? <FondTheme /> : <SceneCompose layers={{ decor: w.fond, grain: 0, vignette: 0 }} />}
    {w.effet && <Flocons effet={w.effet} />}
  </div>);
}
// l'habillage commun (horloge, météo, radio) : le fond et l'effet, derrière le contenu
const Flocons = ({ effet }) => <div className={"whfx " + effet} aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ "--x": `${(i * 37) % 100}%`, "--d": `${7 + ((i * 7) % 8)}s`, "--t": `${-((i * 13) % 15)}s`, "--s": `${0.5 + ((i * 11) % 10) / 12}` }} />)}</div>;
const Habillage = ({ w }) => <>{w?.fond && <FondHorloge w={{ ...w, effet: "" }} />}{w?.effet && <Flocons effet={w.effet} />}</>;
const policeDe = (w) => POLICES_H.find((x) => x[0] === w?.police) || null;
const stylePolice = (w) => { const P = policeDe(w); return P ? { fontFamily: P[2], fontWeight: P[3] } : undefined; };
function Horloge({ s, w }) {
  const d = useHeure(1000);
  const P = POLICES_H.find((x) => x[0] === w?.police) || POLICES_H[0];
  const img = !!w?.fond;
  return (<div className={"wi" + (img ? " w-img" : "") + (w?.effet && !img ? " w-fx" : "")} style={{ justifyContent: "center", alignItems: s === "s" ? "center" : "flex-start" }}>
    <Habillage w={w} />
    <div className={"nxo-dot whp-" + P[0]} style={{ fontSize: `calc(var(--cell)*${s === "s" ? 0.52 : s === "m" ? 0.62 : 0.9})`, fontFamily: P[2], fontWeight: P[3] }}>{pad(d.getHours())}<span style={{ opacity: d.getSeconds() % 2 || document.documentElement.classList.contains("nx-calme") ? 1 : 0.35 }}>:</span>{pad(d.getMinutes())}</div>
    {s !== "s" && <p className="muted" style={{ marginTop: 6 }}>{JOURS[d.getDay()]} {d.getDate()} {MOIS[d.getMonth()]}</p>}
    {/* 19 déc. (Brichel) : le kanji du jour (土, le samedi) ressemblait à une croix ; à la place, le jour du mois en grand et le mois */}
    {s !== "s" && <span className="whk whk-date" aria-hidden="true">{d.getDate()}<small>{["JANV", "FÉVR", "MARS", "AVR", "MAI", "JUIN", "JUIL", "AOÛT", "SEPT", "OCT", "NOV", "DÉC"][d.getMonth()]}</small></span>}
    {s !== "s" && <span className="whn mono" aria-hidden="true">N° {String(Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000)).padStart(3, "0")} · AN {d.getFullYear() + 2000}</span>}
    {(s === "l" || s === "xl") && <div className="bas" style={{ display: "flex", gap: 3 }}>{Array.from({ length: 60 }, (_, i) => <i key={i} style={{ flex: 1, height: 5, borderRadius: 2, background: "currentColor", opacity: i <= d.getSeconds() ? 0.85 : 0.15 }} />)}</div>}
  </div>);
}

// ============ Hologramme : une image, un GIF ou une petite vidéo en boucle, projetée ou dans un pins rond ============
// La vidéo ne joue qu'au survol (souris) ou au toucher ; sinon elle reste sur sa première image. Limite claire : 2 Mo.
export const HOLO_MAX = 2 * 1024 * 1024;
const moKo = (n) => (n >= 1024 * 1024 ? (n / 1024 / 1024).toFixed(1).replace(".", ",") + " Mo" : Math.round(n / 1024) + " Ko");
// recadrer : remplir ou l'image entière, où viser (cx, cy en %), de combien approcher (cz)
const cadrage = (w) => { const cx = w?.cx ?? 50, cy = w?.cy ?? 50, cz = w?.cz || 1;
  return { objectFit: w?.cadre === "remplir" ? "cover" : undefined, objectPosition: `${cx}% ${cy}%`, transform: cz > 1 ? `scale(${cz})` : undefined, transformOrigin: `${cx}% ${cy}%` }; };
function Recadrer({ w, set }) {
  const glisse = (e) => { const r = e.currentTarget.getBoundingClientRect(); const x0 = e.clientX, y0 = e.clientY, cx0 = w.cx ?? 50, cy0 = w.cy ?? 50; e.currentTarget.setPointerCapture?.(e.pointerId);
    const mv = (ev) => set({ cx: Math.round(Math.max(0, Math.min(100, cx0 - ((ev.clientX - x0) / r.width) * 100 / (w.cz || 1)))), cy: Math.round(Math.max(0, Math.min(100, cy0 - ((ev.clientY - y0) / r.height) * 100 / (w.cz || 1)))) });
    const fin = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", fin); }; window.addEventListener("pointermove", mv); window.addEventListener("pointerup", fin); };
  const st = { ...cadrage(w), width: "100%", height: "100%", display: "block", objectFit: w.cadre === "remplir" ? "cover" : "contain", pointerEvents: "none" };
  return (<><small className="hp-h">CADRAGE</small>
    <div className="hp-eff">{[["entiere", "L'image entière"], ["remplir", "Remplir"]].map(([k, l]) => <button key={k} className={(w.cadre || "entiere") === k ? "on" : ""} onClick={() => set({ cadre: k })}>{l}</button>)}</div>
    <div className="hp-cad" onPointerDown={glisse} data-testid="holo-cadre">{w.mt === "video" ? <video src={w.src} muted playsInline style={st} /> : <img src={w.src} alt="" draggable="false" style={st} />}<i>Glisse pour déplacer</i></div>
    <label className="hp-zoom"><span>Approcher</span><input type="range" min="1" max="3" step="0.05" value={w.cz || 1} onChange={(e) => set({ cz: +e.target.value })} data-testid="holo-zoom" /></label>
    {(w.cx != null || w.cy != null || (w.cz || 1) > 1) && <button className="hp-ret" onClick={() => set({ cx: 50, cy: 50, cz: 1 })}>Recentrer</button>}</>);
}
// 22 déc. : la dalle joue toute seule (64 pixels, très léger) ; toucher passe à la boucle suivante
function HoloDalle({ w }) { const L = useBoucles(); return <div className="wi wh dalle" data-stop><div className="wh-scene"><Dalle boucles={bouclesDe(w, L)} grain={w?.grain || 64} duree={w?.duree ?? 12} /></div></div>; }
function Holo(p) { return p.w?.forme === "pixel" ? <HoloDalle {...p} /> : <HoloImage {...p} />; }
function HoloImage({ s, w }) {
  const [joue, setJoue] = useState(false); const vid = w?.mt === "video";
  const ref = (v) => { if (!v) return; if (joue) v.play().catch(() => {}); else { v.pause(); try { v.currentTime = 0; } catch (_) { /* rien */ } } };
  const st = cadrage(w);
  const media = !w?.src ? null : vid ? <video ref={ref} src={w.src} muted loop playsInline preload="metadata" style={st} /> : <img src={w.src} alt="" draggable="false" style={st} />;
  return (<div className={"wi wh " + (w?.forme === "pins" ? "pins" : "holo") + (joue ? " joue" : "") + (vid ? " vid" : "")} data-stop
    onPointerEnter={(e) => { if (e.pointerType === "mouse") setJoue(true); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") setJoue(false); }}
    onClick={() => { if (vid) setJoue((x) => !x); }}>
    <div className="wh-scene">{w?.forme === "pins" ? <span className="wh-pins"><span className="wh-ecran">{media}<i className="wh-lignes" /></span></span>
      : <span className="wh-proj"><span className="wh-ecran">{media}<i className="wh-lignes" /></span><i className="wh-socle" /></span>}</div>
    {!w?.src && <button className="wp-vide" data-stop onClick={() => demanderPerso(w)}><IoImagesOutline size={22} /><span>Ton image</span><small>Toucher pour la choisir</small></button>}
  </div>);
}
export function HoloPerso({ w, save, onClose, haut = null }) {
  const [gal, setGal] = useState(false); const [, maj] = useState(0); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const set = (o) => { Object.assign(w, o); save(); maj((n) => n + 1); };
  const choisir = async (f) => {
    setErr(""); if (!f) return;
    const mt = f.type.startsWith("video/") ? "video" : f.type.startsWith("image/") ? "image" : "";
    if (!mt) return setErr("Une image (PNG, WebP, GIF) ou une vidéo MP4.");
    if (f.size > HOLO_MAX) return setErr(`Trop lourd : ${moKo(f.size)}. La limite est de 2 Mo.`);
    setBusy(true);
    const up = await atelierApi.upload(f).catch(() => null);
    if (up?.url) { set({ src: up.url, mt, poids: f.size, nom: f.name }); setBusy(false); return; }
    const r = new FileReader(); r.onload = () => { set({ src: r.result, mt, poids: f.size, nom: f.name }); setBusy(false); }; r.onerror = () => { setErr("Lecture impossible."); setBusy(false); }; r.readAsDataURL(f);
  };
  const pc = Math.min(100, ((w.poids || 0) / HOLO_MAX) * 100);
  return (<div className="hp-ov" onClick={(e) => { if (!e.target.closest(".hp-p")) onClose(); }}>
    <div className="hp-p" role="dialog" aria-label="Personnaliser l'hologramme" data-testid="holo-perso">
      <header><b>L'hologramme</b><button className="hp-x" onClick={onClose} aria-label="Fermer">✕</button></header>
      {haut}
      <small className="hp-h">FORME</small>
      <div className="hp-eff">{[["holo", "Hologramme"], ["pins", "Pins"], ["pixel", "Pixel"]].map(([k, l]) => <button key={k} className={(w.forme || "holo") === k ? "on" : ""} onClick={() => set({ forme: k })}>{l}</button>)}</div>
      {w.forme === "pixel" ? <>
        <small className="hp-h">TES BOUCLES</small>
        <GalerieBoucles choix={w.boucles || []} onChoix={(L) => set({ boucles: L })} />
        <small className="hp-h">TAILLE DES PIXELS</small>
        <div className="hp-eff">{[[64, "Fins"], [40, "Moyens"], [24, "Gros"]].map(([k, l]) => <button key={k} className={(w.grain || 64) === k ? "on" : ""} onClick={() => set({ grain: k })}>{l}</button>)}</div>
        {(w.boucles || []).length > 1 && <><small className="hp-h">CHANGER TOUTES LES</small>
        <div className="hp-eff">{[[6, "6 s"], [12, "12 s"], [30, "30 s"], [0, "Jamais"]].map(([k, l]) => <button key={k} className={(w.duree ?? 12) === k ? "on" : ""} onClick={() => set({ duree: k })}>{l}</button>)}</div></>}
      </> : <>
      <small className="hp-h">IMAGE, GIF OU VIDÉO</small>
      <label className="hp-fic"><input type="file" accept="image/png,image/webp,image/gif,image/jpeg,video/mp4,video/webm" onChange={(e) => { choisir(e.target.files[0]); e.target.value = ""; }} hidden />{busy ? "Envoi…" : w.src ? "Changer de fichier" : "Choisir un fichier"}</label>
      <button className="hp-fic" onClick={() => setGal(true)} data-testid="holo-galerie">Prendre dans ta galerie</button>
      {gal && <ChoisirGalerie titre="Une image de ta galerie" onClose={() => setGal(false)} onChoisir={(C) => { setGal(false); if (C[0]) set({ src: C[0].src, mt: "image", poids: 0, nom: "" }); }} />}
      <div className="hp-jauge" aria-label="Poids du fichier"><i style={{ width: pc + "%" }} /></div>
      <p className="hp-poids">{w.poids ? `${w.nom || "Fichier"} · ${moKo(w.poids)} sur 2 Mo` : "2 Mo au plus · PNG ou WebP transparents conseillés"}</p>
      {err && <p className="hp-err" role="alert">{err}</p>}
      {w.src && <Recadrer w={w} set={set} />}
      {w.src && <button className="hp-ret" onClick={() => set({ src: "", mt: "", poids: 0, nom: "" })}>Retirer le fichier</button>}
      </>}
    </div>
  </div>);
}
// le panneau du crayon : choisir d'un toucher, l'horloge change derrière, en direct
export function HorlogePerso({ w, save, onClose, titre = "L'horloge", haut = null, police = "12:34", fond = true, effet = true }) {
  const [, maj] = useState(0); const [fam, setFam] = useState(w.fond && w.fond !== "theme" ? (DECORS.find((x) => x.id === w.fond)?.fam || "anime") : "anime");
  const set = (k, v) => { w[k] = v; save(); maj((n) => n + 1); };
  const [gal, setGal] = useState(false); // 19 déc. : l'image derrière l'heure vient de ta galerie (ou de tes fichiers, qui y entrent)
  const list = DECORS.filter((x) => x.fam === fam);
  return (<div className="hp-ov" onClick={(e) => { if (!e.target.closest(".hp-p")) onClose(); }}>
    <div className="hp-p" role="dialog" aria-label={"Personnaliser : " + titre} data-testid="horloge-perso">
      <header><b>{titre}</b><button className="hp-x" onClick={onClose} aria-label="Fermer">✕</button></header>
      {haut}
      {police && <><small className="hp-h">POLICE</small>
      <div className="hp-pol">{POLICES_H.map(([k, l, f, wt]) => <button key={k} className={(w.police || "points") === k ? "on" : ""} onClick={() => set("police", k)} style={{ fontFamily: f, fontWeight: wt }}>{police}<small>{l}</small></button>)}</div></>}
      {fond && <><small className="hp-h">FOND</small>
      <div className="hp-fond">
        <button className={!w.fond ? "on" : ""} onClick={() => set("fond", "")}><span className="hp-vide" />Aucun</button>
        <button className={w.fond === "theme" ? "on" : ""} onClick={() => set("fond", "theme")}><span className="hp-th"><FondTheme /></span>Le thème</button>
        <button className={"hp-moi" + (w.fond === "img" ? " on" : "")} data-testid="horloge-mon-image" onClick={() => setGal(true)}><span className="hp-th" style={w.fimg ? { backgroundImage: `url(${w.fimg})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined} />{w.fimg ? "Ton image" : "Une image à toi"}</button>
        <select value={fam} onChange={(e) => setFam(e.target.value)} aria-label="Famille de décors">{FAMILLES.filter(([k]) => DECORS.some((x) => x.fam === k)).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
      </div>
      <div className="hp-dec">{list.map((x) => <button key={x.id} className={w.fond === x.id ? "on" : ""} onClick={() => set("fond", x.id)} title={x.label} aria-label={x.label}><img src={x.thumb} alt="" loading="lazy" /></button>)}</div></>}
      {effet && <><small className="hp-h">EFFET</small>
      <div className="hp-eff">{EFFETS_H.map(([k, l]) => <button key={k} className={(w.effet || "") === k ? "on" : ""} onClick={() => set("effet", k)}>{l}</button>)}</div></>}
      {gal && <ChoisirGalerie titre="Une image derrière l'heure" onClose={() => setGal(false)} onChoisir={(C) => { setGal(false); if (C[0]) { w.fimg = C[0].src; set("fond", "img"); } }} />}
    </div>
  </div>);
}
function Meteo({ s, D, w }) {
  const m = D.at.config?.meteo; const [d, setD] = useState(null); const hab = w?.fond ? " w-img" : "";
  useEffect(() => { if (m?.lat) meteoDe(m).then(setD).catch(() => {}); }, [m?.lat]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!m?.lat) return <div className={"wi wme0" + hab}><Habillage w={w} /><Wt ic="ic:meteo">MÉTÉO</Wt><button className="w-go" data-stop onClick={() => D.ouvrirApp("settings", { name: "settings", sec: "pont" })}>Choisir ta ville</button></div>;
  if (!d) return <div className={"wi" + hab}><Habillage w={w} /><Wt ic="ic:meteo">{m.ville?.toUpperCase()}</Wt><p className="muted" style={{ marginTop: "auto" }}>Météo…</p></div>;
  const mw = meteoOf(d.code, d.jour); const I = mw.Icon;
  return (<div className={"wi w-meteo" + hab}><Habillage w={w} /><Wt ic="ic:meteo">{String(m.ville || "").toUpperCase()}</Wt>
    <div style={{ marginTop: "auto", display: "flex", alignItems: "flex-end", gap: 10 }}><div className="nxo-dot" style={{ fontSize: "calc(var(--cell)*.5)", ...stylePolice(w) }}>{Number.isFinite(d.temp ?? d.t) ? Math.round(d.temp ?? d.t) : "–"}°</div><span className="ic"><I /></span></div>
    <p className="muted">{mw.label}{s !== "s" && d.min != null ? ` · ${Math.round(d.min)}° / ${Math.round(d.max)}°` : ""}</p></div>);
}
function Mot({ s, D }) {
  const m = MOTS[(D.S.mot || 0) % MOTS.length];
  return (<div className="wi" data-stop onClick={() => { D.S.mot = (D.S.mot || 0) + 1; D.save(); }} style={{ cursor: "pointer" }}><Wt ic="ic:citation">LE MOT DU JOUR</Wt>
    <p style={{ marginTop: "auto", font: `500 ${s === "l" ? "20px" : "15px"}/1.35 var(--fu)` }}>« {m[0]} »</p><p className="muted" style={{ marginTop: 6 }}>{m[1]}</p></div>);
}
function Notes({ D }) {
  const [v, setV] = useState(D.S.notes || "");
  return (<div className="wi"><Wt ic="ic:note">NOTES</Wt><textarea value={v} onChange={(e) => { setV(e.target.value); D.S.notes = e.target.value; clearTimeout(Notes.t); Notes.t = setTimeout(D.save, 500); }} aria-label="Notes" placeholder="Un mot à garder sous la main"
    style={{ flex: 1, marginTop: 8, border: 0, background: "none", color: "inherit", resize: "none", font: "500 14px/1.5 var(--fu)", outline: 0 }} /></div>);
}
// note rapide : une idée capturée en deux secondes, rangée dans l'Inbox (comme sur le Pont)
function Note({ s, D }) {
  const [v, setV] = useState(""); const [ok, setOk] = useState(false);
  const inbox = (D.at.items || []).filter((i) => !i.universe_id && !i.fields?.template && !i.fields?.alexandrie && !i.fields?.vision);
  const go = async (e) => { e.preventDefault(); const t = v.trim(); if (!t) return; setV(""); try { await D.at.createItem({ kind: "note", title: t.slice(0, 120), content: t.length > 120 ? t : "" }); setOk(true); setTimeout(() => setOk(false), 1800); } catch (_) { /* rien */ } };
  return (<div className={"wi wdn " + s}><Wt ic="ic:at-inbox">NOTE RAPIDE</Wt>
    <form onSubmit={go} data-stop><input value={v} onChange={(e) => setV(e.target.value)} placeholder={ok ? "Noté dans l'Inbox ✓" : s === "s" ? "Idée…" : "Une idée, un titre, une scène…"} aria-label="Nouvelle idée" autoComplete="off" enterKeyHint="done" /><button aria-label="Noter dans l'Inbox"><IoAdd /></button></form>
    <button className="bas" data-stop onClick={() => D.ouvrirApp("inbox")}><span className="k">箱</span><span className="t">Inbox · <b>{inbox.length}</b>{s === "m" && inbox[0] ? ` — ${inbox[0].title || "Sans titre"}` : ""}</span></button></div>);
}
// à la une : tes œuvres épinglées (ou tes créations publiées), qui défilent
// 19 déc. (Brichel) : « À la une » choisit ce qu'elle montre (tout, tes œuvres, tes mondes) et comment (diaporama, mosaïque, pellicule) ;
// le diaporama avance avec un lent zoom, comme un plan de cinéma
function Une({ s, D, w }) {
  const cr = useCreations(); const quoi = w?.tetiere ? w.contenu : "publie"; const vue = w?.v || "";
  const L = useMemo(() => { const oe = (D.at.items || []).filter(isOeuvre); const pin = oe.filter((o) => o.pinned);
    const deO = (o) => ({ id: "o:" + o.id, t: o.title || "Sans titre", ty: oeuvreFmt(o).label, img: o.image ? imgSrc(o.image) : "", go: () => D.ouvrirVue({ name: "oeuvre", id: o.id }) });
    const deC = (c) => ({ id: "c:" + c.id, t: c.title, ty: c.kind || c.category || "Création", img: c.has_poster || c.poster ? posterUrl(c.id, c.updated_at, 900) : "", go: () => D.ouvrirVue({ name: "creations", fiche: c.id }) });
    const deU = (u) => ({ id: "u:" + u.id, t: u.name || "Univers", ty: "Monde", img: u.cover ? imgSrc(u.cover) : "", kj: u.kanji || "界", go: () => D.ouvrirVue({ name: "universe", id: u.id }) });
    const U = (D.at.universes || []); const mondes = (Array.isArray(w?.mondes) ? w.mondes.map((id) => U.find((u) => u.id === id)).filter(Boolean) : [...U.filter((u) => u.pinned), ...U.filter((u) => !u.pinned)]).slice(0, 12).map(deU);
    // 29 déc. (Brichel : « il faut bien séparer les créations publiées et le Nexus Drive ») : À la une = tes créations publiées, rien d'autre.
    // Tes mondes et tes œuvres du Drive ont leurs widgets à eux (Nexus Drive), qui passent par ici avec leur propre contenu.
    if (quoi === "mondes") return mondes;
    if (quoi === "drive") return [...pin, ...oe.filter((o) => !o.pinned)].slice(0, 12).map(deO);
    const pub = cr.filter((c) => !c.brouillon && (c.has_poster || c.poster)); const ch = Array.isArray(w?.cr) && w.cr.length ? w.cr.map((id) => pub.find((c) => c.id === id)).filter(Boolean) : pub.slice(0, 12); return ch.map(deC); }, [D.at.items, D.at.universes, cr, quoi, (w?.mondes || []).join(), (w?.cr || []).join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const tete = w?.tetiere || "À LA UNE", ic = w?.ic || "creations";
  const [i, setI] = useState(0);
  useEffect(() => { if (L.length < 2 || vue === "mosaique") return undefined; const t = setInterval(() => { if (!document.documentElement.classList.contains("nx-calme")) setI((x) => (x + 1) % L.length); }, 7000); return () => clearInterval(t); }, [L.length, vue]);
  if (!L.length) return <div className={"wi " + s}><Wt ic={ic}>{tete}</Wt><p className="muted" style={{ marginTop: "auto" }}>{quoi === "mondes" ? "Crée un monde : il passe ici." : quoi === "drive" ? "Tes œuvres du Drive passeront ici." : "Publie une création : elle passe ici."}</p></div>;
  const fond = (x) => (x.img ? { backgroundImage: `url(${JSON.stringify(x.img)})`, backgroundPosition: "50% 16%" } : undefined);
  if (vue === "mosaique") return (<div className={"wi wdu wdu-mos " + s}>{L.slice(0, s === "xl" ? 6 : 4).map((x) => <button key={x.id} className="mo" style={fond(x)} data-stop onClick={x.go}>{!x.img && <span className="kj">{x.kj || "核"}</span>}<span className="tx"><b>{x.t}</b></span></button>)}</div>);
  if (vue === "pellicule") return (<div className={"wi wdu wdu-pel " + s}><Wt ic={ic}>{tete}</Wt><div className="pel">{[...L, ...L].map((x, j) => <button key={x.id + j} className="pf" style={fond(x)} data-stop onClick={x.go}>{!x.img && <span className="kj">{x.kj || "核"}</span>}<b>{x.t}</b></button>)}</div></div>);
  return (<div className={"wi wdu " + s}>{L.map((x, j) => <div key={x.id} className={"sl" + (j === i % L.length ? " on" : "")} style={fond(x)} data-stop onClick={x.go}>
    <div className="tx"><span className="lb">{s === "s" || w?.tetiere ? String(x.ty).toUpperCase() : `À LA UNE · ${String(x.ty).toUpperCase()}`}</span><b>{x.t}</b></div></div>)}
    {L.length > 1 && <span className="pts">{L.map((x, j) => <i key={x.id} className={j === i % L.length ? "on" : ""} />)}</span>}</div>);
}
// prochaine sortie : le compte à rebours de ta prochaine publication programmée
// 24 déc. : les dernières sorties, comme sur l'accueil ; toucher ouvre la page de l'œuvre
function Sorties({ s, D }) {
  const cr = useCreations(); const L = useSorties(cr); const n = s === "l" ? 5 : s === "m" ? 3 : 1; const va = (x) => D.ouvrirVue({ name: "creations", fiche: x.id });
  if (!L.length) return <div className="wi"><Wt ic="ic:planning">DERNIÈRES SORTIES</Wt><p className="muted" style={{ marginTop: "auto" }}>Rien depuis 30 jours. Ta prochaine sortie viendra ici.</p></div>;
  return (<div className={"wi wso " + s}><Wt ic="ic:planning">DERNIÈRES SORTIES</Wt><div className="wso-l">{L.slice(0, n).map((x) => <button key={cleSortie(x)} data-stop onClick={() => va(x)}>
    <span className="wso-i" style={x.it.has_poster ? { backgroundImage: `url(${JSON.stringify(posterUrl(x.id, x.it.updated_at, 360))})` } : undefined}>{!x.it.has_poster && (x.it.kanji || x.titre[0])}</span><span className="wso-t"><b>{x.titre}</b><small>{quoiSortie(x)}</small><small>{ilYa(x.at)}</small></span></button>)}</div></div>);
}
function Sortie({ s, D }) {
  const cr = useCreations(); const d = useHeure(60000);
  const n = useMemo(() => cr.flatMap((c) => [{ c, r: c.next_release }, { c, r: c.brouillon && c.sort_le ? { at: c.sort_le, title: "Ta nouvelle œuvre" } : null }]).filter((x) => x.r && (x.r.at || x.r.date)).map((x) => ({ ...x, t: new Date(x.r.at || x.r.date) })).filter((x) => x.t > d).sort((a, b) => a.t - b.t)[0], [cr, d]);
  if (!n) return <div className="wi"><Wt ic="ic:planning">PROCHAINE SORTIE</Wt><p className="muted" style={{ marginTop: "auto" }}>Rien de programmé. Choisis une date dans Publier.</p></div>;
  const j = Math.ceil((n.t - d) / 864e5); const big = j > 1 ? `${j}J` : `${Math.max(1, Math.ceil((n.t - d) / 36e5))}H`;
  return (<div className="wi" data-stop onClick={() => D.ouvrirVue({ name: "creations", fiche: n.c.id })} style={{ cursor: "pointer" }}><Wt ic="ic:planning">PROCHAINE SORTIE</Wt>
    <div style={{ marginTop: "auto", display: "flex", alignItems: "flex-end", gap: 12 }}><div className="nxo-dot" style={{ fontSize: "calc(var(--cell)*.46)" }}>{big}</div>{s !== "s" && <p style={{ paddingBottom: 4 }}><b>{n.r.title || n.r.label || "Nouveau chapitre"}</b><br /><span className="muted">{n.c.title} · {n.t.toLocaleDateString("fr-FR", { weekday: "long" })} {pad(n.t.getHours())} h</span></p>}</div></div>);
}
// reprendre : le manuscrit et les fiches touchés récemment
function Reprendre({ s, D }) {
  const L = useMemo(() => [...(D.at.items || [])].filter((i) => !i.fields?.folder && !i.fields?.template && !i.fields?.vision && (i.title || i.image) && i.kind !== "scene")
    .sort((a, b) => (b.fields?.manuscrit ? 1 : 0) - (a.fields?.manuscrit ? 1 : 0) || String(b.updated_at || "").localeCompare(String(a.updated_at || ""))).slice(0, s === "l" ? 6 : 3), [D.at.items, s]);
  return (<div className="wi"><Wt ic="at-manuscrit">REPRENDRE</Wt>
    {L.length ? <div className="w-list">{L.map((i) => <button key={i.id} data-stop onClick={() => (i.fields?.manuscrit ? D.ouvrirVue({ name: "manuscrit", id: i.id }) : D.ouvrirVue({ name: "universes", edit: i.id }))}>
      <span className="th" style={i.image ? { backgroundImage: `url(${JSON.stringify(imgSrc(i.image))})` } : undefined}>{!i.image && (i.title || "?")[0]}</span><span className="tx"><b>{i.title || "Sans titre"}</b><small>{i.fields?.manuscrit ? "Manuscrit" : "Fiche"} · {ago(i.updated_at || i.created_at)}</small></span></button>)}</div>
      : <p className="w-vide">Rien à reprendre pour l'instant.</p>}</div>);
}
// ta semaine d'écriture : le registre des immersions du Manuscrit
function Semaine({ D }) {
  const W = useMemo(() => { const now = new Date(), lun = new Date(now); lun.setHours(0, 0, 0, 0); lun.setDate(lun.getDate() - ((now.getDay() + 6) % 7)); const min = Array(7).fill(0); let mots = 0;
    (D.at.items || []).forEach((i) => (i.fields?.manuscrit?.immersions || []).forEach((r) => { const k = Math.floor((new Date(r.d) - lun) / 864e5); if (k >= 0 && k < 7) { min[k] += (r.s || 0) / 60; mots += r.m || 0; } }));
    return { min: min.map(Math.round), tot: Math.round(min.reduce((a, b) => a + b, 0)), mots, auj: (now.getDay() + 6) % 7 }; }, [D.at.items]);
  const mx = Math.max(...W.min, 1);
  return (<div className="wi"><Wt ic="at-stats">TA SEMAINE D'ÉCRITURE</Wt>
    <div className="w-bars">{W.min.map((v, i) => <span key={i} className={i === W.auj ? "on" : ""}><i style={{ height: `${i <= W.auj ? Math.max(3, (v / mx) * 100) : 3}%` }} />{"LMMJVSD"[i]}</span>)}</div>
    <p className="muted" style={{ marginTop: 6 }}>{W.tot ? `${W.tot < 60 ? W.tot + " min" : Math.floor(W.tot / 60) + " h " + pad(W.tot % 60)}${W.mots ? ` · ${W.mots.toLocaleString("fr-FR")} mots` : ""} en immersion` : "Lance une immersion dans le Manuscrit"}</p></div>);
}
// à venir : les tâches datées du Cockpit
function Avenir({ s, D }) {
  const t0 = new Date(); t0.setHours(0, 0, 0, 0);
  const L = (D.at.tasks || []).filter((x) => !x.done && x.due && new Date(x.due) >= t0).sort((a, b) => String(a.due).localeCompare(String(b.due))).slice(0, s === "l" ? 6 : 3);
  return (<div className="wi"><Wt ic="at-cockpit">À VENIR</Wt>
    {L.length ? <div className="w-list">{L.map((x) => { const d = new Date(x.due); const j = Math.round((d - t0) / 864e5); return <button key={x.id} data-stop onClick={() => D.ouvrirApp("tasks")}><span className="th">{d.getDate()}</span><span className="tx"><b>{x.title}</b><small>{j === 0 ? "aujourd'hui" : j === 1 ? "demain" : `dans ${j} jours`}</small></span></button>; })}</div>
      : <p className="w-vide">Rien de daté. Donne une échéance à une tâche du Cockpit.</p>}</div>);
}
// les tâches du jour : on les coche d'ici
function Taches({ s, D }) {
  const L = (D.at.tasks || []).filter((x) => !x.done).slice(0, s === "l" ? 7 : s === "m" ? 3 : 2);
  const cocher = (t) => D.at.saveTask?.({ ...t, done: true });
  return (<div className="wi"><Wt ic="at-cockpit">TÂCHES · {(D.at.tasks || []).filter((x) => !x.done).length}</Wt>
    {L.length ? <div className="w-list">{L.map((t) => <button key={t.id} data-stop onClick={() => cocher(t)} title="Cocher"><span className="th"><IoCheckmark /></span><span className="tx"><b>{t.title}</b>{s !== "s" && t.due && <small>{new Date(t.due).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</small>}</span></button>)}</div>
      : <p className="w-vide">Tout est fait.</p>}</div>);
}
// accès rapide : les fiches du Drive touchées récemment
function Acces({ s, D }) {
  const L = useMemo(() => [...(D.at.items || [])].filter((i) => !i.fields?.template && !i.fields?.vision && i.kind !== "scene" && (i.title || i.image)).sort((a, b) => String(b.updated_at || "").localeCompare(String(a.updated_at || ""))).slice(0, s === "l" ? 6 : 4), [D.at.items, s]);
  const U = D.at.universes || [];
  return (<div className={"wi wda " + s}><div className="hd"><Wt ic="at-drive">DOCUMENTS RÉCENTS</Wt></div>
    <div className="ls">{L.length ? L.map((i) => { const u = U.find((x) => x.id === i.universe_id); return <button key={i.id} className="it" data-stop onClick={() => (i.fields?.manuscrit ? D.ouvrirVue({ name: "manuscrit", id: i.id }) : u ? D.ouvrirVue({ name: "universe", id: u.id }) : D.ouvrirApp("universes"))} style={{ "--fc": u?.color || "var(--acc)" }}>
      <span className={"th" + (i.image ? "" : " kj")} style={i.image ? { backgroundImage: `url(${JSON.stringify(imgSrc(i.image))})` } : undefined}>{!i.image && <em>{u?.kanji || (i.title || "?")[0]}</em>}</span>
      {s !== "s" && <span className="tt"><b>{i.title || "Sans titre"}</b>{s === "l" && <small>{u ? u.name + " · " : ""}{ago(i.updated_at)}</small>}</span>}</button>; }) : <p className="muted">Ton Drive est vide.</p>}</div></div>);
}
// la radio : le disque en cours, lecture et morceau suivant
function Radio({ s, D, w }) {
  const r = D.radio; const p = r?.pl || r?.list?.[0]; const art = p ? p.cover || p.thumb || "" : "";
  const titre = r?.pl ? r.info?.title || r.pl.title : p ? p.title : "Pas encore de radio";
  return (<div className={"wi wr " + s + (r?.playing ? " joue" : "") + (w?.fond ? " w-img" : "")}>
    <Habillage w={w} />
    {s !== "s" && <Wt ic="at-radio">RADIO</Wt>}
    <div className="wr-in"><span className="wr-d" style={{ "--dc": "var(--acc)" }}><i style={art ? { backgroundImage: `url(${JSON.stringify(art)})` } : undefined} /></span><div className="wr-x"><b style={stylePolice(w)}>{titre}</b>{p && <small>{r?.pl ? (r.playing ? "En onde" : "En pause") : "Ta radio"}</small>}</div></div>
    <div className="wr-c" data-stop style={{ display: "flex", gap: 6, marginTop: "auto" }}>
      {r?.pl ? <>{s !== "s" && <button className="w-prev" onClick={r.prev} aria-label="Titre d'avant"><IoPlaySkipBack /></button>}<button className="w-play" onClick={r.toggle} aria-label={r.playing ? "Pause" : "Lecture"}>{r.playing ? <IoPause /> : <IoPlay />}</button>{s !== "s" && <button className="w-next" onClick={r.next} aria-label="Titre suivant"><IoPlaySkipForward /></button>}</>
        : p ? <button className="w-play" onClick={() => r.play(p)} aria-label="Lancer la radio"><IoPlay /></button> : <button className="w-go" onClick={() => D.ouvrirApp("radio")}>Ouvrir la Radio</button>}</div></div>);
}
// raccourcis : tes raccourcis de la Station (sinon tes applis préférées)
function Raccourcis({ s, D, w }) {
  const noms = !!w?.noms || w?.v === "noms"; const nom = (k) => PAGES[k]?.label || ({ "@shop": "Nexus Shop", settings: "Réglages" })[k] || k; // les noms sous les icônes (le bureau Simple)
  const sc = (D.at.config?.shortcuts || []).slice(0, s === "s" ? 4 : 8);
  const choix = Array.isArray(w?.apps) && w.apps.length ? w.apps.filter((k) => D.apps.includes(k) || k === "@shop" || k === "settings") : null;
  const L = choix ? choix.slice(0, 12).map((k) => ({ k })) : sc.length ? sc.map((x) => ({ k: "sc", x, inf: scInfo(x, D.at) })) : ["manuscrit", "carnet", "universes", "radio", "alexandrie", "creations", "settings", "@shop"].filter((k) => D.apps.includes(k)).slice(0, s === "s" ? 4 : 8).map((k) => ({ k }));
  return (<div className={"wi w-rac" + (noms ? " noms" : "")} style={{ gridTemplateColumns: `repeat(${s === "s" ? 2 : 4},1fr)` }}>{L.map((o, i) => o.k === "sc"
    ? <button key={i} data-stop title={o.inf?.label || ""} aria-label={o.inf?.label || "Raccourci"} onClick={() => runShortcut(o.x, { at: D.at, go: D.ouvrirVue, open: () => {}, launch: () => {}, action: (v) => (v === "search" ? D.onSearch?.() : null) })}>{o.inf?.icon || <b>{(o.inf?.label || "?")[0]}</b>}</button>
    : <button key={o.k} data-stop aria-label={nom(o.k)} onClick={() => D.ouvrirApp(o.k)}><RefIcon r={o.k} size={22} fallback="home" />{noms && <span>{nom(o.k)}</span>}</button>)}</div>);
}
// Alexandrie : reprendre une lecture (ou en commencer une)
function Lecture({ s, D }) {
  const { books: BOOKS } = useAlexCatalog();
  const rd = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (_) { return d; } };
  const prog = rd("nx-alex-progress", {}); const covers = mergeCovers(rd("nx-alex-covers", {}), D.at.config?.alexandrie?.covers, {});
  const L = (BOOKS || []).filter((b) => prog[b.id]?.page > 0).sort((a, b) => (prog[b.id].at || 0) - (prog[a.id].at || 0));
  const b = L[0] || (BOOKS || [])[0]; if (!b) return <div className="wi"><Wt ic="at-alexandrie">ALEXANDRIE</Wt><p className="w-vide">La bibliothèque s'ouvre…</p></div>;
  const p = prog[b.id];
  return (<div className="wi" data-stop style={{ flexDirection: "row", gap: 12, cursor: "pointer" }} onClick={() => D.ouvrirVue({ name: "alexandrie", room: b.room, book: b.id })}>
    <span style={{ flex: "none", width: "38%", maxWidth: 110, aspectRatio: "2/3", alignSelf: "center", background: `hsl(${b.color ?? 30} 40% 22%) center/cover`, backgroundImage: covers[b.id] ? `url(${JSON.stringify(covers[b.id])})` : undefined, display: "grid", placeItems: "center", color: "#f1ebe0", font: "600 26px var(--ft)", clipPath: "polygon(4px 0,100% 0,100% calc(100% - 4px),calc(100% - 4px) 100%,0 100%,0 4px)" }}>{!covers[b.id] && (b.emblem || "書")}</span>
    <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}><Wt ic="at-alexandrie">{p?.page > 0 ? "REPRENDRE" : "À LIRE"}</Wt><b style={{ marginTop: "auto", font: "600 16px/1.2 var(--ft)" }}>{b.title}</b>{s !== "s" && <small className="muted">{p?.page > 0 ? `Page ${p.page + 1} / ${p.pages}` : b.sub}</small>}</span></div>);
}
// le Cinéma : la séance du soir
// La séance du soir : la vraie cassette (sa boîte), ou l'étagère de tes cassettes
const useCassettes = (D) => (D.at.records || []).filter((r) => r.rk === "vhs").sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
const coverVhs = (v) => { try { return vhsCover(v) || ""; } catch (_) { return ""; } };
function Cinema({ s, D }) {
  const L = useCassettes(D);
  const v = L.find((x) => x.status === "watching" || x.prog) || L.find((x) => x.fav) || L[0];
  if (!v) return <div className="wi"><Wt ic="at-cinema">CINÉMA</Wt><p className="w-vide">La salle est vide.</p></div>;
  return (<div className={"wi wob-c " + s} data-stop onClick={() => D.ouvrirVue({ name: "cinema", rec: v.id })}>
    <ObjetFace b={vhsBox(v)} cover={coverVhs(v)} />
    <span className="wob-t"><Wt ic="at-cinema">LA SÉANCE DU SOIR</Wt><b>{v.title}</b>{s !== "s" && <small className="muted">{v.kind === "serie" ? "Série" : "Film"}</small>}</span></div>);
}
function CinemaEtagere({ D }) {
  const L = useCassettes(D);
  if (!L.length) return <div className="wi"><Wt ic="at-cinema">CINÉMA</Wt><p className="w-vide">La salle est vide.</p></div>;
  const covers = Object.fromEntries(L.map((v) => [v.id, coverVhs(v)]));
  return (<div className="wi wl-e"><Wt ic="at-cinema">TES CASSETTES</Wt>
    <ObjetsEtagere livres={L.slice(0, 12).map(vhsBox)} covers={covers} onOpen={(b) => D.ouvrirVue({ name: "cinema", rec: b.id })} /></div>);
}
function CinemaV(p) { return p.w?.v === "etagere" ? <CinemaEtagere {...p} /> : <Cinema {...p} />; }
// Focus : une session de création minutée, d'un toucher
function Focus({ D }) {
  return (<div className="wi"><Wt ic="at-focus">FOCUS</Wt><p className="muted" style={{ marginTop: "auto" }}>Une session, ton texte, rien d'autre.</p><button className="w-go" data-stop onClick={() => D.ouvrirApp("@focus")}>Lancer une session</button></div>);
}
// une cartouche : une appli à ouvrir d'un geste
function Cart({ w, D }) {
  return <div className="wi wcart" style={{ alignItems: "center", justifyContent: "center" }}><Cartouche k={w?.k || "manuscrit"} S={D.S} pret={D.pret} /></div>;
}
function Dossier({ s, w, D }) {
  const d = w?.apps ? w : { nom: "Détente", apps: ["cinema", "arcade", "radio"] };
  return <div className={"wi wdos " + s}><Eventail apps={d.apps} S={D.S} pret={D.pret} n={s === "s" ? 3 : 5} /><span className="wdos-t"><b>{d.nom}</b><small>{d.apps.length} cartouche{d.apps.length > 1 ? "s" : ""}</small></span></div>;
}

// tes chiffres : les visites et les lecteurs des 7 derniers jours
function Chiffres({ s, D }) {
  const d = useQuery({ queryKey: ["stats", 7], queryFn: () => getStats(7), staleTime: 300000 }).data;
  const W = d?.works || []; const lect = W.reduce((a, w) => a + (w.readers || 0), 0); const min = W.reduce((a, w) => a + (w.minutes || 0), 0); const vis = d?.visitors ?? null;
  const top = [...W].sort((a, b) => (b.readers || 0) - (a.readers || 0))[0];
  return (<div className="wi" data-stop style={{ cursor: "pointer" }} onClick={() => D.ouvrirApp("stats")}><Wt ic="at-stats">TES CHIFFRES · 7 JOURS</Wt>
    <div style={{ display: "flex", gap: 16, marginTop: "auto", flexWrap: "wrap" }}>
      {[["VISITEURS", vis ?? "—"], ["LECTEURS", lect], ...(s !== "s" ? [["MINUTES LUES", Math.round(min)]] : [])].map(([l, v]) => <span key={l} style={{ display: "flex", flexDirection: "column" }}><b className="nxo-dot" style={{ fontSize: "calc(var(--cell)*.32)" }}>{typeof v === "number" ? v.toLocaleString("fr-FR") : v}</b><small className="muted" style={{ fontSize: 9.5, letterSpacing: ".14em" }}>{l}</small></span>)}</div>
    {s === "l" && top && <p className="muted" style={{ marginTop: 10 }}>En tête : <b style={{ color: "var(--ink)" }}>{top.title}</b></p>}</div>);
}
// publier : tes œuvres pas encore finies, ou qui ont une suite prête, et la prochaine chose à faire pour chacune
function Publication({ s, D }) {
  const { W } = useOeuvres(D.at); const rang = (w) => (w.prets.length ? 0 : w.date && w.etat === "prevu" ? 1 : w.etat === "cours" ? 2 : 3);
  const L = [...W].sort((a, b) => rang(a) - rang(b) || String(b.maj).localeCompare(String(a.maj))).slice(0, s === "l" ? 5 : s === "m" ? 3 : 1);
  if (!L.length) return <button className="wi" data-stop onClick={() => D.versGeste("creer")}><Wt ic="at-publish">PUBLIER</Wt><p className="muted" style={{ marginTop: "auto" }}>Ta première œuvre viendra ici.</p></button>;
  return (<div className={"wi wso pbw " + s} data-testid="wg-publier"><Wt ic="at-publish">PUBLIER</Wt><div className="wso-l">{L.map((w) => <button key={w.id} data-stop onClick={() => (w.c || w.o ? D.ouvrirVue({ name: "creations", fiche: w.c?.id, ouvre: w.c ? "" : w.o.id }) : D.versGeste("publier"))}>
    <span className="wso-i" style={w.im ? { backgroundImage: `url(${JSON.stringify(w.im)})` } : undefined}>{!w.im && w.titre[0]}</span><span className="wso-t"><b>{w.titre}</b><small>{suiteDe(w)}</small></span></button>)}</div></div>);
}
// YouTube : la vidéo à la une de ton salon (ce que tu regardes, écoutes)
function YouTube({ s, D }) {
  const L = (D.at.links || []).filter((l) => l.kind !== "app" && l.kind !== "site");
  const v = L.find((l) => l.kind === "watch") || L.find((l) => l.kind === "video") || L[0];
  const id = v ? (String(v.url || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1] : "";
  return (<div className="wi wyt" data-stop style={{ cursor: "pointer", backgroundImage: id ? `url("https://i.ytimg.com/vi/${id}/hqdefault.jpg")` : undefined }} onClick={() => D.ouvrirApp("salon")}>
    <Wt ic="at-salon">YOUTUBE</Wt>{v ? <b className="wyt-t">{v.title || "Vidéo"}</b> : <p className="w-vide">Ton salon attend ses vidéos.</p>}{s !== "s" && L.length > 1 && <small className="wyt-n">{L.length} liens dans ton salon</small>}</div>);
}
// les Carnets : dessiner, écrire, d'un geste
function Carnets({ s, D }) {
  return (<div className="wi wcn" data-stop><Wt ic="c-dessiner">CARNETS</Wt>
    <div className="wcn-a">{[["Ouvrir", () => D.ouvrirApp("carnet")], ...(s !== "s" ? [["Nouveau carnet", () => D.ouvrirApp("carnet")]] : [])].map(([l, f]) => <button key={l} className="w-go" onClick={f}>{l}</button>)}</div></div>);
}
// la Watchlist du Cinéma : les affiches de ta première liste
function Watchlist({ s, D }) {
  const W = D.at.config?.cinema_wl; const ids = (W?.listes || []).flatMap((l) => l.ids).filter((v, i, a) => a.indexOf(v) === i).slice(0, s === "l" ? 6 : s === "m" ? 4 : 1);
  const it = (id) => W?.items?.[id] || WL_CAT.find((x) => x.id === id);
  const hue = (t = "") => { let h = 0; for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  return (<div className="wi wwl" data-stop style={{ cursor: "pointer" }} onClick={() => D.ouvrirVue({ name: "cinema", sub: "liste" })}><Wt ic="at-cinema">WATCHLIST</Wt>
    {ids.length ? <div className="wwl-r">{ids.map((id) => { const x = it(id); if (!x) return null; return <span key={id} className="wwl-p" style={x.img ? { backgroundImage: `url(${JSON.stringify(imgSrc(x.img))})` } : { "--h": hue(x.t) }}>{!x.img && <b>{x.t}</b>}</span>; })}</div>
      : <p className="w-vide">Ta Watchlist t'attend.</p>}</div>);
}
// le Journal de bord : la dernière entrée
function Journal({ s, D }) {
  const L = useQuery({ queryKey: ["journal", "atelier"], queryFn: () => listJournal({ limit: 500 }), staleTime: 60000 }).data || [];
  const e = [...L].sort((a, b) => String(b.created_at || b.date || "").localeCompare(String(a.created_at || a.date || "")))[0];
  return (<div className="wi" data-stop style={{ cursor: "pointer" }} onClick={() => D.ouvrirApp("journal")}><Wt ic="at-journal">JOURNAL DE BORD</Wt>
    {e ? <><b style={{ marginTop: "auto", font: "600 16px/1.2 var(--ft)" }}>{e.title || "Sans titre"}</b>{s !== "s" && <small className="muted">{ago(e.created_at || e.date)}{L.length > 1 ? ` · ${L.length} entrées` : ""}</small>}</> : <p className="w-vide">Ton journal est vierge.</p>}</div>);
}
// 29 déc. (Brichel : « il faut de meilleurs widgets pour le Nexus Drive, comme la une ») : tous tes mondes défilent ; ou un seul, celui que tu choisis
function Univers({ s, D, w }) {
  const v = w?.v || ""; const U0 = D.at.universes || [], ch = Array.isArray(w?.mondes) ? w.mondes : []; const U = ch.length ? ch.map((id) => U0.find((u) => u.id === id)).filter(Boolean) : U0;
  if (v !== "seul") return <Une s={s} D={D} w={{ ...w, contenu: "mondes", mondes: U.map((u) => u.id), tetiere: "MES MONDES", ic: "at-drive" }} />;
  const u = ch.length ? U[0] : U.find((x) => x.pinned) || U[0];
  if (!u) return <div className="wi"><Wt ic="at-drive">MES MONDES</Wt><p className="w-vide">Crée ton premier monde.</p></div>;
  return (<div className="wi wun" data-stop style={{ cursor: "pointer", backgroundImage: u.cover ? `url(${JSON.stringify(imgSrc(u.cover))})` : undefined, "--c": u.color || "var(--acc)" }} onClick={() => D.ouvrirVue({ name: "universe", id: u.id })}>
    <span className="wun-k">{u.kanji || "界"}</span><b className="wun-n">{u.name}</b></div>);
}
const OeuvresD = (p) => <Une {...p} w={{ ...p.w, contenu: "drive", tetiere: "MES ŒUVRES", ic: "at-drive" }} />;
// le Nexus Drive sur le bureau : tes mondes, tes œuvres, tes derniers fichiers ; toucher une image ouvre son dossier
function DriveW({ s, D, w }) {
  const [o, setO] = useState(w?.ong || "mondes"); const at = D.at, U = at.universes || []; const nb = { s: 2, m: 4, l: 9, xl: 12 }[s] || 4;
  const L = useMemo(() => { const rec = (a, b) => String(b.updated_at || "").localeCompare(String(a.updated_at || "")); const I = at.items || [];
    const nbDe = (u) => I.filter((i) => i.universe_id === u.id && !i.fields?.template).length;
    if (o === "mondes") return [...U.filter((u) => u.pinned), ...U.filter((u) => !u.pinned)].map((u) => { const n = nbDe(u); return { id: u.id, t: u.name || "Monde", d: n ? `${n} élément${n > 1 ? "s" : ""}` : "Vide", img: u.cover, kj: u.kanji || "界", c: u.color, go: () => D.ouvrirVue({ name: "universe", id: u.id }) }; });
    if (o === "oeuvres") return I.filter(isOeuvre).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || rec(a, b)).map((x) => ({ id: x.id, t: x.title || "Sans titre", d: oeuvreFmt(x).label, img: x.image, kj: (x.title || "?")[0], go: () => D.ouvrirVue({ name: "oeuvre", id: x.id }) }));
    return I.filter((i) => !i.fields?.template && !i.fields?.vision && i.kind !== "scene" && !isOeuvre(i) && (i.title || i.image)).sort(rec).map((i) => { const u = U.find((x) => x.id === i.universe_id); return { id: i.id, t: i.title || "Sans titre", d: u?.name || "À ranger", img: i.image, kj: u?.kanji || (i.title || "?")[0], c: u?.color, go: () => (i.fields?.manuscrit ? D.ouvrirVue({ name: "manuscrit", id: i.id }) : u ? D.ouvrirVue({ name: "universe", id: u.id }) : D.ouvrirApp("universes")) }; }); }, [at.items, at.universes, o]); // eslint-disable-line react-hooks/exhaustive-deps
  const plus = L.length > nb; const V = plus ? L.slice(0, nb - 1) : L; const VIDE = { mondes: "Crée ton premier monde.", oeuvres: "Tes œuvres viendront ici.", recents: "Ton Drive est vide." };
  return (<div className={"wi wdr " + s}><div className="wdr-h"><Wt ic="at-drive">{s === "s" ? "DRIVE" : "NEXUS DRIVE"}</Wt>{s !== "s" && <div className="wdr-o" role="tablist">{[["mondes", "Mondes"], ["oeuvres", "Œuvres"], ["recents", "Récents"]].map(([k, l]) => <button key={k} role="tab" aria-selected={o === k} className={o === k ? "on" : ""} data-stop onClick={() => { setO(k); if (w) { w.ong = k; D.save?.(); } }} data-testid={"wdr-" + k}>{l}</button>)}</div>}</div>
    {V.length ? <div className="wdr-g">{V.map((x) => <button key={x.id} data-stop onClick={x.go} style={{ "--fc": x.c || "var(--acc)" }}><span className="wdr-i" style={x.img ? { backgroundImage: `url(${JSON.stringify(imgSrc(x.img))})` } : undefined}>{!x.img && <em>{x.kj}</em>}</span><b>{x.t}</b>{(s === "l" || s === "xl") && <small>{x.d}</small>}</button>)}
      {plus && <button data-stop onClick={() => D.ouvrirApp("universes")}><span className="wdr-i wdr-p"><em>+{L.length - V.length}</em></span><b>Tout voir</b>{(s === "l" || s === "xl") && <small>Nexus Drive</small>}</button>}</div> : <p className="w-vide" data-stop onClick={() => D.ouvrirApp("universes")}>{VIDE[o]}</p>}</div>);
}

// le tableau de bord d'une œuvre : avancement, mots, éléments, échéance ; et « son bureau » en un geste
function Oeuvre({ s, w, D }) {
  const O = (D.at.items || []).filter(isOeuvre).sort((a, b) => String(b.updated_at || "").localeCompare(String(a.updated_at || "")));
  const [i, setI] = useState(() => Math.max(0, O.findIndex((x) => x.id === w.oid)));
  const o = O[i % Math.max(1, O.length)];
  const enf = useMemo(() => (o ? (D.at.items || []).filter((x) => x.fields?.oeuvre_id === o.id) : []), [o, D.at.items]);
  const mots = useMemo(() => enf.reduce((n, x) => n + (stripHtml(x.content || "").match(/\S+/g) || []).length, 0), [enf]);
  if (!o) return <div className="wi"><Wt ic="ic:planning">ŒUVRE</Wt><p className="w-vide">Crée ta première œuvre pour suivre son avancement ici.</p></div>;
  const obj = +o.fields?.objectif_mots || 0; const pct = obj ? Math.min(100, Math.round((mots / obj) * 100)) : null;
  const ech = o.fields?.echeance || o.date; const j = ech ? Math.ceil((new Date(ech) - new Date()) / 864e5) : null;
  const suivant = () => { const n = (i + 1) % O.length; setI(n); w.oid = O[n].id; D.save(); };
  return (<div className="wi woe" data-stop style={{ "--c": o.fields?.color || "var(--acc)" }}>
    <Wt ic="ic:planning">ŒUVRE{O.length > 1 && s !== "s" ? <button className="woe-ch" onClick={suivant} aria-label="Œuvre suivante">›</button> : null}</Wt>
    <b className="woe-t" onClick={() => D.ouvrirVue({ name: "creations", fiche: o.id })}>{o.title || "Sans titre"}</b>
    <div className="woe-n"><span><em className="nxo-dot">{mots >= 1000 ? (mots / 1000).toFixed(mots >= 10000 ? 0 : 1) + "K" : mots}</em><small>MOTS</small></span>{s !== "s" && <span><em className="nxo-dot">{enf.length}</em><small>ÉLÉMENTS</small></span>}{j != null && s !== "s" && <span><em className="nxo-dot">{j >= 0 ? j + "J" : "!"}</em><small>{j >= 0 ? "ÉCHÉANCE" : "EN RETARD"}</small></span>}</div>
    {pct != null && <div className="woe-bar"><i style={{ width: pct + "%" }} /><small>{pct} % de {obj.toLocaleString("fr-FR")} mots</small></div>}
    {s === "l" && <div className="woe-a"><button className="w-go" onClick={() => window.dispatchEvent(new CustomEvent("nx-os-bureau-oeuvre", { detail: o.id }))}>Son bureau</button><button className="w-go" onClick={() => D.ouvrirApp("@focus")}>Une séance</button></div>}
  </div>);
}


// ============ 18 déc. : les variantes (comme les widgets d'un téléphone : plusieurs styles pour une même chose) ============
const estCalme = () => typeof document !== "undefined" && document.documentElement.classList.contains("nx-calme");
const JC = ["L", "M", "M", "J", "V", "S", "D"];
// l'horloge à aiguilles
function Aiguilles({ s, w }) {
  const d = useHeure(1000); const calme = estCalme();
  const h = d.getHours() % 12, m = d.getMinutes(), sec = d.getSeconds();
  return (<div className={"wi wa-aig" + (w?.fond ? " w-img" : "")}><Habillage w={w} />
    <svg viewBox="0 0 200 200" aria-label={`${pad(d.getHours())} h ${pad(m)}`}>
      <circle className="fd" cx="100" cy="100" r="92" />
      {Array.from({ length: 60 }, (_, i) => <rect key={i} className={i % 5 ? "t" : "t q"} x={i % 5 ? 99.4 : 98.5} y="12" width={i % 5 ? 1.2 : 3} height={i % 5 ? 5 : 11} transform={`rotate(${i * 6} 100 100)`} />)}
      {s !== "s" && [12, 3, 6, 9].map((n, i) => <text key={n} className="nb" x={100 + Math.sin(i * Math.PI / 2) * 66} y={100 - Math.cos(i * Math.PI / 2) * 66 + 7}>{n}</text>)}
      <rect className="hh" x="96" y="50" width="8" height="56" transform={`rotate(${(h + m / 60) * 30} 100 100)`} />
      <rect className="mm" x="98" y="24" width="4" height="82" transform={`rotate(${(m + sec / 60) * 6} 100 100)`} />
      {!calme && <g transform={`rotate(${sec * 6} 100 100)`}><rect className="ss" x="99.3" y="18" width="1.4" height="100" /></g>}
      <rect className="c" x="95" y="95" width="10" height="10" />
    </svg>
    {s !== "s" && <p className="wa-d">{JOURS[d.getDay()]} {d.getDate()} {MOIS[d.getMonth()]}</p>}
  </div>);
}
// l'affiche : l'heure en grand caractère, le jour et la date dessous
function AfficheH({ s, w }) {
  const d = useHeure(1000);
  return (<div className={"wi wa-af " + s + (w?.fond ? " w-img" : "")}><Habillage w={w} />
    <b className="wa-af-h" style={stylePolice(w)}>{pad(d.getHours())}:{pad(d.getMinutes())}</b>
    <span className="wa-af-j">{JOURS[d.getDay()].toUpperCase()}</span>
    <span className="wa-af-d">{d.getDate()} {MOIS[d.getMonth()]}</span>
  </div>);
}
// le calendrier du mois, aujourd'hui marqué ; une image derrière, si tu veux
function Calendrier({ s, w }) {
  const d = useHeure(60000); const y = d.getFullYear(), mo = d.getMonth();
  const prem = (new Date(y, mo, 1).getDay() + 6) % 7, n = new Date(y, mo + 1, 0).getDate();
  const cases = [...Array(prem).fill(null), ...Array.from({ length: n }, (_, i) => i + 1)];
  if (s === "s") return (<div className={"wi wa-cal s" + (w?.fond ? " w-img" : "")}><Habillage w={w} /><span className="wa-cal-m">{MOIS[mo].toUpperCase()}</span><b className="wa-cal-n" style={stylePolice(w)}>{d.getDate()}</b><span className="wa-cal-j">{JOURS[d.getDay()]}</span></div>);
  return (<div className={"wi wa-cal " + s + (w?.fond ? " w-img" : "")}><Habillage w={w} />
    <b className="wa-cal-t" style={stylePolice(w)}>{MOIS[mo][0].toUpperCase() + MOIS[mo].slice(1)}</b>
    <div className="wa-cal-g">{JC.map((j, i) => <i key={"h" + i}>{j}</i>)}{cases.map((c, i) => <span key={i} className={c === d.getDate() ? "auj" : ""}>{c || ""}</span>)}</div>
  </div>);
}
function HorlogeV(p) { const v = p.w?.v; return v === "aiguilles" ? <Aiguilles {...p} /> : v === "affiche" ? <AfficheH {...p} /> : v === "calendrier" ? <Calendrier {...p} /> : <Horloge {...p} />; }

// la radio : en bande (4 × 1), en disque, ou en platine
const useRadio = (D) => { const r = D.radio; const p = r?.pl || r?.list?.[0]; return { r, p, art: p ? p.cover || p.thumb || "" : "", titre: r?.pl ? r.info?.title || r.pl.title : p ? p.title : "Pas encore de station", sous: r?.pl ? (r.playing ? "En onde" : "En pause") : p ? "Ta radio" : "Ajoute une playlist" }; };
const RadioBoutons = ({ r, p, D, tout = true }) => (<span className="wrv-c" data-stop>{r?.pl ? <>{tout && <button onClick={r.prev} aria-label="Titre d'avant"><IoPlaySkipBack /></button>}<button className="jo" onClick={r.toggle} aria-label={r.playing ? "Pause" : "Lecture"}>{r.playing ? <IoPause /> : <IoPlay />}</button>{tout && <button onClick={r.next} aria-label="Titre suivant"><IoPlaySkipForward /></button>}</>
  : p ? <button className="jo" onClick={() => r.play(p)} aria-label="Lancer la radio"><IoPlay /></button> : <button className="jo" onClick={() => D.ouvrirApp("radio")} aria-label="Ouvrir la Radio"><IoPlay /></button>}</span>);
function RadioBande({ D, w }) {
  const { r, p, art, titre, sous } = useRadio(D);
  return (<div className={"wi wrv-b" + (r?.playing ? " joue" : "")}><span className="wrv-art" style={art ? { backgroundImage: `url(${JSON.stringify(art)})` } : undefined} /><span className="wrv-t"><b style={stylePolice(w)}>{titre}</b><small>{sous}</small></span><RadioBoutons r={r} p={p} D={D} /></div>);
}
function RadioDisque({ s, D, w }) {
  const { r, p, art, titre, sous } = useRadio(D);
  return (<div className={"wi wrv-d " + s + (r?.playing && !estCalme() ? " joue" : "")}>
    <span className="wrv-vinyle"><i className="sillons" /><i className="rond" style={art ? { backgroundImage: `url(${JSON.stringify(art)})` } : undefined} /></span>
    {s !== "s" && <span className="wrv-t"><b style={stylePolice(w)}>{titre}</b><small>{sous}</small></span>}
    <RadioBoutons r={r} p={p} D={D} tout={s !== "s"} />
  </div>);
}
function RadioPlatine({ s, D, w }) {
  const { r, p, art, titre } = useRadio(D);
  return (<div className={"wi wrv-p " + s + (r?.playing && !estCalme() ? " joue" : "")}>
    <span className="wrv-ecran" style={art ? { backgroundImage: `url(${JSON.stringify(art)})` } : undefined}>{!art && <b style={stylePolice(w)}>{titre}</b>}</span>
    <span className="wrv-hp" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</span>
    <span className="wrv-pl"><span className="wrv-vinyle"><i className="sillons" /><i className="rond" style={art ? { backgroundImage: `url(${JSON.stringify(art)})` } : undefined} /></span><i className="wrv-bras" /></span>
    <span className="wrv-bas"><small>{titre}</small><RadioBoutons r={r} p={p} D={D} tout={s === "l"} /></span>
  </div>);
}
function RadioV(p) { const v = p.w?.v; return v === "bande" ? <RadioBande {...p} /> : v === "disque" ? <RadioDisque {...p} /> : v === "platine" ? <RadioPlatine {...p} /> : <Radio {...p} />; }

// Alexandrie : la couverture en grand, ou l'étagère de tes livres
// tes livres, avec la jaquette que tu leur as donnée dans Alexandrie
const habille = (BOOKS, D) => (BOOKS || []).map((b) => habiller(b, D.at.config?.alexandrie?.spines?.[b.id]));
const useLivres = (D) => { const { books: B0 } = useAlexCatalog(); const S0 = D.at.config?.alexandrie?.spines; const BOOKS = useMemo(() => habille(B0, D), [B0, S0]); // eslint-disable-line react-hooks/exhaustive-deps
 
  const rd = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (_) { return d; } };
  const prog = rd("nx-alex-progress", {}); const covers = mergeCovers(rd("nx-alex-covers", {}), D.at.config?.alexandrie?.covers, {});
  const enCours = (BOOKS || []).filter((b) => prog[b.id]?.page > 0).sort((a, b) => (prog[b.id].at || 0) - (prog[a.id].at || 0));
  return { L: [...enCours, ...(BOOKS || []).filter((b) => !enCours.includes(b))], prog, covers }; };
function LectureCouv({ s, D }) {
  const { L, prog, covers } = useLivres(D); const b = L[0];
  if (!b) return <div className="wi"><Wt ic="at-alexandrie">ALEXANDRIE</Wt><p className="w-vide">La bibliothèque s'ouvre…</p></div>;
  const p = prog[b.id];
  return (<div className={"wi wl-c wob-c " + s} data-stop onClick={() => D.ouvrirVue({ name: "alexandrie", room: b.room, book: b.id })}><ObjetFace b={b} cover={covers[b.id]} />
    <span className="wl-c-t wob-t"><small>{p?.page > 0 ? `PAGE ${p.page + 1} / ${p.pages}` : "À LIRE"}</small>{s !== "s" && <b>{b.title}</b>}</span></div>);
}
function LectureEtagere({ s, D, face }) {
  const ouvre = (b) => D.ouvrirVue({ name: "alexandrie", room: b.room, book: b.id });
  const { L, prog, covers } = useLivres(D); const n = s === "l" ? 16 : s === "xl" ? 18 : 10;
  if (!L.length) return <div className="wi"><Wt ic="at-alexandrie">ALEXANDRIE</Wt><p className="w-vide">La bibliothèque s'ouvre…</p></div>;
  return (<div className={"wi wl-e " + s}><Wt ic="at-alexandrie">TON ÉTAGÈRE</Wt>
    {face ? <ObjetsFaces rangs={s === "l" ? 2 : 1} livres={L.slice(0, n)} covers={covers} prog={prog} onOpen={ouvre} />
      : s === "l" ? [0, 1].map((k) => <ObjetsEtagere key={k} livres={L.slice(k * 14, k * 14 + 14)} covers={covers} prog={prog} onOpen={ouvre} />) : <ObjetsEtagere livres={L.slice(0, 16)} covers={covers} prog={prog} onOpen={ouvre} />}</div>);
}
function LectureV(p) { const v = p.w?.v; return v === "couverture" ? <LectureCouv {...p} /> : v === "etagere" ? <LectureEtagere {...p} /> : v === "faces" ? <LectureEtagere {...p} face /> : <Lecture {...p} />; }

// ============ Photo : tes images (une, un diaporama, un mur d'inspiration, ou dans un petit appareil) ============
export const PHOTO_MAX = { photo: 12, mur: 40, appareil: 12 };
// une image réduite (1000 px), gardée sur l'appareil ; envoyée au serveur si possible (l'adresse remplace alors l'image)
export const reduireImage = (f, max = 1000, q = 0.82) => new Promise((ok) => { if (!f || !f.type.startsWith("image/")) return ok(null);
  const r = new FileReader(); r.onerror = () => ok(null); r.onload = () => { const im = new Image(); im.onerror = () => ok(null); im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); ok({ src: f.type === "image/gif" ? r.result : c.toDataURL("image/jpeg", q), w: im.width, h: im.height }); }; im.src = r.result; }; r.readAsDataURL(f); });
const DUREES = { diapo: 9000, "10min": 600000, "1h": 3600000 };
function usePhotoIndex(w, n) {
  const [i, setI] = useState(() => (w?.tour === "visite" && n > 1 ? Math.floor(Math.random() * n) : 0));
  useEffect(() => { if (n < 2) return undefined; if (w?.tour === "heure") { const f = () => setI(new Date().getHours() % n); f(); const t = setInterval(f, 60000); return () => clearInterval(t); }
    const ms = DUREES[w?.tour]; if (!ms) return undefined; const t = setInterval(() => setI((x) => (x + 1) % n), ms); return () => clearInterval(t); }, [w?.tour, n]);
  return n ? i % n : 0;
}
const demanderPerso = (w) => window.dispatchEvent(new CustomEvent("nx-wg-perso", { detail: w?.id }));
// la visionneuse : toucher une image l'ouvre en grand ; on passe à la suivante par les flèches ou en glissant ; Échap ou un toucher ferme
function Visionneuse({ L, i0, onClose }) {
  const [i, setI] = useState(i0); const n = L.length; const va = (d) => setI((x) => (x + d + n) % n);
  useEffect(() => { const k = (e) => { if (e.key === "Escape") { e.stopImmediatePropagation(); onClose(); } else if (e.key === "ArrowRight") va(1); else if (e.key === "ArrowLeft") va(-1); };
    window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); });
  let x0 = null;
  return createPortal(<div className="wv-ov" role="dialog" aria-label="Image en grand" data-testid="photo-visionneuse" onClick={onClose}
    onPointerDown={(e) => { x0 = e.clientX; }} onPointerUp={(e) => { if (x0 != null && Math.abs(e.clientX - x0) > 50) { e.stopPropagation(); va(e.clientX < x0 ? 1 : -1); } x0 = null; }}>
    <img key={i} src={L[i]} alt="" draggable="false" onClick={(e) => e.stopPropagation()} />
    {n > 1 && <><button className="wv-f g" onClick={(e) => { e.stopPropagation(); va(-1); }} aria-label="Précédente">‹</button><button className="wv-f d" onClick={(e) => { e.stopPropagation(); va(1); }} aria-label="Suivante">›</button><span className="wv-n">{i + 1} / {n}</span></>}
    <button className="wv-x" onClick={onClose} aria-label="Fermer">✕</button>
  </div>, document.body);
}
const enEdition = () => !!document.querySelector(".nxos.edit, .nxos .bureau.edit, [data-edit=\"1\"]");
function Photo({ s, w }) {
  // 19 déc. : un mur d'inspiration peut suivre un mur de Ma galerie (w.mur) ; sinon, ses propres images
  const murs = useMurs(); const lie = w?.v === "mur" && w?.mur ? murs.find((m) => m.id === w.mur) : null;
  const L = (lie ? lie.imgs : (w?.imgs || [])).filter(Boolean); const v = w?.v || "photo"; const i = usePhotoIndex(w, L.length); const fit = w?.cadre === "entiere" ? "contain" : "cover";
  const [vu, setVu] = useState(null); const ouvrir = (j) => { if (!enEdition()) setVu(j); };
  // l'image qui s'en va garde son mouvement pendant son fondu (classe « prev »), pour qu'elle ne saute pas
  const [prevI, setPrevI] = useState(-1); const lastI = useRef(i);
  useEffect(() => { if (lastI.current === i) return undefined; setPrevI(lastI.current); lastI.current = i; const t = setTimeout(() => setPrevI(-1), 2700); return () => clearTimeout(t); }, [i]);
  const vis = vu != null && L.length ? <Visionneuse L={L} i0={vu} onClose={() => setVu(null)} /> : null;
  const vide = !L.length && <button className="wp-vide" data-stop onClick={() => demanderPerso(w)}><IoImagesOutline size={22} /><span>{v === "mur" ? "Ton mur d'inspiration" : "Tes images"}</span><small>Toucher pour les choisir</small></button>;
  const mv = w?.mv || (L.length > 3 ? "defile" : "fixe"); const cleMur = L.join("|"); // d'autres images (un nouveau profil) : le mur repart de zéro, rien de l'ancien ne reste
  if (v === "mur") return (<div className={"wi wp-mur n" + Math.min(6, L.length) + " " + s}>{vide || (mv === "defile" && L.length > 1 ? <MurDefile key={cleMur} L={L} s={s} ouvrir={ouvrir} /> : mv === "relais" ? <MurRelais key={cleMur} L={L} ouvrir={ouvrir} /> : L.slice(0, 6).map((x, j) => <span key={j} data-stop role="button" aria-label="Voir en grand" onClick={() => ouvrir(j)} style={{ backgroundImage: `url(${JSON.stringify(x)})`, cursor: "zoom-in" }}>{j === 5 && L.length > 6 && <b className="wp-plus">+{L.length - 6}</b>}</span>))}{lie && L.length > 0 && <em className="wp-nom">{lie.nom}</em>}{vis}</div>);
  // diaporama doux : toutes les images posées l'une sur l'autre, la suivante apparaît en fondu, et l'image avance lentement (pas en mode Calme)
  const img = !L.length ? null : w?.tour === "diapo" && L.length > 1
    ? <span className="wp-diapo" data-stop onClick={() => ouvrir(i)}>{L.map((x, j) => <span key={j} className={"wp-img" + (j === i ? " on" : j === prevI ? " prev" : "")} style={{ backgroundImage: `url(${JSON.stringify(x)})`, backgroundSize: fit }} />)}</span>
    : <span className="wp-img" key={i} data-stop onClick={() => ouvrir(i)} style={{ backgroundImage: `url(${JSON.stringify(L[i])})`, backgroundSize: fit, cursor: "zoom-in" }} />;
  if (v === "appareil") return (<div className={"wi wp-app " + s}><span className="wp-ecran">{img || vide}</span><span className="wp-mol" aria-hidden="true"><i className="bague"><i /></i><i className="bt" /><i className="bt" /></span>{vis}</div>);
  return <div className={"wi wp-ph " + s}>{img || vide}{L.length > 1 && <span className="wp-pts" aria-hidden="true">{L.slice(0, 12).map((_, j) => <i key={j} className={j === i ? "on" : ""} />)}</span>}{vis}</div>;
}
export function PhotoPerso({ w, save, onClose, haut = null }) {
  const murs = useMurs();
  const [, maj] = useState(0); const [busy, setBusy] = useState(false); const [gal, setGal] = useState(false); const v = w.v || "photo"; const max = PHOTO_MAX[v] || 12;
  const L = w.imgs || (w.imgs = []);
  const set = (o) => { Object.assign(w, o); save(); maj((n) => n + 1); };
  const ajouter = async (files) => { setBusy(true); for (const f of [...files].slice(0, max - L.length)) { const r = await reduireImage(f); if (!r) continue; L.push(r.src); save(); maj((n) => n + 1); const idx = L.length - 1;
      atelierApi.upload(f).then((up) => { if (up?.url && L[idx] === r.src) { L[idx] = up.url; save(); maj((n) => n + 1); } }).catch(() => {}); } setBusy(false); };
  const bouge = (j, d) => { const k = j + d; if (k < 0 || k >= L.length) return; [L[j], L[k]] = [L[k], L[j]]; set({}); };
  return (<div className="hp-ov" onClick={(e) => { if (!e.target.closest(".hp-p")) onClose(); }}>
    <div className="hp-p" role="dialog" aria-label="Tes images" data-testid="photo-perso">
      <header><b>{v === "mur" ? "Ton mur d'inspiration" : "Tes images"}</b><button className="hp-x" onClick={onClose} aria-label="Fermer">✕</button></header>
      {haut}
      {v === "mur" && murs.length > 0 && <><small className="hp-h">SUIVRE UN MUR DE TA GALERIE</small>
        <div className="hp-eff wpp-murs">{[["", "Ses propres images"], ...murs.map((m) => [m.id, m.nom])].map(([k, l]) => <button key={k || "seul"} className={(w.mur || "") === k ? "on" : ""} onClick={() => set({ mur: k || undefined })} data-testid="photo-mur-lien">{l}</button>)}</div></>}
      {v === "mur" && w.mur && murs.some((m) => m.id === w.mur) ? <button className="hp-ouvrir" onClick={() => { onClose(); ouvrirMur(w.mur); }} data-testid="photo-mur-ouvrir">Arranger ce mur dans Ma galerie</button> : <>
      <small className="hp-h">{L.length} / {max} IMAGE{max > 1 ? "S" : ""}</small>
      <div className="wpp-g">{L.map((x, j) => <span key={j} className="wpp-t" style={{ backgroundImage: `url(${JSON.stringify(x)})` }}><button onClick={() => { L.splice(j, 1); set({}); }} aria-label="Retirer">✕</button><span><button onClick={() => bouge(j, -1)} disabled={!j} aria-label="Plus tôt">‹</button><button onClick={() => bouge(j, 1)} disabled={j === L.length - 1} aria-label="Plus tard">›</button></span></span>)}
        {L.length < max && <button className="wpp-plus" onClick={() => setGal(true)} data-testid="photo-galerie"><IoImagesOutline size={22} /><small>Ta galerie</small></button>}
        {L.length < max && <label className="wpp-plus" data-testid="photo-ajout"><input type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple hidden onChange={(e) => { ajouter(e.target.files); e.target.value = ""; }} /><IoAdd size={22} /><small>{busy ? "Un instant…" : "Ajouter"}</small></label>}</div></>}
      {v === "mur" && <><small className="hp-h">LE MOUVEMENT</small>
        <div className="hp-eff">{[["defile", "Défile"], ["relais", "Se relaie"], ["fixe", "Immobile"]].map(([k, l]) => <button key={k} className={(w.mv || "defile") === k ? "on" : ""} onClick={() => set({ mv: k })} data-testid={`mur-mv-${k}`}>{l}</button>)}</div></>}
      {v !== "mur" && <><small className="hp-h">QUAND ELLES CHANGENT</small>
        <div className="hp-eff wpp-tour">{[["fixe", "Jamais"], ["diapo", "Diaporama doux"], ["visite", "À chaque visite"], ["heure", "Selon l'heure"], ["10min", "Toutes les 10 min"], ["1h", "Toutes les heures"]].map(([k, l]) => <button key={k} className={(w.tour || "fixe") === k ? "on" : ""} onClick={() => set({ tour: k })}>{l}</button>)}</div>
        <small className="hp-h">CADRAGE</small>
        <div className="hp-eff">{[["remplir", "Remplir"], ["entiere", "L'image entière"]].map(([k, l]) => <button key={k} className={(w.cadre || "remplir") === k ? "on" : ""} onClick={() => set({ cadre: k })}>{l}</button>)}</div></>}
      <p className="hp-poids">Tes images restent à toi : elles ne servent qu'à ton bureau.</p>
      {gal && <ChoisirGalerie multi max={max - L.length} titre="Prendre dans ta galerie" onClose={() => setGal(false)} onChoisir={(C) => { C.forEach((x) => { if (!L.includes(x.src) && L.length < max) L.push(x.src); }); setGal(false); set({}); }} />}
    </div>
  </div>);
}

export const WIDGETS = {
  colle: { n: "Un mot", d: "Un mot collé sur ton bureau", z: ["s", "l"], C: MotW, cache: true },
  gens: { n: "Autour de toi", d: "Qui t'a écrit, commenté, commandé, soutenu", z: ["s", "m", "l"], C: GensW, exemple: { ex: 1 } },
  discussion: { n: "Messages", d: "Tes messages ; en grand, tu réponds d'ici", z: ["s", "m", "l"], app: "@discussion", C: DiscussionW, exemple: { ex: 1 } },
  chez: { n: "Chez les autres", d: "La porte de tes proches, et qui est dans son Atelier", z: ["s", "m", "l"], app: "@voyage", C: ChezW, exemple: { ex: 1 } },
  horloge: { n: "Horloge", d: "L'heure : sa police, son fond (thème, décor animé, tableau, ton image), neige ou sakura", z: ["s", "m", "l"], C: HorlogeV, perso: HorlogePerso,
    vars: [{ v: "", n: "Horloge", d: "Les chiffres, le jour, le kanji", z: ["s", "m", "l"] }, { v: "aiguilles", n: "Aiguilles", d: "Un cadran, ses aiguilles", z: ["s", "l"] }, { v: "affiche", n: "Affiche", d: "L'heure en grand caractère, le jour, la date", z: ["m", "l"] }, { v: "calendrier", n: "Calendrier", d: "Le mois, aujourd'hui marqué ; une image derrière si tu veux", z: ["s", "l"] }] },
  meteo: { n: "Météo", d: "Le temps qu'il fait chez toi, avec ta police et ton fond", z: ["s", "m"], C: Meteo, perso: (p) => <HorlogePerso {...p} titre="La météo" /> },
  une: { n: "À la une", d: "Tes créations publiées, qui défilent", z: ["m", "l", "xl"], app: "creations", C: Une,
    vars: [{ v: "", n: "Diaporama", d: "Une image en grand, un lent zoom, la suivante en fondu", z: ["m", "l", "xl"] }, { v: "mosaique", n: "Mosaïque", d: "Quatre à six affiches d'un coup d'œil", z: ["m", "l", "xl"] }, { v: "pellicule", n: "Pellicule", d: "Les affiches défilent lentement, comme une bande de film", z: ["m", "l", "xl"] }] },
  sortie: { n: "Prochaine sortie", d: "Le compte à rebours de ta prochaine publication", z: ["s", "m"], app: "creations", C: Sortie },
  sorties: { n: "Dernières sorties", d: "Ce qui vient de sortir sur ta Station : chapitres, épisodes, musiques", z: ["s", "m", "l"], app: "creations", C: Sorties },
  reprendre: { n: "Reprendre", d: "Ton manuscrit et tes fiches touchés récemment", z: ["m", "l"], app: "manuscrit", C: Reprendre },
  semaine: { n: "Ta semaine d'écriture", d: "Le temps passé en immersion, jour par jour", z: ["m", "l"], app: "manuscrit", C: Semaine },
  note: { n: "Note rapide", d: "Capturer une idée en deux secondes, rangée dans l'Inbox", z: ["s", "m"], app: "inbox", C: Note },
  oeuvresd: { n: "Mes œuvres", d: "Les œuvres de ton Drive, publiées ou non ; toucher ouvre leur dossier", z: ["s", "m", "l", "xl"], app: "universes", C: OeuvresD,
    vars: [{ v: "", n: "Diaporama", d: "Tes œuvres en grand, l'une après l'autre", z: ["m", "l", "xl", "s"] }, { v: "mosaique", n: "Mosaïque", d: "Quatre à six œuvres d'un coup d'œil", z: ["m", "l", "xl"] }, { v: "pellicule", n: "Pellicule", d: "Leurs affiches défilent lentement", z: ["m", "l", "xl"] }] },
  drive: { n: "Nexus Drive", d: "Tes mondes, tes œuvres et tes derniers fichiers ; toucher une image ouvre son dossier", z: ["m", "l", "xl", "s"], app: "universes", C: DriveW },
  acces: { n: "Documents récents", d: "Tes documents récents du Drive", z: ["s", "m", "l"], app: "universes", C: Acces },
  avenir: { n: "À venir", d: "Tes tâches datées, les plus proches d'abord", z: ["m", "l"], app: "tasks", C: Avenir },
  taches: { n: "Tâches", d: "Tes tâches à faire, à cocher d'ici", z: ["s", "m", "l"], app: "tasks", C: Taches },
  radio: { n: "Radio", d: "Le disque en cours, lecture et morceau suivant, avec ta police et ton fond", z: ["s", "m", "l", "b"], app: "radio", C: RadioV, perso: (p) => <HorlogePerso {...p} titre="La radio" />,
    vars: [{ v: "", n: "Radio", d: "Le disque en cours, lecture et suivant", z: ["s", "m"] }, { v: "bande", n: "En écoute", d: "Une bande : la pochette, le titre, les commandes", z: ["b"] }, { v: "disque", n: "Disque", d: "Le vinyle qui tourne, la pochette au centre", z: ["s", "m"] }, { v: "platine", n: "Platine", d: "Un écran pour la pochette, une platine et son bras", z: ["m", "l"] }] },
  vinyles: { n: "Mes vinyles", d: "Tes albums préférés, un vinyle à la fois : glisse pour passer au suivant", z: ["s", "m", "l"], C: Vinyles,
    vars: [{ v: "", n: "Carte", d: "La pochette, le disque et le titre", z: ["s", "m", "l"] }, { v: "socle", n: "Posé", d: "Le vinyle sur son socle, sans fond, comme chez toi", z: ["s", "m", "l"] }, { v: "disque", n: "Disque", d: "Le disque seul sur son socle, sans fond", z: ["s", "m", "l"] }], perso: (p) => <VinylesPerso {...p} />, exemple: { ex: EX_DISQUES } },
  lecture: { n: "Alexandrie", d: "Reprendre une lecture", z: ["s", "m", "l"], app: "alexandrie", C: LectureV,
    vars: [{ v: "", n: "Reprendre", d: "Le livre en cours, la page où tu en es", z: ["s", "m"] }, { v: "couverture", n: "Couverture", d: "La couverture en grand", z: ["s", "l"] }, { v: "etagere", n: "Étagère", d: "Tes livres de profil, les commencés d'abord", z: ["m", "l"] }, { v: "faces", n: "De face", d: "Tes couvertures, à faire glisser", z: ["m", "l"] }] },
  photo: { n: "Photo", d: "Tes images : une, un diaporama, un mur d'inspiration, ou dans un petit appareil", z: ["s", "m", "l", "xl"], C: Photo, perso: PhotoPerso,
    vars: [{ v: "", n: "Photo", d: "Une image, ou plusieurs qui changent", z: ["s", "m", "l", "xl"] }, { v: "mur", n: "Mur d'inspiration", d: "Tes images défilent, se relaient, ou restent en mosaïque", z: ["m", "l", "xl"] }, { v: "appareil", n: "Appareil", d: "Ton image dans un petit appareil, molette à côté", z: ["m"] }] },
  arcade: { n: "Arcade", d: "Tes jeux, le Tournoi des Légendes, le problème du jour…", z: ["s", "m", "l", "xl"], app: "arcade", C: ArcadeV, vars: ARCADE_VARS },
  cinema: { n: "La séance du soir", d: "Le film du soir au cinéma Nexus", z: ["m", "l"], app: "cinema", C: CinemaV,
    vars: [{ v: "", n: "La séance", d: "La cassette du soir, sa boîte", z: ["m", "l"] }, { v: "etagere", n: "Étagère", d: "Tes cassettes rangées côte à côte", z: ["m", "l", "xl"] }] },
  watchlist: { n: "Watchlist", d: "Les films et séries que tu as envie de voir", z: ["s", "m", "l"], app: "cinema", C: Watchlist },
  journal: { n: "Journal de bord", d: "Ta dernière entrée du journal", z: ["s", "m"], app: "journal", C: Journal },
  chiffres: { n: "Ton public", d: "Visiteurs et lecteurs des 7 derniers jours", z: ["s", "m", "l"], app: "stats", C: Chiffres },
  publication: { n: "Publier", d: "Tes œuvres, et la prochaine chose à faire", z: ["s", "m", "l"], app: "creations", C: Publication },
  oeuvre: { n: "Œuvre", d: "Le tableau de bord d'une œuvre : mots, éléments, échéance, objectif", z: ["s", "m", "l"], app: "creations", C: Oeuvre },
  youtube: { n: "YouTube", d: "La vidéo à la une de ton salon", z: ["s", "m", "l"], app: "salon", C: YouTube },
  carnets: { n: "Carnets", d: "Ouvrir tes carnets, en commencer un", z: ["s", "m"], app: "carnet", C: Carnets },
  univers: { n: "Mes mondes", d: "Tous tes mondes, qui défilent", z: ["s", "m", "l", "xl"], app: "universes", C: Univers,
    vars: [{ v: "", n: "Diaporama", d: "Tes mondes en grand, l'un après l'autre", z: ["m", "l", "xl", "s"] }, { v: "mosaique", n: "Mosaïque", d: "Quatre à six mondes d'un coup d'œil", z: ["m", "l", "xl"] }, { v: "pellicule", n: "Pellicule", d: "Les affiches de tes mondes défilent lentement", z: ["m", "l", "xl"] }, { v: "seul", n: "Un seul monde", d: "Celui que tu choisis, en grande affiche", z: ["s", "m", "l"] }] },
  focus: { n: "Focus", d: "Lancer une session de création", z: ["s", "m"], app: "@focus", C: Focus },
  holo: { n: "Hologramme", d: "Une image, un GIF ou une petite vidéo (2 Mo au plus), projetée, dans un pins, ou sur une dalle de pixels qui fait tourner tes boucles", z: ["s", "m", "l"], C: Holo, perso: HoloPerso },
  mot: { n: "Le mot du jour", d: "Une phrase qui donne envie de créer", z: ["m", "l"], C: Mot },
  notes: { n: "Notes", d: "Un mot à garder sous la main", z: ["s", "m", "l"], C: Notes },
  raccourcis: { n: "Raccourcis", d: "Tes applis dans un même carré, d'un toucher", z: ["s", "m", "l"], C: Raccourcis, perso: true,
    vars: [{ v: "", n: "Icônes", d: "Les icônes seules", z: ["s", "m"] }, { v: "noms", n: "Avec les noms", d: "Une liste simple : l'icône et le nom, sans image", z: ["m", "l"] }] },
  cart: { n: "Cartouche", d: "Une appli, posée sur le bureau : toucher pour l'ouvrir. Pose-la sur une autre pour les ranger en éventail", z: ["s"], C: Cart, choix: 1, exemple: { k: "manuscrit" } },
  dossier: { n: "Éventail de cartouches", d: "Plusieurs artefacts réunis sous un titre, en éventail ; toucher l'ouvre en grand", z: ["s", "m"], C: Dossier, choix: 1 },
};
// les aperçus de la page des widgets : des images d'exemple (les décors de la Station), pour voir le style avant de choisir les tiennes
const EX_IMG = DECORS.filter((d) => d.thumb).slice(4, 10).map((d) => d.thumb);
WIDGETS.photo.exemple = { imgs: EX_IMG };
WIDGETS.holo.exemple = { src: EX_IMG[0], mt: "image" };

// ============ Le crayon d'un widget (18 déc.) : d'abord son style (les variantes, en vrai aperçu), puis seulement ce qui a du sens pour lui ============
function ApercuStyle({ T, V, w, D }) {
  const z = V.z[0]; const [c, r] = SZ[z]; const cell = 60, gw = c * cell + (c - 1) * 6, gh = r * cell + (r - 1) * 6, k = Math.min(1, 116 / gw, 70 / gh); const C = T.C;
  return <span className="hp-st-ap" style={{ "--cell": cell + "px" }}><span className="wg" style={{ position: "absolute", left: "50%", top: "50%", width: gw, height: gh, transform: `translate(-50%,-50%) scale(${k})`, pointerEvents: "none" }}><C s={z} w={{ ...(T.exemple || {}), ...w, v: V.v }} D={D} /></span></span>;
}
// les applis du carré : on coche celles qu'on veut, dans l'ordre où on les touche
function RaccourcisPerso({ w, save, onClose, haut, D }) {
  const [, maj] = useState(0); const tous = [...(D?.apps || []).filter((k) => PAGES[k]), "@shop", "settings"].filter((k, i, a) => a.indexOf(k) === i);
  const nom = (k) => PAGES[k]?.label || ({ "@shop": "Nexus Shop", settings: "Réglages" })[k] || k;
  const L = Array.isArray(w.apps) ? w.apps : [];
  const bascule = (k) => { w.apps = L.includes(k) ? L.filter((x) => x !== k) : [...L, k].slice(0, 12); save(); maj((n) => n + 1); };
  return (<div className="hp-ov" onClick={(e) => { if (!e.target.closest(".hp-p")) onClose(); }}><div className="hp-p" role="dialog" aria-label="Personnaliser : Raccourcis" data-testid="widget-perso">
    <header><b>Raccourcis</b><button className="hp-x" onClick={onClose} aria-label="Fermer">✕</button></header>{haut}
    <small className="hp-h">TES APPLIS {L.length ? `· ${L.length} / 12` : ""}</small>
    <div className="hp-eff rac-ch">{tous.map((k) => <button key={k} className={L.includes(k) ? "on" : ""} onClick={() => bascule(k)} data-testid={`rac-${k}`}><RefIcon r={k} size={16} fallback="home" /> {nom(k)}</button>)}</div>
    {L.length > 0 && <button className="hp-ret" onClick={() => { w.apps = []; save(); maj((n) => n + 1); }}>Revenir aux applis de base</button>}
  </div></div>);
}
// À la une : toutes tes créations publiées, ou seulement celles que tu choisis
function UnePerso({ w, save, onClose, haut }) {
  const [, maj] = useState(0); const C = useCreations().filter((c) => !c.brouillon && (c.has_poster || c.poster)), L = Array.isArray(w.cr) ? w.cr : [];
  const tape = (id) => { w.cr = L.includes(id) ? L.filter((x) => x !== id) : [...L, id]; delete w.contenu; save(); maj((n) => n + 1); };
  return (<div className="hp-ov" onClick={(e) => { if (!e.target.closest(".hp-p")) onClose(); }}><div className="hp-p" role="dialog" aria-label="Personnaliser : À la une" data-testid="widget-perso">
    <header><b>À la une</b><button className="hp-x" onClick={onClose} aria-label="Fermer">✕</button></header>{haut}
    <small className="hp-h">{L.length ? `TES CRÉATIONS PUBLIÉES · ${L.length}` : "TES CRÉATIONS PUBLIÉES · TOUTES"}</small>
    <div className="hp-mondes">{C.map((c) => <button key={c.id} className={L.includes(c.id) ? "on" : ""} onClick={() => tape(c.id)} aria-pressed={L.includes(c.id)}><span style={{ backgroundImage: `url(${JSON.stringify(posterUrl(c.id, c.updated_at, 240))})` }} /><b>{c.title}</b></button>)}</div>
    {L.length > 0 && <button className="hp-ret" onClick={() => { w.cr = []; save(); maj((n) => n + 1); }}>Montrer toutes mes créations</button>}
  </div></div>);
}
export function WidgetPerso({ w, save, onClose, D }) {
  const T = WIDGETS[w.t]; const [, maj] = useState(0); const v = w.v || "";
  const choisir = (nv) => { w.v = nv; const z = T.vars.find((x) => x.v === nv)?.z || T.z; if (!z.includes(w.s)) w.s = z[0]; save(); maj((n) => n + 1); };
  const haut0 = T.vars ? <><small className="hp-h">LE STYLE</small><div className="hp-styles">{T.vars.map((V) => <button key={V.v || "base"} className={v === V.v ? "on" : ""} onClick={() => choisir(V.v)} data-testid={`style-${w.t}-${V.v || "base"}`}><ApercuStyle T={T} V={V} w={w} D={D} /><b>{V.n}</b></button>)}</div></> : null;
  // 19 déc. (Brichel : « pourquoi je ne peux pas modifier la taille ? ») : la taille, dans le crayon de chaque widget ;
  // le bureau la fait toujours tenir dans l'écran (une case qui ne rentre pas rapetisse, elle ne déborde jamais)
  const tailles = (T.vars?.find((x) => x.v === v)?.z || T.z || []); const NOMS_T = { b: "Bande", s: "Petit", m: "Moyen", l: "Grand", xl: "Très grand" };
  const haut = <>{haut0}{tailles.length > 1 && <><small className="hp-h">LA TAILLE</small><div className="hp-eff hp-tailles">{tailles.map((z) => <button key={z} className={w.s === z ? "on" : ""} onClick={() => { w.s = z; save(); maj((n) => n + 1); }} data-testid={`taille-${z}`}>{NOMS_T[z] || z}</button>)}</div></>}</>;
  const p = { w, save, onClose, haut };
  if (w.t === "horloge") return <HorlogePerso {...p} titre="L'horloge" police={v === "aiguilles" ? null : v === "calendrier" ? "18" : "12:34"} />;
  if (w.t === "meteo") return <HorlogePerso {...p} titre="La météo" police="21°" />;
  if (w.t === "radio") return <HorlogePerso {...p} titre="La radio" police="Aa" fond={v === "" || v === "disque"} effet={v === ""} />;
  if (fondGenerique({ ...w, v }) && w.t !== "radio" && w.t !== "vinyles") return <HorlogePerso {...p} titre={T.n} police={null} effet={false} />;
  if (w.t === "photo") return <PhotoPerso {...p} />;
  if (w.t === "vinyles") return <VinylesPerso {...p} />;
  if (w.t === "holo") return <HoloPerso {...p} />;
  if (w.t === "raccourcis") return <RaccourcisPerso {...p} D={D} />;
  if (w.t === "univers") { const U = D?.at?.universes || [], seul = v === "seul", L = Array.isArray(w.mondes) ? w.mondes : [];
    const tape = (id) => { w.mondes = seul ? [id] : L.includes(id) ? L.filter((x) => x !== id) : [...L, id]; save(); maj((n) => n + 1); };
    return (<div className="hp-ov" onClick={(e) => { if (!e.target.closest(".hp-p")) onClose(); }}><div className="hp-p" role="dialog" aria-label="Personnaliser : Mes mondes" data-testid="widget-perso">
      <header><b>Mes mondes</b><button className="hp-x" onClick={onClose} aria-label="Fermer">✕</button></header>{haut}
      <small className="hp-h">{seul ? "QUEL MONDE ?" : L.length ? `LESQUELS ? · ${L.length}` : "LESQUELS ? · TOUS"}</small>
      <div className="hp-mondes">{U.map((u) => <button key={u.id} className={L.includes(u.id) ? "on" : ""} onClick={() => tape(u.id)} aria-pressed={L.includes(u.id)} data-testid={"mo-" + u.id}><span style={u.cover ? { backgroundImage: `url(${JSON.stringify(imgSrc(u.cover))})` } : undefined}>{!u.cover && (u.kanji || "界")}</span><b>{u.name}</b></button>)}</div>
      {L.length > 0 && <button className="hp-ret" onClick={() => { w.mondes = []; save(); maj((n) => n + 1); }}>{seul ? "Laisser la Station choisir" : "Montrer tous mes mondes"}</button>}
    </div></div>); }
  if (w.t === "une") return <UnePerso {...p} />;
  return (<div className="hp-ov" onClick={(e) => { if (!e.target.closest(".hp-p")) onClose(); }}><div className="hp-p" role="dialog" aria-label={"Personnaliser : " + T.n} data-testid="widget-perso">
    <header><b>{T.n}</b><button className="hp-x" onClick={onClose} aria-label="Fermer">✕</button></header>{haut}</div></div>);
}
