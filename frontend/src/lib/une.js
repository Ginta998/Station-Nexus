import { posterUrl, bgUrl, uneUrl, mediaUrl } from "@/lib/api";

// La une : ce que ses réglages veulent dire. Rangés dans settings.une :
// { defaut, passage, ordre, forme, slides: { [id]: { d, yt, mode, debut, vue, titre, phrase, bouton, du, au } } }
export const vidOf = (u = "") => (String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1] || "";
export const PASSAGES = [["", "Fondu"], ["glisse", "Glisse"], ["zoom", "Zoom"], ["coupe", "Coupe"]];
export const FORMES = [["", "Du thème"], ["plein", "Plein écran"], ["ecran", "Écran"], ["cadre", "Encadrée"], ["eventail", "Éventail"]];
export const lireUne = (settings) => { const u = (settings?.une && Object.keys(settings.une).length ? settings.une : (settings?.demarrage || {}).une) || {}; return { ...u, defaut: Math.max(3, Math.min(120, +u.defaut || 6)), slides: u.slides || {}, annonces: Array.isArray(u.annonces) ? u.annonces : [] }; };
// une annonce : un message à soi, avec ou sans œuvre derrière. Rangées dans une.annonces ; une.rang mêle œuvres et annonces.
export const estAnnonce = (id) => /^an-/.test(id || "");
export const annonceDe = (une, id) => (une.annonces || []).find((a) => a.id === id) || null;
export const reglageDe = (une, id) => (estAnnonce(id) ? annonceDe(une, id) : une.slides?.[id]) || {};
export const rangUne = (une, featured) => { const A = (une.annonces || []).map((a) => a.id); const tous = [...A, ...featured]; const R = (une.rang || []).filter((x) => tous.includes(x)); return [...A.filter((x) => !R.includes(x)), ...R, ...featured.filter((x) => !R.includes(x))]; };
// ce que la une affiche pour une annonce : elle prend les visuels de son œuvre si elle n'a pas d'image à elle
export const heroAnnonce = (a, w) => ({ id: a.id, annonce: a, oeuvre: w || null, title: a.titre || w?.title || "Annonce", tagline: a.message || "", synopsis: "", kanji: w?.kanji || "報", category: "", updated_at: w?.updated_at });
export const versAnnonce = (a) => !!(a?.lien || a?.oeuvre);
export const dureeDe = (une, id) => { const s = reglageDe(une, id); return s.d ? Math.max(3, Math.min(300, +s.d)) : une.defaut; };
// une œuvre peut n'être à la une qu'entre deux dates (le dernier jour compte)
export const dansLesDates = (s, n = new Date()) => !(s?.du && new Date(s.du + "T00:00:00") > n) && !(s?.au && new Date(s.au + "T23:59:59") < n);
// ce que montre la une : l'affiche composée si l'œuvre en a une, sinon son image (ou si l'artiste préfère l'image)
export const enAffiche = (it, une) => !!it?.affiche?.une && une?.slides?.[it.id]?.vue !== "image";
export const imageUne = (it, une, w) => (!it ? "" : it.annonce ? (it.annonce.image ? mediaUrl(it.annonce.image) : it.oeuvre ? imageUne(it.oeuvre, { slides: { [it.oeuvre.id]: { vue: "image" } } }, w) : "") : enAffiche(it, une) ? uneUrl(it.id, it.affiche.v) : it.has_bg ? bgUrl(it.id, it.updated_at) : it.has_poster ? posterUrl(it.id, it.updated_at, w) : "");

// l'image large d'une œuvre, comme le « héros » de Steam : l'affiche composée en paysage, ou l'image paysage de l'artiste ; sans elle, l'affiche debout (posée sur son flou)
export const largeDe = (it, une) => ({ paysage: enAffiche(it, une) || !!it.has_bg, large: imageUne(it, une, 900) });
