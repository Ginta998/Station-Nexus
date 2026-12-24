import { posterUrl, bgUrl, uneUrl } from "@/lib/api";

// La une : ce que ses réglages veulent dire. Rangés dans settings.une :
// { defaut, passage, ordre, forme, slides: { [id]: { d, yt, mode, debut, vue, titre, phrase, bouton, du, au } } }
export const vidOf = (u = "") => (String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1] || "";
export const PASSAGES = [["", "Fondu"], ["glisse", "Glisse"], ["zoom", "Zoom"], ["coupe", "Coupe"]];
export const FORMES = [["", "Du thème"], ["ecran", "Écran"], ["cadre", "Encadrée"], ["affiche", "Affiche"]];
export const lireUne = (settings) => { const u = (settings?.une && Object.keys(settings.une).length ? settings.une : (settings?.demarrage || {}).une) || {}; return { ...u, defaut: Math.max(3, Math.min(120, +u.defaut || 6)), slides: u.slides || {} }; };
export const dureeDe = (une, id) => { const s = une.slides[id] || {}; return s.d ? Math.max(3, Math.min(300, +s.d)) : une.defaut; };
// une œuvre peut n'être à la une qu'entre deux dates (le dernier jour compte)
export const dansLesDates = (s, n = new Date()) => !(s?.du && new Date(s.du + "T00:00:00") > n) && !(s?.au && new Date(s.au + "T23:59:59") < n);
// ce que montre la une : l'affiche composée si l'œuvre en a une, sinon son image (ou si l'artiste préfère l'image)
export const enAffiche = (it, une) => !!it?.affiche?.une && une?.slides?.[it.id]?.vue !== "image";
export const imageUne = (it, une, w) => (!it ? "" : enAffiche(it, une) ? uneUrl(it.id, it.affiche.v) : it.has_bg ? bgUrl(it.id, it.updated_at) : it.has_poster ? posterUrl(it.id, it.updated_at, w) : "");
