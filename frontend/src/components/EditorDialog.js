import SaStation from "@/components/SaStation";
import { Attente } from "@/components/Reponse";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { LICENSES, DEFAULT_LICENSE } from "@/lib/licenses";
import { RatingFields } from "@/components/Classement";
import { ChoixPages } from "@/components/nexus/LesPages";
import { interieurDe, pagesDe, pagesVersManuscrit } from "@/lib/pages";
import { confirmer } from "@/components/Engagement";
import { useQuery } from "@tanstack/react-query";
import VersionHistory from "@/components/VersionHistory";
import { IoPencil, IoSearch, IoClose, IoCloudUploadOutline, IoTrashOutline, IoAddOutline, IoMusicalNotes, IoImageOutline, IoColorWandOutline, IoBookOutline, IoCreateOutline, IoChevronUp, IoChevronDown, IoEyeOutline, IoTimeOutline, IoFilmOutline, IoLinkOutline, IoGameControllerOutline, IoInformationCircleOutline, IoListOutline, IoReaderOutline, IoCheckmark, IoArrowBack, IoMoonOutline, IoSunnyOutline, IoDiscOutline, IoGlobeOutline, IoPricetagOutline, IoStarOutline, IoKeyOutline, IoPartlySunnyOutline, IoRefreshOutline, IoBanOutline, IoFlowerOutline, IoRainyOutline, IoSnowOutline, IoFlameOutline, IoSparklesOutline, IoCloudOutline } from "react-icons/io5";
import { toast } from "sonner";
import { raison } from "@/lib/raison";
import { playUiSound } from "@/lib/sound";
import { posterUrl, getSettings, updateSettings, createCreation, listCreations, updateCreation, uploadAudio, deleteAudio, uploadReadingAudio, deleteReadingAudio, getCreationFull, uploadChapterAudio, deleteChapterAudio, uploadPlanches, deletePlanches, uploadVideo, deleteVideo, uploadAsset, deleteAsset, assetUrl, createJournalEntry, getMembershipPlan } from "@/lib/api";
import PageWriter from "@/components/PageWriter";
import { JournalOeuvre } from "@/components/JournalOeuvre";
import { enDonnees } from "@/lib/enDonnees";
import { ficheMode, setFicheMode, nextFicheMode } from "@/lib/ficheTheme";
import { useCouche } from "@/lib/couches";
import { WORLD_STYLES, WORLD_MASKED, worldStyleOf, usePosterAccent } from "@/components/nexus/world";
import { THEMES as BOOK_LOOKS, THEME_INFO as BOOK_LOOK_INFO } from "@/data/alexandrie/looks";
import WorkReader, { LOOK_OF_WORLD } from "@/components/nexus/WorkReader";
import { fmtOfCreation } from "@/components/nexus/NexusHome";
import { SpineDialog, JaquetteFields, JaqPreview } from "@/components/atelier/AlexCore";
import { kindOfCreation, mergeJaq, useJaqDefault, readFmtOf } from "@/lib/jaquette";
import { jaqPreview as jaqPreviewB } from "@/components/atelier/AlexCore";
import { atelierApi } from "@/lib/atelier";
import { labPrompt } from "@/components/atelier/LabDialog";
import { useWorldThemes, deleteWorldTheme, saveWorldTheme, newWorldKey, WT_BLANK, WT_FONTS, overrideKey, worldOverrideOf } from "@/lib/worldThemes";
import { CLW, MENU_DEF } from "@/components/nexus/NexusWorld";
import WorldPreview from "@/components/nexus/WorldPreview";
import WorldThemeLab from "@/components/nexus/WorldThemeLab";
import "@/components/editor.css";
import Box3D from "@/components/nexus/Box3D";
import "@/components/nexus/launch.css";
// la lecture : livre ou Codex (les anciens choix « VHS » se lisent en Codex, « vinyle » en livre)
const readerSeg = (v) => (v === "vhs" ? "codex" : v === "vinyle" ? "livre" : v || "");

/*
  L'atelier d'une œuvre : un seul éditeur pour créer et modifier chaque aspect,
  de l'identité au monde (ambiance, couleur, fond), au contenu, aux médias et à la publication.
  Ouvert depuis l'accueil (nouvelle création) ou depuis l'œuvre elle-même (bouton Modifier, à côté du cœur).
*/

const empty = {
  univers: "",
  title: "", kanji: "", category: "livres", tagline: "", synopsis: "",
  poster: "", accent: "", world_style: "", reader_format: "", reader_look: "", world_menu: "", win_imgs: {}, units_cols: 0, units_cols_phone: 0, bg_image: "", bg_blur: 32, bg_dim: 0.55, gallery: [], embeds: [], credits: [], license: "", license_note: "", rating: "", rating_topics: [], rating_blur: false,
  launch_type: "reader", launch_label: "Lancer",
  launch_content: "", launch_url: "", film_url: "", video_ratio: "", trailer_url: "", buy_url: "", chapter_display: "button", button_size: "md", unit_label: "", unit_view: "", text_size: "m", unit_display: "movix", episodes: [], chapters: [], tracks: [], coming_soon: false, release_month: "", release_year: "", order: 0, is_paid: false, price_eur: 0, free_chapters: 0, acces: "", acces_palier: "", fiche: "ouverte", status: "",
  intention_enabled: false, intention_title: "Intentions de l'auteur", intention_text: "", intention_images: [], intention_file_id: "", intention_file_name: "",
};

const MONTHS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
const LEGACY = { manga: "hero", vinyle: "eve", roman: "yorha" };
// Les mondes rangés par concept : on choisit d'abord une façon de naviguer, puis un monde, sur l'aperçu réel de l'œuvre
const CONCEPTS = [
  ["classique", "Classique", "La liste à gauche, comme la plupart des jeux", ["manifeste", "lacere", "fresque", "escadre", "cozy", "dossier", "console", "terminal"]],
  ["centre", "Centré", "Le titre et le menu au milieu, l'image autour", ["veillee", "odyssee", "brume", "manoir", "arcade"]],
  ["grille", "Grille", "Des cartes ou des lames qu'on fait défiler au doigt", ["reliques", "eclats", "selection", "base", "sillon"]],
  ["cadran", "Cadran", "Les rubriques posées sur un cercle", ["cadran", "grimoire"]],
];
const STYLE_HINT = {
  cinema: "Bandes noires, grand titre, menu de DVD", vhs: "Écran cathodique, menus d'affichage",
  arcade: "Écran titre, police pixel, PRESS START", yorha: "Papier crème, menus carrés",
  eve: "Verre sombre, lignes fines, losanges", hero: "Panneaux inclinés, couleurs vives",
  cathedrale: "Noir et rouge sang, gothique, cadre gravé", couronne: "Noir et or, halo, filets dorés",
  trait: "Aplats, contours encrés, trames", sengoku: "Encre, coup de pinceau, sceau rouge",
  survivance: "Tons sourds, notes scotchées, sobriété", cristal: "Verre, lumière, typographie fine",
  eclats: "Une lame par rubrique, l'affiche découpée", brume: "Centré, horreur : l'image noyée dans un brouillard qui dérive, un trait rouge sous le choix", manoir: "Centré, horreur : la machine à écrire du manoir, une lumière qui vacille", veillee: "Centré, façon conte : l'image dans un papier déchiré, un ovale orné", odyssee: "Centré, science-fiction : des crochets qui glissent, un écran à lignes",
  grimoire: "Le même barillet sur le côté, en mélancolie : l'image dans un médaillon d'argent, la pluie qui tombe", cadran: "L'image dans un cercle doré, les titres le long de l'anneau", escadre: "Panneaux inclinés, l'affiche comme une planète", manifeste: "Lettres géantes en diagonale, le choix sur une étoile rouge", reliques: "De hautes cartes encadrées qu'on fait tourner au doigt", cozy: "Un carnet à spirale, des cadres crème et bois, des lucioles", lacere: "Des bandes de papier noir déchiré, la choisie en crème", fresque: "De grandes capitales en cascade, la choisie sur un bandeau blanc", dossier: "La fiche du personnel : la photo agrafée, la feuille, le tampon", selection: "Le grand numéro, la carte choisie en grand, les autres en file",
  console: "Un menu de jeu Nexus en clair : boutons numérotés, crochets aux coins, hachures", terminal: "Un menu de jeu Nexus dans le noir : rayures en biais, menu à droite, le choix allumé",
  base: "L'accueil d'un jeu : l'affiche en grand, la tuile Continuer, la mosaïque", sillon: "Pour la musique : la pochette, le disque, les titres",
};
const LAUNCH = [
  ["chapters", "Texte", "Livre ou feuilleton écrit : se lit page par page", IoBookOutline],
  ["album", "Album", "Des titres à écouter", IoDiscOutline],
  ["episodes", "Série vidéo", "Des épisodes en liens (YouTube, Vimeo…)", IoListOutline],
  ["film", "Film", "Lecture dans la plateforme", IoFilmOutline],
  ["reader", "Extrait", "Un texte court à lire", IoReaderOutline],
  ["link", "Lien", "Ouvre un autre site", IoLinkOutline],
  // Pas de jeu vidéo pour l'instant : l'option ne reste visible que pour une création qui l'avait déjà
  ["game", "Jeu", "Le jeu d'arcade", IoGameControllerOutline],
  ["info", "Info", "Présentation seulement", IoInformationCircleOutline],
];
// les sections suivent le chemin d'une œuvre : Créer › Publier › Forger › Vitrine, et le Journal en parallèle
const SECTIONS = [
  ["content", "Contenu"], ["publish", "Publication"], ["objet", "Objet et reliure"], ["id", "Identité"], ["world", "Mondes"], ["wsedit", "Éditeur de monde"], ["themes", "Atelier des mondes"], ["media", "Médias"], ["credits", "Crédits et licence"], ["sound", "Son"], ["journal", "Journal de bord"],
];
// le dock de la page de l'œuvre : [groupe, libellé court, titre, icône]
const DOCK = [["Créer", "Contenu", "Le contenu", IoListOutline], ["Forger", "Objet", "L'objet", IoBookOutline], ["Vitrine", "Vitrine", "La vitrine", IoImageOutline], ["Publier", "Sortie", "La sortie", IoTimeOutline], ["Journal", "Journal", "Le journal", IoReaderOutline]];
const ETAPES = [["Créer", ["content"]], ["Forger", ["objet"]], ["Vitrine", ["id", "world", "media", "credits", "sound"]], ["Publier", ["publish"]], ["Journal", ["journal"]]];
export const CREDIT_ROLES = ["Illustrations", "Écriture", "Couverture", "Musique", "Montage", "Voix", "Animation", "Merci à", "Avec l'aimable autorisation de", "Réalisation", "Scénario", "Couleurs", "Lettrage", "Traduction", "Correction", "Image", "Son", "Inspiration"];
const SWATCHES = ["#e8473f", "#f99e1a", "#e3c48d", "#3fbf7f", "#2bb3c0", "#4d8dff", "#9b6bff", "#f2f2f2"];

const unitHtml = (u) => (u.rich ? (u.content || "") : (u.content ? u.content.split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, "<br/>")}</p>`).join("") : ""));

// Réduit une image avant de la garder (affiche, fond, moodboard) : moins lourd, même rendu à l'écran
const shrink = (file, max = 1600) => new Promise((res, rej) => {
  if (!file?.type?.startsWith("image/")) return rej(new Error("type"));
  const r = new FileReader(); r.onerror = rej;
  r.onload = () => {
    if (file.type === "image/gif" || file.type === "image/svg+xml") return res(r.result);
    const img = new Image();
    img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", 0.86)); };
    img.onerror = rej; img.src = r.result;
  };
  r.readAsDataURL(file);
});
const takeImage = (file, cb, max) => shrink(file, max).then(cb).catch(() => toast.error("Image illisible"));


// Images plus légères : celles du moodboard, des intentions, des chapitres et des épisodes partent en fichiers
// (servis à part et gardés en cache par le navigateur) au lieu d'alourdir la fiche de l'œuvre.
const isData = (v) => typeof v === "string" && v.startsWith("data:image");
const toBlob = (d) => { const [h, b] = d.split(","); const mime = h.match(/data:([^;]+)/)?.[1] || "image/jpeg"; const bin = atob(b); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type: mime }); };
async function offloadImages(cid, f) {
  const up = async (v) => { if (!isData(v)) return v; try { const a = await uploadAsset(cid, toBlob(v), "image", "image.jpg"); return a?.id ? assetUrl(a.id) : v; } catch (_) { return v; } };
  const list = async (arr) => { const out = []; for (const v of arr || []) out.push(await up(v)); return out; };
  const units = async (arr) => { const out = []; for (const u of arr || []) out.push(isData(u.image) ? { ...u, image: await up(u.image) } : u); return out; };
  return { ...f, gallery: await list(f.gallery), intention_images: await list(f.intention_images), chapters: await units(f.chapters), episodes: await units(f.episodes) };
}
const hasData = (f) => [...(f.gallery || []), ...(f.intention_images || []), ...(f.chapters || []).map((u) => u.image), ...(f.episodes || []).map((u) => u.image)].some(isData);
// Brouillon : ce qui n'est pas enregistré survit à un onglet fermé (gardé dans ce navigateur)
const DRAFT = (id) => `sx_draft_creation_${id || "new"}`;
const saveDraft = (id, f) => {
  try { localStorage.setItem(DRAFT(id), JSON.stringify({ at: Date.now(), form: f })); }
  catch (_) { try { const { poster, bg_image, gallery, intention_images, ...light } = f; localStorage.setItem(DRAFT(id), JSON.stringify({ at: Date.now(), form: light, light: true })); } catch (__) {} }
};
const readDraft = (id) => { try { return JSON.parse(localStorage.getItem(DRAFT(id)) || "null"); } catch (_) { return null; } };
const dropDraft = (id) => { try { localStorage.removeItem(DRAFT(id)); } catch (_) {} };

// Petits éléments de l'atelier
const Field = ({ label, hint, children, wide }) => (
  <label className={"rl-f" + (wide ? " wide" : "")}><span className="rl-lbl">{label}</span>{children}{hint && <small className="rl-hint">{hint}</small>}</label>
);
const Toggle = ({ on, onChange, children, testid }) => (
  <button type="button" role="switch" aria-checked={!!on} className={"rl-tg" + (on ? " on" : "")} onClick={() => onChange(!on)} data-testid={testid}><i /><span>{children}</span></button>
);
// L'accès à l'œuvre : libre, à l'achat, avec l'abonnement (palier minimum), ou les deux ; et ce que voit celui qui n'y a pas accès
const UNITE = { chapters: ["chapitre", "chapitres"], episodes: ["épisode", "épisodes"], album: ["titre", "titres"] };

// La sortie, en trois grands choix qu'on voit d'un coup d'œil : QUAND (sortie ou bientôt), OÙ EN EST L'HISTOIRE, QUI PEUT L'OUVRIR.
// Le reste (lien d'achat, place dans le rayon) est replié en bas.
const QUAND = [["", "Disponible", "Elle est sortie : on peut l'ouvrir", IoCheckmark], ["bientot", "Bientôt", "Elle s'annonce : une date, un compte à rebours", IoTimeOutline]];
const AVANCE = [["", "—"], ["en_cours", "En cours"], ["a_venir", "À venir"], ["termine", "Terminée"]];
const QUI = [["libre", "Tout le monde", "Gratuit, ouvert à tous", IoGlobeOutline], ["achat", "À l'achat", "Un prix, une fois", IoPricetagOutline], ["abonnement", "Abonnés", "Tes soutiens", IoStarOutline], ["les_deux", "Achat ou abonnement", "Les deux portes", IoKeyOutline]];
function SortieFields({ form, set, neuve }) { // la date vit sur la page de l'œuvre (OeuvreSortie) ; ici seulement pour une œuvre qui n'existe pas encore
  const { data: plan } = useQuery({ queryKey: ["membership-plan"], queryFn: getMembershipPlan, staleTime: 60000 });
  const tiers = plan?.tiers || [];
  const a = form.acces || (form.is_paid ? "les_deux" : "libre");
  const pick = (v) => { set("acces", v); set("is_paid", v !== "libre"); };
  const vend = a === "achat" || a === "les_deux"; const abo = a === "abonnement" || a === "les_deux";
  const u = UNITE[form.launch_type]; const n = form.free_chapters || 0;
  const palier = tiers.find((t) => t.id === form.acces_palier);
  const prix = Number(form.price_eur || 0).toFixed(2).replace(".", ",") + " €";
  const quand = form.coming_soon ? "bientot" : "";
  const recap = [form.brouillon ? "Brouillon" : form.coming_soon ? `Bientôt${form.release_month ? " · " + form.release_month + " " + (form.release_year || "") : ""}` : "Disponible",
    a === "libre" ? "Gratuit" : a === "achat" ? prix : a === "abonnement" ? (palier ? `Abonnés ${palier.name}+` : "Abonnés") : `${prix} ou abonnement`,
    AVANCE.find(([k]) => k === (form.status || ""))?.[1]].filter((x) => x && x !== "—");
  const [plus, setPlus] = useState(false);
  return (
    <div className="rls" data-testid="editor-acces">
      <div className="rls-recap" aria-live="polite"><i className={"rls-led" + (form.brouillon || form.coming_soon ? " b" : "")} /><span>{recap.join(" · ")}</span></div>

      {neuve && <><p className="rls-k">// QUAND</p>
      <div className="rls-tuiles deux">{QUAND.map(([k, t, d, I]) => <button type="button" key={k || "dispo"} className={"rls-t" + (quand === k ? " on" : "")} onClick={() => set("coming_soon", k === "bientot")} aria-pressed={quand === k} data-testid={k ? "editor-coming-soon" : "editor-dispo"}><I size={22} /><b>{t}</b><small>{d}</small></button>)}</div>
      {form.coming_soon && <div className="rls-row" data-testid="editor-release-section">
        <label><span>MOIS</span><select data-testid="editor-release-month" value={form.release_month || ""} onChange={(e) => set("release_month", e.target.value)}><option value="">—</option>{MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}</select></label>
        <label><span>ANNÉE</span><input type="number" min="2024" max="2100" placeholder="2027" data-testid="editor-release-year" value={form.release_year || ""} onChange={(e) => set("release_year", e.target.value)} /></label>
      </div>}</>}

      <p className="rls-k">// OÙ EN EST L'HISTOIRE</p>
      <div className="rls-piste" role="radiogroup" aria-label="Où en est l'histoire" data-testid="editor-status">
        {AVANCE.map(([k, l], i) => { const on = (form.status || "") === k; const idx = AVANCE.findIndex(([kk]) => kk === (form.status || "")); return <button type="button" role="radio" aria-checked={on} key={k || "aucun"} className={"rls-p" + (on ? " on" : "") + (i <= idx && idx > 0 && i > 0 ? " passe" : "")} onClick={() => set("status", k)} data-testid={`editor-status-${k || "aucun"}`}><i /><span>{l === "—" ? "Rien" : l}</span></button>; })}
      </div>

      <p className="rls-k">// QUI PEUT L'OUVRIR</p>
      <div className="rls-tuiles" data-testid="editor-acces-mode">{QUI.map(([k, t, d, I]) => <button type="button" key={k} className={"rls-t" + (a === k ? " on" : "")} onClick={() => pick(k)} aria-pressed={a === k} data-testid={`editor-acces-mode-${k}`}><I size={22} /><b>{t}</b><small>{k === "achat" && vend ? prix : k === "abonnement" && abo && palier ? `${palier.name} et plus` : d}</small></button>)}</div>
      {a !== "libre" && <div className="rls-detail">
        <div className="rls-row">
          {vend && <label><span>PRIX</span><div className="rls-eur"><input type="number" min="0" step="0.5" data-testid="editor-price" value={form.price_eur} onChange={(e) => set("price_eur", Number(e.target.value))} /><em>€</em></div></label>}
          {abo && <label><span>À PARTIR DU PALIER</span><select value={form.acces_palier || ""} onChange={(e) => set("acces_palier", e.target.value)} data-testid="editor-acces-palier"><option value="">Tout abonné</option>{tiers.map((t) => <option key={t.id} value={t.id}>{t.name} · {t.price_eur} €/mois</option>)}</select></label>}
          {u && <label><span>{u[1].toUpperCase()} OFFERTS</span><input type="number" min="0" step="1" data-testid="editor-free-chapters" value={form.free_chapters} onChange={(e) => set("free_chapters", Number(e.target.value))} /></label>}
        </div>
        <p className="rls-k petit">CE QUE VOIT CELUI QUI N'A PAS ENCORE ACCÈS</p>
        <div className="rls-tuiles deux mini" data-testid="editor-fiche">{[["ouverte", "Fiche ouverte", `Tout l'intérieur, verrouillé${n && u ? ` · ${n} ${u[1]} offerts` : ""}`], ["fermee", "Fiche fermée", "La présentation et la bande-annonce seulement"]].map(([k, t, d]) => <button type="button" key={k} className={"rls-t" + ((form.fiche || "ouverte") === k ? " on" : "")} onClick={() => set("fiche", k)} aria-pressed={(form.fiche || "ouverte") === k}><b>{t}</b><small>{d}</small></button>)}</div>
        <Toggle on={!!form.filigrane_visible} onChange={(v) => set("filigrane_visible", v)} testid="editor-filigrane">Filigrane discret pendant la lecture (le pseudo du lecteur) : une capture dit d'où elle vient</Toggle>
      </div>}

      <button type="button" className={"rls-plus" + (plus ? " on" : "")} onClick={() => setPlus((v) => !v)} aria-expanded={plus}><span>// EN PLUS</span><small>lien d'achat externe · place dans le rayon</small><IoChevronDown /></button>
      {plus && <div className="rls-row">
        <label><span>LIEN D'ACHAT EXTERNE</span><input data-testid="editor-buy-url" value={form.buy_url} onChange={(e) => set("buy_url", e.target.value)} placeholder="https://… (boutique, éditeur)" /></label>
        <label className="court"><span>PLACE DANS LE RAYON</span><input type="number" data-testid="editor-order" value={form.order} onChange={(e) => set("order", e.target.value)} /><small>1 = tout en haut</small></label>
      </div>}
    </div>
  );
}

const Seg = ({ value, onChange, options, testid }) => (
  <div className="rl-seg" role="radiogroup" data-testid={testid}>{options.map(([v, l]) => <button type="button" key={v} role="radio" aria-checked={value === v} className={value === v ? "on" : ""} onClick={() => onChange(v)}>{l}</button>)}</div>
);
const ChoisirImage = lazy(() => import("@/components/image/ChoisirImage")); const ComposerAffiche = lazy(() => import("@/components/affiche/ComposerAffiche"));
const Drop = ({ img, ratio = "2/3", label, onFile, onClear, testid, multiple, onSearch }) => {
  const [over, setOver] = useState(false);
  return (
    <div className={"rl-drop" + (over ? " over" : "") + (img ? " has" : "")} style={{ aspectRatio: ratio }} data-testid={testid}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); const fl = [...(e.dataTransfer.files || [])]; if (fl.length) multiple ? onFile(fl) : onFile(fl[0]); }}>
      {img && <img src={img} alt="" />}
      <label className="rl-drop-in">
        <IoCloudUploadOutline size={20} /><span>{img ? "Remplacer" : label}</span><small>glisser-déposer ou cliquer</small>
        <input type="file" accept="image/*" multiple={multiple} hidden onChange={(e) => { const fl = [...(e.target.files || [])]; e.target.value = ""; if (fl.length) multiple ? onFile(fl) : onFile(fl[0]); }} />
      </label>
      {img && onClear && <button type="button" className="rl-drop-x" onClick={onClear} aria-label="Retirer"><IoTrashOutline size={14} /></button>}
      {onSearch && <button type="button" className="rl-drop-s" onClick={onSearch} title="Ta galerie, Pinterest, films, manga, jeux, livres, photos libres" data-testid={testid ? testid + "-search" : undefined}><IoSearch size={14} /> Chercher une image</button>}
    </div>
  );
};
const FilePick = ({ icon, label, present, file, onPick, onRemove, accept, testid, removeTestid }) => (
  <div className="rl-file">
    <label className={"rl-btn ghost" + (file || present ? " set" : "")} data-testid={testid}>
      {icon}<span>{file ? file.name : present ? `${label} — remplacer` : label}</span>
      <input type="file" accept={accept} hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) onPick(f); }} />
    </label>
    {(file || present) && onRemove && <button type="button" className="rl-ico" onClick={onRemove} data-testid={removeTestid} aria-label="Retirer"><IoTrashOutline /></button>}
  </div>
);

// Les planches d'un chapitre : le document (PDF, CBZ, ZIP ou images) part tout de suite et devient des pages
function PlanchesPick({ cid, ch, i, onPages }) {
  const [prog, setProg] = useState(null);
  const n = ch.pages || 0;
  const envoyer = async (files, mode) => {
    if (!files?.length) return;
    setProg(0);
    try {
      const r = await uploadPlanches(cid, ch.id, files, mode, (p) => setProg(p));
      onPages(r.pages); toast.success(`${r.ajoutees} page${r.ajoutees > 1 ? "s" : ""} ajoutée${r.ajoutees > 1 ? "s" : ""} au chapitre ${i + 1}`);
    } catch (e) { toast.error(e?.response?.data?.detail || "Envoi impossible"); }
    setProg(null);
  };
  if (!cid || !ch.id) return <span className="rl-hint-s">Planches : enregistre d'abord l'œuvre, puis envoie le document du chapitre.</span>;
  return (
    <div className="rl-file" data-testid={`editor-chapter-planches-${i}`}>
      <label className={"rl-btn ghost" + (n ? " set" : "")} title="PDF, CBZ, ZIP ou images">
        <IoImageOutline /><span>{prog != null ? `Envoi… ${Math.round(prog * 100)} %` : n ? `Planches · ${n} page${n > 1 ? "s" : ""} — en ajouter` : "Planches (PDF, CBZ, images)"}</span>
        <input type="file" multiple hidden disabled={prog != null} accept=".pdf,.cbz,.zip,image/*" onChange={(e) => { const f = [...(e.target.files || [])]; e.target.value = ""; envoyer(f, "ajouter"); }} />
      </label>
      {n > 0 && prog == null && <label className="rl-btn ghost" title="Remplacer toutes les pages du chapitre">Remplacer
        <input type="file" multiple hidden accept=".pdf,.cbz,.zip,image/*" onChange={(e) => { const f = [...(e.target.files || [])]; e.target.value = ""; envoyer(f, "remplacer"); }} /></label>}
      {n > 0 && prog == null && <button type="button" className="rl-ico" aria-label="Retirer les planches" onClick={async () => { try { await deletePlanches(cid, ch.id); onPages(0); toast.success("Planches retirées"); } catch (_) { toast.error("Impossible de retirer les planches"); } }}><IoTrashOutline /></button>}
    </div>
  );
}

// Les mondes d'origine qu'on a retirés de la liste (appui long › Retirer) : rangés avec les masqués
const HID_KEY = "nx-ws-hidden";
const readHidden = () => { try { return JSON.parse(localStorage.getItem(HID_KEY) || "[]"); } catch (_) { return []; } };
// Les actions d'une carte de monde, posées sur la carte elle-même
function WsAsk({ label, sub, ok, danger, onOk, onNo, testid, alt, onAlt }) {
  return (
    <span className="rl-wsask" role="dialog" onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); }}>
      <b>{label}</b>{sub && <small>{sub}</small>}
      <span>{alt && <span role="button" tabIndex={0} className="rl-wsask-ok danger" onClick={onAlt} onKeyDown={(e) => e.key === "Enter" && onAlt()} data-testid="wsask-alt">{alt}</span>}<span role="button" tabIndex={0} className={"rl-wsask-ok" + (danger ? " danger" : "")} onClick={onOk} onKeyDown={(e) => e.key === "Enter" && onOk()} data-testid={testid}>{ok}</span><span role="button" tabIndex={0} onClick={onNo} onKeyDown={(e) => e.key === "Enter" && onNo()}>Annuler</span></span>
    </span>
  );
}
// Appui long (téléphone) ou clic droit (ordinateur) : ouvre les actions de la carte
function longPress(fn) {
  let t = null; let done = false;
  const clear = () => { clearTimeout(t); t = null; };
  return {
    onContextMenu: (e) => { e.preventDefault(); fn(); },
    onPointerDown: (e) => { if (e.button !== 0) return; done = false; t = setTimeout(() => { done = true; navigator.vibrate?.(12); fn(); }, 520); },
    onPointerUp: clear, onPointerLeave: clear, onPointerCancel: clear,
    onClickCapture: (e) => { if (done) { e.preventDefault(); e.stopPropagation(); done = false; } },
  };
}

// only : un seul écran de la page de l'œuvre (Le contenu, La sortie, L'objet, La vitrine, La carte, Le journal) ; titre : son nom
export default function EditorDialog({ open, onClose, initial, categories = [], onSaved, onPeek, cover: coverHint, section, only, titre, ancre, histoire, aller, dock = false, objetLivre = null, listeEpisodes = null, enFeuilleton = null, onAffiche }) {
  const myThemes = useWorldThemes();
  const [typeOpen, setTypeOpen] = useState(false);
  const [menu, setMenu] = useState(false); // le « … » du haut
  const [auto, setAuto] = useState(() => { try { return localStorage.getItem("nx-ed-auto") === "1"; } catch (_) { return false; } }); // le bouton (par défaut) ; enregistrer tout seul, au choix
  const setAutoP = (v) => { setAuto(v); try { localStorage.setItem("nx-ed-auto", v ? "1" : "0"); } catch (_) { /* rien */ } };
  const [jaqOpen, setJaqOpen] = useState(false); const jaqDef = useJaqDefault();
  const [lecteur, setLecteur] = useState(null); // aperçu fidèle : le vrai lecteur, avec le brouillon
  const [wsAsk, setWsAsk] = useState(null); // la carte de monde dont les actions sont ouvertes (appui long)
  const [hidden, setHidden] = useState(readHidden);
  // mondes supprimés définitivement (pour toute la Station : réglage de l'admin)
  const { data: siteSet, refetch: refetchSet } = useQuery({ queryKey: ["settings"], queryFn: getSettings, staleTime: 30000 });
  const gone = siteSet?.worlds_deleted || [];
  const [wsDel, setWsDel] = useState(null);
  const delWorld = async (k) => { try { const cur = await getSettings(); await updateSettings({ ...cur, worlds_deleted: [...new Set([...(cur.worlds_deleted || []), k])] }); setWsDel(null); setWsAsk(null); refetchSet(); if ((form.world_style || "") === k) set("world_style", ""); toast.success(`« ${WORLD_STYLES[k] || k} » est supprimé définitivement`); } catch (_) { toast.error("La suppression n'a pas marché (réservée à l'admin)"); } };
  const setHid = (l) => { setHidden(l); try { localStorage.setItem(HID_KEY, JSON.stringify(l)); } catch (_) {} };
  // les anciens mondes (masqués d'office) peuvent être remis dans la liste : « +clé » dans la même liste
  const masques = WORLD_MASKED.filter((k) => !hidden.includes("+" + k));
  const estMasque = (k) => masques.includes(k) || hidden.includes(k);
  const [form, setForm] = useState(empty);
  const [sec, setSec] = useState("id");
  // dock : tout dans un même menu (comme avant). En bas, Contenu · Sortie · Objet · Vitrine · Journal ; on passe de l'un à l'autre et on enregistre une fois.
  const groupeDe = (k) => (ETAPES.find(([, ks]) => ks.includes(k === "themes" || k === "wsedit" ? "world" : k)) || ETAPES[0]); // l'atelier des mondes vit dans « Mondes »
  const SECS = dock ? SECTIONS.filter(([k]) => groupeDe(sec)[1].includes(k)) : only && only.length ? SECTIONS.filter(([k]) => only.includes(k)) : SECTIONS;
  const [dirty, setDirty] = useState(false);
  const dirtyR = useRef(false); dirtyR.current = dirty; const saveOkR = useRef(false), pagesR = useRef(null); // le dernier enregistrement a-t-il réussi ?
  const [askLeave, setAskLeave] = useState(false);
  const [peek, setPeek] = useState(false);
  const [wtFull, setWtFull] = useState(false); // atelier des thèmes en plein écran
  const [draft, setDraft] = useState(null); // brouillon trouvé à l'ouverture
  const [mode, setMode] = useState(() => ficheMode()); const dark = mode === "noir";
  const toggleDark = () => setMode((m) => { const n = nextFicheMode(m); setFicheMode(n); return n; });
  const [showHistory, setShowHistory] = useState(!!histoire);
  const [fullState, setFullState] = useState("ok"); // ok | loading | error — on n'enregistre jamais une version incomplète
  const [saving, setSaving] = useState(false);
  const [audioFile, setAudioFile] = useState(null);
  const [readingFile, setReadingFile] = useState(null);
  const [chapterFiles, setChapterFiles] = useState({});
  const [trackFiles, setTrackFiles] = useState({}); // id du titre → fichier à envoyer à l'enregistrement
  const [filmFile, setFilmFile] = useState(null);
  const [trailerFile, setTrailerFile] = useState(null);
  const [intentionFile, setIntentionFile] = useState(null);
  const [videoProg, setVideoProg] = useState({ film: 0, trailer: 0 });
  const [writing, setWriting] = useState(null); // { key: "chapters" | "episodes", i }
  const [composer, setComposer] = useState(false); const [affComposee, setAffComposee] = useState(initial?.affiche?.v ? initial.affiche : null); const [sansAffiche, setSansAffiche] = useState(false);
  const choisirAffiche = () => setPick({ label: "Son affiche", donnees: 1400, put: (d) => { set("poster", d); setSansAffiche(false); setAffComposee(null); } });
  const [pick, setPick] = useState(null); // recherche d'image façon Alexandrie : { label, cur, put }
  const autoAccent = usePosterAccent(!open ? null : form.poster && form.poster.length > 4 ? form.poster : coverHint || null);
  const keyRef = useRef(null);

  useEffect(() => {
    if (open) {
      const base = initial ? { ...empty, ...initial } : { ...empty, category: categories[0]?.key || "livres" };
      setFullState("ok"); setSec(section && (!only || only.includes(section)) ? section : only?.[0] || "content"); setTypeOpen(false); setDraft(readDraft(initial?.id)); setDirty(false); setAskLeave(false); setPeek(false); setShowHistory(!!histoire);
      setForm(base); setAudioFile(null); setReadingFile(null); setChapterFiles({}); setFilmFile(null); setTrailerFile(null); setIntentionFile(null); setVideoProg({ film: 0, trailer: 0 }); setWriting(null);
      // on charge la version complète (images comprises) pour ne rien perdre en enregistrant
      if (initial && initial.id) {
        setFullState("loading");
        getCreationFull(initial.id).then((full) => { setForm({ ...empty, ...full }); setFullState("ok"); })
          .catch(() => { setFullState("error"); toast.error("Impossible de charger la création complète — enregistrement bloqué pour protéger tes épisodes"); });
      }
    }
  }, [open, initial]); // eslint-disable-line

  // Brouillon : gardé quelques instants après chaque modification
  useEffect(() => { if (!open || !dirty) return; const t = setTimeout(() => saveDraft(initial?.id, form), 900); return () => clearTimeout(t); }, [open, dirty, form]); // eslint-disable-line
  // Enregistrer tout seul (au choix) : peu après chaque changement, sans fermer
  useEffect(() => { if (!open || !auto || !dirty || saving || fullState !== "ok" || !initial?.id) return; const t = setTimeout(() => saveRef.current?.(), 1400); return () => clearTimeout(t); }, [open, auto, dirty, form, saving, fullState]); // eslint-disable-line
  const saveRef = useRef(null);
  // Rei t'emmène à un endroit précis (la classification, les crédits…) : on y descend
  useEffect(() => { if (!open || !ancre || fullState !== "ok") return; const t = setTimeout(() => document.getElementById(ancre)?.scrollIntoView({ behavior: "smooth", block: "start" }), 350); return () => clearTimeout(t); }, [open, ancre, fullState]);
  // Aperçu en direct : le monde derrière l'atelier suit tes réglages
  useEffect(() => { if (open && onPeek) onPeek(form); }, [open, form]); // eslint-disable-line
  useEffect(() => () => onPeek?.(null), []); // eslint-disable-line

  // Clavier : Échap pour fermer (avec confirmation si rien n'est enregistré), Ctrl/Cmd + S pour enregistrer
  keyRef.current = (e) => {
    if (!open || writing) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); save(); }
    else if (e.key === "Escape" && document.querySelector(".afx,.chx")) return; // l'affiche ou le choix d'image est par-dessus
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (peek) setPeek(false); else tryClose(); }
  };
  useEffect(() => { const h = (e) => keyRef.current?.(e); window.addEventListener("keydown", h, true); return () => window.removeEventListener("keydown", h, true); }, []);

  // Les univers déjà utilisés, proposés pendant la saisie
  const { data: allCreations = [] } = useQuery({ queryKey: ["creations"], queryFn: () => listCreations(), enabled: !!open });
  const universList = useMemo(() => [...new Set(allCreations.map((c) => (c.univers || "").trim()).filter(Boolean))].sort(), [allCreations]);
  const [plBusy, setPlBusy] = useState(false);
  const [dragU, setDragU] = useState(null); // { k, i, over }
  const [typeAsk, setTypeAsk] = useState(null); // changer de type : { v, sens: "feuilleton" | "serie" }, l'écran qui dit ce qui change
  const [pvDev, setPvDev] = useState(() => (typeof window !== "undefined" && window.innerWidth <= 760 ? "phone" : "pc"));
  const [wsNew, setWsNew] = useState(false); const [wsName, setWsName] = useState(""); const [wsSaving, setWsSaving] = useState(false);
  const [wsTab, setWsTab] = useState("tout"); // on voit d'abord tous les mondes, puis on filtre par façon de naviguer
  const [wsReplay, setWsReplay] = useState(0);
  useEffect(() => { if (open) setWsTab("tout"); }, [open, initial?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // dans la page de l'œuvre, l'éditeur sort comme il est entré (0,2 s)
  const [sortant, setSortant] = useState(false);
  const close = () => { onPeek?.(null); if (dock) { setSortant(true); setTimeout(onClose, 200); } else onClose(); };
  const tryClose = () => (dirty ? setAskLeave(true) : close());
  // le geste retour du téléphone : il ferme l'éditeur, sauf s'il reste des changements (on pose la question)
  useCouche(!!open && dock, () => { if (dirtyR.current) { setAskLeave(true); return false; } close(); return true; });
  if (!open) return null;
  const isEdit = Boolean(initial && initial.id);
  const upd = (fn) => { setDirty(true); setForm(fn); };
  const set = (k, v) => upd((f) => ({ ...f, [k]: v }));

  // listes (chapitres, épisodes) : ajouter, modifier, retirer, déplacer
  const addEp = () => set("episodes", [...(form.episodes || []), { title: "", description: "", url: "", image: "" }]);
  const updEp = (i, k, v) => set("episodes", form.episodes.map((e, x) => (x === i ? { ...e, [k]: v } : e)));
  const delEp = (i) => set("episodes", form.episodes.filter((_, x) => x !== i));
  const addCh = () => set("chapters", [...(form.chapters || []), { title: "", content: "", description: "", image: "", rich: true, has_music: false }]);
  const updCh = (i, k, v) => set("chapters", form.chapters.map((c, x) => (x === i ? { ...c, [k]: v } : c)));
  const delCh = (i) => { set("chapters", form.chapters.filter((_, x) => x !== i)); setChapterFiles((f) => { const n = {}; Object.entries(f).forEach(([k, v]) => { const j = Number(k); if (j < i) n[j] = v; else if (j > i) n[j - 1] = v; }); return n; }); };
  const move = (key, i, d) => {
    const j = i + d; const list = [...(form[key] || [])]; if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]]; set(key, list);
    if (key === "chapters") setChapterFiles((f) => { const n = { ...f }; const a = n[i]; const b = n[j]; delete n[i]; delete n[j]; if (b) n[i] = b; if (a) n[j] = a; return n; });
  };
  // Déplacer d'un coup (glisser-déposer), inverser toute la liste
  const moveTo = (key, from, to) => {
    if (from === to || to < 0) return; const list = [...(form[key] || [])]; const [x] = list.splice(from, 1); list.splice(Math.min(to, list.length), 0, x); set(key, list);
    if (key === "chapters") setChapterFiles((f) => { const idx = (form[key] || []).map((_, k) => k); const [y] = idx.splice(from, 1); idx.splice(Math.min(to, idx.length), 0, y); const n = {}; idx.forEach((old, nw) => { if (f[old]) n[nw] = f[old]; }); return n; });
  };
  const reverse = (key) => { const list = [...(form[key] || [])].reverse(); set(key, list); if (key === "chapters") setChapterFiles((f) => { const n = {}; const L = list.length; Object.entries(f).forEach(([k, v]) => { n[L - 1 - Number(k)] = v; }); return n; }); };
  // Une playlist YouTube devient une liste d'épisodes (titres compris), qu'on range ensuite comme on veut
  const importPlaylist = async () => {
    const u = (await labPrompt("Lien de la playlist YouTube (il contient « list= »)", ""));
    const l = (String(u || "").match(/[?&]list=([\w-]+)/) || [])[1]; if (!u) return; if (!l) { toast.error("Ce lien ne contient pas de playlist (« list= »)"); return; }
    setPlBusy(true);
    try {
      const ids = await atelierApi.ytPlaylist(l); if (!ids?.length) { toast.error("Playlist vide ou privée"); setPlBusy(false); return; }
      let t = {}; try { t = await atelierApi.ytTitles(ids.slice(0, 100).join(",")); } catch (_) { /* titres plus tard */ }
      const have = new Set((form.episodes || []).map((e) => (e.url || "").match(/[\w-]{11}/g)?.find((x) => ids.includes(x))).filter(Boolean));
      const add = ids.filter((v) => !have.has(v)).map((v, k) => ({ title: t?.[v]?.title || `Épisode ${(form.episodes || []).length + k + 1}`, description: "", url: `https://www.youtube.com/watch?v=${v}`, image: "" }));
      set("episodes", [...(form.episodes || []), ...add]); toast.success(`${add.length} épisode${add.length > 1 ? "s" : ""} ajouté${add.length > 1 ? "s" : ""} — range-les comme tu veux`);
    } catch (_) { toast.error("Playlist introuvable"); }
    setPlBusy(false);
  };
  const removeChapterMusic = async (i) => {
    const ch = form.chapters[i];
    if (isEdit && ch?.id) { try { await deleteChapterAudio(initial.id, ch.id); } catch (_) {} }
    updCh(i, "has_music", false);
    setChapterFiles((f) => { const n = { ...f }; delete n[i]; return n; });
    toast.success("Musique du chapitre retirée");
  };

  const addImages = (key, files) => [...files].slice(0, 12).forEach((f) => takeImage(f, (d) => upd((p) => ({ ...p, [key]: [...(p[key] || []), d] })), 1600));
  const delImage = (key, i) => set(key, (form[key] || []).filter((_, x) => x !== i));
  const moveImage = (key, i, d) => { const l = [...(form[key] || [])]; const j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; set(key, l); };

  const addEmbed = () => set("embeds", [...(form.embeds || []), { platform: "youtube", url: "", label: "" }]);
  const updEmbed = (i, k, v) => set("embeds", form.embeds.map((e, x) => (x === i ? { ...e, [k]: v } : e)));
  const delEmbed = (i) => set("embeds", form.embeds.filter((_, x) => x !== i));
  // Crédits : qui a travaillé sur l'œuvre (ou l'artiste dont on utilise le travail)
  const addCredit = (role = "") => set("credits", [...(form.credits || []), { name: "", role, link: "" }]);
  const updCredit = (i, k, v) => set("credits", (form.credits || []).map((c, x) => (x === i ? { ...c, [k]: v } : c)));
  const delCredit = (i) => set("credits", (form.credits || []).filter((_, x) => x !== i));
  const moveCredit = (i, d) => { const l = [...(form.credits || [])]; const j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; set("credits", l); };

  const save = async () => {
    saveOkR.current = false;
    if (saving) return;
    if (!form.title.trim()) { setSec("id"); return toast.error("Le titre est requis"); }
    if (isEdit && fullState !== "ok") return toast.error(fullState === "loading" ? "Chargement de la création en cours… réessaie dans un instant" : "La création complète n'a pas pu être chargée : ferme et rouvre l'éditeur");
    const cachee = (x) => !x || x.brouillon || x.coming_soon;
    if (isEdit && cachee(initial) && !form.brouillon && (!form.coming_soon || initial.brouillon) && !(await confirmer({ id: initial.id, titre: form.title, mot: form.coming_soon ? "Annoncer" : "Publier" }))) return;
    setSaving(true);
    try {
      let payload = { ...form, order: Number(form.order) || 0 };
      // Les Intentions rejoignent le Making of : elles deviennent une entrée du journal de bord liée à l'œuvre
      if (isEdit && payload.intention_enabled && (payload.intention_text || (payload.intention_images || []).length)) {
        try {
          if (hasData(payload)) payload = await offloadImages(initial.id, payload);
          const imgs = payload.intention_images || [];
          await createJournalEntry({ title: payload.intention_title || "Intentions de l'auteur", subtitle: "", creation_id: initial.id, date: new Date().toISOString().slice(0, 10), cover: imgs[0] || "", published: true, show_home: false,
            blocks: [{ type: "text", text: payload.intention_text || "" }, ...imgs.map((url) => ({ type: "image", url }))] });
          payload = { ...payload, intention_enabled: false };
          toast.success("Tes Intentions sont maintenant une entrée du Making of");
        } catch (_) { toast.error("Les Intentions n'ont pas pu passer dans le Making of (elles restent enregistrées)"); }
      }
      if (isEdit && hasData(payload)) payload = await offloadImages(initial.id, payload);
      let saved = isEdit ? await updateCreation(initial.id, payload, true) : await createCreation(payload);
      // un feuilleton devenu série vidéo : son manuscrit reste dans l'Atelier, mais n'est plus relié à cette œuvre
      if (isEdit && initial.launch_type === "chapters" && payload.launch_type === "episodes") {
        try { const A = await import("@/lib/atelier"); const items = (await A.bootstrapAvecAttente())?.items || [];
          for (const m of items.filter((i) => i.kind === "document" && i.fields?.manuscrit?.creation_id === initial.id)) await A.atelierApi.updateItem(m.id, A.pickItem({ ...m, fields: { ...m.fields, manuscrit: { ...m.fields.manuscrit, creation_id: "", plan: (m.fields.manuscrit.plan || []).map(({ published, ...n }) => n) } } })); // eslint-disable-line no-unused-vars
        } catch (_) { /* le manuscrit pourra être délié à la main */ }
      }
      if (!isEdit && hasData(payload)) { payload = await offloadImages(saved.id, payload); saved = await updateCreation(saved.id, payload, true); }
      if (audioFile) await uploadAudio(saved.id, audioFile);
      if (readingFile) await uploadReadingAudio(saved.id, readingFile);
      if (filmFile) await uploadVideo(saved.id, "film", filmFile, (p) => setVideoProg((s) => ({ ...s, film: p })));
      if (trailerFile) await uploadVideo(saved.id, "trailer", trailerFile, (p) => setVideoProg((s) => ({ ...s, trailer: p })));
      if (intentionFile) {
        try {
          const a = await uploadAsset(saved.id, intentionFile, "file", intentionFile.name);
          await updateCreation(saved.id, { ...payload, intention_file_id: a.id, intention_file_name: a.name }, true);
        } catch { toast.error("Dossier trop lourd (max 12 Mo) ?"); }
      }
      // musique de chaque chapitre (les chapitres gardent leur ordre : on les retrouve par position)
      for (const [i, file] of Object.entries(chapterFiles)) {
        const ch = saved.chapters?.[Number(i)];
        if (ch && file) { try { await uploadChapterAudio(saved.id, ch.id, file); } catch (_) { toast.error(`Musique du chapitre ${Number(i) + 1} trop lourde (max 12 Mo) ?`); } }
      }
      // les titres d'un album : le fichier part à l'enregistrement, puis le titre retient son média (jamais public)
      const ids = {};
      for (const [tid, file] of Object.entries(trackFiles)) {
        try { const a = await uploadAsset(saved.id, file, "track", file.name); if (a?.id) ids[tid] = a.id; }
        catch (_) { toast.error(`« ${file.name} » trop lourd (max 12 Mo) ?`); }
      }
      if (Object.keys(ids).length) await updateCreation(saved.id, { ...payload, tracks: (payload.tracks || []).map((t) => (ids[t.id] ? { ...t, audio_id: ids[t.id] } : t)) }, true);
      const garde = new Set((payload.tracks || []).map((t) => ids[t.id] || t.audio_id).filter(Boolean));
      for (const t of (initial?.tracks || [])) if (t.audio_id && !garde.has(t.audio_id)) deleteAsset(t.audio_id).catch(() => {});
      if (!auto) toast.success(isEdit ? "Création mise à jour" : "Création ajoutée");
      if (pagesR.current && isEdit) { const M = pagesR.current; pagesR.current = null; pagesVersManuscrit(initial.id, M).catch(() => toast.warning("Le Manuscrit n'a pas pu suivre les nouvelles pages : rouvre-le pour vérifier son papier.")); }
      dropDraft(isEdit ? initial.id : null); setDirty(false); saveOkR.current = true; onSaved?.(saved); if (!only && !dock) close();
    } catch { toast.error("Erreur lors de l'enregistrement"); } finally { setSaving(false); }
  };

  saveRef.current = save;
  const removeAudio = async () => { if (audioFile) { setAudioFile(null); return; } if (!isEdit) return; await deleteAudio(initial.id); set("has_audio", false); toast.success("Ambiance supprimée"); };
  const removeReading = async () => { if (readingFile) { setReadingFile(null); return; } if (!isEdit) return; await deleteReadingAudio(initial.id); set("has_reading_audio", false); toast.success("Musique de lecture supprimée"); };
  const pickVideo = (kind, file) => {
    if (file.size > 200 * 1024 * 1024) return toast.error("Vidéo trop lourde (max 200 Mo). Utilise plutôt un lien.");
    setDirty(true); if (kind === "film") setFilmFile(file); else setTrailerFile(file);
  };
  const removeFilm = async () => { if (filmFile) { setFilmFile(null); return; } if (!isEdit) return; await deleteVideo(initial.id, "film"); set("has_film", false); toast.success("Film supprimé"); };
  const removeTrailer = async () => { if (trailerFile) { setTrailerFile(null); return; } if (!isEdit) return; await deleteVideo(initial.id, "trailer"); set("has_trailer", false); toast.success("Bande-annonce supprimée"); };

  const wUnit = writing && form[writing.key]?.[writing.i];
  const updUnit = (patch) => upd((f) => ({ ...f, [writing.key]: f[writing.key].map((u, x) => (x === writing.i ? { ...u, ...patch } : u)) }));

  // ce que l'atelier sait de l'œuvre
  const catLabel = categories.find((c) => c.key === form.category)?.label || form.category;
  const wsAuto = worldStyleOf({ ...form, world_style: "" }, catLabel);
  const wsCur = LEGACY[form.world_style] || form.world_style || "";
  const wsMine = myThemes.find((d) => d.key === wsCur);
  const ws = wsMine ? (WORLD_STYLES[wsMine.base] ? wsMine.base : wsAuto) : WORLD_STYLES[wsCur] ? wsCur : wsAuto;
  const lesPages = ["chapters", "reader"].includes(form.launch_type) && !form.sens_lecture && <div className="rl-pages" data-testid="editor-pages"><p className="rl-sub"><b>Les pages</b><span>L'intérieur du livre, tel que tes lecteurs le voient. Pendant la lecture, le crayon ouvre le même réglage.</span></p><ChoixPages v={pagesDe(form, LOOK_OF_WORLD[ws] || "didone")} set={(M) => { pagesR.current = M; set("reader_interieur", interieurDe(M)); }} codex={readFmtOf(form.reader_format || form.jaquette?.format || "livre") === "codex"} /></div>;
  const wsOrig = !wsMine ? worldOverrideOf(ws) : null; // le monde d'origine, tel que l'artiste l'a modifié pour toute la Station
  const acc = form.accent || autoAccent || "var(--brand)";
  const units = form.launch_type === "chapters" ? form.chapters || [] : form.launch_type === "episodes" ? form.episodes || [] : null;
  const isAlb = form.launch_type === "album";
  const checks = [
    ["Titre", !!form.title.trim(), "id"], ["Affiche", !!(form.poster && form.poster.length > 4) || !!form.has_poster, "id"], ["Résumé", !!form.synopsis.trim(), "id"],
    ["Contenu", isAlb ? (form.tracks || []).some((t) => t.audio_id || trackFiles[t.id]) : units ? units.length > 0 : form.launch_type === "film" ? !!(form.film_url || form.has_film || filmFile) : form.launch_type === "link" ? !!form.launch_url : form.launch_type === "reader" ? !!form.launch_content : true, "content"],
    ["Image paysage", !!(form.bg_image && form.bg_image.length > 4) || !!form.has_bg, "world"],
  ];
  const count = { credits: (form.credits || []).filter((c) => c.name?.trim()).length || null, content: isAlb ? (form.tracks || []).length || null : units ? units.length : null, media: (form.gallery || []).length + (form.embeds || []).length + (form.trailer_url || form.has_trailer || trailerFile ? 1 : 0) };
  const cover = form.poster && form.poster.length > 4 ? form.poster : sansAffiche ? null : isEdit && initial?.has_poster ? posterUrl(initial.id, initial.updated_at) : coverHint || null;
  const bgPrev = form.bg_image && form.bg_image.length > 4 ? form.bg_image : cover;

  // les titres d'un album
  const newId = () => (window.crypto?.randomUUID ? window.crypto.randomUUID() : "t" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
  const updTr = (i, patch) => set("tracks", (form.tracks || []).map((t, x) => (x === i ? { ...t, ...patch } : t)));
  const addTr = () => set("tracks", [...(form.tracks || []), { id: newId(), title: "", duration: 0, lyrics: "", credits: "", note: "", clip_url: "", price_eur: 0, preview_start: 0 }]);
  const delTr = (i) => { const t = form.tracks[i]; setTrackFiles((f) => { const n = { ...f }; delete n[t.id]; return n; }); set("tracks", form.tracks.filter((_, x) => x !== i)); };
  const moveTr = (i, d) => { const L = [...(form.tracks || [])]; const j = i + d; if (j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]]; set("tracks", L); };
  const pickTr = (i, f) => {
    const t = form.tracks[i]; setDirty(true); setTrackFiles((x) => ({ ...x, [t.id]: f }));
    const a = new Audio(); const u = URL.createObjectURL(f); a.preload = "metadata";
    a.onloadedmetadata = () => { const d = Math.round(a.duration || 0); updTr(i, { duration: d, title: t.title || f.name.replace(/\.[^.]+$/, "") }); URL.revokeObjectURL(u); };
    a.onerror = () => URL.revokeObjectURL(u); a.src = u;
  };
  const mm = (v) => { v = Math.max(0, Math.round(v || 0)); return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}`; };
  const secs = (txt) => { const m = String(txt).trim().match(/^(\d+)(?::(\d{1,2}))?$/); return m ? (m[2] != null ? Number(m[1]) * 60 + Number(m[2]) : Number(m[1])) : 0; };
  const TrackList = () => {
    const list = form.tracks || [];
    return (
      <div className="rl-units" data-testid="editor-tracks">
        <div className="rl-sub"><b>Titres</b><span className="rl-count">{String(list.length).padStart(2, "0")}</span>
          <button type="button" className="rl-btn" onClick={addTr} data-testid="editor-add-track"><IoAddOutline /> Ajouter un titre</button></div>
        <p className="rl-hint-s">Un fichier MP3 par titre (12 Mo au plus). Sans achat, on entend 30 secondes à partir du moment que tu choisis. Les paroles et le fichier entier ne partent qu'aux acheteurs.</p>
        {list.length === 0 && <p className="rl-empty">Aucun titre pour l'instant.</p>}
        {list.map((t, i) => (
          <article key={t.id || i} className="rl-unit rl-track" data-testid={`editor-track-${i}`}>
            <span className="rl-unit-n">{String(i + 1).padStart(2, "0")}</span>
            <div className="rl-unit-b">
              <input className="rl-in" value={t.title || ""} onChange={(e) => updTr(i, { title: e.target.value })} placeholder={`Titre ${i + 1}`} data-testid={`editor-track-title-${i}`} />
              <FilePick icon={<IoMusicalNotes />} label={t.duration ? `Le son · ${mm(t.duration)}` : "Le son (MP3)"} present={!!(t.audio_id || t.has_audio)} file={trackFiles[t.id]} accept="audio/mpeg,audio/mp3,.mp3" testid={`editor-track-audio-${i}`}
                onPick={(f) => pickTr(i, f)} />
              <div className="rl-row">
                <Field label="Extrait à partir de" hint="Minutes:secondes, par exemple 1:05 pour le refrain."><input className="rl-in mono" defaultValue={mm(t.preview_start)} onBlur={(e) => updTr(i, { preview_start: secs(e.target.value) })} data-testid={`editor-track-preview-${i}`} /></Field>
                {form.is_paid && <Field label="Prix du titre seul (€)" hint="0 : vendu seulement avec l'album."><input className="rl-in mono" type="number" min="0" step="0.01" value={t.price_eur || 0} onChange={(e) => updTr(i, { price_eur: Number(e.target.value) })} data-testid={`editor-track-price-${i}`} /></Field>}
              </div>
              <input className="rl-in" value={t.clip_url || ""} onChange={(e) => updTr(i, { clip_url: e.target.value })} placeholder="Le clip (YouTube, Vimeo…), facultatif" data-testid={`editor-track-clip-${i}`} />
              <textarea className="rl-in" rows={3} value={t.note || ""} onChange={(e) => updTr(i, { note: e.target.value })} placeholder="Le mot de l'artiste : l'histoire du morceau, comment il est né (visible par tous, même sans achat)" data-testid={`editor-track-note-${i}`} />
              <details className="rl-more"><summary>Paroles et crédits</summary>
                <textarea className="rl-in" rows={6} value={t.lyrics || ""} onChange={(e) => updTr(i, { lyrics: e.target.value })} placeholder="Les paroles" data-testid={`editor-track-lyrics-${i}`} />
                <textarea className="rl-in" rows={3} value={t.credits || ""} onChange={(e) => updTr(i, { credits: e.target.value })} placeholder="Les crédits du titre (composition, voix, mix…)" />
              </details>
            </div>
            <div className="rl-unit-side">
              <button type="button" className="rl-ico" onClick={() => moveTr(i, -1)} disabled={i === 0} aria-label="Monter"><IoChevronUp /></button>
              <button type="button" className="rl-ico" onClick={() => moveTr(i, 1)} disabled={i === list.length - 1} aria-label="Descendre"><IoChevronDown /></button>
              <button type="button" className="rl-ico danger" onClick={() => delTr(i)} aria-label="Retirer le titre"><IoTrashOutline /></button>
            </div>
          </article>
        ))}
      </div>
    );
  };
  const UnitList = ({ k }) => {
    const list = form[k] || []; const isCh = k === "chapters";
    return (
      <div className="rl-units">
        <div className="rl-sub"><b>{isCh ? "Chapitres" : "Épisodes"}</b><span className="rl-count">{String(list.length).padStart(2, "0")}</span>
          <button type="button" className="rl-btn" onClick={isCh ? addCh : addEp} data-testid={isCh ? "editor-add-chapter" : "editor-add-episode"}><IoAddOutline /> Ajouter</button>
          {!isCh && <button type="button" className="rl-btn" onClick={importPlaylist} disabled={plBusy} data-testid="editor-import-playlist">{plBusy ? "…" : "Depuis une playlist"}</button>}
          {list.length > 1 && <button type="button" className="rl-btn" onClick={() => reverse(k)} title="Inverser l'ordre (le plus récent en premier, ou l'inverse)" data-testid={`editor-reverse-${k}`}>⇅ Inverser</button>}</div>
        {list.length > 1 && <p className="rl-hint-s">Glisse une carte par sa poignée ⠿ pour la ranger ailleurs, ou utilise les flèches.</p>}
        {list.length === 0 && <p className="rl-empty">Aucun {isCh ? "chapitre" : "épisode"} pour l'instant.</p>}
        {list.map((u, i) => (
          <article key={i} className={"rl-unit" + (dragU?.k === k && dragU.over === i && dragU.i !== i ? " drop" : "")} data-testid={isCh ? `editor-chapter-${i}` : `editor-episode-${i}`}
            onDragOver={(e) => { if (dragU?.k !== k) return; e.preventDefault(); if (dragU.over !== i) setDragU({ ...dragU, over: i }); }}
            onDrop={(e) => { if (dragU?.k !== k) return; e.preventDefault(); moveTo(k, dragU.i, i); setDragU(null); }}>
            <span className="rl-unit-n rl-grip" draggable onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", String(i)); } catch (_) { /* rien */ } setDragU({ k, i, over: i }); }} onDragEnd={() => setDragU(null)} title="Glisser pour déplacer">⠿ {String(i + 1).padStart(2, "0")}</span>
            <span className="rl-thumbw"><label className="rl-thumb" title="Image">
              {u.image ? <img src={u.image} alt="" /> : <IoImageOutline size={18} />}
              <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) takeImage(f, (d) => (isCh ? updCh(i, "image", d) : updEp(i, "image", d)), 1280); }} />
            </label>
            <button type="button" className="rl-thumb-s" onClick={() => setPick({ label: `${isCh ? "Chapitre" : "Épisode"} ${i + 1}`, wide: !isCh, cur: u.image, put: (url) => (isCh ? updCh(i, "image", url) : updEp(i, "image", url)) })} title="Chercher une image" aria-label="Chercher une image" data-testid={`editor-unit-search-${i}`}><IoSearch size={12} /></button></span>
            <div className="rl-unit-b">
              <input className="rl-in" value={u.title || ""} onChange={(e) => (isCh ? updCh(i, "title", e.target.value) : updEp(i, "title", e.target.value))} placeholder={`${isCh ? "Chapitre" : "Épisode"} ${i + 1}`} />
              <textarea className="rl-in" rows={2} value={u.description || ""} onChange={(e) => (isCh ? updCh(i, "description", e.target.value) : updEp(i, "description", e.target.value))} placeholder="Résumé affiché dans la liste" data-testid={isCh ? `editor-chapter-desc-${i}` : undefined} />
              {!isCh && <input className="rl-in" value={u.url || ""} onChange={(e) => updEp(i, "url", e.target.value)} placeholder="Lien (optionnel)" />}
              <div className="rl-unit-acts">
                {(isCh || (u.content && !u.url)) && <button type="button" className="rl-btn" onClick={() => setWriting({ key: k, i })} data-testid={isCh ? `editor-chapter-write-${i}` : `editor-episode-write-${i}`}><IoCreateOutline /> {u.content ? "Modifier le texte" : "Rédiger"}</button>}
                {isCh && <FilePick icon={<IoMusicalNotes />} label="Musique du chapitre" present={u.has_music} file={chapterFiles[i]} accept="audio/*" testid={`editor-chapter-music-${i}`} removeTestid={`editor-chapter-music-remove-${i}`}
                  onPick={(f) => { setDirty(true); setChapterFiles((cf) => ({ ...cf, [i]: f })); }} onRemove={() => removeChapterMusic(i)} />}
                {isCh && <PlanchesPick cid={isEdit ? initial.id : null} ch={u} i={i} onPages={(n) => setForm((f) => ({ ...f, chapters: f.chapters.map((c, x) => (x === i ? { ...c, pages: n } : c)) }))} />}
              </div>
            </div>
            <div className="rl-unit-side">
              <button type="button" className="rl-ico" onClick={() => move(k, i, -1)} disabled={i === 0} aria-label="Monter"><IoChevronUp /></button>
              <button type="button" className="rl-ico" onClick={() => move(k, i, 1)} disabled={i === list.length - 1} aria-label="Descendre"><IoChevronDown /></button>
              <button type="button" className="rl-ico danger" onClick={() => (isCh ? delCh(i) : delEp(i))} data-testid={isCh ? `editor-chapter-delete-${i}` : undefined} aria-label="Retirer"><IoTrashOutline /></button>
            </div>
          </article>
        ))}
        {isCh && list.length > 0 && <p className="rl-hint">Sans musique propre, un chapitre reprend la musique de lecture générale (section Son).</p>}
      </div>
    );
  };

  const ImageGrid = ({ k, testid }) => (
    <div className="rl-grid">
      {(form[k] || []).map((g, i) => (
        <figure key={i} className="rl-gi">
          <img src={g} alt="" />
          <figcaption>
            <button type="button" onClick={() => moveImage(k, i, -1)} aria-label="Avant"><IoChevronUp style={{ rotate: "-90deg" }} /></button>
            <button type="button" onClick={() => moveImage(k, i, 1)} aria-label="Après"><IoChevronDown style={{ rotate: "-90deg" }} /></button>
            <button type="button" onClick={() => delImage(k, i)} aria-label="Retirer"><IoTrashOutline /></button>
          </figcaption>
        </figure>
      ))}
      <div className="rl-gi add"><Drop ratio="1/1" label="Ajouter" multiple onFile={(fl) => addImages(k, fl)} testid={testid} onSearch={() => setPick({ label: "Moodboard", cur: "", put: (u) => set(k, [...(form[k] || []), u]) })} /></div>
    </div>
  );

  // changer de type sans rien perdre : entre « Texte » et « Série vidéo », un écran dit d'abord ce qui change
  const changerType = (v) => {
    const eps = form.episodes || []; const chs = form.chapters || [];
    if (v === "chapters" && form.launch_type === "episodes" && eps.length && !chs.length) { setTypeAsk({ v, sens: "feuilleton" }); return false; }
    if (v === "episodes" && form.launch_type === "chapters" && chs.length && !eps.length && !form.sens_lecture) { setTypeAsk({ v, sens: "serie" }); return false; }
    setTypeAsk(null); set("launch_type", v); return true;
  };
  const appliquerType = async () => {
    const t = typeAsk; if (!t) return;
    // depuis la page de l'œuvre : un seul geste, comme la question — on enregistre ce qui attend, puis le feuilleton passe dans le Manuscrit
    if (t.sens === "feuilleton" && enFeuilleton && initial?.launch_type === "episodes") { setTypeAsk(null); if (dirtyR.current) { await save(); if (!saveOkR.current) { toast.error("Tes réglages en attente n'ont pas pu être enregistrés : le passage en feuilleton attend. Réessaie."); return; } } enFeuilleton(); return; }
    if (!form.world_style) set("world_style", worldStyleOf(form, catLabel)); if (!form.object_format) set("object_format", fmtOfCreation(form, catLabel)); // ce que voient les visiteurs ne bouge pas
    if (t.sens === "feuilleton") { set("chapters", (form.episodes || []).map((e) => { const { url, ...r } = e; return { ...r, content: r.content || "", rich: r.rich ?? /<\/?(p|h\d|blockquote|br)/i.test(r.content || "") }; })); set("episodes", []); if (!form.unit_label) set("unit_label", "Épisodes"); set("serie_video", false); } // eslint-disable-line no-unused-vars
    else { set("episodes", (form.chapters || []).map((ch) => { const { planches, pages, has_music, locked, ...r } = ch; return { ...r, url: r.url || "", rich: !!r.rich }; })); set("chapters", []); set("serie_video", true); } // eslint-disable-line no-unused-vars
    set("launch_type", t.v); setTypeAsk(null); setTypeOpen(false);
    toast.success(t.sens === "feuilleton" ? "C'est un feuilleton : enregistre, puis « Le contenu » le ramène dans le Manuscrit" : "C'est une série vidéo : enregistre, puis ajoute un lien à chaque épisode");
  };
  const body = {
    themes: <WorldThemeLab form={form} set={set} creationId={isEdit ? initial.id : null} bg={bgPrev} cover={cover} onPeek={onPeek && isEdit ? () => setPeek(true) : undefined} full={wtFull} onFull={setWtFull} />,
    id: (
      <>
        <div className="rl-two">
          <div className="rl-aff" data-testid="editor-affiche">
            <button type="button" className={"rl-aff-v" + (cover ? "" : " vide")} onClick={() => (isEdit ? setComposer(true) : choisirAffiche())} aria-label={isEdit ? "Composer l'affiche" : "Choisir une image"}>{cover ? <img src={cover} alt="L'affiche" /> : <b>{form.kanji || (form.title || "·")[0]}</b>}</button>
            <div>
              {isEdit && <button type="button" className="go" onClick={() => setComposer(true)} data-testid="editor-composer"><IoColorWandOutline size={20} /> {affComposee ? "Retoucher l'affiche" : "Composer l'affiche"}</button>}
              <button type="button" onClick={choisirAffiche} data-testid="editor-poster-upload"><IoImageOutline size={20} /> Choisir une image</button>
              {cover && <button type="button" onClick={() => { set("poster", ""); setSansAffiche(true); }} data-testid="editor-poster-x"><IoTrashOutline size={20} /> Retirer</button>}
            </div>
          </div>
          <div className="rl-stack">
            <Field label="Titre"><input className="rl-in big" data-testid="editor-title" value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Le nom de l'œuvre" autoFocus={!isEdit} /></Field>
            <Field label="Accroche" hint="Une ligne sous le titre (auteur, slogan, sous-titre)."><input className="rl-in" data-testid="editor-tagline" value={form.tagline} onChange={(e) => set("tagline", e.target.value)} /></Field>
            <div className="rl-row">
              <Field label="Catégorie"><select className="rl-in" data-testid="editor-category" value={form.category} onChange={(e) => set("category", e.target.value)}>{categories.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}</select></Field>
              <Field label="Emblème" hint="Un caractère, sur la tranche et la couverture."><input className="rl-in mono" data-testid="editor-kanji" maxLength={3} value={form.kanji} onChange={(e) => set("kanji", e.target.value)} /></Field>
            </div>
            <Field label="Univers" hint="Le monde de l'œuvre. Les œuvres du même univers sont regroupées sur l'accueil et sur la page de l'univers."><input className="rl-in" list="nx-univers-list" data-testid="editor-univers" value={form.univers || ""} onChange={(e) => set("univers", e.target.value)} placeholder="Ex. Les Fonctionnaires de la Mort" />
              <datalist id="nx-univers-list">{universList.map((u) => <option key={u} value={u} />)}</datalist></Field>
          </div>
        </div>
        <Field label="Résumé" hint={`${form.synopsis.length} caractères — 300 à 500, c'est l'idéal pour la notice.`} wide><textarea className="rl-in" rows={5} data-testid="editor-synopsis" value={form.synopsis} onChange={(e) => set("synopsis", e.target.value)} /></Field>
      </>
    ),
    wsedit: (
      <>
        <div className="rl-wsed-top">
          <button type="button" className="rl-btn" onClick={() => { setWsNew(false); setWsName(""); setSec("world"); }} data-testid="ws-back"><IoArrowBack size={15} /> Tous les mondes</button>
          <span className="rl-wsed-name"><small>Éditeur de monde</small><b>{wsMine ? wsMine.name : WORLD_STYLES[ws]}</b></span>
        </div>
        {(() => {
          const look = form.world_look || {};
          const saveAs = async () => { const name = wsName.trim(); if (!name || wsSaving) return; setWsSaving(true);
            try { const key = newWorldKey(); await saveWorldTheme({ ...WT_BLANK, key, name, base: ws, look: { ...(((wsMine || wsOrig) && (wsMine || wsOrig).look) || {}), ...look } }); set("world_style", key); set("world_look", {}); setWsNew(false); setWsName(""); toast.success(`« ${name} » est dans tes mondes`); }
            catch (_) { toast.error("Le monde n'a pas pu être enregistré"); } finally { setWsSaving(false); } };
          const update = async () => { if (!wsMine || wsSaving) return; setWsSaving(true);
            try { await saveWorldTheme({ ...wsMine, look: { ...(wsMine.look || {}), ...look } }); set("world_look", {}); toast.success(`« ${wsMine.name} » est à jour`); }
            catch (_) { toast.error("Le monde n'a pas pu être enregistré"); } finally { setWsSaving(false); } };
          // Modifier l'original : le monde d'origine change pour toutes les œuvres qui l'utilisent (rien n'est copié)
          const saveOrig = async () => { if (wsMine || wsSaving) return; setWsSaving(true);
            try { await saveWorldTheme({ ...WT_BLANK, ...(wsOrig || {}), key: overrideKey(ws), name: WORLD_STYLES[ws], base: ws, menu: form.world_menu || (wsOrig && wsOrig.menu) || "", look: { ...((wsOrig && wsOrig.look) || {}), ...look } }); set("world_look", {}); set("world_menu", ""); toast.success(`« ${WORLD_STYLES[ws]} » est modifié pour toute la Station`); }
            catch (e) { toast.error("Le monde n'a pas pu être enregistré : " + raison(e)); } finally { setWsSaving(false); } };
          const resetOrig = async () => { if (!wsOrig || wsSaving) return; setWsSaving(true);
            try { await deleteWorldTheme(overrideKey(ws)); set("world_look", {}); toast.success(`« ${WORLD_STYLES[ws]} » est revenu à l'original`); }
            catch (e) { toast.error("Impossible de revenir à l'original : " + raison(e)); } finally { setWsSaving(false); } };
          return (
            !wsNew && !wsName ? <div className="rl-wsave mini" data-testid="ws-save">
              <span className="rl-wsave-t"><small>{wsMine ? "Ces réglages s'appliquent à cette œuvre." : `Tu modifies « ${WORLD_STYLES[ws]} ». Garde-le pour cette œuvre, modifie l'original pour toutes, ou fais-en une copie.`}</small></span>
              <span className="rl-wsave-f">
                {!wsMine && <button type="button" className="rl-btn primary" onClick={saveOrig} disabled={wsSaving} data-testid="ws-save-orig">Modifier l'original</button>}
                {!wsMine && wsOrig && <button type="button" className="rl-btn ghost" onClick={resetOrig} disabled={wsSaving} data-testid="ws-reset-orig">Revenir à l'original</button>}
                <button type="button" className="rl-btn" onClick={() => setWsName(" ")} data-testid="ws-save-open">{wsMine ? "Enregistrer comme nouveau monde…" : "Faire une copie…"}</button>
                {wsMine && <button type="button" className="rl-btn" onClick={update} disabled={wsSaving} data-testid="ws-save-update">Mettre à jour « {wsMine.name} »</button>}
              </span>
            </div> :
            <div className={"rl-wsave" + (wsNew ? " new" : "")} data-testid="ws-save">
              <div className="rl-wsave-t"><b>{wsNew ? "Nouveau monde" : "Garder ces réglages"}</b><small>{wsNew ? `Il part de ${wsMine ? wsMine.name : WORLD_STYLES[ws]}. Règle tout en dessous, puis donne-lui un nom : il rejoint « Mes mondes » et sert pour tes autres œuvres.` : "Ce que tu règles s'applique à cette œuvre. Pour le réutiliser ailleurs, enregistre-le comme un monde."}</small></div>
              <div className="rl-wsave-f">
                <input className="rl-in" value={wsName.trimStart()} onChange={(e) => setWsName(e.target.value || " ")} onKeyDown={(e) => { if (e.key === "Enter") saveAs(); }} placeholder="Nom du monde" maxLength={40} aria-label="Nom du nouveau monde" autoFocus data-testid="ws-name" />
                <button type="button" className="rl-btn primary" onClick={saveAs} disabled={!wsName.trim() || wsSaving} data-testid="ws-save-new">Enregistrer comme monde</button>
                <button type="button" className="rl-btn ghost" onClick={() => { setWsNew(false); setWsName(""); }} data-testid="ws-save-cancel">Annuler</button>
                {wsMine && !wsNew && <button type="button" className="rl-btn" onClick={update} disabled={wsSaving} data-testid="ws-save-update">Mettre à jour « {wsMine.name} »</button>}
              </div>
            </div>);
        })()}
        <div className="rl-wsed">
        <div className={"rl-wsreal dev-" + pvDev} data-testid="ws-real">
          <WorldPreview key={ws + ":" + wsReplay + pvDev} t={{ ...WT_BLANK, base: ws, look: wsMine ? wsMine.look : wsOrig ? wsOrig.look : undefined }} form={form} cover={cover} bg={bgPrev} replay={wsReplay} device={pvDev} />
          <div className="rl-wsreal-bar">
            <span><b>{wsMine ? wsMine.name : WORLD_STYLES[ws]}</b>{!wsCur && <em>automatique</em>}</span>
            <span className="rl-pvdev" role="radiogroup" aria-label="Aperçu sur">{[["phone", "Téléphone"], ["pc", "Ordinateur"]].map(([k, l]) => <button type="button" role="radio" key={k} aria-checked={pvDev === k} className={pvDev === k ? "on" : ""} onClick={() => setPvDev(k)} data-testid={"ws-dev-" + k}>{l}</button>)}</span><button type="button" onClick={() => setWsReplay((n) => n + 1)} data-testid="ws-replay">Rejouer l'entrée</button>
            {onPeek && isEdit && <button type="button" onClick={() => setPeek(true)} data-testid="ws-peek">Voir en grand</button>}
          </div>
        </div>
        {(() => { const wl = form.world_look || {}; const setWl = (k, v) => set("world_look", { ...wl, [k]: v }); const setMany = (o) => set("world_look", { ...wl, ...o });
          const COLS = [["hl", "Accent", "Boutons, choix, traits"], ["bg", "Fond", "Derrière l'image et les voiles"], ["title", "Titres", "Le nom de l'œuvre, les grands titres"], ["ink", "Texte", "Les rubriques et les résumés"], ["sel", "Texte du choix", "La rubrique sélectionnée"]];
          const PALS = [["Nuit", { hl: "#d4a64a", bg: "#0b0d14", title: "#f3e6c8", ink: "#d9d2c3", sel: "#ffffff" }], ["Papier", { hl: "#c0392b", bg: "#f1ebe0", title: "#1d1a16", ink: "#3a332a", sel: "#ffffff" }], ["Sang", { hl: "#b3241c", bg: "#0d0605", title: "#efdcae", ink: "#d8c7a8", sel: "#fff6e2" }], ["Néon", { hl: "#e6ff2b", bg: "#120f24", title: "#ffffff", ink: "#c9c2ff", sel: "#14132b" }], ["Glace", { hl: "#8fd0ff", bg: "#06121a", title: "#eaf6ff", ink: "#bcd3df", sel: "#06121a" }], ["Forêt", { hl: "#7fbf6a", bg: "#0c140e", title: "#eef5e6", ink: "#c6d3bf", sel: "#0c140e" }]];
          const FX = [["", "D'origine", IoRefreshOutline], ["none", "Aucun", IoBanOutline], ["petals", "Pétales", IoFlowerOutline], ["rain", "Pluie", IoRainyOutline], ["snow", "Neige", IoSnowOutline], ["embers", "Braises", IoFlameOutline], ["stars", "Étoiles", IoStarOutline], ["fireflies", "Lucioles", IoSparklesOutline], ["particles", "Poussières", IoCloudOutline]];
          const hex6 = (v) => (/^#[0-9a-f]{6}$/i.test(v || "") ? v : "");
          const any = Object.values(wl).some((v) => v !== "" && v != null);
          return (
          <div className="rl-wlook" data-testid="ws-look">
            <div className="rl-wl-head">
              <span className="rl-wl-mini" aria-hidden="true"><WorldPreview thumb key={"mini" + ws} t={{ ...WT_BLANK, base: ws }} form={form} cover={cover} bg={bgPrev} /></span>
              <div><h4>{wsNew ? "Réglages du nouveau monde" : "Réglages de ce monde"}</h4><p>{wsNew ? "Ils partent avec le monde quand tu l'enregistres." : "Pour cette œuvre. La miniature suit chaque réglage."}</p>
                {any && <button type="button" className="rl-wl-reset" onClick={() => set("world_look", {})} data-testid="ws-reset">Tout remettre d'origine</button>}</div>
            </div>
            <section className="rl-wl-sec"><h5>Couleurs</h5>
              <div className="rl-wl-pals">{PALS.map(([n, o]) => <button type="button" key={n} className="rl-wl-pal" onClick={() => setMany(o)} data-testid={"ws-pal-" + n}><i style={{ background: o.bg }}><b style={{ background: o.hl }} /><em style={{ background: o.title }} /></i>{n}</button>)}</div>
              {COLS.map(([k, l, h]) => (
                <div className="rl-wl-col" key={k}>
                  <label className="rl-wl-sw" style={{ "--c": hex6(wl[k]) || "transparent" }}><input type="color" value={hex6(wl[k]) || "#888888"} onChange={(e) => setWl(k, e.target.value)} aria-label={"Couleur : " + l} data-testid={"ws-c-" + k} />{!wl[k] && <span>?</span>}</label>
                  <span className="rl-wl-ct"><b>{l}</b><small>{wl[k] ? wl[k].toUpperCase() : "D'origine"} · {h}</small></span>
                  {wl[k] && <button type="button" className="rl-wl-x" onClick={() => setWl(k, "")} aria-label={"Remettre " + l + " d'origine"}>D'origine</button>}
                </div>))}
            </section>
            <section className="rl-wl-sec"><h5>Image de fond</h5>
              <div className="rl-wl-seg" role="radiogroup" aria-label="Couleurs de l'image">{[["", "D'origine"], ["couleur", "En couleur"], ["nb", "Noir et blanc"]].map(([v, l]) => <button type="button" role="radio" aria-checked={(wl.img || "") === v} key={v} className={(wl.img || "") === v ? "on" : ""} onClick={() => setWl("img", v)} data-testid={"ws-img-" + (v || "auto")}>{l}</button>)}</div>
              <div className="rl-wl-rng"><span><b>Voile</b><small>{wl.veil == null || wl.veil === "" ? "D'origine" : wl.veil + " %"}</small></span><input type="range" min="0" max="90" step="5" value={wl.veil == null || wl.veil === "" ? 0 : wl.veil} onChange={(e) => setWl("veil", +e.target.value)} aria-label="Voile sur l'image" data-testid="ws-veil" />{wl.veil != null && wl.veil !== "" && <button type="button" className="rl-wl-x" onClick={() => setWl("veil", "")}>D'origine</button>}</div>
              <div className="rl-wl-rng"><span><b>Flou</b><small>{wl.blur ? wl.blur + " px" : "Aucun"}</small></span><input type="range" min="0" max="20" step="1" value={wl.blur || 0} onChange={(e) => setWl("blur", +e.target.value)} aria-label="Flou de l'image" data-testid="ws-blur" /></div>
            </section>
            <section className="rl-wl-sec"><h5>Polices</h5>
              {[["font_t", "Titres", "ts", "Taille du titre"], ["font_b", "Menu et texte", "ms", "Taille du menu"]].map(([k, l, sk, sl]) => (
                <div className="rl-wl-font" key={k}><span className="rl-wl-ct"><b>{l}</b><small>{wl[k] || "D'origine"}</small></span>
                  <div className="rl-wl-ftiles" role="radiogroup" aria-label={l}>
                    <button type="button" role="radio" aria-checked={!wl[k]} className={!wl[k] ? "on" : ""} onClick={() => setWl(k, "")} data-testid={"ws-" + k + "-auto"}><b>Aa</b><small>D'origine</small></button>
                    {WT_FONTS.map(([f, d]) => <button type="button" role="radio" key={f} aria-checked={wl[k] === f} className={wl[k] === f ? "on" : ""} onClick={() => setWl(k, f)} style={{ fontFamily: `"${f}"` }} title={d} data-testid={"ws-" + k + "-" + f}><b>{k === "font_t" ? (form.title || "Titre de l'œuvre") : "Commencer"}</b><small style={{ fontFamily: "inherit" }}>{f}</small></button>)}
                  </div>
                  <div className="rl-wl-rng"><span><b>{sl}</b><small>{wl[sk] ? wl[sk] + " %" : "D'origine"}</small></span><input type="range" min="50" max="160" step="5" value={wl[sk] || 100} onChange={(e) => setWl(sk, +e.target.value === 100 ? "" : +e.target.value)} aria-label={sl} data-testid={"ws-" + sk} /></div>
                </div>))}
            </section>
            <section className="rl-wl-sec"><h5>Effet</h5>
              <div className="rl-wl-fx">{FX.map(([v, l, Ic]) => <button type="button" key={v || "auto"} className={(wl.fx || "") === v ? "on" : ""} onClick={() => setWl("fx", v)} aria-pressed={(wl.fx || "") === v} data-testid={"ws-fx-" + (v || "auto")}><Ic size={22} /><span>{l}</span></button>)}</div>
              {wl.fx !== "none" && <div className="rl-wl-seg" role="radiogroup" aria-label="Quantité">{[["peu", "Peu"], ["", "Normal"], ["beaucoup", "Beaucoup"]].map(([v, l]) => <button type="button" role="radio" aria-checked={(wl.fx_q || "") === v} key={v} className={(wl.fx_q || "") === v ? "on" : ""} onClick={() => setWl("fx_q", v)} data-testid={"ws-fxq-" + (v || "n")}>{l}</button>)}</div>}
            </section>
            <section className="rl-wl-sec"><h5>Ouverture</h5>
              <button type="button" role="switch" aria-checked={wl.intro !== "off"} className={"rl-wl-sw2" + (wl.intro !== "off" ? " on" : "")} onClick={() => setWl("intro", wl.intro === "off" ? "" : "off")} data-testid="ws-intro"><i /><span>{wl.intro === "off" ? "Sans cinématique : on entre directement" : "La cinématique joue à l'entrée du monde"}</span></button>
            </section>
          </div>); })()}
        </div>
      </>
    ),
    world: (
      <>
        <p className="rl-sub rl-sub-col"><b>Le monde de l'œuvre</b><span>Choisis ton monde, c'est appliqué tout de suite. Le crayon ouvre l'éditeur de monde (couleurs, polices, tailles, effets). Appui long : le retirer de la liste, ou le supprimer définitivement.</span></p>
        <div className="rl-concepts" role="tablist" aria-label="Façon de naviguer">
          {[["tout", "Tout", "Tous les mondes, et l'automatique"], ...CONCEPTS].map(([ck, cl, cd]) => (
            <button type="button" role="tab" key={ck} aria-selected={wsTab === ck} className={"rl-concept c-" + ck + (wsTab === ck ? " on" : "")} onClick={() => setWsTab(ck)} data-testid={`ws-concept-${ck}`}>
              <span className="rl-cpt-sch" aria-hidden="true"><i /><i /><i /><i /></span>
              <b>{cl}</b><small>{cd}</small>
            </button>
          ))}
        </div>
        <div className="rl-ws rl-ws-real">
          {wsTab === "tout" && (
            <button type="button" className={"rl-wsc" + (!wsCur ? " on" : "")} onClick={() => set("world_style", "")} data-testid="wst-style-auto">
              <span className="rl-wsthumb"><WorldPreview thumb t={{ ...WT_BLANK, base: wsAuto }} form={form} cover={cover} bg={bgPrev} /></span>
              <strong>Automatique</strong><small>{WORLD_STYLES[wsAuto]}, d'après le type</small>
            </button>
          )}
          {Object.entries(WORLD_STYLES).filter(([k]) => k !== "sillon" || form.launch_type === "album" || form.category === "musique" || wsCur === k).filter(([k]) => !gone.includes(k)).filter(([k]) => !estMasque(k) || wsCur === k)
            .filter(([k]) => (wsTab === "tout" ? true : (CONCEPTS.find((c) => c[0] === wsTab) || [, , , []])[3].includes(k))).map(([k, label]) => (
            <button type="button" key={k} className={"rl-wsc" + (wsCur === k ? " on" : "")} onClick={() => { playUiSound("select"); set("world_style", k); }} {...longPress(() => setWsAsk(k))} data-testid={`wst-style-${k}`}>
              {wsDel === k && <WsAsk label={`Supprimer « ${label} » définitivement ?`} sub="Il disparaît de l'éditeur pour toute la Station, sans retour. Les œuvres qui l'utilisaient repassent en automatique." ok="Supprimer" danger testid={`ws-del-${k}`} onOk={() => delWorld(k)} onNo={() => setWsDel(null)} />}
              {wsAsk === k && <WsAsk alt="Supprimer définitivement" onAlt={() => { setWsAsk(null); setWsDel(k); }} label={`Retirer « ${label} » de la liste ?`} sub="Il reste disponible dans « Mondes masqués »." ok="Retirer" onOk={() => { setHid(WORLD_MASKED.includes(k) ? hidden.filter((x) => x !== "+" + k) : [...hidden, k]); setWsAsk(null); toast.success(`« ${label} » retiré de la liste`); }} onNo={() => setWsAsk(null)} />}
              <span className="rl-wsthumb"><WorldPreview thumb t={{ ...WT_BLANK, base: k, look: worldOverrideOf(k)?.look }} form={form} cover={cover} bg={bgPrev} /></span>
              <strong>{label}{wsCur === k && <em className="rl-wsc-on">choisi</em>}</strong><small>{STYLE_HINT[k]}</small>
              <span role="button" tabIndex={0} className="rl-wsc-pen" aria-label={"Modifier " + label} title="Modifier ce monde" onClick={(e) => { e.stopPropagation(); set("world_style", k); setWsNew(false); setSec("wsedit"); }} onKeyDown={(e) => { if (e.key === "Enter") { e.stopPropagation(); set("world_style", k); setSec("wsedit"); } }} data-testid={"ws-edit-" + k}><IoPencil size={15} /></span>
            </button>
          ))}
        </div>
        <p className="rl-sub"><b>Mes mondes</b><span>Ceux que tu as créés avec l'éditeur de monde. Le crayon les modifie.</span></p>
        <div className="rl-ws" data-testid="editor-my-themes">
          {myThemes.map((d) => (
            <button type="button" key={d.key} className={"rl-wsc" + (form.world_style === d.key ? " on" : "")} onClick={() => set("world_style", d.key)} {...longPress(() => setWsAsk(d.key))} data-testid={`wst-style-${d.key}`}>
              {wsAsk === d.key && <WsAsk label={`Supprimer le monde « ${d.name} » ?`} sub="Les œuvres qui l'utilisent repassent en automatique." ok="Supprimer" danger testid={`wst-del-${d.key}`} onOk={async () => { setWsAsk(null); try { await deleteWorldTheme(d.key); if (form.world_style === d.key) set("world_style", ""); toast.success("Monde supprimé"); } catch (e) { toast.error("Suppression impossible : " + raison(e)); } }} onNo={() => setWsAsk(null)} />}
              <span className="rl-wsthumb"><WorldPreview thumb t={{ ...WT_BLANK, base: WORLD_STYLES[d.base] ? d.base : wsAuto, look: d.look }} form={form} cover={cover} bg={bgPrev} /></span>
              <strong>{d.name}</strong><small>D'après {WORLD_STYLES[d.base] || d.base}</small>
              <span role="button" tabIndex={0} className="rl-wsc-pen" aria-label={"Modifier " + d.name} title="Modifier ce monde" onClick={(e) => { e.stopPropagation(); set("world_style", d.key); setWsNew(false); setSec("wsedit"); }} onKeyDown={(e) => { if (e.key === "Enter") { e.stopPropagation(); set("world_style", d.key); setWsNew(false); setSec("wsedit"); } }} data-testid={"ws-edit-" + d.key}><IoPencil size={15} /></span>
            </button>
          ))}
          {<button type="button" className="rl-wsc rl-wsc-new" onClick={() => { setWsNew(true); setWsName(""); setSec("wsedit"); }} data-testid="editor-open-studio"><span className="rl-mini rl-mini-new">+</span><strong>Créer un monde</strong><small>Pars du monde choisi, règle tout, donne-lui un nom</small></button>}
        </div>
        {CLW.includes(ws) && (() => { const def = (wsOrig && wsOrig.menu) || MENU_DEF[ws] || "gauche"; const v = form.world_menu || def; return (
          <div className="rl-modes" role="radiogroup" aria-label="Le côté du menu" data-testid="editor-world-menu">
            {[["gauche", "Menu à gauche"], ["droite", "Menu à droite"]].map(([k, l]) => (
              <button type="button" role="radio" aria-checked={v === k} key={k} className={v === k ? "on" : ""} onClick={() => set("world_menu", k === def ? "" : k)} data-testid={"editor-world-menu-" + k}>{l}{k === def ? " (le monde)" : ""}</button>))}
          </div>); })()}
        {[...masques, ...hidden.filter((x) => !x.startsWith("+"))].some((k) => k !== wsCur && !gone.includes(k)) && (
          <details className="rl-masked">
            <summary>Mondes masqués ({[...new Set([...masques, ...hidden.filter((x) => !x.startsWith("+"))])].filter((k) => k !== wsCur && !gone.includes(k)).length})</summary>
            <div className="rl-ws">
              {[...new Set([...masques, ...hidden.filter((x) => !x.startsWith("+"))])].filter((k) => k !== wsCur && WORLD_STYLES[k] && !gone.includes(k)).map((k) => (
                <button type="button" key={k} className="rl-wsc" onClick={() => set("world_style", k)} {...longPress(() => setWsAsk(k))} data-testid={`wst-style-${k}`}>
                  {wsDel === k && <WsAsk label={`Supprimer « ${WORLD_STYLES[k]} » définitivement ?`} sub="Il disparaît de l'éditeur pour toute la Station, sans retour." ok="Supprimer" danger testid={`ws-del-${k}`} onOk={() => delWorld(k)} onNo={() => setWsDel(null)} />}
                  {wsAsk === k && <WsAsk label={`Remettre « ${WORLD_STYLES[k]} » dans la liste ?`} ok="Remettre" alt="Supprimer définitivement" onAlt={() => { setWsAsk(null); setWsDel(k); }} onOk={() => { setHid(hidden.includes(k) ? hidden.filter((x) => x !== k) : [...hidden, "+" + k]); setWsAsk(null); toast.success(`« ${WORLD_STYLES[k]} » est de retour dans la liste`); }} onNo={() => setWsAsk(null)} />}
                  <span className={"rl-mini m-" + k} style={{ "--a": acc, backgroundImage: bgPrev ? `url(${bgPrev})` : undefined }}><b>{form.title || "Titre"}</b><i /><i /><i /></span>
                  <strong>{WORLD_STYLES[k]}</strong><small>{STYLE_HINT[k]}</small>
                </button>
              ))}
            </div>
          </details>
        )}
        {(form.launch_type === "chapters" || form.launch_type === "episodes") && (<>
          <p className="rl-sub"><b>Grille des {form.launch_type === "chapters" ? "chapitres" : "épisodes"}</b><span>Combien de vignettes par ligne sur ordinateur. Peu de chapitres : grandes vignettes ; beaucoup : plus compact.</span></p>
          {[["units_cols", "Ordinateur", [0, 1, 2, 3, 4, 5], "editor-cols-"], ["units_cols_phone", "Téléphone", [0, 1, 2, 3], "editor-pcols-"]].map(([key, lab, opts, tid]) => (
            <div className="rl-colsrow" key={key}>
              <span className="rl-cols-l">{lab}</span>
              <div className="rl-cols" role="radiogroup" aria-label={lab} data-testid={key === "units_cols" ? "editor-units-cols" : "editor-units-cols-phone"}>
                {opts.map((n) => (
                  <button type="button" key={n} role="radio" aria-checked={(Number(form[key]) || 0) === n} className={(Number(form[key]) || 0) === n ? "on" : ""} onClick={() => set(key, n)} data-testid={`${tid}${n}`}>
                    <span className="rl-cols-m" aria-hidden="true">{n === 0 ? <em>A</em> : Array.from({ length: n }, (_, i) => <i key={i} />)}</span>
                    <small>{n === 0 ? "Auto" : n}</small>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </>)}
        <p className="rl-sub"><b>Couleur</b><span>Les menus, les reflets, la barre de progression.</span></p>
        <div className="rl-colors">
          <button type="button" className={"rl-sw auto" + (!form.accent ? " on" : "")} onClick={() => set("accent", "")} title="Tirée de l'affiche"><i style={{ background: autoAccent || "var(--brand)" }} /><span>Affiche</span></button>
          {SWATCHES.map((c) => <button type="button" key={c} className={"rl-sw" + (form.accent === c ? " on" : "")} onClick={() => set("accent", c)} aria-label={c}><i style={{ background: c }} /></button>)}
          <label className={"rl-sw pick" + (form.accent && !SWATCHES.includes(form.accent) ? " on" : "")}><i style={{ background: form.accent && !SWATCHES.includes(form.accent) ? form.accent : "conic-gradient(red,yellow,lime,cyan,blue,magenta,red)" }} /><span>Choisir</span>
            <input type="color" value={form.accent || "#4d8dff"} onChange={(e) => set("accent", e.target.value)} /></label>
        </div>
        <p className="rl-sub"><b>Image paysage</b><span>En premier dans sa rangée, à la une, et en fond de sa page. Sans elle, l'affiche suffit.</span></p>
        <Drop img={form.bg_image && form.bg_image.length > 4 ? form.bg_image : null} ratio="16/7" label="Image paysage" onFile={(f) => takeImage(f, (d) => set("bg_image", d), 1920)} onClear={() => set("bg_image", "")} onSearch={() => setPick({ label: "Image paysage", wide: true, cur: form.bg_image, put: (u) => set("bg_image", u) })} testid="editor-bg-upload" />
        <p className="rl-sub"><b>Lecture</b><span>Le visiteur peut toujours changer la vue et la taille du texte (bouton Aa).</span></p>
        <div className="rl-row">
          {units && <Field label="Épisodes / chapitres : vue par défaut"><Seg value={form.unit_view || ""} onChange={(v) => set("unit_view", v)} options={[["", "Auto"], ["grid", "Grille"], ["list", "Liste"]]} testid="editor-unit-view" /></Field>}
          <Field label="Taille du texte par défaut"><Seg value={form.text_size || "m"} onChange={(v) => set("text_size", v)} options={[["s", "Petit"], ["m", "Normal"], ["l", "Grand"], ["xl", "Très grand"]]} testid="editor-text-size" /></Field>
        </div>
        <details className="rl-more">
          <summary>Réglages de la fiche Classique</summary>
          <div className="rl-row">
            <Field label={`Flou du fond · ${form.bg_blur}px`}><input type="range" min="0" max="60" value={form.bg_blur} onChange={(e) => set("bg_blur", Number(e.target.value))} data-testid="editor-bg-blur" /></Field>
            <Field label={`Assombrissement · ${Math.round(form.bg_dim * 100)}%`}><input type="range" min="0" max="0.95" step="0.05" value={form.bg_dim} onChange={(e) => set("bg_dim", Number(e.target.value))} data-testid="editor-bg-dim" /></Field>
          </div>
          <div className="rl-row">
            <Field label="Taille des boutons"><Seg value={form.button_size || "md"} onChange={(v) => set("button_size", v)} options={[["md", "Normale"], ["lg", "Grande"], ["xl", "Très grande"]]} testid="editor-button-size" /></Field>
          </div>
          {units && <Field label="Affichage de la liste"><Seg value={form.unit_display || "movix"} onChange={(v) => set("unit_display", v)} options={[["movix", "Menu + grande affiche"], ["list", "Liste complète"]]} testid="editor-unit-display" /></Field>}
        </details>
      </>
    ),
    content: (
      <>
        {form.launch_type && (form.launch_type !== "info" || isEdit) && !typeOpen ? (
          <div className="rl-kind" data-testid="editor-kind">{(() => { const L = LAUNCH.find(([v]) => v === form.launch_type); const I = L?.[3]; return <>{I && <I size={20} />}<span><b>{L?.[1] || form.launch_type}</b><small>{L?.[2]}</small></span></>; })()}<button type="button" className="rl-btn ghost" onClick={() => setTypeOpen(true)}>Changer de type</button></div>
        ) : <>{typeAsk && <div className="rl-typeask" role="alertdialog" data-testid="editor-type-ask">
          <p className="rl-sub"><b>{typeAsk.sens === "feuilleton" ? "En faire un feuilleton écrit ?" : "En faire une série vidéo ?"}</b></p>
          {typeAsk.sens === "feuilleton" ? <ul><li>Tes {(form.episodes || []).length} épisodes deviennent des chapitres ; la liste garde le nom « Épisodes ».</li><li>Ce qui suit : les titres, le texte, les images, les résumés, les dates de sortie, les commentaires et les liens partagés (le numéro ne change pas).</li><li>Ce qui part : les liens vidéo (il n'y en a pas, ou ils seront retirés).</li><li>L'ambiance du monde et l'objet restent figés tels que tes visiteurs les voient ; tu pourras les remettre en automatique (La vitrine, L'objet).</li><li>Le texte passe dans le Manuscrit, d'un coup.</li></ul>
            : <ul><li>Tes {(form.chapters || []).length} chapitres deviennent des épisodes ; tu ajoutes un lien vidéo à chacun.</li><li>Ce qui suit : les titres, les images, les résumés, les dates, les commentaires.</li><li>Ce qui part : la musique de chaque chapitre ; le Manuscrit reste dans ton Atelier mais n'est plus relié à cette œuvre.</li><li>L'ambiance et l'objet restent figés tels qu'ils sont ; tu pourras les remettre en automatique.</li></ul>}
          <div className="rl-typeask-b"><button type="button" className="rl-btn ghost" onClick={() => setTypeAsk(null)}>Garder comme avant</button><button type="button" className="rl-btn go" onClick={appliquerType} data-testid="editor-type-ok">{typeAsk.sens === "feuilleton" ? "C'est un feuilleton" : "C'est une série vidéo"}</button></div>
        </div>}<p className="rl-sub"><b>Ce que lance l'œuvre</b></p>
        <div className="rl-types" data-testid="editor-launch-type">
          {LAUNCH.filter(([v]) => v !== "game" || form.launch_type === "game").map(([v, l, d, Icon]) => (
            <button type="button" key={v} className={form.launch_type === v ? "on" : ""} onClick={() => { if (changerType(v)) setTypeOpen(false); }} data-testid={`editor-launch-${v}`}><Icon size={20} /><b>{l}</b><small>{d}</small></button>
          ))}
        </div></>}
        {/* un livre s'écrit dans l'Atelier ; des planches ou des épisodes (des liens) se déposent directement */}
        {form.launch_type === "episodes" && (listeEpisodes && initial?.launch_type === "episodes"
          ? <div className="rl-objet-livre" data-testid="editor-episodes-liste"><p className="rl-sub"><b>Les épisodes</b><span>Ils se règlent dans leur liste : chaque épisode a sa fiche (lien, titre, résumé, vignette, sortie, avant-première).</span></p><button type="button" className="rl-btn go rl-wide" onClick={listeEpisodes} data-testid="editor-episodes-go">Ouvrir la liste des épisodes</button></div>
          : UnitList({ k: "episodes" }))}
        {form.launch_type === "chapters" && form.sens_lecture && UnitList({ k: "chapters" })}
        {/* un texte s'écrit dans le Manuscrit ; ici, les chapitres en ligne : titres, images, musique */}
        {form.launch_type === "chapters" && !form.sens_lecture && <p className="rl-hint" data-testid="editor-ms-note">Le texte de chaque chapitre s'écrit et se publie dans le Manuscrit. Ici : leurs titres, images et musiques sur la Station.</p>}
        {form.launch_type === "chapters" && !form.sens_lecture && UnitList({ k: "chapters" })}
        <details className="rl-more"><summary>Plus de réglages</summary>
        <div className="rl-row">
          <Field label="Texte du bouton"><input className="rl-in" data-testid="editor-launch-label" value={form.launch_label} onChange={(e) => set("launch_label", e.target.value)} placeholder="Lancer" /></Field>
          {units && <Field label="Nom de la liste" hint="Chapitres, Tomes, Saisons…"><input className="rl-in" data-testid="editor-unit-label" value={form.unit_label || ""} onChange={(e) => set("unit_label", e.target.value)} placeholder={form.launch_type === "episodes" ? "Épisodes" : "Chapitres"} /></Field>}
        </div>
        <Field label="Lecture (expérience Nexus)" hint="Comment le texte se lit, indépendamment de l'objet : en livre (papier) ou en Codex (pages de verre). Auto : un Codex ou une cassette se lisent en Codex, le reste en livre."><Seg value={readerSeg(form.reader_format)} onChange={(v) => set("reader_format", v)} options={[["", "Auto"], ["livre", "Livre"], ["codex", "Codex"]]} testid="editor-reader-format" /></Field>
        {form.launch_type === "episodes" && (
          <div className="rl-f wide">
            <span className="rl-lbl">Page du lecteur · ambiances d'Alexandrie</span>
            <div className="rl-looks" data-testid="editor-reader-look">
              {[["", null], ...Object.entries(BOOK_LOOKS)].map(([k, L]) => { const lk = L || BOOK_LOOKS[LOOK_OF_WORLD[ws]] || BOOK_LOOKS.didone; return (
                <button type="button" key={k || "auto"} className={"rl-look" + ((form.reader_look || "") === k ? " on" : "")} onClick={() => set("reader_look", k)} title={k ? BOOK_LOOK_INFO[k] || k : "D'après le thème du monde"} data-testid={`editor-look-${k || "auto"}`}>
                  <span className="rl-look-pg" style={{ background: lk.p, color: lk.ink, "--la": lk.acc }}><b>{lk.orn}</b><i /><i /><i /></span>
                  <small>{k ? k[0].toUpperCase() + k.slice(1) : `Auto · ${LOOK_OF_WORLD[ws] || "didone"}`}</small>
                </button>
              ); })}
            </div>
          </div>
        )}
        {form.launch_type === "chapters" && <Field label="Sens de lecture des planches">
          <select className="rl-in" value={form.sens_lecture || ""} onChange={(e) => set("sens_lecture", e.target.value)} data-testid="editor-sens-lecture">
            <option value="">BD : de gauche à droite (par défaut)</option>
            <option value="rtl">Manga : de droite à gauche</option>
            <option value="vertical">Webtoon : défilement de haut en bas</option>
          </select></Field>}
        </details>
        {form.launch_type === "reader" && <Field label="Texte à lire" wide><textarea className="rl-in" rows={8} data-testid="editor-launch-content" value={form.launch_content} onChange={(e) => set("launch_content", e.target.value)} /></Field>}
        {form.launch_type === "link" && <Field label="Adresse" wide><input className="rl-in" data-testid="editor-launch-url" value={form.launch_url} onChange={(e) => set("launch_url", e.target.value)} placeholder="https://…" /></Field>}
        {form.launch_type === "film" && (
          <div className="rl-box">
            <Field label="Film : un lien" hint="YouTube, Vimeo, Dailymotion, .mp4 ou code iframe. Un lien passe avant un fichier envoyé." wide><input className="rl-in" data-testid="editor-film-url" value={form.film_url || ""} onChange={(e) => set("film_url", e.target.value)} placeholder="https://youtube.com/watch?v=…" /></Field>
            <FilePick icon={<IoCloudUploadOutline />} label="…ou envoyer un fichier (max 200 Mo)" present={form.has_film} file={filmFile} accept="video/*" testid="editor-film-upload" removeTestid="editor-film-remove" onPick={(f) => pickVideo("film", f)} onRemove={removeFilm} />
            {videoProg.film > 0 && videoProg.film < 100 && <p className="rl-prog"><i style={{ width: `${videoProg.film}%` }} />Envoi… {videoProg.film}%</p>}
          </div>
        )}

        {isAlb && TrackList()}
        {(form.launch_type === "episodes" || form.launch_type === "film") && (
          <Field label="Format de l'image" hint="Vertical pour une série pensée pour le téléphone (Shorts, Reels). Sans réglage, un lien Shorts passe en vertical tout seul." wide>
            <div className="rl-seg" data-testid="editor-video-ratio">
              {[["", "Automatique"], ["16:9", "Horizontal 16:9"], ["9:16", "Vertical 9:16"]].map(([v, t]) => <button key={v} type="button" className={(form.video_ratio || "") === v ? "on" : ""} onClick={() => set("video_ratio", v)}>{t}</button>)}
            </div>
          </Field>
        )}
      </>
    ),
    media: (
      <>
        <p className="rl-sub"><b>Moodboard</b><span className="rl-count">{String((form.gallery || []).length).padStart(2, "0")}</span></p>
        {ImageGrid({ k: "gallery", testid: "editor-gallery-add" })}
        <p className="rl-sub"><b>Bande-annonce</b></p>
        <div className="rl-box">
          <Field label="Lien" wide><input className="rl-in" data-testid="editor-trailer-url" value={form.trailer_url || ""} onChange={(e) => set("trailer_url", e.target.value)} placeholder="https://…" /></Field>
          <FilePick icon={<IoCloudUploadOutline />} label="…ou envoyer la bande-annonce" present={form.has_trailer} file={trailerFile} accept="video/*" testid="editor-trailer-upload" removeTestid="editor-trailer-remove" onPick={(f) => pickVideo("trailer", f)} onRemove={removeTrailer} />
          {videoProg.trailer > 0 && videoProg.trailer < 100 && <p className="rl-prog"><i style={{ width: `${videoProg.trailer}%` }} />Envoi… {videoProg.trailer}%</p>}
        </div>
        <p className="rl-sub"><b>Réseaux</b><button type="button" className="rl-btn" onClick={addEmbed} data-testid="editor-embed-add"><IoAddOutline /> Ajouter</button></p>
        {(form.embeds || []).length === 0 && <p className="rl-empty">Un lien YouTube s'affiche en vidéo, un lien Wattpad ou autre en bouton.</p>}
        {(form.embeds || []).map((em, i) => (
          <div key={i} className="rl-embed" data-testid={`editor-embed-${i}`}>
            <Seg value={em.platform} onChange={(v) => updEmbed(i, "platform", v)} options={[["youtube", "YouTube"], ["wattpad", "Wattpad"], ["other", "Autre"]]} />
            <input className="rl-in" value={em.url} onChange={(e) => updEmbed(i, "url", e.target.value)} placeholder="Adresse" />
            <input className="rl-in" value={em.label} onChange={(e) => updEmbed(i, "label", e.target.value)} placeholder="Libellé" />
            <button type="button" className="rl-ico danger" onClick={() => delEmbed(i)} aria-label="Retirer"><IoTrashOutline /></button>
          </div>
        ))}
        <p className="rl-sub"><b>Making of</b><span>Il se compose depuis le journal de bord : chaque entrée liée à l'œuvre y apparaît, intentions comprises.</span></p>
      </>
    ),
    // Objet et reliure : la page complète (format, reliure, étui, couleurs, titre), l'aperçu en grand à côté
    objet: (() => {
      // une œuvre écrite : son objet (reliure, couverture, papier, codex) a un seul maître, le Manuscrit ; on l'ouvre d'ici, sans détour
      if (objetLivre) return (
        <div className="rl-objet-livre" data-testid="editor-objet-livre">
          <button type="button" className="rl-ol-stage" onClick={objetLivre} aria-label="Habiller le livre"><span className="nx-ov-obj rl-ol-obj" style={{ "--rx": "-8deg", "--ry": "-28deg" }}><Box3D b={{ id: "ol-" + (form.id || "n"), title: form.title || "Sans titre", sub: form.tagline || "", format: form.jaquette?.format === "codex" ? "codex" : "livre", spine: form.jaquette && Object.keys(form.jaquette).length ? form.jaquette : { format: "livre", reliure: "toile", color: "#2f4a3a", ink: "#e9dcc0", embl: "lettre" }, house: (form.univers || "STATION NEXUS").toUpperCase(), cote: "SN", emblem: form.kanji }} cover={cover} /></span></button>
          <p className="rl-sub"><b>L'objet de ce livre</b><span>Celui que tes visiteurs voient sur ta Station. Sa reliure, sa couverture, son papier ou ses pages de verre (codex) se choisissent dans l'atelier du livre.</span></p>
          <button type="button" className="rl-btn go rl-wide" onClick={objetLivre} data-testid="editor-objet-livre-go">Habiller le livre</button>
          {lesPages}
        </div>
      );
      const jb = { id: "jaq-" + (form.id || "nouveau"), title: form.title || "Sans titre", sub: form.tagline || "", format: fmtOfCreation({ ...form, jaquette: { ...(form.jaquette || {}), format: "" } }, catLabel), roomLabel: catLabel || "Station", cote: "SN-000", house: "STATION NEXUS", emblem: form.kanji };
      const sp = { ...(form.jaquette || {}) };
      const setSp = (fn) => { const n = typeof fn === "function" ? fn(sp) : fn; const { inkSet, ...v } = n; set("jaquette", v); if (v.format) set("object_format", v.format); };
      return (
        <div className="rl-objet">
          <div className="rl-objet-prev">
            <JaqPreview b={{ ...jb, kind: kindOfCreation(form, sp.format || jb.format) }} sp={sp} cover={cover} big />
            <div className="rl-objet-acts">
              <button type="button" className="rl-btn" onClick={() => window.dispatchEvent(new CustomEvent("nx-objet", { detail: { b: { ...jaqPreviewB(jb, sp), it: form }, cover } }))} data-testid="editor-objet-3d">Voir en 3D</button>
              {isEdit && <button type="button" className="rl-btn" onClick={() => setComposer(true)} data-testid="editor-objet-affiche">Changer l'affiche</button>}
              {form.jaquette && Object.keys(form.jaquette).length > 0 && <button type="button" className="rl-btn ghost" onClick={() => set("jaquette", {})}>Revenir au style de la Station</button>}
            </div>
            <p className="rl-hint">Ne vaut que pour cette œuvre ; les autres suivent le style commun de la Station (Paramètres › Jaquettes).</p>
          </div>
          <div className="rl-objet-f">
            <JaquetteFields b={jb} sp={sp} setSp={setSp} cover={cover} />
            <Field label="Lecture (expérience Nexus)" hint="Comment le texte se lit, indépendamment de l'objet : un manga peut se lire comme un livre, un livre comme un Codex."><Seg value={readerSeg(form.reader_format)} onChange={(v) => set("reader_format", v)} options={[["", "Auto"], ["livre", "Livre"], ["codex", "Codex"]]} testid="editor-reader-format-2" /></Field>
            {lesPages}
          </div>
        </div>
      );
    })(),
    credits: (
      <>
        <p className="rl-sub"><b>Crédits</b><span>Qui a travaillé sur l'œuvre, ou l'artiste dont tu utilises le travail. Ils s'affichent dans le monde de l'œuvre (Générique) et sur sa fiche.</span></p>
        <div className="rl-cr-quick">{CREDIT_ROLES.slice(0, 8).map((r) => <button type="button" key={r} className="rl-chip" onClick={() => addCredit(r)} data-testid={`editor-credit-quick-${r}`}><IoAddOutline /> {r}</button>)}</div>
        <datalist id="rl-credit-roles">{CREDIT_ROLES.map((r) => <option key={r} value={r} />)}</datalist>
        {(form.credits || []).length === 0 && <p className="rl-empty">Touche un rôle pour l'ajouter, par exemple « Illustrations », puis écris le nom. Un lien (Instagram, site) rend le nom cliquable.</p>}
        {(form.credits || []).map((c, i) => (
          <div key={i} className="rl-credit" data-testid={`editor-credit-${i}`}>
            <input className="rl-in" list="rl-credit-roles" value={c.role || ""} onChange={(e) => updCredit(i, "role", e.target.value)} placeholder="Rôle (Illustrations, Musique…)" />
            <input className="rl-in" value={c.name || ""} onChange={(e) => updCredit(i, "name", e.target.value)} placeholder="Nom" autoFocus={!c.name} data-testid={`editor-credit-name-${i}`} />
            <input className="rl-in" value={c.link || ""} onChange={(e) => updCredit(i, "link", e.target.value)} placeholder="Lien (facultatif) : instagram.com/…, site…" />
            <SaStation c={c} onChange={(st, nom) => set("credits", (form.credits || []).map((x, j) => (j === i ? { ...x, station: st, ok: false, name: x.name || nom || "" } : x)))} />
            <span className="rl-cr-acts">
              <button type="button" className="rl-ico" onClick={() => moveCredit(i, -1)} disabled={i === 0} aria-label="Monter">↑</button>
              <button type="button" className="rl-ico" onClick={() => moveCredit(i, 1)} disabled={i === (form.credits || []).length - 1} aria-label="Descendre">↓</button>
              <button type="button" className="rl-ico danger" onClick={() => delCredit(i)} aria-label="Retirer"><IoTrashOutline /></button>
            </span>
          </div>
        ))}
        <button type="button" className="rl-btn" onClick={() => addCredit("")} data-testid="editor-credit-add"><IoAddOutline /> Ajouter une personne</button>
        <p className="rl-sub" id="rl-licence" style={{ marginTop: 26 }}><b>Licence et droits d'auteur</b><span>Ce que le public a le droit de faire de ton œuvre. Sans choix, c'est « Tous droits réservés ». Elle s'affiche dans le Générique.</span></p>
        <div className="rl-lic" role="radiogroup" aria-label="Licence">{LICENSES.map((l) => (
          <button type="button" key={l.k} role="radio" aria-checked={(form.license || DEFAULT_LICENSE) === l.k} className={"rl-lic-o" + ((form.license || DEFAULT_LICENSE) === l.k ? " on" : "")} onClick={() => set("license", l.k === DEFAULT_LICENSE ? "" : l.k)} data-testid={`editor-license-${l.k}`}>
            <b><i>{l.s}</i>{l.n}</b><span>{l.d}</span>
          </button>))}</div>
        <input className="rl-in" value={form.license_note || ""} onChange={(e) => set("license_note", e.target.value.slice(0, 300))} placeholder="Une précision (facultatif) : « usage en classe autorisé », « contacte-moi pour une licence »…" data-testid="editor-license-note" />
        <p className="rl-sub" id="rl-classif" style={{ marginTop: 26 }}><b>Classification</b><span>À partir de quel âge on peut la voir, et pourquoi. Elle s'affiche sur la fiche et sur l'objet ; un 18+ demande au visiteur de confirmer son âge.</span></p>
        <RatingFields rating={form.rating || ""} topics={form.rating_topics || []} blur={!!form.rating_blur} set={(o) => { if (o.rating !== undefined) set("rating", o.rating); if (o.topics) set("rating_topics", o.topics); if (o.blur !== undefined) set("rating_blur", o.blur); }} />
      </>
    ),
    sound: (
      <>
        <p className="rl-sub"><b>Ambiance de l'œuvre</b><span>Jouée quand on écoute l'ambiance depuis la fiche ou le monde. Max 12 Mo.</span></p>
        <FilePick icon={<IoMusicalNotes />} label="Choisir un fichier" present={form.has_audio} file={audioFile} accept="audio/*" testid="editor-audio-upload" removeTestid="editor-audio-remove" onPick={(f) => { setDirty(true); setAudioFile(f); }} onRemove={removeAudio} />
        <p className="rl-sub"><b>Musique de lecture</b><span>Remplace l'ambiance pendant la lecture des chapitres.</span></p>
        <FilePick icon={<IoBookOutline />} label="Choisir un fichier" present={form.has_reading_audio} file={readingFile} accept="audio/*" testid="editor-reading-upload" removeTestid="editor-reading-remove" onPick={(f) => { setDirty(true); setReadingFile(f); }} onRemove={removeReading} />
        {form.launch_type === "chapters" && <p className="rl-hint">Chaque chapitre peut aussi avoir sa propre musique (section Contenu).</p>}
      </>
    ),
    journal: isEdit ? <JournalOeuvre c={form} /> : <p className="rl-hint">Le journal de bord s'ouvre une fois l'œuvre enregistrée.</p>,
    publish: <SortieFields neuve={!isEdit} form={form} set={set} />,
  };

  return (
    <>
      <div className={"rl" + (dark ? " rl-dark" : " rl-" + mode) + (sortant ? " rl-sort" : "") + (only || dock ? " rl-only" + (dock ? " rl-dock-on" + (SECS.length < 2 ? " rl-solo" : "") : only.length < 2 ? " rl-solo" : "") : "") + (peek ? " rl-peeking" : "") + (sec === "themes" ? (wtFull ? " rl-full" : " rl-wide") : "")} style={{ "--rl-acc": acc }} data-testid={peek ? "editor-dialog-peek" : "editor-dialog"} role="dialog" aria-label={isEdit ? "Modifier la création" : "Nouvelle création"}>
        <header className="rl-top">
          <button type="button" className="rl-ico" onClick={tryClose} aria-label="Fermer" data-testid="editor-close"><IoClose size={20} /></button>
          <div className="rl-brand"><small>{only || dock ? (form.title || "").toUpperCase() : "STATION NEXUS · ATELIER DE L'ŒUVRE"}</small><b>{dock ? (showHistory ? "L'historique" : DOCK.find(([g]) => g === groupeDe(sec)[0])?.[2]) : only ? titre || SECS[0]?.[1] : form.title || (isEdit ? "Sans titre" : "Nouvelle création")}</b></div>
          <span className={"rl-state" + (fullState === "loading" ? " load" : dirty ? " dirty" : "")}>{fullState === "loading" ? "CHARGEMENT…" : fullState === "error" ? "INCOMPLET" : dirty ? "NON ENREGISTRÉ" : "À JOUR"}</span>
          {isEdit && !only && !dock && <div className="rl-pubseg" role="group" aria-label="Sur la Station" data-testid="editor-brouillon"><button type="button" className={form.brouillon ? "on" : ""} onClick={() => set("brouillon", true)}>Brouillon</button><button type="button" className={!form.brouillon ? "on" : ""} onClick={() => set("brouillon", false)}>Sur ma Station</button></div>}
          {only || dock ? <div className="rl-top-acts">
            {auto ? <span className={"rl-auto" + (saving ? " on" : dirty ? " att" : "")} data-testid="editor-auto">{saving ? "Enregistrement…" : dirty ? "Modifié" : "Enregistré"}</span>
              : <button type="button" className={"rl-btn go" + (dirty ? " att" : "")} onClick={save} disabled={saving || !dirty} data-testid="editor-save">{saving ? "…" : dirty ? <><IoCheckmark /> Enregistrer</> : "Enregistré"}</button>}
            <button type="button" className="rl-ico" onClick={() => setMenu((m) => !m)} aria-label="Plus" data-testid="editor-menu">⋯</button>
            {menu && <div className="rl-menu" onClick={() => setMenu(false)}>
              <button type="button" onClick={() => setAutoP(!auto)}>{auto ? "✓ " : ""}Enregistrer tout seul</button>
              <div className="rl-modes" role="radiogroup" aria-label="Ambiance">{[["blanc", "Blanc", IoSunnyOutline], ["beige", "Beige", IoPartlySunnyOutline], ["noir", "Noir", IoMoonOutline]].map(([k, l, Ic]) => <button type="button" role="radio" aria-checked={mode === k} key={k} className={mode === k ? "on" : ""} onClick={() => { setMode(k); setFicheMode(k); }} data-testid={"editor-mode-" + k}><Ic size={16} /> {l}</button>)}</div>
              {isEdit && <button type="button" onClick={() => setShowHistory((v) => !v)}>{showHistory ? "Fermer l'historique" : "Historique : revenir en arrière"}</button>}
              {aller?.length > 0 && <><p className="rl-menu-h">REI · ALLER À</p>{aller.filter(([t]) => t !== titre).map(([t, fn]) => <button type="button" key={t} onClick={() => (dirty ? toast("Enregistre d'abord tes changements (ou ferme sans garder)") : fn())}>{t}</button>)}</>}
            </div>}
          </div> : <div className="rl-top-acts">
            <button type="button" className="rl-ico" onClick={toggleDark} title={"Ambiance : " + ({ blanc: "blanc", beige: "beige", noir: "noir" }[mode]) + " (touche pour changer)"} aria-label={"Ambiance " + mode + ", passer à la suivante"} data-testid="editor-mode">{mode === "blanc" ? <IoSunnyOutline size={17} /> : mode === "beige" ? <IoPartlySunnyOutline size={17} /> : <IoMoonOutline size={17} />}</button>
            {isEdit && <button type="button" className={"rl-btn ghost" + (showHistory ? " set" : "")} onClick={() => setShowHistory((v) => !v)} data-testid="editor-history"><IoTimeOutline /> <span>Historique</span></button>}
            {onPeek && <button type="button" className="rl-btn ghost" onClick={() => setPeek(true)} data-testid="editor-peek"><IoEyeOutline /> <span>Voir dans le monde</span></button>}
            <button type="button" className="rl-btn go" onClick={save} disabled={saving} data-testid="editor-save" title={!isEdit && !form.coming_soon ? "Elle sera visible sur ta Station dès maintenant" : undefined}>{saving ? "Enregistrement…" : <><IoCheckmark /> {!isEdit && !form.coming_soon ? "Publier" : "Enregistrer"}</>}</button>
          </div>}
        </header>

        {draft && fullState === "ok" && (
          <div className="rl-draft" data-testid="editor-draft">
            <span>Un brouillon non enregistré du {new Date(draft.at).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} existe{draft.light ? " (sans les images)" : ""}.</span>
            <button type="button" className="rl-btn go" onClick={() => { setForm((f) => ({ ...f, ...draft.form })); setDirty(true); setDraft(null); toast.success("Brouillon repris"); }} data-testid="editor-draft-restore">Reprendre le brouillon</button>
            <button type="button" className="rl-btn ghost" onClick={() => { dropDraft(initial?.id); setDraft(null); }}>Ignorer</button>
          </div>
        )}
        <nav className="rl-nav" aria-label="Sections">
          {only || dock ? SECS.map(([k, l]) => (
            <button type="button" key={k} className={sec === k || (k === "world" && (sec === "wsedit" || sec === "themes")) ? "on" : ""} onClick={() => setSec(k)} data-testid={`editor-sec-${k}`}><span>{l}</span>{count[k] != null && <em>{count[k]}</em>}</button>
          )) : ETAPES.map(([g, ks], gi) => (
            <div className={"rl-etape" + (ks.includes(sec) ? " ici" : "")} key={g}>
              <p className="rl-grp"><i>{String(gi + 1).padStart(2, "0")}</i>{g}</p>
              {ks.map((k) => (
                <button type="button" key={k} className={sec === k || (k === "world" && (sec === "wsedit" || sec === "themes")) ? "on" : ""} onClick={() => setSec(k)} data-testid={`editor-sec-${k}`}>
                  <span>{SECTIONS.find(([x]) => x === k)[1]}</span>{count[k] != null && <em>{count[k]}</em>}
                </button>
              ))}
            </div>
          ))}
          <p className="rl-keys"><kbd>Ctrl</kbd>+<kbd>S</kbd> enregistrer · <kbd>Échap</kbd> fermer</p>
        </nav>

        <main className="rl-main" key={sec + (showHistory ? "h" : "")}>
          {showHistory && isEdit ? (
            <section className="rl-hist"><VersionHistory creationId={initial.id} onRestored={(full) => { setForm({ ...empty, ...full }); setFullState("ok"); setDirty(false); onSaved?.(full); }} /></section>
          ) : (
            <section className="rl-sec">
              <header className="rl-sec-h"><i>{(ETAPES.find(([, ks]) => ks.includes(sec)) || [""])[0].toUpperCase()}</i><h2>{SECTIONS.find(([k]) => k === sec)[1]}</h2></header>
              {body[sec]}
              <footer className="rl-sec-f">
                {SECS.findIndex(([k]) => k === sec) > 0 && <button type="button" className="rl-btn ghost" onClick={() => setSec(SECS[SECS.findIndex(([k]) => k === sec) - 1][0])}><IoArrowBack /> {SECS[SECS.findIndex(([k]) => k === sec) - 1][1]}</button>}
                {SECS.findIndex(([k]) => k === sec) < SECS.length - 1 && <button type="button" className="rl-btn" onClick={() => setSec(SECS[SECS.findIndex(([k]) => k === sec) + 1][0])}>{SECS[SECS.findIndex(([k]) => k === sec) + 1][1]} →</button>}
              </footer>
            </section>
          )}
        </main>

        {dock && <nav className="rl-dock" aria-label="Ce que tu modifies" data-testid="editor-dock">{DOCK.map(([g, l, , I]) => { const on = groupeDe(sec)[0] === g && !showHistory; return (
          <button type="button" key={g} className={on ? "on" : ""} aria-current={on ? "page" : undefined} onClick={() => { setShowHistory(false); setSec((ETAPES.find(([x]) => x === g) || ETAPES[0])[1][0]); }} data-testid={`dock-${l.toLowerCase()}`}><I size={20} /><span>{l}</span></button>); })}</nav>}
        <aside className="rl-side" aria-label="Aperçu">
          <p className="rl-lbl">APERÇU · {(wsMine ? wsMine.name : WORLD_STYLES[ws] || "").toUpperCase()}</p>
          <div className="rl-sideprev" data-testid="editor-side-preview"><WorldPreview thumb key={"side" + ws + (wsMine ? wsMine.key : "")} t={wsMine ? { ...WT_BLANK, ...wsMine } : { ...WT_BLANK, base: ws }} form={form} cover={cover} bg={bgPrev} /></div>
          <div className="rl-card">
            {cover ? <img src={cover} alt="" /> : <span className="rl-card-ph">{form.kanji || "?"}</span>}
            <div><small>{catLabel}</small><b>{form.title || "Sans titre"}</b>{units && <span>{units.length} {form.launch_type === "chapters" ? "chapitre(s)" : "épisode(s)"}</span>}</div>
          </div>
          {(units?.length > 0 || form.launch_content) && <button type="button" className="rl-btn" style={{ width: "100%", marginBottom: 14 }} onClick={() => setLecteur({ key: units?.length ? (form.launch_type === "episodes" ? "episodes" : "chapters") : null, start: 0 })} data-testid="editor-reader-preview"><IoEyeOutline /> Voir comme le lecteur</button>}
          <p className="rl-lbl">PRÊT À PUBLIER</p>
          <ul className="rl-check">
            {checks.map(([l, ok, s]) => <li key={l} className={ok ? "ok" : ""}><button type="button" onClick={() => setSec(s)}><i>{ok ? <IoCheckmark /> : ""}</i>{l}</button></li>)}
          </ul>
          {!isEdit && <p className="rl-hint" data-testid="editor-publish-note">{form.coming_soon ? "Elle apparaîtra comme « bientôt », avec le mois de sa sortie." : "Dès que tu publies, elle est visible sur ta Station. Pas encore prête ? Dans « Publication », coche « Pas encore sortie »."}</p>}
        </aside>

        {askLeave && (
          <div className="rl-ask" role="alertdialog">
            <p><b>Des modifications ne sont pas enregistrées.</b> Les garder ?</p>
            <button type="button" className="rl-btn go" onClick={() => { setAskLeave(false); save(); }}>Enregistrer</button>
            <button type="button" className="rl-btn ghost" onClick={() => { dropDraft(initial?.id); close(); }} data-testid="editor-discard">Quitter sans enregistrer</button>
            <button type="button" className="rl-btn ghost" onClick={() => setAskLeave(false)}>Rester</button>
          </div>
        )}
      </div>

      {peek && (
        <div className="rl-peekbar" style={{ "--rl-acc": acc }}>
          <span><IoEyeOutline /> Aperçu en direct · rien n'est enregistré</span>
          <button type="button" className="rl-btn ghost" onClick={() => setPeek(false)} data-testid="editor-peek-back">Revenir à l'atelier</button>
          <button type="button" className="rl-btn go" onClick={save} disabled={saving}>{saving ? "…" : "Enregistrer"}</button>
        </div>
      )}

      {pick && <Suspense fallback={<Attente />}><ChoisirImage titre={pick.label} onClose={() => setPick(null)} onPrendre={async (x) => { const p = pick; if (p.donnees || typeof x !== "string") { const d = await enDonnees(x, p.donnees || 1600); if (d) p.put(d); else if (typeof x === "string") p.put(x); else { toast.error("Image illisible"); return; } } else p.put(x); setPick(null); }} /></Suspense>}
      {composer && isEdit && <Suspense fallback={<Attente />}><ComposerAffiche c={{ ...initial, title: form.title || initial.title, tagline: form.tagline, kanji: form.kanji, univers: form.univers, affiche: affComposee || initial.affiche }} onClose={() => setComposer(false)} onFait={(a, poster) => { if (a) { setAffComposee(a); setSansAffiche(false); } if (poster) setForm((f) => ({ ...f, poster })); onAffiche?.(); }} /></Suspense>}
      {jaqOpen && <SpineDialog b={{ id: "jaq-" + (form.id || "nouveau"), title: form.title || "Sans titre", sub: form.tagline || "", format: fmtOfCreation(form, catLabel), kind: kindOfCreation(form, fmtOfCreation(form, catLabel)), roomLabel: catLabel || "Station", cote: "SN-000", house: "STATION NEXUS", emblem: form.kanji, spine: mergeJaq(jaqDef, form.jaquette) }}
        cover={cover} current={form.jaquette && Object.keys(form.jaquette).length ? form.jaquette : null} heading="JAQUETTE DE L'ŒUVRE" note="Ce que tu changes ici ne vaut que pour cette œuvre ; le reste suit le style commun de la Station." resetLabel="Revenir au style de la Station"
        onSave={(v) => { set("jaquette", v || {}); setJaqOpen(false); }} onClose={() => setJaqOpen(false)} />}
      {lecteur && (() => {
        const fmt = readFmtOf(form.reader_format || fmtOfCreation(form, catLabel));
        return <div style={{ position: "fixed", inset: 0, zIndex: 4000 }} data-testid="editor-reader"><WorkReader key={lecteur.key + ":" + lecteur.start} item={{ ...form, id: "apercu-" + (form.id || "nouveau") }} unitKey={lecteur.key} catLabel={catLabel} format={fmt}
          look={form.reader_look || LOOK_OF_WORLD[worldStyleOf(form, catLabel)] || "didone"} cover={cover} startUnit={lecteur.start} onClose={() => setLecteur(null)} /></div>;
      })()}
      {wUnit && (
        <PageWriter kicker={`${form.title || "Création"} · ${writing.key === "episodes" ? "Épisode" : "Chapitre"} ${writing.i + 1}`}
          title={wUnit.title} onTitle={(v) => updUnit({ title: v })}
          html={unitHtml(wUnit)} onHtml={(v) => updUnit({ content: v, rich: true })} image={wUnit.image}
          creationId={isEdit ? initial.id : form.id} onClose={() => setWriting(null)} onSave={save} saving={saving} saveLabel="Enregistrer la création"
          onReader={() => setLecteur({ key: writing.key, start: writing.i })}
          note="« Retour » garde ton texte dans l'atelier ; « Enregistrer la création » le sauvegarde définitivement." />
      )}
    </>
  );
}
