import { IoNewspaperOutline, IoMicOutline, IoImagesOutline, IoBookOutline, IoEaselOutline } from "react-icons/io5";

// Ce qu'est une entrée du journal de bord, à un seul endroit (23 décembre) :
// · article et galerie se lisent de haut en bas, toujours ; jamais en forme de livre
// · cassette s'écoute ; livret se feuillette ; présentation se projette
// Livret et présentation viennent de leur artefact : une copie du document voyage avec l'entrée (champ « doc »).
export const ARTEFACT_DE = {
  livret: { art: "livret", mod: "livret", dossier: "livret", n: "Livret", page: "livret", lire: "Feuilleter le livret", un: "un livret" },
  presentation: { art: "presentation", mod: "presse", dossier: "presse", n: "Présentation", page: "presse", lire: "Voir la présentation", un: "une présentation" },
};
const texte = (f) => ({ format: "livre", doc: null, blocks: (f.blocks || []).length ? f.blocks : [{ type: "text", _k: "t0" }] });
export const SORTES = [
  { k: "article", t: "Article", d: "Du texte et des images, qu'on lit en défilant", un: "Un article", I: IoNewspaperOutline, init: (f) => { const b = (f.blocks || []).filter((x) => x.type !== "gallery" || (x.urls || []).length); if (b[0]?.type === "gallery") b.unshift({ type: "text", _k: "t" + Date.now() }); return { ...texte(f), blocks: b.length ? b : [{ type: "text", _k: "t0" }] }; } },
  { k: "livret", t: "Livret", d: "Des pages qu'on tourne, à ton style", un: "Un livret", I: IoBookOutline, init: () => ({ format: "livret" }) },
  { k: "presentation", t: "Présentation", d: "Des diapos en plein écran", un: "Une présentation", I: IoEaselOutline, init: () => ({ format: "presentation" }) },
  { k: "galerie", t: "Galerie", d: "Un moodboard : plein d'images", un: "Une galerie", I: IoImagesOutline, init: (f) => ({ ...texte(f), blocks: (f.blocks || []).some((b) => b.type === "gallery") ? [...f.blocks.filter((b) => b.type === "gallery"), ...f.blocks.filter((b) => b.type !== "gallery" && (b.type !== "text" || b.text))] : [{ type: "gallery", urls: [], caption: "", _k: "g0" }, ...(f.blocks || []).filter((b) => b.type !== "text" || b.text)] }) },
  { k: "cassette", t: "Cassette", d: "Tu enregistres ta voix, un son, une maquette", un: "Une cassette", I: IoMicOutline, init: () => ({ format: "cassette", doc: null }) },
];
export const sorteDe = (f) => (f?.format === "cassette" ? "cassette" : ARTEFACT_DE[f?.format] ? f.format : f?.galerie || (f?.blocks || [])[0]?.type === "gallery" ? "galerie" : "article");
export const sorteInfo = (f) => SORTES.find((s) => s.k === sorteDe(f)) || SORTES[0];
