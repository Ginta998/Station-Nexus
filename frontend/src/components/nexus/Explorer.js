import { createContext, memo, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { bgUrl, posterUrl } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import { enCartes } from "@/components/nexus/Vignette";
import Box3D from "@/components/nexus/Box3D";
import { edOf } from "@/components/atelier/AlexEdition";
import { Volume } from "@/components/atelier/AlexCore";
import { attrsCarte, avecStyle, lookDe, useBlocs } from "@/lib/blocs";
import { IoPencil, IoSearch } from "react-icons/io5";
import { oeuvresDe, nomDe, habDe, poseDe, vraieDispo, useAccueil, useCompo } from "@/lib/accueil";
import Presentoir, { PRES } from "@/components/nexus/Presentoirs";
import { crayon, Vide } from "@/components/nexus/ComposerBarres";
import { permis } from "@/lib/permis";
import { pressMenu } from "@/components/atelier/ContextMenu";
import { Lumiere, useLumiere } from "@/components/nexus/lumiere";
import "@/components/atelier/alexandrie.css";
import "@/components/nexus/explorer.css";

// Explorer (30 déc. 2026, Brichel). L'artiste choisit une vue parmi quatre, et si le visiteur peut passer des cartes aux objets.
//   Rails : la première œuvre en longueur, puis des affiches. Paysage : de longues images. Grand écran : une œuvre à la fois.
//   Carte : les genres en constellation (on va de l'un à l'autre), et leurs œuvres en grille dessous.
// Peu d'œuvres : la rangée va quand même d'un bord à l'autre (les formats s'allongent), jamais de grand vide.
export const VUES = [["rails", "Rails"], ["paysage", "Paysage"], ["ecran", "Grand écran"], ["carte", "Carte"]];
export const vueDe = (s) => (VUES.some(([k]) => k === s?.demarrage?.explorer_vue) ? s.demarrage.explorer_vue : "rails");
export const cleGenre = (k) => String(k || "").toLowerCase().replace(/[^a-z0-9_]/g, "_").replace(/^[^a-z]+/, "").slice(0, 24); // la forme que le serveur accepte dans « demarrage »
export const genresDe = (s, rayons) => { const L = [1, 2, 3].map((n) => { const v = s?.demarrage?.["explorer_g" + n]; return v && rayons.find((r) => cleGenre(r.key) === v); }).filter(Boolean); return L.length ? L : rayons.slice(0, 3); };
// moins d'œuvres que de colonnes : la première prend jusqu'à trois places, puis la suivante deux ; la rangée est toujours pleine
export const parts = (n, C) => { const L = Array(n).fill(1); let q = C - n; if (n === 1) return [C]; for (let i = 0; q > 0; i = (i + 1) % n) { const m = Math.min(q, i ? 1 : 2); L[i] += m; q -= m; } return L; };
// Sur la tranche, la rangée va toujours d'un bord à l'autre : peu d'œuvres, elles grandissent et la choisie s'ouvre en largeur ; beaucoup, elles se serrent puis défilent.
export function tranches(n, W, h, tel, objets) {
  const min = tel ? 30 : 40, R = tel ? 1.25 : 2.4, libre = W - 4 * (n - 1) - 32, H = Math.round(Math.max(h, Math.min(h * 1.35, libre / (R + 0.3 * (n - 1)))));
  let F = Math.max(H * 0.667, Math.min(R * H, libre - min * (n - 1))), s = Math.max(min, (libre - F) / (n - 1));
  if (objets && s > H * 0.2) { s = Math.max(min, H * 0.2); F = libre - s * (n - 1); }
  return { h: H, s: Math.floor(s), f: Math.floor(F) };
}
// Cartes ou objets : le réglage de l'artiste, que chaque visiteur peut changer pour lui (gardé sur son appareil)
const K = "nx-xp-objets", lu = () => { try { return localStorage.getItem(K); } catch (_) { return null; } };
export function useObjets(settings) { const [v, setV] = useState(lu); useEffect(() => { const f = () => setV(lu()); window.addEventListener(K, f); return () => window.removeEventListener(K, f); }, []); return v && permis(settings, "forme") ? v === "1" : !enCartes(settings); }
export function Bascule({ settings }) { const o = useObjets(settings); const { sfx, isAdmin } = useApp(); if (!permis(settings, "forme") && !isAdmin) return null; const met = (x) => { try { localStorage.setItem(K, x ? "1" : "0"); } catch (_) { /* rien */ } sfx?.("nav"); window.dispatchEvent(new Event(K)); };
  return <div className="xp-bas" role="group" aria-label="Montrer les œuvres en">{[[false, "Cartes"], [true, "Objets"]].map(([x, l]) => <button type="button" key={l} className={o === x ? "on" : ""} aria-pressed={o === x} onClick={() => met(x)} data-testid={x ? "xp-objets" : "xp-cartes"}>{l}</button>)}</div>; }
const calme = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const large = (x) => x.large ?? (x.it.has_bg ? bgUrl(x.it.id, x.it.updated_at) : x.it.has_poster ? posterUrl(x.it.id, x.it.updated_at, 900) : "");
const aLarge = (x) => x.paysage ?? !!x.it.has_bg; // l'artiste a donné (ou composé) une image en paysage
const flou = (x) => (x.it.rating === "18" && x.it.rating_blur ? " rate-blur-img" : "");
export const mot = (x) => Math.max(...x.title.split(/[\s-]+/).map((m) => m.length), 1); // le mot le plus long décide de la taille du titre : rien n'est coupé en deux
const num = (x) => x.cote.slice(-3);

export function useLargeur() {
  const [e, ref] = useState(null); const [w, setW] = useState(0); const [bord, setBord] = useState(0); // bord : la place jusqu'au bord droit de l'écran
  useLayoutEffect(() => { if (!e) return undefined; const f = () => { setW(e.clientWidth); const q = e.getBoundingClientRect(), z = q.width / (e.offsetWidth || 1) || 1; const pan = parseFloat(getComputedStyle(e).getPropertyValue("--panp")); const libre = Math.max(0, Math.floor((document.documentElement.clientWidth - q.right) / z) - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--compo")) || 0)); setBord(pan >= 0 ? Math.min(libre, pan) : libre); }; f(); const o = new ResizeObserver(f); o.observe(e); return () => o.disconnect(); }, [e]); // une rangée vide au départ se mesure dès qu'elle se remplit
  return [ref, w, bord];
}
const Fleche = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d < 0 ? "M15 4 7 12l8 8" : "M9 4l8 8-8 8"} /></svg>;
const Image = ({ x, src, className = "" }) => (src ? <img className={"xp-im" + flou(x) + className} src={src} alt="" loading="lazy" decoding="async" draggable={false} /> : <span className="xp-nu" aria-hidden="true">{x.emblem}</span>);
// sous une œuvre : rien, son titre, ses étiquettes, ou les deux (au choix de l'artiste, rangée par rangée)
const UNITE = { chapters: "chapitre", episodes: "épisode", tracks: "titre" };
const etiquettes = (x) => { const n = x.it?.chapters_count || x.it?.[x.it?.launch_type]?.length || 0, u = UNITE[x.it?.launch_type]; return [x.roomLabel, n && u ? `${n} ${u}${n > 1 ? "s" : ""}` : "", x.up ? "À paraître" : ""].filter(Boolean); };
const Etiq = ({ x }) => <span className="xp-eq">{etiquettes(x).map((t) => <em key={t}>{t}</em>)}</span>;
const Sous = ({ x, sous }) => (!sous ? null : <span className="xp-so">{sous !== "etiq" && <b>{x.title}</b>}{sous !== "titre" && <Etiq x={x} />}</span>);
// Un objet en volume a six faces : il n'est construit que lorsqu'il approche de l'écran, pour qu'une Station de soixante œuvres reste légère
let guet = null; const suivis = new WeakMap();
const guette = (e, f) => { if (!("IntersectionObserver" in window)) { f(); return () => {}; } guet = guet || new IntersectionObserver((L) => L.forEach((q) => { if (!q.isIntersecting) return; guet.unobserve(q.target); suivis.get(q.target)?.(); }), { rootMargin: "500px 700px" }); suivis.set(e, f); guet.observe(e); return () => guet.unobserve(e); };
// la taille de chaque format quand --z vaut 1 (Box3D) : sert à remplir la place sans jamais déborder
// Les objets de la Station se construisent un par un, pendant les temps morts : quand on glisse, tout est déjà là (avant : jusqu'à 0,25 s d'arrêt au premier geste)
const FILE = []; let marche = false;
const temps = (f) => (window.requestIdleCallback ? window.requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 90));
const avance = () => { const f = FILE.shift(); if (!f) { marche = false; return; } f(); temps(avance); };
const attend = (f) => { FILE.push(f); if (!marche) { marche = true; setTimeout(() => temps(avance), 1200); } return () => { const i = FILE.indexOf(f); if (i >= 0) FILE.splice(i, 1); }; };
const TAILLE = { etui: [238, 330], vhs: [198, 344], vinyle: [210, 210], codex: [226, 324], bd: [252, 336], manga: [186, 276], tableau: [262, 336], cd: [300, 268] };
const Marque = () => <span className="xp-mk" aria-hidden="true"><i /></span>;
// ce que l'artiste règle lui-même (1er janv. 2027, Brichel) : la taille des œuvres et l'espace entre elles, en pour cent
export const tailleDe = (h) => Math.max(0.5, Math.min(1.6, (h?.tz || 100) / 100));
export const ecartDe = (h) => (h?.ec != null ? h.ec / 100 : { serre: 0.5, large: 1.7 }[h?.air] || 1);
// Un objet en volume, c'est quatre à huit calques sur la carte graphique. Tous gardés, l'accueil demandait plus de 600 Mo à un téléphone : il ralentissait
// et des couvertures disparaissaient (1er janv. 2027, Brichel). Seuls ceux qu'on voit, et leurs voisins, sont dessinés.
const VUS = new Set(); let plan = 0; const RAILS = new Set();
const trie = () => { plan = 0; RAILS.forEach((r) => { const L = [...r.querySelectorAll(".xp-ob")], v = L.map((e) => VUS.has(e)); L.forEach((e, i) => { const loin = !(v[i] || v[i - 1] || v[i + 1]); if (loin !== e.hasAttribute("data-loin")) e.toggleAttribute("data-loin", loin); }); }); RAILS.clear(); };
let oeil = null; const railDe = (e) => e.closest(".xp-l,.xp-s,.xp-r,.xp") || e.parentElement || e;
const regarde = (e) => { if (!("IntersectionObserver" in window)) { e.removeAttribute("data-loin"); return () => {}; }
  oeil = oeil || new IntersectionObserver((L) => { L.forEach((q) => { if (q.isIntersecting) VUS.add(q.target); else VUS.delete(q.target); if (q.target.isConnected) RAILS.add(railDe(q.target)); }); if (!plan) plan = requestAnimationFrame(trie); }, { rootMargin: "260px 60px" });
  oeil.observe(e); return () => { oeil.unobserve(e); VUS.delete(e); }; };
export function Objet({ x, cover, w, h, tour }) {
  const ref = useRef(null); const [la, setLa] = useState(false); useEffect(() => regarde(ref.current), []); useEffect(() => { const ok = () => setLa(true), a = guette(ref.current, ok), b = attend(ok); return () => { a(); b(); }; }, []);
  const [a, b] = TAILLE[edOf(x)?.etui ? "etui" : x.format] || [226, 336], z = Math.min(w / (a * 1.12), h / (b * 1.04)); const th = Math.round(40 * Math.min(1.1, z));
  return <span ref={ref} data-loin="" className={"xp-ob o-" + x.format} style={{ "--z": z, "--zv": z * 0.66, "--ep": th + "px", width: a * z, height: b * z }}><Marque />{la && <Box3D b={x} cover={cover} leger={!tour} />}</span>;
}

// une image debout dans une place en largeur : l'affiche reste entière, posée devant elle-même en flou (jamais de titre ou de visage coupé)
function Large({ x, src, plein }) {
  const [deb, setDeb] = useState(!aLarge(x));
  return <>{deb && src && <span className="xp-dev" aria-hidden="true" style={{ backgroundImage: `url("${src}")` }} />}{src ? <img className={"xp-im" + flou(x) + (deb ? " deb" : "")} src={src} alt="" loading="lazy" decoding="async" draggable={false} onLoad={(e) => { const m = e.currentTarget; const r = m.naturalWidth / m.naturalHeight, b = m.clientWidth / (m.clientHeight || 1) || r; setDeb(r < 1.2 || (!!x.it.affiche?.une && !plein && 1 - Math.min(r / b, b / r) > 0.18)); }} /> : <Image x={x} />}</>;
}
// 1er janvier : une affiche debout dans une place en largeur. L'affiche entière à gauche, l'œuvre se présente à droite (avant : deux bandes floues)
const large_ = (x, c, w, h) => !!c && !aLarge(x) && w > h * 1.08;
const Presente = ({ x, src, etat, pays }) => { const t = x.sub || x.it?.synopsis || x.it?.description || ""; return <span className={"xp-af" + (pays ? " pays" : "")}><span className="xp-dev" aria-hidden="true" style={{ backgroundImage: `url("${src}")` }} /><img className="xp-im" src={src} alt="" loading="lazy" decoding="async" draggable={false} /><span className="xp-at"><small>{etat || x.roomLabel}</small><b>{x.title}</b>{t && <span>{t}</span>}</span></span>; };
export function Carte({ x, i = 0, long, w, h, objets, cover, onOuvrir, menuFor, bas, tranche, sous, choisie, carre }) {
  return (
    <button type="button" className={"xp-c" + (long ? " long" : "") + (choisie ? " ch" : "")} style={{ width: w, "--i": Math.min(i, 14), "--lm": mot(x), "--ln": Math.max(9, x.title.length), "--k": [...x.title].reduce((a, c) => a + c.charCodeAt(0), 0) % 5, "--tw": Math.floor(w - 44) + "px" }} onClick={(e) => onOuvrir(x, e.currentTarget)} {...pressMenu(menuFor(x))} aria-label={x.title} data-testid={`xp-${x.id}`}>
      <span className={"xp-v" + (objets ? " obj" : "")} style={{ height: h }}>
        {objets ? <><Objet x={x} cover={cover} w={long || (tranche && w > 320) ? Math.min(w * 0.46, h * 0.8) : w * 0.94} h={h * 0.94} />{long && !tranche && w <= 640 && x.sub && <span className="xp-ph">{x.sub}</span>}{(tranche ? w > 320 : long && w > 640) && <span className="xp-ph gr"><b>{x.title}</b>{x.sub}</span>}</>
          : <span className="xp-cadre">{long && aLarge(x) && w > h * 2.15 ? <Presente x={x} src={large(x)} pays /> : large_(x, cover, w, h) ? <Presente x={x} src={cover} /> : carre ? <Image x={x} src={cover || large(x)} /> : long || w > h * 0.9 ? <Large x={x} src={large(x) || cover} /> : <Image x={x} src={cover} />}<span className="xp-d" aria-hidden="true"><u /><em>{num(x)}</em><i lang="ja">{x.emblem}</i><b>{x.title}</b></span><Lumiere /></span>}{!objets && <Marque />}{!objets && cover && <span className="xp-rf" aria-hidden="true"><img src={long ? large(x) : cover} alt="" loading="lazy" draggable={false} style={{ height: h }} /></span>}
      </span>
      {bas || <Sous x={x} sous={sous ?? (cover || objets ? "" : "titre")} />}
    </button>
  );
}

// le rayon où tout est posé : le dessus, la tranche éclairée, l'ombre dessous ; il traverse l'écran et les créations glissent devant
export const Rayon = ({ h, bord = 0 }) => <i className="xp-pl" aria-hidden="true" style={{ top: h + 4, left: -bord - 1, right: -bord - 1 }} />;
// Le rayon d'origine de Brichel, repris tel quel (.ax-rack : bac fumé, lumière du haut, kanji, tranche, étiquette), avec la nouvelle rangée dedans ; ou la planche ; ou rien.
export const enBac = (look) => !["planche", "aucune"].includes(look.etagere);
// l'image de l'œuvre choisie, floutée derrière la rangée : les deux dernières se fondent l'une dans l'autre
// l'image réduite à quelques points puis agrandie : déjà floue, sans flou à recalculer pendant qu'on glisse
const BRUMES = new Map();
export function brume(im) {
  if (BRUMES.has(im.src)) return BRUMES.get(im.src);
  let u = ""; try { let de = im; for (const [w, h] of [[96, 32], [24, 8], [12, 4], [36, 12], [108, 36], [240, 80]]) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; const W = de.naturalWidth || de.width, H = de.naturalHeight || de.height, k = de === im ? Math.min(H, W / 3) : H; x.drawImage(de, 0, (H - k) / 2, W, k, 0, 0, w, h); de = c; } u = de.toDataURL("image/jpeg", 0.8); } catch (_) { u = ""; }
  BRUMES.set(im.src, u); return u;
}
function Fond({ src }) {
  const [L, setL] = useState([]);
  useEffect(() => { if (!src) return undefined; let vif = true; const im = new window.Image(); im.onload = () => { if (!vif) return; const u = brume(im) || src; setL((v) => (v[v.length - 1] === u ? v : [...v.filter((x) => x !== u).slice(-1), u])); }; im.src = src; return () => { vif = false; }; }, [src]);
  return <span className="xp-fd" aria-hidden="true">{L.map((s) => <img key={s} src={s} className={s.startsWith("data:") ? "net" : ""} alt="" draggable={false} />)}</span>;
}
// une rangée arrive quand on arrive sur elle : la lumière du rayon se tire, les œuvres montent l'une après l'autre, puis leurs titres (transform et opacity seulement)
function useArrivee() {
  const ref = useRef(null);
  useLayoutEffect(() => { const e = ref.current; if (!e || !("IntersectionObserver" in window) || calme()) return undefined; const q = e.getBoundingClientRect(); if (q.bottom < 0) return undefined; e.classList.add("arr");
    let t = 0; const o = new IntersectionObserver((L) => { if (!L.some((x) => x.isIntersecting)) return; o.disconnect(); e.classList.add("la"); t = setTimeout(() => e.classList.remove("arr", "la"), 2600); }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" }); o.observe(e); return () => { o.disconnect(); clearTimeout(t); }; }, []);
  return ref;
}
// le titre du bandeau tient toujours entier : on mesure, puis on réduit ce qu'il faut (les polices larges dépassaient et se coupaient)
const depasse = (b) => { const r = document.createRange(); r.selectNodeContents(b); const t = r.getBoundingClientRect(), q = b.getBoundingClientRect(); return q.width > 0 && (t.height > q.height + 1 || t.width > q.width + 1); };
function useTitres(l, cle) {
  useLayoutEffect(() => { let on = true; const f = () => { const e = l.current; if (!on || !e) return; if (!parseFloat(getComputedStyle(e).getPropertyValue("--bd"))) return;
    const T = [...e.querySelectorAll(".xp-d b")]; T.forEach((b) => { b.style.removeProperty("font-size"); }); const M = T.map((b) => [b, parseFloat(getComputedStyle(b).fontSize)]);
    for (let k = 0; k < 14; k++) { const R = M.filter(([b, t]) => t > 11 && depasse(b)); if (!R.length) break; R.forEach((m) => { m[1] *= 0.93; }); R.forEach(([b, t]) => b.style.setProperty("font-size", t.toFixed(1) + "px", "important")); } };
    f(); document.fonts?.ready.then(f); const t = setTimeout(f, 900); return () => { on = false; clearTimeout(t); }; }, [l, cle]);
}
export function Ray({ look, l, h, bd = 0, g, bord, suite, tag, code, label, compte, onScroll, cle, images = [], centre = 0, eventail = false, tranche = null, children }) {
  const [ch, setCh] = useState(0), arr = useArrivee(); useLumiere(l, look.carte, cle, setCh); useTitres(l, cle + look.carte.dessin); const bac = enBac(look);
  const liste = <div className={"xp-l" + (eventail ? " mi" : tranche ? " tr" : "")} ref={l} onScroll={onScroll} style={{ gap: tranche ? 4 : g, ...(tranche ? { "--fw": tranche.f + "px", "--s": tranche.s + "px" } : null), "--h": h + "px", ...(bd ? { "--bd": bd + "px" } : null), "--pe": Math.round(Math.max(700, h * 3.6)) + "px", "--pad": (centre || bord) + "px", ...(suite && !bac ? { marginRight: -bord, paddingRight: bord } : null) }}>{children}</div>;
  // préparées d'avance, quand rien ne bouge : au moment où l'on glisse, il ne reste qu'un fondu
  const veut = look.carte.fond === "oeuvre", lot = images.join("|"); useEffect(() => { if (!veut) return undefined; let vif = true; const idle = window.requestIdleCallback || ((f) => setTimeout(f, 120)); let i = 0; const suite_ = () => { const u = images[i++]; if (!vif || i > images.length) return; if (!u) { suite_(); return; } const im = new window.Image(); im.onload = () => idle(() => { if (vif) { brume(im); suite_(); } }); im.onerror = suite_; im.src = u; }; const t = setTimeout(suite_, 900); return () => { vif = false; clearTimeout(t); }; }, [veut, lot]); // eslint-disable-line react-hooks/exhaustive-deps
  const fond = look.carte.fond === "oeuvre" && <Fond src={images[ch] || images[0]} />;
  if (!bac) return <div className="xp-ray" ref={arr}>{fond}{look.etagere === "planche" && <Rayon h={h} bord={bord} />}{liste}</div>;
  return <div className="xp-ray nx-root xp-nr" ref={arr} style={{ marginInline: -bord, "--bo": bord + "px", "--bhx": h + "px" }}><div className="ax-rack xp-bac" style={{ "--bh": h + "px" }}>{fond}{liste}{tag && <p className="ax-rack-tag mono"><b>{code}</b><span>{label}</span><i>{compte}</i></p>}</div></div>;
}
// une carte fait toujours la taille de son affiche : plus de bandeau ajouté dessous (elle paraissait étroite)
export const bandeau = () => 0;
// sous une œuvre des rangées du visiteur : où il en est, ou ce qui est nouveau
export const Etat = ({ x, e, sous }) => <span className="xp-so et-so">{e.ratio != null && <span className="pi-ba" aria-hidden="true"><u style={{ transform: `scaleX(${Math.max(0.02, Math.min(1, e.ratio))})` }} /></span>}{(sous === "titre" || sous === "deux") && <b>{x.title}</b>}{e.dit && !(e.genre && sous !== "etiq" && sous !== "deux") && <i>{e.dit}</i>}{e.va && <span role="button" tabIndex={0} className="et-va" aria-label={`${e.mot || "Reprendre"} ${x.title}`} title={e.mot || "Reprendre"} onClick={(v) => { v.stopPropagation(); v.preventDefault(); e.va(); }} onKeyDown={(v) => { if (v.key === "Enter" || v.key === " ") { v.stopPropagation(); v.preventDefault(); e.va(); } }} data-testid="reprendre-vite"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.500Z" /></svg></span>}</span>;
function Rangee({ h: hab, outils, etat, look, rang, titre, list, vue, objets, W, bord, covers, onOuvrir, menuFor, C = 6 }) {
  const r = useRef(null); const [b, setB] = useState([false, false]);
  const tel = W <= 760, ev = look.carte.pose === "eventail" && vue !== "paysage" && list.length > 2, tr = look.carte.pose === "tranches" && vue !== "paysage" && list.length > 2, K = tailleDe(hab), g = Math.round((tel ? 16 : Math.max(20, Math.min(38, W * 0.017))) * ecartDe(hab)), n = list.length, plat = !objets && !ev && !tr && vue !== "paysage", carre = plat && hab.fo === "carre", Q = carre ? 1 : 1.5, debout = (x) => !objets && !aLarge(x), seul = plat && n === 1 && (carre || debout(list[0])), suite = !tel && n > (vue === "paysage" ? 2 : C - 1); // une rangée qui continue file jusqu'au bord de l'écran
  const duo = n === 2 && list.every(aLarge); // deux œuvres : en largeur si elles ont chacune une grande image, sinon leurs deux affiches entières
  const L = vue === "paysage" ? Math.min(W, K * (n < 2 ? W : tel ? Math.round(W * 0.86) : n < 3 ? (W - g) / 2 : (W - 2.24 * g) / (objets ? 2.9 : 2.24))) : 0;
  const tn = (C > 6 ? 3.4 : C < 6 || etat ? 2.1 : W < 330 ? 2.15 : 2.6) * (W > 520 ? 1.45 : 1), col = Math.min(W, K * (tel ? (W - Math.floor(tn) * g) / tn : (W - (C - 1) * g) / C));
  // une affiche garde toujours son format : jamais de grand panneau à côté pour remplir la place (1er janv. 2027, Brichel : « format très curieux, trop long »)
  const h0 = Math.round(seul ? (tel ? W * 0.82 : Math.min(W * 0.31, 440)) * K * (carre ? 0.76 : 1) : vue === "paysage" ? (n < 2 && !tel ? W * 0.27 : L * (objets ? (tel ? 0.54 : 0.72) : 0.5625)) : n === 1 ? (tel ? W * 0.5625 * Math.min(1, K) : Math.min(W * 0.31, 440) * K) : n === 2 && tel ? K * (objets ? W * 0.6 : duo ? W * 0.45 : ((W - g) / 2) * Q) : col * Q * (n === 2 ? 1.3 : n === 3 && !tel ? 1.15 : 1));
  // sur ordinateur, peu d'œuvres : la première fait moins de deux affiches, les autres grandissent (avant, elle prenait la moitié de l'écran)
  const tete = plat && !carre && n > 1 && hab.prem !== "non" && !(tel && n > 2 && K > 1) && !!list[0] && aLarge(list[0]); // la première en paysage, puis des affiches
  const hero = tete, LG = hero ? 2.67 : carre || (plat && debout(list[0])) ? 1 : 1.85; // une vraie image paysage est montrée à sa taille, en 16/9
  const peu = !tel && vue !== "paysage" && !ev && !tr && n > 1 && n < C && W ? Math.floor(Math.min((W - (n - 1) * g) / (n - 1 + LG), hero || LG === 1 ? 372 : 330) * K) : 0;
  // Nexus : le bandeau du titre s'ajoute sous l'affiche, il ne la rogne plus
  const BD = bandeau(look, objets, tel, vue === "paysage" ? L : peu || col, hab.sous), HT = tel && tete ? Math.round((n === 2 ? W * 0.8 : Math.min(W * 0.94, K > 1 ? W * 0.86 * K : col * 1.5 * (16 / 9))) * 0.5625 * (n === 2 ? Math.min(1.15, K) : 1)) : 0;
  // en éventail avec peu d'œuvres : elles se partagent toute la largeur
  const T = tr && W ? tranches(n, W, h0, tel, objets) : null, large_ = ev && !tel && n <= C ? K * (W - (n - 1) * g) / n : 0, h = T ? T.h : (large_ ? Math.round(Math.min(large_ * 1.5, h0 * 1.35)) : peu ? Math.round(peu * Q) : HT || h0) + BD;
  const de = (i) => { const q = de0(i), x = list[i], w = (h - BD) / Q; return carre || (!T && !ev && debout(x) && q[0] > w * 1.03) ? [Math.round(w), false] : q; };
  const de0 = (i) => {
    if (vue === "paysage") return [L, true];
    if (T) return [T.f, false];
    if (ev) return [large_ || col, false];
    if (HT) return i ? [Math.round(HT / 1.5), false] : [Math.round(HT * (16 / 9)), true];
    if (tel) return n === 2 && !objets ? (duo ? [Math.min(W, Math.round(W * 0.8 * K)), true] : [(K * (W - g)) / 2, false]) : n < 2 ? [W * Math.min(1, K), true] : [n === 2 ? (K * (W - g)) / 2 : col, false]; // au téléphone, plusieurs œuvres montrent leurs affiches debout : une image couchée laissait un grand vide en haut et en bas
    if (hab.prem === "non" && !objets) return [peu || col, false]; if (peu) return i ? [peu, false] : [K < 1 ? peu * LG : Math.max(peu * LG, W - (n - 1) * (peu + g)), true]; if (hero && !i && n >= C) return [col * 1.5 * (16 / 9), true]; const p = n < C ? parts(n, C)[i] : i ? 1 : 2; return [p * col + (p - 1) * g, p > 1];
  };
  const mesure = useCallback(() => { const e = r.current; if (e) setB([e.scrollLeft > 4, e.scrollLeft < e.scrollWidth - e.clientWidth - 4]); }, []);
  useEffect(mesure, [mesure, W, n, vue, objets]);
  useLayoutEffect(() => { const e = r.current; if (e && W) e.scrollLeft = 0; }, [ev, W, n, objets]); // eslint-disable-line react-hooks/exhaustive-deps
  const page = (d) => r.current?.scrollBy({ left: d * (W + g), behavior: calme() ? "auto" : "smooth" });
  return (
    <section className="xp-r">
      <header>{titre && <h3>{titre}</h3>}
        {!tel && (b[0] || b[1]) && <span className="xp-fl"><button type="button" disabled={!b[0]} onClick={() => page(-1)} aria-label="Précédentes"><Fleche d={-1} /></button><button type="button" disabled={!b[1]} onClick={() => page(1)} aria-label="Suivantes"><Fleche d={1} /></button></span>}{outils}</header>
      <Ray images={list.map((x) => covers[x.id])} look={look} l={r} h={h} bd={BD} g={g} bord={bord} suite={suite} tranche={T} eventail={ev} centre={0} onScroll={mesure} cle={W + "|" + n + vue + objets + ev + tr} tag={hab.sous === "etiq" || hab.sous === "deux"} code={rang < 0 ? "" : `RAYON ${String(rang + 1).padStart(2, "0")}`} label={(titre || "").toUpperCase()} compte={`${n} VOLUME${n > 1 ? "S" : ""}`}>
        {W > 0 && list.map((x, i) => { const [w, long] = de(i); return <Carte key={x.cle || x.id} i={i} x={x} w={Math.floor(w)} h={h} long={long} tranche={!!T} carre={carre} objets={objets} cover={covers[x.id]} onOuvrir={onOuvrir} menuFor={menuFor} sous={hab.sous} bas={etat ? <Etat x={x} e={etat(x)} sous={hab.sous} /> : undefined} />; })}
        {W > 0 && seul && !["titre", "deux"].includes(hab.sous) && <span className="xp-seul"><b>{list[0].title}</b>{list[0].sub && <span>{list[0].sub}</span>}</span>}
      </Ray>
    </section>
  );
}

// Sur la tranche, en objets (1er janv. 2027, Brichel : « ça devrait donner la même sensation que Alexandrie ») : les mêmes volumes, la même étagère.
// On touche une tranche : le livre sort et se présente. On touche sa couverture : sa fiche s'ouvre.
function EnTranches({ h: hab, outils, etat, look, rang, titre, list, W, bord, covers, onOuvrir, menuFor }) {
  const r = useRef(null), { sfx } = useApp(), arr = useArrivee(), cle = (x) => x.cle || x.id, [sel, setSel] = useState(""), tel = W <= 760, K = tailleDe(hab);
  const k = Math.max(0, list.findIndex((x) => cle(x) === sel)), x = list[k], h = Math.round((tel ? 300 : 356) * K), za = h / 352, bac = enBac(look), tag = hab.sous === "etiq" || hab.sous === "deux";
  const premier = useRef(true); useEffect(() => { const b = r.current, c = b?.querySelector(".ax-cover"); if (!c || !W) return; if (premier.current) { premier.current = false; return; } b.scrollTo({ left: c.offsetLeft - (b.clientWidth - c.offsetWidth) / 2, behavior: calme() ? "auto" : "smooth" }); }, [sel, W]);
  const libre = !tel && W > list.length * 60 * za + 620, mene = (d) => { const y = list[Math.max(0, Math.min(list.length - 1, k + d))]; if (y) { sfx?.("nav"); setSel(cle(y)); } };
  const rail = <div className="xp-al" ref={r} tabIndex={0} role="group" aria-label={titre || "Tes œuvres"} onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); mene(e.key === "ArrowRight" ? 1 : -1); } }} style={{ "--za": za, "--bhx": h + "px", "--pad": bord / za + "px", gap: 4 * ecartDe(hab) }}>
    {W > 0 && list.map((y, i) => <Volume key={cle(y)} b={y} sel={i === k} cover={covers[y.id]} upcoming={!!y.up} wished={false} onPick={() => { sfx?.("nav"); setSel(cle(y)); }} onOpen={() => onOuvrir(y, null)} menu={menuFor(y)} st={null} />)}
    {libre && x && <span className="xp-al-t"><b>{x.title}</b>{x.sub && <span>{x.sub}</span>}</span>}</div>;
  const bas = x && (etat || hab.sous === "titre" || hab.sous === "deux") && <div className="xp-al-s">{etat ? <Etat x={x} e={etat(x)} sous={hab.sous} /> : <Sous x={x} sous="titre" />}</div>;
  return <section className="xp-r"><header>{titre && <h3>{titre}</h3>}{outils}</header>
    <div className="xp-ray nx-root xp-nr" ref={arr} style={{ marginInline: -bord, "--bo": bord + "px", "--bhx": h + "px" }}>
      {bac ? <div className="ax-rack xp-bac" style={{ "--bh": h + "px" }}>{rail}{bas}{tag && <p className="ax-rack-tag mono"><b>{rang < 0 ? "" : `RAYON ${String(rang + 1).padStart(2, "0")}`}</b><i>{`${list.length} VOLUME${list.length > 1 ? "S" : ""}`}</i></p>}</div> : <>{look.etagere === "planche" && <Rayon h={h + 26} />}{rail}{bas}</>}</div></section>;
}

// Grand écran : un seul nombre (pos) place toutes les images ; le doigt le pousse, un ressort le pose.
// derrière l'œuvre, son image de fond ; sans image, sa couverture, bien plus floue
function FondOeuvre({ x, cover }) {
  const net = aLarge(x), src = (net ? large(x) : cover || large(x)) || "", [u, setU] = useState("");
  useEffect(() => { if (!src) return undefined; let vif = true; const im = new window.Image(); im.onload = () => { if (vif) setU(net ? src : brume(im) || src); }; im.src = src; return () => { vif = false; }; }, [src, net]);
  return u ? <img src={u} className={(net ? "" : "fl") + (u.startsWith("data:") ? " br" : "")} alt="" draggable={false} /> : null;
}
function GrandEcran({ hab, list, W: W0, bord, objets, covers, onOuvrir, onLancer, menuFor, sur }) {
  const W = W0 > 760 ? W0 + 2 * bord : W0;
  const [i, setI] = useState(0), [mi, setMi] = useState(0);
  const K = tailleDe(hab), n = list.length, tel = W <= 760, base = Math.round((tel ? Math.round(objets ? Math.min(270, W * 0.72) : Math.min(330, W * 0.82)) : Math.round(Math.max(440, Math.min(880, W * 0.4))))), H0 = Math.round(K * base), H = tel || objets ? H0 : Math.round(Math.min(H0, W * 0.35));
  // le bloc et l'œuvre se règlent à part (1er janv. 2027, Brichel : « je change la taille des blocs, pas celle des cartes dans le bloc »)
  const HS = Math.max(H, Math.round((tel || objets ? base : Math.min(base, W * 0.35)) * Math.max(0.5, Math.min(1.8, (hab?.hb || 100) / 100)))), fondO = hab?.gf === "oeuvre";
  const cw = Math.round((H * 2) / 3); const scene = useRef(null), fil = useRef(null), mes = useRef(null); const [hc, setHc] = useState(0);
  const P = useRef({ pos: 0, v: 0, raf: 0, cible: 0, doigt: null, fin: -1e4 }).current;
  const peindre = useCallback(() => {
    const e = scene.current; if (!e) return; const B = (v, a = 0, z = 1) => Math.max(a, Math.min(z, v));
    e.querySelectorAll("[data-i]").forEach((el) => {
      const d = +el.dataset.i - P.pos, a = Math.abs(d), s = el.style, k = el.dataset.k;
      if (k === "im") {
        if (tel) { s.transform = `translate3d(${d * (cw + 4)}px,0,0) scale(${1 - 0.14 * B(a)})`; s.opacity = 1 - 0.6 * B(a); } else { const f = B(1 - d); s.opacity = d > 0 ? f * f * (3 - 2 * f) : 1; s.zIndex = el.dataset.i; }
        el.firstElementChild.style.transform = `translate3d(${d * (tel ? 0 : 80)}px,0,0) scale(${tel ? 1 : 1 + 0.12 * B(a)})`; s.visibility = a < (tel ? 1.7 : 1) ? "" : "hidden";
      } else if (k === "fg") { s.opacity = B(1 - a); s.visibility = a < 1 ? "" : "hidden"; } else if (k === "ob") { s.transform = `translate3d(${d * W * (tel ? 0.5 : 0.3)}px,0,0) scale(${1 - 0.36 * B(a)}) perspective(1200px) rotateY(${-d * 34}deg)`; s.opacity = B(1 - 0.68 * B(a) - (d < 0 && !tel ? a * 1.3 : 0) - B(a - 1)); s.zIndex = 10 - Math.round(a * 2); s.visibility = a < 1.9 ? "" : "hidden"; } else { s.opacity = B(1 - a * 2.3); s.transform = `translate3d(${d * (tel ? 70 : 110)}px,0,0)`; s.visibility = a < 0.45 ? "" : "hidden"; }
    });
    const m = Math.round(P.pos); if (m !== P.mi) { P.mi = m; setMi(m); }
  }, [P, W, tel, cw]);
  const ressort = useCallback(() => {
    cancelAnimationFrame(P.raf); if (calme()) { P.pos = P.cible; P.v = 0; peindre(); return; }
    let t0 = performance.now();
    const pas = (t) => { const dt = Math.min(0.034, Math.max(0.001, (t - t0) / 1000)); t0 = t; for (let k = 0; k < 2; k++) { P.v += ((150 * (P.cible - P.pos) - 24.5 * P.v) * dt) / 2; P.pos += (P.v * dt) / 2; }
      if (Math.abs(P.cible - P.pos) < 0.0006 && Math.abs(P.v) < 0.004) { P.pos = P.cible; P.v = 0; peindre(); return; } peindre(); P.raf = requestAnimationFrame(pas); };
    P.raf = requestAnimationFrame(pas);
  }, [P, peindre]);
  const aller = useCallback((k) => {
    const c = ((k % n) + n) % n; P.cible = c; setI(c);
    if (Math.abs(c - P.pos) < 2.01) { ressort(); return; }
    const e = scene.current; e.classList.add("sa"); cancelAnimationFrame(P.raf); // de loin : on fond, puis on arrive
    setTimeout(() => { P.pos = c - Math.sign(c - P.pos) * 0.22; P.v = 0; peindre(); requestAnimationFrame(() => { scene.current?.classList.remove("sa"); ressort(); }); }, calme() ? 0 : 190);
  }, [P, n, peindre, ressort]);
  useLayoutEffect(peindre, [peindre, mi, objets, list, fondO]);
  useEffect(() => { P.pos = 0; P.cible = 0; P.v = 0; cancelAnimationFrame(P.raf); setI(0); setMi(0); peindre(); }, [list]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => cancelAnimationFrame(P.raf), [P]);
  // la place du texte : celle du plus long, pour que les boutons ne soient jamais coupés ni ne bougent
  useLayoutEffect(() => { const f = () => setHc(tel && mes.current ? Math.max(...[...mes.current.children].map((c) => c.offsetHeight)) : 0); f(); document.fonts?.ready.then(f); }, [tel, W, list]);
  useEffect(() => { const f = fil.current, b = f?.children[i]; if (b) f.scrollTo({ left: b.offsetLeft - f.clientWidth / 2 + b.offsetWidth / 2, behavior: calme() ? "auto" : "smooth" }); }, [i]);
  const bas = (e) => { if (e.button || e.target.closest(".xp-act")) return; P.doigt = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, t: e.timeStamp, v: 0, on: false }; };
  const bouge = (e) => {
    const d = P.doigt; if (!d || e.pointerId !== d.id) return; const dx = e.clientX - d.x;
    if (!d.on) { if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(e.clientY - d.y)) return; d.on = true; d.x = e.clientX; d.p = P.pos; cancelAnimationFrame(P.raf); try { e.currentTarget.setPointerCapture(d.id); } catch (_) { /* rien */ } return; }
    const k = W * (tel ? 0.86 : 0.5); let p = Math.max(d.p - 1.15, Math.min(d.p + 1.15, d.p - (e.clientX - d.x) / k)); if (p < 0) p *= 0.28; if (p > n - 1) p = n - 1 + (p - n + 1) * 0.28;
    d.v = 0.6 * d.v + (0.4 * -(e.clientX - d.lx) * 1000) / k / Math.max(1, e.timeStamp - d.t); d.t = e.timeStamp; d.lx = e.clientX; P.pos = p; peindre();
  };
  const leve = (e) => { const d = P.doigt; if (!d || e.pointerId !== d.id) return; P.doigt = null; if (!d.on) return; P.fin = e.timeStamp; P.v = Math.max(-7, Math.min(7, d.v)); P.cible = Math.max(0, Math.min(n - 1, Math.round(P.pos + Math.max(-0.55, Math.min(0.55, d.v * 0.2))))); setI(P.cible); ressort(); };
  const touche = (x, k) => (e) => { if (e.timeStamp - P.fin < 350) return; if (k !== i) aller(k); else onOuvrir(x, e.currentTarget); };
  const Texte = ({ x, muet }) => <><span className="xp-mt">{sur || `${num(x)} · ${x.roomLabel}`}</span><h3>{x.title}</h3>{x.sub && <p>{x.sub}</p>}<div className="xp-act">{muet ? <span className="xp-bt">x</span> : <><button type="button" className="xp-bt" onClick={() => onLancer(x)}>{x.up ? "Découvrir" : "Lancer"}</button><button type="button" className="xp-bt sec" onClick={(e) => onOuvrir(x, e.currentTarget)}>En savoir plus</button></>}</div></>;
  const vus = list.map((x, k) => [x, k]).filter(([, k]) => Math.abs(k - mi) <= 2);
  return (
    <div className={"xp-g" + (objets ? " obj" : "") + (fondO ? " fo" : "")} ref={scene} style={{ "--h": HS + "px", "--hk": (tel && !objets ? H : HS) + "px", "--cw": cw + "px", "--hc": hc + "px", "--bo": (tel ? 20 : bord) + "px", "--tw": Math.floor(tel ? W : W * 0.42 - bord - 20) + "px" }}>
      {fondO && <div className="xp-fg" aria-hidden="true">{vus.map(([x, k]) => <span key={"f" + (x.cle || x.id)} data-i={k} data-k="fg"><FondOeuvre x={x} cover={covers[x.id]} /></span>)}</div>}
      <div className="xp-s" onPointerDown={bas} onPointerMove={bouge} onPointerUp={leve} onPointerCancel={leve} data-testid="xp-ecran">
        {vus.map(([x, k]) => (objets
          ? <button type="button" key={"o" + (x.cle || x.id)} data-i={k} data-k="ob" className="xp-go" onClick={touche(x, k)} aria-label={x.title} {...pressMenu(menuFor(x))}><Objet x={x} cover={covers[x.id]} w={H} h={H * (tel ? 0.94 : 0.82)} /></button>
          : <button type="button" key={"i" + (x.cle || x.id)} data-i={k} data-k="im" className="xp-gi" onClick={touche(x, k)} aria-label={x.title} {...pressMenu(menuFor(x))}><span>{tel && covers[x.id] ? <Image x={x} src={covers[x.id]} /> : <Large x={x} src={large(x)} plein />}</span></button>))}
        {vus.map(([x, k]) => <div key={"t" + (x.cle || x.id)} data-i={k} data-k="tx" className="xp-gt" style={{ "--lm": mot(x) }}>{Texte({ x })}</div>)}
      </div>
      {n > 1 && <div className="xp-ou"><button type="button" onClick={() => aller(i - 1)} aria-label="Œuvre précédente"><Fleche d={-1} /></button><span>{i + 1} / {n}</span><button type="button" onClick={() => aller(i + 1)} aria-label="Œuvre suivante" data-testid="xp-suivante"><Fleche d={1} /></button></div>}
      {n > 1 && !tel && <div className="xp-f" ref={fil} style={tel ? undefined : { marginRight: -bord, paddingRight: bord }}>{list.map((x, k) => <button type="button" key={x.cle || x.id} className={k === i ? "on" : ""} onClick={() => aller(k)} aria-label={x.title} aria-current={k === i}><span><Image x={x} src={covers[x.id] || large(x)} /></span><b>{x.title}</b></button>)}</div>}
      {tel && <div className="xp-mes" ref={mes} aria-hidden="true">{list.map((x) => <div key={x.cle || x.id} className="xp-gt" style={{ "--lm": mot(x) }}>{Texte({ x, muet: true })}</div>)}</div>}
    </div>
  );
}

// La grille : toutes les œuvres d'un genre, serrées et régulières, comme une bibliothèque de jeux
function Grille({ list, W, C, ...p }) {
  const tel = W <= 760, g = (tel ? 12 : Math.max(16, Math.min(34, W * 0.015))) * ecartDe(p.hab), nb = Math.max(1, Math.round((Math.round(W / (tel ? 128 : 218)) + (C > 6 ? 1 : C < 6 ? -1 : 0)) / tailleDe(p.hab))), col = Math.floor((W - (nb - 1) * g) / nb);
  return <div className="xp-gr" style={{ gap: `${tel ? 20 : g * 1.4}px ${g}px` }}>{W > 0 && list.map((x, i) => <Carte key={x.cle || x.id} i={i} x={x} w={col} h={Math.round(col * 1.5)} objets={p.objets} cover={p.covers[x.id]} onOuvrir={p.onOuvrir} menuFor={p.menuFor} sous={p.sous} />)}</div>;
}
// La constellation : le genre choisi vient au centre, celui qui y était prend sa place
function Constellation({ genres, v, set, W }) {
  const [place, setPlace] = useState(() => genres.map((x) => x.key)); const n = genres.length, m = n - 1, tel = W <= 760;
  const P = useMemo(() => { const L = place.filter((k) => genres.some((x) => x.key === k)); genres.forEach((x) => { if (!L.includes(x.key)) L.push(x.key); }); const i = L.indexOf(v); if (i > 0) { [L[0], L[i]] = [L[i], L[0]]; } return L; }, [place, genres, v]);
  const rx = Math.min(W / 2 - 50, 560), ry = tel ? 164 : 184, a0 = -90 + (m % 2 ? 0 : 180 / Math.max(1, m));
  const S = [[0, 0], ...Array.from({ length: m }, (_, i) => { const a = ((a0 + (i * 360) / m) * Math.PI) / 180; return [Math.cos(a) * rx, Math.sin(a) * ry]; })], Y = S.map((q) => q[1]), cy = Math.round(44 - Math.min(-20, ...Y)), H = cy + Math.round(Math.max(40, ...Y)) + 84; // la place qu'il faut : ni contact entre deux étoiles, ni vide autour
  return (
    <div className="xp-cs" style={{ height: H }} role="tablist" aria-label="Genres">
      <svg viewBox={`${-W / 2} ${-cy} ${W} ${H}`} width={W} height={H} aria-hidden="true">{S.slice(1).map(([x, y], i) => <line key={i} x2={x} y2={y} />)}</svg>
      {genres.map((x) => { const i = P.indexOf(x.key), [px, py] = S[i] || [0, 0]; return (
        <button type="button" role="tab" key={x.key} aria-selected={!i} className={i ? "" : "on"} style={{ transform: `translate3d(${px}px,${py}px,0)`, top: cy }} onClick={() => { if (i) { setPlace(P); set(x.key); } }} data-testid={`xp-genre-${x.key || "tout"}`}>
          <i lang="ja" aria-hidden="true">{x.kanji || x.label[0]}</i><b>{x.label}</b>{!i && <small>{x.n} œuvre{x.n > 1 ? "s" : ""}</small>}</button>); })}
    </div>
  );
}

// La constellation de n'importe quelles œuvres : celle qu'on touche vient au centre, la toucher encore l'ouvre
function Etoiles({ hab, list, W, objets, covers, onOuvrir, menuFor }) {
  const tel = W <= 760, L = useMemo(() => list.slice(0, tel ? 7 : 9), [list, tel]), [P, setP] = useState(() => L.map((x) => x.cle || x.id)); useEffect(() => setP(L.map((x) => x.cle || x.id)), [L]);
  const n = P.length, m = n - 1, K = Math.min(tel ? 1.1 : 1.35, tailleDe(hab)), cw = Math.round(K * (tel ? 74 : 104)), rx = Math.min(W / 2 - cw / 2, 560), ry = K * (tel ? 198 : 244) * Math.max(1, Math.min(1.5, ecartDe(hab))), a0 = -90 + (m % 2 ? 0 : 180 / Math.max(1, m)), par = Object.fromEntries(L.map((x) => [x.cle || x.id, x]));
  const S = [[0, 0], ...Array.from({ length: m }, (_, i) => { const a = ((a0 + (i * 360) / m) * Math.PI) / 180; return [Math.cos(a) * rx, Math.sin(a) * ry]; })], Y = S.map((q) => q[1]), cy = Math.round(cw * 0.75 + 16 - Math.min(-cw * 0.5, ...Y)), H = cy + Math.round(Math.max(cw * 0.5, ...Y) + cw * 0.75) + 66, c = par[P[0]];
  return <div className="xp-cs oe" style={{ height: H, "--cw": cw + "px" }}><svg viewBox={`${-W / 2} ${-cy} ${W} ${H}`} width={W} height={H} aria-hidden="true">{S.slice(1).map(([x, y], i) => <line key={i} x2={x} y2={y} />)}</svg>
    {L.map((x) => { const i = P.indexOf(x.cle || x.id), [px, py] = S[i] || [0, 0]; return <button type="button" key={x.cle || x.id} className={i ? "" : "on"} style={{ transform: `translate3d(${px}px,${py}px,0)`, top: cy }} aria-label={i ? `Mettre ${x.title} au centre` : `Ouvrir ${x.title}`} onClick={(e) => { if (!i) onOuvrir(x, e.currentTarget); else setP((q) => { const r = [...q]; [r[0], r[i]] = [r[i], r[0]]; return r; }); }} {...pressMenu(menuFor(x))} data-testid={`xp-${x.id}`}><span className="co-o">{objets ? <Objet x={x} cover={covers[x.id]} w={cw} h={cw * 1.5} /> : <span className="pr-af" style={{ width: cw, height: cw * 1.5 }}>{covers[x.id] ? <img src={covers[x.id]} alt="" draggable={false} /> : <i lang="ja">{x.emblem}</i>}</span>}</span></button>; })}
    {c && <span className="co-t">{c.title}{c.u && c.u.unit !== "oeuvre" && <small>{c.sub}</small>}</span>}</div>;
}

// une rangée de Composer : ses œuvres, cartes ou objets, sa disposition. Le style est celui du thème pour ce type.
const penche_ = (e) => { const c = e.target.closest?.(".xp-c"); if (!c) return; const v = c.querySelector(".xp-v"), q = v.getBoundingClientRect(); v.style.setProperty("--mx", ((e.clientX - q.left) / q.width - 0.5).toFixed(3)); v.style.setProperty("--my", ((e.clientY - q.top) / q.height - 0.5).toFixed(3)); };
const Bloc = memo(function Bloc({ h, outils, etat, r, rang, titre, list, astres, rayons, look0, W, bord, covers, onOuvrir, onLancer, menuFor }) {
  const [genre, setGenre] = useState(""); const v = vraieDispo(r, list.length), o = !!r.o, look = useMemo(() => lookDe(avecStyle(look0, r.st), o, poseDe(v)), [look0, r.st, o, v]), C = { petites: 7, grandes: 5 }[look.carte.taille] || 6; const p = { W, C, objets: o, covers, onOuvrir, menuFor, sous: h.sous, hab: h };
  return (
    <div className="xp" style={h.hv != null ? { paddingBlock: `${h.hv}px` } : undefined} data-so={h.sous ?? "theme"} data-vue={v === "paysage" ? "paysage" : v === "grand" ? "ecran" : "rails"} {...attrsCarte(look)} onPointerMove={look.touche === "suit" ? penche_ : undefined}>
      {PRES.includes(v) ? <Presentoir hab={h} v={v} sous={h.sous} titre={titre} outils={outils} etat={etat} list={list} W={W} bord={bord} look={look} objets={o} covers={covers} onOuvrir={onOuvrir} menuFor={menuFor} /> : v === "grand" ? <section className="xp-r"><header>{titre && <h3>{titre}</h3>}{outils}</header>{W > 0 && <GrandEcran hab={h} sur="" list={list} W={W} bord={bord} objets={o} covers={covers} onOuvrir={onOuvrir} onLancer={onLancer} menuFor={menuFor} />}</section>
        : v === "constellation" && (rayons.length < 2 || Object.keys(r.s).some((k) => r.s[k])) ? <section className="xp-r"><header>{titre && <h3>{titre}</h3>}{outils}</header>{W > 0 && <Etoiles hab={h} list={list} W={W} objets={o} covers={covers} onOuvrir={onOuvrir} menuFor={menuFor} />}</section>
          : v === "constellation" ? <><header className="xp-hd">{titre && <h3>{titre}</h3>}{outils}</header>{rayons.length > 1 && W > 0 && <Constellation genres={astres} v={genre} set={setGenre} W={W} />}<Grille key={"c" + genre} list={rayons.find((x) => x.key === genre)?.list || list} {...p} /></>
          : v === "tranche" && o ? <EnTranches h={h} outils={outils} etat={etat} look={look} rang={rang} titre={titre} list={list} W={W} bord={bord} covers={covers} onOuvrir={onOuvrir} menuFor={menuFor} />
          : <Rangee h={h} outils={outils} etat={etat} titre={titre} list={list} C={C} vue={v === "paysage" ? "paysage" : "rails"} look={look} rang={rang} objets={o} W={W} bord={bord} covers={covers} onOuvrir={onOuvrir} menuFor={menuFor} />}
    </div>
  );
});

// ce que toutes les rangées partagent : les œuvres, leurs images, les gestes (donné par NexusHome)
export const Nexus = createContext(null);
// Une rangée de la page, à sa place dans la liste. Vide, elle n'existe pas (sauf quand on compose).
export const RangeeDePage = memo(function RangeeDePage({ r, rang, premiere }) {
  const [ref, W, bord] = useLargeur(), lookT = useBlocs(), acc = useAccueil(), look0 = useMemo(() => (r.st ? lookT : avecStyle(lookT, acc.style)), [lookT, acc.style, r.st]), { on, sel } = useCompo(), C = useContext(Nexus);
  const list = useMemo(() => oeuvresDe(r, C.rayons, C.toutes, C.perso), [r, C.rayons, C.toutes, C.perso]), titre = nomDe(r, C.rayons, list.length), h = useMemo(() => habDe(acc, "r:" + r.id), [acc, r.id]);
  const astres = useMemo(() => [{ key: "", label: "Tout", kanji: "全", n: C.toutes.length }, ...C.rayons.map((x) => ({ key: x.key, label: x.label, kanji: x.kanji, n: x.list.length }))], [C.rayons, C.toutes]);
  const etat = useMemo(() => (r.s.r ? (x) => C.etat(x, r.s.r) : r.s.u ? (x) => (x.u?.unit === "oeuvre" ? { dit: "" } : { dit: x.sub, mot: "Ouvrir", va: () => C.onSortie(x) }) : null), [r.s.r, r.s.u, C]);
  const outils = useMemo(() => !on && (premiere || C.admin) && <span className="xp-ou2">{premiere && <button type="button" onClick={C.chercher} aria-label="Chercher une œuvre" title="Chercher" data-testid="home-search-open"><IoSearch size={20} /></button>}{C.admin && <button type="button" onClick={() => crayon(r)} aria-label={`Modifier ${titre}`} title="Modifier cette rangée" data-testid={"rangee-crayon-" + r.id}><IoPencil size={17} /></button>}</span>, [on, premiere, C, r, titre]);
  if (!list.length && !on) return null;
  return <div className={"xps" + (r.s.r ? " perso" : "")} ref={ref} data-testid={r.s.r ? "rangee-" + r.s.r : "explorer"}><div className={"xp-bl" + (sel === r.id ? " cu" : "")}>
    {list.length ? <Bloc r={r} h={h} rang={rang} titre={h.nom === "non" || on ? "" : titre} outils={outils} etat={etat} list={list} astres={astres} rayons={C.rayons} look0={look0} W={W} bord={bord} covers={C.covers} onOuvrir={C.onOuvrir} onLancer={C.onLancer} menuFor={C.menuFor} /> : <Vide r={r} />}</div></div>;
});

// Une rangée en petit, avec le vrai rendu : ce que montrent les choix de Composer et de l'éditeur de thème
const sansVa = (etat) => (etat ? (x) => ({ ...etat(x), va: null }) : undefined);
export function Mini({ list, covers, look, objets, etat, v = "face" }) {
  const ref = useRef(null), tr = v === "tranche", ev = v === "eventail", pa = v === "paysage", l2 = useMemo(() => lookDe(look, objets, poseDe(v)), [look, objets, v]), h = pa ? 150 : 190, L = list.slice(0, tr ? 5 : pa ? 2 : 3), c = ev ? 1 : 0;
  useEffect(() => { [...(ref.current?.children || [])].forEach((e, i) => e.classList.toggle("ch", i === c)); }, [c, L.length, v, objets]);
  if (PRES.includes(v)) return <span className="mi-x" inert><span className="acx"><span className="xp" {...attrsCarte(l2)} style={{ display: "block" }}><Presentoir v={v} list={list.slice(0, 4)} W={520} bord={0} look={l2} objets={objets} covers={covers} etat={sansVa(etat)} onOuvrir={rien} menuFor={sansMenu} /></span></span></span>;
  if (v === "grand") { const x = list.find((y) => y.it.has_bg) || L[0]; return x ? <span className="mi-g" inert><Image x={x} src={x.it.has_bg ? bgUrl(x.it.id, x.it.updated_at) : large(x) || covers[x.id]} />{objets ? <Objet x={x} cover={covers[x.id]} w={92} h={122} /> : null}{(objets || aLarge(x)) && <b>{x.title}</b>}</span> : null; }
  if (v === "constellation") return <span className="mi-c" inert aria-hidden="true"><i /><i /><i /><i /><i /></span>;
  if (tr && objets) return <span className="mi-al" inert><span>{L.slice(0, 5).map((x, i) => <Volume key={x.id + i} b={x} sel={i === 1 || (L.length === 1 && !i)} cover={covers[x.id]} upcoming={!!x.up} st={null} />)}</span></span>;
  const s = tr ? 34 : 0, w = (i) => { const la = aLarge(L[i]); return tr ? 128 : pa ? (objets || la ? 280 : 100) : ev ? 122 : !i && !objets && la ? 236 : 127; };
  return <span className="mi-r" inert><span className="xp" data-vue={pa ? "paysage" : "rails"} {...attrsCarte(l2)}><span className={"xp-l" + (tr ? " tr" : ev ? " mi" : "")} ref={ref} style={{ gap: tr ? 4 : 12, "--h": h + "px", "--pe": "700px", "--pad": "14px", ...(tr ? { "--fw": "140px", "--s": s + "px" } : null) }}>
    {L.map((x, i) => <Carte key={x.id + i} i={i} x={x} w={w(i)} h={h} long={w(i) > 200} tranche={tr} objets={objets} cover={covers[x.id]} onOuvrir={rien} menuFor={sansMenu} />)}</span></span></span>;
}
// Un effet, montré sur une vraie œuvre : ce que chaque choix change, et lui seul (1er janv. 2027, Brichel : « trop brouillon et pas visuel »)
export function Effet({ list, covers, look, objets, k, v }) {
  const joue = k === "arrivee" || k === "touche", deux = k === "marque" || k === "vedette", c = { ...look.carte, ...(joue || k === "fond" || k === "taille" ? null : { [k]: v }), fond: "rien" }; const l2 = { ...look, carte: { ...c, pose: "droites" } }, L = list.slice(0, deux ? 2 : 1);
  return <span className={"mi-e" + (joue ? ` j-${k}-${v || "leve"}` : "") + (k === "taille" ? " t-" + v : "") + (k === "miroir" ? " m-oui" : "")} inert>{k === "fond" && v === "oeuvre" && <span className="mi-ef" style={{ backgroundImage: `url("${covers[L[0]?.id] || ""}")` }} />}<span className="xp" data-so="" {...attrsCarte(l2)}><span className="xp-ray"><span className="xp-l" style={{ gap: 22 }}>
    {L.map((x, i) => <span key={x.cle || x.id} className={"mi-ec" + (i ? "" : " un")}><Carte x={x} i={i} w={124} h={186} objets={objets} cover={covers[x.id]} sous="" bas={<i />} choisie={!i} onOuvrir={rien} menuFor={sansMenu} /></span>)}</span></span></span></span>;
}
const rien = () => {}, sansMenu = () => () => ({ entries: [] });
