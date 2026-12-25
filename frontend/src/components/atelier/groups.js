import { useEffect, useState } from "react";
import { toast } from "sonner";
import { IoCubeOutline, IoAirplaneOutline, IoChatbubblesOutline,
  IoPlanetOutline, IoShapesOutline, IoCashOutline, IoGridOutline, IoFolderOpenOutline, IoFileTrayOutline, IoLibraryOutline, IoCheckboxOutline, IoAppsOutline, IoMoonOutline, IoVideocamOutline,
  IoRadioOutline, IoLogoYoutube, IoGameControllerOutline, IoBookOutline, IoJournalOutline, IoCloudUploadOutline, IoStatsChartOutline,
  IoMailOutline, IoTelescopeOutline, IoSettingsOutline, IoCodeSlashOutline, IoSparklesOutline, IoBookmarkOutline, IoListOutline, IoEyeOffOutline, IoBrushOutline, IoStorefrontOutline, IoCreateOutline,
  IoShieldCheckmarkOutline, IoWalletOutline, IoCalculatorOutline, IoReceiptOutline, IoCalendarOutline, IoEaselOutline, IoDocumentsOutline, IoMegaphoneOutline, IoMailOpenOutline, IoMicOutline, IoMusicalNotesOutline, IoImagesOutline, IoGitCompareOutline, IoColorPaletteOutline, IoBodyOutline, IoPeopleOutline, IoLayersOutline, IoGlobeOutline,
} from "react-icons/io5";
import { NxIcon, PackIcon, packNames } from "@/lib/icons";
import { LibIcon } from "@/lib/iconlib";
import { pressMenu } from "@/components/atelier/ContextMenu";
import { addShortcut } from "@/components/atelier/Shortcuts";
import { ROOMS } from "@/data/alexandrie/meta";
import "@/components/atelier/groups.css";

// ============ Le menu de l'Atelier, modulable ============
// Chaque page garde son adresse (go({ name: "stats" }) marche toujours). Le menu, lui, est une liste d'« espaces » :
// un espace = une ou plusieurs pages ; à plusieurs, des onglets en haut passent de l'une à l'autre.
// On peut séparer une page, la masquer, créer un espace, y ranger d'autres pages, renommer, réordonner.
// "@focus", "@bunny" et "@shop" ne sont pas des pages : ils ouvrent le mode Focus, Bunny et le Nexus Shop.
export const PAGES = {
  home: { label: "Pont", sub: "POSTE DE COMMANDEMENT", ic: "at-pont", Icon: IoPlanetOutline, kj: "艦" },
  creations: { label: "Publier", sub: "TOUTES TES ŒUVRES", ic: "c-calques", Icon: IoShapesOutline, kj: "作" },
  universes: { label: "Nexus Drive", tab: "Mondes et fichiers", sub: "MONDES, ŒUVRES & FICHIERS", ic: "at-drive", Icon: IoFolderOpenOutline, kj: "界" , module: "drive" },
  inbox: { label: "Inbox", sub: "IDÉES EN VRAC", ic: "at-inbox", Icon: IoFileTrayOutline, kj: "箱" , module: "inbox" },
  templates: { label: "Templates", sub: "BIBLIOTHÈQUE", ic: "at-templates", Icon: IoLibraryOutline, kj: "型" , module: "tpl" },
  tasks: { label: "Cockpit", sub: "MES TÂCHES", ic: "at-cockpit", Icon: IoCheckboxOutline, kj: "務" , module: "cock" },
  vision: { label: "Vision", sub: "CAP · PISTES · CONSEILS", ic: "c-lampe", Icon: IoTelescopeOutline, kj: "志" , module: "vis" },
  bureau: { label: "Bureau", tab: "Outils", sub: "MES OUTILS À BORD", ic: "at-bureau", Icon: IoAppsOutline, kj: "机" , module: "focus" },
  "@focus": { label: "Focus", sub: "ESPACE IMMERSIF", ic: "at-focus", Icon: IoMoonOutline, kj: "禅" , module: "focus" },
  "@shop": { label: "Nexus Shop", sub: "ARTEFACTS · THÈMES", ic: "at-shop", Icon: IoStorefrontOutline, kj: "店" },
  "@galerie": { label: "Ma galerie", sub: "TES IMAGES · TES FONDS", Icon: IoImagesOutline, kj: "画" },
  "@web": { label: "Navigateur", sub: "INTERNET · RECHERCHES", Icon: IoGlobeOutline, kj: "網" },
  "@voyage": { label: "Voyage", sub: "CHEZ LES AUTRES · TES INVITÉS", Icon: IoAirplaneOutline, kj: "旅" },
  "@discussion": { label: "Discussion", sub: "ÉCRIRE, RÉPONDRE", Icon: IoChatbubblesOutline, kj: "話" },
  "@livraisons": { label: "Livraisons", sub: "CONFIER · RECEVOIR · RETOURS", Icon: IoCubeOutline, kj: "届" },
  "@comptes": { label: "Comptes, services, commandes", tab: "C.S.C", sub: "TOUTE TON ACTIVITÉ", Icon: IoWalletOutline, kj: "計" },
  "@bunny": { label: "Rei", sub: "INGÉNIEURE DE BORD", Icon: IoSparklesOutline },
  cinema: { label: "Cinéma", sub: "FILMS ET SÉRIES", ic: "at-cinema", Icon: IoVideocamOutline, kj: "映", subs: [["films", "Films"], ["series", "Séries"], ["liste", "À voir"], ["notes", "Mes notes"]] , module: "cine" },
  radio: { label: "Radio", sub: "MA RADIO NEXUS", ic: "at-radio", Icon: IoRadioOutline, kj: "音" , module: "radio" },
  salon: { label: "Vidéothèque", tab: "Vidéothèque", sub: "YOUTUBE, TES VIDÉOS, PLAYLISTS", ic: "at-salon", Icon: IoLogoYoutube, kj: "画" , module: "yt" },
  arcade: { label: "Arcade", sub: "MA LUDOTHÈQUE", ic: "at-arcade", Icon: IoGameControllerOutline, kj: "遊" , module: "emu" },
  alexandrie: { label: "Alexandrie", sub: "MA BIBLIOTHÈQUE", ic: "at-alexandrie", Icon: IoBookOutline, kj: "書", subs: ROOMS.map((r) => [r.key, r.label]) , module: "alex" },
  manuscrit: { label: "Manuscrit", sub: "ROMAN · FEUILLETON · SCÉNARIO", ic: "at-manuscrit", Icon: IoCreateOutline, kj: "稿" },
  carnet: { label: "Carnets", sub: "DESSINER · ÉCRIRE · PUBLIER", ic: "c-dessiner", Icon: IoBrushOutline, kj: "帳", module: "carnet" },
  comptes: { label: "Échéances et Urssaf", sub: "URSSAF · ÉCHÉANCES · ENCAISSEMENTS", ic: "menu", Icon: IoWalletOutline, kj: "算", module: "comptes" },
  simulateur: { label: "Simulateur", sub: "BOUGE UN CURSEUR", ic: "c-selection", Icon: IoCalculatorOutline, kj: "試", module: "simu" },
  commandes: { label: "Commandes", sub: "TA PAGE · TES DEMANDES", ic: "at-carnet", Icon: IoReceiptOutline, kj: "注", module: "commandes" },
  stand: { label: "Stand", sub: "TA CAISSE DE SALON", ic: "soutien", Icon: IoCashOutline, kj: "屋", module: "stand" },
  sorties: { label: "Sorties", sub: "PLANNING · AVANT-PREMIÈRES", ic: "planning", Icon: IoCalendarOutline, kj: "幕", module: "sorties" },
  presse: { label: "Présentation", tab: "Présentation", sub: "DIAPOS · DOSSIERS · PITCH", ic: "plein", Icon: IoEaselOutline, kj: "演", module: "presse" },
  livret: { label: "Livret", sub: "DES PAGES QU'ON TOURNE", ic: "c-pages", Icon: IoDocumentsOutline, kj: "冊", module: "livret" },
  kit: { label: "Kit de promotion", tab: "Kit", sub: "VISUELS POUR LES RÉSEAUX", ic: "journal", Icon: IoMegaphoneOutline, kj: "宣", module: "kit" },
  candidatures: { label: "Candidatures", sub: "RÉSIDENCES · PRIX · FESTIVALS", ic: "at-newsletter", Icon: IoMailOpenOutline, kj: "応", module: "candid" },
  maquettes: { label: "Maquettes", sub: "TES MORCEAUX EN TRAVAIL", ic: "volume", Icon: IoMusicalNotesOutline, kj: "音" },
  podcasts: { label: "Podcasts", sub: "À L'ANTENNE", ic: "volume", Icon: IoMicOutline, kj: "声", module: "podcast" },
  storyboard: { label: "Storyboard", sub: "CALQUES · CASES · PLANS", ic: "c-inserer", Icon: IoLayersOutline, kj: "層", module: "calques" },
  avantapres: { label: "Avant / après", tab: "Avant / après", sub: "LE CHEMIN DE L'ŒUVRE", ic: "c-retablir", Icon: IoGitCompareOutline, kj: "比", module: "avap" },
  gribouille: { label: "Gribouille du jour", tab: "Gribouille", sub: "UN PETIT DÉFI PAR JOUR", ic: "c-couleur", Icon: IoColorPaletteOutline, kj: "描", module: "grib" },
  mannequin: { label: "Mannequin", sub: "UNE POSE À DESSINER", ic: "c-couleur", Icon: IoBodyOutline, kj: "形", module: "mannequin" },
  ensemble: { label: "Ciné Club", tab: "Ciné Club", sub: "REGARDER ENSEMBLE", ic: "membres", Icon: IoPeopleOutline, kj: "共", module: "ensemble" },
  journal: { label: "Journal de bord", tab: "Journal", sub: "MES COULISSES PUBLIQUES", ic: "at-journal", Icon: IoJournalOutline, kj: "誌" },
  publish: { label: "Chapitre par chapitre", sub: "ATELIER → STATION", ic: "at-publication", Icon: IoCloudUploadOutline, kj: "発" },
  stats: { label: "Ton public", tab: "Ton public", sub: "CE QUI MARCHE", ic: "at-stats", Icon: IoStatsChartOutline, kj: "数" , module: "stats" },
  newsletter: { label: "Newsletter", sub: "LETTRE AUX ABONNÉS", ic: "partager", Icon: IoMailOutline, kj: "便" , module: "news" },
  settings: { label: "Réglages", sub: "COMPTE · THÈME", ic: "at-reglages", Icon: IoSettingsOutline, kj: "設" },
  devlog: { label: "Dev", sub: "BACKLOG · PATCH NOTES", ic: "at-dev", Icon: IoCodeSlashOutline, kj: "開" },
  securite: { label: "Sécurité", sub: "SAYURI · LA SENTINELLE", ic: "voir", Icon: IoShieldCheckmarkOutline, kj: "" },
};
export const PAGE_KEYS = Object.keys(PAGES);
export const pageLabel = (k) => PAGES[k]?.label || k;
export const tabLabel = (k) => PAGES[k]?.tab || PAGES[k]?.label || k;

// Chaque Artefact est un module indépendant, avec sa propre place : installer Alexandrie n'apporte qu'Alexandrie.
// Le Salon (plusieurs modules dans un même espace, un onglet chacun) n'est qu'une façon de les ranger : Bunny le propose.
export const SALON_PAGES = ["cinema", "radio", "salon", "arcade", "alexandrie", "ensemble"];
export const DEFAULT_MENU = { v: 2, hidden: [], icons: {}, entries: [
  { id: "home", pages: ["home"] },
  { id: "creations", pages: ["creations"] },
  { id: "drive", label: "Nexus Drive", sub: "MONDES · INBOX · TEMPLATES", pages: ["universes", "inbox", "templates"] },
  { id: "tasks", pages: ["tasks"] },
  { id: "vision", pages: ["vision"] },
  { id: "bureau", label: "Bureau", sub: "OUTILS · FOCUS", pages: ["bureau", "@focus"] },
  { id: "comptes", label: "Comptes", sub: "COMPTES · SIMULATEUR · CANDIDATURES", pages: ["comptes", "simulateur", "candidatures"] },
  { id: "boutique", label: "Boutique", sub: "COMMANDES · STAND · SORTIES", pages: ["commandes", "stand", "sorties"] },
  { id: "promo", label: "Faire connaître", sub: "PRÉSENTATION · LIVRET · KIT · PODCASTS", pages: ["presse", "livret", "kit", "podcasts"] },
  { id: "images", label: "Images", sub: "AVANT / APRÈS · GRIBOUILLE · MANNEQUIN", pages: ["avantapres", "gribouille", "mannequin"] },
  { id: "maquettes", pages: ["maquettes"] },
  { id: "bunny", pages: ["@bunny"] },
  ...SALON_PAGES.map((p) => ({ id: "p-" + p, pages: [p] })),
  { id: "journal", pages: ["journal"] },
  { id: "carnet", label: "Carnets", pages: ["carnet", "storyboard"] },
  { id: "diffusion", label: "Diffusion", sub: "PUBLIER · CHIFFRES · LETTRE", pages: ["publish", "stats", "newsletter"] },
  { id: "shop", pages: ["@shop"] },
  { id: "settings", label: "Réglages", sub: "COMPTE · THÈME · SÉCURITÉ", pages: ["settings", "securite"], foot: true },
] };

// Un menu toujours complet : chaque page apparaît une seule fois (dans un espace ou parmi les masquées) ;
// une page nouvelle, inconnue du menu enregistré, prend sa propre place.
// Une page venue du Nexus Shop (module) n'existe que si le module est installé.
export const pageOn = (p, mods) => !!PAGES[p] && (!PAGES[p].module || (mods || []).includes(PAGES[p].module));
export function normMenu(m, mods) {
  if (!m || !Array.isArray(m.entries)) m = DEFAULT_MENU;
  // ancien menu : le Salon d'origine regroupait d'office tous ces modules ; on le défait une fois (un Salon choisi ensuite reste)
  if ((m.v || 1) < 2) m = { ...m, entries: m.entries.flatMap((e) => (e.id === "salon" && !e.grouped ? e.pages.map((p) => ({ id: "p-" + p, pages: [p] })) : [e])) };
  const ok = (p) => pageOn(p, mods);
  const seen = new Set();
  const entries = m.entries.map((e) => ({ ...e, pages: (e.pages || []).filter((p) => ok(p) && !seen.has(p) && seen.add(p)) })).filter((e) => e.pages.length);
  const hidden = (m.hidden || []).filter((p) => ok(p) && !seen.has(p) && seen.add(p));
  // les Créations, nouvelles venues, se rangent juste après le Pont (le cœur de l'Atelier)
  if (!seen.has("creations")) { seen.add("creations"); const at = entries.findIndex((e) => e.pages.includes("home")); entries.splice(at + 1, 0, { id: "creations", pages: ["creations"] }); }
  PAGE_KEYS.forEach((p) => { if (ok(p) && !seen.has(p)) entries.push({ id: "p-" + p, pages: [p] }); });
  const icons = Object.fromEntries(Object.entries(m.icons || {}).filter(([p, r]) => PAGES[p] && r));
  return { v: 2, entries, hidden, icons };
}

// Où vit le menu : la config de l'Atelier (suit le compte) ; une copie sur l'appareil en attendant le serveur
const LS = "nx-at-menu";
const subs = new Set();
const readLocal = () => { try { return JSON.parse(localStorage.getItem(LS) || "null"); } catch (_) { return null; } };
export function useAtelierMenu(at) {
  const [, tick] = useState(0);
  useEffect(() => { const f = () => tick((n) => n + 1); subs.add(f); return () => subs.delete(f); }, []);
  const mods = at?.config?.modules || [];
  const menu = normMenu(at?.config?.menu || readLocal(), mods);
  const save = async (m) => {
    const n = m ? normMenu(m, mods) : null;
    try { if (n) localStorage.setItem(LS, JSON.stringify(n)); else localStorage.removeItem(LS); } catch (_) {}
    subs.forEach((f) => f());
    try { await at.saveConfig({ menu: n || DEFAULT_MENU }); } catch (_) { /* le serveur ne connaît pas encore ce réglage : la copie locale suffit */ }
  };
  return [menu, save];
}

// La page affichée, ramenée à sa page du menu (une œuvre ou un univers ouverts sont dans le Nexus Drive)
export const pageOf = (name) => (name === "universe" ? "universes" : name === "oeuvre" || name === "nouvelle" || name === "rapatriement" || name === "controle" ? "creations" : name);
export const entryOf = (menu, name) => menu.entries.find((e) => e.pages.includes(pageOf(name)));
export const entryLabel = (e) => e.label || (e.pages.length === 1 ? pageLabel(e.pages[0]) : pageLabel(e.pages[0]));
export const entrySub = (e) => e.sub || (e.pages.length === 1 ? PAGES[e.pages[0]]?.sub : e.pages.map(tabLabel).join(" · ").toUpperCase());
export const entryIcon = (e) => PAGES[e.icon] || PAGES[e.pages[0]];
// Une icône se désigne par : une page (son icône habituelle), « ic:<nom> » (une icône du pack de l'Atelier),
// ou « lib:<jeu>:<n> » (la bibliothèque : Pinceau, Craie, Aventure, Pixel).
export const pageIconRef = (menu, p) => menu?.icons?.[p] || p;
export const iconRefOf = (menu, e) => e.icon || (e.pages.length === 1 ? pageIconRef(menu, e.pages[0]) : e.pages[0]);
export function RefIcon({ r, pack, size = 18, fallback }) {
  const x = String(r || fallback || "");
  if (x.startsWith("lib:")) return <LibIcon id={x} size={size} />;
  if (x.startsWith("ic:")) { const n = x.slice(3); if (pack && packNames(pack).includes(n)) return <PackIcon pack={pack} name={n} size={size} />; return RefIcon({ r: fallback || "home", pack, size }); }
  const P = PAGES[x] || PAGES[fallback]; const I = P?.Icon || IoListOutline;
  return P?.ic ? <NxIcon pack={pack} name={P.ic} size={size}><I size={size} /></NxIcon> : <I size={size} />;
}
export function EntryIcon({ e, menu, pack, size = 18 }) { return <RefIcon r={iconRefOf(menu, e)} pack={pack} size={size} fallback={e.pages[0]} />; }

// ===== Modifier le menu =====
const uid = () => "e" + Math.random().toString(36).slice(2, 8);
export const menuOps = {
  // le Salon : les modules de détente installés, rangés ensemble (un onglet chacun), à la place du premier
  salon: (m, pages) => { const i = m.entries.findIndex((e) => e.pages.some((p) => pages.includes(p))); if (i < 0) return m;
    const entries = []; m.entries.forEach((e, k) => { if (k === i) entries.push({ id: "salon", label: "Salon", grouped: true, icon: pages[0], pages }); const left = e.pages.filter((p) => !pages.includes(p)); if (left.length) entries.push({ ...e, pages: left }); });
    return { ...m, hidden: m.hidden.filter((p) => !pages.includes(p)), entries }; },
  // sortir une page de son espace : elle devient une entrée à part, juste après
  separate: (m, p) => { const i = m.entries.findIndex((e) => e.pages.includes(p)); if (i < 0) return { ...m, hidden: m.hidden.filter((x) => x !== p), entries: [...m.entries, { id: uid(), pages: [p] }] };
    const e = m.entries[i]; if (e.pages.length === 1) return m;
    const entries = [...m.entries]; entries[i] = { ...e, pages: e.pages.filter((x) => x !== p) }; entries.splice(i + 1, 0, { id: uid(), pages: [p] }); return { ...m, entries }; },
  hide: (m, p) => ({ ...m, entries: m.entries.map((e) => ({ ...e, pages: e.pages.filter((x) => x !== p) })).filter((e) => e.pages.length), hidden: [...m.hidden.filter((x) => x !== p), p] }),
  // ranger une page dans un autre espace (à la fin de ses onglets)
  moveTo: (m, p, id) => ({ ...m, hidden: m.hidden.filter((x) => x !== p), entries: m.entries.map((e) => e.id === id ? { ...e, pages: [...e.pages.filter((x) => x !== p), p] } : { ...e, pages: e.pages.filter((x) => x !== p) }).filter((e) => e.pages.length) }),
  // nouvel espace, avec une première page
  create: (m, label, p) => { const n = menuOps.hide(m, p); return { ...n, hidden: n.hidden.filter((x) => x !== p), entries: [...n.entries, { id: uid(), label, pages: [p] }] }; },
  rename: (m, id, label, sub) => ({ ...m, entries: m.entries.map((e) => (e.id === id ? { ...e, label: label || undefined, sub: sub || undefined } : e)) }),
  moveEntry: (m, id, d) => { const i = m.entries.findIndex((e) => e.id === id); const j = i + d; if (i < 0 || j < 0 || j >= m.entries.length) return m; const entries = [...m.entries]; [entries[i], entries[j]] = [entries[j], entries[i]]; return { ...m, entries }; },
  movePage: (m, id, p, d) => ({ ...m, entries: m.entries.map((e) => { if (e.id !== id) return e; const i = e.pages.indexOf(p); const j = i + d; if (i < 0 || j < 0 || j >= e.pages.length) return e; const pages = [...e.pages]; [pages[i], pages[j]] = [pages[j], pages[i]]; return { ...e, pages }; }) }),
  // défaire un espace : chacune de ses pages reprend sa place
  dissolve: (m, id) => { const i = m.entries.findIndex((e) => e.id === id); if (i < 0) return m; const entries = [...m.entries]; const [e] = entries.splice(i, 1); entries.splice(i, 0, ...e.pages.map((p) => ({ id: uid(), pages: [p] }))); return { ...m, entries }; },
  setIcon: (m, id, icon) => ({ ...m, entries: m.entries.map((e) => (e.id === id ? { ...e, icon: icon || undefined } : e)) }),
  setPageIcon: (m, p, r) => { const icons = { ...(m.icons || {}) }; if (r) icons[p] = r; else delete icons[p]; return { ...m, icons }; },
};

// Raccourci vers une page, ou vers une sous-section (Cinéma › Séries, une salle d'Alexandrie…)
export const pageShortcut = (p, sub, label) => ({ t: "view", v: p.replace("@", ""), ...(sub ? { sub, label } : {}) });

// Clic droit sur une page ou un onglet : raccourci, séparer, ranger ailleurs, masquer, organiser
export function pageMenu({ at, menu, save, p, openEditor }) {
  return () => {
    const e = menu.entries.find((x) => x.pages.includes(p));
    const others = menu.entries.filter((x) => x !== e && !x.pages.some((q) => q.startsWith("@") && x.pages.length === 1));
    return { title: pageLabel(p), entries: [
      ...(p.startsWith("@") || p === "home" ? [] : [{ label: "Ouvrir sur le côté", onClick: () => window.dispatchEvent(new CustomEvent("nx-cote", { detail: p })) }, "-"]),
      { label: "Ajouter aux raccourcis", icon: <IoBookmarkOutline size={14} />, onClick: () => addShortcut(at, pageShortcut(p)) },
      ...(PAGES[p]?.subs || []).map(([k, l]) => ({ label: `   Raccourci : ${pageLabel(p)} › ${l}`, onClick: () => addShortcut(at, pageShortcut(p, k, `${pageLabel(p)} › ${l}`)) })),
      "-",
      ...(e && e.pages.length > 1 ? [{ label: "En faire une page à part", onClick: () => { save(menuOps.separate(menu, p)); toast.success(`${pageLabel(p)} a sa propre place dans le menu`); } }] : []),
      ...others.slice(0, 12).map((x) => ({ label: `   Ranger dans « ${entryLabel(x)} »`, onClick: () => save(menuOps.moveTo(menu, p, x.id)) })),
      { label: "Nouvel espace avec cette page…", onClick: () => openEditor({ create: p }) },
      { label: "Changer l'icône de la page…", onClick: () => openEditor({ icon: { page: p } }) },
      ...(e && e.pages.length > 1 ? [{ label: `Changer l'icône de « ${entryLabel(e)} »…`, onClick: () => openEditor({ icon: { entry: e.id } }) }] : []),
      ...(p !== "settings" ? [{ label: "Masquer du menu", icon: <IoEyeOffOutline size={14} />, onClick: () => { save(menuOps.hide(menu, p)); toast.message(`${pageLabel(p)} est masquée`, { description: "Réglages › Organiser le menu pour la remettre." }); } }] : []),
      "-",
      { label: "Organiser le menu…", icon: <IoListOutline size={14} />, onClick: () => openEditor({}) },
    ] };
  };
}

// Les onglets de l'espace ouvert
export function GroupTabs({ view, go, onFocus, onBunny, badges = {}, menu, menuFor, pack }) {
  const e = entryOf(menu, view.name); if (!e || e.pages.length < 2) return null;
  const cur = pageOf(view.name);
  return (
    <nav className="at-gtabs" role="tablist" data-testid={`atelier-group-${e.id}`}>
      {e.pages.map((k) => (
        <button key={k} type="button" role="tab" aria-selected={cur === k} className={cur === k ? "on" : ""} onClick={() => (k === "@focus" ? onFocus() : k === "@bunny" ? onBunny() : k === "@shop" ? window.dispatchEvent(new CustomEvent("at-station-go", { detail: { url: "/shop" } })) : go({ name: k }))} {...(menuFor ? pressMenu(menuFor(k)) : {})} data-testid={`atelier-gtab-${k.replace("@", "")}`}>
          <RefIcon r={pageIconRef(menu, k)} pack={pack} size={15} fallback={k} />{tabLabel(k)}{badges[k] ? <i>{badges[k]}</i> : null}
        </button>))}
    </nav>
  );
}

// Toutes les applis, rangées par usage (24 déc., Brichel : « ça prend tellement de place, c'est pas très lisible »)
export const RAYONS = [["Créer", ["manuscrit", "carnet", "maquettes", "storyboard", "livret", "presse", "podcasts", "mannequin", "gribouille", "avantapres", "templates"]], ["Avec les autres", ["@voyage", "@discussion", "@livraisons", "ensemble"]], ["S'organiser", ["home", "creations", "universes", "inbox", "tasks", "vision", "bureau", "@focus", "sorties"]], ["Partager", ["publish", "journal", "newsletter", "stats", "kit", "candidatures", "station"]], ["Lire, écouter, jouer", ["alexandrie", "radio", "cinema", "salon", "arcade"]], ["Tes comptes", ["@comptes", "comptes", "commandes", "stand", "simulateur"]], ["La Station", ["@shop", "@galerie", "@web", "settings", "securite", "devlog"]]];
