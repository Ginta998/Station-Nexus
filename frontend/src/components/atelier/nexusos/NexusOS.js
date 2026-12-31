import Escouade from "@/components/compagnie/Escouade";
import { Attente } from "@/components/Reponse";
import { habilleNouveau, fondGenerique, porteFond } from "@/components/atelier/nexusos/profilPose";
import { useQueryClient } from "@tanstack/react-query";
import { useCreations } from "./oeuvres";
import { useOuvrirOeuvre } from "@/components/atelier/Creations";
import { retourYouTube } from "@/components/atelier/nexusos/YouTube";
import { atelierApi } from "@/lib/atelier";
import { createPortal } from "react-dom";
import { useLayoutEffect, Component, lazy, Suspense, useCallback, useEffect, useImperativeHandle, useMemo, useReducer, useRef, useState } from "react";
import { IoGridOutline, IoChatbubbleOutline, IoSearch, IoAdd, IoExitOutline, IoExpandOutline, IoContractOutline, IoNotificationsOutline, IoCreateOutline } from "react-icons/io5";
import { RAYONS, PAGES, pageOn, pageOf, RefIcon } from "@/components/atelier/groups";
import { showMenu } from "@/components/atelier/ContextMenu";
import { labPrompt, labConfirm } from "@/components/atelier/LabDialog";
import { SoundBtn, ThemeBtn } from "@/components/StationMenu";
import { TextSizeButton } from "@/components/TextSizeButton";
import { faceUrl } from "@/data/equipe";
import { WIDGETS, SZ, SZN, artDe, MOTS_W, WidgetPerso, FondHorloge } from "@/components/atelier/nexusos/widgets";
import { Cartouche, Eventail, Rayon, useCartouches } from "@/components/atelier/nexusos/Cartouche";
import { NexusSplash } from "@/components/atelier/nexusos/Splash";
import { ouvrirFicheShop } from "@/lib/shopFiche";
import { filleDe } from "@/components/atelier/pagesNoms";
import Habiller from "@/components/atelier/nexusos/Habiller";
const ShopFen = lazy(() => import("@/pages/NexusShop"));
const GalerieFen = lazy(() => import("@/components/atelier/nexusos/galerie"));
const ChoisirGalerie = lazy(() => import("@/components/atelier/nexusos/galerie").then((m) => ({ default: m.ChoisirGalerie })));
const NavFen = lazy(() => import("@/components/atelier/nexusos/Navigateur"));
import { ITEM_MIME } from "@/components/atelier/ContextMenu";
import { playMoment } from "@/lib/sound";
import { useApp } from "@/context/AppContext";
import { useQuest } from "@/components/equipe/memoire";
import { TYPES_QUETE } from "@/lib/questTypes";
import { decorOf } from "@/lib/decors";
import { toScreen } from "@/lib/embed";
import { urlIci } from "@/lib/station";
import { Tiroir, useNotifs, useBanniere, useReiPropose, appliquerAcces, lireAVoixHaute, useGestesTel, lireSession, garderSession, garderDefil, lireDefil, miseAuto, notifier, installerAppli, modeCalme, estCalme } from "@/components/atelier/nexusos/systeme";
import "@/components/atelier/nexusos/nexusos.css";
import FondVideo from "@/components/atelier/nexusos/FondVideo";
import { NxIcon } from "@/lib/icons";
import { accorder, activer, brut, premierePage } from "@/components/atelier/nexusos/deuxBureaux";
import { NIVEAUX, niveauDe } from "@/components/atelier/nexusos/systeme";
import Gestes, { prelirePortes, GESTES, GS_COURT, GS_IC } from "@/components/atelier/nexusos/Gestes";
import { cp, ouvrirDiscussion, useAvant, useCp } from "@/components/compagnie/etat";
import { Tete } from "@/components/compagnie/Discussion";
import "./voyage.css";
import MotsBureau, { poserMotsEnAttente } from "@/components/compagnie/MotsBureau";
const Veille = lazy(() => import("@/components/atelier/navs/Veille"));

// ============ Nexus OS : l'Atelier, pensé comme un système ============
// Un bureau (des pages de widgets posées sur une plaque de verre), un dock, « Toutes les applis » (les cartouches du Nexus Shop)
// et des fenêtres. Chaque fenêtre porte une vraie page de l'Atelier (le même code, toutes ses fonctions) ; sur téléphone,
// une appli prend tout l'écran. Le thème est celui de la Station (couleurs, polices, décor).

const LS = "nx-os-1";
const uid = () => Math.random().toString(36).slice(2, 9);
// la largeur est gardée en mémoire : la relire à chaque dessin obligeait le navigateur à recalculer toute la page (31 déc.)
let LARG = typeof window !== "undefined" ? window.innerWidth : 0; if (typeof window !== "undefined") window.addEventListener("resize", () => { LARG = window.innerWidth; }, true);
const pc = () => LARG >= 900;
// les pages de base de l'Atelier qui ne sont pas des applis (Rei a sa bulle, le Nexus Shop s'ouvre en grand)
// les applis ouvertes dernièrement, sur cet appareil
const lireRecents = () => { try { const L = JSON.parse(localStorage.getItem("nx-os-recents") || "[]"); return Array.isArray(L) ? L : []; } catch (_) { return []; } };
const noterRecent = (k) => { try { localStorage.setItem("nx-os-recents", JSON.stringify([k, ...lireRecents().filter((x) => x !== k)].slice(0, 12))); } catch (_) { /* rien */ } };
const HORS_APPS = new Set(["@bunny", "ensemble"]);
export const APP_EXTRA = { station: { label: "Ma Station", sub: "TA STATION PUBLIQUE" } };
export const appLabel = (k) => APP_EXTRA[k]?.label || PAGES[k]?.label || k;
const GRANDS = new Set(["@shop", "@galerie", "@web", "manuscrit", "radio", "universes", "alexandrie", "arcade", "maquettes", "cinema", "creations", "carnet", "tasks", "salon", "storyboard", "galerie"]);
// 25 déc. : ces applis ne sont plus qu'une porte vers Publier ou C.S.C : une seule entrée suffit
const FONDUS = new Set(["creations", "sorties", "commandes", "simulateur"]);
const DOCK_DEF = ["creations", "manuscrit", "carnet", "alexandrie", "universes", "arcade", "cinema", "@galerie", "@web", "@shop", "station", "settings"];
const DOCK_TEL_DEF = ["creations", "manuscrit", "@shop", "settings"];
// 20 déc. (gestes fluides) : les gestes qui doivent empêcher le défilement (déplacer un widget, une cartouche, tirer le tiroir)
// commencent tous sur le bureau, le tiroir ou le dock. On n'écoute « touchmove » en mode bloquant que là : posé sur toute la fenêtre,
// il obligeait chaque défilement (dans les applis aussi) à attendre le JavaScript avant de bouger.
const zonesTactiles = (r) => (r ? [...r.querySelectorAll(":scope > .nxo-zone, :scope > .nxo-tout, :scope > .nxo-dockz")] : []);
// l'heure et la date de la barre du haut : un petit composant qui se rafraîchit seul, à la minute (jamais tout le bureau)
function Montre({ f }) {
  const [d, setD] = useState(() => new Date());
  useEffect(() => { let t = 0; const suite = () => { setD(new Date()); t = setTimeout(suite, 60000 - (Date.now() % 60000) + 30); }; t = setTimeout(suite, 60000 - (Date.now() % 60000) + 30); return () => clearTimeout(t); }, []);
  if (f === "dateCourte") return d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
  if (f === "dateLongue") return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
// le bureau Simple (18 déc., test « Lou ») : l'heure, et trois applis. Rien d'autre.
// le téléphone (ou un écran en hauteur) : il prend l'image « téléphone » si tu en as mis une
const useEtroit = () => { const q = () => typeof window !== "undefined" && (window.innerWidth < 700 || window.innerHeight > window.innerWidth * 1.25); const [e, setE] = useState(q); useEffect(() => { const f = () => setE(q()); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []); return e; };
// la collection de fonds : à chaque visite, selon l'heure, ou en boucle
const useIndexFond = (n, tour) => { const [i, setI] = useState(() => (n > 1 && (tour || "visite") === "visite" ? Math.floor(Math.random() * n) : 0));
  useEffect(() => { if (n < 2) return undefined; if (tour === "heure") { const f = () => setI(Math.floor(new Date().getHours() / (24 / n))); f(); const t = setInterval(f, 60000); return () => clearInterval(t); }
    const ms = { "10min": 600000, "1h": 3600000 }[tour]; if (!ms) return undefined; const t = setInterval(() => setI((x) => x + 1), ms); return () => clearInterval(t); }, [n, tour]);
  return i; };
// les tailles d'un widget posé : celles de sa variante
const zDe = (wg) => { const T = WIDGETS[wg.t]; return T?.vars?.find((x) => x.v === (wg.v || ""))?.z || T?.z || ["s"]; };
const PAGES_DEF = () => [[{ id: uid(), t: "horloge", s: "m" }, { id: uid(), t: "meteo", s: "s" }, { id: uid(), t: "une", s: "m" }, { id: uid(), t: "reprendre", s: "m" }, { id: uid(), t: "radio", s: "s" }, { id: uid(), t: "mot", s: "m" }],
  [{ id: uid(), t: "note", s: "m" }, { id: uid(), t: "semaine", s: "m" }, { id: uid(), t: "avenir", s: "m" }, { id: uid(), t: "raccourcis", s: "m", noms: true }],
  [{ id: uid(), t: "photo", v: "mur", s: "l" }, { id: uid(), t: "horloge", v: "calendrier", s: "s" }, { id: uid(), t: "radio", v: "disque", s: "s" }]]; // 18 déc. : une troisième page, ton mur d'inspiration
// ce qui part au serveur : les adresses des images, jamais les images elles-mêmes (elles restent sur l'appareil le temps d'être envoyées)
const sansImagesEntieres = (S) => { const o = JSON.parse(JSON.stringify(S, (k, v) => (typeof v === "string" && v.startsWith("data:") ? "" : v)));
  [...(o.pages || []), ...(o.pagesPc || [])].forEach((p) => (p || []).forEach((w) => { if (w && Array.isArray(w.imgs)) w.imgs = w.imgs.filter((x) => x && (typeof x === "string" || x.src)); }));
  if (o.cart) o.cart = Object.fromEntries(Object.entries(o.cart).filter(([, v]) => v)); if (Array.isArray(o.imgs)) o.imgs = o.imgs.filter((x) => x && x.src); return o; };
const FUSION = ["galerie", "profils", "murs", "boucles", "mots"];
// 25 déc. (Brichel : « avant il y avait une page Bureaux qui ne sert plus à rien ») : ces pages n'existent plus ; leurs cartouches quittent le bureau
const RETIREES = new Set(["home", "vision", "templates", "kit", "bureau"]);
// déjà dans la barre du bas, dans Discussion, ou sur le bureau : un nouvel artiste ne les voit pas deux fois
const LEGER_CACHE = new Set(["@voyage", "@comptes"]);
// un nouvel artiste (25 déc. 2026, Brichel : « juste le minimum ») : les gens d'abord, puis de quoi créer. Le reste se pose quand on veut.
const PAGES_LEGER = () => [[{ id: uid(), t: "gens", s: "m" }, { id: uid(), t: "publication", s: "m" }, { id: uid(), t: "horloge", s: "s" }, { id: uid(), t: "note", s: "s" }]];
const DEF = () => ({ v: 1, img: "", acc: "", plq: true, dock: "n", loupe: true, notes: "", mot: 0, cart: {}, tdos: [], dockP: null, dockT: null, pages: PAGES_DEF(), maj: 0 });
const lire = (cfg, leger) => {
  let l = null; try { l = JSON.parse(localStorage.getItem(LS) || "null"); } catch (_) { /* rien */ }
  // 20 déc. (Brichel : « quand je reprendrai mon téléphone, je ne veux pas revoir les images que j'y avais mises ») : un appareil qui ne
  // s'est encore jamais accordé avec le compte n'y ajoute rien ; le bureau du compte l'emporte. Ensuite seulement, les appareils s'additionnent.
  let accorde = false; try { accorde = localStorage.getItem("nx-os-sync") === "1"; if (cfg) localStorage.setItem("nx-os-sync", "1"); } catch (_) { /* rien */ }
  const s0 = cfg && (!accorde || !l || (cfg.maj || 0) > (l.maj || 0)) ? { ...cfg, img: cfg.img || (String(l?.img || "").startsWith("data:") ? l.img : "") } : l;
  // 20 déc. (Brichel : « la galerie et les profils du téléphone, rien sur la tablette ») : la galerie, les profils et les murs
  // se fusionnent entre l'appareil et le compte (on ne garde pas seulement le dernier qui a parlé) ; ce qui a été supprimé ne revient pas
  const autre = s0 === l ? cfg : l; let s = s0;
  if (s0 && autre && accorde) { const gone = [...new Set([...(l?.gone || []), ...(cfg?.gone || [])])].slice(-3000); const G = new Set(gone);
    s = { ...s0, gone }; FUSION.forEach((k) => { const A = Array.isArray(s0[k]) ? s0[k] : [], B = Array.isArray(autre[k]) ? autre[k] : []; const ids = new Set(A.map((x) => x?.id));
      s[k] = [...A, ...B.filter((x) => x?.id && !ids.has(x.id))].filter((x) => !(x?.id && G.has(x.id))); }); }
  const S = Object.assign(DEF(), leger && !s ? { pages: PAGES_LEGER() } : {}, s || {});
  const vu = new Set(); S.pages = (S.pages || []).map((p) => (p || []).filter((w) => w && w.t && WIDGETS[w.t] && !(w.t === "cart" && RETIREES.has(w.k)) && !vu.has(w.id) && vu.add(w.id))).filter((p, i) => p.length || i === 0);
  if (!S.pages.length) S.pages = [[]];
  if (Array.isArray(S.pagesPc)) S.pagesPc = S.pagesPc.slice(0, 1).map((p) => (p || []).filter((w) => w && w.t && WIDGETS[w.t] && !(w.t === "cart" && RETIREES.has(w.k))));
  return S;
};


export default function NexusOS({ at, apiRef, renderPage, etats, appOuvre, pseudo, radio, radioMini, onLeave, onSearch, onRei, onFocus, onShop, focusMode, splash, nouvelUnivers, ouvrirItem }) {
  const [, bump] = useReducer((x) => x + 1, 0);
  const Sref = useRef(null); if (!Sref.current) { Sref.current = lire(at.config?.nexusos, at.config?.depart === "leger"); activer(Sref.current, pc()); }
  const S = Sref.current;
  const tSave = useRef(0);
  // 21 déc. : toute image restée entière dans le bureau (cartouches, widgets Photo et Hologramme, fond) part sur ton stockage ;
  // à chaque ouverture, tant qu'il en reste (un envoi raté hors ligne est retenté la fois suivante)
  useEffect(() => { const estD = (v) => typeof v === "string" && v.startsWith("data:");
    const refs = []; Object.entries(S.cart || {}).forEach(([k, v]) => { if (estD(v)) refs.push([S.cart, k, "cartouche-" + k]); });
    [...(S.pages || []), ...(S._l || [])].forEach((p) => (p || []).forEach((w) => { if (!w) return; if (estD(w.src)) refs.push([w, "src", "widget"]); if (Array.isArray(w.imgs)) w.imgs.forEach((x, i) => { if (estD(x)) refs.push([w.imgs, i, "photo"]); else if (x && estD(x.src)) refs.push([x, "src", "photo"]); }); }));
    ["img", "imgP"].forEach((k) => { if (estD(S[k])) refs.push([S, k, "fond"]); }); (S.imgs || []).forEach((x) => { if (x && estD(x.src)) refs.push([x, "src", "fond"]); });
    if (!refs.length) return;
    (async () => { const { envoyer } = await import("./galerie"); let n = 0; for (const [o, k, nom] of refs) { try { const v = o[k]; const b = await (await fetch(v)).blob(); const url = b.type.startsWith("image/") ? await envoyer(b, nom + ".jpg") : (await atelierApi.upload(new File([b], nom + "." + (b.type.split("/")[1] || "bin"), { type: b.type })).catch(() => null))?.url; if (url && !String(url).startsWith("data:") && o[k] === v) { o[k] = url; n++; } } catch (_) { /* on réessaiera */ } } if (n) save(); })(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // 20 déc. (Brichel : « 20 minutes à personnaliser, ça ne doit pas disparaître ») : quand on revient sur un appareil resté ouvert,
  // il relit d'abord le bureau du compte ; il ne renvoie jamais un vieux bureau par-dessus celui qu'on vient de faire ailleurs
  useEffect(() => { let enCours = false; const relire = async () => { if (document.hidden || enCours) return; enCours = true;
    try { const cfg = await atelierApi.config(); const n = cfg?.nexusos; if (n && (n.maj || 0) > (S.maj || 0)) { clearTimeout(tSave.current); const T = lire(n); Object.keys(S).forEach((k) => delete S[k]); Object.assign(S, T); activer(S, pc()); try { localStorage.setItem(LS, JSON.stringify(brut(S))); } catch (_) { /* rien */ } bump(); } } catch (_) { /* hors ligne : on garde l'appareil */ }
    enCours = false; };
    document.addEventListener("visibilitychange", relire); window.addEventListener("focus", relire); return () => { document.removeEventListener("visibilitychange", relire); window.removeEventListener("focus", relire); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const save = useCallback(() => {
    S.maj = Date.now(); accorder(S); const T = brut(S);
    // 18 déc. (test « Malik ») : les médias embarqués (hologrammes hors ligne) ne partent jamais dans la configuration du serveur
    const allege = (o, max) => ({ ...o, img: (o.img || "").length > max ? "" : o.img, imgP: (o.imgP || "").length > max ? "" : o.imgP, imgs: (o.imgs || []).filter((x) => (x.src || "").length <= max), pages: (o.pages || []).map((p) => p.map((w) => ((w2) => (Array.isArray(w2.imgs) ? { ...w2, imgs: w2.imgs.filter((x) => !(String(x).startsWith("data:") && String(x).length > max)) } : w2))(w.src && String(w.src).startsWith("data:") && w.src.length > max ? { ...w, src: "", hs: 1 } : w.fimg && String(w.fimg).startsWith("data:") && w.fimg.length > max ? { ...w, fimg: "" } : w))) });
    try { localStorage.setItem(LS, JSON.stringify(T)); } catch (_) { try { localStorage.setItem(LS, JSON.stringify({ ...allege(T, 0), ...(T.pagesPc ? { pagesPc: allege({ pages: T.pagesPc }, 0).pages } : {}) })); } catch (__) { /* rien */ } }
    clearTimeout(tSave.current); tSave.current = setTimeout(() => { at.saveConfig?.({ nexusos: sansImagesEntieres(brut(S)) }).catch?.(() => {}); }, 1500);
    bump();
  }, [at]); // eslint-disable-line react-hooks/exhaustive-deps
  // les applis : les pages de l'Atelier installées (artefacts du Nexus Shop compris), le Shop et ta Station
  const mods = at.config?.modules || [];
  const miseVoulue = miseAuto(S) || S.mise; const mise = ["bureau", "epure", "grille", "studio"].includes(miseVoulue) ? miseVoulue : "bureau"; // selon l'heure si Brichel l'a réglé // les mises en page de Nexus OS
  const apps = useMemo(() => [...Object.keys(PAGES).filter((k) => !HORS_APPS.has(k) && k !== "publish" && pageOn(k, mods) && k !== "devlog"), "station"], [mods.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
  const dockL = () => { const k = pc() ? "dockP" : "dockT"; if (!Array.isArray(S[k])) S[k] = (pc() ? DOCK_DEF : DOCK_TEL_DEF).filter((x) => apps.includes(x)); S[k] = S[k].filter((x) => apps.includes(x)); return S[k]; };
  const pret = useCartouches();
  const [w, setW] = useState(() => (typeof window !== "undefined" ? window.innerWidth : 1280));
  useEffect(() => { const f = () => setW(window.innerWidth); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  const estPc = w >= 900;
  useEffect(() => { if (activer(S, estPc)) { setPageI(0); bump(); } }, [estPc]); // eslint-disable-line react-hooks/exhaustive-deps -- une fenêtre élargie ou une tablette tournée : le bureau de cet écran-là

  /* ---------- les fenêtres ---------- */
  const [fens, setFens] = useState([]); // { k, view, etat, x, y, w, h, z, min }
  const fensR = useRef(fens); fensR.current = fens;
  const { realAdmin } = useApp() || {}; const sansLimite = !!realAdmin; const sansLimiteR = useRef(sansLimite); sansLimiteR.current = sansLimite; // la Station de Brichel : ni fenêtres ni pages limitées
  const [recents, setRecents] = useState([]); // téléphone : les applis ouvertes récemment, pour passer de l'une à l'autre
  const [voirOuv, setVoirOuv] = useState(false); // téléphone : la liste des applis ouvertes (22 déc. : un bouton avec leur nombre, à la place d'une bande d'icônes sans nom qu'on ne pouvait pas fermer)
  const zMax = useRef(20);
  const [plein, setPlein] = useState(null); // téléphone : l'appli en plein écran
  const root = useRef(null);
  // 19 déc. (ultra-large, texte agrandi : la fenêtre en grand dépassait de l'écran et cachait ses « … ») : on mesure en pixels CSS
  // (offsetWidth ne dépend pas du zoom de l'interface), pas en pixels d'écran
  const espace = () => { const el = root.current; const r = el ? { width: el.offsetWidth || el.getBoundingClientRect().width, height: el.offsetHeight || el.getBoundingClientRect().height } : { width: window.innerWidth, height: window.innerHeight }; const dh = parseFloat(getComputedStyle(root.current || document.body).getPropertyValue("--dockh")) || 96; return { x: 14, y: 42, w: r.width - 28, h: r.height - 42 - dh - 6 }; };
  const versR = useRef(null); const [veutO, setVeutO] = useState(null);
  const ouvrirApp = useCallback((k, view, depuis) => { if (k === "bureau") k = "@web"; if (k === "ensemble") { k = "cinema"; view = undefined; } // 31 déc. (Brichel) : le Ciné Club est dans le Cinéma, avec ses films // 25 déc. : les outils du Bureau sont dans le Navigateur
    if (k !== "@bunny") noterRecent(k); if (k !== "@bunny") { try { window.dispatchEvent(new Event("nx-bulle-ranger")); } catch (_) { /* rien */ } }
    if (k === "@focus") return onFocus?.();
    if (k === "@voyage") { setTout(false); setPlein(null); return setGeste("voyage"); }
    if (k === "@comptes") return versR.current?.("comptes");
    if (k === "@discussion" || k === "@livraisons") { setTout(false); return ouvrirDiscussion(view?.fil ? { fil: view.fil } : { plein: true, onglet: k === "@livraisons" ? "livraisons" : "gens" }); }
    if (k === "@bunny") return onRei?.();
    if (k === "station") return window.dispatchEvent(new CustomEvent("nx-os-sortie", { detail: "station" }));
    if (k === "home") { setTout(false); setFens((L) => L.map((x) => ({ ...x, min: true }))); return setPlein(null); }
    if (k === "templates") return versR.current?.("creer", "doc"); if (k === "kit") return versR.current?.("publier", "tous"); if (k === "vision") return window.dispatchEvent(new CustomEvent("nx-go-tour"));
    if (!PAGES[k]) return;
    // 24 déc. (Brichel : « pas plein de manières de faire ») : Créations et Publication ne font plus qu'une page, Publier
    if ((k === "creations" && (!view || view.name === "creations")) || (k === "publish" && !view?.detail)) return versR.current?.("publier"); if (k === "sorties") return versR.current?.("publier", "planning");
    if (k === "commandes") return versR.current?.("comptes", "commandes"); if (k === "simulateur") return versR.current?.("comptes", "simuler"); // 25 déc. : une seule porte pour les demandes, dans Mes comptes
    setTout(false);
    const v = view || { name: k };
    appOuvre?.(k);
    if (!pc()) {
      setRecents((R) => [k, ...R.filter((x) => x !== k)].slice(0, 6));
      setPlein((p) => { if (!p) { try { window.history.pushState({ ...window.history.state, nxc: undefined, nxApp: k }, ""); } catch (_) { /* rien */ } } return { k, view: v }; });
      return;
    }
    setFens((L) => {
      const f = L.find((x) => x.k === k);
      if (f) return L.map((x) => (x.k === k ? { ...x, view: view ? v : x.view, min: false, z: ++zMax.current } : x));
      // pas plus de 12 fenêtres : la plus ancienne se range (Nexus OS reste fluide, même pour qui ouvre tout)
      if (!sansLimiteR.current && L.length >= 12) { const vieille = [...L].sort((a, b) => a.z - b.z)[0]; L = L.filter((x) => x !== vieille); setTimeout(() => notifier({ titre: "Nexus OS reste léger", texte: `J'ai fermé « ${appLabel(vieille.k)} » : douze fenêtres ouvertes, c'est le maximum.`, qui: "Rei", cle: "fen-max" }), 0); }
      const E = espace(); const n = L.length; const grand = GRANDS.has(k);
      // 18 déc. : une fenêtre s'ouvre à taille humaine (60 % de l'écran, 78 % pour les grandes applis), au centre, décalée en éventail
      const ww = grand ? Math.min(E.w * 0.78, 1280) : Math.min(E.w * 0.6, 960), hh = grand ? Math.min(E.h * 0.9, 880) : Math.min(E.h * 0.78, 720);
      const o = (n % 5) - 2, fx = E.x + (E.w - ww) / 2 + o * 34, fy = E.y + (E.h - hh) / 2 + Math.abs(o) * 18; const c = window.__nxClic || { x: fx + ww / 2, y: E.y + E.h };
      return [...L, { k, view: v, etat: "normal", x: fx, y: fy, w: ww, h: hh, z: ++zMax.current, nait: true, min: false, ox: Math.round(c.x - fx), oy: Math.round(c.y - fy) }];
    });
    son("ouvre");
  }, [onShop, onFocus, onRei, onLeave, appOuvre]); // eslint-disable-line react-hooks/exhaustive-deps
  const fermer = (k) => { son("ferme"); setFens((L) => L.filter((x) => x.k !== k)); if (plein?.k === k) fermerPlein(); };
  // l'appli qui est devant (la fenêtre du dessus, ou le plein écran au téléphone) : l'Équipe en tient compte pour parler (data/equipe/ici.js)
  useEffect(() => { const f = plein || [...fens].filter((x) => !x.min).sort((x, y) => (y.z || 0) - (x.z || 0))[0]; try { document.documentElement.dataset.nxApp = f ? (typeof f.view === "string" && f.view ? f.view : f.k || "") : ""; } catch (_) { /* rien */ } }, [fens, plein]);
  const fermerRecent = (k) => { son("ferme"); const R = recents.filter((x) => x !== k); setRecents(R); if (!R.length) { setVoirOuv(false); fermerPlein(); } else if (plein?.k === k) setPlein({ k: R[0], view: { name: R[0] } }); };
  useEffect(() => { if (!plein) setVoirOuv(false); }, [plein]);
  const fermerPlein = () => { setPlein(null); try { if (window.history.state?.nxApp) window.history.back(); } catch (_) { /* rien */ } };
  useEffect(() => { const f = (e) => { if (!e.state?.nxApp) setPlein(null); }; window.addEventListener("popstate", f); return () => window.removeEventListener("popstate", f); }, []);
  const patchF = (k, p) => setFens((L) => L.map((x) => (x.k === k ? { ...x, ...p } : x)));
  const devant = (k) => setFens((L) => { const f = L.find((x) => x.k === k); if (!f || f.z === zMax.current) return L; return L.map((x) => (x.k === k ? { ...x, z: ++zMax.current } : x)); });
  // un jeu ou une maquette qu'on ouvre prend toute la place ; en le quittant, la fenêtre retrouve sa taille (si on n'y a pas touché)
  useEffect(() => { const g = (e) => { const { k, on } = e.detail || {}; setFens((L) => L.map((x) => (x.k !== k ? x : on && x.etat === "normal" ? { ...x, etat: "max", auto: true } : !on && x.auto ? { ...x, etat: x.etat === "max" ? "normal" : x.etat, auto: false } : x))); }; window.addEventListener("nx-fen-grand", g); return () => window.removeEventListener("nx-fen-grand", g); }, []);
  const devantF = () => [...fensR.current].filter((f) => !f.min).sort((a, b) => b.z - a.z)[0];
  const cote = (k, c) => setFens((L) => { const f = L.find((x) => x.k === k); if (!f) return L; const autre = L.filter((x) => x.k !== k && !x.min).sort((a, b) => b.z - a.z)[0];
    son("pose"); return L.map((x) => (x.k === k ? { ...x, etat: c, z: ++zMax.current } : autre && x.k === autre.k && ["normal", "max", c].includes(autre.etat) ? { ...x, etat: c === "gauche" ? "droite" : "gauche" } : x)); });
  const toutFermer = () => { fensR.current = []; setFens([]); setPlein(null); setTout(false); };
  // une page demandée depuis une page (go) : sa fenêtre s'ouvre (ou passe devant) ; « home » depuis une fenêtre la ferme (retour au bureau)
  const ouvrirVue = useCallback((v, depuis) => {
    if (!v) return; const n = v.name;
    if (n === "home" && depuis && depuis !== "home") { setFens((L) => L.filter((x) => x.k !== depuis)); setPlein(null); return; }
    if (n === "@focus" || n === "@shop" || n === "@bunny" || n === "station") return ouvrirApp(n);
    // une œuvre a une seule page, qui s'ouvre par-dessus ce que tu fais, d'où que tu viennes
    if (n === "oeuvre" || (n === "creations" && (v.fiche || v.ouvre))) return setVeutO({ cid: v.fiche || "", id: v.ouvre || v.id || "", sec: v.sec || { creer: "content", publier: "publish", forger: "objet", vitrine: "id" }[v.tab] || "" });
    if (RETIREES.has(n)) return ouvrirApp(n);
    const k = PAGES[pageOf(n)] ? pageOf(n) : n;
    ouvrirApp(k, v, depuis);
  }, [ouvrirApp]);
  // une page vient de naître (un manuscrit) : la liste se relit. Une œuvre est sortie toute seule : Rei le dit, une fois.
  const qcO = useQueryClient(); const crO = useCreations();
  useEffect(() => { const f = () => qcO.invalidateQueries({ queryKey: ["creations"] }); window.addEventListener("nx-creations", f); return () => window.removeEventListener("nx-creations", f); }, [qcO]);
  useEffect(() => { crO.filter((c) => c.sorti_le && Date.now() - new Date(c.sorti_le) < 7 * 864e5).forEach((c) => { const k = `nx-sortie-vue-${c.id}`; try { if (localStorage.getItem(k) === c.sorti_le) return; localStorage.setItem(k, c.sorti_le); } catch (_) { return; }
    notifier({ cle: "sortie-" + c.id, qui: "Rei", titre: c.title, texte: "est sortie, comme prévu. C'est le moment de promouvoir cette œuvre.", app: "creations", vue: { name: "creations", fiche: c.id } }); }); }, [crO]);
  const [ouvrirOeuvre, pageOeuvre] = useOuvrirOeuvre(at, (v) => { setGeste(null); ouvrirVue(v); }); const pretI = !!at.items?.length;
  useEffect(() => { if (!veutO || (!pretI && !veutO.cid)) return; const o = at.items.find((i) => (veutO.id ? i.id === veutO.id : i.fields?.oeuvre && i.fields?.creation_id === veutO.cid)); setVeutO(null); if (o || veutO.cid) ouvrirOeuvre(o || { fields: { creation_id: veutO.cid } }, veutO.sec || undefined); }, [veutO, pretI]); // eslint-disable-line react-hooks/exhaustive-deps
  useImperativeHandle(apiRef, () => ({ ouvrirVue, ouvrirApp, toutFermer, ouvertes: () => fensR.current.map((f) => f.k) }), [ouvrirVue, ouvrirApp]);
  useEffect(() => { retourYouTube(() => ouvrirApp("@web")); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { window.__nxos = { ouvrirApp, toutFermer, apps: () => apps, bureauAjout, cartes }; return () => { delete window.__nxos; }; }); // pour les tests de l'aperçu
  // la vue de chaque fenêtre ne bouge que par elle-même
  const naissent = fens.some((f) => f.nait); // une fenêtre qui vient de naître apparaît (même si « Tout fermer » vient d'en retirer une autre)
  useEffect(() => { if (!naissent) return undefined; const t = setTimeout(() => setFens((L) => (L.some((f) => f.nait) ? L.map((f) => ({ ...f, nait: false })) : L)), 30); return () => clearTimeout(t); }, [naissent, fens.length]);

  /* ---------- les sons (doux, synthétisés) ---------- */
  const son = (k) => { if (S.sons === false) return; try { window.dispatchEvent(new CustomEvent("nx-os-son", { detail: k })); } catch (_) { /* rien */ } };

  /* ---------- le bureau : pages de widgets ---------- */
  const [edit, setEdit] = useState(false); const editR = useRef(false);
  const [galerie, setGalerie] = useState(false);
  const [tout, setTout] = useState(false);
  // 22 déc. (Brichel) : les cartouches qu'on vient d'installer. « Nouveau » jusqu'à la première ouverture de l'appli (ou 7 jours),
  // et une matérialisation, une seule fois, la première fois qu'on ouvre « Toutes les applis » après l'installation.
  const [nouveaux, setNouveaux] = useState(() => { try { const v = JSON.parse(localStorage.getItem("nx-os-nouveaux") || "{}"); return v && typeof v === "object" ? v : {}; } catch (_) { return {}; } });
  const [enMat, setEnMat] = useState([]);
  const garderNouveaux = (v) => { setNouveaux(v); try { localStorage.setItem("nx-os-nouveaux", JSON.stringify(v)); } catch (_) { /* rien */ } };
  const appVue = (k) => { if (nouveaux[k]) { const v = { ...nouveaux }; delete v[k]; garderNouveaux(v); } };
  const pagesEl = useRef(null); const plaqueEl = useRef(null);
  const mettreNiveau = (k) => { S.simple = k === "simple"; S.nu = false; if (k === "simple" && edit) modifier(false); save(); modeCalme(k !== "vivant"); son("clic"); };
  const [grille, setGrille] = useState({ cols: 4, cell: 120, gap: 12, rows: 4 });
  // 19 déc. (Brichel : « un widget XXL coupé, il faut une sécurité ») : on mesure la plaque en pixels de mise en page (offsetWidth),
  // pas à l'écran : avec le zoom de l'interface, getBoundingClientRect donnait une taille plus grande que la place réelle, et la grille débordait
  const besoinR = useRef({ r: 0, n: 0, h: 0 }); // 31 déc. : la page du PC tient toujours entière ; s'il y a plus de widgets, les cases rapetissent (jamais sous 88 px)
  const mesurer = useCallback(() => { const el = plaqueEl.current; if (!el) return; const pl = { width: el.offsetWidth, height: el.offsetHeight }; if (!pl.width) return; const gap = pc() ? 16 : 12; const inner = pl.width - gap * 2; let cols, cell, rows;
    // 19 déc. (Brichel) : sur PC, un seul bureau qui prend tout l'écran, comme macOS ou Windows (plus de pages).
    // Des cases carrées de 96 à 140 px selon la hauteur, avec de l'air entre elles ; autant de colonnes et de rangées que l'écran en tient.
    if (pc()) { const g2 = Math.round(Math.min(28, Math.max(18, pl.width * 0.011))); const in2 = pl.width - g2 * 2, ih = pl.height - g2 * 2;
      // les cases rapetissent plutôt que de déborder : la grille tient toujours dans la plaque, en largeur comme en hauteur
      const R = Math.max(4, Math.round((ih + g2) / (165 + g2)), besoinR.current.r); /* 30 déc. : des widgets plus grands sur PC */ cell = Math.max(64, Math.min(190, (ih - g2 * (R - 1)) / R));
      cols = Math.max(4, Math.floor((in2 + g2) / (cell + g2))); rows = Math.max(3, Math.floor((ih + g2) / (cell + g2)));
      setGrille((g) => (g.cols === cols && Math.abs(g.cell - cell) < 0.5 && g.rows === rows && g.gap === g2 && g.ok ? g : { cols, cell, gap: g2, rows, ok: 1 })); return; }
    else { cols = inner >= 600 ? 6 : 4; cell = (inner - gap * (cols - 1)) / cols; // 20 déc. (tablette en portrait) : 6 colonnes, les widgets ne sont plus étirés
      rows = Math.max(2, Math.floor((pl.height - gap * 2 + gap) / (cell + gap))); }
    setGrille((g) => (g.cols === cols && Math.abs(g.cell - cell) < 0.5 && g.rows === rows && g.ok ? g : { cols, cell, gap, rows, ok: 1 })); }, []);
  useEffect(() => { mesurer(); const ro = new ResizeObserver(mesurer); if (plaqueEl.current) ro.observe(plaqueEl.current); return () => ro.disconnect(); }, [mesurer]);
  // un widget qui ne tient plus dans sa page passe à la suivante (jamais coupé), et revient dès qu'il y a de la place
  const span = (wg) => { const T = WIDGETS[wg.t]; if (!T) return null; let sz = wg.s; if (!T.z.includes(sz)) sz = T.z[0]; const [c, r] = SZ[sz]; return [Math.min(c, grille.cols), sz === "xl" && grille.cols < 8 ? 4 : r]; };
  const place = (occ, c, r) => { for (let y = 0; y + r <= grille.rows; y++) for (let x = 0; x + c <= grille.cols; x++) { let ok = true; for (let j = 0; j < r && ok; j++) for (let i = 0; i < c; i++) if (occ[(y + j) * grille.cols + x + i]) { ok = false; break; } if (ok) { for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) occ[(y + j) * grille.cols + x + i] = 1; return true; } } return false; };
  // le bureau du PC : chaque widget garde sa case (wg.px, wg.py) ; ceux qui n'en ont pas (ou dont la case est prise) vont à la première place libre
  const layoutPc = () => layoutPcDe((S.pcMulti !== false) ? (S.pages[pageI] || []) : S.pages.flat());
  // 29 déc. (Brichel : « quand tu supprimes un widget, il y en a un qui vient prendre sa place ») : au téléphone aussi, chaque widget garde sa case.
  // Une paire de cases par sorte d'écran (ordinateur, téléphone, tablette) : ranger l'un ne dérange pas les autres. Un trou reste un trou.
  const cleP = () => (pc() ? ["px", "py"] : grille.cols === 6 ? ["c6x", "c6y"] : ["c4x", "c4y"]);
  const oublierCase = (w) => ["px", "py", "c4x", "c4y", "c6x", "c6y", "ps", "po"].forEach((k) => delete w[k]);
  const layoutPcDe = (liste) => { const C = grille.cols, [KX, KY] = cleP(); let R = grille.rows; const occ = new Map(); const libre = (x, y, w, h, sauf) => { if (x < 0 || y < 0 || x + w > C) return false; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = occ.get((y + j) * C + x + i); if (o && o !== sauf) return false; } return true; };
    const poser = (id, x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) occ.set((y + j) * C + x + i, id); };
    const L = liste.filter((wg) => WIDGETS[wg.t]); const out = {}; const sp = (wg) => { const [c, r] = span(wg); return [c, Math.min(r, grille.rows)]; };
    L.forEach((wg) => { const [w, h] = sp(wg), x = wg[KX], y = wg[KY]; if (!wg.ps && Number.isInteger(x) && Number.isInteger(y) && y + h <= R && libre(x, y, w, h)) { poser(wg.id, x, y, w, h); out[wg.id] = [x, y, w, h]; } });
    L.forEach((wg) => { if (out[wg.id]) return; const [w, h] = sp(wg); for (let y = 0; ; y++) { if (y + h > R) R = y + h; let ok = false; for (let x = 0; x + w <= C; x++) if (libre(x, y, w, h)) { poser(wg.id, x, y, w, h); out[wg.id] = [x, y, w, h]; ok = true; break; } if (ok || y > 200) break; } });
    return { pos: out, rows: R, libre, occ, trop: L.filter((wg) => { const p = out[wg.id]; return p && p[1] + p[3] > grille.rows; }) }; };
  const nPc = estPc && S.pcMulti === false ? S.pages.flat().map((x) => x.id + x.s).join() : "";
  useLayoutEffect(() => { const B = besoinR.current, H = plaqueEl.current?.offsetHeight || 0; if (!nPc || !grille.ok || !H) return; if (B.n !== nPc || Math.abs(B.h - H) > 2) { B.n = nPc; B.h = H; if (B.r) { B.r = 0; mesurer(); return; } }
    if (layoutPcDe(S.pages.flat()).rows > grille.rows && grille.cell > 88) { B.r = grille.rows + 1; mesurer(); } }, [nPc, grille]); // eslint-disable-line react-hooks/exhaustive-deps
  // 19 déc. (Brichel : « des widgets coupés, il faut une sécurité ») : sur PC, avec plusieurs bureaux, un widget qui ne tient pas
  // dans l'écran passe tout seul au bureau suivant (créé s'il le faut) ; jamais coupé, jamais caché sous le dock
  const rangerPc = () => { if (pc() && S._neuf) { premierePage(S, (P, w) => !layoutPcDe([...P, w]).trop.length); return true; } if (!pc() || S.pcMulti === false || dragR.current?.on) return false; let moved = false;
    // 20 déc. (Brichel : « pas 5 ou 6 pages sur PC, 3 maximum, sinon c'est trop vide ») : un profil posé sur PC se resserre :
    // chaque widget va sur la première page où il tient, et le bureau garde au plus 3 pages
    if (S.compacter) { delete S.compacter; const tous = S.pages.flat(); tous.forEach((w) => { delete w.px; delete w.py; }); const P = [[]];
      tous.forEach((w) => { const pg = P.find((x) => !layoutPcDe([...x, w]).trop.length); if (pg) pg.push(w); else if (P.length < 3) P.push([w]); else P[P.length - 1].push(w); });
      S.pages = P; return true; }
    return rangerCases(); };
  const tropDe = (list) => { const t = layoutPcDe(list).trop; return list.length === 1 ? [] : t; };
  // un widget qui ne tient plus (écran plus petit, texte plus grand) passe plus loin, et ne revient que dans SA case, quand elle redevient visible.
  // Personne ne vient combler le trou d'un autre. Un widget sans case reçoit celle où on le voit, et la garde.
  const rangerCases = () => { let moved = false; const [KX, KY] = cleP(), M = pc() ? 12 : 30;
    S.pages.forEach((p, pi) => { p.slice().forEach((w) => { if (!w.ps) return; if (!Number.isInteger(w.po) || !Number.isInteger(w[KX])) { w.ps = 0; delete w.po; moved = true; return; }
      const but = S.pages[w.po]; if (!but || w.po === pi) { if (w.po === pi) { w.ps = 0; delete w.po; moved = true; } return; } const [c, h] = span(w), Lb = layoutPcDe(but);
      if (w[KY] + h <= grille.rows && w[KX] + c <= grille.cols && Lb.libre(w[KX], w[KY], c, h)) { S.pages[pi] = S.pages[pi].filter((x) => x !== w); but.push(w); w.ps = 0; delete w.po; moved = true; } }); });
    for (let pi = 0; pi < S.pages.length && pi < M; pi++) { const p = S.pages[pi] || [], trop = tropDe(p); if (!trop.length || trop.length >= p.length) continue;
      trop.forEach((w) => { let j = S.pages.findIndex((q, k) => k > pi && !tropDe([...q, { ...w, ps: 1 }]).length); if (j < 0) { if (S.pages.length >= M || (pc() && S.pagesMax3 && S.pages.length >= 3)) return; S.pages.push([]); j = S.pages.length - 1; }
        S.pages[pi] = S.pages[pi].filter((x) => x !== w); if (!Number.isInteger(w.po)) w.po = pi; w.ps = 1; if (!Number.isInteger(w[KX])) { delete w.po; w.ps = 0; } S.pages[j].push(w); moved = true; }); }
    S.pages.forEach((p) => { const Lp = layoutPcDe(p); p.forEach((w) => { const P = Lp.pos[w.id]; if (P && !w.ps && !Number.isInteger(w[KX]) && P[1] + P[3] <= grille.rows) { w[KX] = P[0]; w[KY] = P[1]; moved = true; } }); });
    return moved; };
  const ranger = () => { if (pc()) return false; const moved = rangerCases(), n = S.pages.length; if (!editR.current) S.pages = S.pages.filter((p, i) => p.length || i === 0); return moved || n !== S.pages.length; }; // en mode Modifier, une page vide reste (on vient de l'ajouter pour la remplir)
  const unSeul = () => pc() && S.pcMulti === false;
  const caseLibre = (liste, w, h, sansFin) => { const Lp = layoutPcDe(liste), R = sansFin ? 200 : grille.rows; for (let y = 0; y + h <= R; y++) for (let x = 0; x + w <= grille.cols; x++) if (Lp.libre(x, y, w, h)) return [x, y]; return null; };
  // poser un widget à une case, sur n'importe quelle page : ça marche toujours. Ce qui s'y trouvait va à la case libre la plus proche de la même page,
  // sinon à la place que le widget vient de quitter, sinon sur la première page qui a de la place. Tous les autres restent où ils sont.
  const poserSur = (wg, pj, cx, cy) => { const [KX, KY] = cleP(), seul = unSeul(); let pi = pageDe(wg.id); if (pi < 0) return;
    const fige = (p) => { const Lp = layoutPcDe(p); p.forEach((w) => { const P = Lp.pos[w.id]; if (P && !Number.isInteger(w[KX])) { w[KX] = P[0]; w[KY] = P[1]; } }); return Lp; };
    const avant = fige(seul ? S.pages.flat() : S.pages[pi]).pos[wg.id]; if (!seul && pj !== pi) fige(S.pages[pj]);
    const [w, h0] = span(wg), h = Math.min(h0, grille.rows); cx = Math.max(0, Math.min(grille.cols - w, cx)); cy = Math.max(0, seul ? cy : Math.min(grille.rows - h, cy));
    const liste = () => (seul ? S.pages.flat() : S.pages[pj]); if (!seul && pj !== pi) { S.pages[pi] = S.pages[pi].filter((x) => x.id !== wg.id); S.pages[pj].push(wg); }
    wg.ps = 0; delete wg.po; const genes = liste().filter((o) => { if (o === wg || !WIDGETS[o.t]) return false; const [ow, oh] = span(o); return o[KX] < cx + w && cx < o[KX] + ow && o[KY] < cy + h && cy < o[KY] + oh; }); wg[KX] = cx; wg[KY] = cy; genes.forEach((o) => { delete o[KX]; delete o[KY]; });
    genes.forEach((o) => { const [ow, oh] = span(o), sans = (p) => p.filter((x) => x !== o && !(genes.includes(x) && !Number.isInteger(x[KX])));
      const la = liste(), vieux = avant && (seul || pi === pj) && layoutPcDe(sans(la)).libre(avant[0], avant[1], ow, oh) && avant[1] + oh <= grille.rows ? [avant[0], avant[1]] : null, c = vieux || caseLibre(sans(la), ow, oh, seul);
      if (c) { o[KX] = c[0]; o[KY] = c[1]; return; }
      const ordre = [pi, ...S.pages.map((_, k) => k)].filter((k, n, A) => k !== pj && A.indexOf(k) === n); for (const k of ordre) { const L0 = layoutPcDe(S.pages[k]), q = k === pi && avant && avant[1] + oh <= grille.rows && L0.libre(avant[0], avant[1], ow, oh) ? [avant[0], avant[1]] : caseLibre(S.pages[k], ow, oh); if (!q) continue;
        S.pages[pj] = S.pages[pj].filter((x) => x !== o); S.pages[k].push(o); o[KX] = q[0]; o[KY] = q[1]; return; }
      S.pages[pj] = S.pages[pj].filter((x) => x !== o); S.pages.push([o]); o[KX] = 0; o[KY] = 0; }); };
  // l'envoyer sur une page (menu, ou lâché sur le numéro d'une page) : à la première case libre ; si la page est pleine, en haut, et l'autre se pousse
  const envoyerPage = (wg, i) => { const [w, h] = span(wg), c = caseLibre(S.pages[i], w, h) || [0, 0]; poserSur(wg, i, c[0], c[1]); };
  const dragR = useRef(null); const bureauEl = useRef(null); const cibleEl = useRef(null); const tailleR = useRef(null);
  const montrerCible = (x, y, w, h, ok) => { const c = cibleEl.current; if (!c) return; const st = grille.cell + grille.gap; Object.assign(c.style, { left: x * st + "px", top: y * st + "px", width: w * grille.cell + (w - 1) * grille.gap + "px", height: h * grille.cell + (h - 1) * grille.gap + "px" }); c.hidden = false; c.classList.toggle("non", !ok); };
  const cacherCible = () => { if (cibleEl.current) cibleEl.current.hidden = true; };
  // agrandir ou réduire un widget (PC, mode Modifier) : on tire le coin, la taille se cale sur celles que le widget connaît
  const onTailleDown = (e, wg) => { e.stopPropagation(); e.preventDefault(); tailleR.current = { id: wg.id }; son("clic"); };
  // les mots reçus se collent dans la grille, à la première place libre ; s'il n'y en a plus, sur une nouvelle page
  const placer = (wg, dabord = -1) => { const x = { id: uid(), ...wg }; const tient = (pg) => (pc() ? !layoutPcDe([...pg, x]).trop.length : !tropDe([...pg, x]).length); let i = pc() && S.pcMulti === false ? 0 : S.pages[dabord] && tient(S.pages[dabord]) ? dabord : S.pages.findIndex(tient); if (i < 0) { S.pages.push([]); i = S.pages.length - 1; } S.pages[i].push(x); return i; };
  useEffect(() => { if (grille.ok && !edit && !(dragR.current && dragR.current.on) && poserMotsEnAttente(S, placer)) save(); }); // eslint-disable-line react-hooks/exhaustive-deps
  // 25 déc. : on ne range rien avant d'avoir mesuré l'écran. Avant, les widgets se rangeaient dans une grille de 4 cases sur 4 et partaient sur une deuxième page, même sur un grand écran.
  useEffect(() => { if (grille.ok && !(dragR.current && dragR.current.on) && (ranger() || rangerPc())) save(); }); // eslint-disable-line react-hooks/exhaustive-deps
  const [pageI, setPageI] = useState(0);
  // 19 déc. (Brichel : « ça clignote, ça manque de fluidité ») : tout le bureau se redessinait au milieu du glissement,
  // quand la page passait la moitié. Les points suivent tout de suite (sans redessiner), la page change une fois arrêtée.
  const finScroll = useRef(0); const molette = useRef(0); // la molette tourne les pages du bureau (comme le Launchpad)
  const onPagesScroll = (e) => { window.__nxPagesDefile = Date.now(); const el = e.currentTarget; const i = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
    const pts = el.closest(".nxos")?.querySelectorAll(".nxo-points > button"); if (pts) pts.forEach((b, k) => b.classList.toggle("on", k === i));
    clearTimeout(finScroll.current); finScroll.current = setTimeout(() => { const j = Math.round(el.scrollLeft / Math.max(1, el.clientWidth)); setPageI((x) => (x === j ? x : j)); }, 140); };
  useEffect(() => () => clearTimeout(finScroll.current), []);
  // la page affichée reste calée sur son bord (après un changement de taille, de grille ou de nombre de pages) : jamais à moitié entre deux pages
  useEffect(() => { const pg = pagesEl.current; if (!pg || dragR.current?.on) return; const t = setTimeout(() => { const i = Math.min(pageI, S.pages.length - 1); if (Math.abs(pg.scrollLeft - i * pg.clientWidth) > 2) pg.scrollTo({ left: i * pg.clientWidth, behavior: "auto" }); }, 60); return () => clearTimeout(t); }, [grille.cols, grille.rows, grille.cell, S.pages.length, edit]); // eslint-disable-line react-hooks/exhaustive-deps
  const allerPage = (i) => { const pg = pagesEl.current; if (!pg) return; i = Math.max(0, Math.min(S.pages.length - 1, i)); pg.scrollTo({ left: i * pg.clientWidth, behavior: "smooth" }); };
  const trouve = (id) => { for (const p of S.pages) for (const x of p) if (x.id === id) return x; return null; };
  const pageDe = (id) => S.pages.findIndex((p) => p.some((x) => x.id === id));
  const retirer = (id) => { son("range"); S.pages = S.pages.map((p) => p.filter((x) => x.id !== id)); save(); };
  const supprimerPage = (i) => { if (S.pages.length <= 1) return; S.pages.splice(i, 1); save(); son("clic"); setTimeout(() => allerPage(Math.max(0, Math.min(i, S.pages.length - 1))), 30); };
  const nettoyerPages = () => { const garde = S.pages.filter((x) => x && x.length); S.pages.splice(0, S.pages.length, ...(garde.length ? garde : [[]])); save(); son("clic"); setTimeout(() => allerPage(0), 30); };
  // un widget qu'on ajoute prend la première place libre, d'abord sur la page qu'on regarde ; on y est emmené
  const bureauAjout = (wg) => { const i = placer({ ...wg, ps: 0 }, pageI); save(); if (i !== pageI) setTimeout(() => allerPage(i), 80); son("pose"); };
  // 19 déc. (Brichel) : en mode modification, Entrée termine (comme le bouton Terminer), sauf quand on écrit dans un champ
  useEffect(() => { if (!edit) return undefined; const k = (e) => { if (e.key !== "Enter" || e.isComposing) return; const t = e.target; if (t && (t.closest?.("input,textarea,select,[contenteditable=true],[role=dialog]"))) return; e.preventDefault(); modifier(false); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [edit]); // eslint-disable-line react-hooks/exhaustive-deps
  const modifier = (on) => { editR.current = on; setEdit(on); if (!on) { S.pages = S.pages.filter((p, i) => p.length || i === 0); save(); } son("clic"); };
  // déplacer un widget : on l'attrape, on le pose devant un autre (ou au bord, pour changer de page) ; appui long = mode Modifier
  const appuiLong = useRef(0);
  // 20 déc. (Brichel) : un widget se déplace comme sur un vrai bureau, sans passer par « Modifier » : à la souris on l'attrape et on le tire ;
  // au doigt, on reste appuyé puis on glisse. Un appui long sans bouger ouvre toujours le mode Modifier.
  const onWgDown = (e, wg) => {
    if (!edit) { if (e.button > 0 || e.target.closest("textarea,input,select,[contenteditable=true],iframe,.wg-nodrag")) return;
      if (e.pointerType === "mouse") { dragR.current = { id: wg.id, x: e.clientX, y: e.clientY, el: null, on: false, libre: true }; return; }
      const x0 = e.clientX, y0 = e.clientY; appuiLong.current = setTimeout(() => { appuiLong.current = 0; dragR.current = { id: wg.id, x: x0, y: y0, el: null, on: false, libre: true, pret: true, doigt: true }; navigator.vibrate?.(10); root.current?.querySelector(`.wg[data-id="${wg.id}"]`)?.classList.add("pret"); }, 420); return; }
    if (e.target.closest("button,textarea,input,form") && !e.target.closest(".wcart .nx-wrap")) return; // une cartouche posée s'attrape aussi
    dragR.current = { id: wg.id, x: e.clientX, y: e.clientY, el: null, on: false, doigt: e.pointerType !== "mouse" }; };
  // 29 déc. (Brichel : « à chaque fois que je passe d'une page à l'autre, ça bug, ça s'arrête ») : tant qu'on tient le widget, rien ne bouge dans le bureau.
  // Avant, il changeait de page pendant le geste : son élément disparaissait sous le doigt, et le téléphone arrêtait tout. Il se pose une seule fois, au lâcher.
  const pageVue = () => { const pg = pagesEl.current; return pg ? Math.max(0, Math.min(S.pages.length - 1, Math.round(pg.scrollLeft / Math.max(1, pg.clientWidth)))) : 0; };
  const grilleVue = (i) => (unSeul() ? bureauEl.current : pagesEl.current?.querySelector(`.nxo-page[data-p="${i}"] .nxo-bureau-g`));
  const defuser = (d) => { if (d.fus) { root.current.querySelectorAll(".wg.fusion").forEach((x) => x.classList.remove("fusion")); d.fus = null; } };
  // où va-t-il se poser ? la case sous le widget, sur la page qu'on voit
  const viser = (d) => { const X = d.mx, Y = d.my, dw = trouve(d.id); if (!dw || !d.el) return; d.but = null;
    const cacher = () => { if (d.cible) d.cible.hidden = true; };
    const sousTout = document.elementsFromPoint(X, Y), pt = sousTout.map((x) => x.closest?.(".nxo-points > button[data-pt]")).find(Boolean);
    root.current.querySelectorAll(".nxo-points > button.vise").forEach((b) => b !== pt && b.classList.remove("vise"));
    if (pt) { const i = +pt.dataset.pt; pt.classList.add("vise"); d.but = { page: i }; if (d.pt !== i) { d.pt = i; if (i !== pageVue()) { allerPage(i); son("clic"); navigator.vibrate?.(8); } } defuser(d); cacher(); return; } d.pt = null;
    const sous = sousTout.map((x) => x.closest?.(".wg")).find((x) => x && !x.classList.contains("nxo-fantome")), tw = sous && sous.dataset.id && sous.dataset.id !== d.id ? trouve(sous.dataset.id) : null;
    const auCentre = (() => { if (!tw) return false; const q = sous.getBoundingClientRect(); return Math.abs(X - (q.left + q.width / 2)) < q.width * 0.28 && Math.abs(Y - (q.top + q.height / 2)) < q.height * 0.28; })();
    // une cartouche posée au centre d'une autre (ou d'un éventail) : elles se rangent ensemble, en éventail
    if (dw.t === "cart" && tw && (tw.t === "cart" || tw.t === "dossier") && auCentre) { if (d.fus !== tw.id) { defuser(d); sous.classList.add("fusion"); d.fus = tw.id; son("clic"); } cacher(); return; }
    defuser(d); const i = pageVue(), gr = grilleVue(i); if (!gr) return cacher(); const g = gr.getBoundingClientRect(), z = g.width / Math.max(1, gr.offsetWidth), st = (grille.cell + grille.gap) * z, [w, h0] = span(dw), h = Math.min(h0, grille.rows);
    const x = Math.max(0, Math.min(grille.cols - w, Math.round((X - d.dx - g.left) / st))), y = Math.max(0, Math.min(unSeul() ? 200 : grille.rows - h, Math.round((Y - d.dy - g.top) / st)));
    if (!d.cible) { d.cible = document.createElement("i"); d.cible.className = "nxo-cible"; d.cible.setAttribute("aria-hidden", "true"); } if (d.cible.parentElement !== gr) gr.append(d.cible);
    const u = grille.cell + grille.gap; Object.assign(d.cible.style, { left: x * u + "px", top: y * u + "px", width: w * u - grille.gap + "px", height: h * u - grille.gap + "px" }); d.cible.hidden = false; d.but = { page: i, x, y }; };
  // au bord, les pages tournent tant qu'on y reste, sans avoir à bouger le doigt
  const bordTic = (d) => { const pg = pagesEl.current; if (!pg || d.mx == null || unSeul()) return; const pl = plaqueEl.current.getBoundingClientRect(), m = Math.max(30, Math.min(70, pl.width * 0.085)), dir = d.pt != null || d.my > pl.bottom ? 0 : d.mx > pl.right - m ? 1 : d.mx < pl.left + m ? -1 : 0, n = Date.now();
    if (!dir) { d.tBord = 0; d.tour = 0; return; } if (!d.tBord) { d.tBord = n; return; } if (n - d.tBord < (d.tour ? 750 : 420)) return;
    const nx = pageVue() + dir; if (nx < 0) return; if (nx >= S.pages.length) { const der = S.pages[S.pages.length - 1]; if (!der.length || (der.length === 1 && der[0].id === d.id) || S.pages.length >= (sansLimite ? 30 : 12)) return; S.pages.push([]); bump(); }
    d.tBord = n; d.tour = 1; setTimeout(() => allerPage(nx), 20); son("clic"); navigator.vibrate?.(8); setTimeout(() => dragR.current === d && viserR.current(d), 480); };
  const viserR = useRef(viser); viserR.current = viser; const ticR = useRef(bordTic); ticR.current = bordTic;
  useEffect(() => {
    const mv = (e) => {
      const tr = tailleR.current; if (tr && bureauEl.current) { const wg = trouve(tr.id), Lp = layoutPc(), me = Lp.pos[tr.id]; if (!wg || !me) return; const g = bureauEl.current.getBoundingClientRect(), st = grille.cell + grille.gap;
        const vw = (e.clientX - g.left) / st - me[0], vh = (e.clientY - g.top) / st - me[1];
        const z = zDe(wg).map((k) => [k, Math.min(SZ[k][0], grille.cols), SZ[k][1]]).filter(([, w, h]) => Lp.libre(me[0], me[1], w, h, tr.id));
        const best = z.sort((a, b) => Math.hypot(a[1] - vw, a[2] - vh) - Math.hypot(b[1] - vw, b[2] - vh))[0]; if (best) { tr.s = best[0]; montrerCible(me[0], me[1], best[1], best[2], true); } return; }
      if (appuiLong.current && Math.abs(e.movementX) + Math.abs(e.movementY) > 3) { clearTimeout(appuiLong.current); appuiLong.current = 0; }
      const d = dragR.current; if (!d) return;
      if (!d.on) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 7) return; d.on = true; const src = root.current.querySelector(`.wg[data-id="${d.id}"]`); if (!src) return; const r = src.getBoundingClientRect();
        const f = src.cloneNode(true); f.classList.add("nxo-fantome"); Object.assign(f.style, { width: r.width + "px", height: r.height + "px", left: r.left + "px", top: r.top + "px" }); root.current.append(f); d.el = f; d.dx = e.clientX - r.left; d.dy = e.clientY - r.top; src.classList.add("porte"); root.current.classList.add("glisse-wg"); d.tic = setInterval(() => ticR.current(d), 60); son("pose"); }
      if (!d.el) return; d.el.style.left = e.clientX - d.dx + "px"; d.el.style.top = e.clientY - d.dy + "px"; d.mx = e.clientX; d.my = e.clientY; viser(d); };
    const fin = (ev) => { const annule = ev && (ev.type === "pointercancel" || ev.type === "blur"); const tr = tailleR.current; if (tr) { tailleR.current = null; cacherCible(); const wg = trouve(tr.id); if (wg && tr.s && tr.s !== wg.s) { const me = layoutPc().pos[tr.id]; if (me) { const [KX, KY] = cleP(); wg[KX] = me[0]; wg[KY] = me[1]; } wg.s = tr.s; save(); son("pose"); } return; }
      clearTimeout(appuiLong.current); appuiLong.current = 0; root.current?.querySelectorAll(".nxo-fantome").forEach((x) => x.remove()); root.current?.querySelectorAll(".wg.pret").forEach((x) => x.classList.remove("pret")); const d = dragR.current; if (!d) return; clearInterval(d.tic); d.cible?.remove(); root.current?.classList.remove("glisse-wg"); root.current?.querySelectorAll(".nxo-points > button.vise").forEach((x) => x.classList.remove("vise")); dragR.current = null;
      if (d.on) window.__nxGlisseFin = Date.now(); else if (d.pret) { modifier(true); return; }
      if (d.on && d.fus) { const tw = trouve(d.fus), dw = trouve(d.id); root.current?.querySelectorAll(".wg.fusion,.wg.porte").forEach((x) => x.classList.remove("fusion", "porte"));
        if (tw && dw) { if (tw.t === "cart") { const k0 = tw.k; delete tw.k; Object.assign(tw, { t: "dossier", s: "m", nom: "Ensemble", apps: [k0, dw.k].filter((v, i, a) => a.indexOf(v) === i) }); } else if (!tw.apps.includes(dw.k)) tw.apps.push(dw.k);
          const pi = pageDe(d.id); S.pages[pi] = S.pages[pi].filter((y) => y.id !== d.id); S.pages = S.pages.filter((p, i) => p.length || i === 0); save(); son("pose"); } return; }
      if (d.on) { const x = trouve(d.id); root.current?.querySelectorAll(".wg.porte,.wg.fusion").forEach((y) => y.classList.remove("porte", "fusion"));
        if (x && d.but && !annule) { if (d.but.x == null) envoyerPage(x, d.but.page); else poserSur(x, d.but.page, d.but.x, d.but.y); }
        if (!editR.current) S.pages = S.pages.filter((p, i) => p.length || i === 0); save(); son("pose"); const i = pageDe(d.id); if (i >= 0 && !annule && !unSeul()) setTimeout(() => allerPage(i), 40); } };
    const tm = (e) => { if (dragR.current && (dragR.current.pret || dragR.current.on || editR.current)) e.preventDefault(); }; // en mode Modifier, dès le premier millimètre : sinon le téléphone fait défiler la page à la place
    const clic = (e) => { if (Date.now() - (window.__nxGlisseFin || 0) < 350 && e.target.closest?.(".wg")) { e.stopPropagation(); e.preventDefault(); } };
    zonesTactiles(root.current).forEach((z) => z.addEventListener("touchmove", tm, { passive: false })); window.addEventListener("click", clic, true);
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", fin); window.addEventListener("pointercancel", fin); window.addEventListener("blur", fin);
    return () => { zonesTactiles(root.current).forEach((z) => z.removeEventListener("touchmove", tm)); window.removeEventListener("click", clic, true); window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", fin); window.removeEventListener("pointercancel", fin); window.removeEventListener("blur", fin); };
  }); // eslint-disable-line react-hooks/exhaustive-deps
  const wgMenu = (e, wg) => { e.preventDefault(); e.stopPropagation(); const T = WIDGETS[wg.t]; const z = zDe(wg).filter((x) => pc() || x !== "xl");
    if (wg.t === "dossier") return showMenu(e.clientX, e.clientY, [{ label: "Ouvrir", onClick: () => setDossier({ nom: wg.nom, apps: wg.apps, wg }) }, { label: "Modifier le dossier…", onClick: () => dosMenu(wg, e.clientX, e.clientY) }, "-", { label: "Retirer du bureau", danger: true, onClick: () => retirer(wg.id) }], wg.nom);
    showMenu(e.clientX, e.clientY, [...(T.app && apps.includes(T.app) ? [{ label: "Ouvrir " + appLabel(T.app), onClick: () => ouvrirApp(T.app) }] : []), ...(wg.t === "cart" && apps.includes(wg.k) ? [{ label: "Ouvrir " + appLabel(wg.k), onClick: () => ouvrirApp(wg.k) }] : []),
      ...(T.perso ? [{ label: "Personnaliser…", onClick: () => setPersoWg(wg) }] : []),
      ...z.map((x) => ({ label: "Taille " + SZN[x], on: x === wg.s, onClick: () => { wg.s = x; save(); } })), "-",
      ...(pc() && !(S.pcMulti !== false) ? [] : [...S.pages.map((_, i) => (i === pageDe(wg.id) ? null : { label: (pc() ? "Envoyer vers le bureau " : "Déplacer vers la page ") + (i + 1), onClick: () => { envoyerPage(wg, i); setTimeout(() => allerPage(i), 60); save(); } })).filter(Boolean), ...(pc() ? [{ label: "Envoyer vers un nouveau bureau", onClick: () => { const pi = pageDe(wg.id); S.pages[pi] = S.pages[pi].filter((x) => x.id !== wg.id); oublierCase(wg); S.pages.push([wg]); save(); setPageI(S.pages.length - 1); } }] : [])]),
      { label: edit ? "Terminer" : "Modifier le bureau", onClick: () => modifier(!edit) }, { label: "Retirer", danger: true, onClick: () => retirer(wg.id) }], T.n); };
  const bureauMenu = (e) => { if (!e.currentTarget.contains(e.target)) return; /* un contenu en portail (le Manuscrit, une boîte de dialogue) garde son propre menu */ if (e.target.closest(".wg,.nxo-dock,.nxo-fen,.nxo-haut,.nxo-tout,.nxo-plein,.nxo-feuille")) return; e.preventDefault();
    showMenu(e.clientX, e.clientY, [{ label: "Créer", sub: creerEntrees() }, "-", { label: edit ? "Terminer" : "Modifier le bureau", onClick: () => modifier(!edit) }, { label: "Habiller le bureau", onClick: () => setHabille(true) }, { label: "Écran", sub: NIVEAUX.map(([k, l]) => ({ label: l, on: niveauDe(S) === k, onClick: () => mettreNiveau(k) })) }, { label: "Ajouter un widget", onClick: () => { if (!edit) modifier(true); setGalerie(true); } }, !pc() && { label: "Ajouter une page", onClick: () => { if (!sansLimite && S.pages.length >= 12) return notifier({ titre: "Douze pages, c'est le maximum", qui: "Rei" }); editR.current = true; modifier(true); S.pages.push([]); save(); setTimeout(() => allerPage(S.pages.length - 1), 50); } },
      pc() && (S._l || []).flat().some((x) => !trouve(x.id)) && { label: "Reprendre du téléphone", sub: (S._l || []).flat().filter((x) => WIDGETS[x.t] && !trouve(x.id)).slice(0, 14).map((x) => ({ label: WIDGETS[x.t].n, onClick: () => { const n = JSON.parse(JSON.stringify(x)); oublierCase(n); S.pages[0].push(n); save(); } })) },
      // 19 déc. (Brichel : « j'ai un bouton pour ajouter des pages, pas pour en supprimer ») : supprimer la page affichée, ou toutes les pages vides
      ...(S.pages.length > 1 && !(pc() && S.pcMulti === false) ? [{ label: (S.pages[pageI] || []).length ? `Supprimer cette page (et ses ${(S.pages[pageI] || []).length} widgets)` : "Supprimer cette page", danger: !!(S.pages[pageI] || []).length, onClick: () => supprimerPage(pageI) }] : []),
      ...(S.pages.filter((x) => !x || !x.length).length && S.pages.length > 1 ? [{ label: `Supprimer les pages vides (${S.pages.filter((x) => !x || !x.length).length})`, onClick: nettoyerPages }] : []),
      { label: S.nu ? "Revenir aux widgets" : "Le fond d'écran seul", onClick: () => { S.nu = !S.nu; save(); } }, "-",
      { label: "Toutes les applis", onClick: () => setTout(true) }, { label: "Réglages de Nexus OS", onClick: () => ouvrirApp("settings", { name: "settings", sec: "nexusos" }) }, { label: "Installer comme une appli", onClick: installerAppli }, { label: S.plq ? "Retirer la plaque" : "Remettre la plaque", onClick: () => { S.plq = !S.plq; save(); } }].filter(Boolean), "Bureau"); };

  /* ---------- les dossiers de cartouches ---------- */
  const [dossier, setDossier] = useState(null);
  const dosMenu = (d, x, y, maj) => { const fin = () => { save(); maj?.(); }; const hors = apps.filter((k) => !d.apps.includes(k));
    showMenu(x, y, [{ label: "Renommer…", onClick: async () => { const v = await labPrompt("Le titre du dossier", d.nom); if (v) { d.nom = String(v).slice(0, 40); fin(); } } }, "-",
      { label: "Ajouter une cartouche", sub: hors.map((k) => ({ label: appLabel(k), onClick: () => { d.apps.push(k); fin(); } })) },
      { label: "Retirer une cartouche", sub: d.apps.map((k) => ({ label: appLabel(k), onClick: () => { d.apps = d.apps.filter((v) => v !== k); fin(); } })) }], d.nom); };

  /* ---------- Toutes les applis : glisser une cartouche sur une autre crée un dossier ---------- */
  const [q, setQ] = useState("");
  const tdos = S.tdos || (S.tdos = []);
  const ranges = new Set(tdos.flatMap((d) => d.apps));
  const cartDrag = useRef(null);
  const [cible, setCible] = useState(null);
  const onCartDown = (e, k, deDos) => { if (e.button) return; cartDrag.current = { k, x: e.clientX, y: e.clientY, on: false, deDos, t: Date.now() }; };
  useEffect(() => {
    const mv = (e) => { const d = cartDrag.current; if (!d) return;
      if (!d.on) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 9) return; if (e.pointerType === "touch" && Date.now() - d.t < 350) { cartDrag.current = null; return; } d.on = true; const g = document.createElement("div"); g.className = "nx-ghost"; const src = root.current.querySelector(`.nxo-tout [data-k="${CSS.escape(d.k)}"] .nx`); if (src) g.append(src.cloneNode(true)); root.current.append(g); d.g = g; son("pose"); }
      d.g.style.left = e.clientX + "px"; d.g.style.top = e.clientY + "px";
      const el = document.elementFromPoint(e.clientX, e.clientY); const c = el?.closest("[data-k],[data-tdos],.nxo-dock"); let id = c ? (c.classList.contains("nxo-dock") ? "@dock" : c.dataset.tdos ? "d:" + c.dataset.tdos : c.dataset.k) : null;
      // 18 déc. (Brichel) : sortir la cartouche du panneau la pose sur le bureau. Le panneau s'efface pour laisser voir où elle tombe.
      const tp = d.hors ? null : root.current.querySelector(".tout-p")?.getBoundingClientRect(); // sur téléphone, le panneau prend tout l'écran : son bord du haut (la poignée) fait sortir
      if (d.hors ? id !== "@dock" : (!el?.closest(".tout-p") || (tp && e.clientY < tp.top + 34)) && id !== "@dock") id = "@bureau";
      if (id === "@bureau" && !d.hors) { if (!d.hb) d.hb = setTimeout(() => { d.hors = true; setTout(false); }, 320); } else if (d.hb && !d.hors) { clearTimeout(d.hb); d.hb = null; }
      setCible(id && id !== d.k ? id : null); };
    const fin = () => { const d = cartDrag.current; cartDrag.current = null; if (!d) return; clearTimeout(d.hb); d.g?.remove(); if (!d.on) return; const c = cible; setCible(null); if (!c) return;
      if (c === "@bureau") { const x = { t: "cart", k: d.k, s: "s" }; const pg = S.pages[pageI]; if (pg && !tropDe([...pg, { id: "_", ...x, ps: 0 }]).length) { pg.push({ id: uid(), ...x, ps: 0 }); save(); son("pose"); } else bureauAjout(x); setTout(false); return; }
      if (c === "@dock") { const L = dockL(); if (!L.includes(d.k)) { L.push(d.k); save(); son("pose"); } return; }
      if (c.startsWith("d:")) { const dd = tdos.find((x) => x.id === c.slice(2)); if (dd && !dd.apps.includes(d.k)) { tdos.forEach((x) => { x.apps = x.apps.filter((a) => a !== d.k); }); dd.apps.push(d.k); save(); son("pose"); } return; }
      if (apps.includes(c)) { const deja = tdos.find((x) => x.apps.includes(c)); tdos.forEach((x) => { x.apps = x.apps.filter((a) => a !== d.k); });
        if (deja) { deja.apps.push(d.k); } else { const nd = { id: "td" + uid(), nom: "Dossier", apps: [c, d.k] }; tdos.push(nd); setTimeout(async () => { const v = await labPrompt("Le titre du dossier", "Dossier"); if (v) { nd.nom = String(v).slice(0, 40); save(); } }, 120); }
        S.tdos = tdos.filter((x) => x.apps.length); save(); son("pose"); } };
    const tm = (e) => { if (dragR.current?.pret || dragR.current?.on) e.preventDefault(); };
    const clic = (e) => { if (Date.now() - (window.__nxGlisseFin || 0) < 350 && e.target.closest?.(".wg")) { e.stopPropagation(); e.preventDefault(); } };
    zonesTactiles(root.current).forEach((z) => z.addEventListener("touchmove", tm, { passive: false })); window.addEventListener("click", clic, true);
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", fin); window.addEventListener("pointercancel", fin);
    return () => { zonesTactiles(root.current).forEach((z) => z.removeEventListener("touchmove", tm)); window.removeEventListener("click", clic, true); window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", fin); window.removeEventListener("pointercancel", fin); };
  }); // eslint-disable-line react-hooks/exhaustive-deps
  const fCart = useRef(null); const cartK = useRef(null);
  const choisirImage = (k) => { cartK.current = k; setPickImg({ cible: "cart" }); }; // 19 déc. : par ta galerie (tes fichiers y entrent d'abord)
  const onCartImg = (e) => { const f = e.target.files[0]; e.target.value = ""; if (!f || !cartK.current) return; const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const kk = Math.min(1, 520 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = im.width * kk; c.height = im.height * kk; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); const k = cartK.current;
      // 21 déc. : l'image part sur ton stockage (seule son adresse reste dans le bureau, comme la galerie) ; hors ligne, elle reste sur l'appareil
      c.toBlob(async (b) => { const { envoyer } = await import("./galerie"); const url = b ? await envoyer(b, "cartouche-" + k + ".jpg") : null; S.cart = S.cart || {}; S.cart[k] = url || c.toDataURL("image/jpeg", 0.82); save(); son("pose"); }, "image/jpeg", 0.82); }; im.src = r.result; }; r.readAsDataURL(f); };
  const cartMenu = (e, k) => { e.preventDefault(); e.stopPropagation(); const L = dockL(), dans = L.includes(k);
    showMenu(e.clientX, e.clientY, [{ label: "Ouvrir", onClick: () => ouvrirApp(k) }, { label: dans ? "Retirer du dock" : "Ajouter au dock", onClick: () => { if (dans) L.splice(L.indexOf(k), 1); else L.push(k); save(); } }, { label: "Mettre sur le bureau", onClick: () => bureauAjout({ t: "cart", k, s: "s" }) }, "-",
      ...tdos.map((d) => ({ label: `Ranger dans « ${d.nom} »`, onClick: () => { tdos.forEach((x) => { x.apps = x.apps.filter((a) => a !== k); }); d.apps.push(k); S.tdos = tdos.filter((x) => x.apps.length); save(); } })),
      ...(ranges.has(k) ? [{ label: "Sortir du dossier", onClick: () => { tdos.forEach((x) => { x.apps = x.apps.filter((a) => a !== k); }); S.tdos = tdos.filter((x) => x.apps.length); save(); setDossier(null); } }] : []),
      { label: "Nouveau dossier…", onClick: async () => { const v = await labPrompt("Le titre du dossier", ""); if (!v) return; tdos.forEach((x) => { x.apps = x.apps.filter((a) => a !== k); }); tdos.push({ id: "td" + uid(), nom: String(v).slice(0, 40), apps: [k] }); S.tdos = tdos.filter((x) => x.apps.length); save(); } }, "-",
      { label: "Changer l'image…", onClick: () => choisirImage(k) }, ...(S.cart?.[k] ? [{ label: "Image d'origine (Nexus Shop)", onClick: () => { delete S.cart[k]; save(); } }] : []),
      ...(modDe(k) ? ["-", { label: "Désinstaller", danger: true, onClick: () => desinstaller(k) }] : [])], appLabel(k)); };
  /* ---------- Créer, d'un geste : tout ce qu'on peut commencer dans l'Atelier ---------- */
  // une appli qui s'ouvre d'ailleurs (une notification, un lien) passe devant la page d'un geste
  const nFens = useRef(0); useEffect(() => { if (fens.length > nFens.current) setGeste(null); nFens.current = fens.length; }, [fens.length]);
  const noteRapide = async (kind) => { const t = await labPrompt(kind === "document" ? "Le titre du document" : "Ton idée, en une ligne", ""); if (!t || !String(t).trim()) return; try { const it = await at.createItem({ kind: kind === "document" ? "document" : "note", title: String(t).trim().slice(0, 140), content: "" }); son("pose"); if (kind === "document" && it?.id) ouvrirItem?.(it.id); } catch (_) { /* rien */ } };
  const creerEntrees = () => [
    { label: "Une feuille : écrire, dessiner", onClick: () => setCapture(true) },
    "-",
    { label: "Nouvelle œuvre", onClick: () => ouvrirVue({ name: "nouvelle" }) },
    { label: "Nouvel univers", onClick: () => nouvelUnivers?.() },
    { label: "Nouveau manuscrit", onClick: () => { ouvrirApp("manuscrit"); setTimeout(() => window.dispatchEvent(new CustomEvent("nx-ms-nouveau", { detail: "livre" })), 420); } },
    { label: "Nouveau scénario", onClick: () => { ouvrirApp("manuscrit"); setTimeout(() => window.dispatchEvent(new CustomEvent("nx-ms-nouveau", { detail: "scenario" })), 420); } },
    { label: "Nouveau document", onClick: () => noteRapide("document") },
    { label: "Une idée dans l'Inbox", onClick: () => noteRapide("note") },
    ...(PAGES.journal ? [{ label: "Entrée du journal de bord", onClick: () => ouvrirApp("journal") }] : []),
    "-",
    { label: "Mes œuvres", onClick: () => versGeste("publier") },
  ];
  // Créer (18 déc.) : trois grandes portes avec image, puis le détail ; le menu complet reste au clic droit sur le bureau
  // la première fois : Rei montre trois gestes, un par un, dans une petite carte au-dessus du dock (jamais une grande bulle)
  const [astuce, setAstuce] = useState(-1);
  useEffect(() => { let fait = false; try { fait = localStorage.getItem("nx-os-astuces") === "1"; } catch (_) { /* rien */ } if (fait) return undefined; const t = setTimeout(() => { try { if (localStorage.getItem("nx-os-astuces") === "1" || localStorage.getItem("nx-os-calme-q") === null) return; } catch (_) { /* rien */ } setAstuce(0); }, 3500); return () => clearTimeout(t); }, []);
  // 20 déc. (Brichel, tablette : « Rei revient à chaque fois ») : la réponse est gardée dans la configuration du compte, pas seulement sur l'appareil
  const lsDit = (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } };
  if (S.calmeQ && !lsDit("nx-os-calme-q")) { try { localStorage.setItem("nx-os-calme-q", S.calmeQ); } catch (_) { /* rien */ } }
  if (S.astucesVues && lsDit("nx-os-astuces") !== "1") { try { localStorage.setItem("nx-os-astuces", "1"); } catch (_) { /* rien */ } }
  const [qCalme, setQCalme] = useState(() => !S.calmeQ && !lsDit("nx-os-calme-q"));
  // 18 déc. (grand test) : la question attend, mais ne bloque pas : Échap ou ouvrir une appli la range pour cette fois (elle reviendra)
  useEffect(() => { if (!qCalme) return undefined; const f = () => { setQCalme(false); try { localStorage.setItem("nx-os-calme-q", "vivant"); } catch (_) { /* rien */ } S.calmeQ = "vivant"; save(); }; const k = (e) => { if (e.key === "Escape") f(); }; window.addEventListener("keydown", k); window.addEventListener("nx-bulle-ranger", f); return () => { window.removeEventListener("keydown", k); window.removeEventListener("nx-bulle-ranger", f); }; }, [qCalme]);
  const repCalme = (r) => { setQCalme(false); try { localStorage.setItem("nx-os-calme-q", r); } catch (_) { /* rien */ } S.calmeQ = r; if (r !== "vivant") S.astucesVues = true; save(); if (r !== "vivant") { modeCalme(true); setAstuce(-1); try { localStorage.setItem("nx-os-astuces", "1"); } catch (_) { /* rien */ } } else { let fait = false; try { fait = localStorage.getItem("nx-os-astuces") === "1"; } catch (_) { /* rien */ } if (!fait) setTimeout(() => setAstuce(0), 1600); } if (r === "simple") { S.simple = true; save(); } }; // en calme, rien ne surgit : pas d'astuces
  const finAstuces = () => { setAstuce(-1); try { localStorage.setItem("nx-os-astuces", "1"); } catch (_) { /* rien */ } S.astucesVues = true; save(); };
  const ASTUCES = [
    pc() ? "Ton bureau a plusieurs pages : fais-le glisser de côté, ou touche les petits points en bas." : "Ton bureau a plusieurs pages : glisse-le de côté avec le doigt.",
    pc() ? "Clic droit sur un widget pour le changer de taille, le personnaliser ou le déplacer. Pareil sur le bureau." : "Garde le doigt sur un widget pour le modifier, le déplacer ou le personnaliser. « Terminé » en haut pour finir.",
    "« Créer », dans le dock, commence tout ce que tu veux. Garde le doigt dessus pour noter une idée en vitesse. Et moi, je suis tout à droite : si ta question est pour une autre, je l'appelle.",
  ];
  const [creerOuv, setCreerOuv] = useState(null);
  // 24 déc. (Brichel) : les quatre gestes du dock ouvrent une page plein écran, par-dessus le bureau qui ne bouge pas
  const [partage, setPartage] = useState(false); const [geste, setGeste] = useState(null); const [, majGeste] = useState(0);
  const gesteDepart = useRef(null);
  const versGeste = (g0, e0) => { const etape = g0 === "promouvoir" ? e0 || "partager" : e0; const g = g0 === "promouvoir" ? "publier" : g0; /* d'anciens liens disent encore « promouvoir » */ son("ouvre"); setTout(false); setPlein(null); gesteDepart.current = etape || null; gesteDepart.tour = (gesteDepart.tour || 0) + 1; setGeste(g); majGeste((x) => x + 1); };
  versR.current = versGeste; useEffect(() => { const f = (e) => versR.current(e.detail?.g, e.detail?.etape); window.addEventListener("nx-etape", f); let x = ""; try { x = sessionStorage.getItem("nx-at-etape") || new URLSearchParams(window.location.search).get("etape") || ""; sessionStorage.removeItem("nx-at-etape"); const di = new URLSearchParams(window.location.search).get("discussion"); if (di) setTimeout(() => ouvrirDiscussion({ v: "moi", fil: di, plein: true }), 1200); } catch (_) { /* rien */ } const t = x ? setTimeout(() => versR.current(...x.split("/")), 60) : 0; return () => { window.removeEventListener("nx-etape", f); clearTimeout(t); }; }, []);
  useEffect(() => { const t = setTimeout(prelirePortes, 3500); return () => clearTimeout(t); }, []);
  const ouvrirGeste = (g) => { son(geste === g ? "ferme" : "ouvre"); setTout(false); setCreerOuv(null); setPlein(null); setGeste((x) => (x === g ? null : g)); };
  const deGeste = (f) => (...a) => { setGeste(null); f?.(...a); };
  // quitter Nexus OS (ta Station, le Nexus Shop) : Rei demande d'abord, jamais de sortie surprise
  const [sortie, setSortie] = useState(null);
  // Rei et les autres ouvrent l'endroit exact (lib/agirEquipe.js) ; venu de la Station, l'endroit attend que le bureau soit là
  const faireR = useRef(null); faireR.current = (u) => { const [t, q, z] = String(u || "").split(":"); setGeste(null); setTout(false);
    if (t === "app") return ouvrirApp(q); if (t === "oeuvre") return setVeutO({ cid: q, id: "", sec: z || "" }); if (q === "recherche") return window.dispatchEvent(new Event("nx-recherche")); if (q === "reglage") return ouvrirApp("settings", { name: "settings", sec: z });
    toutFermer?.(); if (q === "applis") setTout(true); else if (q === "habiller") setHabille(true); else if (q === "dock") setDockEd(true); else if (q === "modifier") modifier(true); else if (q === "widgets") { modifier(true); setGalerie(true); } return undefined; };
  useEffect(() => { const f = (e) => faireR.current(e.detail); window.addEventListener("nx-os-faire", f); let x = ""; try { x = sessionStorage.getItem("nx-os-faire") || ""; sessionStorage.removeItem("nx-os-faire"); } catch (_) { /* rien */ } const t = x ? setTimeout(() => faireR.current(x), 200) : 0; return () => { window.removeEventListener("nx-os-faire", f); clearTimeout(t); }; }, []);
  useEffect(() => { const f = (e) => (e.detail === "shop" ? ouvrirApp("@shop") : setSortie(e.detail)); window.addEventListener("nx-os-sortie", f); return () => window.removeEventListener("nx-os-sortie", f); }, []);
  // la vue d'ensemble (comme Exposé) : toutes les fenêtres rangées en grille, on choisit d'un clic
  const [apercu, setApercu] = useState(false);
  const grilleApercu = () => { const V = fens.filter((f) => !f.min); const n = V.length; if (!n) return {}; const E = espace(); const c = Math.ceil(Math.sqrt(n * (E.w / E.h) / 1.4)), r = Math.ceil(n / c); const g = 24, cw = (E.w - g * (c + 1)) / c, ch = (E.h - g * (r + 1)) / r;
    const o = {}; V.forEach((f, i) => { o[f.k] = { x: E.x + g + (i % c) * (cw + g), y: E.y + g + Math.floor(i / c) * (ch + g), w: cw, h: ch }; }); return o; }; // null | "choix" | "ecrire" | "imaginer" | "publier"
  const creerMenu = () => ouvrirGeste("creer");
  const CREER = {
    ecrire: { t: "Écrire", s: "Un livre, un scénario, une idée", img: "anim-pluie", L: [
      { label: "Nouveau manuscrit", onClick: () => { ouvrirApp("manuscrit"); setTimeout(() => window.dispatchEvent(new CustomEvent("nx-ms-nouveau", { detail: "livre" })), 420); } },
      { label: "Nouveau scénario", onClick: () => { ouvrirApp("manuscrit"); setTimeout(() => window.dispatchEvent(new CustomEvent("nx-ms-nouveau", { detail: "scenario" })), 420); } },
      { label: "Nouveau document", onClick: () => noteRapide("document") },
      { label: "Une idée dans l'Inbox", onClick: () => noteRapide("note") },
      ...(PAGES.journal ? [{ label: "Entrée du journal de bord", onClick: () => ouvrirApp("journal") }] : [])] },
    imaginer: { t: "Imaginer", s: "Une œuvre, un univers, un carnet", img: "anim-sakura", L: [
      { label: "Nouvelle œuvre", onClick: () => ouvrirVue({ name: "nouvelle" }) },
      { label: "Nouvel univers", onClick: () => nouvelUnivers?.() },
      ...(apps.includes("carnet") ? [{ label: "Un carnet", onClick: () => ouvrirApp("carnet") }] : []),
      { label: "Une feuille : écrire, dessiner, dicter", onClick: () => setCapture(true) }] },
    publier: { t: "Publier", s: "Montrer ton travail au monde", img: "anim-tour-nuit", L: [
      { label: "Mes œuvres", onClick: () => versGeste("publier") },
      ] },
  };
  /* ---------- installer, désinstaller : les artefacts du Nexus Shop ---------- */
  const modDe = (k) => PAGES[k]?.module || null;
  const aInstaller = useMemo(() => Object.keys(PAGES).filter((k) => !HORS_APPS.has(k) && !FONDUS.has(k) && modDe(k) && !mods.includes(modDe(k)) && k !== "devlog" && k !== "@focus" && k !== "@shop"), [mods.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
  // installer : l'appli s'ouvre tout de suite et se pose dans le dock (s'il reste de la place)
  const installer = async (k) => { const m = modDe(k); if (!m || mods.includes(m)) return; try { await at.saveConfig({ modules: [...mods, m] }); son("pose"); setTout(false);
    setTimeout(() => { const cle = pc() ? "dockP" : "dockT"; const D0 = Array.isArray(S[cle]) ? S[cle] : null; if (D0 && !D0.includes(k) && D0.length < (pc() ? 14 : 5)) { S[cle] = [...D0, k]; save(); } ouvrirApp(k); }, 700); } catch (_) { /* rien */ } };
  const desinstaller = async (k) => { const m = modDe(k); if (!m) return; if (!(await labConfirm(`Désinstaller « ${appLabel(k)} » ? Ses données restent sur ta Station : tu le retrouves en le réinstallant.`))) return; fermer(k); const L = dockL(); if (L.includes(k)) { L.splice(L.indexOf(k), 1); save(); } try { await at.saveConfig({ modules: mods.filter((x) => x !== m) }); son("range"); } catch (_) { /* rien */ } };
  useEffect(() => {
    let vus = null; try { vus = JSON.parse(localStorage.getItem("nx-os-vus") || "null"); } catch (_) { vus = null; }
    const now = Date.now(), v = {};
    Object.entries(nouveaux).forEach(([k, x]) => { if (apps.includes(k) && x && now - (x.t || 0) < 7 * 864e5) v[k] = x; });
    if (Array.isArray(vus)) apps.forEach((k) => { if (!vus.includes(k) && k !== "station") v[k] = { t: now, m: 0 }; });
    try { localStorage.setItem("nx-os-vus", JSON.stringify(apps)); } catch (_) { /* rien */ }
    if (JSON.stringify(v) !== JSON.stringify(nouveaux)) garderNouveaux(v);
  }, [apps.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!tout) return undefined;
    const a = Object.keys(nouveaux).filter((k) => !nouveaux[k].m); if (!a.length) return undefined;
    setEnMat(a); const v = { ...nouveaux }; a.forEach((k) => { v[k] = { ...v[k], m: 1 }; }); garderNouveaux(v);
    const t = setTimeout(() => setEnMat([]), 2200); return () => clearTimeout(t);
  }, [tout]); // eslint-disable-line react-hooks/exhaustive-deps
  const leger = at.config?.depart === "leger"; const tousLesApps = apps.filter((k) => !FONDUS.has(k) && !(leger && !q && LEGER_CACHE.has(k)) && (!q || appLabel(k).toLowerCase().includes(q.toLowerCase()))).sort((a, b) => (nouveaux[b]?.t || 0) - (nouveaux[a]?.t || 0)); // les nouvelles en tête
  // téléphone : tirer du bas vers le haut ouvre le panneau ; on le redescend pour le fermer
  const toutEl = useRef(null);
  useEffect(() => { const T = toutEl.current; if (!T) return undefined; const tel = () => window.matchMedia("(max-width:760px),(max-width:1100px) and (pointer:coarse)").matches; let g = null; const P = () => T.querySelector(".tout-p");
    // le panneau suit le doigt : on bouge seulement lui (transform en ligne) et le voile, une fois par image,
    // sans variables CSS sur le conteneur (elles faisaient recalculer le style de toutes les cartouches à chaque mouvement)
    let raf = 0, cible = null, dernier = 0;
    const voile = () => T.querySelector(":scope > .tout-voile");
    const pose = (dy, h) => { cible = [Math.max(0, dy), h]; if (raf) return; raf = requestAnimationFrame(() => { raf = 0; if (!cible) return; const [y, hh] = cible; const p = P(); if (p) p.style.transform = `translate3d(0,${y}px,0)`; const v = voile(); if (v) v.style.opacity = Math.max(0, Math.min(1, 1 - y / hh)).toFixed(3); dernier = y; }); };
    const finG = (ouvre) => { cible = null; if (raf) { cancelAnimationFrame(raf); raf = 0; } const p = P(); const v = voile(); T.classList.remove("drag"); if (p) p.style.transform = ""; if (v) v.style.opacity = ""; dernier = 0; setTout(ouvre); g = null; };
    const ts = (e) => { if (!tel() || e.touches.length !== 1 || cartDrag.current?.on) return; const y = e.touches[0].clientY;
      if (T.classList.contains("on")) { const surPoi = e.target.closest(".tout-poi,.tout-hd"); const G = T.querySelector(".tout-g"); if (surPoi || (e.target.closest(".tout-g") && G.scrollTop <= 0)) g = { m: "ferme", y0: y, h: P().offsetHeight, actif: !!surPoi, lp: y, lt: Date.now() }; return; }
      // 28 déc. (Brichel : « la zone est trop petite ») : on glisse vers le haut depuis tout le bureau, le dock compris. Si le doigt est sur
      // quelque chose qui peut encore défiler, ça défile ; le bas de l'écran (le dock et ce qui est juste au-dessus) ouvre toujours les applis.
      const R0 = root.current, c0 = e.target; if (!R0?.contains(c0) || !c0.closest(".nxo-zone,.nxo-dockz") || R0.matches(".edit,.geste,.habille") || c0.closest(".nxo-plein,.nxo-fen,.at-ctx-wrap,.nxo-feuille,input,textarea,select,iframe,canvas,[contenteditable=true],.wg-nodrag")) return;
      if (y < window.innerHeight - 210) for (let n = c0; n && n !== R0; n = n.parentElement) { if (n.scrollHeight > n.clientHeight + 2 && n.scrollTop + n.clientHeight < n.scrollHeight - 2 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return; }
      g = { m: "ouvre", x0: e.touches[0].clientX, y0: y, h: 0, actif: false, lp: y, lt: Date.now() }; };
    const tm = (e) => { if (!g) return; const y = e.touches[0].clientY, d = y - g.y0;
      if (g.m === "ouvre") { if (!g.actif) { const dx = Math.abs(e.touches[0].clientX - g.x0); if (dragR.current?.on || dragR.current?.pret || e.touches.length > 1 || d > 12 || (dx > 12 && dx > -d)) { g = null; return; } if (d < -12 && -d > dx * 1.3) { clearTimeout(window.__nxLongT); if (appuiLong.current) { clearTimeout(appuiLong.current); appuiLong.current = 0; } g.y0 = y; g.actif = true; T.classList.add("drag"); g.h = P().offsetHeight || window.innerHeight * 0.8; } else return; } e.preventDefault(); pose(g.h + (y - g.y0), g.h); }
      else { if (!g.actif) { if (d > 8) { g.actif = true; T.classList.add("drag"); } else if (d < -4) { g = null; return; } else return; } e.preventDefault(); pose(d, g.h); }
      g.v = (y - g.lp) / Math.max(1, Date.now() - g.lt); g.lp = y; g.lt = Date.now(); };
    const te = () => { if (!g) return; if (!g.actif) { g = null; return; } const dy = cible ? cible[0] : dernier, v = g.v || 0; if (g.m === "ouvre") finG(v < -0.3 || (dy < g.h - 30 && v < 0.15)); else finG(!(v > 0.35 || dy > g.h * 0.28)); };
    window.addEventListener("touchstart", ts, { passive: true }); zonesTactiles(root.current).forEach((z) => z.addEventListener("touchmove", tm, { passive: false })); window.addEventListener("touchend", te); window.addEventListener("touchcancel", te);
    return () => { window.removeEventListener("touchstart", ts); zonesTactiles(root.current).forEach((z) => z.removeEventListener("touchmove", tm)); window.removeEventListener("touchend", te); window.removeEventListener("touchcancel", te); }; }, []);

  /* ---------- le dock ---------- */
  const dockEl = useRef(null);
  const [dockEd, setDockEd] = useState(false);
  const gestes = S.dockG !== false; // les quatre gestes, ou seulement ses propres applis (« Modifier le dock »)
  const L = dockL().filter((k) => !gestes || k !== "creations"); /* Publier est déjà dans le dock, en toutes lettres */ const m = gestes ? 0 : Math.ceil(L.length / 2);
  const ic0 = S.dock === "p" ? (estPc ? 40 : 44) : S.dock === "g" ? (estPc ? 60 : 56) : (estPc ? 48 : 50);
  // téléphone : le dock tient toujours dans l'écran (applis + Toutes les applis + Rei), sans couper Rei au bord
  const ic = estPc ? ic0 : Math.max(36, Math.min(ic0, Math.floor((window.innerWidth - 24 - 18 - 3 * 14) / ((gestes ? 4 : L.length) + 2)) - 8));
  const dockh = (gestes ? 104 : ic + 14 + 14 + 16) + (estPc ? 10 : 0);
  // 30 déc. (Brichel) : sur Windows, la barre des tâches passait sur le dock quand la fenêtre descend plus bas que la place libre de l'écran
  const [sousBarre, setSousBarre] = useState(0); useEffect(() => { const f = () => { const e = window.screen || {}, bas = (window.screenY || 0) + window.outerHeight - ((e.availTop || 0) + (e.availHeight || 0)); setSousBarre(estPc && e.availHeight && e.height - e.availHeight > 8 && bas > 4 && bas <= 90 ? Math.round(bas) : 0); }; f(); const t = setInterval(f, 4000); window.addEventListener("resize", f); return () => { clearInterval(t); window.removeEventListener("resize", f); }; }, [estPc]);
  const ouvertes = new Set(estPc ? fens.map((f) => f.k) : plein ? [plein.k] : []);
  const dockClic = (k, el) => { if (dockEl.current?.dataset.lp) return; setGeste(null); if (k === "tout") { son("clic"); setTout((t) => !t); return; }
    const f = fens.find((x) => x.k === k); if (f && estPc) { if (f.min) patchF(k, { min: false, z: ++zMax.current }); else if (f === devantF()) patchF(k, { min: true }); else devant(k); son("clic"); return; }
    if (el) { el.classList.remove("saute"); void el.offsetWidth; el.classList.add("saute"); } ouvrirApp(k); };
  const dockMenu = (e, k) => { e.preventDefault(); e.stopPropagation(); const i = L.indexOf(k), hors = apps.filter((a) => !L.includes(a)); const f = fens.find((x) => x.k === k);
    showMenu(e.clientX, e.clientY, [...(k && k !== "tout" ? [{ label: "Ouvrir", onClick: () => ouvrirApp(k) }, ...(f ? [{ label: "Côte à côte · à gauche", onClick: () => cote(k, "gauche") }, { label: "Côte à côte · à droite", onClick: () => cote(k, "droite") }, { label: "Fermer", onClick: () => fermer(k) }] : []), "-",
      ...(i > 0 ? [{ label: "Déplacer vers la gauche", onClick: () => { L.splice(i, 1); L.splice(i - 1, 0, k); save(); } }] : []), ...(i < L.length - 1 ? [{ label: "Déplacer vers la droite", onClick: () => { L.splice(i, 1); L.splice(i + 1, 0, k); save(); } }] : []), { label: "Retirer du dock", onClick: () => { L.splice(i, 1); save(); } }, "-"] : []),
      ...(hors.length ? [{ label: "Ajouter au dock", sub: hors.map((a) => ({ label: appLabel(a), onClick: () => { L.push(a); save(); son("pose"); } })) }] : []), { label: "Modifier le dock…", onClick: () => setDockEd(true) }], k && k !== "tout" ? appLabel(k) : "Le dock"); };
  // la loupe : les icônes voisines grossissent sous la souris, comme sur macOS
  const loupe = (e) => { if (!S.loupe || !pc() || estCalme()) return; dockEl.current.querySelectorAll(".nxo-dk").forEach((b) => { const r = b.getBoundingClientRect(), c = r.left + r.width / 2, dd = Math.abs(e.clientX - c), k = Math.max(0, 1 - dd / (ic * 2.6)); const s = ic * (1 + 0.55 * k * k); b.style.width = b.style.height = s + "px"; }); };
  const loupeOff = () => dockEl.current?.querySelectorAll(".nxo-dk").forEach((b) => { b.style.width = b.style.height = ""; });
  // glisser une icône du dock pour la ranger ailleurs
  const dkDrag = useRef(null);
  useEffect(() => { const dock = dockEl.current; if (!dock) return undefined;
    const down = (e) => { const b = e.target.closest(".nxo-dk"); if (!b || b.dataset.k === "tout" || e.button) return; dkDrag.current = { b, x0: e.clientX, on: false }; };
    const flip = (fn) => { const d = dkDrag.current; const Ls = [...dock.querySelectorAll(".nxo-dk")].filter((x) => x !== d.b), R = new Map(Ls.map((x) => [x, x.getBoundingClientRect().left])); const av = d.b.getBoundingClientRect().left; fn(); const ap = d.b.getBoundingClientRect().left; d.x0 += ap - av;
      Ls.forEach((x) => { const dl = R.get(x) - x.getBoundingClientRect().left; if (dl) { x.style.transition = "none"; x.style.transform = `translateX(${dl}px)`; requestAnimationFrame(() => { x.style.transition = "transform .22s cubic-bezier(.2,.8,.2,1)"; x.style.transform = ""; }); } }); };
    const mv = (e) => { const d = dkDrag.current; if (!d) return; if (!d.on) { if (Math.abs(e.clientX - d.x0) < 10) return; d.on = true; d.b.classList.add("nxo-dk-drag"); dock.classList.add("tri"); son("clic"); }
      d.b.style.transform = `translateX(${e.clientX - d.x0}px) translateY(-10px) scale(1.1)`;
      const Ls = [...dock.querySelectorAll(".nxo-dk")].filter((x) => x !== d.b && x.dataset.k !== "tout"); for (const o of Ls) { const r = o.getBoundingClientRect(), c = r.left + r.width / 2; const br = d.b.getBoundingClientRect(), bc = br.left + br.width / 2; if (Math.abs(e.clientX - c) < r.width * 0.35) { if (bc < c) flip(() => o.after(d.b)); else flip(() => o.before(d.b)); d.b.style.transform = `translateX(${e.clientX - d.x0}px) translateY(-10px) scale(1.1)`; break; } } };
    const up = () => { const d = dkDrag.current; dkDrag.current = null; if (!d || !d.on) return; dock.dataset.lp = 1; setTimeout(() => delete dock.dataset.lp, 60); dock.classList.remove("tri"); d.b.classList.remove("nxo-dk-drag"); d.b.style.transform = "";
      const k = pc() ? "dockP" : "dockT"; S[k] = [...dock.querySelectorAll(".nxo-dk")].map((x) => x.dataset.k).filter((x) => x !== "tout" && apps.includes(x)); save(); son("pose"); };
    let lp = 0; const tsd = (e) => { const t = e.touches[0], b = e.target.closest(".nxo-dk"); if (b) { b.classList.add("montre"); setTimeout(() => b.classList.remove("montre"), 1400); } clearTimeout(lp); lp = setTimeout(() => { dock.dataset.lp = 1; dockMenu({ preventDefault() {}, stopPropagation() {}, clientX: t.clientX, clientY: t.clientY - 40 }, b && b.dataset.k); setTimeout(() => delete dock.dataset.lp, 700); }, 500); };
    const tce = () => clearTimeout(lp);
    dock.addEventListener("pointerdown", down); window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); dock.addEventListener("touchstart", tsd, { passive: true }); ["touchend", "touchmove", "touchcancel"].forEach((k) => dock.addEventListener(k, tce, { passive: true }));
    return () => { dock.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); dock.removeEventListener("touchstart", tsd); ["touchend", "touchmove", "touchcancel"].forEach((k) => dock.removeEventListener(k, tce)); }; });

  /* ---------- le système : notifications, reprise, capture, raccourcis, Rei, accessibilité, gestes ---------- */
  const [tiroir, setTiroir] = useState(false); const setCapture = () => window.dispatchEvent(new CustomEvent("nx-feuille", { detail: {} }));
  const notifs = useNotifs();
  useBanniere(ouvrirApp); useReiPropose(at);
  useEffect(() => { appliquerAcces(S); }); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const f = (e) => { window.__nxClic = { x: e.clientX, y: e.clientY }; }; window.addEventListener("pointerdown", f, true); return () => window.removeEventListener("pointerdown", f, true); }, []);
  useEffect(() => { // les raccourcis de l'icône de l'appli (manifest) : ?capture=1, ?app=manuscrit
    try { const u = new URL(window.location.href); const c = u.searchParams.get("capture"), a = u.searchParams.get("app"); if (!c && !a) return undefined;
      const t = setTimeout(() => { if (c) setCapture(true); if (a) ouvrirApp(a); u.searchParams.delete("capture"); u.searchParams.delete("app"); window.history.replaceState(window.history.state, "", u.pathname + (u.search || "") + u.hash); }, 900); return () => clearTimeout(t); } catch (_) { return undefined; }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { // le bureau d'une œuvre : une page à elle, avec son tableau de bord, le Focus, des notes et Reprendre
    const f = (e) => { const oid = e.detail; const ex = S.pages.findIndex((p) => p.some((w2) => w2.t === "oeuvre" && w2.oid === oid && w2.bureau)); if (ex >= 0) { allerPage(ex); return; }
      S.pages.push([{ id: uid(), t: "oeuvre", s: "l", oid, bureau: true }, { id: uid(), t: "focus", s: "s" }, { id: uid(), t: "notes", s: "s" }, { id: uid(), t: "reprendre", s: "m" }]); save(); setTimeout(() => allerPage(S.pages.length - 1), 120); };
    window.addEventListener("nx-os-bureau-oeuvre", f); return () => window.removeEventListener("nx-os-bureau-oeuvre", f); });
  const repris = useRef(false);
  useEffect(() => { // reprendre exactement où j'étais : les fenêtres, leur place, l'appli en plein écran, la page du bureau
    if (repris.current) return; repris.current = true; if (S.reprendre === false) return; const ss = lireSession(); if (!ss || Date.now() - ss.at > 14 * 86400e3) return;
    setTimeout(() => {
      if (pc() && ss.fens?.length) { const ok = ss.fens.filter((f) => PAGES[f.k]); zMax.current = Math.max(zMax.current, ...ok.map((f) => f.z || 0)); setFens(ok.map((f) => ({ ...f, nait: true }))); }
      else if (!pc() && ss.plein && PAGES[ss.plein.k]) ouvrirApp(ss.plein.k, ss.plein.view);
      if (ss.page) setTimeout(() => allerPage(ss.page), 300);
    }, 60);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!repris.current) return undefined; const t = setTimeout(() => garderSession(fens, plein, pageI), 400); return () => clearTimeout(t); }, [fens, plein, pageI]);
  useGestesTel({ actif: !estPc && !!plein, onRetour: useCallback(() => fermerPlein(), []), onBureau: useCallback(() => fermerPlein(), []) }); // eslint-disable-line react-hooks/exhaustive-deps
  // glisser un élément de l'Atelier sur une appli du dock : l'Inbox le range, la Radio le joue, les autres l'ouvrent
  const dockDrop = (k, ids) => { const L2 = ids.map((id) => at.items.find((x) => x.id === id)).filter(Boolean); if (!L2.length) return;
    if (k === "inbox") { L2.forEach((it) => at.saveItem({ ...it, universe_id: null, fields: { ...(it.fields || {}), folder_id: null } })); notifier({ titre: L2.length > 1 ? `${L2.length} éléments dans l'Inbox` : `« ${L2[0].title || "Sans titre"} » dans l'Inbox`, silence: false }); return; }
    if (k === "radio" && radio?.play) { const u = L2[0].links?.find?.((x) => /youtu/.test(String(x?.url || x))) || L2[0].media?.find((m) => m.yt || /youtu/.test(m.url || ""))?.url; if (u) { radio.play({ id: "glisse-" + L2[0].id, url: String(u.url || u), title: L2[0].title }); return; } }
    ouvrirItem?.(L2[0].id); };

  /* ---------- le clavier ---------- */
  // pas de raccourcis clavier propres à Nexus OS (Brichel l'a préféré : aucun conflit avec ceux de l'ordinateur) ; seul Échap referme le panneau ouvert
  useEffect(() => { const k = (e) => {
      if (e.key === "Escape") { if (geste) setGeste(null); else if (creerOuv) setCreerOuv(null); else if (apercu) setApercu(false); else if (sortie) setSortie(null); else if (dossier) setDossier(null); else if (tout) setTout(false); else if (galerie) setGalerie(false); else if (dockEd) setDockEd(false); else if (edit) modifier(false); return; }
      // le mode raccourcis (Réglages › Ateliers), éteint par défaut : pour celles et ceux qui veulent Nexus OS comme un vrai ordinateur
      if (!S.raccourcis || e.target.closest?.("input,textarea,select,[contenteditable]") || e.altKey || !(e.ctrlKey || e.metaKey)) return;
      const t = e.key.toLowerCase();
      if (t === "k") { e.preventDefault(); onSearch?.(); }
      else if (e.shiftKey && t === "e") { e.preventDefault(); setApercu((a) => !a); }
      else if (e.shiftKey && t === "x") { e.preventDefault(); const f = devantF(); if (f) fermer(f.k); }
      else if (e.shiftKey && t === "n") { e.preventDefault(); setCreerOuv("choix"); }
      else if (e.shiftKey && t === "a") { e.preventDefault(); setTout((x) => !x); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); });

  /* ---------- la plaque : la fenêtre devant donne son nom à la barre du haut ---------- */
  const df = estPc ? [...fens].filter((f) => !f.min).sort((a, b) => b.z - a.z)[0] : null;
  const fenMenu = (k, el) => { const r = el.getBoundingClientRect(); showMenu(r.left, r.bottom + 6, [{ label: "Côte à côte · à gauche", onClick: () => cote(k, "gauche") }, { label: "Côte à côte · à droite", onClick: () => cote(k, "droite") }, { label: "Plein écran", onClick: () => patchF(k, { etat: "max" }) }, { label: "Taille normale", onClick: () => patchF(k, { etat: "normal" }) }, "-", { label: "Réduire", onClick: () => patchF(k, { min: true }) }, { label: "Détacher (nouvelle fenêtre ou autre écran)", onClick: () => { toScreen(urlIci("/atelier?app=" + encodeURIComponent(k))); fermer(k); } }, { label: "Lire à voix haute", onClick: () => lireAVoixHaute(document.querySelector(`[data-testid="nxos-fen-${k}"] .nxo-corps`)) }, { label: "Fermer", danger: true, onClick: () => fermer(k) }], appLabel(k)); };
  const marqueMenu = (el) => { const r = el.getBoundingClientRect(); son("clic"); showMenu(r.left, r.bottom + 6, [{ label: "Toutes les applis", onClick: () => setTout(true) }, { label: edit ? "Terminer" : "Modifier le bureau", onClick: () => modifier(!edit) }, { label: "Habiller le bureau", onClick: () => setHabille(true) }, { label: "Écran", sub: NIVEAUX.map(([k, l]) => ({ label: l, on: niveauDe(S) === k, onClick: () => mettreNiveau(k) })) }, { label: S.nu ? "Revenir aux widgets" : "Le fond d'écran seul", onClick: () => { S.nu = !S.nu; save(); } }, { label: "Réglages des Ateliers", onClick: () => ouvrirApp("settings", { name: "settings", sec: "nexusos" }) }, { label: "Installer comme une appli", onClick: installerAppli }, { label: "Nexus Shop", onClick: () => ouvrirApp("@shop") }, "-", { label: "Écran de veille", onClick: () => setVeille(true) }, { label: "Tout fermer", onClick: toutFermer }, { label: "Redémarrer Nexus OS", onClick: () => { toutFermer(); setBoot((b) => b + 1); } }, "-", { label: "Retour à ma Station", onClick: () => setSortie("station") }], "Nexus OS"); };

  /* ---------- le démarrage ---------- */
  const [boot, setBoot] = useState(splash ? 1 : 0);
  const [persoWg, setPersoWg] = useState(null);
  const [habille, setHabille] = useState(false); // habiller le bureau en direct
  useEffect(() => { const f = () => { toutFermer?.(); setHabille(true); }; window.addEventListener("nx-os-habiller", f); return () => window.removeEventListener("nx-os-habiller", f); });
  useEffect(() => { const f = (e) => { const x = trouve(e.detail); if (x) setPersoWg(x); }; window.addEventListener("nx-wg-perso", f); return () => window.removeEventListener("nx-wg-perso", f); }); // le widget Photo vide : « Toucher pour les choisir »
  useEffect(() => { if (!persoWg) return undefined; const k = (e) => { if (e.key === "Escape") { e.stopImmediatePropagation(); setPersoWg(null); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, [persoWg]);
  // 18 déc. : plus aucun cadre dans les applis (règle de la Station) : un bouton, une carte ou un champ cerné d'un trait
  // perd son trait et reçoit un fond léger à la place. Le même principe que pour les artefacts (public/modules/_nx/pont.js).
  useEffect(() => {
    // 18 déc. (fluidité) : on ne regarde plus tout le bureau à chaque changement, seulement ce qui vient d'apparaître dans une fenêtre, quand le navigateur respire
    const el = root.current; if (!el) return undefined; let att = 0; const file = new Set();
    const SEL = "button,div,article,section,label,li,input,select,textarea"; const CHOISI = '.on,.actif,.active,.sel,[aria-pressed="true"],[aria-selected="true"],[aria-checked="true"]';
    const un = (e) => {
      if (e.dataset.nxCadre) return; e.dataset.nxCadre = "1";
      if (e.closest("[contenteditable],.msb-stage,.b3,.msx-page,.nxo-garde-cadre") || /^(range|checkbox|radio|color)$/.test(e.type || "")) return;
      const cs = getComputedStyle(e); const b = parseFloat(cs.borderTopWidth) || 0, l = parseFloat(cs.borderLeftWidth) || 0;
      if (b < 1 || l < 1 || b > 2 || cs.borderTopStyle === "none" || cs.borderLeftStyle === "none" || cs.borderTopColor === "rgba(0, 0, 0, 0)") return;
      const fond = cs.backgroundColor; const vide = fond === "transparent" || /rgba\([^)]*,\s*0\)$/.test(fond);
      e.style.setProperty("border-color", "transparent", "important");
      if (e.tagName === "BUTTON") { if (vide || e.matches(CHOISI)) e.dataset.nxFond = "1"; } // 22 déc. : ce fond s'efface quand le bouton est choisi (règle dans nexusos.css)
      else if (vide) e.style.setProperty("background-color", "color-mix(in srgb, currentColor 6%, transparent)", "important"); };
    const passe = () => { att = 0; const L = [...file]; file.clear(); L.forEach((r) => { if (!r.isConnected) return; if (r.matches(SEL)) un(r); r.querySelectorAll(SEL).forEach(un); }); };
    const plus = (n) => { if (n.nodeType !== 1) return; if (n.closest(".nxo-corps")) file.add(n); else n.querySelectorAll?.(".nxo-corps").forEach((c) => file.add(c)); };
    const plan = () => { if (att) return; att = window.requestIdleCallback ? window.requestIdleCallback(passe, { timeout: 600 }) : setTimeout(passe, 300); };
    const mo = new MutationObserver((ms) => { let n = 0; for (const m of ms) for (const x of m.addedNodes) { plus(x); n++; } if (n && file.size) plan(); });
    mo.observe(el, { childList: true, subtree: true }); el.querySelectorAll(".nxo-corps").forEach((c) => file.add(c)); plan();
    return () => { mo.disconnect(); if (window.cancelIdleCallback) window.cancelIdleCallback(att); clearTimeout(att); };
  }, []);
  // la révélation : quand le splash s'efface, le bureau se lève en douceur (fond, barre, plaque, widgets un à un, dock)
  // la révélation douce du bureau : elle commence quand le splash de l'Atelier se dissout (il se monte derrière lui)
  const [attente, setAttente] = useState(() => !!document.documentElement.dataset.splash); // sous le splash : le bureau est prêt mais caché
  const [revele, setRevele] = useState(() => !document.documentElement.dataset.splash);
  // 29 déc. (Brichel : « je vais dans mon atelier et je ne vois rien ») : si le splash finissait juste avant que le bureau ne l'écoute, il restait caché
  // pour toujours. Le bureau vérifie maintenant lui-même, et se montre quoi qu'il arrive.
  useEffect(() => { let t = 0; const h = document.documentElement, t0 = Date.now(); if (!attente) { t = setTimeout(() => setRevele(false), 3200); return () => clearTimeout(t); }
    const voir = () => { if (!h.dataset.splash || Date.now() - t0 > 14000) setAttente(false); }; // le bureau est déjà là, sous le splash opaque : le splash se dissout dessus (un vrai fondu, sans creux)
    voir(); const mo = new MutationObserver(voir); mo.observe(h, { attributes: true, attributeFilter: ["data-splash"] }); t = setInterval(voir, 300); return () => { mo.disconnect(); clearInterval(t); }; }, [attente]);
  const [veille, setVeille] = useState(false);

  // Rei vit dans le dock (plus de doublon en bas à droite) ; par elle, on appelle les autres selon la question
  const questRei = useQuest("rei", "atelier", true, false);
  // celle du lieu passe devant : Inès dans C.S.C, Mina dans Voyage, Rei ailleurs (26 déc., Brichel)
  const devantApp = plein ? (typeof plein.view?.name === "string" ? plein.view.name : plein.k) : ([...fens].filter((x) => !x.min).sort((x, y) => (y.z || 0) - (x.z || 0))[0]?.k || "");
  // ceux qui sont avec toi savent dans quelle appli tu es ; rien ne s'ouvre chez eux (28 déc., Brichel). Seules ces applis se disent : jamais l'argent, les messages ou les réglages.
  const seDit = SE_DIT[devantApp] || ""; useEffect(() => { cp.maj({ appli: seDit }); return () => cp.maj({ appli: "" }); }, [seDit]);
  const chef = filleDe(geste === "publier" && partage ? "promouvoir" : geste, devantApp); useEffect(() => { cp.maj({ chef }); document.documentElement.dataset.nxGeste = geste || ""; return () => { document.documentElement.dataset.nxGeste = ""; }; }, [chef, geste]);
  const [bunnyOuvert, setBunnyOuvert] = useState(false); const avant = useAvant(); const { ouvert: chat, mode: modeB, lieux: lieuxB, neufs } = useCp(); const enMsg = modeB === "messages" && lieuxB.length > 0; // le portrait mis en avant : une des filles, ou la personne avec qui l'on parle
  useEffect(() => { const t = setInterval(() => setBunnyOuvert(!!document.querySelector("[data-testid=eqa-bulle],[data-testid=equipe-choix],[data-testid=pont-eq-bulle],[data-testid=contacter]")), 600); return () => clearInterval(t); }, []);
  // la mise en veille : après un moment sans bouger (Réglages › Ateliers, 5 minutes par défaut), l'écran de veille et son horloge
  // jamais pendant une vidéo qui joue, un plein écran ou le Focus ; un geste ramène le bureau
  const delaiVeille = S.veille ?? 5;
  useEffect(() => { if (!delaiVeille || veille || focusMode) return undefined; let tm = 0;
    const arme = () => { clearTimeout(tm); tm = setTimeout(() => { const joue = [...document.querySelectorAll("video")].some((v) => !v.paused) || !!document.fullscreenElement || document.hidden; if (joue) arme(); else setVeille(true); }, delaiVeille * 60000); };
    const ev = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart"]; ev.forEach((e) => window.addEventListener(e, arme, { passive: true })); arme();
    return () => { clearTimeout(tm); ev.forEach((e) => window.removeEventListener(e, arme)); }; }, [delaiVeille, veille, focusMode]);
  useEffect(() => { const f = () => setVeille(true); window.addEventListener("nx-veille", f); return () => window.removeEventListener("nx-veille", f); }, []);
  // la page sait que Nexus OS est là (classe sur <html>) : remplace « body:has(.nxos.on) », qui faisait recalculer toute la page au moindre changement
  useEffect(() => { const h = document.documentElement; h.classList.add("nxos-actif"); return () => h.classList.remove("nxos-actif"); }, []);
  // 20 déc. (gestes fluides) : l'heure se met à jour toute seule (<Montre />) ; avant, elle redessinait tout Nexus OS chaque seconde,
  // ce qui faisait un à-coup régulier pendant les gestes. Ici, un simple battement toutes les 5 minutes (la mise en page selon le moment)
  const [, setBattement] = useState(0);
  useEffect(() => { const i = setInterval(() => setBattement((x) => x + 1), 300000); return () => clearInterval(i); }, []);
  // 20 déc. (tablette) : Safari et les navigateurs d'iPad passent par les fonctions « webkit » ; le bouton n'apparaît que si l'appareil sait le faire (pas sur iPhone)
  const fsEl = () => (typeof document !== "undefined" ? document.fullscreenElement || document.webkitFullscreenElement : null);
  const fsOk = typeof document !== "undefined" && !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  const [fs, setFs] = useState(() => !!fsEl());
  useEffect(() => { const h = () => setFs(!!fsEl()); document.addEventListener("fullscreenchange", h); document.addEventListener("webkitfullscreenchange", h); return () => { document.removeEventListener("fullscreenchange", h); document.removeEventListener("webkitfullscreenchange", h); }; }, []);
  // déjà en plein écran quand la Station est ouverte depuis l'écran d'accueil (application) : pas de bouton
  const appli = typeof window !== "undefined" && (window.navigator.standalone === true || window.matchMedia?.("(display-mode: standalone)").matches);
  const [reiFs, setReiFs] = useState(false); // Chrome ou Firefox sur iPad : la page ne peut pas passer en plein écran, Rei explique comment faire
  const plein_ = () => { const d = document, e = d.documentElement; if (!fsOk) { son("clic"); setReiFs(true); return; } try { if (fsEl()) (d.exitFullscreen || d.webkitExitFullscreen)?.call(d); else { const r = (e.requestFullscreen || e.webkitRequestFullscreen)?.call(e); r?.catch?.(() => {}); } } catch (_) { /* rien */ } };
  // ton image de fond : réduite à 2000 px ; sa couleur dominante devient l'accent (comme Nothing)
  const etroit = useEtroit();
  const idxFond = useIndexFond(S.imgs?.length || 0, S.imgTour);
  const fondC = (etroit && S.imgP) ? { src: S.imgP, acc: S.accP } : S.imgs?.length ? S.imgs[idxFond % S.imgs.length] : S.img ? { src: S.img, acc: S.acc } : null;
  const accC = S.accPerso || fondC?.acc || "";
  // 19 déc. (Brichel) : la couleur d'accent du profil vaut pour toutes les applis (Alexandrie, Arcade, Radio…), pas seulement pour le bureau
  useEffect(() => {
    let st = document.getElementById("nx-acc-perso");
    if (!accC) { st?.remove(); return undefined; }
    if (!st) { st = document.createElement("style"); st.id = "nx-acc-perso"; document.head.appendChild(st); }
    st.textContent = `:root{--brand:${accC}!important;--brand-2:color-mix(in srgb,${accC} 78%,#fff)!important}`;
    return undefined;
  }, [accC]);
  useEffect(() => () => { document.getElementById("nx-acc-perso")?.remove(); }, []);
  const fImg = useRef(null);
  const cibleImg = useRef("d");
  // 19 déc. (Brichel) : les fonds se choisissent dans ta galerie, comme toute image (SteamGridDB et tes fichiers y passent)
  const [pickImg, setPickImg] = useState(null);
  useEffect(() => { const f = (e) => { cibleImg.current = e.detail?.cible || "d"; setPickImg({ cible: cibleImg.current }); }; window.addEventListener("nx-os-image", f); return () => window.removeEventListener("nx-os-image", f); }, []);
  const pickFini = (C) => { const c = pickImg?.cible; setPickImg(null); if (!C?.length) return;
    if (c === "cart") { if (cartK.current) { S.cart = S.cart || {}; S.cart[cartK.current] = C[0].src; save(); son("pose"); } return; }
    if (c === "ajout") { S.imgs = S.imgs || []; C.forEach((x) => { if (S.imgs.length < 8 && !S.imgs.some((y) => y.src === x.src)) S.imgs.push({ src: x.src, acc: "" }); }); save(); return; }
    if (c === "p") { S.imgP = C[0].src; S.accP = ""; } else { S.img = C[0].src; S.acc = ""; S.imgW = C[0].w || 0; S.imgPetite = !!C[0].w && C[0].w < 1600; S.imgs = []; }
    save(); };
  useEffect(() => { const f = (e) => { const d = e.detail || {}; if (d.simple !== undefined) { S.simple = !!d.simple; S.nu = false; if (Object.keys(d).length === 1) { save(); return; } } if (d.reset) { S.pages = PAGES_DEF(); S.dockP = null; S.dockT = null; S.tdos = []; S.cart = {}; } else { FUSION.forEach((k) => { if (Array.isArray(d[k]) && Array.isArray(S[k])) { const garde = new Set(d[k].map((x) => x?.id)); const parti = S[k].filter((x) => x?.id && !garde.has(x.id)).map((x) => x.id); if (parti.length) S.gone = [...(S.gone || []), ...parti].slice(-3000); } }); const { aPoser, ...reste } = d; Object.assign(S, reste);
    // les widgets qu'un profil apporte : la première page où il y a la place, sinon une page de plus ; les tiens ne bougent pas
    (aPoser || []).forEach((x) => { let i = S.pages.findIndex((pg) => (pc() ? !layoutPcDe([...pg, x]).trop.length : !tropDe([...pg, x]).length)); if (i < 0) { S.pages.push([]); i = S.pages.length - 1; } S.pages[i].push(x); }); } save(); }; window.addEventListener("nx-os-set", f); return () => window.removeEventListener("nx-os-set", f); }); // les Réglages de l'Atelier › Nexus OS
  // une image de fond : réduite (2000 px, 1600 dans une collection) ; sa couleur dominante, assombrie pour rester lisible sous du blanc, devient l'accent
  const lireFond = (f, max) => new Promise((ok) => { const r = new FileReader(); r.onerror = () => ok(null); r.onload = () => { const im = new Image(); im.onerror = () => ok(null); im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = im.width * k; c.height = im.height * k; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    const s2 = document.createElement("canvas"); s2.width = s2.height = 24; const sx = s2.getContext("2d"); sx.drawImage(im, 0, 0, 24, 24); const dd = sx.getImageData(0, 0, 24, 24).data; let best = [226, 69, 58], bs = 0; for (let i = 0; i < dd.length; i += 4) { const rr = dd[i], gg = dd[i + 1], bb = dd[i + 2], mx = Math.max(rr, gg, bb), mn = Math.min(rr, gg, bb), sat = mx ? (mx - mn) / mx : 0, sc = sat * (mx / 255); if (sc > bs && mx > 60) { bs = sc; best = [rr, gg, bb]; } }
    const lum = (q) => (0.2126 * q[0] + 0.7152 * q[1] + 0.0722 * q[2]) / 255; for (let n = 0; n < 12 && lum(best) > 0.42; n++) best = best.map((v) => Math.round(v * 0.86));
    ok({ src: c.toDataURL("image/jpeg", 0.84), acc: `rgb(${best.join(",")})`, w: Math.max(im.width, im.height) }); }; im.src = r.result; }; r.readAsDataURL(f); });
  const onImg = async (e) => { const files = [...e.target.files]; e.target.value = ""; if (!files.length) return; const cible = cibleImg.current;
    if (cible === "ajout") { S.imgs = S.imgs || []; for (const f of files.slice(0, 8 - S.imgs.length)) { const x = await lireFond(f, 1600); if (x) { S.imgs.push(x); save(); } } return; }
    const x = await lireFond(files[0], 2000); if (!x) return;
    if (cible === "p") { S.imgP = x.src; S.accP = x.acc; } else { S.img = x.src; S.acc = x.acc; S.imgW = x.w; S.imgPetite = x.w < 1600; S.imgs = []; }
    save(); };

  const rendWg = (wg, style) => { const T = WIDGETS[wg.t]; if (!T) return null; let sz = wg.s; if (!T.z.includes(sz)) sz = T.z[0]; const sp = span(wg) || [2, 2]; const C = T.C;
                  return (
                    <div key={wg.id} className={"wg" + (wg.fond && fondGenerique(wg) ? " wg-img" : "")} data-id={wg.id} data-t={wg.t} style={style || { gridColumn: `span ${sp[0]}`, gridRow: `span ${sp[1]}` }} tabIndex={0} aria-label={T.n}
                      onPointerDown={(e) => onWgDown(e, wg)} onContextMenu={(e) => wgMenu(e, wg)}
                      onClick={(e) => { if (edit || e.target.closest("button,textarea,input,form,a,[data-stop]")) return; if (wg.t === "cart") return ouvrirApp(wg.k); if (wg.t === "dossier") return setDossier({ nom: wg.nom, apps: wg.apps, wg }); if (T.app && apps.includes(T.app)) { son("clic"); ouvrirApp(T.app); } }}>
                      {wg.fond && fondGenerique(wg) && <FondHorloge w={wg} />}
                      <WgSafe C={C} s={sz} w={wg} D={D} n={T.n} />
                      <div className="w-ed"><button onClick={() => retirer(wg.id)} aria-label="Retirer">✕</button>{(T.perso || T.vars || porteFond(wg)) && <button onClick={() => setPersoWg(wg)} aria-label="Personnaliser" data-testid={`wg-perso-${wg.t}`}>✎</button>}{zDe(wg).length > 1 && <button onClick={() => { const z = zDe(wg).filter((x) => pc() || x !== "xl"); const [KX, KY] = cleP(), P = layoutPcDe(unSeul() ? S.pages.flat() : S.pages[pageDe(wg.id)]).pos[wg.id]; wg.s = z[(z.indexOf(wg.s) + 1) % z.length]; poserSur(wg, pageDe(wg.id), P ? P[0] : wg[KX] || 0, P ? P[1] : wg[KY] || 0); son("pose"); save(); }} aria-label="Changer la taille">{SZN[sz]}</button>}</div>
                      {estPc && edit && zDe(wg).length > 1 && <span className="w-coin" onPointerDown={(e) => onTailleDown(e, wg)} role="slider" aria-label="Tirer pour changer la taille" aria-valuetext={SZN[sz]} />}
                    </div>); };
  const D = { at, radio, pseudo, apps, ouvrirApp, ouvrirVue, S, save, edit, onSearch, bureauAjout, setDossier, dosMenu, pret, versGeste };
  const cellSt = { "--cols": grille.cols, "--cellw": grille.cell + "px", "--cell": grille.cell + "px", "--gap": grille.gap + "px" };
  const iconeDe = (k, size) => (k === "station" ? <RefIcon r="ic:at-quitter" fallback="home" size={size} /> : <RefIcon r={k} size={size} fallback="home" />);
  // le Nexus Shop s'ouvre en fenêtre, comme les autres applis (le même Shop, aux couleurs du thème)
  const corps = (k, view) => (k === "@shop" ? <Suspense fallback={<Attente />}><ShopFen fenetre onFermer={() => fermer(k)} /></Suspense>
    : k === "@galerie" ? <Suspense fallback={<Attente />}><GalerieFen D={D} /></Suspense> : k === "@web" ? <Suspense fallback={<Attente />}><NavFen at={at} /></Suspense>
    : renderPage(view, k, (v) => ouvrirVue(v, k)));
  const Gs = (g) => <button key={g} className={"nxo-gs" + (g === "creer" ? " cr" : "") + (geste === g ? " on" : "")} onClick={() => { if (window.__nxLong) { window.__nxLong = false; return; } ouvrirGeste(g); }} {...(g === "creer" ? { onPointerDown: () => { clearTimeout(window.__nxLongT); window.__nxLong = false; window.__nxLongT = setTimeout(() => { window.__nxLong = true; setCapture(true); }, 550); }, onPointerUp: () => clearTimeout(window.__nxLongT), onPointerLeave: () => clearTimeout(window.__nxLongT), onPointerCancel: () => clearTimeout(window.__nxLongT), onContextMenu: (e) => { e.preventDefault(); e.stopPropagation(); } } : {})} aria-expanded={geste === g} aria-label={GESTES[g]} data-testid={`nxos-dock-geste-${g}`}><NxIcon name={GS_IC[g][0]} size={22}>{GS_IC[g][1]}</NxIcon><span className="gs-nom">{GS_COURT[g] || GESTES[g]}</span></button>;
  const carteTout = (k, i) => <Cartouche key={k} k={k} i={i} S={S} pret={pret} cible={cible === k} neuf={!!nouveaux[k]} mat={enMat.includes(k)} onClick={() => { if (cartDrag.current?.on) return; son("clic"); appVue(k); ouvrirApp(k); }} onPointerDown={(e) => onCartDown(e, k)} onContextMenu={(e) => cartMenu(e, k)} />;
  // les noms du dock ne se touchent jamais : on mesure (police du thème, taille du texte, prénom affiché), on serre, et en dernier on garde les icônes
  useLayoutEffect(() => { const d = dockEl.current; if (!d || !gestes || typeof ResizeObserver === "undefined") return undefined; let r = 0;
    const tient = () => [...d.querySelectorAll("button:not(.gens)>.gs-nom")].every((n) => n.offsetWidth + 5 <= n.parentElement.clientWidth) && d.scrollWidth <= d.clientWidth + 1;
    const f = () => { d.classList.remove("serre", "muet"); if (tient()) return; d.classList.add("serre"); if (!tient()) d.classList.add("muet"); };
    f(); const o = new ResizeObserver(() => { cancelAnimationFrame(r); r = requestAnimationFrame(f); }); o.observe(d.parentElement); d.querySelectorAll(".gs-nom").forEach((n) => o.observe(n)); document.fonts?.ready.then(f).catch(() => {});
    return () => { cancelAnimationFrame(r); o.disconnect(); }; }, [gestes, estPc, enMsg]); // eslint-disable-line react-hooks/exhaustive-deps
  const pause = (k) => (PAGES[k]?.module && etats?.[PAGES[k].module]) || null;
  return (
    <div ref={root} className={"nxos on mise-" + mise + (habille ? " habille" : "") + (S.plq ? " plq" : "") + (S.nu ? " nu" : "") + (revele ? " revele" : "") + (geste ? " geste" : "") + (attente ? " attente" : "") + (edit ? " edit" : "") + (S.img ? "" : "")} data-t={fondC ? "image" : "station"} data-ct={S.cartT || "p"} style={{ "--dockh": dockh + sousBarre + "px", "--barre": sousBarre + "px", ...(accC ? { "--acc": accC } : {}) }} onContextMenu={bureauMenu} data-testid="nexus-os">
      <div className="nxo-fond" key={fondC?.src?.slice(-40) || "t"} style={fondC ? { backgroundImage: `url(${fondC.src})` } : undefined}>{fondC && <FondVideo src={(S.galerie || []).find((x) => x.src === fondC.src)?.vid} />}</div>
      <header className="nxo-haut">
        <button className="nxo-marque" onClick={(e) => marqueMenu(e.currentTarget)} aria-haspopup="menu" data-testid="nxos-marque"><i />NEXUS OS</button>
        <button className="appnom" onClick={(e) => df && fenMenu(df.k, e.currentTarget)}>{df ? appLabel(df.k) : "Bureau"}</button>
        <Escouade bureau />
        <span className="nxo-esp" />
        {!gestes && <button className="h-creer" onClick={(e) => { if (window.__nxLong) { window.__nxLong = false; return; } creerMenu(e.currentTarget); }} onPointerDown={() => { clearTimeout(window.__nxLongT); window.__nxLongT = setTimeout(() => { window.__nxLong = true; setCapture(true); }, 550); }} onPointerUp={() => clearTimeout(window.__nxLongT)} onPointerLeave={() => clearTimeout(window.__nxLongT)} aria-haspopup="menu" data-testid="nxos-creer"><IoAdd size={16} /><span>Créer</span></button>}
        <button className="h-rech" onClick={onSearch} data-testid="nxos-recherche"><IoSearch size={15} /><span>Rechercher</span></button>
        {edit && <button onClick={() => { son("clic"); setGalerie(true); }} data-testid="nxos-ajout-widget">+ Widget</button>}{edit && <button onClick={() => { son("clic"); setHabille(true); }} data-testid="nxos-habiller-btn">Habiller</button>}
        <button className={"h-mod" + (edit ? " on" : "")} onClick={() => modifier(!edit)} data-testid="nxos-modifier" aria-label={edit ? "Terminé" : "Modifier le bureau"}>{!edit && <IoCreateOutline className="h-mod-ic" size={18} aria-hidden="true" />}<span className="h-mod-t">{edit ? "Terminé" : "Modifier"}</span></button>
        {estPc && fens.filter((f) => !f.min).length > 1 && <button className={"h-ic h-apercu" + (apercu ? " on" : "")} onClick={() => { son("clic"); setApercu((a) => !a); }} title="Toutes les fenêtres" aria-label="Toutes les fenêtres" data-testid="nxos-apercu"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="8" height="7" /><rect x="13" y="4" width="8" height="7" /><rect x="3" y="13" width="8" height="7" /><rect x="13" y="13" width="8" height="7" /></svg></button>}
        <span className="h-date"><Montre f="dateCourte" /></span>
        <button className="h-heure bt" onClick={() => setTiroir((x) => !x)} title="Notifications" aria-label={`Notifications${notifs.nonLus ? ", " + notifs.nonLus + " nouvelles" : ""}`} data-testid="nxos-heure">{notifs.calme && <span className="lune" aria-hidden="true">☾</span>}<Montre />{notifs.nonLus > 0 && <span className="pt pt-heure">{notifs.nonLus > 9 ? "9+" : notifs.nonLus}</span>}</button>
        {/* 19 déc. (Brichel) : une vraie cloche, à côté de l'heure (l'heure ouvre toujours le même tiroir) */}
        <button className="h-cloche bt" onClick={() => setTiroir((x) => !x)} title="Notifications" aria-label={`Notifications${notifs.nonLus ? ", " + notifs.nonLus + " nouvelles" : ""}`} data-testid="nxos-cloche"><IoNotificationsOutline size={18} />{notifs.nonLus > 0 && <span className="pt">{notifs.nonLus > 9 ? "9+" : notifs.nonLus}</span>}</button>
        <span className="h-tools">
          {radioMini}
          <span className="h-son"><SoundBtn /></span>
          <span className="h-theme"><ThemeBtn /></span>
          <button className="h-ic h-opt h-calme" onClick={() => setVeille(true)} title="Mettre en veille" aria-label="Mettre en veille" data-testid="nxos-veille"><svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></svg></button>
          <span className="h-opt"><TextSizeButton className="h-ic" /></span>
          {!appli && (fsOk || w >= 700) && <button className="h-ic h-opt h-fs" onClick={plein_} title={fs ? "Quitter le plein écran" : "Plein écran"} aria-label="Plein écran">{fs ? <IoContractOutline /> : <IoExpandOutline />}</button>}
          <button className="h-ic" onClick={() => setSortie("station")} title="Retour à ta Station" aria-label="Retour à ta Station" data-testid="nxos-station"><IoExitOutline /></button>
        </span>
      </header>
      <div className="nxo-zone">
        {mise === "epure" && <div className="nxo-epure"><b className="nxo-dot"><Montre /></b><small><Montre f="dateLongue" /></small>
          <button className="nxo-epure-c" onClick={(e) => creerMenu(e.currentTarget)}><IoAdd size={16} />Créer</button></div>}
        {mise === "grille" && <div className="nxo-grilleapps" data-testid="nxos-grilleapps">{apps.map((k, i) => (
          <Cartouche key={k} k={k} i={i} S={S} pret={pret} onClick={() => { son("clic"); appVue(k); ouvrirApp(k); }} onContextMenu={(e) => cartMenu(e, k)} />))}</div>}
        <MotsBureau S={S} save={save} son={son} />
        {S.simple && <div className="nxo-simple" data-testid="nxos-simple">{Object.keys(GESTES).map((g, i) => <button key={g} style={{ "--i": i }} onClick={() => ouvrirGeste(g)} data-testid={`nxos-simple-${g}`}><NxIcon name={GS_IC[g][0]}>{GS_IC[g][1]}</NxIcon><b>{g === "voyage" ? "Voyager" : g === "comptes" ? GS_COURT[g] : GESTES[g]}</b></button>)}</div>}
        <div className="nxo-plaque" ref={plaqueEl} hidden={S.simple || mise === "epure" || mise === "grille"}>
          {estPc && (S.pcMulti !== false) ? <>
          {/* 19 déc. (Brichel : « des pages comme sur téléphone ») : sur PC aussi, les bureaux glissent d'une page à l'autre ;
              chaque page garde la grille aimantée du PC (tout l'écran, rien de coupé) */}
          {pageI < S.pages.length - 1 && <button className="nxo-suite d" onClick={() => allerPage(pageI + 1)} aria-label="Page suivante" />}
          {pageI > 0 && <button className="nxo-suite g" onClick={() => allerPage(pageI - 1)} aria-label="Page précédente" />}
          <div className="nxo-pages nxo-pages-pc" ref={pagesEl} style={cellSt} onScroll={onPagesScroll} data-testid="nxos-bureau-pc"
            onWheel={(e) => { if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || e.target.closest(".wg")) return; const now = Date.now(); if (now - (molette.current || 0) < 650 || Math.abs(e.deltaY) < 12) return; molette.current = now; allerPage(pageI + (e.deltaY > 0 ? 1 : -1)); }}>
            {S.pages.map((p, pi) => { const Lp = layoutPcDe(p); return (
              <div className="nxo-page" key={pi} data-p={pi}><div className="nxo-bureau" style={{ "--rows": Lp.rows }}><div className="nxo-bureau-g" ref={pi === pageI ? bureauEl : null}>
                {p.map((wg) => { const P = Lp.pos[wg.id]; return P ? rendWg(wg, { gridColumn: `${P[0] + 1} / span ${P[2]}`, gridRow: `${P[1] + 1} / span ${P[3]}` }) : null; })}
                {pi === pageI && <i className="nxo-cible" ref={cibleEl} hidden aria-hidden="true" />}
              </div></div></div>); })}
          </div></> : estPc ? (() => { const Lp = layoutPcDe(S.pages.flat()); return (
            <div className="nxo-bureau" style={{ ...cellSt, "--rows": Lp.rows }} data-testid="nxos-bureau-pc"><div className="nxo-bureau-g" ref={bureauEl}>
              {S.pages.flat().map((wg) => { const P = Lp.pos[wg.id]; return P ? rendWg(wg, { gridColumn: `${P[0] + 1} / span ${P[2]}`, gridRow: `${P[1] + 1} / span ${P[3]}` }) : null; })}
              <i className="nxo-cible" ref={cibleEl} hidden aria-hidden="true" />
            </div>{Lp.rows > grille.rows && <button className="nxo-bureau-plus" onClick={(e) => { const b = e.currentTarget.parentElement; b.scrollBy({ top: b.clientHeight * 0.8, behavior: "smooth" }); }} data-testid="nxos-bureau-plus">▾ Encore des widgets plus bas</button>}</div>); })() : <>
          {pageI < S.pages.length - 1 && <button className="nxo-suite d" onClick={() => allerPage(pageI + 1)} aria-label="Page suivante" />}
          {pageI > 0 && <button className="nxo-suite g" onClick={() => allerPage(pageI - 1)} aria-label="Page précédente" />}
          <div className="nxo-pages" ref={pagesEl} style={cellSt} onScroll={onPagesScroll}>
            {S.pages.map((p, pi) => { const Lp = layoutPcDe(p); return (
              <div className="nxo-page" key={pi} data-p={pi}><div className="nxo-bureau-g nxo-tel" style={{ "--rows": Math.max(Lp.rows, grille.rows) }}>
                {p.map((wg) => { const P = Lp.pos[wg.id]; return P ? rendWg(wg, { gridColumn: `${P[0] + 1} / span ${P[2]}`, gridRow: `${P[1] + 1} / span ${P[3]}` }) : null; })}
              </div></div>); })}
          </div></>}
        </div>
        <div className="nxo-points" hidden={S.simple || (estPc && !(S.pcMulti !== false)) || mise === "epure" || mise === "grille"}>{S.pages.map((_, i) => <button key={i} data-pt={i} data-n={i + 1} className={i === pageI ? "on" : ""} onClick={() => allerPage(i)} aria-label={`Page ${i + 1}`} />)}{edit && (sansLimite || S.pages.length < 12) && <button className="nxo-plus" onClick={() => { S.pages.push([]); save(); setTimeout(() => allerPage(S.pages.length - 1), 50); }} aria-label="Ajouter une page">+</button>}{edit && S.pages.length > 1 && <button className="nxo-plus nxo-moins" onClick={() => supprimerPage(pageI)} title={(S.pages[pageI] || []).length ? `Supprimer cette page et ses ${(S.pages[pageI] || []).length} widgets` : "Supprimer cette page"} aria-label="Supprimer cette page" data-testid="nxos-page-moins">−</button>}</div>
      </div>

      {estPc && <div className={"nx-fenetres" + (apercu ? " apercu" : "")} onPointerDown={(e) => { if (apercu && e.target === e.currentTarget) setApercu(false); }}>{(() => { const G = apercu ? grilleApercu() : {}; return fens.map((f) => <Fenetre key={f.k} grille={G[f.k]} choisir={() => { setApercu(false); devant(f.k); son("clic"); }} f={f} df={df} espace={espace} patchF={patchF} devant={devant} fermer={fermer} cote={cote} fenMenu={fenMenu} son={son} titre={appLabel(f.k)}>{pause(f.k) ? renderPage({ name: "@pause", k: f.k }, f.k) : corps(f.k, f.view)}</Fenetre>); })()}</div>}
      {!estPc && plein && <div className="nxo-plein on" data-testid="nxos-plein"><div className="nxo-titre"><button className="nxo-retour" onClick={fermerPlein} data-testid="nxos-retour"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg>Bureau</button><b>{appLabel(plein.k)}</b><button className="nxo-nb" onClick={() => { son("clic"); setVoirOuv((o) => !o); }} aria-expanded={voirOuv} aria-label={`Applis ouvertes : ${recents.length}`} data-testid="nxos-ouvertes"><i>{recents.length}</i></button></div><div className="nxo-corps at-main" key={plein.k /* 22 déc. : chaque appli s'ouvre en haut (elle gardait le défilement de la précédente) */}>{pause(plein.k) ? renderPage({ name: "@pause", k: plein.k }, plein.k) : corps(plein.k, plein.view)}</div>
        {voirOuv && <div className="nxo-ouv" onClick={(e) => { if (e.target === e.currentTarget) setVoirOuv(false); }} data-testid="nxos-ouvertes-liste"><div className="ouv-p" role="dialog" aria-label="Applis ouvertes">
          <header className="ouv-h"><b>Applis ouvertes</b><button onClick={() => { son("ferme"); setRecents([]); setVoirOuv(false); fermerPlein(); }} data-testid="nxos-tout-fermer">Tout fermer</button></header>
          <div className="ouv-g">{[plein.k, ...recents.filter((k) => k !== plein.k)].map((k, i) => <div key={k} className={"ouv-c" + (k === plein.k ? " ici" : "")} style={{ "--i": i }}><button className="ouv-go" onClick={() => { setVoirOuv(false); if (k !== plein.k) { son("ouvre"); setPlein({ k, view: { name: k } }); } }} data-testid={`nxos-aller-${k}`}><span className="ouv-ic">{iconeDe(k, 40)}</span><b>{appLabel(k)}</b><small>{k === plein.k ? "À l'écran" : "Ouvrir"}</small></button><button className="ouv-x" onClick={() => fermerRecent(k)} aria-label={"Fermer " + appLabel(k)} data-testid={`nxos-fermer-${k}`}><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg></button></div>)}</div>
        </div></div>}</div>}

      <div ref={toutEl} className={"nxo-tout" + (tout ? " on" : "")} aria-hidden={!tout} onClick={(e) => { if (!e.target.closest(".tout-p")) setTout(false); }} data-testid="nxos-tout"><i className="tout-voile" aria-hidden="true" />
        <div className="tout-p">
          <button className="tout-poi" aria-label="Fermer le panneau" onClick={() => setTout(false)} />
          <div className="tout-hd"><b>Toutes les applis</b><small>{apps.length} CARTOUCHE{apps.length > 1 ? "S" : ""}</small><input className="tout-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher une appli" aria-label="Chercher une appli" /><button className="tout-shop" onClick={() => ouvrirApp("@shop")} data-testid="nxos-tout-shop">Nexus Shop</button></div>
          <div className={"tout-g" + (S.cartT === "g" || q ? "" : " rayons")}>
            {S.cartT === "g" || q ? <>{!q && tdos.map((d, i) => (
              <button key={d.id} className={"dos-t" + (cible === "d:" + d.id ? " cible" : "")} data-tdos={d.id} style={{ "--i": i }} onClick={() => setDossier({ nom: d.nom, apps: d.apps, td: d })} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); showMenu(e.clientX, e.clientY, [{ label: "Ouvrir", onClick: () => setDossier({ nom: d.nom, apps: d.apps, td: d }) }, { label: "Modifier…", onClick: () => dosMenu(d, e.clientX, e.clientY) }, { label: "Mettre sur le bureau", onClick: () => bureauAjout({ t: "dossier", nom: d.nom, apps: d.apps.slice(), s: "m" }) }, { label: "Défaire le dossier", danger: true, onClick: () => { S.tdos = tdos.filter((x) => x !== d); save(); } }], d.nom); }} aria-label={"Dossier " + d.nom}>
                <Eventail apps={d.apps} S={S} pret={pret} /><b>{d.nom}</b><small>{d.apps.length} cartouche{d.apps.length > 1 ? "s" : ""}</small></button>))}{tousLesApps.filter((k) => q || !ranges.has(k)).map((k, i) => carteTout(k, i + tdos.length))}</>
              : <>{(() => { const Rc = [...lireRecents().filter((k) => apps.includes(k) && k !== "@comptes" && !(k === "creations"))].slice(0, 8); return Rc.length > 1 && <Rayon key="recents" nom="Utilisées récemment" apps={Rc} S={S} pret={pret} carte={carteTout} recents />; })()}{tdos.map((d) => <Rayon key={d.id} nom={d.nom} apps={d.apps.filter((k) => apps.includes(k))} S={S} pret={pret} carte={carteTout} data-tdos={d.id} ouvrir={() => setDossier({ nom: d.nom, apps: d.apps, td: d })} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); showMenu(e.clientX, e.clientY, [{ label: "Ouvrir", onClick: () => setDossier({ nom: d.nom, apps: d.apps, td: d }) }, { label: "Modifier…", onClick: () => dosMenu(d, e.clientX, e.clientY) }, { label: "Mettre sur le bureau", onClick: () => bureauAjout({ t: "dossier", nom: d.nom, apps: d.apps.slice(), s: "m" }) }, { label: "Défaire le dossier", danger: true, onClick: () => { S.tdos = tdos.filter((x) => x !== d); save(); } }], d.nom); }} />)}
                {(() => { const L = tousLesApps.filter((k) => !ranges.has(k)); const R = RAYONS.map(([t, K]) => [t, [...K.filter((k) => L.includes(k) && nouveaux[k]), ...K.filter((k) => L.includes(k) && !nouveaux[k])]]); const reste = L.filter((k) => !RAYONS.some(([, K]) => K.includes(k))); if (reste.length) R.push(["Le reste", reste]);
                  return R.filter(([, K]) => K.length).map(([t, K]) => <Rayon key={t} nom={t} apps={K} S={S} pret={pret} carte={carteTout} ouvrir={() => setDossier({ nom: t, apps: K })} />); })()}</>}
            {q && aInstaller.filter((k) => appLabel(k).toLowerCase().includes(q.toLowerCase())).length > 0 && <> {/* 18 déc. (Brichel) : les artefacts à installer restent dans le Nexus Shop ; ici, seulement quand on les cherche */}
              <div className="tout-sep"><b>Dans le Nexus Shop</b><small>À INSTALLER</small></div>
              {aInstaller.filter((k) => !q || appLabel(k).toLowerCase().includes(q.toLowerCase())).map((k, i) => (
                <Cartouche key={"i-" + k} k={k} i={i} S={S} pret={pret} className="nx-wrap a-inst" data-testid={`nxos-inst-${k}`}
                  onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); showMenu(r.left, r.top + 40, [{ label: `Installer « ${appLabel(k)} »`, onClick: () => installer(k) }, { label: "Voir dans le Nexus Shop", onClick: () => ouvrirFicheShop(modDe(k)) }], appLabel(k)); }}
                  onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); showMenu(e.clientX, e.clientY, [{ label: `Installer « ${appLabel(k)} »`, onClick: () => installer(k) }, { label: "Voir dans le Nexus Shop", onClick: () => ouvrirFicheShop(modDe(k)) }], appLabel(k)); }} />))}
            </>}
          </div>
        </div>
      </div>
      {dossier && <div className="dos-ov" onClick={(e) => { if (!e.target.closest(".dos-p")) setDossier(null); }}><div className="dos-p" role="dialog" aria-label={dossier.nom}><header><b>{dossier.nom}</b><small>{dossier.apps.length} CARTOUCHE{dossier.apps.length > 1 ? "S" : ""}</small>{(dossier.td || dossier.wg) && <button className="nh-btn" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); dosMenu(dossier.td || dossier.wg, r.left - 200, r.bottom + 6, () => setDossier((x) => ({ ...x }))); }} aria-label="Modifier le dossier">✎</button>}</header>
        <div className={"dos-g" + (dossier.apps.filter((k) => apps.includes(k)).length <= 7 ? " fan" : "")} style={{ "--fn": dossier.apps.filter((k) => apps.includes(k)).length }}>{dossier.apps.filter((k) => apps.includes(k)).map((k, i) => <Cartouche key={k} k={k} i={i} S={S} pret={pret} onClick={() => { setDossier(null); setTout(false); ouvrirApp(k); }} onContextMenu={(e) => cartMenu(e, k)} />)}</div></div></div>}

      {geste && <Gestes onEtape={setPartage} g={geste} radio={radio} onClose={() => { son("ferme"); setGeste(null); }} at={at} apps={apps} nouveaux={nouveaux} aInstaller={aInstaller} poser={deGeste((x) => bureauAjout(x))} voirShop={deGeste((k) => ouvrirFicheShop(modDe(k)))} ouvrirApp={deGeste(ouvrirApp)} ouvrirVue={deGeste(ouvrirVue)} noteRapide={deGeste(noteRapide)} ouvrirItem={deGeste(ouvrirItem)} nouvelleOeuvre={deGeste(() => ouvrirVue({ name: "nouvelle" }))} nouvelUnivers={deGeste(nouvelUnivers)} onFocus={deGeste(onFocus)} versGeste={versGeste} depart={gesteDepart} surOeuvre={setVeutO} />}
      {pageOeuvre}
      <div className="nxo-dockz"><nav className={"nxo-dock" + (gestes ? " gestes" : "")} ref={dockEl} style={{ "--ic": ic + "px" }} aria-label="Dock" onMouseMove={loupe} onMouseLeave={loupeOff} onContextMenu={(e) => { const b = e.target.closest(".nxo-dk"); dockMenu(e, b?.dataset.k); }} data-testid="nxos-dock">
        {gestes && ["creer", "publier"].map(Gs)}
        {L.slice(0, m).map((k) => <Dk key={k} k={k} on={ouvertes.has(k)} onClick={dockClic} icone={iconeDe(k, 22)} onDropItem={dockDrop} />)}
        <span className="nxo-sep" /><button className="nxo-dk tout-b" data-k="tout" onClick={(e) => dockClic("tout", e.currentTarget)} aria-label="Toutes les applis" data-testid="nxos-dock-tout"><span className="ico"><svg viewBox="0 0 24 24"><path d="M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z" /></svg></span><span className="nxo-bulle">Toutes les applis</span>{gestes && <span className="gs-nom">Applis</span>}</button><span className="nxo-sep" />
        {gestes && ["comptes", "voyage", "detendre"].map(Gs)}{gestes && estPc && L.length > 0 && <span className="nxo-sep" />}
        {(gestes && !estPc ? [] : L.slice(m)).map((k) => <Dk key={k} k={k} on={ouvertes.has(k)} onClick={dockClic} icone={iconeDe(k, 22)} onDropItem={dockDrop} />)}
        {estPc && fens.some((f) => !L.includes(f.k)) && <><span className="nxo-sep" />{fens.filter((f) => !L.includes(f.k)).map((f) => <Dk key={"o-" + f.k} k={f.k} on onClick={dockClic} icone={iconeDe(f.k, 22)} onDropItem={dockDrop} />)}</>}
        <span className="nxo-sep" /><button className={"nxo-dk rei-b" + (bunnyOuvert || chat ? " on" : "") + (enMsg ? " gens" : "")} onClick={() => { son("clic"); if (chat) cp.maj({ ouvert: false }); else if (enMsg && !bunnyOuvert) ouvrirDiscussion(); else window.dispatchEvent(new CustomEvent("nx-equipe-choix", { detail: "bascule" })); }} aria-label={(enMsg ? "Mes messages" : "Parler à l'Équipe") + (neufs ? `, ${neufs} message${neufs > 1 ? "s" : ""}` : "")} data-testid="nxos-dock-rei"><span className="ico" key={enMsg ? "msg" : "eq"}>{enMsg ? (avant ? <Tete nom={avant.nom} gens={avant.tous} photo={avant.photo} la={avant.f.la} /> : <span className="cp-tete"><IoChatbubbleOutline size={22} /></span>) : <img key={chef} src={faceUrl(chef, "sourire")} alt="" draggable="false" />}</span>{neufs > 0 ? <i className="cp-n rei-n">{neufs > 9 ? "9+" : neufs}</i> : questRei && !enMsg && <span className="rei-q" style={{ "--qt": TYPES_QUETE[questRei]?.couleur }} aria-label="Une quête t'attend">!</span>}<span className="nxo-bulle">{enMsg ? "Messages" : "Équipe"}</span>{gestes && <span className="gs-nom">{enMsg ? "Messages" : "Équipe"}</span>}</button>
      </nav>
      
      </div>

      {sortie && <div className="nxo-astuce sortie" role="dialog" aria-label="Quitter Nexus OS" data-testid="nxos-sortie"><img src={faceUrl("rei", "neutre")} alt="" draggable="false" /><p>{sortie === "shop" ? "On passe au Nexus Shop ? Tes fenêtres t'attendront ici." : "On retourne sur ta Station ? Ton bureau t'attendra ici."}</p>
        <span><button onClick={() => setSortie(null)}>Rester</button><button className="on" onClick={() => { const q = sortie; setSortie(null); son("ferme"); if (q === "shop") onShop?.(); else onLeave?.(); }} data-testid="nxos-sortie-ok">{sortie === "shop" ? "Aller au Shop" : "Y aller"}</button></span></div>}
      {reiFs && <div className="nxo-astuce" role="dialog" aria-label="Plein écran" data-testid="nxos-rei-fs"><img src={faceUrl("rei", "sourire")} alt="" draggable="false" /><p>Ton navigateur ne laisse pas une page passer en plein écran. Ajoute la Station à ton écran d'accueil : touche Partager, puis « Sur l'écran d'accueil ». Ouverte de là, elle prend tout l'écran, sans barre.</p>
        <span><button className="on" onClick={() => setReiFs(false)}>Compris</button></span></div>}
      {qCalme && !boot && !creerOuv && !sortie && <div className="nxo-astuce calme-q" role="dialog" aria-label="Ton écran" data-testid="nxos-calme-q"><img src={faceUrl("rei", "sourire")} alt="" draggable="false" /><p>Avant de commencer : tu préfères un écran vivant, calme ou simple ? Calme, rien ne bouge ni ne surgit. Simple, cinq carrés et rien d'autre. Tu pourras changer quand tu veux.</p>
        <span><button onClick={() => repCalme("vivant")} data-testid="nxos-calme-vivant">Vivant</button><button onClick={() => repCalme("calme")} data-testid="nxos-calme-oui">Calme</button><button className="on" onClick={() => repCalme("simple")} data-testid="nxos-calme-simple">Simple</button></span></div>}
      {astuce >= 0 && !qCalme && !creerOuv && !sortie && !fens.length && !plein && <div className="nxo-astuce" role="status" data-testid="nxos-astuce"><img src={faceUrl("rei", "sourire")} alt="" draggable="false" /><p><small>{astuce + 1} / {ASTUCES.length}</small>{ASTUCES[astuce]}</p>
        <span><button onClick={finAstuces}>Compris</button>{astuce < ASTUCES.length - 1 && <button className="on" onClick={() => setAstuce(astuce + 1)}>Suivant</button>}</span></div>}
      {creerOuv && <div className="nxo-creer-ov" onPointerDown={(e) => { if (e.target === e.currentTarget) setCreerOuv(null); }} data-testid="nxos-creer-panneau">
        <div className="nxo-creer" role="dialog" aria-label="Créer">
          {creerOuv === "choix" ? <><b className="cr-t">Créer</b><div className="cr-portes">{Object.entries(CREER).map(([k, c]) => { const d = decorOf(c.img); return (
            <button key={k} className="cr-porte" onClick={() => { son("clic"); setCreerOuv(k); }} data-testid={`nxos-creer-${k}`}><span className="cr-img" style={d ? { backgroundImage: `url(${d.full || d.thumb})` } : undefined} /><b>{c.t}</b><small>{c.s}</small></button>); })}</div></>
            : <><div className="cr-hd"><button className="cr-ret" onClick={() => setCreerOuv("choix")} aria-label="Revenir"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button><b className="cr-t">{CREER[creerOuv].t}</b></div>
              <div className="cr-liste">{CREER[creerOuv].L.map((x) => <button key={x.label} onClick={() => { setCreerOuv(null); son("ouvre"); x.onClick(); }}>{x.label}<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg></button>)}</div></>}
        </div></div>}
      {habille && <Habiller S={S} onClose={() => setHabille(false)} />}
      {veille && createPortal(<Suspense fallback={<Attente />}><Veille onClose={() => setVeille(false)} pseudo={pseudo} img={fondC?.src || ""} /></Suspense>, document.body)}
      {persoWg && (WIDGETS[persoWg.t]?.perso || WIDGETS[persoWg.t]?.vars) && <WidgetPerso w={persoWg} save={save} D={D} onClose={() => setPersoWg(null)} />}
      {galerie && <Galerie D={D} onClose={() => setGalerie(false)} ajouter={(t, s, extra) => { let i = Math.round((pagesEl.current?.scrollLeft || 0) / Math.max(1, pagesEl.current?.clientWidth || 1)); S.pages[i] = S.pages[i] || []; const id = uid(); const x = habilleNouveau({ id, t, s, ...(extra || {}) }, S); // le profil en place donne son image
        // la page visible est pleine : le widget va sur la première page où il tient (ou une nouvelle), au lieu d'être caché
        if (tropDe([...S.pages[i], x]).length) { i = S.pages.findIndex((pg) => !tropDe([...pg, x]).length); if (i < 0) { S.pages.push([]); i = S.pages.length - 1; } } S.pages[i].push(x); save(); setGalerie(false); son("pose"); setTimeout(() => { const el = root.current?.querySelector(`.wg[data-id="${id}"]`); if (!el) return; const pg = el.closest(".nxo-page"); if (pg) allerPage(+pg.dataset.p || 0); el.classList.add("vient"); setTimeout(() => el.classList.remove("vient"), 1800); }, 160); }} apps={apps} />}
      {dockEd && <DockEditeur S={S} apps={apps} L={L} save={save} onClose={() => setDockEd(false)} iconeDe={iconeDe} />}
      <input ref={fCart} type="file" accept="image/*" hidden onChange={onCartImg} />
      <input ref={fImg} type="file" accept="image/*" hidden onChange={onImg} />
      {pickImg && <Suspense fallback={<Attente />}><ChoisirGalerie wide={pickImg.cible === "d" || pickImg.cible === "ajout"} multi={pickImg.cible === "ajout"} max={Math.max(1, 8 - (S.imgs?.length || 0))} titre={pickImg.cible === "p" ? "Le fond du téléphone" : pickImg.cible === "ajout" ? "Des fonds qui tournent" : pickImg.cible === "cart" ? "L'image de la cartouche" : "Le fond de l'ordinateur"} onClose={() => setPickImg(null)} onChoisir={pickFini} /></Suspense>}
      {tiroir && <Tiroir onClose={() => setTiroir(false)} ouvrirApp={ouvrirApp} heure={new Date()} />}
      <NexusSons S={S} />
      {boot > 0 && !focusMode && <NexusSplash key={boot} onFin={() => setBoot(0)} />}
    </div>
  );
}

// un widget qui plante ne casse jamais le bureau
class WgSafe extends Component {
  constructor(p) { super(p); this.state = { err: false }; }
  static getDerivedStateFromError() { return { err: true }; }
  componentDidCatch(e) { console.warn("widget", this.props.n, e); }
  render() { const { C, s, w, D, n } = this.props; if (this.state.err) return <div className="wi"><div className="wt">{n.toUpperCase()}</div><p className="muted" style={{ marginTop: "auto" }}>Ce widget se recharge…</p></div>; return <C s={s} w={w} D={D} />; }
}

function Dk({ k, on, onClick, icone, onDropItem }) {
  const ok = (e) => [...(e.dataTransfer?.types || [])].includes(ITEM_MIME);
  return <button className={"nxo-dk" + (on ? " ouvert" : "")} data-k={k} onClick={(e) => onClick(k, e.currentTarget)}
    onDragOver={(e) => { if (ok(e)) { e.preventDefault(); e.currentTarget.classList.add("dk-cible"); } }} onDragLeave={(e) => e.currentTarget.classList.remove("dk-cible")}
    onDrop={(e) => { if (!ok(e)) return; e.preventDefault(); e.currentTarget.classList.remove("dk-cible"); onDropItem?.(k, e.dataTransfer.getData(ITEM_MIME).split(",").filter(Boolean)); }} aria-label={appLabel(k)} data-testid={`nxos-dock-${k.replace("@", "")}`}><span className="ico">{icone}</span><span className="nxo-bulle">{appLabel(k)}</span></button>;
}



// une fenêtre (ordinateur) : barre de titre, feux, glisser, aimant du côte à côte, poignée de taille
const SE_DIT = { manuscrit: "Manuscrit", carnet: "Carnets", maquettes: "Maquettes", universes: "Univers", storyboard: "Storyboard", mannequin: "Mannequin", livret: "Livret", presse: "Présentation", gribouille: "Gribouille", alexandrie: "Alexandrie", radio: "Radio", cinema: "Cinéma", videotheque: "Vidéothèque", arcade: "Arcade", jeux: "les jeux" };
function Fenetre({ f, df, espace, patchF, devant, fermer, cote, fenMenu, son, titre, children, grille, choisir }) {
  const el = useRef(null); const [ai, setAi] = useState(null); const [glisse, setGlisse] = useState(false); const corps = useRef(null);
  useEffect(() => { const y = lireDefil(f.k); if (!y) return undefined; const t = setTimeout(() => { if (corps.current && corps.current.scrollTop < 10) corps.current.scrollTop = y; }, 900); return () => clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const E = espace();
  let r;
  if (f.etat === "max") r = { x: E.x, y: E.y, w: E.w, h: E.h };
  else if (f.etat === "gauche") r = { x: E.x, y: E.y, w: E.w / 2 - 6, h: E.h };
  else if (f.etat === "droite") r = { x: E.x + E.w / 2 + 6, y: E.y, w: E.w / 2 - 6, h: E.h };
  else { const ww = Math.min(f.w, E.w), hh = Math.min(f.h, E.h); r = { x: Math.max(E.x - ww + 120, Math.min(f.x, E.x + E.w - 120)), y: Math.max(E.y, Math.min(f.y, E.y + E.h - 44)), w: ww, h: hh }; }
  const downTitre = (e) => { if (e.target.closest("button")) return; const ti = e.currentTarget; ti.setPointerCapture(e.pointerId); let fx = f.x, fy = f.y, fw = f.w;
    if (f.etat !== "normal") { const kx = (e.clientX - r.x) / r.w; fw = Math.min(f.w || E.w * 0.6, E.w * 0.62); fx = e.clientX - fw * kx; fy = e.clientY - 20; patchF(f.k, { etat: "normal", x: fx, y: fy, w: fw }); }
    const ox = e.clientX - fx, oy = e.clientY - fy; setGlisse(true); let cib = null;
    const mv = (ev) => { const nx = ev.clientX - ox, ny = ev.clientY - oy; patchF(f.k, { x: nx, y: ny }); cib = ev.clientX < E.x + 24 ? "gauche" : ev.clientX > E.x + E.w - 24 ? "droite" : ev.clientY < E.y + 6 ? "max" : null;
      setAi(cib ? (cib === "max" ? { x: E.x, y: E.y, w: E.w, h: E.h } : cib === "gauche" ? { x: E.x, y: E.y, w: E.w / 2 - 6, h: E.h } : { x: E.x + E.w / 2 + 6, y: E.y, w: E.w / 2 - 6, h: E.h }) : null); };
    const up = () => { ti.removeEventListener("pointermove", mv); ti.removeEventListener("pointerup", up); setGlisse(false); setAi(null); if (cib) { if (cib === "max") { patchF(f.k, { etat: "max" }); son("pose"); } else cote(f.k, cib); } };
    ti.addEventListener("pointermove", mv); ti.addEventListener("pointerup", up); };
  const downPoignee = (e) => { e.stopPropagation(); const po = e.currentTarget; po.setPointerCapture(e.pointerId); if (f.etat !== "normal") patchF(f.k, { x: r.x, y: r.y, w: r.w, h: r.h, etat: "normal" }); setGlisse(true); const sx = e.clientX, sy = e.clientY, w0 = r.w, h0 = r.h;
    const mv = (ev) => patchF(f.k, { w: Math.max(360, w0 + ev.clientX - sx), h: Math.max(260, h0 + ev.clientY - sy) }); const up = () => { po.removeEventListener("pointermove", mv); po.removeEventListener("pointerup", up); setGlisse(false); }; po.addEventListener("pointermove", mv); po.addEventListener("pointerup", up); };
  return (<>
    {ai && <div className="nxo-aimant on" style={{ left: ai.x, top: ai.y, width: ai.w, height: ai.h }} />}
    <section ref={el} className={"nxo-fen" + (f.nait ? " nait" : "") + (f.min ? " dort" : "") + (df && df.k === f.k ? " nxo-devant" : "") + (glisse ? " glisse" : "")} style={{ left: r.x, top: r.y, width: r.w, height: r.h, zIndex: f.z, "--ox": (f.ox ?? r.w / 2) + "px", "--oy": (f.oy ?? r.h) + "px", ...(grille ? (() => { const k = Math.min(grille.w / r.w, grille.h / r.h); return { transform: `translate(${grille.x + (grille.w - r.w * k) / 2 - r.x}px,${grille.y + (grille.h - r.h * k) / 2 - r.y}px) scale(${k})`, transformOrigin: "0 0" }; })() : {}) }} aria-label={titre} onPointerDownCapture={() => { if (!grille) devant(f.k); }} data-testid={`nxos-fen-${f.k}`}>
      {grille && <button className="nxo-fen-choix" onClick={choisir} aria-label={"Aller à " + titre}><b>{titre}</b></button>}
      <div className="nxo-titre" onPointerDown={downTitre} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); fenMenu(f.k, e.currentTarget.querySelector(".nxo-trois") || e.currentTarget); }} onDoubleClick={(e) => { if (e.target.closest("button")) return; patchF(f.k, { etat: f.etat === "max" ? "normal" : "max" }); son("pose"); }}>
        <div className="nxo-feux"><button className="f-r" onClick={() => fermer(f.k)} aria-label="Fermer" data-testid={`nxos-fermer-${f.k}`}><svg viewBox="0 0 10 10"><path d="M2 2l6 6M8 2l-6 6" /></svg></button><button className="f-j" onClick={() => { son("range"); patchF(f.k, { min: true }); }} aria-label="Réduire"><svg viewBox="0 0 10 10"><path d="M2 5h6" /></svg></button><button className="f-v" onClick={() => { patchF(f.k, { etat: f.etat === "max" ? "normal" : "max" }); son("pose"); }} aria-label="Plein écran"><svg viewBox="0 0 10 10"><path d="M3 3l4 0 0 4M7 7L3 7 3 3" /></svg></button></div>
        <b>{titre}</b>
        <button className="nxo-trois" onClick={(e) => fenMenu(f.k, e.currentTarget)} aria-label="Plus"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" /></svg></button>
      </div>
      <div className="nxo-corps at-main" ref={corps} onScroll={(e) => { clearTimeout(corps.t); const top = e.currentTarget.scrollTop; corps.t = setTimeout(() => garderDefil(f.k, top), 300); }}>{children}</div>
      <span className="nxo-poignee" onPointerDown={downPoignee} />
    </section></>);
}

// la galerie des widgets : rangée par artefact (29 déc.), une recherche, chaque style en grand aperçu ; toucher l'aperçu l'ajoute
const cartes = () => Object.entries(WIDGETS).filter(([, T]) => !T.cache).map(([k, T]) => ({ k, T, vars: T.vars || [{ v: "", n: T.n, d: T.d, z: T.z }], art: artDe(k) }));
const platW = (t) => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/[^a-z0-9]+/g, " ").trim();
const artNom = (a) => (a ? appLabel(a) : "Le bureau");
// 18 déc. (Brichel) : un widget = une carte ; ses styles se feuillettent dans la carte (la Radio est une seule chose qui se décline)
function Galerie({ D, onClose, ajouter, apps }) {
  const [tl, setTl] = useState({}); const [stl, setStl] = useState({}); const [art, setArt] = useState("*"); const [q, setQ] = useState("");
  const [cible, setCible] = useState(null); // un widget qui demande un choix (cartouche, dossier)
  const PC = pc(); const mots = platW(q).split(" ").filter(Boolean); const corpsG = useRef(null);
  const dispo = cartes().filter((c) => !c.T.app || apps.includes(c.T.app));
  const texte = (c) => platW([artNom(c.art), PAGES[c.art]?.tab, c.T.n, c.T.d, MOTS_W[c.k], ...c.vars.map((V) => V.n + " " + V.d)].filter(Boolean).join(" "));
  // le nom de l'artefact d'abord : « Nexus Drive » donne ses widgets, et rien d'autre ; sinon on cherche dans tout
  const parArt = mots.length ? dispo.filter((c) => mots.every((m) => platW(artNom(c.art)).includes(m))) : [];
  const trouves = !mots.length ? dispo : parArt.length ? parArt : dispo.filter((c) => { const t = texte(c); return mots.every((m) => t.includes(m)); });
  const ORDRE = ["", "universes", "creations", "manuscrit", "carnet", "tasks", "inbox", "@discussion", "@voyage", "@galerie", "radio", "alexandrie", "arcade", "cinema", "salon", "journal", "stats", "@focus"];
  const rang = (a) => { const i = ORDRE.indexOf(a); return i < 0 ? 99 : i; };
  const tousArts = [...new Set(dispo.map((c) => c.art))].sort((a, b) => rang(a) - rang(b));
  const groupes = tousArts.filter((a) => art === "*" || mots.length || a === art).map((a) => [a, trouves.filter((c) => c.art === a)]).filter(([, l]) => l.length);
  const go = (c, V, sz) => { if (c.k === "cart") return setCible({ t: "cart" }); if (c.k === "dossier") return setCible({ t: "dossier", sz }); ajouter(c.k, sz, V.v ? { v: V.v } : undefined); };
  return (
    <section className="nxo-feuille on gx" aria-label="Ajouter un widget" data-testid="nxos-galerie">
      <div className="gx-hd"><h2>Widgets</h2><label className="gx-q"><IoSearch size={16} aria-hidden="true" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un widget" aria-label="Rechercher un widget" /></label><button className="gx-x" onClick={onClose} aria-label="Fermer">✕</button></div>
      <label className="gx-art"><span>Artefact</span><select value={mots.length ? "*" : art} onChange={(e) => { setQ(""); setArt(e.target.value); corpsG.current?.scrollTo(0, 0); }} data-testid="nxos-gal-artefact"><option value="*">Tous les artefacts</option>{tousArts.map((a) => <option key={a || "bureau"} value={a}>{artNom(a)} · {dispo.filter((c) => c.art === a).length}</option>)}</select></label>
      <div className="gx-s" ref={corpsG}>
        {groupes.map(([a, L]) => <section className="gx-grp" key={a || "bureau"} data-art={a || "bureau"} aria-label={artNom(a)}>
        <h3>{a ? <RefIcon r={a} size={20} fallback="home" /> : <IoGridOutline size={18} aria-hidden="true" />}{artNom(a)}<small>{L.length}</small></h3><div className="gx-g">
        {L.map((c) => { const iv = Math.min(stl[c.k] || 0, c.vars.length - 1); const V = c.vars[iv]; const z = V.z.filter((x) => PC || x !== "xl"); const sz = tl[c.k] && z.includes(tl[c.k]) ? tl[c.k] : z[0];
          const [cc, rr] = SZ[sz]; const cell = 104, gw = cc * cell + (cc - 1) * 10, gh = rr * cell + (rr - 1) * 10, k = Math.min(1, (PC ? 270 : 150) / gw, (PC ? 162 : 116) / gh); const C = c.T.C;
          const bouge = (d) => setStl({ ...stl, [c.k]: (iv + d + c.vars.length) % c.vars.length });
          return (
            <article className="gx-c" key={c.k}>
              <div className="gx-ap-z">
                <button className="gx-ap" onClick={() => go(c, V, sz)} aria-label={"Ajouter " + c.T.n + (V.v ? " · " + V.n : "")} data-testid={`nxos-gadd-${c.k}`}>
                  <span className="nxo-apercu" style={{ "--cell": cell + "px" }}><span className="wg" key={V.v + sz} style={{ position: "absolute", left: "50%", top: "50%", display: "block", width: gw, height: gh, transform: `translate(-50%,-50%) scale(${k})`, pointerEvents: "none" }}><WgSafe C={C} s={sz} w={{ ...(c.T.exemple || {}), v: V.v }} D={D} n={c.T.n} /></span></span>
                  <i className="gx-plus" aria-hidden="true"><IoAdd size={16} /></i></button>
                {c.vars.length > 1 && <><button className="gx-fl g" onClick={() => bouge(-1)} aria-label="Style d'avant">‹</button><button className="gx-fl d" onClick={() => bouge(1)} aria-label="Style suivant">›</button></>}
              </div>
              <div className="gx-i"><b>{c.T.n}</b><small className="gx-sz">{cc} × {rr}</small></div>
              {c.vars.length > 1 && <div className="gx-st" role="tablist" aria-label={"Les styles : " + c.T.n}>{c.vars.map((X, j) => <button key={X.v || "base"} role="tab" aria-selected={j === iv} className={j === iv ? "on" : ""} onClick={() => setStl({ ...stl, [c.k]: j })} data-testid={`nxos-gstyle-${c.k}-${X.v || "base"}`}>{X.n}</button>)}</div>}
              <p>{V.d}</p>
              {z.length > 1 && <div className="gx-t">{z.map((x) => <button key={x} className={x === sz ? "on" : ""} onClick={() => setTl({ ...tl, [c.k]: x })} aria-label={"Taille " + SZN[x]}>{SZN[x]}</button>)}</div>}
            </article>); })}
        </div></section>)}
        {!groupes.length && <p className="gx-rien">Aucun widget pour « {q} ».</p>}
      </div>
      {cible?.t === "cart" && <ChoixCart apps={apps} D={D} onClose={() => setCible(null)} onOk={(L2) => { L2.forEach((k, i) => setTimeout(() => ajouter("cart", "s", { k }), i * 60)); setCible(null); }} />}
      {cible?.t === "dossier" && <ChoixDossier apps={apps} D={D} onClose={() => setCible(null)} onOk={(nom, L2) => { ajouter("dossier", cible.sz || "m", { nom, apps: L2 }); }} />}
    </section>
  );
}
// choisir des cartouches à poser, en les voyant (pas une liste de noms)
function ChoixCart({ apps, D, onClose, onOk, multi = true, titre = "Quelles cartouches poser ?", bouton = "Poser sur le bureau", nomDossier }) {
  const [L, setL] = useState([]); const [nom, setNom] = useState(nomDossier || "");
  const bascule = (k) => setL(L.includes(k) ? L.filter((x) => x !== k) : multi ? [...L, k] : [k]);
  return (<div className="dos-ov" onClick={(e) => { if (!e.target.closest(".dos-p")) onClose(); }}><div className="dos-p cx-p" role="dialog" aria-label={titre}>
    <header>{nomDossier != null ? <input className="cx-nom" value={nom} onChange={(e) => setNom(e.target.value.slice(0, 40))} placeholder="Le titre du dossier" aria-label="Le titre du dossier" /> : <b>{titre}</b>}<button className="gx-x" onClick={onClose} aria-label="Fermer">✕</button></header>
    {nomDossier != null && L.length > 0 && <div className="cx-evt"><Eventail apps={L} S={D.S} pret={D.pret} n={6} /></div>}
    <div className="cx-g">{apps.filter((k) => k !== "station").map((k) => <button key={k} className={"cx-c" + (L.includes(k) ? " on" : "")} onClick={() => bascule(k)} aria-pressed={L.includes(k)}><Cartouche k={k} S={D.S} pret={D.pret} nu /><b>{appLabel(k)}</b>{L.includes(k) && <i className="cx-n">{L.indexOf(k) + 1}</i>}</button>)}</div>
    <div className="cx-bas"><small>{L.length ? `${L.length} choisie${L.length > 1 ? "s" : ""}` : "Touche les cartouches"}</small><button className="cx-ok" disabled={!L.length} onClick={() => onOk(L, nom)}>{bouton}</button></div>
  </div></div>);
}
function ChoixDossier({ apps, D, onClose, onOk }) {
  return <ChoixCart apps={apps} D={D} onClose={onClose} nomDossier="Détente" bouton="Mettre l'éventail sur le bureau" onOk={(L, nom) => onOk(nom || "Dossier", L)} />;
}

// le dock : toutes les applis restent au centre ; on ajoute, on retire, on réordonne
function DockEditeur({ S, apps, L, save, onClose, iconeDe }) {
  const [, b] = useReducer((x) => x + 1, 0);
  const op = (fn) => { fn(); save(); b(); };
  return (<div className="nxo-dk-ed" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}><div className="nxo-dk-ed-p" role="dialog" aria-label="Le dock"><header><b>Le dock</b><small>Toutes les applis reste toujours au centre</small><button className="nh-btn" onClick={onClose} aria-label="Fermer">✕</button></header>
    <div className="nxo-dk-ed-l"><div className="nxo-dk-ed-r"><b>Les étapes<small style={{ display: "block", fontWeight: 400 }}>Créer, Publier, C.S.C, Voyage</small></b><button onClick={() => op(() => { S.dockG = S.dockG === false; })} aria-pressed={S.dockG !== false} data-testid="nxos-dock-gestes">{S.dockG !== false ? "Retirer" : "Ajouter"}</button></div>{[...L, ...apps.filter((a) => !L.includes(a))].map((k) => { const on = L.includes(k), i = L.indexOf(k); return (
      <div key={k} className={"nxo-dk-ed-r" + (on ? "" : " off")}><span className="ico">{iconeDe(k, 18)}</span><b>{appLabel(k)}</b>
        {on && <><button disabled={i === 0} onClick={() => op(() => { L.splice(i, 1); L.splice(i - 1, 0, k); })} aria-label="Plus à gauche">‹</button><button disabled={i === L.length - 1} onClick={() => op(() => { L.splice(i, 1); L.splice(i + 1, 0, k); })} aria-label="Plus à droite">›</button></>}
        <button onClick={() => op(() => { if (on) L.splice(i, 1); else L.push(k); })}>{on ? "Retirer" : "Ajouter"}</button></div>); })}</div></div></div>);
}

// les sons de Nexus OS : doux, synthétisés (rien à charger), selon le réglage des sons de la Station
function NexusSons({ S }) {
  useEffect(() => { let AC = null; const ac = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); return AC; } catch (_) { return null; } };
    const note = (f, t, d = 0.5, v = 0.08, type = "sine", a = 0.01) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + a + d + 0.05); };
    const N = (mm) => 440 * Math.pow(2, (mm - 69) / 12);
    const muet = () => { try { return localStorage.getItem("nexus-muted") === "1" || S.sons === false; } catch (_) { return false; } };
    // les gestes de Nexus OS jouent les sons de la Station (Paramètres › Son, packs privés compris) ; le petit synthé ne sert qu'en secours
    const MOM = { clic: "choisir", ouvre: "ouvrir", ferme: "fermer", range: "revenir", pose: "onglet" };
    const f = (e) => { if (muet()) return; if (MOM[e.detail] && playMoment(MOM[e.detail])) return; if (!ac()) return; const t = AC.currentTime; const k = e.detail;
      if (k === "clic") { note(N(84), t, 0.06, 0.035); note(N(72), t, 0.08, 0.03, "triangle", 0.003); }
      else if (k === "ouvre") { note(N(76), t, 0.25, 0.05); note(N(83), t + 0.06, 0.35, 0.045); }
      else if (k === "ferme") { note(N(83), t, 0.18, 0.04); note(N(74), t + 0.05, 0.28, 0.04); }
      else if (k === "range") { note(N(79), t, 0.12, 0.035); note(N(71), t + 0.05, 0.2, 0.03); note(N(64), t + 0.1, 0.3, 0.025); }
      else if (k === "pose") note(N(67), t, 0.12, 0.05, "triangle", 0.004); };
    window.addEventListener("nx-os-son", f); return () => window.removeEventListener("nx-os-son", f); }, [S]);
  return null;
}
