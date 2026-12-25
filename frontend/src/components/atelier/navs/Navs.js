import { Attente } from "@/components/Reponse";
import { useEffect, useMemo, useRef, useState, lazy, Suspense } from "react";
import { createPortal } from "react-dom";
import { useCoque } from "@/components/atelier/Coques";
import { IoClose as IoCloseIcon, IoCreateOutline } from "react-icons/io5";
import { appliGeste, useGlisse } from "@/components/atelier/navs/Volets";
import { IoChevronForward as IoCf, IoSearch, IoSettingsOutline, IoExitOutline, IoPlay, IoPause, IoPlaySkipForward, IoPlaySkipBack, IoChevronBack, IoChevronForward, IoAppsOutline, IoMoonOutline, IoHomeOutline } from "react-icons/io5";
import { PAGES } from "@/components/atelier/groups";
import { isOeuvre, oeuvreFmt, imgSrc } from "@/lib/atelier";
import { NxIcon, useAtelierIconPack } from "@/lib/icons";
import { EQUIPE, faceUrl } from "@/data/equipe";
import { PONT_EQUIPE, scriptPont } from "@/data/equipe/pont";
import Dialogue from "@/components/equipe/Dialogue";
import { useApp } from "@/context/AppContext";
import "@/components/atelier/navs/navs.css";

const Veille = lazy(() => import("@/components/atelier/navs/Veille"));

// ============ Les navigations de l'Atelier : le Hall, le Lanceur, l'Antre ============
// Une navigation ne change que la façon d'aller quelque part : tes pages, tes données et tes gestes restent les mêmes.
// L'accueil (le Pont) prend la mise en page choisie ; les pages s'ouvrent ensuite à côté du menu de gauche (en bas sur téléphone).
export const NAVS = [["hall", "Le Hall", "Un hall de verre : ton œuvre à la une, ce que tu continues, tes œuvres"], ["lanceur", "Le Lanceur", "Tes œuvres en grandes cartes, comme une bibliothèque de jeux"], ["antre", "L'Antre", "Tes widgets sur ton fond : l'heure, ta radio, ce qui t'attend"]];
export const isNav = (m) => NAVS.some(([k]) => k === m);
const greet = (h) => (h < 5 ? "Bonne nuit" : h < 12 ? "Bonjour" : h < 18 ? "Bon après-midi" : "Bonsoir");
const ago = (d) => { if (!d) return ""; const m = Math.round((Date.now() - new Date(d).getTime()) / 60000); if (m < 60) return m <= 1 ? "à l'instant" : `il y a ${m} min`; const h = Math.round(m / 60); if (h < 24) return `il y a ${h} h`; const j = Math.round(h / 24); return j === 1 ? "hier" : `il y a ${j} jours`; };
const KIND_FR = { note: "Note", scene: "Scène", character: "Personnage", place: "Lieu", lore: "Lore", event: "Événement", document: "Document", inspiration: "Inspiration", file: "Fichier", moodboard: "Moodboard", table: "Tableau", checklist: "Checklist", board: "Board" };
const label = (p) => PAGES[p]?.label || PAGES[p]?.tab || p;
const PIcon = ({ p, size = 20 }) => {
  const atPack = useAtelierIconPack(); const ri = useRailIcons(); const pack = ri && ri !== "lanceur" ? ri : atPack;
  if (ri === "lanceur" && ICP[p]) return <em className="nxv-ic" style={{ width: size, height: size }}>{sv(ICP[p])}</em>;
  const I = PAGES[p]?.Icon; const orig = I ? <I size={size} /> : <b className="nxv-kj">{PAGES[p]?.kj || "?"}</b>;
  return PAGES[p]?.ic && pack && pack !== "orig" ? <NxIcon pack={pack} name={PAGES[p].ic} size={size}>{orig}</NxIcon> : orig;
};
function useClock(ms = 15000) { const [t, setT] = useState(new Date()); useEffect(() => { const i = setInterval(() => setT(new Date()), ms); return () => clearInterval(i); }, [ms]); return t; }
const Im = ({ src, cls = "", children }) => <span className={"im " + cls} style={src ? { "--im": `url(${JSON.stringify(src)})` } : undefined}>{children}</span>;

// « à la une », comme sur le Pont du Classique : tes œuvres épinglées, puis tes univers épinglés ;
// si rien n'est épinglé, tes œuvres de l'Atelier, puis tes univers les plus actifs
function useOeuvres(D) {
  return useMemo(() => {
    const oe = (D.at.items || []).filter(isOeuvre); const unis = D.at.universes || [];
    const deO = (o) => { const u = unis.find((x) => x.id === o.universe_id); return { id: "o:" + o.id, k: "oeuvre", ref: o.id, t: o.title || "Sans titre", type: oeuvreFmt(o).label + (u ? " · " + u.name : ""), ph: o.fields?.logline || o.fields?.pitch || "", img: o.image ? imgSrc(o.image) : "" }; };
    const deU = (u) => ({ id: "u:" + u.id, k: "uni", ref: u.id, t: u.name, type: "Univers", ph: u.description || u.pitch || "", img: u.cover ? imgSrc(u.cover) : "" });
    const pinO = oe.filter((o) => o.pinned), pinU = unis.filter((u) => u.pinned);
    const l = [...pinO.map(deO), ...pinU.map(deU)];
    if (l.length) return l;
    const actifs = []; const vu = new Set(); (D.at.items || []).forEach((i) => { const u = unis.find((x) => x.id === i.universe_id); if (u && !vu.has(u.id)) { vu.add(u.id); actifs.push(u); } });
    return [...oe.slice(0, 6).map(deO), ...actifs.slice(0, 4).map(deU)];
  }, [D.at.items, D.at.universes]); // eslint-disable-line react-hooks/exhaustive-deps
}
// ce qu'on reprend : les fiches touchées récemment (le manuscrit d'abord)
function useReprendre(D) {
  return useMemo(() => { const l = [...(D.ms ? [D.ms] : []), ...D.recents.filter((i) => i.id !== D.ms?.id)].slice(0, 6);
    return l.map((i) => ({ id: i.id, t: i.title || "Sans titre", k: i.fields?.manuscrit ? "Manuscrit" : KIND_FR[i.kind] || "Fiche", a: ago(i.updated_at || i.created_at), x: `${i.fields?.manuscrit ? "Manuscrit" : KIND_FR[i.kind] || "Fiche"} · ${ago(i.updated_at || i.created_at)}`, img: D.imgOfItem(i), it: i })); }, [D.ms, D.recents]); // eslint-disable-line react-hooks/exhaustive-deps
}

// ta semaine d'écriture : le registre des immersions de tes manuscrits (date, secondes, mots), du lundi au dimanche
const JOURS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
function useSemaine(D) {
  return useMemo(() => { const now = new Date(), lun = new Date(now); lun.setHours(0, 0, 0, 0); lun.setDate(lun.getDate() - ((now.getDay() + 6) % 7));
    const min = Array(7).fill(0); let mots = 0;
    (D.at.items || []).forEach((i) => (i.fields?.manuscrit?.immersions || []).forEach((r) => { const d = new Date(r.d); const k = Math.floor((d - lun) / 864e5); if (k >= 0 && k < 7) { min[k] += (r.s || 0) / 60; mots += r.m || 0; } }));
    return { min: min.map(Math.round), tot: Math.round(min.reduce((a, b) => a + b, 0)), mots, auj: (now.getDay() + 6) % 7 }; }, [D.at.items]); // eslint-disable-line react-hooks/exhaustive-deps
}
const hTxt = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`);
function Semaine({ D, cls = "" }) {
  const S = useSemaine(D); const mx = Math.max(...S.min, 1);
  return (
    <div className={"w cut w-week nxv-week " + cls} data-testid="nav-semaine"><span className="k">TA SEMAINE D'ÉCRITURE</span><span className="tot">{hTxt(S.tot)}<small>{S.mots ? ` · ${S.mots.toLocaleString("fr-FR")} mots` : ""} en immersion</small></span>
      <div className="bars">{S.min.map((v, i) => <span key={i} className={i === S.auj ? "on" : ""}><i style={{ height: `${i <= S.auj ? Math.max(3, (v / mx) * 100) : 3}%` }} />{JOURS[i][0]}</span>)}</div>
      {!S.tot && <small className="nxv-vide">Lance une immersion dans le Manuscrit : ton temps s'inscrit ici.</small>}</div>
  );
}
// à venir : tes tâches qui ont une date, les plus proches d'abord
function useAvenir(D) {
  return useMemo(() => { const t0 = new Date(); t0.setHours(0, 0, 0, 0);
    return (D.at.tasks || []).filter((x) => !x.done && x.due && new Date(x.due) >= t0).sort((a, b) => String(a.due).localeCompare(String(b.due))).slice(0, 4)
      .map((x) => { const d = new Date(x.due); const j = Math.round((d - t0) / 864e5); return { id: x.id, t: x.title, j: d.getDate(), m: d.toLocaleDateString("fr-FR", { month: "short" }).replace(".", "").toUpperCase(), x: j === 0 ? "aujourd'hui" : j === 1 ? "demain" : `dans ${j} jours` }; }); }, [D.at.tasks]); // eslint-disable-line react-hooks/exhaustive-deps
}
function Avenir({ D, openPage, cls = "" }) {
  const A = useAvenir(D);
  return (
    <div className={"hv-bloc cut nxv-avenir " + cls}><h3>À venir</h3>{A.length ? <div className="hv-ven">{A.map((a) => <button key={a.id} type="button" onClick={() => openPage("tasks")}><span className="d cut">{a.j}<small>{a.m}</small></span><span><b>{a.t}</b><span>{a.x}</span></span></button>)}</div> : <p className="nxv-vide">Rien de daté. Donne une échéance à une tâche du Cockpit.</p>}</div>
  );
}

// le thème de la Station est-il clair ? (comme le thème « clair » du prototype : verre crème au lieu du verre sombre)
const lum = (c) => { const m = String(c).match(/#([0-9a-f]{6})/i) || []; if (!m[1]) { const r = String(c).match(/(\d+)\D+(\d+)\D+(\d+)/); return r ? (0.2126 * r[1] + 0.7152 * r[2] + 0.0722 * r[3]) / 255 : 0; } const n = parseInt(m[1], 16); return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255; };
// la texture des navigations : selon le thème (verre sombre ou crème), verre Apple, ou toujours sombre
export const TEXTURES = ["auto", "verre", "sombre"];
export const lireTexture = () => { try { const t = localStorage.getItem("nx-texture"); return TEXTURES.includes(t) ? t : "auto"; } catch (_) { return "auto"; } };
export const lireVerre = () => { try { const o = localStorage.getItem("nx-glass-op"), f = localStorage.getItem("nx-glass-flou"); return { op: o === null ? null : +o, flou: f === null ? null : +f }; } catch (_) { return { op: null, flou: null }; } };
const poserTexture = () => { try { const r = document.documentElement; r.dataset.nxTex = lireTexture(); const v = lireVerre();
  if (v.op === null) r.style.removeProperty("--nx-op"); else r.style.setProperty("--nx-op", String(v.op));
  if (v.flou === null) r.style.removeProperty("--nx-flou"); else r.style.setProperty("--nx-flou", v.flou + "px"); } catch (_) { /* rien */ } };
export const reglerVerre = (k, v) => { try { if (v === null) localStorage.removeItem(k === "op" ? "nx-glass-op" : "nx-glass-flou"); else localStorage.setItem(k === "op" ? "nx-glass-op" : "nx-glass-flou", String(v)); } catch (_) { /* rien */ } poserTexture(); };
poserTexture();
export const choisirTexture = (t) => { try { localStorage.setItem("nx-texture", t); } catch (_) { /* rien */ } poserTexture(); window.dispatchEvent(new Event("nx-texture")); };
// renvoie les classes à poser : " clair" (thème clair), " verre" (verre Apple), rien (verre sombre)
// l'encre la plus lisible sur la couleur d'accent (contraste WCAG : noir ou blanc)
const encreSur = (c) => { try { const m = String(c).match(/#([0-9a-f]{6})/i); let v; if (m) v = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)); else { const r = String(c).match(/[\d.]+/g); if (!r) return "#0a0a0a"; v = r.slice(0, 3).map(Number); if (/color\(srgb/.test(c)) v = v.map((x) => x * 255); }
  const L = v.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); const Y = 0.2126 * L[0] + 0.7152 * L[1] + 0.0722 * L[2]; return (Y + 0.05) / 0.05 >= 1.05 / (Y + 0.05) ? "#0a0a0a" : "#ffffff"; } catch (_) { return "#0a0a0a"; } };
export function useClair() {
  const [c, setC] = useState(""); 
  useEffect(() => {
    const f = () => { try { const t = lireTexture(); const cl = lum(getComputedStyle(document.documentElement).getPropertyValue("--bg-primary").trim()) > 0.55; try { const br = getComputedStyle(document.documentElement).getPropertyValue("--brand").trim(); document.documentElement.style.setProperty("--nx-acc-ink", encreSur(br)); } catch (_) { /* rien */ } setC(t === "sombre" ? "" : (t === "verre" ? " verre" : "") + (cl ? " clair" : "")); } catch (_) { /* rien */ } };
    f(); const o = new MutationObserver(f); o.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] }); window.addEventListener("nx-texture", f);
    return () => { o.disconnect(); window.removeEventListener("nx-texture", f); };
  }, []);
  return c;
}

// ---- la bulle de l'Équipe : la même que partout. Rei garde sa bulle habituelle (l'Atelier l'ouvre) ; les autres répondent à l'oreillette
export const cote = (p) => { try { window.dispatchEvent(new CustomEvent("nx-cote", { detail: p })); } catch (_) { /* rien */ } };
export const parler = (who) => { try { window.dispatchEvent(new CustomEvent("nx-parler", { detail: who })); } catch (_) { /* rien */ } };
export function BullePont() {
  const { profile, realAdmin } = useApp() || {};
  const [who, setWho] = useState(null);
  const nom = realAdmin ? "Capitaine" : String(profile?.name || "").trim().split(/\s+/)[0] || "toi";
  const ctx = useMemo(() => ({ h: new Date().getHours(), pseudo: nom }), [nom]);
  useEffect(() => { const f = (e) => { if (e.detail && e.detail !== "rei") setWho(e.detail); }; window.addEventListener("nx-parler", f); return () => window.removeEventListener("nx-parler", f); }, []);
  if (!who) return null;
  return createPortal(<div className="nxv-bulle" data-testid="pont-bulle"><Dialogue key={who} who={who} script={scriptPont(who, nom)} ctx={ctx} creator={!!realAdmin} onClose={() => setWho(null)} onAction={() => setWho(null)} testid="pont-eq-bulle" /></div>, document.body);
}

// ---- l'Équipe au Pont : une petite place pour elles, et la même bulle que partout ----
export function EquipePont({ compact = false }) {
  return (
    <section className={"nxv-eq" + (compact ? " compact" : "")} aria-label="L'Équipe Nexus">
      <span className="k">L'ÉQUIPE</span>
      <div className="nxv-eq-l">{PONT_EQUIPE.map((w) => (
        <button key={w} type="button" className="cut" onClick={() => parler(w)} title={`Parler à ${EQUIPE[w].nom.split(" ")[0]} · ${w === "rei" ? "ici" : "à l'oreillette"}`} data-testid={`pont-eq-${w}`}>
          <img src={faceUrl(w, "neutre")} alt="" draggable="false" /><small>{EQUIPE[w].nom.split(" ")[0]}</small></button>))}</div>
    </section>
  );
}

// ---- le menu de gauche (PC) : chercher, le Pont, tes favoris, toutes tes applis, la veille, les réglages ----
// le menu de gauche se choisit pour chaque famille : la navigation classique garde sa colonne par défaut,
// les nouvelles navigations (Hall, Lanceur, Antre) leur menu d'icônes ; un choix fait dans l'une ne change pas l'autre
const enClassique = () => { try { return ["classic", "hub", "", null].includes(localStorage.getItem("nexus-nav-mode")); } catch (_) { return true; } };
export const railCle = () => (enClassique() ? "nx-rail-classic" : "nx-rail-style");
export const railStyle = () => { const c = enClassique(); try { return localStorage.getItem(c ? "nx-rail-classic" : "nx-rail-style") || (c ? "classique" : "icones"); } catch (_) { return c ? "classique" : "icones"; } };
export const railBrut = () => railStyle();
export function useRailStyle() { const [st, setSt] = useState(railStyle); useEffect(() => { const f = () => setSt(railStyle()); window.addEventListener("nx-rail-style", f); window.addEventListener("nexus-nav-mode", f); return () => { window.removeEventListener("nx-rail-style", f); window.removeEventListener("nexus-nav-mode", f); }; }, []); return st; }
// le type d'icônes du menu : "" = comme l'Atelier, "lanceur" = le dessin du lanceur (comme sur téléphone), "orig" = d'origine, ou un pack
export const railIcons = () => { try { return localStorage.getItem("nx-rail-icons") || ""; } catch (_) { return ""; } };
// une icône de page dans un style donné (pour les aperçus des réglages)
export function PageIco({ p, st, size = 20 }) {
  const atPack = useAtelierIconPack(); const pack = st && st !== "lanceur" ? st : atPack;
  if (st === "lanceur" && ICP[p]) return <em className="nxv-ic" style={{ width: size, height: size }}>{sv(ICP[p])}</em>;
  const I = PAGES[p]?.Icon; const orig = I ? <I size={size} /> : null;
  return PAGES[p]?.ic && pack && pack !== "orig" ? <NxIcon pack={pack} name={PAGES[p].ic} size={size}>{orig}</NxIcon> : orig;
}
function useRailIcons() { const [v, setV] = useState(railIcons); useEffect(() => { const f = () => setV(railIcons()); window.addEventListener("nx-rail-icons", f); return () => window.removeEventListener("nx-rail-icons", f); }, []); return v; }
export function NavRail({ D, view, openPage, onHome, onSearch, onApps, onSettings, onLeave, onVeille }) {
  const st = useRailStyle(); const skr = useSkin();
  const pins = (D.favs.length ? D.favs : D.pages.filter((p) => !p.startsWith("@") && p !== "home").slice(0, 6));
  // clic droit (ou appui long) sur une appli du menu : la retirer, la monter, la descendre, en ajouter une
  const [cm, setCm] = useState(null);
  useEffect(() => { if (!cm) return undefined; const f = () => setCm(null); const k = (e) => e.key === "Escape" && setCm(null); window.addEventListener("click", f); window.addEventListener("keydown", k); window.addEventListener("blur", f); return () => { window.removeEventListener("click", f); window.removeEventListener("keydown", k); window.removeEventListener("blur", f); }; }, [cm]);
  const ranger = (p, d) => { const l = [...pins]; const i = l.indexOf(p); if (d === 0) l.splice(i, 1); else { const j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; } D.setFav(l); };
  const menuDe = (p) => (e) => { e.preventDefault(); e.stopPropagation(); setCm({ p, x: Math.min(e.clientX, window.innerWidth - 230), y: Math.min(e.clientY, window.innerHeight - 200) }); };
  const i0 = cm ? pins.indexOf(cm.p) : -1;
  const [gere, setGere] = useState(false);
  useEffect(() => { const f = () => setGere(true); window.addEventListener("nx-gerer-menu", f); return () => window.removeEventListener("nx-gerer-menu", f); }, []);
  const optsRail = (p) => { const i = pins.indexOf(p); return [i > 0 && { label: "Monter dans le menu", onClick: () => ranger(p, -1) }, i < pins.length - 1 && { label: "Descendre dans le menu", onClick: () => ranger(p, 1) }, { label: "Retirer du menu", onClick: () => ranger(p, 0) }]; };
  return (<>
    <nav className={"rail nxv-rail r-" + st} data-skin={skr || undefined} aria-label="Le menu de l'Atelier" data-testid="nav-rail">
      <button type="button" className="opt" onClick={onSearch} aria-label="Chercher (Ctrl K)"><IoSearch /><span>Chercher</span><kbd>Ctrl K</kbd></button><i className="sep" />
      <button type="button" className={view === "home" ? "on" : ""} onClick={onHome} aria-label="Le Pont"><IoHomeOutline /><span>Le Pont</span></button>
      {pins.map((p) => <button key={p} type="button" className={view === p ? "on" : ""} onClick={() => openPage(p)} {...appliGeste(p, () => optsRail(p))} title={`${label(p)} · clic droit : panneau · glisser : côte à côte`} aria-label={label(p)} data-testid={`nav-rail-${p}`}><i className="skt cut" style={skr ? { "--c2": teinte(p) } : undefined}><PIcon p={p} /></i><span>{label(p)}</span></button>)}
      <button type="button" className="opt" onClick={onApps} aria-label="Toutes tes applis"><IoAppsOutline /><span>Toutes tes applis</span></button>
      <button type="button" className="opt" onClick={() => setGere(true)} aria-label="Modifier ce menu" title="Modifier ce menu : ajouter, ranger, retirer" data-testid="nav-rail-gerer"><IoCreateOutline /><span>Modifier ce menu</span></button><i className="sep" />
      {onVeille && <button type="button" className="opt" onClick={onVeille} aria-label="Écran de veille" data-testid="nav-veille"><IoMoonOutline /><span>Veille</span></button>}
      <button type="button" className="opt" onClick={onSettings} aria-label="Réglages de l'Atelier"><IoSettingsOutline /><span>Réglages</span></button>
      <button type="button" className="opt" onClick={onLeave} aria-label="Retour à la Station"><IoExitOutline /><span>Retour à la Station</span></button>
    </nav>
    {gere && createPortal(<GererMenu D={D} pins={pins} onClose={() => setGere(false)} />, document.body)}
    {cm && createPortal(<div className="nxv-cm cut" role="menu" style={{ left: cm.x, top: cm.y }} onClick={(e) => e.stopPropagation()} data-testid="nav-rail-cm">
      <span className="k">{label(cm.p)}</span>
      <button type="button" role="menuitem" onClick={() => { setCm(null); cote(cm.p); }} data-testid="nav-rail-cm-cote">Ouvrir sur le côté</button>
      <button type="button" role="menuitem" onClick={() => { setCm(null); openPage(cm.p); }}>Ouvrir en grand</button>
      {i0 > 0 && <button type="button" role="menuitem" onClick={() => { ranger(cm.p, -1); setCm(null); }}>Monter</button>}
      {i0 < pins.length - 1 && <button type="button" role="menuitem" onClick={() => { ranger(cm.p, 1); setCm(null); }}>Descendre</button>}
      <button type="button" role="menuitem" onClick={() => { ranger(cm.p, 0); setCm(null); }} data-testid="nav-rail-cm-retirer">Retirer du menu</button>
      <button type="button" role="menuitem" onClick={() => { setCm(null); onApps(); }}>Ajouter une appli…</button>
    </div>, document.body)}
  </>);
}

// toutes tes applis (les pages de ton menu), pour ce qui n'est pas dans tes favoris
export const teinte = (p) => { let h = 7; for (const ch of String(p)) h = (h * 31 + ch.charCodeAt(0)) % 3600; return `hsl(${(h / 10) | 0} 70% 56%)`; };
export const lireSkin = () => { try { return localStorage.getItem("nx-apps-skin") || ""; } catch (_) { return ""; } };
export const choisirSkin = (k) => { try { localStorage.setItem("nx-apps-skin", k); } catch (_) { /* rien */ } window.dispatchEvent(new Event("nx-apps-skin")); };
export function useSkin() { const [v, setV] = useState(lireSkin); useEffect(() => { const f = () => setV(lireSkin()); window.addEventListener("nx-apps-skin", f); return () => window.removeEventListener("nx-apps-skin", f); }, []); return v; }
// ---- éditeur de liste d'applis (menu de gauche sur PC, espaces du lanceur sur téléphone) ----
// en fenêtre (inline = false) ou posé directement dans une page (Réglages)
const MAX_MENU = 10;
export function EditeurListe({ titre, k, aide, liste, setListe, candidats, max, lab = label, onClose, inline = false, tid = "nav-gerer" }) {
  const l = liste;
  const bouge = (i, d) => { const j = i + d; if (j < 0 || j >= l.length) return; const x = [...l]; [x[i], x[j]] = [x[j], x[i]]; setListe(x); };
  const autres = candidats.filter((p) => !l.includes(p));
  useEffect(() => { if (inline || !onClose) return undefined; const kd = (e) => e.key === "Escape" && onClose(); window.addEventListener("keydown", kd); return () => window.removeEventListener("keydown", kd); }, [inline, onClose]);
  const ico = (p, size) => (ICP[p] && !PAGES[p] ? <em className="nxv-ic" style={{ width: size, height: size }}>{sv(ICP[p])}</em> : <PIcon p={p} size={size} />);
  const corps = (
    <div className={"nxv-gere" + (inline ? " inline" : " cut")} role={inline ? "group" : "dialog"} aria-label={titre} onClick={(e) => e.stopPropagation()} data-testid={tid}>
      <header><span className="k">{k}</span><b>{titre}</b>{!inline && onClose && <button type="button" onClick={onClose} aria-label="Fermer"><IoCloseIcon /></button>}</header>
      {aide && <p className="g-d">{aide}</p>}
      <p className="k g-k">DEDANS · {l.length} / {max}</p>
      <ol className="g-l">{l.map((p, i) => <li key={p}><span className="g-ic">{ico(p, 20)}</span><b>{lab(p)}</b>
        <button type="button" onClick={() => bouge(i, -1)} disabled={i === 0} aria-label={`Monter ${lab(p)}`} title="Monter">↑</button>
        <button type="button" onClick={() => bouge(i, 1)} disabled={i === l.length - 1} aria-label={`Descendre ${lab(p)}`} title="Descendre">↓</button>
        <button type="button" className="g-x" onClick={() => setListe(l.filter((x) => x !== p))} aria-label={`Retirer ${lab(p)}`} data-testid={`gerer-retirer-${p.replace("@", "")}`}>Retirer</button></li>)}
        {!l.length && <li className="g-vide">C'est vide : ajoute une appli ci-dessous.</li>}</ol>
      {autres.length > 0 && <><p className="k g-k">À AJOUTER</p>
      <div className="g-a">{autres.map((p) => <button type="button" key={p} disabled={l.length >= max} onClick={() => setListe([...l, p])} data-testid={`gerer-ajouter-${p.replace("@", "")}`}><span className="g-ic">{ico(p, 18)}</span>{lab(p)}<em>+</em></button>)}</div></>}
      {!inline && onClose && <footer><button type="button" className="bt ma-go" onClick={onClose}>C'est bon</button></footer>}
    </div>
  );
  return inline ? corps : <div className="nxv-gere-fond" onClick={onClose}>{corps}</div>;
}
function GererMenu({ D, pins, onClose }) {
  const [l, setL] = useState(pins);
  return <EditeurListe titre="Modifier ce menu" k="// TON MENU DE GAUCHE · PC" aide={`Ce que tu mets ici reste toujours à portée de main. ${MAX_MENU} applis au plus ; « Toutes tes applis » garde le reste.`} liste={l} setListe={(x) => { setL(x); D.setFav(x); }} candidats={D.pages.filter((p) => !p.startsWith("@") && p !== "home")} max={MAX_MENU} onClose={onClose} />;
}
// les espaces du lanceur (téléphone) : à toi de choisir lesquels, et dans quel ordre
const ESP_KEY = "nx-lx-espaces";
export const espLabel = (k) => (ESPACES.find(([x]) => x === k)?.[1]) || label(k);
export const lireEsp = () => { try { const v = JSON.parse(localStorage.getItem(ESP_KEY) || "null"); return Array.isArray(v) ? v : ESPACES.map(([k]) => k); } catch (_) { return ESPACES.map(([k]) => k); } };
export const ecrireEsp = (l) => { try { localStorage.setItem(ESP_KEY, JSON.stringify(l)); } catch (_) { /* rien */ } window.dispatchEvent(new Event("nx-lx-espaces")); };
export function useEsp() { const [v, setV] = useState(lireEsp); useEffect(() => { const f = () => setV(lireEsp()); window.addEventListener("nx-lx-espaces", f); return () => window.removeEventListener("nx-lx-espaces", f); }, []); return v; }
export const candidatsEsp = (D) => [...new Set(["home", ...D.pages.filter((p) => !p.startsWith("@") || p === "@shop"), "settings", "equipe", "veille"])];
export function EditeurEspaces({ D, onClose, inline }) {
  const esp = useEsp();
  return <EditeurListe titre="Tes espaces" k="// LE LANCEUR · TÉLÉPHONE" aide="Les tuiles du menu du téléphone (le bouton du milieu, en bas). 16 au plus." liste={esp} setListe={ecrireEsp} candidats={candidatsEsp(D)} max={16} lab={espLabel} onClose={onClose} inline={inline} tid="lx-gerer" />;
}
// les deux réglages côte à côte, posés directement dans une page (Réglages › Menu)
export function ReglagesMenus({ at }) {
  const D = useCoque({ at, open: () => {} });
  const pins = D.favs.length ? D.favs : D.pages.filter((p) => !p.startsWith("@") && p !== "home").slice(0, 6);
  const [l, setL] = useState(pins);
  return (<div className="nxv-gere-duo">
    <EditeurListe inline titre="Le menu de gauche" k="// PC ET TABLETTE" aide="Les applis toujours visibles à gauche, dans le Hall, le Lanceur et l'Antre." liste={l} setListe={(x) => { setL(x); D.setFav(x); }} candidats={D.pages.filter((p) => !p.startsWith("@") && p !== "home")} max={MAX_MENU} tid="reglages-rail" />
    <EditeurEspaces D={D} inline />
  </div>);
}
export const APP_SKINS = [["", "Nexus"], ["glossy", "Brillant"], ["glass", "Verre"], ["neon", "Néon"], ["aurore", "Aurore"], ["encre", "Encre"], ["prisme", "Prisme"]];
function Applis({ D, openPage, onClose }) {
  const sk = useSkin(); const pickSk = choisirSkin; const glisse = useGlisse();
  return (
    <div className={"nxv-pop" + (glisse ? " glisse" : "")} role="dialog" aria-label="Toutes tes applis" onClick={onClose}><div className="nxv-popin cut" onClick={(e) => e.stopPropagation()}>
      <div className="nxv-pop-h"><span className="k">TOUTES TES APPLIS</span><button type="button" className="nxv-pop-gere" onClick={() => { onClose(); window.dispatchEvent(new Event("nx-gerer-menu")); }} data-testid="apps-gerer">Modifier le menu de gauche</button><small>Clic : ouvrir · clic droit : le panneau rapide · glisser sur l'écran : côte à côte (3 au plus) · « + Menu » : l'épingler à gauche.</small></div>
      <div className="nxv-skins" role="radiogroup" aria-label="Style des tuiles">{APP_SKINS.map(([k, l]) => <button key={k || "nx"} type="button" role="radio" aria-pressed={sk === k} onClick={() => pickSk(k)} data-testid={`apps-skin-${k || "nexus"}`}>{l}</button>)}</div>
      <div className="nxv-apps" data-skin={sk || undefined}>{D.pages.filter((p) => !p.startsWith("@") || p === "@shop").map((p, i) => { const pin = D.fav.includes(p); return (
        <div key={p} className={"nxv-app" + (pin ? " fav" : "")} style={sk ? { "--c2": teinte(p) } : undefined}>
          <button type="button" className="go" onClick={() => { onClose(); openPage(p); }} {...appliGeste(p, [{ label: D.fav.includes(p) ? "Retirer du menu de gauche" : "Épingler dans le menu de gauche", onClick: () => D.toggleFav(p) }])} onDragEndCapture={() => onClose()} onContextMenuCapture={() => onClose()} data-testid={`nav-app-${p.replace("@", "")}`}><span className="cut skt"><PIcon p={p} size={22} /></span><small>{label(p)}</small></button>
          <button type="button" className="pin" onClick={() => D.toggleFav(p)} aria-pressed={pin} aria-label={pin ? `Retirer ${label(p)} du menu de gauche` : `Épingler ${label(p)} dans le menu de gauche`} title={pin ? "Retirer du menu" : "Épingler dans le menu"} data-testid={`nav-pin-${p.replace("@", "")}`}>{pin ? "✓ Au menu" : "+ Menu"}</button>
        </div>); })}</div>
      <button type="button" className="bt" onClick={onClose}>Fermer</button></div></div>
  );
}

// ---- la radio en un widget (la vraie : ta radio de l'Atelier) ----
function WRadio({ radio, openPage, cls = "" }) {
  const p = radio?.pl || radio?.list?.[0]; const art = p ? (p.cover || p.thumb || "") : "";
  return (
    <div className={"w cut w-radio " + cls} data-testid="nav-radio">
      <Im src={art} />
      <span style={{ minWidth: 0 }}><span className="k">RADIO</span><b>{radio?.pl ? radio.info?.title || radio.pl.title : p ? p.title : "Pas encore de station"}</b><small>{radio?.pl ? (radio.playing ? "En onde" : "En pause") : p ? "Ta radio" : "Ajoute une playlist"}</small>
        <span className="ctl">{radio?.pl ? <><button type="button" onClick={radio.prev} aria-label="Titre d'avant"><IoPlaySkipBack /></button><button type="button" className="pl" onClick={radio.toggle} aria-label={radio.playing ? "Pause" : "Lecture"}>{radio.playing ? <IoPause /> : <IoPlay />}</button><button type="button" onClick={radio.next} aria-label="Titre suivant"><IoPlaySkipForward /></button></>
          : p ? <button type="button" className="pl" onClick={() => radio.play(p)} aria-label="Lancer la radio"><IoPlay /></button> : <button type="button" className="bt" onClick={() => openPage("radio")}>Ouvrir la Radio</button>}</span></span>
    </div>
  );
}

// ============ 1 · le Hall de verre ============
function Hall({ D, O, rep, go, openPage, radio, onRei }) {
  const [hi, setHi] = useState(0); const o = O[hi % Math.max(1, O.length)];
  const pauseH = useRef(false); // à la une défile toute seule (pause au survol), en fondu
  useEffect(() => { if (O.length < 2) return undefined; const t = setInterval(() => { if (!pauseH.current && !document.hidden) setHi((h) => (h + 1) % O.length); }, 8000); return () => clearInterval(t); }, [O.length]);
  const cont = rep.length ? <div className="hv-cont">{rep.slice(0, 4).map((r) => <button key={r.id} type="button" onClick={() => go.item(r.it)}><Im src={r.img} cls="cut" /><span><b>{r.t}</b><small>{r.x}</small></span></button>)}</div> : <p className="nxv-vide">Rien à reprendre pour l'instant.</p>;
  return (
    <div className="hv-pane cut"><span className="noise" />
      <div className="hv-col">
        <div className="hv-bloc cut"><h3>Tes mondes <small>{D.unis.length}</small></h3><div className="hv-new">{D.unis.slice(0, 3).map((u) => <button key={u.id} type="button" className="cut" onClick={() => go.uni(u.id)} style={{ "--uc": u.color || "var(--acc)" }}><Im src={D.coverOfUni(u)} /><span>{u.name}<small>{u.kanji || "Univers"}</small></span></button>)}{!D.unis.length && <p className="nxv-vide">Tes univers apparaîtront ici.</p>}</div></div>
        <div className="hv-bloc cut hv-cont-d"><h3>Continuer</h3>{cont}</div>
        <EquipePont />
      </div>
      <div className="hv-main">
        {o ? <div className="hv-hero cut" onMouseEnter={() => { pauseH.current = true; }} onMouseLeave={() => { pauseH.current = false; }}><span className="hv-fade" key={"f" + o.id}><Im src={o.img} /><span className="hv-art" style={o.img ? { "--im": `url(${JSON.stringify(o.img)})` } : undefined} /></span><span className="shade" /><span className="hv-dots">{O.map((x, i) => <i key={x.id} className={i === hi ? "on" : ""} />)}</span>
          <div className="hv-hero-in" key={"t" + o.id}><div className="hv-tags"><span className="cut">{o.type}</span></div><h2>{o.t}</h2>{o.ph && <p>{o.ph}</p>}
            <div className="hv-acts"><button type="button" className="bt ma-go" onClick={() => go.une(o)}><IoPlay />{o.k === "uni" ? "Entrer dans l'univers" : "Ouvrir l'œuvre"}</button><button type="button" className="bt" onClick={() => openPage("creations")}>Toutes tes créations</button></div></div>
          {O.length > 1 && <div className="hv-nav"><button type="button" onClick={() => setHi((hi + O.length - 1) % O.length)} aria-label="L'œuvre d'avant"><IoChevronBack /></button><button type="button" onClick={() => setHi((hi + 1) % O.length)} aria-label="L'œuvre suivante"><IoChevronForward /></button></div>}</div>
          : <div className="hv-hero cut nxv-vide-hero"><div className="hv-hero-in"><h2>Ta première œuvre</h2><p>Crée une œuvre : elle prendra toute la place ici.</p><div className="hv-acts"><button type="button" className="bt ma-go" onClick={() => openPage("creations")}>Créer une œuvre</button></div></div></div>}
        <div className="hv-bloc cut hv-cont-m"><h3>Continuer</h3>{cont}</div>
        <div className="nxv-eq-m"><EquipePont /></div>
        <div className="hv-low">
          <div className="hv-bloc cut hv-week"><h3>Aujourd'hui</h3>{D.todo.length ? <ul className="nxv-todo">{D.todo.slice(0, 4).map((t) => <li key={t.id}>{t.title}</li>)}</ul> : <p className="nxv-vide">Rien d'urgent.</p>}<button type="button" className="bt" onClick={() => openPage("tasks")}>Le Cockpit</button></div>
          <div className="hv-bloc cut hv-oe"><h3>À la une <small>{O.length}</small></h3><div className="hrow">{O.map((x) => <button key={x.id} type="button" onClick={() => go.une(x)}><Im src={x.img} cls="cut" /><b>{x.t}</b><small>{x.type}</small></button>)}</div></div>
        </div>
      </div>
      <div className="hv-col hv-side"><WRadio radio={radio} openPage={openPage} /><Avenir D={D} openPage={openPage} /><Semaine D={D} /></div>
    </div>
  );
}

// ============ 2 · le Lanceur ============
function Lanceur({ D, O, rep, go, openPage, radio, onRei, pseudo }) {
  const [li, setLi] = useState(0);
  const rail = useRef(null), pause = useRef(false);
  const n = Math.min(O.length, 10);
  const aller = (i) => { const k = (i + n) % n; setLi(k); const el = document.getElementById("ln-c-" + O[k]?.id); const r = rail.current; if (el && r) r.scrollTo({ left: el.offsetLeft - r.offsetLeft, behavior: "smooth" }); };
  // à la une défile toute seule (sauf si on la survole ou qu'on la touche) ; les flèches et les vignettes suivent
  useEffect(() => { if (n < 2) return undefined; const t = setInterval(() => { if (!pause.current && !document.hidden) aller(li + 1); }, 8000); return () => clearInterval(t); });
  const suivre = () => { const r = rail.current; if (!r) return; const cs = [...r.children]; let k = 0, best = 1e9; cs.forEach((c, i) => { const d = Math.abs(c.offsetLeft - r.offsetLeft - r.scrollLeft); if (d < best) { best = d; k = i; } }); if (k !== li && k < n) setLi(k); };
  return (
    <div className="ln-body">
      <div className="ln-head"><span className="ln-hi">{greet(new Date().getHours())}, <b>{pseudo}</b></span><button type="button" className="bt ln-all" onClick={() => openPage("creations")}><IoAppsOutline /><span>Toutes tes créations</span></button>
        <span className="ln-thumbs">{O.slice(0, 10).map((o, i) => <button key={o.id} type="button" className={i === li ? "on" : ""} onClick={() => aller(i)} aria-label={o.t}><Im src={o.img} cls="cut" /></button>)}</span></div>
      <div className="ln-une" onMouseEnter={() => { pause.current = true; }} onMouseLeave={() => { pause.current = false; }} onTouchStart={() => { pause.current = true; }}>
      {n > 1 && <><button type="button" className="ln-fl g" onClick={() => aller(li - 1)} aria-label="Œuvre précédente"><IoChevronBack /></button><button type="button" className="ln-fl d" onClick={() => aller(li + 1)} aria-label="Œuvre suivante"><IoChevronForward /></button></>}
      <div className="ln-cards" ref={rail} onScroll={suivre}>{O.map((o) => (
        <div key={o.id} id={"ln-c-" + o.id} className="ln-card"><span className="bg cut" /><span className="art" style={o.img ? { "--im": `url(${JSON.stringify(o.img)})` } : undefined} />
          <div className="in"><span className="ln-type">{o.type}</span><h2 className={o.t.length > 12 ? "long" : ""}>{o.t}</h2>{o.ph && <p>{o.ph}</p>}
            <div className="hv-acts"><button type="button" className="bt ma-go" onClick={() => go.une(o)}><IoPlay />{o.k === "uni" ? "Entrer dans l'univers" : "Ouvrir l'œuvre"}</button></div></div></div>))}
        {!O.length && <div className="ln-card"><span className="bg cut" /><div className="in"><h2>Ta première œuvre</h2><p>Crée une œuvre : elle aura sa grande carte ici.</p><div className="hv-acts"><button type="button" className="bt ma-go" onClick={() => openPage("creations")}>Créer une œuvre</button></div></div></div>}</div>
      </div>
      <section className="ln-pont" aria-label="Le Pont">
        <div className="ln-sec"><h3>Reprendre <small>là où tu t'étais arrêté</small></h3><div className="ln-rep">{rep.slice(0, 4).map((r) => <button key={r.id} type="button" className="ln-rp cut" onClick={() => go.item(r.it)}><Im src={r.img} /><span className="t"><span className="k">{r.k}</span><b>{r.t}</b><small>{r.a}</small></span></button>)}{!rep.length && <p className="nxv-vide">Rien à reprendre pour l'instant.</p>}</div></div>
        <div className="ln-pont-g">
          <div className="ln-sec"><h3>Ta radio</h3><WRadio radio={radio} openPage={openPage} /><Semaine D={D} cls="nxv-in" /></div>
          <div className="ln-sec"><h3>Cap du jour <small>{D.todo.length}</small></h3>{D.todo.length ? <ul className="ln-cap">{D.todo.slice(0, 4).map((t) => <li key={t.id}><button type="button" onClick={() => openPage("tasks")}><span className="ln-cb cut" /><span><b>{t.title}</b></span></button></li>)}</ul> : <p className="nxv-vide">Rien d'urgent aujourd'hui.</p>}</div>
          <div className="ln-sec"><Avenir D={D} openPage={openPage} cls="nxv-plat" /><EquipePont /></div>
        </div>
      </section>
    </div>
  );
}

// ============ 3 · l'Antre : tes widgets sur ton fond ============
function Antre({ D, O, rep, go, openPage, radio, onRei }) {
  const t = useClock(); const [ai, setAi] = useState(0); const o = O[ai % Math.max(1, O.length)];
  const now = new Date(), y = now.getFullYear(), m = now.getMonth(), j0 = (new Date(y, m, 1).getDay() + 6) % 7, nj = new Date(y, m + 1, 0).getDate();
  const dues = new Set((D.at.tasks || []).filter((x) => !x.done && x.due).map((x) => { const d = new Date(x.due); return d.getMonth() === m && d.getFullYear() === y ? d.getDate() : 0; }));
  const cells = [...Array(j0).fill(0), ...Array.from({ length: nj }, (_, i) => i + 1)]; const rows = []; for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return (
    <div className="an-body"><div className="ag">
      <div className="ag-l">
        <div className="w cut w-clock"><b>{t.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</b><span>{t.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</span></div>
        <div className="w cut w-cal"><span className="k">{now.toLocaleDateString("fr-FR", { month: "long" })}</span><table><tbody><tr>{["L", "M", "M", "J", "V", "S", "D"].map((x, i) => <th key={i}>{x}</th>)}</tr>{rows.map((r, i) => <tr key={i}>{r.map((d, k) => <td key={k} className={!d ? "out" : d === now.getDate() ? "auj" : dues.has(d) ? "sor" : ""}>{d ? <span>{d}</span> : null}</td>)}</tr>)}</tbody></table></div>
        <div className="w cut w-todo"><span className="k">AUJOURD'HUI</span>{D.todo.length ? <ul>{D.todo.slice(0, 4).map((x) => <li key={x.id}>{x.title}</li>)}</ul> : <p className="nxv-vide">Rien d'urgent.</p>}<span className="n">{D.todo.length}</span></div>
      </div>
      <div className="ag-c">
        {o ? <div className="w cut ag-hero"><Im src={o.img} cls="ag-bg" /><span className="ag-voile" /><Im src={o.img} cls="ag-art cut" />
          <div className="ag-txt"><span className="k">À LA UNE · {o.type}</span><h2>{o.t}</h2>{o.ph && <p>{o.ph}</p>}
            <div className="ma-acts"><button type="button" className="bt ma-go" onClick={() => go.une(o)}>{o.k === "uni" ? "Entrer dans l'univers" : "Ouvrir l'œuvre"}</button></div></div>
          {O.length > 1 && <div className="ag-nav"><button type="button" className="cut" onClick={() => setAi((ai + O.length - 1) % O.length)} aria-label="Œuvre d'avant"><IoChevronBack /></button><span className="mono">{ai % O.length + 1} / {O.length}</span><button type="button" className="cut" onClick={() => setAi((ai + 1) % O.length)} aria-label="Œuvre suivante"><IoChevronForward /></button></div>}</div>
          : <div className="w cut ag-hero"><div className="ag-txt"><span className="k">À LA UNE</span><h2>Ta première œuvre</h2><div className="ma-acts"><button type="button" className="bt ma-go" onClick={() => openPage("creations")}>Créer une œuvre</button></div></div></div>}
        <div className="ag-h"><span className="k">À LA UNE · ÉPINGLE TES ŒUVRES ET TES UNIVERS</span><button type="button" className="ag-all" onClick={() => openPage("creations")}>Tout voir<IoChevronForward /></button></div>
        <div className="ag-cards">{O.slice(0, 6).map((w, k) => <button key={w.id} type="button" className={"w cut ag-card" + (k === ai % Math.max(1, O.length) ? " on" : "")} onClick={() => setAi(k)} onDoubleClick={() => go.une(w)} aria-pressed={k === ai}><Im src={w.img} /><span className="tag">{w.type.split(" · ")[0]}</span><span className="t"><b>{w.t}</b></span></button>)}</div>
      </div>
      <div className="ag-r">
        <WRadio radio={radio} openPage={openPage} cls="w2" />
        <div className="w cut ag-cont"><span className="k">CONTINUER</span>{rep.slice(0, 4).map((r) => <button key={r.id} type="button" onClick={() => go.item(r.it)}><Im src={r.img} cls="cut" /><span className="t"><b>{r.t}</b><small>{r.x}</small></span><span className="pl cut"><IoPlay /></span></button>)}{!rep.length && <p className="nxv-vide">Rien à reprendre.</p>}</div>
        <Semaine D={D} />
        <div className="w cut ag-eq"><EquipePont compact /></div>
      </div>
    </div></div>
  );
}

// ---- l'accueil de l'Atelier dans la navigation choisie ----
export function NavHome({ mode, ctx, D, openPage, onLeave, onSearch, onBunny, radio, pseudo }) {
  const O = useOeuvres(D); const rep = useReprendre(D); const clair = useClair();
  const [apps, setApps] = useState(false); const [veille, setVeille] = useState(false);
  const go = { uni: (id) => ctx.go({ name: "universe", id }), une: (x) => (x.k === "uni" ? ctx.go({ name: "universe", id: x.ref }) : ctx.go({ name: "oeuvre", id: x.ref })), oeuvre: (id) => ctx.go({ name: "creations", fiche: id }), item: (i) => (i.fields?.manuscrit ? ctx.go({ name: "manuscrit", id: i.id }) : D.openItem(i)) };
  // l'écran de veille : dans l'Antre, il vient tout seul après un moment sans bouger
  useEffect(() => { if (mode !== "antre") return undefined; let tm = 0; const arme = () => { clearTimeout(tm); tm = setTimeout(() => setVeille(true), 120000); };
    const ev = ["pointerdown", "keydown", "wheel", "pointermove"]; ev.forEach((e) => window.addEventListener(e, arme, { passive: true })); arme(); return () => { clearTimeout(tm); ev.forEach((e) => window.removeEventListener(e, arme)); }; }, [mode]);
  const P = { D, O, rep, go, openPage, radio, onRei: onBunny, pseudo };
  return (
    <div className={"nxv nav-" + mode + clair} data-testid={`nav-${mode}`}>
      <div className={"lay " + ({ hall: "hv", lanceur: "ln", antre: "an an-pc" })[mode]}>
        {mode === "lanceur" && <><span className="ln-glow" /><span className="noise" /></>}
        <NavRail D={D} view="home" openPage={openPage} onHome={() => {}} onSearch={onSearch} onApps={() => setApps(true)} onSettings={() => ctx.go({ name: "settings" })} onLeave={onLeave} onVeille={() => setVeille(true)} />
                {mode === "hall" && <Hall {...P} />}
        {mode === "lanceur" && <Lanceur {...P} />}
        {mode === "antre" && <Antre {...P} />}
      </div>
      {apps && <Applis D={D} openPage={openPage} onClose={() => setApps(false)} />}
      {veille && <Suspense fallback={<Attente />}><Veille onClose={() => setVeille(false)} pseudo={pseudo} radio={radio} /></Suspense>}
    </div>
  );
}

// ---- sur les pages : le même menu de gauche (PC) ----
export function NavPageRail({ mode, ctx, D, view, openPage, onSearch, onLeave }) {
  const [apps, setApps] = useState(false); const clair = useClair();
  return (<>
    <div className={"nxv nxv-page nav-" + mode + clair}>
      <NavRail D={D} view={view.name} openPage={openPage} onHome={() => ctx.go({ name: "home" })} onSearch={onSearch} onApps={() => setApps(true)} onSettings={() => ctx.go({ name: "settings" })} onLeave={onLeave} />
      {apps && <Applis D={D} openPage={openPage} onClose={() => setApps(false)} />}
    </div>
  </>);
}

// ---- les icônes du prototype (au trait, sans couleur) pour les espaces du lanceur ----
const sv = (d) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: d }} />;
const ICP = {
  home: '<path d="M3 17h18M5 17V9M19 17V9M5 9c3 4 11 4 14 0M9 17v-5M15 17v-5"/>', creations: '<path d="M5 7h11v13H5z"/><path d="M8 4h11v13"/>',
  manuscrit: '<path d="M5 19l1-4L16 5l3 3L9 18z"/><path d="M14 7l3 3"/><path d="M4 21h16" opacity=".5"/>', carnet: '<path d="M4 4h16v16H4z"/><path d="M4 11h9M13 4v16M13 14h7"/>',
  cinema: '<path d="M4 9h16v11H4z"/><path d="M4 9l2-5 14 0-2 5M9 4l-2 5M15 4l-2 5"/>', universes: '<path d="M3 6h6l2 2.5h10V19H3z"/>', journal: '<path d="M6 3h12v18H6z"/><path d="M15 3v7l-2-1.5L11 10V3"/>',
  radio: '<path d="M4 8h16v12H4z"/><path d="M7 8l10-4"/><path d="M8 12h4M8 15h4M8 18h4"/><path d="M15 12h2v2h-2zM15 16h2v2h-2z"/>', "@shop": '<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  settings: '<path d="M4 7h9M18 7h2M4 17h3M12 17h8"/><path d="M13 5h5v4h-5zM7 15h5v4H7z"/>', equipe: '<path d="M5 4h6v6H5zM13 6h6v6h-6z"/><path d="M3 20c0-4 2.5-6 5-6s5 2 5 6M13 20c.5-3 2.2-4.5 4-4.5s3.5 1.5 4 4.5"/>',
  veille: '<path d="M19 14.5A8 8 0 0 1 9.5 5a7 7 0 1 0 9.5 9.5z"/>', menu: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>', son: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>', muet: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/>',
  toutes: '<path d="M5 5h3v3H5zM10.5 5h3v3h-3zM16 5h3v3h-3zM5 10.5h3v3H5zM10.5 10.5h3v3h-3zM16 10.5h3v3h-3zM5 16h3v3H5zM10.5 16h3v3h-3zM16 16h3v3h-3z"/>',
  tasks: '<path d="M4 5h16v15H4z"/><path d="M7 10l2 2 4-4M7 16h10"/>', inbox: '<path d="M4 5h16v14H4z"/><path d="M4 13h5l1.5 2.5h3L15 13h5"/>',
  templates: '<path d="M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z"/>', youtube: '<path d="M3 7h18v11H3z"/><path d="M10 10l5 2.5-5 2.5z"/>',
  arcade: '<path d="M4 9h16v8H4z"/><path d="M8 11v4M6 13h4M15 12h.01M17 14h.01"/>', alexandrie: '<path d="M4 20h16M6 20V9M10 20V9M14 20V9M18 20V9M3 9l9-5 9 5z"/>',
  publish: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 15v5h16v-5"/>', stats: '<path d="M4 20h16"/><path d="M7 20v-6M11 20V8M15 20v-9M19 20V5"/>',
  newsletter: '<path d="M3 6h18v12H3z"/><path d="M3 6l9 7 9-7"/>', network: '<path d="M6 5h3v3H6zM15 5h3v3h-3zM10.5 16h3v3h-3z"/><path d="M7.5 8v3h9V8M12 11v5"/>',
  securite: '<path d="M12 3l7 3v6c0 4-3 7.5-7 9-4-1.5-7-5-7-9V6z"/><path d="M9 12l2 2 4-4"/>', devlog: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
  vision: '<path d="M3 12h4l3-6 4 12 3-6h4"/>', outils: '<path d="M14 6l4 4-9 9H5v-4z"/><path d="M12 8l4 4"/>'
};
// les douze espaces du prototype, avec les vraies pages qui y correspondent (une page absente de ton menu ne s'affiche pas)
const ESPACES = [["home", "Pont"], ["creations", "Créations"], ["manuscrit", "Manuscrit"], ["carnet", "Carnets"], ["cinema", "Cinéma"], ["universes", "Drive"], ["journal", "Journal"], ["radio", "Radio"], ["@shop", "Nexus Shop"], ["settings", "Réglages"], ["equipe", "L'Équipe"], ["veille", "Veille"]];

// ---- le lanceur sur téléphone, comme dans le prototype : une barre en bas (le son, les réglages, le menu, le Pont, Rei),
// et le menu qui monte : la recherche, tes espaces en tuiles, ce que tu reprends ; une 2e page pour tes raccourcis ----
export function NavLauncher({ ctx, D, view, openPage, onBunny, run }) {
  const { muted, toggleMute, sfx } = useApp() || {};
  const clair = useClair();
  const [open, setOpen] = useState(false); const [page, setPage] = useState(1); const [q, setQ] = useState(""); const [veille, setVeille] = useState(false);
  const rep = useReprendre(D); const sc = D.at.config?.shortcuts || [];
  const fermer = () => { setOpen(false); setQ(""); };
  const aller = (fn) => { sfx?.("select"); fermer(); fn(); };
  useEffect(() => { if (!open) return undefined; const k = (e) => { if (e.key === "Escape") fermer(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [open]);
  const n = q.trim().toLowerCase();
  const toutes = D.pages.filter((p) => !p.startsWith("@") || p === "@shop");
  const choix = useEsp(); const [modif, setModif] = useState(false);
  const esp = choix.filter((k) => ["home", "settings", "equipe", "veille"].includes(k) || toutes.includes(k)).map((k) => [k, espLabel(k)]);
  const lancer = (k) => aller(() => (k === "home" ? ctx.go({ name: "home" }) : k === "equipe" ? parler("rei") : k === "veille" ? setVeille(true) : k === "settings" ? ctx.go({ name: "settings" }) : openPage(k)));
  const tuile = (k, l) => <button key={k} type="button" className={(k === "home" ? view.name === "home" : view.name === k) ? "on" : ""} onClick={() => lancer(k)} {...(k.startsWith("@") || k === "home" ? {} : appliGeste(k))} data-testid={`lx-${k.replace("@", "")}`}><i className="cut">{ICP[k] ? sv(ICP[k]) : <PIcon p={k} size={24} />}</i><small>{l}</small></button>;
  const trouve = n ? toutes.filter((p) => label(p).toLowerCase().includes(n)) : [];
  const fiches = n ? (D.at.items || []).filter((i) => (i.title || "").toLowerCase().includes(n)).slice(0, 6) : [];
  return (
    <div className={"nxl lx" + (open ? " open" : "") + clair} data-testid="nav-launcher">
      {modif && createPortal(<EditeurEspaces D={D} onClose={() => setModif(false)} />, document.body)}
      <div className="lx-voile" onClick={fermer} aria-hidden="true" />
      <div className="lx-sheet" role="dialog" aria-modal="true" aria-label="Menu de l'Atelier" aria-hidden={!open}>
        <button type="button" className="lx-grab" onClick={fermer} aria-label="Fermer le menu" />
        <label className="lx-q">{sv('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>')}<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher une œuvre, un outil…" aria-label="Chercher" /></label>
        <div className="lx-body">
          {n ? <>
            {trouve.length > 0 && <><p className="lx-k">// TES ESPACES</p><div className="lx-grid">{trouve.map((p) => tuile(p, label(p)))}</div></>}
            {fiches.length > 0 && <><p className="lx-k">// TES FICHES</p>{fiches.map((i) => <button key={i.id} type="button" className="lx-r" onClick={() => aller(() => (i.fields?.manuscrit ? ctx.go({ name: "manuscrit", id: i.id }) : D.openItem(i)))}><Im src={D.imgOfItem(i)} cls="cut" /><span><b>{i.title}</b><small>{KIND_FR[i.kind] || "Fiche"}</small></span><IoCf /></button>)}</>}
            {!trouve.length && !fiches.length && <p className="nxv-vide">Rien ne correspond.</p>}
          </> : page === 1 ? <>
            <p className="lx-k lx-k-row"><span>// TES ESPACES</span><button type="button" className="lx-modif" onClick={() => setModif(true)} data-testid="lx-modifier">Modifier</button></p>
            <div className="lx-grid">{esp.map(([k, l]) => tuile(k, l))}</div>
            {rep.length > 0 && <><p className="lx-k">// REPRENDRE</p>{rep.slice(0, 2).map((r) => <button key={r.id} type="button" className="lx-r" onClick={() => aller(() => (r.it.fields?.manuscrit ? ctx.go({ name: "manuscrit", id: r.id }) : D.openItem(r.it)))}><Im src={r.img} cls="cut" /><span><b>{r.t}</b><small>{r.x}</small></span><IoCf /></button>)}</>}
          </> : page === 2 ? <>
            <p className="lx-k">// TES RACCOURCIS</p>
            {sc.length ? <div className="lx-grid">{sc.map((s0, i) => <button key={i} type="button" onClick={() => aller(() => run?.(s0))}><i className="cut"><b className="nxv-kj">{(s0.title || s0.label || label(s0.v) || "?").slice(0, 1).toUpperCase()}</b></i><small>{s0.title || s0.label || label(s0.v) || "Raccourci"}</small></button>)}</div>
              : <p className="nxv-vide">Ajoute tes raccourcis dans Réglages de l'Atelier › Navigation.</p>}
          </> : <>
            <p className="lx-k">// TOUTES TES APPLIS</p>
            <div className="lx-grid">{toutes.map((p) => tuile(p, label(p)))}</div>
          </>}
        </div>
        {!n && <div className="lx-dots">
          <button type="button" className="lx-fl" onClick={() => setPage(page > 1 ? page - 1 : 3)} aria-label="Page d'avant"><IoChevronBack /></button>
          {[1, 2, 3].map((k) => <button key={k} type="button" className={page === k ? "on" : ""} onClick={() => setPage(k)} aria-label={["Tes espaces", "Tes raccourcis", "Toutes tes applis"][k - 1]} />)}
          <button type="button" className="lx-fl" onClick={() => setPage(page < 3 ? page + 1 : 1)} aria-label="Page suivante"><IoChevronForward /></button></div>}
      </div>
      <nav className="lx-bar" aria-label="Barre de l'Atelier">
        <button type="button" onClick={toggleMute} aria-label={muted ? "Remettre le son" : "Couper le son"}>{sv(muted ? ICP.muet : ICP.son)}</button>
        <button type="button" onClick={() => aller(() => ctx.go({ name: "settings" }))} aria-label="Réglages">{sv(ICP.settings)}</button>
        <button type="button" className="lx-menu" onClick={() => { sfx?.("nav"); setOpen(!open); }} aria-label={open ? "Fermer le menu" : "Menu"} aria-expanded={open} data-testid="lx-menu">{sv(ICP.menu)}</button>
        <button type="button" className={view.name === "home" ? "on" : ""} onClick={() => aller(() => ctx.go({ name: "home" }))} aria-label="Le Pont">{sv(ICP.home)}</button>
        <button type="button" className="lx-rei" onClick={() => aller(() => parler("rei"))} aria-label="Rei, ingénieure de bord"><img src={faceUrl("rei", "sourire")} alt="" draggable="false" /></button>
      </nav>
      {veille && <Suspense fallback={<Attente />}><Veille onClose={() => setVeille(false)} /></Suspense>}
    </div>
  );
}
