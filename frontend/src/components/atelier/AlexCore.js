import ObjetStudio from "@/components/atelier/ObjetStudio";
import { ART_SOURCES } from "@/lib/sourcesImages";
import { JAQ_PRESETS, JAQ_PRESETS_VHS, RELIURES, RELIURES_CHOIX, ETUIS, FORMATS, CODEX_TEX, COUVS, OBJETS, MODELES, artRel, codexAuto, cxTex, cxFam, modOf, objetOf, readFmtOf, relOf, versObjet } from "@/lib/jaquette";
import { couleursLues } from "@/lib/pages";
import { accorder } from "@/lib/phrases";
import { deTeinte } from "@/lib/contraste";
import "@/components/atelier/codex.css";
import { jouerAmbiance, arreterAmbiance } from "@/components/atelier/alexAmbiance";
// la page qui suit l'heure : claire le jour, sépia au crépuscule, nuit le soir
const bgHeure = () => { const h = new Date().getHours(); return h >= 21 || h < 6 ? "nuit" : h >= 18 ? "sepia" : "clair"; };
import "@/components/atelier/formats.css";
/*
  Les pièces d'Alexandrie partagées avec la station (face d'un livre, lecteur, rail, recherche d'artwork) :
  sans le catalogue des livres, pour que la station publique reste légère.
*/
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, memo, useDeferredValue } from "react";
import { playPageTurn } from "@/lib/sound";
import { createFeuilleteur } from "@/lib/feuilleteur";
import { paginer, pageNode } from "@/lib/paginer";
import { IoBulbOutline, IoBookOutline, IoTabletPortraitOutline, IoChatboxEllipsesOutline, IoColorWandOutline, IoDocumentTextOutline, IoLinkOutline } from "react-icons/io5";
import { createPortal } from "react-dom";
import { IoArrowBack, IoArrowForward, IoClose, IoAdd, IoBookmark, IoBookmarkOutline, IoList, IoSearch, IoStar, IoStarOutline, IoOpenOutline, IoImageOutline, IoMusicalNotes, IoPlay, IoPause, IoLogoYoutube, IoCreateOutline, IoTrashOutline, IoCloudUploadOutline, IoHeart, IoHeartOutline, IoExpandOutline, IoContractOutline, IoImagesOutline } from "react-icons/io5";
import { toast } from "sonner";
import { atelierApi } from "@/lib/atelier";
import { uploadJournalImage, api } from "@/lib/api";
import { sgdbTerm } from "@/data/alexandrie/covers";
import { IoCheckmarkCircle, IoTimeOutline, IoPencil, IoPrintOutline, IoSwapHorizontal, IoArrowUndo, IoVolumeHighOutline, IoVolumeMuteOutline, IoPlaySkipForward, IoListOutline, IoVolumeHigh, IoVolumeMute, IoColorPaletteOutline } from "react-icons/io5";
import { lookOf, WEB_FONTS, fontHref } from "@/data/alexandrie/looks";
import { pasteToBook, bookToPaste } from "@/data/alexandrie/paste";
import { Controls, Progress, Queue, thumb as ytThumb, coverOf } from "@/components/atelier/Radio";
import { pressMenu } from "@/components/atelier/ContextMenu";
import { labConfirm } from "@/components/atelier/LabDialog";
import { useGalerie, useMurs, ajouterAdresses } from "@/components/atelier/nexusos/galerie";
// le PDF ne se charge qu'au moment de l'export
// l'icône « au début » : une barre et un chevron, la même que dans le Carnet (aucune autre icône de la Station ne lui ressemble)
const ToStart = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 5v14M18 6l-7 6 7 6" /></svg>;
export const exportBook = (...a) => import("@/lib/exportPdf").then((m) => m.exportBook(...a));
import { ROOMS, TYPES, readingTime, figPrefix } from "@/data/alexandrie/meta";
import { EditionCover, EditionSpine, edOf, edCls, Etui, Etui3D, EtuiSpine, MotifArt } from "@/components/atelier/AlexEdition";
import { MOTIFS, MATIERES, TOILES } from "@/lib/motifs";
import { stripHtml } from "@/lib/atelier";
import { useApp } from "@/context/AppContext";
import "@/components/nexus/nexus.css";
import { RatingBadge, AgeGate, adultOk } from "@/components/Classement";
import "@/components/atelier/alexandrie.css";

// ALEXANDRIE — la bibliothèque de l'Atelier. Des salles, des rayonnages, des livres qui s'ouvrent.
// Les livres de fond sont dans src/data/alexandrie ; les tiens sont des fiches de l'Atelier (fields.alexandrie).
const LS = { hideUp: "nx-alex-hide-up", prog: "nx-alex-progress", wish: "nx-alex-wish", covers: "nx-alex-covers", fav: "nx-alex-fav", view: "nx-alex-view", shelf: "nx-alex-shelf" };
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "") ?? d; } catch (_) { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
const NOEDITS = {};
const normT = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const ytId = (s = "") => (s.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/) || [])[1] || (/^[\w-]{11}$/.test(s.trim()) ? s.trim() : null);
const hue = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };

// Fiche de l'Atelier → livre lisible (HTML simple découpé en chapitres sur les titres)
function itemToBook(it) {
  const a = it.fields?.alexandrie || {};
  if (a.src) { try { return pasteToBook(a.src, { id: "item:" + it.id, itemId: it.id, mine: true }); } catch (_) { /* repli plus bas */ } }
  try { return itemToBookRaw(it); } catch (_) { return { id: "item:" + it.id, itemId: it.id, mine: true, title: String(it.title || "Sans titre"), sub: "", room: "atelier", type: "recit", about: "", cote: "PERS.", chapters: [{ title: "", blocks: [{ t: "p", x: "Ce livre n'a pas pu être lu. Ouvre-le pour le corriger." }] }], words: 0, links: [] }; }
}
// Texte d'un nœud avec l'italique gardé (*mot*)
// gras / italique aussi quand ils viennent d'un style (texte collé), retours à la ligne gardés
const wrapMk = (s, mk) => { const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/); return m[2] ? `${m[1].includes("\n") ? "\n" : m[1]}${mk}${m[2]}${mk}${m[3].includes("\n") ? "\n" : m[3]}` : s; };
const isB = (c) => /^(STRONG|B)$/.test(c.nodeName) || Number(c.style?.fontWeight) >= 600 || c.style?.fontWeight === "bold";
const isI = (c) => /^(EM|I)$/.test(c.nodeName) || c.style?.fontStyle === "italic";
const nodeText = (n) => [...n.childNodes].map((c) => (c.nodeType === 3 ? c.textContent.replace(/\s+/g, " ") : c.nodeName === "BR" ? "\n" : isB(c) ? wrapMk(nodeText(c), "**") : isI(c) ? wrapMk(nodeText(c), "*") : /^(DIV|P|LI)$/.test(c.nodeName) ? `\n${nodeText(c)}\n` : c.nodeType === 1 ? nodeText(c) : "")).join("").replace(/\s+/g, " ").trim();
const YT_RE = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/;
function itemToBookRaw(it, opt = {}) {
  const doc = new DOMParser().parseFromString(`<div>${it.content || ""}</div>`, "text/html").body.firstChild;
  const chapters = []; let cur = { title: "", blocks: [] };
  const newCh = (t) => { if (cur.blocks.length || cur.title) chapters.push(cur); cur = { title: t, blocks: [] }; };
  const nodes = [...doc.childNodes];
  nodes.forEach((n, ni) => { const c = cur, k = c.blocks.length; try { one(n, ni); } catch (_) {} c.blocks.slice(k).forEach((b) => { b.si = ni; }); if (cur !== c) cur.blocks.forEach((b) => { b.si = b.si ?? ni; }); if (cur) cur.end = ni; });
  function one(n, ni) {
    const tag = n.nodeName; const txt = (n.textContent || "").trim();
    // Une vidéo YouTube : lien seul, lien dans une phrase, adresse collée telle quelle, ou lecteur intégré.
    const fr = n.nodeType === 1 && (tag === "IFRAME" ? n : n.querySelector?.("iframe"));
    const frId = fr && (fr.getAttribute("src") || "").match(YT_RE);
    if (frId) { cur.blocks.push({ t: "yt", id: frId[1], cap: txt.replace(/^▶\s*/, "") }); return; }
    // Une musique insérée dans le texte (journal, chapitre) : un bouton dans la page, une seule musique à la fois
    const cue = n.nodeType === 1 && (n.classList?.contains("sx-music-cue") ? n : n.querySelector?.(".sx-music-cue"));
    if (cue) { cur.blocks.push({ t: "mus", url: cue.getAttribute("data-track") || "", x: cue.getAttribute("data-title") || txt || "Musique" }); return; }
    // Une galerie : chaque image devient une illustration
    if (n.nodeType === 1 && tag === "FIGURE" && (n.querySelectorAll?.("img").length || 0) > 1) { const cap = n.querySelector("figcaption")?.textContent?.trim() || ""; [...n.querySelectorAll("img")].forEach((im, k, all) => cur.blocks.push({ t: "img", src: im.getAttribute("src"), cap: k === all.length - 1 ? cap : "" })); return; }
    const img = n.nodeType === 1 && (tag === "IMG" ? n : n.querySelector?.("img"));
    if (img && (tag === "FIGURE" || tag === "IMG" || !txt)) { const [cap, credit] = (n.querySelector?.("figcaption")?.textContent || img.alt || "").split(" | ").map((x) => x.trim()); const md = img.getAttribute("data-mode"); cur.blocks.push({ t: "img", src: img.getAttribute("src"), cap, credit, ...(/^(pleine|contour|contour-g)$/.test(md || "") ? { mode: md } : {}) }); return; }
    // une ligne vide voulue (espacement) : gardée dans les textes de la station
    if (!txt) { if (opt.keep && n.nodeType === 1 && cur.blocks.length && cur.blocks[cur.blocks.length - 1].t !== "sp") cur.blocks.push({ t: "sp" }); return; }
    const al = opt.keep && n.nodeType === 1 && /^(center|right)$/.test(n.style?.textAlign || n.getAttribute?.("align") || "") ? (n.style?.textAlign || n.getAttribute("align")) : "";
    const whole = opt.keep && n.nodeType === 1 && (isB(n) || (n.querySelector?.("strong,b") && n.querySelector("strong,b").textContent.trim() === txt)) ? "b" : "";
    if (!/^H[1-4]$/.test(tag)) {
      const a = n.nodeType === 1 ? [...(n.querySelectorAll?.("a[href]") || [])].find((x) => YT_RE.test(x.getAttribute("href") || "")) : null;
      const yt = (a && (a.getAttribute("href") || "").match(YT_RE)) || txt.match(YT_RE);
      if (yt) {
        // la légende : le reste du paragraphe, sans l'adresse ni le ▶
        let cap = txt; if (a && /^https?:/.test(a.textContent.trim())) cap = cap.replace(a.textContent.trim(), " ");
        cap = cap.replace(/https?:\/\/\S+/g, " ").replace(/^[\s▶|:–-]+|[\s|:–-]+$/g, "").replace(/\s+/g, " ").trim();
        if (cap.length > 220) { cur.blocks.push({ t: "p", x: cap }); cap = ""; }
        cur.blocks.push({ t: "yt", id: yt[1], cap }); return;
      }
    }
    if (/^H[12]$/.test(tag)) { newCh(txt); return; }
    if (tag === "H3" || tag === "H4") { cur.blocks.push({ t: "h", x: nodeText(n), al }); return; }
    if (tag === "BLOCKQUOTE") { const ps = [...n.querySelectorAll("p")].map(nodeText).filter(Boolean); cur.blocks.push(ps.length > 1 ? { t: "q", x: ps.slice(0, -1).join(" "), by: ps[ps.length - 1] } : { t: "q", x: nodeText(n) }); return; }
    // Une phrase toute en gras, courte : un titre de chapitre. Un début en gras suivi de « : » : un encadré.
    const strong = n.nodeType === 1 && n.querySelector?.("strong,b");
    if (!opt.keep && strong && strong.textContent.trim() === txt && txt.length < 90) { newCh(txt.replace(/[:.]\s*$/, "")); return; }
    if (!opt.keep && strong && txt.startsWith(strong.textContent.trim()) && /:\s*$/.test(strong.textContent.trim())) { cur.blocks.push({ t: "box", label: strong.textContent.trim().replace(/\s*:\s*$/, "").toUpperCase(), x: nodeText(n).replace(/^\*\*[^*]*\*\*\s*/, "").trim() }); return; }
    const x = (n.nodeType === 1 ? nodeText(n) : txt).trim();
    cur.blocks.push({ t: "p", x: whole ? x.replace(/^\*\*([\s\S]*)\*\*$/, "$1") : x, al, w: whole, it: opt.keep && n.nodeType === 1 && isI(n) ? 1 : 0, k: opt.keep ? 1 : 0 });
  }
  if (cur.blocks.length || cur.title) chapters.push(cur);
  const a = it.fields?.alexandrie || {};
  return { id: "item:" + it.id, itemId: it.id, mine: true, title: String(it.title || "Sans titre"), sub: a.sub || "", room: a.room || "atelier", type: a.type || "recit", about: a.about || "", color: a.color, cote: "PERS.", chapters: chapters.length ? chapters : [{ title: "", blocks: [{ t: "p", x: "Ce livre est encore vide. Ouvre-le dans l'éditeur pour l'écrire." }] }], links: [], text: stripHtml(it.content || ""), words: stripHtml(it.content || "").split(/\s+/).filter(Boolean).length };
}
// Un texte HTML de la station (chapitre, épisode, entrée du journal) → blocs d'une page d'Alexandrie.
// Ses propres titres deviennent des intertitres : le chapitre reste un seul chapitre du livre.
export function htmlToAlexBlocks(html) {
  let chs = [];
  try { chs = itemToBookRaw({ id: "x", title: "", content: html || "" }, { keep: true }).chapters; } catch (_) { chs = []; }
  return chs.flatMap((c, k) => [...(c.title && (k > 0 || c.blocks.length) ? [{ t: "h", x: c.title }] : []), ...c.blocks.filter((b) => !(b.t === "p" && /^Ce livre est encore vide/.test(b.x)))]);
}
// Livre de la bibliothèque → document de l'éditeur (pour le modifier avec le même éditeur que tes livres)
const hEsc = (x) => String(x || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Liens « pour aller plus loin » : sans adresse précise, on ouvre une recherche (YouTube pour la musique et les vidéos, le web sinon).
const AV = /bande originale|album|chanson|générique|playlist|musique|vidéo|chaîne|clip|\bOST\b/i;
const linkUrl = (l, title = "") => {
  if (l.url) return l.url;
  const q = l.label.replace(/\s*\([^)]*\)\s*/g, " ").trim();
  // un libellé générique (« Les livres du jeu ») reçoit le titre du livre pour que la recherche ait du sens
  const generic = /^(les?|la|l')\s?/i.test(q) && !q.includes(",");
  const full = generic && title && !q.toLowerCase().includes(title.toLowerCase()) ? `${q} ${title}` : q;
  return (AV.test(`${l.label} ${l.note || ""}`) ? "https://www.youtube.com/results?search_query=" : "https://www.google.com/search?q=") + encodeURIComponent(full);
};
const hEm = (x) => hEsc(x).replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>').replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/__([^_]+)__/g, "<u>$1</u>").replace(/\*([^*]+)\*/g, "<em>$1</em>");
function bookToHtml(text) {
  return String(text || "").trim().split(/\n\s*\n/).map((raw) => {
    const s = raw.replace(/\s*\n\s*/g, " ").trim(); if (!s) return "";
    if (s.startsWith("# ")) return `<h2>${hEsc(s.slice(2))}</h2>`;
    if (s.startsWith("## ")) return `<h3>${hEm(s.slice(3))}</h3>`;
    if (s.startsWith("> ")) { const [x, by] = s.slice(2).split(" | "); return `<blockquote><p>${hEm(x)}</p>${by ? `<p>${hEm(by)}</p>` : ""}</blockquote>`; }
    if (s.startsWith("!! ")) { const m = s.slice(3).split(" :: "); return m.length > 1 ? `<p><strong>${hEsc(m[0])} :</strong> ${hEm(m.slice(1).join(" :: "))}</p>` : `<p><strong>À RETENIR :</strong> ${hEm(m[0])}</p>`; }
    if (s.startsWith("@img ")) { const [src, cap, credit] = s.slice(5).split(" | ").map((x) => (x || "").trim()); return `<figure><img src="${hEsc(src)}" alt="${hEsc(cap)}"><figcaption>${hEsc([cap, credit].filter(Boolean).join(" | "))}</figcaption></figure>`; }
    if (s.startsWith("@yt ")) { const [id, cap] = s.slice(4).split(" | ").map((x) => (x || "").trim()); return `<p><a href="https://www.youtube.com/watch?v=${hEsc(id)}">▶ ${hEsc(cap || "Vidéo")}</a></p>`; }
    return `<p>${hEm(s)}</p>`;
  }).join("");
}

// Changer de plage : la bande qui saute (cassette), l'onde qui part du centre (disque). Seulement transform, opacité et découpe.
const VHS_KF = [{ transform: "translate3d(-8px,0,0)", opacity: 0.2 }, { transform: "translate3d(6px,0,0)", opacity: 0.75, offset: 0.18 }, { transform: "translate3d(-3px,0,0)", opacity: 0.45, offset: 0.36 }, { transform: "translate3d(2px,0,0)", opacity: 0.9, offset: 0.62 }, { transform: "none", opacity: 1 }];
const PAPER_KF = (d) => [{ transform: `translate3d(${d * 18}px,0,0)`, opacity: 0 }, { transform: "none", opacity: 1 }];
const VINYL_KF = [{ clipPath: "circle(0% at 50% 50%)", opacity: 0.6 }, { clipPath: "circle(76% at 50% 50%)", opacity: 1 }];
// Une fiche renvoyée telle quelle au serveur : aucun champ vide (null) que le serveur refuserait.
const clean = (it) => ({ ...it, kind: it.kind || "document", title: it.title ?? "", content: it.content ?? "", image: it.image ?? "", date: it.date ?? "", pinned: !!it.pinned, fields: it.fields || {}, tags: it.tags || [], links: it.links || [], media: it.media || [] });
// Message d'erreur lisible : la raison donnée par le serveur, sinon le code, sinon le message.
const errText = (e) => { const d = e?.response?.data?.detail; const st = e?.response?.status; if (typeof d === "string" && d) return d; if (Array.isArray(d) && d[0]?.msg) return d[0].msg; if (st === 401) return "ta session a expiré, reconnecte-toi"; if (st === 403) return "accès refusé"; if (st === 413) return "c'est trop lourd pour le serveur"; if (st) return `erreur ${st} du serveur`; if (/network|timeout/i.test(e?.message || "")) return "le serveur ne répond pas"; return e?.message || "erreur inconnue"; };
// Le corps d'un bloc collé : tout ce qui suit l'en-tête (mêmes règles que parsePaste)
const splitSrc = (src) => { const ls = String(src || "").replace(/\r/g, "").split("\n"); let i = 0;
  for (; i < ls.length; i++) { const t = ls[i].trim(); if (t.startsWith("# ")) break; if (/^-{3,}$/.test(t)) { i++; break; } }
  return { head: ls.slice(0, i).join("\n"), body: ls.slice(i).join("\n").trim() }; };
const joinSrc = (head, body) => `${head.replace(/\s+$/, "")}\n\n${body.trim()}\n`;
// Vidéos dans un texte source : insérer après le paragraphe si, remplacer, retirer
// les lignes // sont retirées avant le découpage, comme à la lecture (parsePaste) : sinon les rangs (si) se décalent
const bodyEdit = (src, fn) => { const { head, body } = splitSrc(src); const parts = body.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").trim().split(/\n\s*\n/); fn(parts); return joinSrc(head, parts.filter((x) => x !== null).join("\n\n")); };
const ytIns = (si, line) => (parts) => parts.splice(Math.min(parts.length, Math.max(0, si + 1)), 0, line);
const ytDel = (id) => (parts) => parts.forEach((x, i) => { if (x.trim().startsWith(`@yt ${id}`)) parts[i] = null; });
// Images du livre, par position du bloc (si) : remplacer (une image @img ou un emplacement @art) ou retirer
// Le bloc image visé : celui au rang si s'il est bien une image, sinon celui qui porte l'adresse, sinon l'image la plus proche
const FIG = /^\s*@(img|art)\s/;
const figAt = (parts, si, old = "") => { if (FIG.test(parts[si] || "")) return si;
  if (old) { const k = parts.findIndex((x) => x != null && /^\s*@img\s/.test(x) && x.includes(old)); if (k >= 0) return k; }
  let best = -1; parts.forEach((x, k) => { if (x != null && FIG.test(x) && (best < 0 || Math.abs(k - si) < Math.abs(best - si))) best = k; }); return best; };
// Une ligne d'image décomposée : mise en page (pleine, contour…), adresse ou numéro, légende, crédit
const figParts = (x) => { const t = String(x || "").trim(); const art = t.startsWith("@art "); const [h0, cap = "", credit = ""] = t.slice(5).split(" | ").map((y) => (y || "").trim());
  const m = h0.match(/^(pleine|contour)(\s+gauche)?\s+/i); return { art, mode: m ? m[0].trim().toLowerCase().replace(/\s+/g, " ") + " " : "", h: m ? h0.slice(m[0].length) : h0, cap, credit }; };
const figLine = (f) => `${f.art ? "@art" : "@img"} ${f.mode}${f.h} | ${f.cap} | ${String(f.credit || "").replace(/\|/g, "/")}`.replace(/(\s*\|\s*)+$/, "");
// Images du livre, par position du bloc (si) : remplacer (une image @img ou un emplacement @art), changer la mise en page, retirer
const imgSet = (si, url, credit = "", old = "") => (parts) => { const k = figAt(parts, si, old); if (k < 0) return;
  const f = figParts(parts[k]); parts[k] = figLine({ ...f, art: false, h: url, credit: credit || (f.art ? "" : f.credit) }); };
const imgMode = (si, mode, old = "") => (parts) => { const k = figAt(parts, si, old); if (k < 0) return; parts[k] = figLine({ ...figParts(parts[k]), mode: mode ? mode + " " : "" }); };
const imgDel = (si, old = "") => (parts) => { const k = figAt(parts, si, old); if (k >= 0) parts[k] = null; };
const ytSwap = (oldId, newId) => (parts) => parts.forEach((x, i) => { if (x.trim().startsWith(`@yt ${oldId}`)) parts[i] = x.replace(`@yt ${oldId}`, `@yt ${newId}`); });
// Un livre (quel qu'il soit) → texte collable, pour l'export et la copie
const blockText = (b) => (b.t === "q" ? `${b.old ? ">*" : ">"} ${b.x}${b.by ? ` | ${b.by}` : ""}` : b.t === "h" ? `## ${b.x}` : b.t === "yt" ? `@yt ${b.id} | ${b.cap || ""}` : b.t === "img" ? `@img ${figPrefix(b.mode)}${b.src} | ${b.cap || ""}${b.credit ? ` | ${b.credit}` : ""}` : b.t === "art" ? `@art ${figPrefix(b.mode)}${b.kind === "grids" ? "g " : ""}${b.n} | ${b.cap || ""}` : b.t === "box" ? `!! ${b.label || "À RETENIR"} :: ${b.x}` : b.x);
const asPaste = (b) => b.src || bookToPaste({ ...b, cote: b.cote === "PERS." ? "" : b.cote, text: b.text && !b.mine && !b.edited ? b.text : b.chapters.map((c) => [c.title && `# ${c.title}`, ...c.blocks.map(blockText)].filter(Boolean).join("\n\n")).join("\n\n") });
// Le texte d'un paragraphe : **gras**, *italique*, __souligné__ et [lien](https://…)
const INL = /(\*\*[^*]+\*\*|\*[^*]+\*|__[^_]+__|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g;
const inline = (s) => String(s || "").split(INL).map((p, i) => (p.startsWith("**") && p.endsWith("**") && p.length > 4 ? <strong key={i}>{p.slice(2, -2)}</strong>
  : p.startsWith("__") && p.endsWith("__") && p.length > 4 ? <u key={i}>{p.slice(2, -2)}</u>
  : p.startsWith("[") && /^\[[^\]]+\]\(https?:\/\/[^)\s]+\)$/.test(p) ? <a key={i} href={p.slice(p.indexOf("](") + 2, -1)} target="_blank" rel="noopener noreferrer">{p.slice(1, p.indexOf("]("))}</a>
  : p.startsWith("*") && p.endsWith("*") && p.length > 2 ? <em key={i}>{p.slice(1, -1)}</em> : p));
// L'inverse : un paragraphe corrigé dans le livre (gras, italique, souligné, lien) redevient du texte du livre
const mdOf = (el) => {
  const walk = (n) => {
    if (n.nodeType === 3) return n.nodeValue.replace(/\u00a0/g, " ");
    if (n.nodeType !== 1) return "";
    const t = n.tagName; const inner = [...n.childNodes].map(walk).join("");
    const wrap = (m, x) => (x.trim() ? x.replace(/^(\s*)([\s\S]*?)(\s*)$/, `$1${m}$2${m}$3`) : x);
    if (t === "BR") return "\n";
    if (t === "STRONG" || t === "B") return wrap("**", inner);
    if (t === "EM" || t === "I") return wrap("*", inner);
    if (t === "U") return wrap("__", inner);
    if (t === "A") { const h = n.getAttribute("href") || ""; return /^https?:\/\//.test(h) && inner.trim() ? `[${inner.trim()}](${h})` : inner; }
    if (t === "DIV" || t === "P") return "\n" + inner;
    if (t === "SPAN") { const st = n.style || {}; let x = inner; if (/bold|[6-9]00/.test(st.fontWeight || "")) x = wrap("**", x); if (st.fontStyle === "italic") x = wrap("*", x); if (/underline/.test(st.textDecoration || st.textDecorationLine || "")) x = wrap("__", x); return x; }
    return inner;
  };
  return [...el.childNodes].map(walk).join("").replace(/\*\*\*\*|____/g, "").replace(/[ \t]+\n/g, "\n").replace(/\n{2,}/g, "\n").replace(/[ \t]{2,}/g, " ").trim();
};

// Un volume sur le rayonnage : tranche (illustration, titre vertical, étiquette de cote) ou, s'il est choisi, boîtier de face.
const TONES = ["ink", "color", "paper", "color", "ink", "deep", "color"];
const fmtOf = (b) => b.format || (b.room === "lore" ? "codex" : b.room === "musique" ? "vinyle" : "livre");
// Trois épaisseurs, selon la longueur du texte : fin (moins de 4 000 mots), moyen, gros (plus de 10 000 mots)
export const sizeOf = (b) => { const w = b.words || 0; return !w ? "m" : w < 4000 ? "s" : w > 10000 ? "l" : "m"; };
const volLook = (b, upcoming) => {
  const r = hue(b.title + "r"); const fmt = fmtOf(b); const sz = sizeOf(b);
  // BD : album fin et grand ; manga : petit volume épais ; tableau : la tranche d'un cadre ; CD : la charnière d'un boîtier
  const w = fmt === "codex" ? { s: 24, m: 30, l: 38 }[sz] + (r % 2) * 2 : fmt === "vhs" ? 62 : fmt === "vinyle" ? 30 + (r % 3) * 4 : fmt === "bd" ? (b.spine?.mod === "integrale" ? 50 : b.spine?.mod === "comics" ? 22 : 30 + (r % 3) * 3) : fmt === "manga" ? 36 + (r % 4) * 3 : fmt === "tableau" ? 44 : fmt === "cd" ? 24 : { s: 34, m: 42, l: 50 }[sz] + (r % 3) * 2;
  const hgt = fmt === "codex" ? { s: 296, m: 316, l: 334 }[sz] : fmt === "vhs" ? 336 : fmt === "vinyle" ? 318 : fmt === "bd" ? 340 : fmt === "manga" ? 262 : fmt === "tableau" ? 300 : fmt === "cd" ? 236 : { s: 296, m: 314, l: 332 }[sz] + (r % 3) * 4;
  return { r, fmt, w, hgt, tone: (fmt === "vhs" ? ["color", "deep", "ink", "color", "deep"] : TONES)[hue(b.title + "t") % (fmt === "vhs" ? 5 : TONES.length)], lean: ((r % 9) - 4) * 0.12 };
};
// Habillage choisi pour un livre (Habiller la tranche) : couleur, encre, police, style. Gardé avec la bibliothèque.
export const SPINE_STYLES = [
  { k: "", label: "Classique", hint: "Doubles filets, cote en bas" },
  { k: "cuir", label: "Cuir", hint: "Nerfs en relief, titre doré" },
  { k: "toile", label: "Toile", hint: "Toile tissée, pièce de titre" },
  { k: "poche", label: "Poche", hint: "Bandeaux clairs en haut et en bas" },
  { k: "moderne", label: "Moderne", hint: "Aplat net, grand titre" },
];
// Les styles d'un boîtier VHS : une cassette n'est ni reliée ni en toile
export const VHS_STYLES = [
  { k: "", label: "Vidéoclub", hint: "La jaquette d'origine, sous film plastique" },
  { k: "boitier", label: "Boîtier noir", hint: "Plastique noir brillant, bande de couleur" },
  { k: "clamshell", label: "Clamshell", hint: "Boîtier blanc à charnière, comme les dessins animés" },
  { k: "location", label: "Couleurs", hint: "La couleur choisie, le logo VHS en jaune" },
  { k: "collector", label: "Collector", hint: "Bande métallisée, titre en relief" },
];
export const SPINE_FONTS = ["", "Cinzel", "Cormorant Garamond", "Playfair Display", "Bodoni Moda", "Spectral", "Marcellus", "Shippori Mincho", "Anton", "Bebas Neue", "Unbounded", "Michroma", "Rajdhani", "Chakra Petch", "Space Grotesk", "Outfit", "Monoton", "VT323", "Press Start 2P", ...WEB_FONTS];
const SPINE_LOCAL = new Set(SPINE_FONTS.slice(1, 19));
const loadedSpineFonts = new Set();
export const useSpineFont = (font) => { useEffect(() => { if (!font || SPINE_LOCAL.has(font) || loadedSpineFonts.has(font)) return; loadedSpineFonts.add(font); const l = document.createElement("link"); l.rel = "stylesheet"; l.href = fontHref(font); document.head.appendChild(l); }, [font]); };
const spineVars = (sp) => (sp ? { ...(sp.titreS && +sp.titreS !== 1 ? { "--tsc": +sp.titreS } : {}), ...(sp.color ? { "--bg": sp.color, "--art": sp.ink || "#f4ecdb" } : {}), ...(sp.ink ? { "--fg": sp.ink } : {}), ...(sp.font ? { "--spf": `"${sp.font}"` } : {}), ...(sp.bandeC ? { "--spc": sp.bandeC } : {}) } : {});
// Un style ne vaut que pour son format : cuir, toile, poche (livres) ; boîtier, clamshell, location, collector (VHS)
const BOOK_ONLY = new Set(["cuir", "toile", "poche"]); const VHS_ONLY = new Set(["boitier", "clamshell", "location", "collector"]);
const styleFor = (st, fmt) => (!st || fmt === "bd" || fmt === "manga" ? "" : fmt === "vhs" ? (BOOK_ONLY.has(st) ? "" : st) : VHS_ONLY.has(st) ? "" : st);
// Le Codex : sa matière (cxt-*) et sa famille (cxf-lames : verre au cœur mat ; cxf-strates : verre fumé, tirage technique)
export const cxCls = (sp) => { const t = cxTex(sp); return ` cxt-${t} cxf-${cxFam(t)}`; };
const COUV_K = new Set(COUVS.map(([k]) => k).filter(Boolean));
const couvOf = (b, fmt) => (fmt === "livre" && COUV_K.has(b?.spine?.couv) ? b.spine.couv : "");
// une couverture composée : des emplacements (image, filets ou bandes, auteur, titre, sous-titre, genre, accroche) que la mise en page place
function CouvLayout({ b, cover, em, c }) {
  const sp = b.spine || {}; const k = sp.bandeC || "#b3271f";
  return (
    <span className={`cv cv-${c}` + (cover ? " has-img" : "")} style={{ "--cvc": k, "--cvk": inkFor(k) }} aria-hidden="true">
      <span className="cv-img" style={cover ? { backgroundImage: `url(${cover})` } : undefined}>{!cover && <i>{em}</i>}</span>
      <i className="cv-b1" /><i className="cv-b2" />
      <span className="cv-txt">{b.author && <span className="cv-au">{b.author}</span>}<span className="cv-t">{b.title}</span>{b.sub && <span className="cv-s">{b.sub}</span>}</span>
      <span className="cv-k">{c === "obi" ? sp.obiT || (b.kind || "").toLowerCase() : (b.kind || "").toLowerCase()}</span>
    </span>
  );
}
// le titre (taille, casse) et l'emblème de la couverture : réglages de jaquette communs à tous les objets
const titleCls = (sp) => (sp?.casse ? ` cs-${sp.casse}` : "") + (sp?.embl ? ` em-${sp.embl}` : "");
export const lettreOf = (t) => (String(t || "").replace(/^(Le |La |Les |L'|L’|The |A |Un |Une )/i, "").trim()[0] || "·").toUpperCase();
const emOf = (b, upcoming, R) => (b.spine?.embl === "lettre" ? lettreOf(b.title) : b.emblem || (upcoming ? b.title.replace(/^(Le |La |Les |L')/, "")[0].toUpperCase() : R?.kanji || "書"));
const spineCls = (sp, fmt) => titleCls(sp) + spineCls0(sp, fmt);
const spineCls0 = (sp, fmt) => { const st = fmt === "cd" || fmt === "tableau" || fmt === "codex" ? "" : styleFor(sp?.style, fmt); return (st ? ` sp-${st}` : "") + (fmt === "codex" ? cxCls(sp) : "") + (modOf(sp, fmt) ? " mod-" + modOf(sp, fmt) : "") + (sp?.font ? " sp-font" : "") + (fmt === "cd" ? ` cd-${sp?.boitier || "cristal"}${sp?.bande === "non" ? " cd-noband" : ""}` : "") + (fmt === "tableau" ? ` tb-${sp?.cadre || "dore"} tbs-${["caisse", "plexi", "dibond", "papier"].includes(sp?.support) ? sp.support : "toile"}${sp?.cartel === "non" ? " tb-nocartel" : ""}` : ""); };
// Le boîtier de face (livre, cassette, pochette) : utilisé sur le rayon, dans la grille et dans la notice.
// Étiquette discrète : lu, à lire, coup de cœur
const StTag = ({ st }) => (st && (st.read || st.want || st.fav) ? <span className="ax-stag mono" aria-label={[st.read && "lu", st.want && "à lire", st.fav && "coup de cœur"].filter(Boolean).join(", ")}>{st.read ? "✓ LU" : st.want ? "À LIRE" : ""}{st.fav && <i>♥</i>}</span> : null);
// Un livre de 2 000 mots ou moins n'est pas encore complet : un badge orange le signale, il disparaît tout seul quand le livre grandit.
export const SHORT_WORDS = 2000;
export const isShort = (b) => !!b && b.words > 0 && b.words <= SHORT_WORDS;
// Le titre posé sur l'image de couverture. En « auto », on regarde l'image (le tiers le plus calme : haut, milieu ou bas)
// et sa luminosité, pour que le titre soit toujours lisible, jamais mangé par le dessin.
const zoneCache = new Map();
function useCoverZone(url, on) {
  const [z, setZ] = useState(() => zoneCache.get(url) || null);
  useEffect(() => {
    if (!on || !url) return undefined; if (zoneCache.has(url)) { setZ(zoneCache.get(url)); return undefined; }
    let dead = false; const im = new Image(); im.crossOrigin = "anonymous";
    im.onload = () => { try {
      const c = document.createElement("canvas"); c.width = 24; c.height = 36; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0, 24, 36);
      const d = x.getImageData(0, 0, 24, 36).data; const zones = [0, 1, 2].map((k) => { let sum = 0, sq = 0, n = 0; for (let yy = k * 12; yy < k * 12 + 12; yy++) for (let xx = 0; xx < 24; xx++) { const i = (yy * 24 + xx) * 4; const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; sum += l; sq += l * l; n++; } const m = sum / n; return { m, v: sq / n - m * m }; });
      const order = [2, 0, 1]; const best = order.reduce((a, k) => (zones[k].v < zones[a].v * 0.85 ? k : a), order[0]);
      const r = { pos: ["haut", "milieu", "bas"][best], dark: zones[best].m < 140, busy: zones[best].v > 1800 }; zoneCache.set(url, r); if (!dead) setZ(r);
    } catch (_) { const r = { pos: "bas", dark: true, busy: true }; zoneCache.set(url, r); if (!dead) setZ(r); } };
    im.onerror = () => {}; im.src = url; return () => { dead = true; };
  }, [url, on]);
  return z;
}
function CoverTitle({ b, cover }) {
  const sp = b.spine || {}; const auto = sp.titre === "auto"; const z = useCoverZone(cover, auto);
  const pos = auto ? z?.pos || "bas" : sp.titre; const fond = sp.titreFond || (auto ? (z?.busy ? "bande" : "ombre") : "ombre");
  // le bandeau du titre prend la couleur de bande choisie (VHS comme livre)
  const ink = sp.titreC || (fond === "bande" && sp.bandeC ? inkFor(sp.bandeC) : auto && z && !z.dark && fond !== "bande" ? "#16130f" : "#fbf6ec");
  return <span className={`ax-cover-ttl p-${pos} tf-${fond}`} style={{ "--ti": ink, ...(sp.bandeC ? { "--kb": sp.bandeC } : {}) }}><b>{b.title}</b>{b.sub && <small>{b.sub}</small>}</span>;
}
// un titre qui tient toujours dans sa place, quelle que soit la police : il rapetisse, il n'est jamais coupé
function Tient({ children, haut = false, boite = false }) {
  const r = useRef(null);
  useLayoutEffect(() => { const n = r.current; if (!n) return undefined; let ok = true;
    const f = () => { if (!ok || !n.clientWidth) return; n.style.fontSize = ""; let k = parseFloat(getComputedStyle(n).fontSize); const p = n.parentElement;
      for (let i = 0; i < 24 && k > 8 && (haut ? n.offsetHeight > p.clientHeight : n.scrollWidth > n.clientWidth + 1 || (boite && p.scrollHeight > p.clientHeight + 1)); i++) { k *= 0.93; n.style.fontSize = k + "px"; } };
    f(); document.fonts?.ready?.then(f); return () => { ok = false; }; });
  return <b ref={r}>{children}</b>;
}
// Les habits propres à chaque objet (par-dessus la couverture) : l'album de BD, le volume de manga, le tableau encadré, le boîtier de CD
const volNo = (b) => b.vol || (String(b.title).match(/\b(\d{1,3}|[IVX]{1,5})\s*$/)?.[1]) || 1;
function FmtDress({ b, fmt, cover, em }) {
  const sp = b.spine || {};
  if (fmt === "bd") return (<>
    <span className="fx-bd-dos" aria-hidden="true" />
    {sp.bandeT && <span className="fx-bd-logo mono" aria-hidden="true">{sp.bandeT}</span>}
    {cover && !sp.titre && ["franco", "roman"].includes(sp.mod) && <span className="fx-bd-title"><Tient>{b.title}</Tient>{sp.mod === "roman" && b.sub && <small>{b.sub}</small>}</span>}
    {sp.mod === "comics" && <span className="fx-bd-coin" aria-hidden="true"><i>{em}</i><b>{volNo(b)}</b></span>}
    <span className="fx-gloss" aria-hidden="true" />
  </>);
  if (fmt === "manga") return (<>
    <span className="fx-mg-side" aria-hidden="true"><b>{b.title}</b><small>{b.sub || b.house || ""}</small></span>
    <span className="fx-mg-num" aria-hidden="true">{volNo(b)}</span>
    {cover && !sp.titre && !["image", "deluxe"].includes(sp.mod) && <span className="fx-mg-title"><Tient boite haut={sp.mod === "vertical"}>{b.title}</Tient>{b.sub && <small>{b.sub}</small>}</span>}
    <span className="fx-mg-band" aria-hidden="true" />
  </>);
  if (fmt === "tableau") return (<>
    <span className="fx-tb-canvas" aria-hidden="true" />
    <span className="fx-tb-frame" aria-hidden="true" />
    <span className="fx-tb-plaque"><b>{b.title}</b>{(b.sub || b.house) && <small>{b.sub || b.house}</small>}</span>
  </>);
  if (fmt === "cd") { const band = sp.bande !== "non"; return (<>
    <span className="fx-cd-hinge" aria-hidden="true" />
    {band && <span className="fx-cd-band" aria-hidden="true"><i>{b.emblem || em}</i><b>{sp.bandeT || b.house || "STATION NEXUS"}</b><small>{b.cote || "SN"}</small></span>}
    {!sp.titre && <span className="fx-cd-title"><b>{b.title}</b>{b.sub && <small>{b.sub}</small>}</span>}
    <span className="fx-cd-logo" aria-hidden="true">{b.emblem || em}</span>
    <span className="fx-cd-glare" aria-hidden="true" />
  </>); }
  return null;
}
// La couverture d'un Codex : un plat usiné. Lames : coins de métal, grille, emblème en relief, plaque gravée.
// Strates : un tirage technique (grandes lettres en contour, un aplat de couleur, la cote). Pas d'usure : de la précision,
// un reflet de studio qui glisse, un chanfrein poli, un contre-jour froid, une gravure minuscule au pied.
export function CodexCover({ b, cover, em, upcoming, wished }) {
  const t = cxTex(b.spine); const fam = cxFam(t); const cote = b.cote || "SN-000"; const house = b.house || "STATION NEXUS";
  const tag = upcoming ? <span className="cxc-tag mono">{wished ? "★ DEMANDÉ" : "À PARAÎTRE"}</span> : null;
  // une image : elle prend tout le plat (comme une jaquette de VHS), sous le verre ; le titre reste lisible sur sa plaque
  const art = cover ? <span className="cxc-full" style={{ backgroundImage: `url(${cover})` }} aria-hidden="true" /> : null;
  return fam === "lames" ? (<>
    {art || <span className="cxc-em">{em}</span>}
    {!cover && <span className="cxc-vent" aria-hidden="true" />}
    <span className="cxc-k a" aria-hidden="true" /><span className="cxc-k b" aria-hidden="true" /><span className="cxc-k c" aria-hidden="true" /><span className="cxc-k d" aria-hidden="true" />
    <span className="cxc-plate"><b>{b.title}</b><small className="mono">{cote} · {b.sub || house}</small></span>
    {tag}
    <u className="cxc-rf" aria-hidden="true" /><u className="cxc-cf" aria-hidden="true" /><u className="cxc-rim" aria-hidden="true" />
    <u className="cxc-en mono" aria-hidden="true">CODEX · {cote} · {house}</u>
  </>) : (<>
    {art || <span className="cxc-big" aria-hidden="true">{String(b.title).replace(/^(Le |La |Les |L')/i, "").slice(0, 3).toUpperCase()}</span>}
    <span className="cxc-cd mono">{cote}</span>
    <span className="cxc-ttl"><b>{b.title}</b><small className="mono">{(b.sub || house).slice(0, 48)}</small></span>
    {tag}
    <u className="cxc-rf" aria-hidden="true" /><u className="cxc-cf" aria-hidden="true" /><u className="cxc-rim" aria-hidden="true" />
  </>);
}
// 31 déc. : une couverture qui n'est pas encore arrivée laisse une plaque sombre, puis paraît en fondu (avant : un livre violet, puis l'image d'un coup)
const DEJA = new Set();
function CouvImg({ u }) {
  const [p, setP] = useState(() => DEJA.has(u)); const tot = useRef(p);
  useEffect(() => { if (p) return undefined; let on = true; const i = new Image(); i.onload = () => { DEJA.add(u); if (on) setP(true); }; i.onerror = () => { if (on) setP(true); }; i.src = u; if (i.complete && i.naturalWidth) i.onload(); return () => { on = false; }; }, [u]); // eslint-disable-line react-hooks/exhaustive-deps
  return <>{!tot.current && <span className={"ax-cover-img ax-cover-att" + (p ? " va" : "")} style={{ background: "#16161b" }} />}{p && <span className="ax-cover-img" style={{ backgroundImage: `url(${u})` }} />}</>;
}
function CoverInner({ b, cover, upcoming, wished, fmt, R, em, cfs, st }) {
  const cv = couvOf(b, fmt); const kb = !cv && fmt !== "vhs" && ((b.kind && b.spine?.bande !== "non") || b.spine?.bande === "oui");
  if (fmt === "codex" && !edOf(b)) return (
    <>
      {!upcoming && isShort(b) && <span className="ax-todo mono" title={`${b.words} mots : ce livre n'est pas encore complet`} data-testid={`alex-todo-${b.id}`}>À COMPLÉTER</span>}
      {!upcoming && b.fresh && <span className="ax-new mono" title="Une version plus récente de ce livre est arrivée" data-testid={`alex-new-${b.id}`}>NOUVELLE VERSION</span>}
      <CodexCover b={b} cover={cover} em={em} upcoming={upcoming} wished={wished} />
      <StTag st={st} />
    </>
  );
  if (edOf(b)) return (
    <>
      {!upcoming && isShort(b) && <span className="ax-todo mono" title={`${b.words} mots : ce livre n'est pas encore complet`}>À COMPLÉTER</span>}
      {!upcoming && b.fresh && <span className="ax-new mono">NOUVELLE VERSION</span>}
      <EditionCover b={b} cover={cover} em={em} />
      {cover && b.spine?.titre && artRel(edOf(b).style) && <CoverTitle b={b} cover={cover} />}
      <StTag st={st} />
    </>
  );
  return (
    <>
      {!upcoming && isShort(b) && <span className="ax-todo mono" title={`${b.words} mots : ce livre n'est pas encore complet`} data-testid={`alex-todo-${b.id}`}>À COMPLÉTER</span>}
      {!upcoming && b.fresh && <span className="ax-new mono" title="Une version plus récente de ce livre est arrivée" data-testid={`alex-new-${b.id}`}>NOUVELLE VERSION</span>}
      {fmt === "vinyle" && <span className="ax-disc" aria-hidden="true"><i /></span>}
      {cv && <CouvLayout b={b} cover={cover} em={em} c={cv} />}
      {cover && !cv && <CouvImg key={cover} u={cover} />}
      <FmtDress b={b} fmt={fmt} cover={cover} em={em} />
      {fmt === "vhs" && b.spine?.bande !== "non" && <span className="ax-cover-band mono" style={b.spine?.bandeC ? { background: b.spine.bandeC, color: inkFor(b.spine.bandeC) } : undefined}><b>VHS</b><span>{(b.kind && b.kind !== "VHS" ? b.kind : b.roomLabel || R?.label || "LORE").toUpperCase()}</span><i>{b.cote || "À PARAÎTRE"}</i></span>}
      {kb && <span className="ax-cover-kind mono" style={b.spine?.bandeC ? { "--kb": b.spine.bandeC, "--kf": inkFor(b.spine.bandeC) } : undefined}><b>{b.kind || "LIVRE"}</b><span>{(() => { const r = (b.roomLabel || R?.label || "").toUpperCase(); return r.startsWith((b.kind || "LIVRE").slice(0, 4)) ? "" : r; })()}</span><i>{b.cote || ""}</i></span>}
      {cover && !cv && b.spine?.titre && <CoverTitle b={b} cover={cover} />}
      {!cover && !cv && (
        <>
          {fmt === "livre" && <span className="ax-cover-top mono" style={kb ? { visibility: "hidden" } : undefined}>{b.house || "ALEXANDRIE"} · {(b.roomLabel || R?.label || "MES LIVRES").toUpperCase()}</span>}
          <span className="ax-cover-t" style={{ "--fs": cfs }}>{b.title}</span>
          <span className="ax-cover-sun"><i>{em}</i></span>
          {b.sub && <span className="ax-cover-sub">{b.sub}</span>}
        </>
      )}
      {fmt === "vhs" ? upcoming && <span className="ax-sticker">BIENTÔT</span> : <span className="ax-cover-tag mono">{upcoming ? (wished ? "★ DEMANDÉ" : "À PARAÎTRE") : b.cote}</span>}
      <span className="ax-wear" aria-hidden="true" />
      <StTag st={st} />
    </>
  );
}
// Partagé avec la station publique (expérience Nexus) : le même objet physique partout.
export function Face({ b, cover, upcoming, wished, st }) {
  const L = volLook(b, upcoming); const fmt = L.fmt; const R = ROOMS.find((r) => r.key === b.room);
  const em = emOf(b, upcoming, R);
  const len = b.title.length; const longest = Math.max(...b.title.split(/[\s-]+/).map((w) => w.length));
  const cfs = Math.max(17, Math.min(40, Math.floor((fmt === "vhs" ? 168 : 190) / (longest * 0.8)), len > 22 ? 22 : 40));
  return (
    <span className={`ax-face f-${fmt}`} aria-hidden="true">
      <span className={`ax-cover t-${L.tone} f-${fmt}` + (upcoming ? " up" : "") + (cover ? " img" : "") + spineCls(b.spine, fmt) + edCls(b) + (blurOf(b) ? " rate-blur" : "")} style={{ "--h": b.color ?? hue(b.title), "--r": L.r % 40, "--c": 18 + (L.r % 60), ...spineVars(b.spine) }}>
        <CoverInner b={b} cover={cover} upcoming={upcoming} wished={wished} fmt={fmt} R={R} em={em} cfs={cfs} st={st} />
        {rtOf(b) && rtOf(b) !== "tp" && <RatingBadge r={rtOf(b)} />}
      </span>
    </span>
  );
}
// Le titre de la tranche tient toujours dans sa place : s'il est trop long, il rapetisse (jusqu'à 9 px),
// et il ne passe jamais sous l'image du haut.
function FitTitle({ fs, text }) {
  const r = useRef(null);
  useLayoutEffect(() => {
    const n = r.current; if (!n) return undefined;
    // le texte est centré : ce qui dépasse en haut ne se voit pas dans scrollHeight, on mesure donc le texte lui-même
    const cale = () => { let f = fs; n.style.fontSize = f + "px"; const g = document.createRange(); g.selectNodeContents(n); const deb = () => g.getBoundingClientRect().height > n.getBoundingClientRect().height * 0.97;
      for (let i = 0; i < 30 && f > 7.5 && (deb() || n.scrollHeight > n.clientHeight + 1); i++) { f -= 0.5; n.style.fontSize = f + "px"; } };
    cale(); const F = document.fonts; F?.addEventListener?.("loadingdone", cale); return () => F?.removeEventListener?.("loadingdone", cale); // une police arrivée après coup est plus large : on recale
  }, [fs, text]);
  return <span className="ax-vol-t" ref={r} style={{ fontSize: fs }}>{text}</span>;
}
export function Volume({ b, sel, cover, upcoming, wished, onPick, onOpen, menu, st, trapu = false, muet = false }) {
  const Tag = muet ? "span" : "button"; // « muet » : la tranche posée sur un objet en volume
  const pm = menu ? pressMenu(menu) : {};
  const ctx = menu ? { ...pm, onContextMenu: (e) => { if (!sel) onPick?.(); pm.onContextMenu(e); } } : {};
  const h = b.color ?? hue(b.title); const L = volLook(b, upcoming); const fmt = L.fmt;
  const R = ROOMS.find((r) => r.key === b.room); const em = emOf(b, upcoming, R);
  useSpineFont(b.spine?.font);
  const cls = ` t-${L.tone} f-${fmt}` + (upcoming ? " up" : "") + (b.mine ? " mine" : "") + spineCls(b.spine, fmt) + edCls(b) + (fmt === "codex" && cover ? " cx-img" : "");
  const len = b.title.length; const fs = Math.max(11.5, Math.min(21, Math.floor(196 / (len * 0.66))));
  const longest = Math.max(...b.title.split(/[\s-]+/).map((w) => w.length)); const cfs = Math.max(17, Math.min(40, Math.floor((fmt === "vhs" ? 168 : 190) / (longest * 0.8)), len > 22 ? 22 : 40));
  const vars = { "--h": h, "--r": L.r % 40, "--c": 18 + (L.r % 60), ...spineVars(b.spine) };
  const inEtui = !!edOf(b)?.etui;
  if (sel) return (
    <button className={"ax-cover" + cls + (cover ? " img" : "") + (blurOf(b) ? " rate-blur" : "") + (inEtui ? " in-etui" : "")} style={vars} onClick={onOpen} data-testid={`alex-cover-${b.id}`} aria-label={`${b.title} : ${upcoming ? "à paraître" : "ouvrir"}`} {...ctx}>
      {inEtui ? <span className="ax-etui3"><Etui3D b={b} em={em} cover={cover} fill tilt /></span> : <CoverInner b={b} cover={cover} upcoming={upcoming} wished={wished} fmt={fmt} R={R} em={em} cfs={cfs} st={st} />}
      {rtOf(b) && rtOf(b) !== "tp" && <RatingBadge r={rtOf(b)} />}
    </button>
  );
  return (
    <Tag className={"ax-vol" + cls + (inEtui ? " in-etui" : "")} style={{ ...vars, width: Math.round(L.w * (inEtui ? 1.25 : 1) * (trapu ? (L.w < 32 ? 1.55 : 1.2) : 1)), height: Math.round(L.hgt * (inEtui ? 1.05 : 1) * (trapu ? 0.62 : 1)), "--lean": `${L.lean}deg` }} onClick={onPick} title={muet ? undefined : `${b.title}${b.sub ? " · " + b.sub : ""}${upcoming ? " (à paraître)" : ""}`} data-testid={muet ? undefined : `alex-book-${b.id}`} {...ctx}>
      {inEtui ? <EtuiSpine b={b} cover={cover} /> : edOf(b) && <EditionSpine b={b} em={em} cover={cover}><FitTitle fs={Math.min(fs, 15)} text={b.title} /></EditionSpine>}
      {fmt === "manga" && <span className="fx-vmg-no" aria-hidden="true">{volNo(b)}</span>}
      {fmt === "cd" && <span className="fx-vcd" aria-hidden="true" />}
      {fmt === "tableau" && <span className="fx-vtb" aria-hidden="true" />}
      {fmt === "codex" && cover && <span className="fx-vcx-art" style={{ backgroundImage: `url(${cover})` }} aria-hidden="true" />}
      {fmt === "codex" && <span className="fx-vcx" aria-hidden="true"><u className="j" /><u className="v a" /><u className="v b" /><u className="rim" /><em /></span>}
      {fmt === "livre" && <span className="ax-vol-hd mono" aria-hidden="true">{b.kind ? b.kind.slice(0, 6) : (b.house || "ALEXANDRIE").slice(0, 4)}<i>{(b.roomLabel || R?.label || "").slice(0, 3).toUpperCase()}</i></span>}
      {fmt !== "codex" && <span className="ax-vol-art" style={cover ? { backgroundImage: `url(${cover})` } : undefined}>{!cover && <i>{em}</i>}</span>}
      {!upcoming && isShort(b) && <span className="ax-vtodo" title="À compléter" aria-hidden="true" />}
      {!upcoming && b.fresh && <span className="ax-vnew" title="Nouvelle version" aria-hidden="true" />}
      {st && (st.read || st.want || st.fav) && <span className="ax-vmark mono" aria-hidden="true">{st.read ? "✓" : st.want ? "◷" : ""}{st.fav ? "♥" : ""}</span>}
      <FitTitle fs={fs} text={b.title} />
      {fmt === "vhs"
        ? <span className="ax-vol-f"><em className="ax-dot" />{upcoming && <small className="ax-soon">{wished ? "★" : "BIENTÔT"}</small>}<b className="ax-vhs">VHS</b></span>
        : <span className="ax-vol-f"><small className="ax-cote mono">{upcoming ? (wished ? "★" : "···") : (b.cote || "").replace("-", "\n")}</small></span>}
      {fmt !== "codex" && <span className="ax-wear" aria-hidden="true" />}
    </Tag>
  );
}

// Notes de lecture : prises dans le livre, retrouvées dans le livre (liste par page, repères sur la barre de progression).
// Elles sont gardées dans une fiche « Notes de lecture » du Nexus Drive, une par livre.
const notesItemOf = (at, id) => at?.items.find((i) => i.fields?.alexNotes === id);
const NOTEK = { idee: "Idée", pensee: "Pensée" };
function notesOf(item) {
  if (!item) return [];
  if (Array.isArray(item.fields?.notes)) return item.fields.notes;
  // anciennes notes, écrites en texte : « Page 12 · Chapitre : texte »
  const d = new DOMParser().parseFromString(`<div>${item.content || ""}</div>`, "text/html").body.firstChild;
  return [...d.querySelectorAll("p")].map((p, k) => { const m = p.textContent.trim().match(/^Page (\d+)(?: · (.*?))? : ([\s\S]*)$/); return m ? { id: "old" + k, p: +m[1] - 1, n: 0, ch: m[2] || "", t: m[3] } : null; }).filter(Boolean);
}
// Notes d'un livre, avec la page recalculée pour la mise en page actuelle
const bookNotes = (at, id, pages) => notesOf(notesItemOf(at, id)).map((n) => ({ ...n, page: Math.max(0, pages ? Math.min(pages - 1, n.n ? Math.round((n.p / n.n) * pages) : n.p) : n.p) })).sort((a, b) => a.page - b.page);
function ReaderNotes({ at, book, page, pages, chapter, onClose, onJump }) {
  const item = notesItemOf(at, book.id); const list = notesOf(item);
  const [txt, setTxt] = useState(() => { const s = String(window.getSelection?.() || "").trim(); return s && s.length < 600 ? `« ${s} »\n` : ""; });
  const [busy, setBusy] = useState(false); const [edit, setEdit] = useState(null);
  // 19 déc. (Brichel) : comme dans Cinéma, chaque note dit ce qu'elle est : une idée (pour créer) ou une pensée (sur le livre)
  const [k, setK] = useState(() => { try { return localStorage.getItem("nx-alex-notek") || "idee"; } catch (_) { return "idee"; } });
  const pickK = (v) => { setK(v); try { localStorage.setItem("nx-alex-notek", v); } catch (_) { /* rien */ } };
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const save = async (next, msg) => {
    setBusy(true);
    const sorted = [...next].sort((a, b) => (a.n ? a.p / a.n : 0) - (b.n ? b.p / b.n : 0));
    const html = sorted.map((n) => `<p><strong>${esc(`${NOTEK[n.k] ? NOTEK[n.k] + " · " : ""}Page ${n.p + 1}${n.ch ? ` · ${n.ch}` : ""}`)}</strong> : ${esc(n.t).replace(/\n/g, "<br>")}</p>`).join("");
    try {
      if (item) await at.saveItem({ ...item, content: html, fields: { ...item.fields, notes: sorted } });
      else await at.createItem({ kind: "note", title: `Notes de lecture · ${book.title}`, content: html, tags: ["alexandrie", "notes de lecture"], fields: { alexNotes: book.id, notes: sorted } });
      if (msg) toast.success(msg); setBusy(false); return true;
    } catch (e) { toast.error("La note n'a pas pu être gardée"); setBusy(false); return false; }
  };
  const keep = async () => {
    const t = txt.trim(); if (!t || busy) return;
    const next = edit ? list.map((n) => (n.id === edit ? { ...n, t, k } : n)) : [...list, { id: Date.now().toString(36), p: page, n: pages, ch: chapter || "", t, k, at: Date.now() }];
    if (await save(next, edit ? "Note modifiée" : "Note gardée")) { setTxt(""); setEdit(null); }
  };
  const del = async (n) => { if (await labConfirm("Supprimer cette note ?")) save(list.filter((x) => x.id !== n.id), "Note supprimée"); };
  const here = (n) => (n.n ? Math.round((n.p / n.n) * pages) : n.p);
  return (
    <aside className="ax-music ax-notes" data-testid="alex-notes-panel">
      <p className="mono">{edit ? "MODIFIER LA NOTE" : `NOTE · PAGE ${page + 1}${chapter ? ` · ${chapter.toUpperCase()}` : ""}`}</p>
      <div className="ax-notek" role="radiogroup" aria-label="Sorte de note">{Object.entries(NOTEK).map(([v, l]) => <button key={v} role="radio" aria-checked={k === v} className={k === v ? "on" : ""} onClick={() => pickK(v)} data-testid={`alex-notek-${v}`}>{l}</button>)}</div>
      <textarea autoFocus value={txt} onChange={(e) => setTxt(e.target.value)} onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter") keep(); }} placeholder="Une idée, une phrase à garder, ce que ça t'inspire… (sélectionne un passage avant d'ouvrir les notes pour le citer)" rows={4} data-testid="alex-notes-input" />
      <div className="ax-acts">
        <button className="at-btn" onClick={keep} disabled={busy || !txt.trim()} data-testid="alex-notes-keep">{busy ? "…" : edit ? "Enregistrer" : "Garder la note"}</button>
        {edit && <button className="ax-ghost" onClick={() => { setEdit(null); setTxt(""); }}>Annuler</button>}
        <button className="ax-ghost" onClick={onClose}>Fermer</button>
      </div>
      <p className="mono" style={{ marginTop: 16 }}>MES NOTES SUR CE LIVRE · {list.length}</p>
      {!list.length && <p className="ax-note" style={{ opacity: 0.7 }}>Tes notes s'afficheront ici, rangées par page. Un clic sur une note te ramène à sa page.</p>}
      <div className="ax-nlist">
        {[...list].sort((a, b) => here(a) - here(b)).map((n) => (
          <div key={n.id} className={"ax-n" + (here(n) === page || here(n) === page + 1 ? " on" : "")}>
            <button className="ax-n-go" onClick={() => onJump(here(n))} title="Aller à cette page" data-testid="alex-note-go"><b className="mono">{NOTEK[n.k] ? <em className={"ax-nk k-" + n.k}>{NOTEK[n.k].toUpperCase()}</em> : null}P. {here(n) + 1}{n.ch ? ` · ${n.ch}` : ""}</b><span>{n.t}</span></button>
            <span className="ax-n-a"><button onClick={() => { setEdit(n.id); setTxt(n.t); if (n.k) setK(n.k); }} title="Modifier"><IoPencil size={12} /></button><button onClick={() => del(n)} title="Supprimer"><IoTrashOutline size={12} /></button></span>
          </div>
        ))}
      </div>
    </aside>
  );
}

// Musique pendant la lecture : recherche YouTube, lecture par la Radio de l'Atelier.
// Le lecteur de la Radio, dans le livre : pochette, titre, avance, morceau suivant, file d'attente, volume.
function NowPlaying({ r }) {
  const [q, setQ] = useState(false); const i = r.info || {};
  return (
    <div className="ax-player" style={{ "--rc": r.pl.color || "var(--lab-acc)" }} data-testid="alex-player">
      <div className="ax-pl-top">
        <span className="ax-pl-art" style={{ backgroundImage: `url(${ytThumb(i.vid) || coverOf(r.pl)})` }}>{r.playing && <span className="sx-eq"><i /><i /><i /><i /></span>}</span>
        <span className="ax-pl-tx"><b>{i.title || r.pl.title}</b><small>{i.author ? `${i.author} · ` : ""}{r.pl.title}{i.n > 1 ? ` · ${(i.i || 0) + 1} / ${i.n}` : ""}</small></span>
        <button className="rd-ic" onClick={r.stop} title="Couper la musique" data-testid="alex-player-stop"><IoClose size={17} /></button>
      </div>
      <Controls r={r} small />
      <Progress r={r} />
      <div className="ax-pl-row">
        <button className="rd-ic" onClick={r.mute} title={r.muted ? "Remettre le son" : "Couper le son"}>{r.muted ? <IoVolumeMute size={16} /> : <IoVolumeHigh size={16} />}</button>
        <input className="rd-vol" type="range" min="0" max="100" value={r.muted ? 0 : r.vol} onChange={(e) => r.setVol(+e.target.value)} style={{ "--p": (r.muted ? 0 : r.vol) + "%" }} aria-label="Volume" />
        <button className={"rd-ic" + (q ? " on" : "")} onClick={() => setQ(!q)} title="File d'attente" data-testid="alex-player-queue"><IoListOutline size={17} /></button>
      </div>
      {q && <div className="ax-pl-q"><Queue r={r} /></div>}
    </div>
  );
}
// Musique pendant la lecture : recherche YouTube, lecture par la Radio de l'Atelier.
// Un résultat lancé devient une file : les autres résultats suivent, on peut passer au suivant.
export function ReaderMusic({ radio, onClose }) {
  const [q, setQ] = useState(""); const [res, setRes] = useState(null); const [busy, setBusy] = useState(false);
  // 18 déc. (vérification) : un lien YouTube collé se joue tout de suite, au lieu d'être cherché comme des mots
  const lien = (t) => { const m = t.match(/(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/); const l = t.match(/[?&]list=([\w-]+)/); return m || l ? { id: m?.[1], list: l?.[1] } : null; };
  const go = async (e) => { e.preventDefault(); if (!q.trim()) return;
    const yt = lien(q.trim()); if (yt) { radio.play({ id: "yt-l-" + Date.now(), url: q.trim(), title: "Lien YouTube", thumb: yt.id ? `https://i.ytimg.com/vi/${yt.id}/mqdefault.jpg` : undefined, ...(yt.id ? { vids: [yt.id] } : {}) }); setQ(""); setRes(null); toast.success("La musique part."); return; }
    setBusy(true); try { setRes(await api.get("/yt-search", { params: { q: q.trim() } }).then((r) => r.data)); } catch (_) { toast.error("Recherche impossible"); } setBusy(false); };
  const play = (v) => { const ids = res.map((x) => x.id); const k = ids.indexOf(v.id); const vids = [...ids.slice(k), ...ids.slice(0, k)];
    radio.play({ id: "yt-q-" + Date.now(), url: `https://www.youtube.com/watch?v=${v.id}`, title: `Recherche : ${q.trim()}`, thumb: `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`, vids }); };
  return (
    <aside className="ax-music" data-testid="alex-music-panel">
      <div className="ax-music-h"><p className="mono">MUSIQUE DE LECTURE</p><button className="ax-rb" onClick={onClose} aria-label="Fermer le menu" title="Fermer" data-testid="alex-music-close"><IoClose size={15} /></button></div>
      {radio.pl && !radio.pub && <NowPlaying r={radio} />}
      {radio.pl && !radio.pub && radio.kept && !radio.kept() && <button className="ax-rb" style={{ marginBottom: 10 }} onClick={radio.keep} data-testid="alex-music-keep"><IoAdd size={14} /> Ajouter ce morceau à ma radio</button>}
      <form onSubmit={go} className="ax-ytq"><IoLogoYoutube size={17} /><input autoFocus={!radio.pl} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher sur YouTube, ou coller un lien" data-testid="alex-music-input" /><button type="submit" disabled={busy}>{busy ? "…" : "Chercher"}</button></form>
      {res && (res.length ? res.slice(0, 12).map((v) => <button key={v.id} className={"ax-ytr" + (radio.info?.vid === v.id ? " on" : "")} onClick={() => play(v)} data-testid={`alex-yt-${v.id}`}><i style={{ backgroundImage: `url(https://i.ytimg.com/vi/${v.id}/mqdefault.jpg)` }} /><span><b>{v.title}</b><small>{v.author}{v.length ? ` · ${v.length}` : ""}</small></span></button>) : <p className="ax-empty">Aucun résultat.</p>)}
      {!res && (radio.list || []).length > 0 && <><p className="mono" style={{ marginTop: 14 }}>MES PLAYLISTS</p>{radio.list.slice(0, 8).map((p) => <button key={p.id} className={"ax-ytr" + (radio.pl?.id === p.id ? " on" : "")} onClick={() => radio.play(p)}><i style={{ backgroundImage: p.cover || p.thumb ? `url(${coverOf(p)})` : undefined }} /><span><b>{p.title}</b><small>Playlist de ta radio</small></span></button>)}</>}
    </aside>
  );
}

// Illustration dans le livre : image (cachée si le lien ne répond pas) ou vidéo YouTube lancée sur place.
function Fig({ b, si, onImage }) {
  const [ok, setOk] = useState(true);
  useEffect(() => setOk(true), [b.src]);
  // une image qui ne répond pas ne disparaît plus en silence : on garde sa place pour pouvoir la changer
  if (!ok && !onImage) return null;
  if (!ok) return (
    <figure className={"ax-fig ax-fig-bad" + (b.mode ? " m-" + b.mode : "")} data-si={si} {...imgMenu(onImage, si, b.src, b.mode)}>
      <button type="button" className="ax-fig-miss mono" onClick={() => onImage("change", si, b.src)}>IMAGE INTROUVABLE · TOUCHE POUR LA CHANGER<small>{String(b.src).slice(0, 70)}</small></button>
    </figure>
  );
  return (
    <figure className={"ax-fig" + (b.mode ? " m-" + b.mode : "")} data-si={si} {...(onImage ? imgMenu(onImage, si, b.src, b.mode) : {})}>
      <a href={b.src} target="_blank" rel="noopener noreferrer"><img src={b.src} alt={b.cap || ""} loading="lazy" referrerPolicy="no-referrer" onError={() => setOk(false)} /></a>
      {(b.cap || b.credit) && <figcaption>{b.cap && inline(b.cap)}{b.credit && <small className="mono">{b.credit}</small>}</figcaption>}
    </figure>
  );
}
// Les illustrations pendant la lecture, jamais stockées ici. Trois sources :
// SteamGridDB (lu par le serveur de la Station) pour les jeux, MyAnimeList (Jikan) pour les mangas et les animes,
// Open Library pour les couvertures des éditions d'un roman. Une requête par source et par livre ; une source qui ne répond pas rend null.
const ART = new Map();
const once = (k, f) => { if (!ART.has(k)) ART.set(k, f().catch(() => { setTimeout(() => ART.delete(k), 30000); return null; })); return ART.get(k); };
const artList = (term, kind) => once(`sgdb|${term}|${kind}`, () => atelierApi.sgdbSearch(term, null, kind).then((r) => (r?.items || []).map((a) => ({ ...a, src: "sgdb", page: `https://www.steamgriddb.com/search/${kind}?term=${encodeURIComponent(term)}` }))));
const getJ = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(String(r.status)); return r.json(); };
const nrm = (x) => String(x || "").toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "");
// « anime:Psycho-Pass », « manga:Berserk » : la fiche la plus proche du titre, puis toutes ses images (affiches, couvertures des tomes)
const malList = (type, q, strict = false) => once(`mal|${type}|${q}|${strict}`, async () => {
  const d = await getJ(`https://api.jikan.moe/v4/${type}?q=${encodeURIComponent(q)}&limit=6&sfw=true`);
  const xs = d.data || []; const hit = xs.find((x) => [x.title, x.title_english, ...(x.titles || []).map((t) => t.title)].some((t) => nrm(t) === nrm(q))) || (strict ? null : xs[0]);
  if (!hit) return [];
  await new Promise((r) => setTimeout(r, 450)); // Jikan : trois appels par seconde au plus
  const p = await getJ(`https://api.jikan.moe/v4/${type}/${hit.mal_id}/pictures`);
  return (p.data || []).map((x) => x.jpg?.large_image_url || x.jpg?.image_url).filter(Boolean).map((u) => ({ id: u, url: u, thumb: u, src: "mal", page: hit.url }));
});
// « ol:Dune Frank Herbert » : les couvertures de toutes les éditions du roman (traductions, rééditions)
const olList = (q) => once(`ol|${q}`, async () => {
  const d = await getJ(`https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=1&fields=key`);
  const key = d.docs?.[0]?.key; if (!key) return [];
  const e = await getJ(`https://openlibrary.org${key}/editions.json?limit=80`);
  const ids = [...new Set((e.entries || []).flatMap((x) => x.covers || []).filter((c) => c > 0))];
  return ids.map((c) => ({ id: "ol" + c, url: `https://covers.openlibrary.org/b/id/${c}-L.jpg`, thumb: `https://covers.openlibrary.org/b/id/${c}-L.jpg`, src: "ol", page: `https://openlibrary.org${key}` }));
});
const SRC = { sgdb: "STEAMGRIDDB", mal: "MYANIMELIST", ol: "OPEN LIBRARY" };
// Les sources d'un livre : son champ pics (« sgdb:… », « anime:… », « manga:… », « ol:… »), sinon SteamGridDB sur son titre
const picSources = (book, term) => (book.pics?.length ? book.pics : [`sgdb:${term}`]).map((x) => { const i = x.indexOf(":"); return [x.slice(0, i), x.slice(i + 1).trim()]; });
// Jamais deux fois la même image dans un livre : on répartit les artworks avant d'afficher.
// D'abord chaque @art garde l'image demandée si elle est libre, puis les autres prennent la suivante libre
// (même format, sinon l'autre format) ; s'il n'en reste plus, l'illustration est retirée. L'image de couverture compte comme prise.
const artKey = (a) => String(a.id || a.url);
export async function planArt(book, term, cover) {
  const blocks = book.chapters.flatMap((c) => c.blocks);
  const out = new Map(); const seen = new Set();
  blocks.forEach((b) => { if (b.t === "img") { if (seen.has(b.src)) out.set(b.si, { hide: true }); seen.add(b.src); } });
  const arts = blocks.filter((b) => b.t === "art");
  if (!arts.length) return out;
  // les bannières larges viennent de SteamGridDB ; les images verticales de toutes les sources, dans l'ordre donné
  const lists = { heroes: [], grids: [] }; let answered = false;
  for (const [k, q] of picSources(book, term)) {
    const got = k === "sgdb" ? [await artList(q, "heroes"), await artList(q, "grids")] : k === "anime" || k === "manga" ? [null, await malList(k, q)] : k === "ol" ? [null, await olList(q)] : k === "commons" ? [null, await commonsList(q)] : [null, null];
    if (got[0]) { answered = true; lists.heroes.push(...got[0]); }
    if (got[1]) { answered = true; lists.grids.push(...got[1]); }
  }
  if (!answered) return out; // aucune source ne répond : le lien reste proposé
  const used = new Set();
  if (cover) Object.values(lists).flat().forEach((a) => { if (a.url === cover || a.thumb === cover) used.add(artKey(a)); });
  const take = (b, a, kind) => { used.add(artKey(a)); out.set(b.si, { a, kind }); };
  arts.forEach((b) => { const a = lists[b.kind][b.n - 1]; if (a && !used.has(artKey(a))) take(b, a, b.kind); });
  arts.forEach((b) => {
    if (out.has(b.si)) return;
    const other = b.kind === "heroes" ? "grids" : "heroes";
    const xs = lists[b.kind]; const from = Math.min(Math.max(0, b.n - 1), xs.length);
    const a = [...xs.slice(from), ...xs.slice(0, from)].find((x) => !used.has(artKey(x)));
    if (a) take(b, a, b.kind);
    else { const o = lists[other].find((x) => !used.has(artKey(x))); if (o) take(b, o, other); else out.set(b.si, { hide: true }); }
  });
  return out;
}
// Wikimedia Commons : portraits, gravures, photos d'archives libres (pour l'histoire, la philosophie, la musique…)
const commonsList = (q) => once(`commons|${q}`, async () => {
  const d = await getJ(`https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(q + " filetype:bitmap")}&gsrlimit=40&prop=imageinfo&iiprop=url%7Cmime%7Csize%7Cextmetadata&iiurlwidth=1280`);
  const txt = (h) => String(h || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  return Object.values(d.query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0)).map((p) => p.imageinfo?.[0]).filter((i) => i && /image\/(jpeg|png)/.test(i.mime) && i.width >= 600)
    .map((i) => { const m = i.extmetadata || {}; const who = txt(m.Artist?.value).slice(0, 60); const lic = txt(m.LicenseShortName?.value);
      return { id: i.url, url: i.thumburl || i.url, src: "commons", page: i.descriptionurl, credit: ["Wikimedia Commons", who, lic].filter(Boolean).join(" · ") }; });
});
const CREDIT = { sgdb: "SteamGridDB", mal: "MyAnimeList", ol: "Open Library", commons: "Wikimedia Commons" };
// Les sources essayées pour illustrer un livre automatiquement : celles du livre (ligne ILLUSTRATIONS),
// sinon, pour le Lore, SteamGridDB, MyAnimeList (titre exact) et Open Library ; pour les autres salles, Wikimedia Commons.
const autoSources = (book, term) => book.pics?.length ? picSources(book, term)
  : fmtOf(book) === "vhs" || book.room === "lore" ? [["sgdb", term], ["anime!", book.title], ["manga!", book.title], ["ol", book.title]]
  : [["commons", book.title], ...(book.sub ? [["commons", `${book.title} ${book.sub}`]] : [])];
async function poolOf(book, term) {
  const out = [];
  for (const [k0, q] of autoSources(book, term)) {
    const k = k0.replace("!", ""); const strict = k0.endsWith("!");
    let xs = null;
    if (k === "sgdb") { const [h, g] = [await artList(q, "heroes"), await artList(q, "grids")]; xs = []; for (let i = 0; i < Math.max(h?.length || 0, g?.length || 0); i++) { if (h?.[i]) xs.push(h[i]); if (g?.[i]) xs.push(g[i]); } }
    else if (k === "anime" || k === "manga") xs = await malList(k, q, strict);
    else if (k === "ol") xs = await olList(q);
    else if (k === "commons") xs = await commonsList(q);
    (xs || []).forEach((a) => out.push({ ...a, credit: a.credit || [CREDIT[a.src], a.author && `par ${a.author}`].filter(Boolean).join(" · ") }));
  }
  return out;
}
// Illustrer un livre : une image par chapitre qui n'en a pas, posée après le premier paragraphe, jamais deux fois la même
// (ni une image déjà dans le livre, ni la couverture). Renvoie le texte complet (en-tête compris), prêt à relire et enregistrer.
// Nouvelle version d'un livre du code, en gardant ce que tu avais ajouté à ta copie :
// tes images (@img), tes vidéos (@yt) chapitre par chapitre, et tes lignes de réglages que la nouvelle version n'a pas.
const cutHead = (t) => { const i = t.search(/^\s*(-{3,}\s*$|# )/m); return i > 0 ? [t.slice(0, i), t.slice(i)] : ["", t]; };
const headKey = (l) => (l.match(/^\s*([^:/]{2,40}?)\s*:/) || [])[1]?.trim().toUpperCase() || "";
export const chapKey = (b) => b.trim().replace(/^#\s*/, "").toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, " ").trim();
export function keepMedia(newText, oldText) {
  const [nh, nb] = cutHead(newText); const [oh, ob] = cutHead(oldText || "");
  const keys = new Set(nh.split("\n").map(headKey).filter(Boolean));
  const extra = oh.split("\n").filter((l) => { const k = headKey(l); return k && !keys.has(k) && !/^\s*\/\//.test(l); });
  const head = extra.length ? `${nh.replace(/\s+$/, "")}\n${extra.join("\n")}\n` : nh;
  // ce que la copie avait, par chapitre
  const old = new Map(); let ck = "";
  ob.split(/\n\s*\n/).forEach((b) => { if (b.trim().startsWith("# ")) { ck = chapKey(b); return; }
    if (/^\s*@(img|yt) /.test(b)) { if (!old.has(ck)) old.set(ck, []); old.get(ck).push(b.trim()); } });
  const blocks = nb.split(/\n\s*\n/); const out = []; let kept = 0;
  const heads = blocks.map((b, i) => (b.trim().startsWith("# ") ? i : -1)).filter((i) => i >= 0);
  const flush = (from, to, key) => {
    const seg = blocks.slice(from, to); const add = (old.get(key) || []).filter((x) => !seg.some((b) => b.trim() === x));
    const imgs = seg.some((b) => /^\s*@(art|img) /.test(b)) ? [] : add.filter((x) => x.startsWith("@img"));
    const yts = add.filter((x) => x.startsWith("@yt"));
    const pos = imgs.length ? seg.findIndex((b, j) => j > 0 && b.trim() && !/^\s*(##? |@|> |!! )/.test(b)) : -1;
    seg.forEach((b, j) => { out.push(b); if (j === pos) { out.push(...imgs); kept += imgs.length; } });
    out.push(...yts); kept += yts.length;
  };
  if (!heads.length) return { text: head + nb, kept: 0 };
  out.push(...blocks.slice(0, heads[0]));
  heads.forEach((h, ci) => flush(h, ci + 1 < heads.length ? heads[ci + 1] : blocks.length, chapKey(blocks[h])));
  return { text: head + out.join("\n\n"), kept };
}
// Texte d'un livre sans les images et vidéos ajoutées : sert à savoir si une copie n'a fait qu'illustrer le texte du code
export const bareText = (t) => cutHead(t || "")[1].split(/\n\s*\n/).filter((b) => !/^\s*@(img|yt) /.test(b)).map((b) => b.trim()).filter(Boolean).join("\n\n");

export async function autoIllustrate(text, book, cover) {
  const term = book.art || sgdbTerm(book);
  const plan = await planArt(book, term, cover).catch(() => new Map());
  const used = new Set([cover].filter(Boolean));
  book.chapters.flatMap((c) => c.blocks).forEach((b) => { if (b.t === "img") used.add(b.src); const p = plan.get(b.si); if (p?.a) { used.add(p.a.url); used.add(p.a.thumb); } });
  const pool = (await poolOf(book, term)).filter((a) => { const k = a.url; if (used.has(k) || used.has(a.thumb)) return false; used.add(k); return true; });
  const cut = text.search(/^\s*(-{3,}\s*$|# )/m); const head = cut > 0 ? text.slice(0, cut) : ""; const body = cut > 0 ? text.slice(cut) : text;
  const blocks = body.split(/\n\s*\n/);
  const heads = blocks.map((b, i) => (b.trim().startsWith("# ") ? i : -1)).filter((i) => i >= 0);
  const ins = new Map(); let n = 0;
  heads.forEach((h, ci) => {
    const end = ci + 1 < heads.length ? heads[ci + 1] : blocks.length;
    if (blocks.slice(h, end).some((b) => /^\s*@(art|img) /.test(b))) return;
    const pos = blocks.findIndex((b, j) => j > h && j < end && b.trim() && !/^\s*(##? |@|> |!! )/.test(b));
    if (pos < 0 || n >= pool.length) return;
    const a = pool[n++]; ins.set(pos, `@img ${a.url} |  | ${a.credit.replace(/\|/g, "/")}`);
  });
  const out = blocks.flatMap((b, i) => (ins.has(i) ? [b, ins.get(i)] : [b])).join("\n\n");
  return { text: head + out, added: ins.size, found: pool.length, chapters: heads.length };
}
// Clic droit (ou appui long) sur une image du livre : la changer, la retirer
const imgMenu = (onImage, si, url, mode = "") => pressMenu(() => ({ title: "Image", entries: [
  { id: "img-change", label: "Changer l'image…", icon: <IoImagesOutline size={14} />, onClick: () => onImage("change", si, url) },
  { id: "img-url", label: "Remplacer par une adresse…", icon: <IoOpenOutline size={14} />, onClick: () => onImage("url", si, url) },
  { id: "img-mode", label: "Mise en page", icon: <IoImagesOutline size={14} />, sub: [["", "Normale"], ["pleine", "Pleine page"], ["contour", "Silhouette à droite"], ["contour gauche", "Silhouette à gauche"]].map(([m, l]) => ({ id: "img-mode-" + (m || "n"), label: (mode === (m === "contour gauche" ? "contour-g" : m) ? "✓ " : "") + l, onClick: () => onImage("mode:" + m, si, url) })) },
  url && { id: "img-open", label: "Ouvrir l'image", icon: <IoOpenOutline size={14} />, onClick: () => window.open(url, "_blank", "noopener") },
  "-",
  { id: "img-del", label: "Retirer l'image", icon: <IoTrashOutline size={14} />, danger: true, onClick: () => onImage("del", si, url) },
].filter(Boolean) }));
function ArtFig({ b, term, si, pick, onImage }) {
  const [bad, setBad] = useState(false);
  if (pick?.hide) return null;
  const a = pick === undefined ? undefined : bad ? null : pick?.a || null; const kind = pick?.kind || b.kind;
  const link = a?.page || `https://www.steamgriddb.com/search/${kind}?term=${encodeURIComponent(term)}`;
  return (
    <figure className={`ax-fig ax-art ${kind}${b.mode ? " m-" + b.mode : ""}`} data-si={si} {...(onImage ? imgMenu(onImage, si, a?.url || "", b.mode) : {})}>
      <a className="ax-art-box" href={a?.src === "sgdb" ? a.url : link} target="_blank" rel="noopener noreferrer">{a ? <img src={a.thumb || a.url} alt={b.cap || ""} loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(true)} /> : <span className="mono">{a === null ? "VOIR LES ARTWORKS SUR STEAMGRIDDB ↗" : "…"}</span>}</a>
      <figcaption>{b.cap && inline(b.cap)}<small className="mono">{b.credit ? `${b.credit} · ` : ""}{a?.author ? `ARTWORK PAR ${a.author} · ` : ""}<a href={link} target="_blank" rel="noopener noreferrer">{SRC[a?.src] || "STEAMGRIDDB"} ↗</a></small></figcaption>
    </figure>
  );
}
// Ajouter une vidéo YouTube à un chapitre, depuis la lecture : on colle le lien, on écrit la légende, on choisit le chapitre.
const VSEARCH = [["beauty", "beauty"], ["analyse", "analysis"], ["lore", "lore"], ["musique", "soundtrack"], ["making-of", "making of"]];
// Recherche YouTube intégrée : on tape, on clique sur une vignette, c'est choisi (plus besoin d'aller copier un lien).
function YtPicker({ initial = "", onPick, pickedId }) {
  const [q, setQ] = useState(initial); const [res, setRes] = useState(null); const [busy, setBusy] = useState(false);
  const go = async (e) => { e?.preventDefault(); if (!q.trim()) return; setBusy(true); try { setRes(await atelierApi.ytSearch(q.trim())); } catch (_) { toast.error("Recherche impossible"); } setBusy(false); };
  return (
    <div className="ax-ytpick" data-testid="alex-ytpick">
      <form onSubmit={go} className="ax-ytq"><IoLogoYoutube size={17} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher une vidéo sur YouTube…" data-testid="alex-ytpick-input" /><button type="submit" disabled={busy}>{busy ? "…" : "Chercher"}</button></form>
      {res && (res.length ? <div className="ax-ytpick-res">{res.slice(0, 9).map((v) => (
        <button type="button" key={v.id} className={"ax-ytr" + (pickedId === v.id ? " on" : "")} onClick={() => onPick(v)} data-testid={`alex-ytpick-${v.id}`}><i style={{ backgroundImage: `url(https://i.ytimg.com/vi/${v.id}/mqdefault.jpg)` }} /><span><b>{v.title}</b><small>{v.author}{v.length ? ` · ${v.length}` : ""}</small></span></button>
      ))}</div> : <p className="ax-empty">Aucun résultat.</p>)}
    </div>
  );
}
function VideoAdd({ book, page, onAdd, onClose }) {
  const [v, setV] = useState(""); const [cap, setCap] = useState(""); const [busy, setBusy] = useState(false);
  const id = ytId(v.trim());
  const submit = async (e) => { e.preventDefault(); if (!id) { toast.error("Lien YouTube non reconnu"); return; } setBusy(true); try { await onAdd(id, cap.replace(/\s*\|\s*/g, " / ").replace(/\s+/g, " ").trim()); } finally { setBusy(false); } };
  return (
    <aside className="ax-toc ax-vadd" data-testid="alex-vadd" onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } }}>
      <p className="mono">AJOUTER UNE VIDÉO</p>
      <YtPicker initial={book.title} pickedId={id} onPick={(x) => { setV(`https://www.youtube.com/watch?v=${x.id}`); if (!cap.trim()) setCap(x.title); }} />
      <form onSubmit={submit}>
        <label><span className="mono">LIEN YOUTUBE</span><input autoFocus value={v} onChange={(e) => setV(e.target.value)} placeholder="https://www.youtube.com/watch?v=… ou youtu.be/…" data-testid="alex-vadd-url" /></label>
        {v.trim() && (id ? <span className="ax-vadd-thumb" style={{ backgroundImage: `url(https://i.ytimg.com/vi/${id}/mqdefault.jpg)` }}><IoPlay size={18} /></span> : <small className="ax-vadd-bad">Ce n'est pas un lien YouTube reconnu.</small>)}
        <label><span className="mono">LÉGENDE</span><input value={cap} onChange={(e) => setCap(e.target.value)} placeholder="Ce que montre la vidéo, et sa langue" data-testid="alex-vadd-cap" /></label>
        <p className="ax-vadd-where mono">ELLE SE PLACE ICI, À LA PAGE {page}.</p>
        <button type="submit" className="ax-vadd-ok" disabled={!id || busy} data-testid="alex-vadd-ok">{busy ? "Ajout…" : "Ajouter à cette page"}</button>
      </form>
      <p className="ax-vadd-find"><span className="mono">CHERCHER</span>{VSEARCH.map(([l, q]) => <a key={q} href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${book.title} ${q}`)}`} target="_blank" rel="noopener noreferrer">{l} ↗</a>)}</p>
    </aside>
  );
}
function YtFig({ b, onSwap, onRemove, si }) {
  const [on, setOn] = useState(false); const [ed, setEd] = useState(false); const [v, setV] = useState("");
  const swap = (e) => { e.preventDefault(); const id = ytId(v); if (!id) { toast.error("Lien YouTube non reconnu"); return; } onSwap(b.id, id); setEd(false); setOn(false); };
  return (
    <figure className="ax-fig ax-yt" data-si={si}>
      {on ? <iframe src={`https://www.youtube-nocookie.com/embed/${b.id}?autoplay=1&rel=0`} title={b.cap || "Vidéo"} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        : <button type="button" onClick={() => setOn(true)} style={{ backgroundImage: `url(https://i.ytimg.com/vi/${b.id}/hqdefault.jpg)` }} aria-label={`Lire la vidéo : ${b.cap || ""}`}><IoPlay size={26} /></button>}
      <figcaption>{b.cap && inline(b.cap)}<small className="mono"><a href={`https://www.youtube.com/watch?v=${b.id}`} target="_blank" rel="noopener noreferrer">VOIR SUR YOUTUBE ↗</a>{onSwap && <button type="button" className="ax-yt-sw" onClick={() => { setEd((x) => !x); setV(""); }} data-testid={`alex-yt-swap-${b.id}`}><IoSwapHorizontal size={11} /> CHANGER</button>}{onRemove && <button type="button" className="ax-yt-sw" onClick={async () => { if (await labConfirm(`Supprimer cette vidéo du livre ?${b.cap ? `\n« ${b.cap} »` : ""}`)) onRemove(b.id); }} data-testid={`alex-yt-del-${b.id}`}><IoTrashOutline size={11} /> SUPPRIMER</button>}</small></figcaption>
      {ed && <div className="ax-yt-ed ax-yt-edpick"><YtPicker initial={b.cap || ""} onPick={(x) => { onSwap(b.id, x.id); setEd(false); setOn(false); }} /></div>}
      {ed && <form className="ax-yt-ed" onSubmit={swap}><input ref={(el) => el && !el.dataset.f && (el.dataset.f = "1", el.focus({ preventScroll: true }))} value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); setEd(false); } }} placeholder="Colle le lien de la nouvelle vidéo YouTube" data-testid="alex-yt-swap-in" /><button className="at-btn" type="submit">OK</button></form>}
    </figure>
  );
}

// la classification d'un objet : la sienne, ou celle de l'œuvre (création de la Station, élément du Drive) qu'il montre
export const rtOf = (b) => b?.rating || b?.it?.rating || b?.it?.fields?.rating || "";
const blurOf = (b) => rtOf(b) === "18" && !!(b?.ratingBlur || b?.it?.rating_blur || b?.it?.fields?.rating_blur);
// un livre 18+ s'ouvre seulement après la confirmation de l'âge (une fois par session)
export function Reader(props) {
  const [ok, setOk] = useState(() => rtOf(props.book) !== "18" || adultOk());
  if (!ok) return <AgeGate title={props.book.title} onOk={() => setOk(true)} onBack={props.onClose} />;
  return <ReaderInner {...props} />;
}
// la page de titre : son résumé s'arrête à la fin d'une phrase, celles qui tiennent sur la page (le texte entier est dans la notice du livre)
function titreEntier(fl) {
  const P = fl.querySelector(".ax-titlepage"), e = P?.querySelector(".ax-tp-about"); if (!e) return; if (!e.dataset.tout) e.dataset.tout = e.textContent;
  const tient = () => e.scrollHeight <= e.clientHeight + 2 && P.scrollHeight <= P.clientHeight + 2;
  for (const k of ["", ".88em", ".8em"]) { e.style.fontSize = k; if (accorder((x) => { e.textContent = x; }, tient, e.dataset.tout).tient) return; }
}

// le texte peut aller jusqu'à 2,4 fois sa taille sur ordinateur, 1,8 sur téléphone (au-delà, deux mots par ligne)
const FSMAX = () => (window.innerWidth < 820 ? 1.8 : 2.4);
function ReaderInner({ book, onClose, onEdit, onModify, onImage, onIllustrate, onSwap, onRemoveVideo, onAddVideo, onDone, paused, radio, cover, at, startNotes, onCover, startCh = null, keepSaved = false, onProgress, workMusic, onCue, cueOn, backLabel = "Rayonnages", path, noPdf = false, onEditChapter, musicBar, musicMini, edition = null, onFix, onPages }) {
  const ed = edition?.style || "";
  // Corriger : le texte du livre devient modifiable sur place (gras, italique, souligné, lien), puis on enregistre
  const [fix, setFix] = useState(false); const fixR = useRef(false); fixR.current = fix;
  const [fixGen, setFixGen] = useState(0); const [fixBusy, setFixBusy] = useState(false);
  const { sfx } = useApp();
  const flow = useRef(null);
  const lbOnR = useRef(false); // format livre : le feuilleteur du Carnet est en place
  const spreadR = useRef(0); const stepR = useRef(0); const glide = useRef(0);
  // Taille du texte (Aa) : gardée pour toutes les lectures de ce navigateur
  const [fs, setFs] = useState(() => { const v = Number(read("nx-alex-fs", 1)); return v >= 0.8 ? Math.min(v, FSMAX()) : 1; });
  // le confort de lecture (gardé pour la prochaine fois) : interligne, police, couleur de page, marges
  const [cf, setCf] = useState(() => ({ lh: "m", ...(read("nx-alex-cf", {}) || {}) }));
  // l'ambiance de lecture, choisie livre par livre (la salle du livre, ou une autre) ; jamais pendant la Radio
  const [ambL, setAmbL] = useState(() => { try { return localStorage.getItem("nx-alex-amb:" + book?.id) || ""; } catch (_) { return ""; } });
  const choisirAmb = (k) => { setAmbL(k); try { localStorage.setItem("nx-alex-amb:" + book?.id, k); } catch (_) { /* rien */ } };
  useEffect(() => { if (!ambL) return undefined; if (jouerAmbiance(ambL === "auto" ? book?.room || "atelier" : ambL) === "media") toast("Une musique joue déjà : l'ambiance attendra."); return () => arreterAmbiance(); }, [ambL]); // eslint-disable-line react-hooks/exhaustive-deps
  const setCfK = (k, v) => setCf((o) => ({ ...o, [k]: v }));
  const cfFirst = useRef(true);
  useEffect(() => {
    write("nx-alex-cf", cf);
    if (cf.ff === "lisible" && !document.getElementById("ax-font-lisible")) { const l = document.createElement("link"); l.id = "ax-font-lisible"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&display=swap"; document.head.appendChild(l); }
    if (cfFirst.current) { cfFirst.current = false; return; }
    relayoutRef.current?.();
  }, [cf]); // eslint-disable-line react-hooks/exhaustive-deps
  const relayoutRef = useRef(null);
  const [aa, setAa] = useState(false);
  const [crayon, setCrayon] = useState(false); // le crayon : le texte, les pages, ou tout le chapitre
  const [plus, setPlus] = useState(false); // les options rangées (téléphone)
  // Plein écran : le livre (ou la cassette) prend tout l'écran, les barres se cachent et reviennent quand on bouge
  const [full, setFull] = useState(false);
  const [ui, setUi] = useState(true);
  const uiT = useRef(null);
  const wake = () => { setUi(true); clearTimeout(uiT.current); uiT.current = setTimeout(() => setUi(false), 2300); };
  const [page, setPage] = useState(() => read(LS.prog, {})[book.id]?.page || 0); const tourneR = useRef(false);
  const [pages, setPages] = useState(1);
  const [per, setPer] = useState(2);
  const [toc, setToc] = useState(false);
  const [music, setMusic] = useState(false);
  const [notes, setNotes] = useState(!!startNotes);
  const [mark, setMark] = useState(() => !!read(LS.prog, {})[book.id]?.mark);
  const [vid, setVid] = useState(false);
  // Géométrie des colonnes : le pas d'une page = largeur de colonne + gouttière, hors marges.
  const geom = () => {
    const el = flow.current; const cs = getComputedStyle(el);
    const pad = parseFloat(cs.paddingLeft) || 0; const gap = parseFloat(cs.columnGap) || 0;
    const p = lbOnR.current ? 1 : window.innerWidth < 900 ? 1 : 2;
    const colW = (el.clientWidth - pad * 2 - gap * (p - 1)) / p;
    return { el, pad, gap, p, step: colW + gap };
  };
  // Tourner les pages : au doigt (la page suit le doigt), en touchant le bord de la page, ou au clavier.
  const drag = useRef(null); const anim = useRef(0); const wheel = useRef({ x: 0, lock: 0 });
  const [turn, setTurn] = useState(null); const turnT = useRef(0);
  // Un texte se lit en livre (papier) ou en Codex (pages de verre) ; un texte rangé en cassette se lit en Codex
  const fmt = readFmtOf(fmtOf(book)); const look = useMemo(() => lookOf(book), [book]);
  const cxT = fmt === "codex" ? cxTex(book.spine) : ""; const cxF = cxT ? cxFam(cxT) : "";
  // l'intérieur choisi dans le Manuscrit : le cœur des pages et le liseré (book.cxInt = { cxPage, cxTint })
  const cxU = useMemo(() => { const P = book.cxInt || {}; const lum = (h) => { const n = parseInt(String(h).slice(1), 16); return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; };
    const ok = (h) => /^#[0-9a-f]{6}$/i.test(h || ""); return { core: ok(P.cxPage) ? P.cxPage : "", sombre: ok(P.cxPage) && lum(P.cxPage) < 0.5, lis: ok(P.cxTint) ? P.cxTint : "" }; }, [book.cxInt]);
  const lues = couleursLues({ look, cx: cxT, coeur: cxU.core, fond: cf.bg === "heure" ? bgHeure() : cf.bg, teinte: deTeinte(book.color ?? hue(book.title), 0.45, 0.32) });
  const [turnSound, setTurnSound] = useState(() => read("nx-alex-turn-sound", true) !== false);
  const turnFx = (d) => { if (turnSound) playPageTurn(fmt, d); };
  const bookEl = useRef(null);
  useEffect(() => () => clearTimeout(turnT.current), []);
  // ===== Format livre : la vraie page qui tourne (la technologie du Carnet) =====
  // Trois copies fantômes du texte (inertes) servent de faces au feuillet : le recto (page qu'on quitte), le verso (page
  // qui arrive) et le dessous (la page d'en face, gardée le temps que le feuillet retombe). Elles ne se montent qu'une fois.
  const paper = fmt === "livre" || fmt === "codex";
  // ===== Le livre se lit exactement comme un Carnet : le même feuilleteur (couverture, feuillets, ombre, son, zoom) =====
  // Le texte est d'abord mis en page, caché, en colonnes de la taille d'une page ; chaque colonne devient une vraie page.
  const lbOn = paper && !fix; lbOnR.current = lbOn;
  const lbR = useRef(null); const lbHost = useRef(null); const coverSrc = useRef(null); const lbGeo = useRef(null);
  const lbPages = useRef({ starts: [], cache: new Map() }); const lbFromR = useRef(-1); const lbBuildR = useRef(null); const lbT = useRef(0);
  const [lbInfo, setLbInfo] = useState(null); const [ytOpen, setYtOpen] = useState(null);
  const [amb, setAmb] = useState(() => read("nx-alex-amb", "station"));
  // à l'ordinateur : une page à la fois (comme au téléphone) ou le livre ouvert sur deux pages
  const [onePage, setOnePage] = useState(() => read("nx-alex-onepage", false) === true); const onePageR = useRef(onePage); onePageR.current = onePage;
  const cfR = useRef(cf); cfR.current = cf; const pageR = useRef(0); const lbOpenedR = useRef(false);
  const turnSoundR = useRef(true);
  const lbGeometry = (W, H, narrow) => {
    const maxW = narrow ? Math.min(W - 30, 760) : (W - 100) / 2; const maxH = H - (narrow ? 40 : 80);
    // les proportions d'un vrai livre (celles de sa couverture) ; au téléphone, la page s'allonge un peu pour l'écran
    const ratio = window.innerWidth < 820 ? Math.max(1.42, Math.min(1.62, maxH / Math.max(1, maxW))) : (cxT ? 324 : 336) / 226; const pw = Math.max(200, Math.floor(Math.min(maxW, maxH / ratio))); const ph = Math.floor(pw * ratio);
    const px = Math.round(pw * ({ s: 0.075, l: 0.13 }[cfR.current.mg] || 0.1)); const py = Math.round(ph * 0.072); const pb = py + 20;
    lbGeo.current = { pw, ph, px, py, pb, fs: Math.max(13.5, Math.min(20, pw * 0.043)) }; return { pw, ph };
  };
  const LBP = ["position", "left", "top", "width", "max-width", "height", "padding", "column-count", "column-gap", "visibility", "pointer-events", "z-index", "font-size"];
  const lbApply = (on) => {
    const f = flow.current; const bk = bookEl.current; if (!f || !bk) return;
    if (!on) { LBP.forEach((k) => f.style.removeProperty(k)); bk.style.removeProperty("--lb-fs"); return; }
    const g = lbGeo.current; if (!g) return; const set = (k, v) => f.style.setProperty(k, v, "important");
    set("position", "absolute"); set("left", "0px"); set("top", "0px"); set("width", g.pw + "px"); set("max-width", "none"); set("height", g.ph + "px");
    set("padding", `${g.py}px ${g.px}px ${g.pb}px`); set("column-count", "1"); set("column-gap", 2 * g.px + "px"); set("visibility", "hidden"); set("pointer-events", "none"); set("z-index", "-1");
    bk.style.setProperty("--lb-fs", g.fs + "px"); const colh = g.ph - g.py - g.pb - 2 + "px"; f.style.setProperty("--colh", colh); bk.style.setProperty("--colh", colh);
  };
  const lbPage = (i) => {
    const C = lbPages.current; let t = C.cache.get(i);
    if (!t) { const g = lbGeo.current; t = document.createElement("div"); t.className = "lb-pg"; t.style.cssText = `width:${g.pw}px;height:${g.ph}px;padding:${g.py}px ${g.px}px ${g.pb}px`;
      try { const inner = pageNode(flow.current, C.starts, i, { cls: "ax-flow lb-flow" }); if (inner) t.append(inner); } catch (_) { /* page vide */ }
      const num = document.createElement("span"); num.className = "lb-num mono"; num.textContent = String(i + 1); t.append(num);
      // filet (31 déc., Brichel : « le texte disparaît quand on agrandit ») : une page dont le contenu a changé depuis la mise en page resserre son texte plutôt que d'en perdre
      const lit = t.querySelector(".lb-flow"), sous = flow.current.parentElement; if (lit && sous) { t.style.position = "absolute"; t.style.visibility = "hidden"; sous.append(t); try { const bas = () => { const R = t.getBoundingClientRect(), k = R.height / g.ph || 1, w = document.createRange(); w.selectNodeContents(lit); return (w.getBoundingClientRect().bottom - R.top) / k - (g.ph - g.pb); }; const e0 = parseFloat(getComputedStyle(lit).getPropertyValue("--ax-fs")) || 1; if (!lit.querySelector(".m-pleine")) for (let z = 1; bas() > 8 && z > 0.62; ) { z -= 0.04; lit.style.setProperty("--ax-fs", (e0 * z).toFixed(3)); } } catch (_) { /* rien */ } t.remove(); t.style.position = ""; t.style.visibility = ""; }
      C.cache.set(i, t); }
    return t.cloneNode(true);
  };
  const lbCover = () => { const g = lbGeo.current; const w = document.createElement("div"); w.className = "lb-cov"; w.style.cssText = `width:${g.pw}px;height:${g.ph}px`;
    // la couverture à plat, à la taille de la page (pas l'objet posé sur l'étagère, avec son ombre et son épaisseur)
    const src = coverSrc.current?.querySelector(".ax-cover"); const c = src?.cloneNode(true);
    // 29 déc. (Brichel : « coupé encore ») : la couverture entière, en haut comme en bas ; elle s'élargit à la page au lieu de déborder
    if (c) { const z = g.ph / (src.offsetHeight || 336); const set = (k, v) => c.style.setProperty(k, v, "important"); set("width", g.pw / z + "px"); set("max-width", "none");
      set("position", "absolute"); set("left", "50%"); set("top", "50%"); set("margin", "0"); set("animation", "none"); set("box-shadow", "none"); set("transform-origin", "50% 50%"); set("transform", `translate(-50%,-50%) scale(${z})`); set("pointer-events", "none"); w.append(c); }
    return w; };
  const lbBack = () => { const w = document.createElement("div"); w.className = "lb-backc"; return w; };
  // un bouton de la page (musique, vidéo, image) : le clic part vers le vrai bouton du livre
  const lbForward = (k) => {
    const o = flow.current?.querySelector(`[data-nxk="${k}"]`); if (!o) return;
    const yt = o.closest(".ax-yt"); if (yt && !o.closest("figcaption")) { const m = (yt.querySelector('a[href*="watch?v="]')?.getAttribute("href") || "").match(/v=([\w-]{11})/); if (m) setYtOpen(m[1]); return; }
    o.click();
  };
  const [ghostOn, setGhostOn] = useState(false);
  const flipR = useRef(null); const flipAnim = useRef(null);
  useEffect(() => { if (!paper || ghostOn) return undefined; const t = setTimeout(() => setGhostOn(true), 450); return () => clearTimeout(t); }, [paper, ghostOn]);
  // Le feuillet, comme dans le Carnet : il est en deux segments (près du dos, puis le bord) ; le bord se courbe pendant qu'il
  // tourne, une ombre court sur la page d'en face, il suit le doigt, puis il se pose et le papier frémit un instant.
  // Faces : quatre copies inertes du texte (recto et verso de chaque segment) et une cinquième pour la page qu'on quitte.
  const leafR = useRef(null);
  const prepLeaf = (dir, from, to) => {
    const w = flipR.current; if (!w || !flow.current) return null;
    flipAnim.current && cancelAnimationFrame(flipAnim.current); w.classList.add("on");
    // téléphone : le feuillet tourne à plat (sans 3D), sinon certains téléphones peignent les copies du texte en noir
    w.classList.toggle("flat", window.innerWidth < 900); // affiché seulement pendant qu'une page tourne (sinon rien n'est peint)
    const g = geom(); const single = g.p === 1; const BW = w.clientWidth, BH = w.clientHeight; if (!BW || !BH) { w.classList.remove("on"); return null; }
    const under = w.querySelector(".pl-under"), leaf = w.querySelector(".pl-leaf"); const segIn = leaf.querySelector(".pl-seg.in"), segOut = leaf.querySelector(".pl-seg.out");
    const F = { inF: segIn.querySelector(":scope > .pl-face.f"), inB: segIn.querySelector(":scope > .pl-face.b"), outF: segOut.querySelector(".pl-face.f"), outB: segOut.querySelector(".pl-face.b") };
    const colh = flow.current.style.getPropertyValue("--colh");
    const h = single ? 0 : BW / 2, W = single ? BW : BW / 2;
    try { const bs = getComputedStyle(bookEl.current); [under, ...Object.values(F)].forEach((el) => { el.style.backgroundColor = bs.backgroundColor; el.style.backgroundImage = bs.backgroundImage; el.style.backgroundSize = `${BW}px ${BH}px`; el.style.color = bs.color; }); } catch (_) { /* rien */ }
    const put = (face, X, sp) => { const gh = face.querySelector(".pl-ghost"); gh.style.left = -X + "px"; gh.style.width = BW + "px"; gh.style.height = BH + "px"; if (colh) gh.style.setProperty("--colh", colh); gh.scrollLeft = Math.round(sp * g.step); face.style.backgroundPosition = `${-X}px 0`; };
    const fr = dir > 0 ? from : to, bk = dir > 0 ? to : from;
    put(F.inF, h, fr); put(F.outF, h + W / 2, fr); put(F.inB, h - W / 2, bk); put(F.outB, h - W, bk);
    if (single && dir > 0) under.style.display = "none";
    else { under.style.display = ""; under.style.clipPath = single ? "none" : dir > 0 ? "inset(0 50% 0 0)" : "inset(0 0 0 50%)"; put(under, 0, from); }
    leaf.style.left = h + "px"; leaf.style.width = W + "px";
    const shades = [...leaf.querySelectorAll(".pl-shade")]; const cast = w.querySelector(".pl-cast");
    const L = { dir, from, to, single, W, h, p: dir > 0 ? 0 : 1, drag: false,
      set(p, extra = 0) { L.p = p; const curl = (Math.sin(p * Math.PI) * (L.drag ? 24 : single ? 26 : 16) + extra) * (dir < 0 ? -1 : 1);
        if (single) { // à plat : la page se replie vers la tranche gauche ; le bord se replie plus vite, comme une page qui se courbe
          const c = Math.cos(Math.min(p, 0.5) * Math.PI); const bend = Math.sin(p * Math.PI) * (L.drag ? 0.42 : 0.34) + Math.abs(extra) / 60;
          leaf.style.transform = `scaleX(${Math.max(0.001, c).toFixed(4)}) skewY(${(-(1 - c) * 3).toFixed(2)}deg)`; segOut.style.transform = `scaleX(${Math.max(0.05, 1 - bend).toFixed(4)})`;
          leaf.style.opacity = p >= 0.5 ? "0" : "1";
        } else { leaf.style.transform = `rotateY(${-180 * p}deg)`; segOut.style.transform = `rotateY(${-curl}deg)`; leaf.style.opacity = ""; }
        const sn = Math.sin(p * Math.PI); shades.forEach((x) => { x.style.opacity = (sn * 0.7).toFixed(3); });
        if (sn < 0.01) { cast.style.opacity = 0; return; }
        const toLeft = p > 0.5; const cw = Math.abs(Math.cos(p * Math.PI)) * W; cast.style.left = (toLeft ? h - W : h) + "px"; cast.style.width = W + "px"; cast.style.right = "auto";
        cast.style.background = toLeft ? `linear-gradient(270deg,rgba(0,0,0,0) 0,rgba(0,0,0,.3) ${Math.max(1, (W - cw) / W * 100 - 1)}%,rgba(0,0,0,0) ${Math.min(100, (W - cw) / W * 100 + 18)}%)` : `linear-gradient(90deg,rgba(0,0,0,0) 0,rgba(0,0,0,.3) ${Math.max(1, cw / W * 100 - 1)}%,rgba(0,0,0,0) ${Math.min(100, cw / W * 100 + 18)}%)`;
        cast.style.opacity = (sn * 0.9).toFixed(3); },
      end() { w.classList.remove("on"); cast.style.opacity = 0; leaf.style.opacity = ""; leafR.current = null;
        try { bookEl.current?.animate([{ transform: "translateY(0)" }, { transform: "translateY(1.2px)" }, { transform: "translateY(0)" }], { duration: 240, easing: "ease-out" }); } catch (_) { /* rien */ } } };
    L.set(L.p); leafR.current = L; return L;
  };
  // la page tombe avec son poids, puis le papier frémit (même minutage que le Carnet)
  const animLeaf = (L, to, done) => {
    const from = L.p; const dur = L.single ? (260 + 520 * Math.abs(to - from)) : (240 + 480 * Math.abs(to - from)); const t0 = performance.now();
    const step = (now) => { const k = Math.min(1, (now - t0) / dur); const e = L.single ? (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2) : 1 - Math.pow(1 - k, 2.4); L.set(from + (to - from) * e);
      if (k < 1) { flipAnim.current = requestAnimationFrame(step); return; }
      L.drag = false; const t1 = performance.now(); const amp = 5.5 * (to ? 1 : -1);
      const wob = (n2) => { const t = (n2 - t1) / 1000; if (t > 0.32) { L.set(to); L.end(); done && done(); return; } L.set(to, amp * Math.sin(t * 26) * Math.exp(-t * 9)); flipAnim.current = requestAnimationFrame(wob); };
      flipAnim.current = requestAnimationFrame(wob); };
    flipAnim.current = requestAnimationFrame(step);
  };
  const runFlip = (dir, from, to) => { const L = prepLeaf(dir, from, to); if (!L) return false; animLeaf(L, dir > 0 ? 1 : 0); return true; };
  useEffect(() => { // polices de l'identité du livre qui ne sont pas embarquées
    if (!look) return;
    [look.d, look.r].filter((f) => WEB_FONTS.includes(f) || look.web?.includes(f)).forEach((f) => { const id = "axf-" + f.replace(/\W/g, ""); if (document.getElementById(id)) return; const l = document.createElement("link"); l.id = id; l.rel = "stylesheet"; l.href = fontHref(f); document.head.appendChild(l); });
  }, [look]);
  const measure = () => {
    if (!flow.current) return;
    if (lbOnR.current) { clearTimeout(lbT.current); lbT.current = setTimeout(() => lbBuildR.current?.(), 140); return; }
    const g = geom(); setPer(g.p);
    // hauteur d'une page (pour les illustrations en pleine page)
    try { const cs = getComputedStyle(g.el); g.el.style.setProperty("--colh", Math.floor(g.el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 2) + "px"); } catch (_) { /* rien */ }
    titreEntier(g.el);
    const n = Math.max(1, Math.round((g.el.scrollWidth - g.pad * 2 + g.gap) / g.step));
    setPages(n); if (tourneR.current) setPage((x) => Math.min(x, Math.max(0, n - 1))); // pas avant la première page tournée : la mise en page n'est pas finie, l'endroit gardé serait perdu
    // la largeur d'une page a pu changer (fenêtre, plein écran, taille du texte) : on se recale sur la page affichée
    // (seulement si la largeur d'une page a réellement changé : sinon on ne touche à rien pendant qu'on tourne les pages)
    try { if (stepR.current && Math.abs(stepR.current - g.step) > 1 && !drag.current?.on && !anim.current) g.el.scrollLeft = Math.round(spreadR.current * g.step); stepR.current = g.step; } catch (_) {}
  };
  useEffect(() => { const el = flow.current; if (!el) return; const f = () => measure(); el.addEventListener("load", f, true); el.addEventListener("error", f, true); 
    // une illustration qui arrive, change de taille ou disparaît change la mise en page sans prévenir : on recompte les pages
    const mo = new MutationObserver((L) => { if (L.some((m) => { const c = m.target.nodeType === 1 ? m.target : m.target.parentElement; return c && !c.closest(".ax-titlepage"); })) f(); }); mo.observe(el, { childList: true, subtree: true });
    return () => { mo.disconnect(); el.removeEventListener("load", f, true); el.removeEventListener("error", f, true); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Taille du texte ou plein écran : la mise en page change, on garde l'endroit où l'on en était
  const relayout = () => {
    const r = pages > 1 ? page / (pages - 1) : 0;
    const run = () => { try { measure(); const g = geom(); const n = Math.max(1, Math.round((g.el.scrollWidth - g.pad * 2 + g.gap) / g.step)); setPage(Math.round(r * (n - 1))); } catch (_) {} };
    requestAnimationFrame(run); setTimeout(run, 380);
  };
  relayoutRef.current = () => relayout();
  // le feuilleteur : monté une fois par livre, reconstruit quand la mise en page change (taille du texte, polices, images, fenêtre)
  useEffect(() => {
    if (!lbOn) { if (lbOpenedR.current) { lbApply(false); requestAnimationFrame(() => { measure(); const g = geom(); if (flow.current) flow.current.scrollLeft = Math.round(Math.floor(pageR.current / g.p) * g.p * g.step); }); } return undefined; }
    const host = lbHost.current; const f = flow.current; if (!host || !f) return undefined;
    const back = lbOpenedR.current && tourneR.current; lbOpenedR.current = true; // tant qu'aucune page n'est tournée, un livre remonté refait son accueil (et propose « Reprendre »)
    // retour de « Corriger » : on rouvre à la même page, sans l'arrivée du livre
    f.querySelectorAll('img[loading="lazy"]').forEach((im) => { im.loading = "eager"; });
    const sv = read(LS.prog, {})[book.id] || {}; const saved = sv.page || 0; const toCh = !startedR.current;
    let fb = null;
    const build = (keep) => {
      // jamais pendant qu'une page tourne : on refait la mise en page juste après
      if (fb.busy()) { clearTimeout(lbT.current); lbT.current = setTimeout(() => build(keep), 250); return; }
      const r = host.getBoundingClientRect(); if (!r.width || !r.height || !flow.current) return;
      lbGeometry(r.width, r.height, r.width < 820); lbApply(true); const g = lbGeo.current; const fl = flow.current;
      fl.querySelectorAll("button").forEach((b, i) => { b.dataset.nxk = String(i); }); titreEntier(fl);
      const n0 = Math.max(1, Math.round(fl.scrollWidth / g.pw) + 1);
      const P = paginer(fl, { pw: g.pw, padX: g.px }); const starts = [];
      for (let k = 0; k < n0; k++) { const st = P.startOf(k); if (!st) break; const pr = starts[k - 1]; if (pr && pr.node === st.node && pr.offset === st.offset && pr.before === st.before) continue; /* une colonne vide au milieu du livre ne termine pas le livre */ starts.push(st); }
      if (!starts.length) starts.push({ node: fl, offset: 0 });
      lbPages.current = { starts, cache: new Map() }; fb.setCount(starts.length); fb.layout(keep);
      setPer(1); setPages(starts.length); if (tourneR.current) setPage((x) => Math.min(x, starts.length - 1));
    };
    fb = createFeuilleteur({ host, count: 1, single: () => onePageR.current, geometry: lbGeometry, page: lbPage, cover: lbCover, back: lbBack, sound: turnSoundR.current, material: cxT ? "glass" : "paper", forward: lbForward,
      onResize: () => build(),
      onChange: (info) => { setLbInfo(info); if (info.first > 0) tourneR.current = true; if (info.first != null && info.first !== pageR.current) { lbFromR.current = info.first; pageR.current = info.first; setPage(info.first); } } });
    lbR.current = fb; lbBuildR.current = () => build(); fb.setAmb(read("nx-alex-amb", "station"));
    if (back) build(pageR.current); else { build(toCh ? 0 : -1); const n = lbPages.current?.starts?.length || 0; if (!toCh) fb.arrive(sv.pages > 1 && n > 1 && sv.pages !== n ? Math.min(n - 1, Math.round(saved * n / sv.pages)) : saved); } // la mise en page a changé depuis : on rouvre au même endroit du texte
    document.fonts?.ready?.then(() => { if (lbR.current === fb) build(); }).catch(() => {});
    return () => { clearTimeout(lbT.current); fb.destroy(); if (lbR.current === fb) lbR.current = null; lbBuildR.current = null; lbApply(false); };
  }, [lbOn, book]); // eslint-disable-line react-hooks/exhaustive-deps
  // une page choisie ailleurs (sommaire, notes, recherche) : le livre s'ouvre à cette page
  // pendant la lecture, ce qui est sous le livre n'est plus peint (sinon chaque image du feuillet le recompose)
  const readerEl = useRef(null);
  useEffect(() => { const h = document.documentElement; h.classList.add("ax-reading");
    // ce qui était déjà ouvert sous le lecteur (l'Atelier, la page d'essai) n'est plus peint ; les fenêtres ouvertes ensuite restent visibles
    const me = readerEl.current; const under = me?.parentElement ? [...me.parentElement.children].filter((c) => c !== me && !c.hasAttribute("data-ax-under") && c.style.visibility !== "hidden" && !/^(SCRIPT|STYLE|LINK)$/.test(c.tagName)) : [];
    under.forEach((c) => { c.setAttribute("data-ax-under", ""); c.style.visibility = "hidden"; });
    return () => { h.classList.remove("ax-reading"); under.forEach((c) => { c.removeAttribute("data-ax-under"); c.style.visibility = ""; }); }; }, []);
  const pagePrevR = useRef(page);
  useEffect(() => { pageR.current = page; if (pagePrevR.current === page) return; pagePrevR.current = page; const fb = lbR.current; if (!fb) return; if (page === 0 && !tourneR.current && fb.current() == null) return; /* encore fermé : la mise en page se règle, le livre reste sur sa couverture et propose « Reprendre » */ if (lbFromR.current === page) { lbFromR.current = -1; return; } if (!fb.busy() && fb.current() !== page) fb.goTo(page); }, [page]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { turnSoundR.current = turnSound; lbR.current?.setSound(turnSound); }, [turnSound]);
  useEffect(() => { write("nx-alex-amb", amb); lbR.current?.setAmb(amb); }, [amb]);
  const onePageFirst = useRef(true);
  useEffect(() => { write("nx-alex-onepage", onePage); if (onePageFirst.current) { onePageFirst.current = false; return; } lbBuildR.current?.(); }, [onePage]);
  const fsFirst = useRef(true);
  useEffect(() => {
    if (fsFirst.current) { fsFirst.current = false; return; }
    write("nx-alex-fs", fs); relayout();
  }, [fs]); // eslint-disable-line react-hooks/exhaustive-deps
  const fullFirst = useRef(true);
  useEffect(() => {
    if (fullFirst.current) { fullFirst.current = false; return; }
    relayout(); if (full) wake(); else { clearTimeout(uiT.current); setUi(true); }
  }, [full]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const f = () => { if (!document.fullscreenElement) setFull(false); }; document.addEventListener("fullscreenchange", f); return () => { document.removeEventListener("fullscreenchange", f); clearTimeout(uiT.current); }; }, []);
  const toggleFull = () => {
    const el = document.querySelector(".ax-reader");
    if (full) { setFull(false); try { if (document.fullscreenElement) document.exitFullscreen(); } catch (_) {} return; }
    setFull(true); try { el?.requestFullscreen?.()?.catch?.(() => {}); } catch (_) {}
  };
  useLayoutEffect(() => { measure(); const t = setTimeout(measure, 350); document.fonts?.ready?.then(measure).catch(() => {}); window.addEventListener("resize", measure); return () => { clearTimeout(t); window.removeEventListener("resize", measure); }; }, [book]); // eslint-disable-line
  const spread = Math.floor(page / per) * per;
  spreadR.current = spread;
  useEffect(() => {
    if (!flow.current) return;
    const g = geom(); const left = Math.round(spread * g.step);
    if (anim.current && Math.abs(g.el.scrollLeft - left) < g.step * 2.2) {
      // la page finit sa course sous le doigt : glissement court et net (on ne laisse plus le navigateur décider de la durée)
      clearTimeout(anim.current); cancelAnimationFrame(glide.current);
      const el = g.el; const from = el.scrollLeft; const d = left - from; const T = Math.max(160, Math.min(300, Math.abs(d) * 0.55)); const t0 = performance.now();
      const ease = (x) => 1 - Math.pow(1 - x, 3);
      const step = (now) => { const k = Math.min(1, (now - t0) / T); el.scrollLeft = from + d * ease(k); if (k < 1) glide.current = requestAnimationFrame(step); else { el.scrollLeft = left; anim.current = 0; } };
      anim.current = setTimeout(() => { anim.current = 0; }, T + 120);
      glide.current = requestAnimationFrame(step);
    }
    else { clearTimeout(anim.current); anim.current = 0; g.el.scrollLeft = left; }
  }, [spread, per, pages, book]); // eslint-disable-line
  // rouvrir un livre le montre fermé : tant qu'aucune page n'a été tournée, l'endroit où l'on s'était arrêté reste gardé
  useEffect(() => { if (book.preview) return; const all = read(LS.prog, {}); if (all[book.id] && pages <= 1) return; if (page === 0 && !tourneR.current && all[book.id]?.page > 0) return; all[book.id] = { page, pages, mark, at: Date.now() }; write(LS.prog, all); }, [page, pages, mark, book.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // Ouvrir directement au chapitre demandé (sauf si on reprend une page déjà gardée)
  const startedR = useRef(startCh == null || (keepSaved && read(LS.prog, {})[book.id]?.page > 0));
  const [ready, setReady] = useState(startedR.current); // le livre reste caché le temps de se placer au bon chapitre (pas de saut visible)
  useEffect(() => {
    if (startedR.current || pages < 2) return; startedR.current = true;
    // le minuteur n'est pas annulé si la mise en page bouge encore (polices, images) : on saute quand même, puis on se recale
    setTimeout(() => { jump(startCh); setTimeout(() => { jump(startCh); setReady(true); }, 380); }, 60);
  }, [pages]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (ready) return; const t = setTimeout(() => setReady(true), 1200); return () => clearTimeout(t); }, [ready]);
  // Où en est le lecteur : le chapitre affiché et la part lue (pour « Reprendre » et la musique du chapitre)
  const progR = useRef(onProgress); progR.current = onProgress;
  // On donne : le chapitre affiché, la part lue du livre, la part lue du chapitre et la première phrase de la page.
  useEffect(() => {
    if (!progR.current || !flow.current) return;
    // calculé après l'animation de la page (lire la position des paragraphes force une mise en page : ça saccadait sur téléphone)
    const t = setTimeout(() => { if (!flow.current) return; try {
      const g = geom(); const pg = (el) => Math.max(0, Math.round((el.offsetLeft - g.pad) / g.step));
      const x = spread * g.step + g.pad + 2 + g.step * (g.p - 1);
      const chs = [...flow.current.querySelectorAll("[data-ch]")].filter((el) => !Number.isNaN(Number(el.dataset.ch)));
      let ci = 0; let k = 0; chs.forEach((el, j) => { if (el.offsetLeft <= x) { ci = Number(el.dataset.ch); k = j; } });
      const a = chs[k] ? pg(chs[k]) : 0; const b = chs[k + 1] ? pg(chs[k + 1]) : pages;
      const inCh = Math.max(0, Math.min(1, (spread + per - a) / Math.max(1, b - a)));
      const left = spread * g.step + g.pad - 4; const first = [...flow.current.querySelectorAll(".ax-ch p")].find((el) => el.offsetLeft >= left && el.textContent.trim());
      const excerpt = first ? first.textContent.trim().split(/(?<=[.!?…])\s/)[0].slice(0, 160) : "";
      progR.current(ci, Math.min(1, (spread + per) / Math.max(1, pages)), { inCh, excerpt, page: spread });
    } catch (_) {} }, 1400);
    return () => clearTimeout(t);
  }, [spread, pages, per]); // eslint-disable-line react-hooks/exhaustive-deps
  const cueR = useRef(onCue); cueR.current = onCue;
  // les pages du livre sont des copies du texte : on allume chaque repère qui joue, par son adresse (et on l'éteint en pause)
  useEffect(() => { document.querySelectorAll(".ax-cue[data-url]").forEach((el) => el.classList.toggle("on", !!cueOn?.(el.getAttribute("data-url")))); });

  useEffect(() => { const t = setTimeout(() => window.dispatchEvent(new Event("resize")), 30); return () => clearTimeout(t); }, [!!musicBar, !!musicMini]); // eslint-disable-line react-hooks/exhaustive-deps
  const doneR = useRef(false); // arrivé à la dernière page : le livre passe dans « Lus »
  useEffect(() => { if (!doneR.current && pages > 2 && page + (lbOnR.current ? (lbInfo?.pages?.length || 1) : per) >= pages && onDone) { doneR.current = true; onDone(); } }, [page, pages, per]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = (d) => {
    if (lbR.current) { if (d > 0) lbR.current.next(); else if (d < 0) lbR.current.prev(); return; }
    const n = Math.max(0, Math.min(pages - 1, spread + d * per));
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    // Téléphone : la page glisse sous le doigt, quel que soit le format. Pas d'effet par-dessus le texte
    // (les calques animés sur une colonne aussi large faisaient clignoter l'écran).
    const phone = per === 1;
    if (paper && !fixR.current) { // format livre : comme le Carnet, seul le feuillet bouge ; le texte ne défile jamais
      if (n === spread) return;
      if (leafR.current) { if (leafR.current.drag) return; const L0 = leafR.current; cancelAnimationFrame(flipAnim.current); L0.set(L0.dir > 0 ? 1 : 0); L0.end(); } // on tape vite : la page en cours se pose aussitôt, la suivante part
      clearTimeout(anim.current); anim.current = 0; cancelAnimationFrame(glide.current);
      const dir = n > spread ? 1 : -1; setPage(n); turnFx(dir); if (ghostOn && !reduce) runFlip(dir, spread, n);
      return;
    }
    if (!phone && n !== spread) { // ordinateur, cassette, disque : la page change d'un coup, une courte animation l'accompagne
      clearTimeout(anim.current); anim.current = 0; setPage(n); turnFx(n > spread ? 1 : -1);
      if (!reduce) {
        const dir = n > spread ? 1 : -1; clearTimeout(turnT.current); setTurn({ dir: dir > 0 ? "next" : "prev", k: Date.now() }); turnT.current = setTimeout(() => setTurn(null), fmt === "vinyle" ? 640 : 520);
        const fl = flow.current; try { fl.getAnimations?.().forEach((x) => x.cancel()); fl.animate?.(fmt === "vhs" ? VHS_KF : fmt === "vinyle" ? VINYL_KF : PAPER_KF(dir), fmt === "vhs" ? { duration: 380, easing: "linear" } : fmt === "vinyle" ? { duration: 620, easing: "cubic-bezier(.25,.7,.3,1)" } : { duration: 340, easing: "cubic-bezier(.2,.7,.3,1)" }); } catch (_) {}
      }
      return;
    }
    anim.current = anim.current || 1; if (n !== spread) { setPage(n); turnFx(n > spread ? 1 : -1);
      // téléphone : la même animation qu'à l'ordinateur accompagne la page (reflet du papier, bande VHS « ▶▶ FF », disque)
      if (!reduce) {
        const dir = n > spread ? 1 : -1; clearTimeout(turnT.current); setTurn({ dir: dir > 0 ? "next" : "prev", k: Date.now() }); turnT.current = setTimeout(() => setTurn(null), fmt === "vinyle" ? 640 : 520);
        if (fmt !== "livre") setTimeout(() => { const fl = flow.current; try { fl?.animate?.(fmt === "vhs" ? VHS_KF : VINYL_KF, fmt === "vhs" ? { duration: 340, easing: "linear" } : { duration: 520, easing: "cubic-bezier(.25,.7,.3,1)" }); } catch (_) {} }, 200);
      }
    } else if (flow.current) { const g = geom(); flow.current.scrollTo({ left: Math.round(spread * g.step), behavior: "smooth" }); anim.current = setTimeout(() => { anim.current = 0; }, 420); } };
  // Au doigt ou à la souris, en format livre : on attrape le feuillet et il suit, comme dans le Carnet
  const paperDrag = () => paper && ghostOn && !fixR.current && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const leafMove = (d, dx) => {
    if (!d.leaf) { const dir = dx < 0 ? 1 : -1; const n = Math.max(0, Math.min(pages - 1, spread + dir * per)); if (n === spread) return; clearTimeout(anim.current); anim.current = 0;
      const L = prepLeaf(dir, spread, n); if (!L) return; L.drag = true; d.leaf = L; setPage(n); }
    const L = d.leaf; const span = (flipR.current?.clientWidth || 600) * (L.single ? 0.75 : 0.5);
    const pr = Math.max(0, Math.min(1, (L.dir > 0 ? -dx : dx) / span)); const target = L.dir > 0 ? pr : 1 - pr; L.drag = true; L.set(L.p + (target - L.p) * 0.6);
  };
  const leafEnd = (d, dx, dt) => {
    const L = d.leaf; const v = dx / Math.max(1, dt); let done = L.dir > 0 ? L.p > 0.5 : L.p < 0.5;
    const f = (L.dir > 0 ? -dx : dx); if (f > (flipR.current?.clientWidth || 600) * 0.1) done = true; if (L.dir > 0 && v < -0.2) done = true; if (L.dir < 0 && v > 0.2) done = true; if (L.dir > 0 && v > 0.35) done = false; if (L.dir < 0 && v < -0.35) done = false;
    if (done) { turnFx(L.dir); animLeaf(L, L.dir > 0 ? 1 : 0); }
    else animLeaf(L, L.dir > 0 ? 0 : 1, () => setPage(L.from));
  };
  // À la souris : on attrape la page et on la fait glisser, comme au doigt. Au pavé tactile : un glissement horizontal à deux doigts.
  const onMouseDown = (e) => {
    if (fixR.current || lbR.current) return;
    if (e.button !== 0 || e.target.closest?.("a,button,iframe,input,textarea,figure,.ax-yt-ed")) return;
    drag.current = { x: e.clientX, y: e.clientY, t: Date.now(), base: flow.current?.scrollLeft || 0, on: false };
    const move = (ev) => { const d = drag.current; if (!d || !flow.current) return; const dx = ev.clientX - d.x, dy = ev.clientY - d.y;
      if (!d.on && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) { d.on = true; document.body.classList.add("ax-grabbing"); window.getSelection?.()?.removeAllRanges(); }
      if (d.on) { ev.preventDefault(); if (paperDrag()) leafMove(d, dx); } };
    const up = (ev) => { window.removeEventListener("mousemove", move); window.removeEventListener("mouseup", up); document.body.classList.remove("ax-grabbing");
      const d = drag.current; drag.current = null; if (!d?.on) return; const dx = ev.clientX - d.x, dt = Date.now() - d.t; const fast = Math.abs(dx) / Math.max(1, dt) > 0.35;
      if (d.leaf) { leafEnd(d, dx, dt); return; } if (paper) { if (!paperDrag() && Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); return; }
      if (Math.abs(dx) > 50 || (fast && Math.abs(dx) > 25)) go(dx < 0 ? 1 : -1); };
    window.addEventListener("mousemove", move); window.addEventListener("mouseup", up);
  };
  const onWheel = (e) => {
    if (lbR.current) return;
    if (paper) { const w = wheel.current; const now = Date.now(); if (now < w.lock || leafR.current) return; const v = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; w.x += v; if (Math.abs(w.x) > 60) { go(w.x > 0 ? 1 : -1); w.x = 0; w.lock = now + 700; } return; }
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; const w = wheel.current; const now = Date.now();
    if (now < w.lock) return; w.x += e.deltaX; if (Math.abs(w.x) > 70) { go(w.x > 0 ? 1 : -1); w.x = 0; w.lock = now + 550; }
  };
  const onTouchStart = (e) => { if (fixR.current || lbR.current) return; if (leafR.current) { if (leafR.current.drag && drag.current) return; const L0 = leafR.current; cancelAnimationFrame(flipAnim.current); L0.set(L0.p > 0.5 ? 1 : 0); L0.end(); } // une page finit de tourner : elle se pose, le nouveau geste compte
     cancelAnimationFrame(glide.current); if (anim.current) { clearTimeout(anim.current); anim.current = 0; } const t = e.touches[0]; drag.current = { x: t.clientX, y: t.clientY, t: Date.now(), base: flow.current?.scrollLeft || 0, on: false }; };
  const onTouchMove = (e) => {
    const d = drag.current; if (!d || !flow.current) return; const t = e.touches[0]; const dx = t.clientX - d.x, dy = t.clientY - d.y;
    if (!d.on && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 0.8) d.on = true;
    if (d.on && paperDrag()) { leafMove(d, dx); return; }
    if (d.on && !paper) { const atEdge = (dx > 0 && spread === 0) || (dx < 0 && spread + per >= pages); flow.current.scrollLeft = d.base - dx * (atEdge ? 0.25 : 1); }
  };
  const onTouchEnd = (e) => {
    if (fixR.current || lbR.current) return;
    const d = drag.current; drag.current = null; if (!d) return; const t = e.changedTouches[0]; const dx = t.clientX - d.x, dt = Date.now() - d.t;
    if (d.leaf) { leafEnd(d, dx, dt); return; }
    if (d.on && paper) { if (!paperDrag()) go(dx < 0 ? 1 : -1); return; }
    if (d.on) { const fast = Math.abs(dx) / Math.max(1, dt) > 0.2; go(Math.abs(dx) > (flow.current?.clientWidth || 300) * 0.12 || (fast && Math.abs(dx) > 30) ? (dx < 0 ? 1 : -1) : 0); return; }
    // toucher les bords de la page la tourne (sauf sur un lien, une vidéo, une image)
    if (Math.abs(dx) < 8 && dt < 400 && !e.target.closest?.("a,button,iframe,input,textarea,figure,.ax-yt-ed")) { const r = e.currentTarget.getBoundingClientRect(); const x = (t.clientX - r.left) / r.width; if (x > 0.66) go(1); else if (x < 0.34) go(-1); }
  };
  useEffect(() => {
    const k = (e) => { if (paused) return; if (e.key === "Escape") { e.stopPropagation(); if (linkAsk) { setLinkAsk(null); return; } fixR.current ? endFix() : vid ? setVid(false) : notes ? setNotes(false) : music ? setMusic(false) : toc ? setToc(false) : onClose(); return; } if (/^(INPUT|TEXTAREA)$/.test(e.target?.tagName) || e.target?.isContentEditable) return; if ((e.key === "n" || e.key === "N") && at && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); setNotes((x) => !x); setToc(false); setMusic(false); return; } if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") { e.preventDefault(); go(1); } if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go(-1); } };
    window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true);
  });
  // Modifier dans le livre : chaque chapitre devient UNE page continue (pas de cadres par paragraphe). On tape, on colle un long
  // texte : il coule sur les pages suivantes. Les images, vidéos et musiques restent des blocs fixes.
  const fixBlocks = useMemo(() => { const m = new Map(); book.chapters.forEach((c) => c.blocks.forEach((b) => { if (b.si != null && typeof b.x === "string" && /^(p|h|q|box)?$/.test(b.t || "")) m.set(String(b.si), b.x); })); return m; }, [book]);
  const fixSecs = () => [...(flow.current?.querySelectorAll("section.ax-ch[data-ch]") || [])].filter((s) => /^\d+$/.test(s.dataset.ch));
  const fixT = useRef(0);
  const fixFollow = () => { // la page suit le curseur : on écrit en bas d'une page, la suivante s'ouvre
    clearTimeout(fixT.current);
    fixT.current = setTimeout(() => { try {
      measure(); const sel = window.getSelection(); if (!sel?.rangeCount || !flow.current?.contains(sel.anchorNode)) return;
      const r0 = sel.getRangeAt(0); let rc = r0.getClientRects()[0] || r0.getBoundingClientRect();
      if (!rc || (!rc.width && !rc.height && !rc.left)) { const n = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement; rc = n?.getBoundingClientRect(); }
      if (!rc) return; const g = geom(); const fr = g.el.getBoundingClientRect();
      const x = rc.left - fr.left + g.el.scrollLeft - g.pad; const pg = Math.max(0, Math.floor((x + 2) / g.step));
      setPage((cur) => (Math.floor(cur / g.p) === Math.floor(pg / g.p) ? cur : pg));
    } catch (_) {} }, 60);
  };
  useEffect(() => {
    if (!fix) return undefined;
    try { document.execCommand("styleWithCSS", false, false); document.execCommand("defaultParagraphSeparator", false, "p"); } catch (_) {}
    const secs = fixSecs();
    secs.forEach((sec) => { sec.contentEditable = "true"; sec.spellcheck = true;
      sec.querySelectorAll(":scope > header, :scope > figure, :scope > .ax-cue-p, :scope > .ax-sp, :scope > aside > b, :scope > blockquote > cite").forEach((n) => { n.contentEditable = "false"; }); });
    // coller : du texte propre, un paragraphe par ligne, jamais la mise en forme d'ailleurs
    const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const onPaste = (e) => { const t = e.clipboardData?.getData("text/plain"); if (t == null) return; e.preventDefault();
      const ps = t.replace(/\r/g, "").split(/\n\s*\n|\n/).map((x) => x.trim()).filter(Boolean);
      if (ps.length <= 1) document.execCommand("insertText", false, ps[0] || "");
      else { // au bout d'un paragraphe déjà écrit : le texte collé commence sur une nouvelle ligne
        try { const sel = window.getSelection(); const r = sel.getRangeAt(0); const blk = (r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement)?.closest("p,h3,blockquote,div"); if (blk && blk.textContent.trim()) { const t = document.createRange(); t.selectNodeContents(blk); t.setStart(r.endContainer, r.endOffset); if (!t.toString().trim()) document.execCommand("insertParagraph"); } } catch (_) { /* rien */ }
        document.execCommand("insertHTML", false, ps.map((x) => `<p>${esc(x)}</p>`).join("")); }
      fixFollow(); };
    const onInput = () => fixFollow();
    const onSel = () => { if (flow.current?.contains(window.getSelection()?.anchorNode)) fixFollow(); };
    secs.forEach((sec) => { sec.addEventListener("paste", onPaste); sec.addEventListener("input", onInput); });
    document.addEventListener("selectionchange", onSel);
    // on pose le curseur au début de la page affichée, pour écrire tout de suite
    requestAnimationFrame(() => { try { const g = geom(); const x0 = spread * g.step + g.pad; const el = [...flow.current.querySelectorAll("section.ax-ch p[data-si]:not(.ax-cue-p)")].find((n) => n.offsetLeft + n.offsetWidth > x0); if (el) { const r = document.createRange(); r.setStart(el, 0); r.collapse(true); const s2 = window.getSelection(); s2.removeAllRanges(); s2.addRange(r); el.closest("section")?.focus({ preventScroll: true }); } } catch (_) {} });
    return () => { clearTimeout(fixT.current); secs.forEach((sec) => { sec.removeEventListener("paste", onPaste); sec.removeEventListener("input", onInput); }); document.removeEventListener("selectionchange", onSel); };
  }, [fix]); // eslint-disable-line react-hooks/exhaustive-deps
  const endFix = () => { setFix(false); setFixGen((g) => g + 1); relayoutRef.current?.(); };
  // Ce qui a changé, paragraphe par paragraphe : un passage modifié, des paragraphes ajoutés après lui (x contient alors
  // plusieurs paragraphes séparés par une ligne vide), un passage effacé (x vide).
  const fixDiff = () => {
    const edits = [];
    fixSecs().forEach((sec) => {
      const ch = Number(sec.dataset.ch); const orig = (book.chapters[ch]?.blocks || []).filter((b) => fixBlocks.has(String(b.si))).map((b) => String(b.si));
      const anchors = []; const seen = new Set(); let cur = null; const avant = [];
      const txt = (n) => (n.nodeType === 3 ? n.nodeValue.replace(/\u00a0/g, " ").trim() : mdOf(n));
      [...sec.childNodes].forEach((n) => {
        if (n.nodeType === 1 && (n.contentEditable === "false" || n.matches("header, figure, .ax-cue-p, .ax-sp"))) return;
        if (n.nodeType !== 1 && n.nodeType !== 3) return;
        const si = n.nodeType === 1 ? n.dataset?.si : null;
        if (si != null && fixBlocks.has(si) && !seen.has(si)) { seen.add(si);
          const t = n.matches("blockquote, aside") ? [...n.querySelectorAll(":scope > p")].map(mdOf).filter(Boolean).join(" ") : mdOf(n);
          cur = { si, parts: [...(cur ? [] : avant.splice(0)), t] }; anchors.push(cur); return; }
        const t = txt(n); if (!t) return;
        if (cur) cur.parts.push(t); else avant.push(t);
      });
      if (avant.length && orig.length) anchors.push({ si: orig[0], parts: avant });
      anchors.forEach((a) => { const old = fixBlocks.get(a.si); const x = a.parts.filter(Boolean).join("\n\n");
        if (x.trim() !== String(old).trim()) edits.push({ si: Number(a.si), old, x, ch }); });
      orig.filter((si) => !seen.has(si) && !anchors.some((a) => a.si === si)).forEach((si) => edits.push({ si: Number(si), old: fixBlocks.get(si), x: "", ch }));
    });
    return edits;
  };
  const saveFix = async () => {
    const edits = fixDiff();
    if (!edits.length) { endFix(); toast.info("Rien n'a changé"); return; }
    setFixBusy(true);
    try { if (await onFix(edits)) endFix(); } finally { setFixBusy(false); }
  };
  const fmtCmd = (c, v) => { try { document.execCommand(c, false, v); } catch (_) {} };
  const [linkAsk, setLinkAsk] = useState(null); // la sélection gardée pendant qu'on tape l'adresse du lien
  const askLink = () => { const sel = window.getSelection(); if (!sel || sel.isCollapsed || !flow.current?.contains(sel.anchorNode)) { toast.info("Sélectionne d'abord les mots à transformer en lien"); return; } setLinkAsk({ r: sel.getRangeAt(0).cloneRange(), v: "https://" }); };
  const putLink = (e) => { e.preventDefault(); const u = linkAsk.v.trim(); const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(linkAsk.r); if (/^https?:\/\/\S+\.\S+/.test(u)) fmtCmd("createLink", u); else if (!u || u === "https://") fmtCmd("unlink"); setLinkAsk(null); };
  const chIdxAt = () => { try { const g = geom(); const x = spread * g.step + g.pad + 2; let n = 0; flow.current.querySelectorAll("[data-ch]").forEach((el) => { if (/^\d+$/.test(el.dataset.ch) && el.offsetLeft <= x + g.step * (g.p - 1)) n = Number(el.dataset.ch); }); return n; } catch (_) { return 0; } };
  const chapterAt = () => { try { const g = geom(); const x = spread * g.step + g.pad + 2; let t = ""; flow.current.querySelectorAll("[data-ch]").forEach((el) => { if (el.offsetLeft <= x + g.step * (g.p - 1)) t = el.querySelector("h2")?.textContent || t; }); return t; } catch (_) { return ""; } };
  const jump = (i) => { const el = flow.current?.querySelector(`[data-ch="${i}"]`); if (!el) return; const g = geom(); setPage(Math.max(0, Math.round((el.offsetLeft - g.pad) / g.step))); setToc(false); };
  const T = TYPES[book.type] || TYPES.recit; const R = ROOMS.find((r) => r.key === book.room);
  const half = Math.ceil(book.chapters.length / 2); const track = (i) => (i < half ? "A" : "B") + (i < half ? i + 1 : i - half + 1);
  // Le corps du livre ne dépend que du livre : tourner une page ne le redessine pas.
  const swapR = useRef(onSwap); swapR.current = onSwap;
  const swapS = useMemo(() => (onSwap ? (a, b) => swapR.current?.(a, b) : null), [!!onSwap]); // eslint-disable-line react-hooks/exhaustive-deps
  const imgR = useRef(onImage); imgR.current = onImage;
  const imgS = useMemo(() => (onImage ? (a, si, u) => imgR.current?.(a, si, u) : null), [!!onImage]); // eslint-disable-line react-hooks/exhaustive-deps
  const remR = useRef(onRemoveVideo); remR.current = onRemoveVideo;
  const removeS = useMemo(() => (onRemoveVideo ? (id) => remR.current?.(id) : null), [!!onRemoveVideo]); // eslint-disable-line react-hooks/exhaustive-deps
  // Où l'on est : le dernier paragraphe qui commence sur la page (ou la double page) affichée
  const hereSi = () => { try { const g = geom(); const end = (spread + per) * g.step + g.pad - 4; let si = null;
    flow.current.querySelectorAll("[data-si]").forEach((el) => { if (el.offsetLeft < end && el.dataset.si !== "") si = Number(el.dataset.si); });
    return si ?? (book.chapters[0]?.si ?? -1); } catch (_) { return -1; } };
  const artTerm = book.art || sgdbTerm(book);
  const [plan, setPlan] = useState(null);
  useEffect(() => { let on = true; setPlan(null); planArt(book, artTerm, cover).then((p) => { if (!on) return; setPlan(p); relayoutRef.current?.(); }, () => on && setPlan(new Map())); return () => { on = false; }; }, [book, cover]); // eslint-disable-line react-hooks/exhaustive-deps
  const body = useMemo(() => (<>
            <section className="ax-titlepage">
              {fmt === "vinyle" ? <span className="ax-tp-sleeve"><span className="ax-tp-disc" />{cover ? <span className="ax-tp-art" style={{ backgroundImage: `url(${cover})` }} /> : <span className="ax-tp-art blank" />}</span> : cover && <span className="ax-tp-art" style={{ backgroundImage: `url(${cover})` }} />}
              <p className="mono ax-tp-room">{book.roomLabel ? book.roomLabel.toUpperCase() : R ? `${R.kanji} ${R.label.toUpperCase()}` : "MES LIVRES"}</p>
              <h1>{book.title}</h1>
              {book.sub && <p className="ax-tp-sub">{book.sub}</p>}
              <span className="ax-rule" />
              <p className="mono ax-tp-type">{T.label.toUpperCase()} · {readingTime(book.words)}{isShort(book) && <span className="ax-todo-in"> · À COMPLÉTER</span>}</p>
              {book.about && <p className="ax-tp-about" key={book.about}>{book.about}</p>}
              <p className="mono ax-tp-foot">{book.house || "BIBLIOTHÈQUE D'ALEXANDRIE"} · COTE {book.cote}</p>
            </section>
            {book.chapters.map((c, i) => (
              <section className="ax-ch" key={i} data-ch={i}>
                {c.title && <header><span className="mono">{fmt === "vinyle" ? track(i) : String(i + 1).padStart(2, "0")}</span><h2>{c.title}</h2></header>}
                {c.blocks.map((b, j) => b.t === "q" ? <blockquote key={j} data-si={b.si} className={b.old || ed ? "ax-q-old" : undefined}><p>{inline(b.x)}</p>{b.by && <cite>{b.by}</cite>}</blockquote>
                  : b.t === "h" ? <h3 key={j} data-si={b.si} style={b.al ? { textAlign: b.al } : undefined}>{inline(b.x)}</h3>
                  : b.t === "sp" ? <p key={j} className="ax-sp" aria-hidden="true">{"\u00a0"}</p>
                  : b.t === "img" ? (plan?.get(b.si)?.hide ? null : <Fig key={j} b={b} si={b.si} onImage={imgS} />)
                  : b.t === "yt" ? <YtFig key={j} b={b} si={b.si} onSwap={swapS} onRemove={removeS} />
                  : b.t === "art" ? <ArtFig key={j} b={b} si={b.si} term={artTerm} pick={plan ? plan.get(b.si) || null : undefined} onImage={imgS} />
                  : b.t === "box" ? <aside className="ax-box" key={j} data-si={b.si}><b className="mono">{b.label || "À RETENIR"}</b><p>{inline(b.x)}</p></aside>
                  : b.t === "mus" ? <p key={j} data-si={b.si} className="ax-cue-p"><button type="button" className="ax-cue" data-url={b.url} onClick={() => cueR.current?.(b.url, b.x)} data-testid="alex-cue"><i className="ax-cue-d" aria-hidden="true"><span className="sx-eq"><i /><i /><i /><i /></span><IoMusicalNotes size={14} /></i><span className="ax-cue-t"><small><em className="a">À ÉCOUTER EN LISANT</em><em className="b">EN COURS · TOUCHE POUR LA PAUSE</em></small><b>{b.x}</b></span></button></p>
                  : <p key={j} data-si={b.si} className={[j === 0 && c.title ? "first" : "", b.al || b.x.includes("\n") ? "ax-al" : "", b.k ? "ax-kp" : ""].join(" ").trim() || undefined}
                      style={b.al || b.w || b.it ? { textAlign: b.al || undefined, fontWeight: b.w ? 700 : undefined, fontStyle: b.it ? "italic" : undefined } : undefined}>{inline(b.x)}</p>)}
              </section>
            ))}
            {(book.links || []).length > 0 && (
              <section className="ax-ch ax-more" data-ch="more">
                <header><span className="mono">→</span><h2>Pour aller plus loin</h2></header>
                <ul>{book.links.map((l, i) => <li key={i}><a href={linkUrl(l, book.title)} target="_blank" rel="noopener noreferrer" title={l.url ? "Ouvrir" : "Rechercher"}>{l.label} <IoOpenOutline size={12} /></a>{l.note && <small>{l.note}</small>}</li>)}</ul>
              </section>
            )}
  </>), [book, fmt, cover, swapS, imgS, plan, ed]); // eslint-disable-line react-hooks/exhaustive-deps
  const noteMarks = notesOf(notesItemOf(at, book.id)).map((n) => ({ id: n.id, t: n.t, at: Math.max(0, Math.min(pages - 1, n.n ? Math.round((n.p / n.n) * pages) : n.p)) }));
  const lbVis = lbInfo?.pages || [];
  const lbLabel = !lbInfo ? "" : lbInfo.cover ? "COUVERTURE" : lbInfo.back ? "DOS" : lbVis.length ? `${lbVis.length > 1 ? `PAGES ${lbVis[0] + 1}–${lbVis[1] + 1}` : `PAGE ${lbVis[0] + 1}`} / ${pages}` : "INTÉRIEUR";
  const AMBS = [["station", "Station"], ["nuit", "Fond éteint"], ["lampe", "Petite lampe"]];
  return createPortal(
    <div ref={readerEl} onMouseMove={full ? wake : undefined} onTouchStart={full ? wake : undefined} className={"ax-lu " + (cf.bg ? "ax-lu2 " : "") + (full ? "ax-full" + (ui ? " ui" : "") + " " : "") + (ed ? "ed-relie ed-" + ed + " " : "") + "ax-reader ax-view fmt-" + fmt + (lbOn ? " lb amb-" + amb : "") + ` cf-lh-${cf.lh || "m"} cf-mg-${cf.mg || "m"}` + (cf.ff ? " cf-ff-" + cf.ff : "") + (cf.bg ? " cf-bg-" + (cf.bg === "heure" ? bgHeure() : cf.bg) : " cf-sans-fond") + (fmt === "vhs" ? " skin-vhs" : "") + (fmt === "vinyle" ? " skin-vinyle" : "") + (cxT ? ` cx-r cxt-${cxT} cxf-${cxF}` + (cxU.core ? " cxu-core" + (cxU.sombre ? " cxu-sombre" : " cxu-clair") : "") + (cxU.lis ? " cxu-lis" : "") : "") + (look ? ` has-look look-${look.key} tex-${look.tex}` + (look.dark ? " look-dark" : " look-light") : "")} style={{ "--h": book.color ?? hue(book.title), "--ax-fs": fs, ...(look ? { "--bk-d": `"${look.d}"`, "--bk-r": `"${look.r}"`, "--paper": look.p, "--paper-2": look.p2, "--paper-3": look.p3, "--ink": look.ink, "--ink-2": look.ink2, "--acc": look.acc, "--orn": `"${look.orn}"` } : {}), ...(cxU.core ? { "--cxu-core": cxU.core } : {}), ...(cxU.lis ? { "--cxu-lis": cxU.lis } : {}), ...lues }} data-testid="alex-reader" role="dialog" aria-modal="true" aria-label={book.title}>
      <header className="ax-rbar">
        <button className="ax-rb" onClick={onClose} title={backLabel} aria-label={backLabel} data-testid="alex-close"><IoArrowBack size={15} /> <span>{backLabel}</span></button>
        {musicMini}
        {lbOn ? <div className="lb-tt"><span className="mono">LIRE · {(R?.label || "ALEXANDRIE").toUpperCase()}</span><b>{book.title}</b></div>
          : <p className="mono ax-rpath">{path || <>ALEXANDRIE / {(R?.label || "MES LIVRES").toUpperCase()} / <b>{book.cote}</b></>}</p>}
        <span className="grow" />
        {!onModify && book.mine && !book.src ? onEdit && <button className="ax-rb" onClick={() => onEdit(book.itemId)}><IoCreateOutline size={15} /> <span>Écrire</span></button>
          : onModify && !(onFix && onPages) && <button className="ax-rb" onClick={onModify} title="Modifier le texte, les images, les vidéos" data-testid="alex-modify"><IoCreateOutline size={15} /> <span>Modifier</span></button>}
        {radio && <button className={"ax-rb" + (workMusic ? " ax-pc" : "") + (radio.playing ? " on" : "")} onClick={() => { setMusic((m) => !m); setToc(false); setNotes(false); }} aria-expanded={music} data-testid="alex-music" title={radio.pl ? radio.info?.title || radio.pl.title : "Musique"}><IoMusicalNotes size={15} /> <span>{radio.pl ? <span className="ax-rb-now">{radio.info?.title || radio.pl.title}</span> : "Musique"}</span></button>}
        {workMusic && <button className={"ax-rb" + (workMusic.playing ? " on" : "")} onClick={workMusic.toggle} title={workMusic.playing ? "Mettre la musique en pause" : "Lancer la musique de lecture"} data-testid="alex-work-music">{workMusic.playing ? <IoPause size={15} /> : <IoMusicalNotes size={15} />} <span>{workMusic.playing ? <span className="ax-rb-now">{workMusic.title || "Musique"}</span> : "Musique"}</span></button>}
        {radio?.pl && !radio.pub && <button className="ax-rb ax-rb-sq" onClick={radio.toggle} title={radio.playing ? "Pause" : "Lecture"} data-testid="alex-music-toggle">{radio.playing ? <IoPause size={15} /> : <IoPlay size={15} />}</button>}
        {radio?.pl && !radio.pub && <button className="ax-rb ax-rb-sq" onClick={radio.next} title="Morceau suivant" data-testid="alex-music-next"><IoPlaySkipForward size={15} /></button>}
        {/* le reste, rangé : sur téléphone dans « … », sur grand écran dans la barre */}
        {onFix && !fix && <button className="ax-rb ax-rb-fix" onClick={() => { sfx?.("select"); setToc(false); setNotes(false); setMusic(false); setVid(false); setPlus(false); if (onPages) setCrayon((v) => !v); else setFix(true); }} aria-expanded={onPages ? crayon : undefined} title="Modifier : le texte, ou les pages" data-testid="alex-fix"><IoCreateOutline size={15} /> <span>Modifier</span></button>}
        <button className={"ax-rb ax-rb-sq ax-plus-b" + (plus ? " on" : "")} onClick={() => setPlus((v) => !v)} aria-expanded={plus} aria-label="Plus d'options" title="Plus d'options" data-testid="alex-plus">⋯</button>
        <span className={"ax-plus" + (plus ? " open" : "")} onClick={() => setPlus(false)}>
        {onIllustrate && <button className="ax-rb" onClick={onIllustrate} title="Ajouter une image à chaque chapitre qui n'en a pas (SteamGridDB, MyAnimeList, Open Library, Wikimedia Commons), jamais deux fois la même" data-testid="alex-illustrate"><IoColorWandOutline size={15} /> <span>Illustrer</span></button>}
        {at && <button className={"ax-rb" + (notes ? " on" : "")} onClick={() => { setNotes((n) => !n); setToc(false); setMusic(false); }} aria-expanded={notes} title="Notes (touche N)" data-testid="alex-notes"><IoChatboxEllipsesOutline size={15} /> <span>Notes{noteMarks.length ? ` · ${noteMarks.length}` : ""}</span></button>}
        {onAddVideo && <button className={"ax-rb" + (vid ? " on" : "")} onClick={() => { setVid((v) => !v); setToc(false); setMusic(false); setNotes(false); }} aria-expanded={vid} title="Ajouter une vidéo YouTube à cette page" data-testid="alex-addvid"><IoLogoYoutube size={15} /> <span>Vidéo</span></button>}
        {!noPdf && <button className="ax-rb" onClick={() => exportBook(book, cover, bookNotes(at, book.id, pages))} title="Exporter le livre en PDF, avec tes notes" data-testid="alex-pdf"><IoPrintOutline size={15} /> <span>PDF</span></button>}
        {onEditChapter && <button className="ax-rb" onClick={() => onEditChapter(chIdxAt())} title="Réécrire le chapitre (modifications plus profondes)" data-testid="alex-edit-chapter"><IoDocumentTextOutline size={15} /> <span>Réécrire le chapitre</span></button>}
        <button className="ax-rb ax-rb-sq" onClick={() => { sfx?.("select"); if (lbR.current) lbR.current.goTo(0); else setPage(0); }} disabled={lbOn ? !!lbInfo?.atStart || lbInfo?.first === 0 : page === 0} title="Revenir au début du livre" aria-label="Revenir au début du livre" data-testid="alex-start"><ToStart /></button>
        {lbOn && window.innerWidth >= 820 && <button className={"ax-rb ax-rb-sq" + (onePage ? " on" : "")} onClick={() => setOnePage((v) => !v)} title={onePage ? "Voir le livre ouvert sur deux pages" : "Une page à la fois"} aria-pressed={onePage} data-testid="alex-onepage">{onePage ? <IoTabletPortraitOutline size={15} /> : <IoBookOutline size={15} />}</button>}
        {lbOn && <button className={"ax-rb ax-rb-sq" + (amb !== "station" ? " on" : "")} onClick={() => setAmb((a) => AMBS[(AMBS.findIndex((x) => x[0] === a) + 1) % AMBS.length][0])} title={`Ambiance de lecture : ${AMBS.find((x) => x[0] === amb)?.[1]}`} data-testid="alex-amb"><IoBulbOutline size={15} /></button>}
        {onCover && <button className="ax-rb" onClick={onCover} title="Changer l'artwork du livre" data-testid="alex-reader-cover"><IoImageOutline size={15} /> <span>Artwork</span></button>}
        <button className={"ax-rb ax-rb-sq" + (full ? " on" : "")} onClick={toggleFull} title={full ? "Quitter le plein écran" : "Plein écran : le livre prend tout l'écran"} aria-pressed={full} data-testid="alex-fullscreen">{full ? <IoContractOutline size={15} /> : <IoExpandOutline size={15} />}</button>
        <button className="ax-rb" onClick={() => { const v = !turnSound; setTurnSound(v); write("nx-alex-turn-sound", v); if (v) playPageTurn(fmt, 1); }} aria-pressed={!turnSound} title={turnSound ? "Couper le bruit des pages" : "Remettre le bruit des pages"} data-testid="alex-turn-sound">{turnSound ? <IoVolumeHighOutline size={16} /> : <IoVolumeMuteOutline size={16} />}</button>
          {radio && workMusic && <button className="ax-rb ax-tel" onClick={() => { setMusic((m) => !m); setToc(false); setNotes(false); }}><IoMusicalNotes size={15} /> <span>Une autre musique</span></button>}
        <button className="ax-rb ax-tel" onClick={() => { setMark((m) => !m); sfx?.("select"); }} aria-pressed={mark}>{mark ? <IoBookmark size={15} /> : <IoBookmarkOutline size={15} />} <span>{mark ? "Enlever le marque-page" : "Marquer cette page"}</span></button>
        </span>
        <span className="ax-aa-wrap">
          <button className={"ax-rb ax-rb-sq ax-aa-b" + (aa ? " on" : "")} onClick={() => setAa((v) => !v)} aria-expanded={aa} title="Confort de lecture : taille, interligne, police, page" data-testid="alex-aa">Aa</button>
          {aa && createPortal(<>
            <span className="ax-aa-scrim" onClick={() => setAa(false)} />
            <span className="ax-aa ax-comfort" role="group" aria-label="Confort de lecture" data-testid="alex-aa-panel">
              <span className="ax-cf-h mono">CONFORT DE LECTURE<button onClick={() => setAa(false)} aria-label="Fermer"><IoClose size={15} /></button></span>
              <span className="ax-cf-row"><small className="mono">TAILLE</small>
                <button onClick={() => setFs((v) => Math.max(0.8, Math.round((v - 0.1) * 10) / 10))} disabled={fs <= 0.8} aria-label="Texte plus petit" data-testid="alex-aa-minus">A−</button>
                <b className="mono">{Math.round(fs * 100)}%</b>
                <button onClick={() => setFs((v) => Math.min(FSMAX(), Math.round((v + (v >= 1.4 ? 0.2 : 0.1)) * 10) / 10))} disabled={fs >= FSMAX()} aria-label="Texte plus grand" data-testid="alex-aa-plus">A+</button></span>
              <span className="ax-cf-row"><small className="mono">INTERLIGNE</small>{[["s", "Serré"], ["m", "Normal"], ["l", "Aéré"]].map(([k, t]) => <button key={k} className={cf.lh === k ? "on" : ""} onClick={() => setCfK("lh", k)}>{t}</button>)}</span>
              <span className="ax-cf-row"><small className="mono">POLICE</small>{[["", "Livre"], ["sans", "Moderne"], ["lisible", "Très lisible"]].map(([k, t]) => <button key={k} className={(cf.ff || "") === k ? "on" : ""} onClick={() => setCfK("ff", k)} data-testid={`alex-ff-${k || "book"}`}>{t}</button>)}</span>
              <span className="ax-cf-row"><small className="mono">PAGE</small>{[["", "Du livre"], ["clair", "Claire"], ["sepia", "Sépia"], ["nuit", "Nuit"], ["heure", "Selon l'heure"]].map(([k, t]) => <button key={k} className={"sw-" + (k || "book") + ((cf.bg || "") === k ? " on" : "")} onClick={() => setCfK("bg", k)} data-testid={`alex-bg-${k || "book"}`}><i />{t}</button>)}</span>
              <span className="ax-cf-row"><small className="mono">MARGES</small>{[["s", "Étroites"], ["m", "Normales"], ["l", "Larges"]].map(([k, t]) => <button key={k} className={(cf.mg || "m") === k ? "on" : ""} onClick={() => setCfK("mg", k)}>{t}</button>)}</span>
              <span className="ax-cf-row"><small className="mono">AMBIANCE</small>{[["", "Aucune"], ["auto", "Celle de la salle"], ["lettres", "Feu"], ["japon", "Eau"], ["lore", "Vent"], ["musique", "Vinyle"]].map(([k, t]) => <button key={k} className={ambL === k ? "on" : ""} onClick={() => choisirAmb(k)} data-testid={`alex-amb-${k || "non"}`}>{t}</button>)}</span>
              {(fs !== 1 || cf.lh !== "m" || cf.ff || cf.bg || (cf.mg && cf.mg !== "m")) && <button className="rst" onClick={() => { setFs(1); setCf({ lh: "m" }); }}>Tout remettre comme le livre</button>}
            </span>
          </>, document.body)}
        </span>
        <button className="ax-rb" onClick={() => { setToc((t) => !t); setMusic(false); setVid(false); }} aria-expanded={toc} title="Sommaire" data-testid="alex-toc"><IoList size={16} /> <span>Sommaire</span></button>
        <button className={"ax-rb ax-pc" + (mark ? " on" : "")} onClick={() => { setMark((m) => !m); sfx?.("select"); }} aria-pressed={mark} title="Marque-page">{mark ? <IoBookmark size={16} /> : <IoBookmarkOutline size={16} />}</button>
      </header>
      {crayon && onFix && !fix && <><i className="ax-crayon-f" onClick={() => setCrayon(false)} aria-hidden="true" /><div className="ax-crayon" role="menu" data-testid="alex-crayon">
        <button role="menuitem" onClick={() => { setCrayon(false); if (cf.bg) { setCfK("bg", ""); toast("Ta page de lecture est revenue à celle du livre, pour voir ce que tu changes."); } onPages(); }} data-testid="alex-pages"><IoColorPaletteOutline size={24} aria-hidden="true" /><span><b>Les pages</b><small>{fmt === "codex" ? "Couleur et liseré" : "Couleur, texture, style"}</small></span></button>
        <button role="menuitem" onClick={() => { setCrayon(false); setFix(true); }} data-testid="alex-texte"><IoCreateOutline size={24} aria-hidden="true" /><span><b>Le texte</b><small>Écris directement sur la page</small></span></button>
        {onModify && <button role="menuitem" onClick={() => { setCrayon(false); onModify(); }} data-testid="alex-modify"><IoDocumentTextOutline size={24} aria-hidden="true" /><span><b>Tout le livre</b><small>Texte complet, images, vidéos</small></span></button>}
      </div></>}
      <div className="ax-stage">
        <button className="ax-turn l" onClick={() => go(-1)} disabled={spread === 0} aria-label="Page précédente"><IoArrowBack size={20} /></button>
        <div ref={bookEl} className={"ax-book" + (per === 1 ? " single" : "") + (ready ? "" : " ax-pending") + (lbOn ? " lb-on" : "")} onMouseDown={onMouseDown} onWheel={onWheel} onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} onTouchCancel={() => { drag.current = null; go(0); }}>
          {turn && !paper && <i key={turn.k} className={"ax-turnfx " + turn.dir} aria-hidden="true"><b /><em>{turn.dir === "next" ? "▶▶ FF" : "◀◀ REW"}</em></i>}
          {paper && <div className="lb-host" ref={lbHost} data-testid="alex-book" />}
          {paper && !lbOn && <><i className="ax-stk l" aria-hidden="true" style={{ "--n": Math.min(1, spread / Math.max(1, pages - per)) }} /><i className="ax-stk r" aria-hidden="true" style={{ "--n": 1 - Math.min(1, spread / Math.max(1, pages - per)) }} />
            <i className={"ax-ribbon" + (mark ? " on" : "")} aria-hidden="true" /></>}
          
          <div className={"ax-flow" + (fix ? " ax-fixing" : "")} ref={flow} onScroll={() => { try { if (drag.current?.on || anim.current) return; const g = geom(); const want = Math.round(spread * g.step); if (Math.abs(g.el.scrollLeft - want) > 2) g.el.scrollLeft = want; } catch (_) {} }}>
            <Fragment key={fixGen}>{body}</Fragment>
          </div>
        </div>
        <button className="ax-turn r" onClick={() => go(1)} disabled={spread + per >= pages} aria-label="Page suivante"><IoArrowForward size={20} /></button>
      </div>
      {fix && <div className="ax-fixbar" role="toolbar" aria-label="Corriger le texte" data-testid="alex-fixbar" onMouseDown={(e) => { if (!e.target.closest("input")) e.preventDefault(); }}>
        <span className="mono ax-fix-h">// ÉCRIS SUR LA PAGE</span>
        <button onClick={() => fmtCmd("bold")} title="Gras (Ctrl+B)" aria-label="Gras"><b>G</b></button>
        <button onClick={() => fmtCmd("italic")} title="Italique (Ctrl+I)" aria-label="Italique"><i>I</i></button>
        <button onClick={() => fmtCmd("underline")} title="Souligné (Ctrl+U)" aria-label="Souligné"><u>S</u></button>
        <button onClick={askLink} title="Lien : sélectionne des mots, puis colle l'adresse" aria-label="Lien" data-testid="alex-fix-link"><IoLinkOutline size={16} /></button>
        {linkAsk && <form className="ax-fix-link" onSubmit={putLink}><input autoFocus value={linkAsk.v} onChange={(e) => setLinkAsk((o) => ({ ...o, v: e.target.value }))} onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); setLinkAsk(null); } }} aria-label="Adresse du lien" /><button type="submit">OK</button></form>}
        <span className="grow" />
        <button className="ax-fix-no" onClick={() => { endFix(); sfx?.("close"); }} disabled={fixBusy}>Annuler</button>
        <button className="ax-fix-ok" onClick={saveFix} disabled={fixBusy} data-testid="alex-fix-save">{fixBusy ? "…" : "Enregistrer"}</button>
      </div>}
      {paper && <div className="lb-cover-src" ref={coverSrc} aria-hidden="true"><Face b={book} cover={cover} /></div>}
      {ytOpen && <div className="lb-video" onClick={() => setYtOpen(null)} role="dialog" aria-label="Vidéo"><iframe src={`https://www.youtube-nocookie.com/embed/${ytOpen}?autoplay=1&rel=0`} title="Vidéo" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /><button type="button" aria-label="Fermer" onClick={() => setYtOpen(null)}><IoClose size={20} /></button></div>}
      {musicBar}
      {cxF === "strates" && lbOn && book.chapters.length > 1 && (() => { const cur = chIdxAt(); return (
        <nav className="cx-tabs mono" aria-label="Chapitres" data-testid="cx-tabs">{book.chapters.map((c, i) => <button key={i} type="button" className={i === cur ? "on" : ""} onClick={() => jump(i)} title={c.title || `Chapitre ${i + 1}`} aria-current={i === cur ? "true" : undefined}>{String(i + 1).padStart(2, "0")}<span>{c.title}</span></button>)}</nav>); })()}
      <footer className="ax-rfoot mono"><button className="ax-fturn" onClick={() => go(-1)} disabled={lbOn ? !!lbInfo?.atStart : spread === 0} aria-label="Page précédente" data-testid="alex-prev"><IoArrowBack size={18} /></button><span>{book.title.toUpperCase()}</span><span className="ax-prog"><i style={{ width: `${Math.min(100, ((lbOn ? (lbInfo?.cover ? 0 : lbInfo?.back ? pages : spread + (lbInfo?.pages?.length || 1)) : spread + per) / pages) * 100)}%` }} />{noteMarks.map((n) => <button key={n.id} className="ax-pmark" style={{ left: `${(n.at / Math.max(1, pages - 1)) * 100}%` }} onClick={() => { setPage(n.at); setNotes(true); }} title={`Note page ${n.at + 1} : ${n.t.slice(0, 80)}`} aria-label={`Note page ${n.at + 1}`} />)}</span><span className="ax-pnum">{lbOn ? lbLabel : <>{fmt === "vinyle" ? (spread < pages / 2 ? "FACE A · " : "FACE B · ") : ""}PAGE {Math.min(pages, spread + 1)}{per === 2 && spread + 2 <= pages ? `–${spread + 2}` : ""} / {pages}</>}</span><button className="ax-fturn" onClick={() => go(1)} disabled={lbOn ? !!lbInfo?.atEnd : spread + per >= pages} aria-label="Page suivante" data-testid="alex-next"><IoArrowForward size={18} /></button></footer>
      {vid && onAddVideo && <VideoAdd book={book} page={spread + 1} onClose={() => setVid(false)} onAdd={async (id, cap) => { if (await onAddVideo(hereSi(), id, cap)) setVid(false); }} />}
      {music && radio && <ReaderMusic radio={radio} onClose={() => setMusic(false)} />}
      {notes && at && <ReaderNotes at={at} book={book} page={spread} pages={pages} chapter={chapterAt()} onClose={() => setNotes(false)} onJump={(p) => { setPage(Math.max(0, Math.min(pages - 1, p))); sfx?.("nav"); }} />}
      {toc && (
        <aside className="ax-toc" data-testid="alex-toc-panel">
          <p className="mono">SOMMAIRE</p>
          {book.chapters.map((c, i) => <button key={i} onClick={() => jump(i)}><span className="mono">{fmt === "vinyle" ? track(i) : String(i + 1).padStart(2, "0")}</span>{c.title || "Texte"}</button>)}
          {(book.links || []).length > 0 && <button onClick={() => jump("more")}><span className="mono">→</span>Pour aller plus loin</button>}
        </aside>
      )}
    </div>,
    document.querySelector(".at-root") || document.body
  );
}

// Index de la bibliothèque : même répertoire que l'Index des archives, mais sur les rayonnages (titres et plein texte).
const STABS = [["all", "TOUT"], ["lire", "À LIRE"], ["up", "À PARAÎTRE"], ["pensee", "PENSÉE"], ["recit", "RÉCIT"], ["apprentissage", "APPRENTISSAGE"]];
export function AlexSearch({ books, upcoming = [], onClose, onOpen, onGoto }) {
  const { sfx } = useApp();
  const [q, setQ] = useState(""); const [tab, setTab] = useState("all"); const [sel, setSel] = useState(0);
  const input = useRef(null); const list = useRef(null);
  useEffect(() => { input.current?.focus(); sfx?.("open"); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const texts = useMemo(() => Object.fromEntries(books.map((b) => [b.id, `${b.title} ${b.sub || ""} ${b.about || ""} ${(b.text || "").replace(/[#>*!]|::/g, " ")}`.toLowerCase()])), [books]);
  const needle = q.trim().toLowerCase();
  const results = useMemo(() => {
    const room = (k) => ROOMS.find((r) => r.key === k);
    const a = books.filter((b) => !needle || texts[b.id].includes(needle)).map((b) => {
      const t = texts[b.id]; const p = needle ? t.indexOf(needle) : -1; const headLen = `${b.title} ${b.sub || ""}`.length;
      return { key: b.id, up: false, type: b.type, code: b.cote || "MES-LIV", kj: room(b.room)?.kanji || "私", title: b.title, sub: (b.sub || "").toUpperCase(), snip: p > headLen ? "…" + t.slice(Math.max(0, p - 40), p + 70).replace(/\s+/g, " ") + "…" : "", ty: TYPES[b.type]?.label || "Récit", where: room(b.room)?.label || "Mes livres", dur: b.words ? readingTime(b.words) : "", run: () => onOpen(b) };
    });
    const u = upcoming.filter((b) => !needle || `${b.title} ${b.sub || ""}`.toLowerCase().includes(needle)).slice(0, needle ? 40 : 8).map((b) => (
      { key: b.id, up: true, type: b.type, code: "À VENIR", kj: room(b.room)?.kanji, title: b.title, sub: (b.sub || "").toUpperCase(), snip: "", ty: TYPES[b.type]?.label, where: room(b.room)?.label, dur: "à paraître", run: () => onGoto(b) }));
    return [...a, ...u].filter((r) => tab === "all" || (tab === "lire" ? !r.up : tab === "up" ? r.up : r.type === tab)).slice(0, 60);
  }, [needle, books, upcoming, texts, tab, onOpen, onGoto]);
  useEffect(() => setSel(0), [needle, tab]);
  useEffect(() => { list.current?.querySelector(`[data-i="${sel}"]`)?.scrollIntoView({ block: "nearest" }); }, [sel]);
  const close = () => { sfx?.("close"); onClose(); };
  const onKey = (e) => {
    if (e.key === "Escape") { e.stopPropagation(); close(); }
    if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(results.length - 1, s + 1)); sfx?.("hover"); }
    if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); sfx?.("hover"); }
    if (e.key === "Tab") { e.preventDefault(); const i = STABS.findIndex(([k]) => k === tab); setTab(STABS[(i + (e.shiftKey ? STABS.length - 1 : 1)) % STABS.length][0]); sfx?.("nav"); }
    if (e.key === "Enter") results[sel]?.run();
  };
  return createPortal(
    <div className="ai-wrap ax-search" onClick={close} data-testid="alex-search">
      <div className="ai" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="axs-t">
        <div className="ai-top"><span>ALEXANDRIE / RÉPERTOIRE DES RAYONNAGES</span><button onClick={close} aria-label="Fermer">FERMER <IoClose size={13} /></button></div>
        <h2 id="axs-t" className="ai-title">INDEX DE LA BIBLIOTHÈQUE</h2>
        <label className="ai-in"><IoSearch size={17} aria-hidden="true" /><input ref={input} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} placeholder="Titre, nom, idée, ou un mot à l'intérieur d'un livre…" aria-label="Chercher dans la bibliothèque" data-testid="alex-search-input" /><kbd>ÉCHAP</kbd></label>
        <div className="ai-tabs" role="tablist" aria-label="Filtrer">{STABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => { setTab(k); sfx?.("nav"); input.current?.focus(); }}>{l}</button>)}</div>
        <div className="ai-head" aria-hidden="true"><span>COTE</span><span>TITRE / 題名</span><span>GENRE</span><span>SALLE</span><span>DURÉE</span></div>
        <div className="ai-list" ref={list}>
          {results.length === 0 && <p className="ai-empty">Aucun volume ne correspond{needle ? ` à « ${q.trim()} »` : ""}.</p>}
          {results.map((r, i) => (
            <button key={r.key} data-i={i} className={"ai-row" + (i === sel ? " on" : "") + (r.up ? " ax-row-up" : "")} style={{ animationDelay: `${Math.min(i, 12) * 22}ms` }} onMouseEnter={() => setSel(i)} onClick={r.run}>
              <span className="code">{r.code}</span>
              <span className="tx"><b><i>{r.kj}</i>{r.title}</b>{r.sub && <small>{r.sub}</small>}{r.snip && <em>{r.snip}</em>}</span>
              <span className="ty">{r.ty}</span><span className="wh">{r.where}</span><span className="dt">{r.dur}</span>
            </button>
          ))}
        </div>
        <div className="ai-foot"><span>↑ ↓ PARCOURIR · ENTRÉE OUVRIR · TAB FILTRER</span><span className="db"><i />{results.length} VOLUME{results.length > 1 ? "S" : ""}</span></div>
      </div>
    </div>,
    document.querySelector(".at-root") || document.body
  );
}

// Un rayon : une rangée de volumes sur sa planche, avec son étiquette. Partagé avec la station publique (Nexus).
export function Rail({ code, label, list, upFrom, selId, onSel, covers, wish, onOpen, kanji, menuFor, stOf }) {
  const rail = useRef(null);
  const k = list.findIndex((b) => b.id === selId);
  useEffect(() => { const box = rail.current; const el = box?.querySelector(".ax-cover"); if (!el) return; box.scrollTo({ left: el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2, behavior: "smooth" }); }, [selId, list.length]);
  const move = (d) => { const x = list[Math.max(0, Math.min(list.length - 1, (k < 0 ? 0 : k) + d))]; if (x) onSel(x.id); };
  const page = (d) => rail.current?.scrollBy({ left: d * rail.current.clientWidth * 0.7, behavior: "smooth" });
  return (
    <div className="ax-rack">
      <span className="ax-rack-k" aria-hidden="true">{kanji}</span>
      <button className="ax-step l" onClick={() => (k < 0 ? page(-1) : move(-1))} aria-label="Précédent"><IoArrowBack size={17} /></button>
      <div className="ax-rail" ref={rail} tabIndex={0} onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); move(1); } if (e.key === "ArrowLeft") { e.preventDefault(); move(-1); } if (e.key === "Enter" && k >= 0) onOpen(list[k], k >= upFrom); }}>
        {list.map((b, i) => <Volume key={b.id} b={b} sel={i === k} cover={covers[b.id]} upcoming={i >= upFrom} wished={wish.includes(b.id)} onPick={() => onSel(b.id)} onOpen={() => onOpen(b, i >= upFrom)} menu={menuFor && menuFor(b, i >= upFrom)} st={i < upFrom && stOf ? stOf(b.id) : null} />)}
      </div>
      <button className="ax-step r" onClick={() => (k < 0 ? page(1) : move(1))} aria-label="Suivant"><IoArrowForward size={17} /></button>
      <p className="ax-rack-tag mono"><b>{code}</b><span>{label}</span><i>{list.length} VOLUME{list.length > 1 ? "S" : ""}</i></p>
    </div>
  );
}

// La salle en grille : toutes les couvertures d'un coup d'œil. Un clic choisit (la notice s'affiche au-dessus), un double-clic ouvre.
function Grid({ list, upFrom, selId, onSel, covers, onOpen, menuFor, stOf }) {
  return (
    <div className="ax-grid" data-testid="alex-grid">
      {list.map((b, i) => { const u = i >= upFrom; const pm = menuFor ? pressMenu(menuFor(b, u)) : {}; const cv = covers[b.id];
        return (
          <button key={b.id} className={"ax-gc" + (b.id === selId ? " on" : "") + (u ? " up" : "")} style={{ animationDelay: `${Math.min(i, 30) * 18}ms` }} onClick={() => onSel(b.id)} onDoubleClick={() => onOpen(b, u)} {...pm} onContextMenu={(e) => { onSel(b.id); pm.onContextMenu?.(e); }} data-testid={`alex-gc-${b.id}`}>
            <Face b={b} cover={cv} upcoming={u} st={!u && stOf ? stOf(b.id) : null} />
            <b>{b.title}</b>{b.sub && <small>{b.sub}</small>}
          </button>
        ); })}
    </div>
  );
}

// Une salle : on y est entré par sa porte. Rayon A (à lire), notice du volume choisi, rayon B (à paraître).
export const dayFr = (iso) => { try { return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }); } catch (_) { return ""; } };
function Room({ r, n, here, up, selId, onSel, covers, wish, prog, onRead, onWish, onWriteUp, onHideUp, onCover, onModify, menuFor, noteCount, onNotes, favs, onFav, view, stOf, onStatus, onTakeNew, onKeepMine, onSpine }) {
  const all = [...here, ...up]; const cur = all.find((b) => b.id === selId) || all[0]; const isUp = cur ? !here.includes(cur) : false;
  const id = cur?.id; const pg = cur && prog[cur.id]; const T = TYPES[cur?.type] || TYPES.recit; const fmt = cur ? fmtOf(cur) : "livre";
  const act = (b, u) => (u ? onWish(b.id) : onRead(b));
  const num = String(n).padStart(2, "0");
  const split = here.length >= 6 && up.length > 0;
  const grid = view === "grille"; const nref = useRef(null);
  useEffect(() => { if (grid && selId) nref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [selId]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section className="ax-room" aria-label={r.label} data-testid={`alex-room-${r.key}`} key={r.key}>
      {grid ? null : split ? (here.length > 0 && <Rail code={`RAYON ${num}-A`} label={r.format === "vhs" ? "À DÉCOUVRIR" : "À LIRE"} list={here} upFrom={here.length} selId={id} onSel={onSel} covers={covers} wish={wish} onOpen={act} kanji={r.kanji} menuFor={menuFor} stOf={stOf} />)
        : all.length > 0 && <Rail code={`RAYON ${num}-A`} label={(r.format === "vhs" ? "À DÉCOUVRIR" : "À LIRE") + (up.length ? " · PUIS À PARAÎTRE" : "")} list={all} upFrom={here.length} selId={id} onSel={onSel} covers={covers} wish={wish} onOpen={act} kanji={r.kanji} menuFor={menuFor} stOf={stOf} />}
      {cur && (
        <div className={"ax-notice" + (grid ? " avec-cv" : "")} key={cur.id} ref={nref}>
          {grid && <span className="ax-notice-cv"><Face b={cur} cover={covers[cur.id]} upcoming={isUp} wished={wish.includes(cur.id)} st={isUp ? null : stOf(cur.id)} /></span>}
          <p className="mono meta">{isUp ? "À PARAÎTRE" : cur.cote || "MES LIVRES"} · {T.label.toUpperCase()} · {(FORMATS.find(([k]) => k === fmt)?.[1] || "Livre").replace("Cassette VHS", "Cassette").replace("Vinyle", "Disque").toUpperCase()}{!isUp && isShort(cur) ? " · À COMPLÉTER" : ""}{!isUp && cur.words ? ` · ${readingTime(cur.words).toUpperCase()}` : ""}{!isUp && (cur.edited ? cur.copyAt : cur.updated) ? ` · ${cur.edited ? "TA VERSION DU" : "MIS À JOUR LE"} ${dayFr(cur.edited ? cur.copyAt : cur.updated).toUpperCase()}` : ""}</p>
          <h3>{cur.title}{favs.includes(cur.id) && <IoHeart className="ax-favh" size={20} aria-label="Coup de cœur" />}</h3>
          {cur.sub && <p className="sub">{cur.sub}</p>}
          {cur.about && <p className="ab">{cur.about}</p>}
          {!isUp && cur.fresh && (
            <div className="ax-fresh" data-testid="alex-fresh">
              <p><b>Nouvelle version disponible</b> · mise à jour le {dayFr(cur.fresh.date)}{cur.fresh.words && cur.words ? ` · ${cur.fresh.words - cur.words >= 0 ? "+" : ""}${cur.fresh.words - cur.words} mots` : ""}</p>
              <p className="ax-fresh-s">Tu as ta propre copie de ce livre. Prends la nouvelle version : tes images et tes vidéos sont gardées, ton ancienne copie reste dans l'historique des versions.</p>
              <div className="ax-acts"><button className="at-btn" onClick={() => onTakeNew(cur)} data-testid="alex-take-new">Prendre la nouvelle version</button><button className="ax-ghost" onClick={() => onKeepMine(cur)} data-testid="alex-keep-mine">Garder la mienne</button></div>
            </div>
          )}
          {isUp && <p className="ab">Pas encore écrit. Écris-le toi-même, marque-le d'une étoile pour qu'il passe en premier, ou retire-le des rayons.</p>}
          <div className="ax-acts">
            {isUp ? <button className="at-btn" onClick={() => onWish(cur.id)} data-testid="alex-wish">{wish.includes(cur.id) ? <><IoStar size={15} /> Demandé</> : <><IoStarOutline size={15} /> Je veux le lire</>}</button>
              : <button className="at-btn" onClick={() => onRead(cur)} data-testid="alex-read"><IoPlay size={14} /> {pg && pg.page > 0 ? `Reprendre page ${pg.page + 1}` : "Lire"}</button>}
            {isUp && <button className="ax-ghost" onClick={() => onWriteUp(cur)} data-testid="alex-up-write"><IoCreateOutline size={15} /> Écrire ce livre</button>}
            {isUp && <button className="ax-ghost" onClick={() => onHideUp(cur)} data-testid="alex-up-hide"><IoTrashOutline size={15} /> Retirer</button>}
            {!isUp && <button className="ax-ghost" onClick={() => onNotes(cur)} data-testid="alex-notes-notice"><IoPencil size={14} /> {noteCount(cur.id) > 0 ? `Mes notes · ${noteCount(cur.id)}` : "Une idée, une pensée"}</button>}
            {!isUp && (() => { const st = stOf(cur.id); return <>
              <button className={"ax-ghost" + (st.read ? " on" : "")} onClick={() => onStatus("read", cur.id)} aria-pressed={st.read} data-testid="alex-st-read"><IoCheckmarkCircle size={15} /> {st.read ? "Lu" : "Marquer lu"}</button>
              <button className={"ax-ghost" + (st.want ? " on" : "")} onClick={() => onStatus("want", cur.id)} aria-pressed={st.want} data-testid="alex-st-want"><IoTimeOutline size={15} /> À lire</button>
            </>; })()}
            {!isUp && <button className={"ax-ghost" + (favs.includes(cur.id) ? " on" : "")} onClick={() => onFav(cur.id)} aria-pressed={favs.includes(cur.id)} data-testid="alex-fav">{favs.includes(cur.id) ? <IoHeart size={15} /> : <IoHeartOutline size={15} />} Coup de cœur</button>}
            {!isUp && <button className="ax-ghost" onClick={() => onModify(cur)} data-testid="alex-modify-notice"><IoCreateOutline size={15} /> Modifier</button>}
            {!isUp && (fmt === "livre" || fmt === "codex") && onSpine && <button className="ax-ghost" onClick={() => onSpine(cur)} data-testid="alex-spine-edit"><IoColorPaletteOutline size={15} /> Tranche</button>}
            <button className="ax-ghost" onClick={() => onCover(cur)} data-testid="alex-cover-edit"><IoImageOutline size={15} /> {covers[cur.id] ? "Changer l'artwork" : "Mettre un artwork"}</button>
          </div>
        </div>
      )}
      {grid && all.length > 0 && <Grid list={all} upFrom={here.length} selId={id} onSel={onSel} covers={covers} onOpen={act} menuFor={menuFor} stOf={stOf} />}
      {!grid && split && up.length > 0 && <Rail code={`RAYON ${num}-B`} label="À PARAÎTRE" list={up} upFrom={0} selId={id} onSel={onSel} covers={covers} wish={wish} onOpen={act} kanji={r.kanji} menuFor={menuFor} stOf={stOf} />}
      {!all.length && <p className="ax-empty">Rien sur ces rayons pour l'instant.</p>}
    </section>
  );
}

const artDefault = (b) => (fmtOf(b) === "vhs" ? "sgdb" : fmtOf(b) === "vinyle" ? "itunes" : b.room === "cinema" ? "wiki" : b.room === "lore" ? "ol" : "wiki");

// Choisir l'artwork d'un volume : recherche intégrée (jeux, affiches, manga, livres, musique), adresse, fichier, glisser-déposer ou coller.
// Habiller la tranche d'un livre : couleur, encre, police, style ; l'aperçu change en direct
const SWATCHES = ["#5a1a1a", "#7a2e1f", "#a3542a", "#b8892c", "#3d4a2a", "#1f4a3e", "#1d3b5a", "#28306b", "#4a2a5a", "#2a2522", "#0f0f12", "#e8e0cc"];
const inkFor = (hex) => { const n = parseInt(String(hex || "").replace("#", ""), 16); if (!Number.isFinite(n)) return ""; const l = ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000; return l > 150 ? "#211c16" : "#f1e7d2"; };
// ===== Jaquette et reliure : les réglages, groupés par étapes, propres à chaque format =====
// Utilisés par la fenêtre rapide (clic droit) et par la page « Objet et reliure » de l'éditeur d'une création.
function G({ n, t, sub, children, id }) { return <section className="jq-grp" data-testid={id}><h4><i className="mono">{n}</i>{t}</h4>{sub && <p className="jq-sub">{sub}</p>}{children}</section>; }
export const jaqRel = (sp, fmt) => fmt === "livre" && !!sp?.reliure && sp.reliure !== "aucune";
// l'objet réglé : le format choisi, ou un livre s'il a une reliure, ou celui d'origine
const jaqFmt = (b, sp) => sp.format || (relOf(sp) ? "livre" : b.format || "livre");
// l'aperçu d'un objet en cours de réglage (jamais l'ancienne édition du livre d'origine)
export const jaqPreview = (b, sp) => { const fmt = jaqFmt(b, sp); const rel = jaqRel(sp, fmt); return { ...b, fresh: null, words: 0, spine: { ...sp, reliure: rel ? sp.reliure : "" }, edition: undefined, format: fmt }; };
export function JaqPreview({ b, sp, cover, big = false }) {
  const prev = jaqPreview(b, sp); const rel = jaqRel(sp, prev.format);
  return (
    <div className={"jq-prev" + (big ? " big" : "") + (rel && sp.etui === "oui" ? " av-etui" : "")} aria-hidden="true">
      <div className="jq-prev-row"><Volume b={prev} cover={cover} /><Face b={prev} cover={cover} />
        {rel && sp.etui === "oui" && <div className="jq-etui-box"><Etui3D b={prev} cover={cover} em={prev.emblem || lettreOf(prev.title)} fill tilt /></div>}</div>
    </div>
  );
}
// « Une autre » : une reliure à motif tirée au hasard, mais qui va ensemble (toile et dorure assorties, une matière, l'étui assorti s'il y en a un)
const uneAutre = (x) => { const pick = (a) => a[Math.floor(Math.random() * a.length)]; const mx = pick(["", "", "fine", "mat", "velours", "daim", "grain", "cuir"]);
  if (Math.random() < 0.5) { const [c, i] = pick(TOILES); const m = Math.random() < 0.12 ? "aucun" : pick(MOTIFS).k;
    return { ...x, reliure: "motif", relM: m, color: c, ink: i, inkSet: true, relInk: "", relX: mx, ...(x.etui === "oui" ? { etuiS: "m-assorti", etuiC: "", etuiI: "" } : {}) }; }
  // une autre reliure (dorée, cuir de nuit, art déco…) avec ses couleurs à elle, une matière, et un étui de la même famille
  const r = pick(RELIURES.filter((y) => y.k !== "motif" && !y.art && !y.old)).k;
  return { ...x, reliure: r, color: "", ink: "", inkSet: false, relInk: "", relX: mx, ...(x.etui === "oui" ? { etuiS: pick(ETUIS.filter((e) => !e.k.startsWith("m-"))).k, etuiC: "", etuiI: "" } : {}) }; };
// une vignette : l'objet lui-même, avec son artwork, dans chaque modèle (on voit ce qu'on choisit)
// (gardée telle quelle tant que ses réglages à elle ne changent pas : le menu répond tout de suite)
const Vu = memo(({ b, sp, cover }) => <span className="jq-vu"><Face b={jaqPreview(b, sp)} cover={cover} /></span>, (a, z) => a.cover === z.cover && a.b.id === z.b.id && a.b.title === z.b.title && JSON.stringify(a.sp) === JSON.stringify(z.sp));
export function JaquetteFields({ b, sp, setSp, cover, lockFormat = false, formats = null, only = "", hide = "", sec = "" }) {
  const hid = (k) => hide.split(",").includes(k); const voir = (k) => !sec || sec === k; // une section à la fois (ObjetStudio)
  const spV = useDeferredValue(sp); // l'aperçu et le bouton d'abord, les vignettes juste après
  const set = (k, v) => setSp((x) => ({ ...x, [k]: v, ...(k === "color" && !x.inkSet ? { ink: v ? inkFor(v) : "" } : {}) }));
  useSpineFont(sp.font);
  const fmt = jaqFmt(b, sp); const obj = objetOf(sp, fmt); const rel = jaqRel(sp, fmt); const isVhs = fmt === "vhs"; const art = rel && artRel(sp.reliure); const mods = MODELES[fmt];
  const STYLES = isVhs ? VHS_STYLES : SPINE_STYLES.filter((x) => !["cuir", "toile"].includes(x.k) || x.k === sp.style) /* cuir et toile : c'est le livre relié */; const PRESETS = isVhs ? JAQ_PRESETS_VHS : JAQ_PRESETS;
  const seg = (k, opts, tid) => <div className="jq-seg">{opts.map(([v, l]) => <button type="button" key={v || "x"} className={(sp[k] || "") === v ? "on" : ""} onClick={() => set(k, v)} data-testid={tid ? `${tid}-${v || "def"}` : undefined}>{l}</button>)}</div>;
  const colors = (k, list, def, auto = "Auto", onPick) => (
    <div className="jq-sw">
      <button type="button" className={"auto" + (!sp[k] ? " on" : "")} onClick={() => (onPick ? onPick("") : set(k, ""))}>{auto}</button>
      {list.map((c) => <button type="button" key={c} className={sp[k] === c ? "on" : ""} style={{ background: c }} onClick={() => (onPick ? onPick(c) : set(k, c))} aria-label={c} />)}
      <label className="jq-pick"><input type="color" value={sp[k] || def} onChange={(e) => (onPick ? onPick(e.target.value) : set(k, e.target.value))} />Autre</label>
    </div>);
  let k = 0; const num = () => String(++k).padStart(2, "0");
  const bandLabel = art ? "Le fil et le signet" : rel ? "Le cartouche de la tranche" : fmt === "codex" ? "L'accent (aplat, diodes, onglets)" : fmt === "cd" ? "La bande du côté" : fmt === "manga" ? "Les bandes et le numéro" : fmt === "bd" ? "Le dos et le logo" : "La bande du haut";
  return (
    <div className="jq-fields">
      {voir("objet") && !only && !lockFormat && <G n={num()} t="L'objet" sub="Chaque objet a ses modèles et ses réglages." id="jq-g-format">
        <div className="jq-fmt">{OBJETS.filter(([f]) => !formats || formats.includes(["relie", "etui"].includes(f) ? "livre" : f)).map(([f, l]) => <button type="button" key={f} className={obj === f ? "on" : ""} onClick={() => setSp((x) => versObjet(x, f))} data-testid={`jaq-fmt-${f}`}><i className={"fmt-ic fi-" + f} />{l.replace("Cassette ", "")}</button>)}</div>
      </G>}
      {voir("modele") && !only && fmt === "codex" && <G n={num()} t="La matière du Codex" sub="Un écrin usiné et des pages de verre. Lames : le texte vit dans un cœur mat, serti de verre. Strates : du verre fumé opaque, imprimé comme un tirage technique." id="jq-g-cx">
        {!hid("cards") && [["lames", "Lames · verre au cœur mat"], ["strates", "Strates · verre fumé, tirage technique"]].map(([fam, lab]) => <div key={fam}><p className="jq-l">{lab}</p>
          <div className="jq-cards">{CODEX_TEX.filter((x) => x.fam === fam).map((x) => <button type="button" key={x.k} className={cxTex(sp) === x.k ? "on" : ""} onClick={() => set("codex", x.k)} data-testid={`jaq-cx-${x.k}`}><i style={{ background: x.sw }} /><b>{x.label}</b><small>{x.hint}</small></button>)}</div></div>)}
      </G>}
      {voir("modele") && !only && fmt === "cd" && <G n={num()} t="Le boîtier et le disque" id="jq-g-cd">
        <p className="jq-l">Boîtier</p>{seg("boitier", [["", "Cristal (transparent)"], ["noir", "Plateau noir"], ["digipack", "Digipack carton"]], "jaq-cd-boitier")}
        <p className="jq-l">Bande du côté (texte, emblème, cote)</p>{seg("bande", [["", "Avec"], ["non", "Sans"]], "jaq-cd-bande")}
        {sp.bande !== "non" && <input className="ax-in jq-in" value={sp.bandeT || ""} onChange={(e) => set("bandeT", e.target.value.slice(0, 28))} placeholder="Le texte de la bande (sinon : Station Nexus)" data-testid="jaq-cd-bande-t" />}
        <p className="jq-l">Le disque</p>{seg("disque", [["", "Sérigraphie couleur"], ["encre", "Une seule encre"]], "jaq-cd-disque")}
        {sp.disque === "encre" && colors("ink", ["#2b55b8", "#111111", "#b3261e", "#1f6b4a", "#6a3fa0"], "#2b55b8", "Bleu")}
      </G>}
      {voir("modele") && !only && fmt === "tableau" && <G n={num()} t="Le cadre" id="jq-g-tb">
        <p className="jq-l">Le support</p>{seg("support", [["", "Toile sur châssis"], ["caisse", "Caisse américaine"], ["plexi", "Sous plexiglas"], ["dibond", "Alu dibond"], ["papier", "Papier, passe-partout"]], "jaq-tb-support")}
        {(!sp.support || sp.support === "papier") && <><p className="jq-l">{sp.support === "papier" ? "La baguette du cadre" : "Le cadre"}</p>{seg("cadre", [["", "Doré mouluré"], ["noir", "Noir laqué"], ["chene", "Chêne"], ["blanc", "Blanc de galerie"], ...(sp.support === "papier" ? [] : [["aucun", "Toile nue"]])], "jaq-tb-cadre")}</>}
        {!sp.support && <><p className="jq-l">L'épaisseur du châssis</p>{seg("chassis", [["", "2 cm"], ["4", "4 cm (galerie)"]], "jaq-tb-chassis")}</>}
        {!sp.support && sp.cadre === "aucun" && <><p className="jq-l">Le bord de la toile</p>{seg("bord", [["", "Image pliée"], ["miroir", "Effet miroir"], ["couleur", "Couleur unie"]], "jaq-tb-bord")}
          {sp.bord === "couleur" && colors("bordC", ["#f2efe8", "#111111", "#7a5a3a", "#2b55b8"], "#f2efe8", "Blanc")}</>}
        <p className="jq-l">Le cartel</p>{seg("cartel", [["", "Avec"], ["non", "Sans"]], "jaq-tb-cartel")}
      </G>}
      {voir("modele") && !only && mods && <G n={num()} t={fmt === "bd" ? "Le modèle de BD" : "Le modèle de manga"} id="jq-g-mod">
        <div className="jq-cards jq-vus">{mods.map(([k2, l, h]) => <button type="button" key={k2 || "def"} className={modOf(sp, fmt) === k2 ? "on" : ""} onClick={() => set("mod", k2)} data-testid={`jaq-mod-${k2 || "def"}`}><Vu b={b} sp={{ ...spV, format: fmt, mod: k2, reliure: "", etui: "", etuiS: "" }} cover={cover} /><b>{l}</b><small>{h}</small></button>)}</div>
      </G>}
      {voir("modele") && !only && rel && <G n={num()} t="La reliure" id="jq-g-rel">
        {!hid("cards") && <>
          <p className="jq-l">L'artwork entier</p>
          <div className="jq-cards jq-vus">{RELIURES.filter((r) => r.art).map((r) => <button type="button" key={r.k} className={sp.reliure === r.k ? "on" : ""} onClick={() => setSp((x) => ({ ...x, reliure: r.k }))} data-testid={`jaq-rel-${r.k}`}><Vu b={b} sp={{ ...spV, format: "livre", reliure: r.k, etui: "", etuiS: "", mod: "" }} cover={cover} /><b>{r.label}</b><small>{r.hint}</small></button>)}</div>
          <p className="jq-l">Reliures d'atelier · l'image dans son cadre</p>
          <div className="jq-cards jq-vus">{RELIURES_CHOIX(sp.reliure).filter((r) => !r.art).map((r) => <button type="button" key={r.k} className={sp.reliure === r.k ? "on" : ""} onClick={() => setSp((x) => ({ ...x, reliure: r.k }))} data-testid={`jaq-rel-${r.k}`}><Vu b={b} sp={{ ...spV, format: "livre", reliure: r.k, etui: "", etuiS: "", mod: "" }} cover={cover} /><b>{r.label}</b><small>{r.hint}</small></button>)}</div>
        </>}
        {!art && <div className="jq-seg jq-autre"><button type="button" onClick={() => setSp((x) => uneAutre(x))} data-testid="jaq-une-autre">Une autre reliure, au hasard</button></div>}
        {rel && sp.reliure === "motif" && <>
          <p className="jq-l">Le motif</p>
          <div className="jq-cards jq-tiles">{[{ k: "aucun", label: "Aucun", hint: "La toile nue, le titre au fer" }, ...MOTIFS].map((m) => <button type="button" key={m.k} className={(sp.relM || "plan") === m.k ? "on" : ""} onClick={() => set("relM", m.k)} data-testid={`jaq-motif-${m.k}`} title={m.hint}><i style={{ background: sp.color || "#23395b", color: sp.ink || "#e9dfc6" }}><MotifArt k={m.k} cls="jq-mtf" /></i><b>{m.label}</b><small>{m.hint}</small></button>)}</div>
          <p className="jq-l">La toile</p>
          <div className="jq-sw">{TOILES.map(([c, i]) => <button type="button" key={c} className={sp.color === c ? "on" : ""} style={{ background: c }} onClick={() => setSp((x) => ({ ...x, color: c, ink: x.relInk ? x.ink : i, inkSet: true }))} aria-label={c} data-testid={`jaq-toile-${c.slice(1)}`} />)}
            <label className="jq-pick"><input type="color" value={sp.color || "#23395b"} onChange={(e) => set("color", e.target.value)} />Autre</label></div>
          <p className="jq-l">La dorure du motif</p>{colors("ink", ["#d9b25a", "#c9c9c9", "#f1e7d2", "#16130f"], "#e9dfc6", "Assortie", (v) => setSp((x) => ({ ...x, ink: v || (TOILES.find(([c]) => c === x.color) || [])[1] || "", inkSet: true, relInk: v ? "oui" : "" })))}
        </>}
        {!art && <><p className="jq-l">La matière</p>{seg("relX", MATIERES, "jaq-matiere")}</>}
        <p className="jq-l">Reflet</p>{seg("reflet", [["", "Qui suit le geste"], ["non", "Sans reflet"]])}
        {lockFormat && <><p className="jq-l">Étui</p>
          <div className="jq-seg">{[["oui", "Dans un étui"], ["non", "Sans étui"]].map(([v, l]) => <button type="button" key={v} className={(sp.etui === "oui" ? "oui" : "non") === v ? "on" : ""} onClick={() => set("etui", v)} data-testid={`jaq-etui-${v}`}>{l}</button>)}</div></>}
      </G>}
      {voir("etui") && !only && rel && sp.etui === "oui" && <G n={num()} t="L'étui" sub="Le livre en sort à l'ouverture." id="jq-g-etui">
        <div className="jq-cards jq-vus">{ETUIS.filter((e) => e.art).map((e) => <button type="button" key={e.k} className={(sp.etuiS || "") === e.k ? "on" : ""} onClick={() => set("etuiS", e.k)} data-testid={`jaq-etui-s-${e.k}`}><span className="jq-vu et"><Etui b={{ ...b, spine: { ...sp, etuiS: e.k } }} em={b.emblem || lettreOf(b.title)} cover={cover} /></span><b>{e.label}</b><small>{e.hint}</small></button>)}</div>
        <details className="jq-plus" open={!ETUIS.find((e) => e.k === (sp.etuiS || ""))?.art || undefined}><summary data-testid="jaq-etui-deco">Étuis dessinés <small>Un motif doré, sans l'artwork</small></summary>
        <div className="jq-cards jq-tiles">{ETUIS.filter((e) => !e.art).map((e) => <button type="button" key={e.k} className={(sp.etuiS || "") === e.k ? "on" : ""} onClick={() => set("etuiS", e.k)} data-testid={`jaq-etui-s-${e.k || "rayons"}`} title={e.hint}>{e.k.startsWith("m-") ? <i style={{ background: e.k === "m-assorti" ? sp.color || e.sw : sp.etuiC || e.sw, color: (e.k === "m-assorti" ? sp.ink : sp.etuiI) || "#d9b25a" }}><MotifArt k={e.k === "m-assorti" ? sp.relM || "plan" : e.k.slice(2)} cls="jq-mtf" /></i> : <i style={{ background: e.sw }} />}<b>{e.label}</b><small>{e.hint}</small></button>)}</div>
        </details>
        <p className="jq-l">Couleur de l'étui</p>{colors("etuiC", ["#16110e", "#4a0f17", "#14213d", "#1f3a2c", "#eeebe4", "#2a2a2e", ...TOILES.slice(0, 7).map(([c]) => c)], "#16110e", sp.etuiS === "m-assorti" ? "Comme le livre" : "Auto")}
        <p className="jq-l">Dorure de l'étui</p>{colors("etuiI", ["#d9b25a", "#c9c9c9", "#b87333", "#f1e7d2", "#16130f"], "#d9b25a", sp.etuiS === "m-assorti" ? "Comme le livre" : "Or")}
      </G>}
      {voir("modele") && !only && !rel && (fmt === "livre" || isVhs) && <G n={num()} t="Le modèle et le style" sub="Un modèle pose tout d'un clic ; on affine ensuite." id="jq-g-style">
        {!hid("cards") && <div className="jq-pre">{PRESETS.map((x) => { const on = Object.entries(x.v).every(([kk, v]) => (sp[kk] || "") === v); return (
          <button type="button" key={x.k} className={on ? "on" : ""} onClick={() => setSp((y) => ({ format: y.format, ...(y.reliure ? { reliure: "aucune" } : {}), ...x.v, inkSet: true }))} title={x.hint} data-testid={`jaq-preset-${x.k}`}>
            <i style={{ background: x.v.color, color: x.v.ink, fontFamily: `"${x.v.font}"`, borderTop: x.v.bande === "oui" ? `5px solid ${x.v.bandeC}` : "5px solid transparent" }}>Aa</i><b>{x.label}</b>
          </button>); })}</div>}
        {fmt === "livre" && <><p className="jq-l">La couverture</p>{seg("couv", COUVS, "jaq-couv")}
          {sp.couv === "obi" && <input className="ax-in jq-in" value={sp.obiT || ""} onChange={(e) => set("obiT", e.target.value.slice(0, 60))} placeholder="L'accroche de la bande (« Le roman de l'année »…)" data-testid="jaq-obi-t" />}
          {sp.couv && <p className="jq-l" style={{ opacity: .75 }}>La couleur de la bande du haut colore les filets, les bandes et le bandeau.</p>}</>}
        <p className="jq-l">Style de la tranche</p>
        <div className="jq-cards sm">{STYLES.map((x) => <button type="button" key={x.k} className={(sp.style || "") === x.k ? "on" : ""} onClick={() => set("style", x.k)} data-testid={`alex-spine-style-${x.k || "classique"}`}><b>{x.label}</b><small>{x.hint}</small></button>)}</div>
      </G>}
      {voir("couleurs") && !hid("col") && <G n={num()} t={fmt === "codex" ? "La couleur" : "Les couleurs"} id="jq-g-col">
        {fmt !== "codex" && <><p className="jq-l">{rel ? "La matière (cuir, toile, papier)" : fmt === "cd" ? "Le fond du livret" : "La couleur"}</p>
        {colors("color", SWATCHES, "#5a1a1a", "Auto", (c) => setSp((x) => ({ ...x, color: c, ...(x.inkSet ? {} : { ink: c ? inkFor(c) : "" }) })))}</>}
        {fmt !== "codex" && !(fmt === "cd" && sp.disque === "encre") && <><p className="jq-l">{rel ? "Les dorures et le titre" : "L'encre du titre"}</p>
        {colors("ink", ["#f1e7d2", "#d9b45a", "#c9c9c9", "#211c16", "#7a1414"], "#f1e7d2", "Auto", (c) => setSp((x) => ({ ...x, ink: c, inkSet: !!c })))}</>}
        {fmt !== "tableau" && <><p className="jq-l">{bandLabel}</p>
        {!rel && !["cd", "bd", "manga", "codex"].includes(fmt) && seg("bande", [["", "Auto"], ["oui", "Toujours"], ["non", "Jamais"]], "jaq-bande")}
        {colors("bandeC", SWATCHES, "#c4472f", "Thème")}
        {fmt === "bd" && <input className="ax-in jq-in" value={sp.bandeT || ""} onChange={(e) => set("bandeT", e.target.value.slice(0, 22))} placeholder="Le texte du logo (vide : aucun logo)" />}</>}
      </G>}
      {voir("titre") && !hid("titre") && <G n={num()} t="Le titre" id="jq-g-titre">
        <p className="jq-l">Police</p>
        <select className="ax-in" value={sp.font || ""} onChange={(e) => set("font", e.target.value)} data-testid="alex-spine-font">
          {SPINE_FONTS.map((f) => <option key={f || "auto"} value={f} style={f ? { fontFamily: `"${f}"` } : undefined}>{f || "Celle de la bibliothèque"}</option>)}
        </select>
        {fmt !== "codex" && <><p className="jq-l">Taille du titre</p>
          <div className="jq-range"><input type="range" min="0.6" max="1.6" step="0.05" value={sp.titreS || 1} onChange={(e) => set("titreS", +e.target.value === 1 ? "" : String(e.target.value))} aria-label="Taille du titre" data-testid="jaq-titre-s" /><b className="mono">{Math.round((+sp.titreS || 1) * 100)} %</b></div>
          <p className="jq-l">Les lettres</p>{seg("casse", [["", "Selon le modèle"], ["libre", "Comme tu l'écris"], ["maj", "Majuscules"]], "jaq-casse")}
          <p className="jq-l">L'emblème</p>{seg("embl", [["", "Symbole de la salle"], ["lettre", "Lettrine"], ["non", "Aucun"]], "jaq-embl")}</>}
        {rel && !art && <><p className="jq-l">Sur la reliure</p>
        {seg("edTitre", [["", "Titre affiché"], ["non", "Sans titre"]], "jaq-ed-titre")}
        {sp.edTitre !== "non" && <><input className="ax-in jq-in" value={sp.edTitreT || ""} onChange={(e) => set("edTitreT", e.target.value.slice(0, 40))} placeholder={`Le texte du titre (sinon : ${b.title || "le titre"})`} data-testid="jaq-ed-titre-t" />
        <p className="jq-l">Sous-titre</p>{seg("edSous", [["", "Affiché"], ["non", "Masqué"]], "jaq-ed-sous")}</>}</>}
        {(!rel || art) && fmt !== "codex" && <><p className="jq-l">Écrire le titre sur l'image</p>
        {seg("titre", [["", "Non"], ["auto", "Auto (lisible)"], ["haut", "En haut"], ["milieu", "Au milieu"], ["bas", "En bas"]], "jaq-titre")}
        {sp.titre && <>{seg("titreFond", [["", "Auto"], ["ombre", "Ombre"], ["bande", "Bandeau"], ["aucun", "Rien"]])}{colors("titreC", ["#fbf6ec", "#d9b45a", "#16130f", "#7a1414", "#9fd8ff"], "#fbf6ec")}</>}</>}
      </G>}
    </div>
  );
}
// ce qu'on enregistre : rien de vide, sauf les choix « aucune » qui comptent
export const jaqClean = (sp) => { const { inkSet, ...v } = sp; const keep = Object.fromEntries(Object.entries(v).filter(([, x]) => x)); return Object.keys(keep).length ? keep : null; };

export function SpineDialog({ b, current, origine, onSave, onClose, cover, heading = "JAQUETTE ET RELIURE", note, resetLabel = "Tranche d'origine", onFull, formats = null }) {
  const [sp, setSp] = useState(() => ({ ...(origine || {}), ...(current || {}) }));
  // Échap ferme cette fenêtre, et elle seule (avant, la salle derrière se fermait aussi)
  useEffect(() => { const k = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); onClose?.(); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, [onClose]);
  return createPortal(
    <div className="ax-fiche-wrap sx-pal" onClick={onClose}>
      <div className="ax-fiche ax-spdlg jq-dlg ob-dlg" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Jaquette et reliure">
        <p className="mono ax-fiche-top"><span>{heading}</span><button type="button" onClick={onClose} aria-label="Fermer"><IoClose size={15} /></button></p>
        <ObjetStudio b={b} sp={sp} setSp={setSp} cover={cover} formats={formats} actions={(note || onFull) && <div className="ob-act">{onFull && <button type="button" onClick={() => onFull(sp)} data-testid="jaq-open-full">Ouvrir la page complète</button>}{note && <p>{note}</p>}</div>} />
        <div className="ax-acts">
          <button className="at-btn" type="button" onClick={() => onSave(jaqClean(sp))} data-testid="alex-spine-save">Enregistrer</button>
          {current && <button className="ax-ghost" type="button" onClick={() => onSave(null)}><IoArrowUndo size={15} /> {resetLabel}</button>}
          <button className="ax-ghost" type="button" onClick={onClose}>Annuler</button>
        </div>
      </div>
    </div>,
    document.querySelector(".at-root") || document.body
  );
}
export function CoverDialog({ b, current, def, onSave: onSave0, onClose, multi = false, onSaveMany: onSaveMany0, root, wide = false, src0, garder = false, sq0 }) {
  const [url, setUrl] = useState(current || ""); const [busy, setBusy] = useState(false);
  // Ma galerie : ses images, filtrées par collection ou par mur ; « garder » range dans ta galerie ce qui vient d'ailleurs
  const G = useGalerie(); const MU = useMurs(); const [gcol, setGcol] = useState(""); const [gq, setGq] = useState("");
  const versGalerie = (us) => { if (!garder) return; const ext = us.filter((u) => u && /^https?:|^\/_blob\//.test(u) && !G.some((x) => x.src === u)); if (ext.length) ajouterAdresses(ext.map((src) => ({ src })), b.title && b.title !== "Ta galerie" ? b.title : ""); };
  const onSave = (u) => { if (u) versGalerie([u]); onSave0?.(u); };
  const onSaveMany = (us) => { versGalerie(us || []); onSaveMany0?.(us); };
  const galRes = useMemo(() => { const m = gcol.startsWith("@mur:") ? MU.find((x) => "@mur:" + x.id === gcol) : null; const q = gq.trim().toLowerCase();
    const L = m ? m.imgs.map((u) => G.find((x) => x.src === u) || { src: u, t: [] }) : G.filter((x) => (!gcol || (gcol === "@mine" ? !x.prev : (x.t || []).includes(gcol))) && (!q || (x.t || []).some((t) => t.toLowerCase().includes(q))));
    return L.map((x, i) => ({ id: "g" + i + x.src.slice(-12), url: x.src, thumb: x.src, title: (x.t || [])[0] || "" })); }, [G, MU, gcol, gq]);
  const galCols = useMemo(() => { const c = {}; G.forEach((x) => (x.t || []).forEach((t) => { c[t] = (c[t] || 0) + 1; })); return Object.entries(c).sort((a, z) => z[1] - a[1]).map(([t]) => t); }, [G]);
  // Plusieurs images d'un coup (moodboard) : chaque image touchée est cochée, puis « Ajouter N images »
  const [picks, setPicks] = useState([]);
  const pick = (u) => { if (multi) setPicks((p) => (p.includes(u) ? p.filter((x) => x !== u) : [...p, u])); else setUrl(u); };
  const send = async (f) => { if (!f || !/^image\//.test(f.type)) return; setBusy(true); try { const r = await uploadJournalImage(f); if (multi) setPicks((p) => [...p, r.url]); else { setUrl(r.url); onSave(r.url); } } catch (_) { toast.error("Envoi de l'image impossible"); } setBusy(false); };
  // Plusieurs fichiers d'un coup (mode galerie) : ils s'ajoutent à la sélection, le bouton du bas les valide
  const sendMany = async (list) => { const fs = [...(list || [])].filter((x) => /^image\//.test(x.type)); for (const f of fs) await send(f); };
  useEffect(() => {
    const paste = (e) => { const f = [...(e.clipboardData?.files || [])].find((x) => /^image\//.test(x.type)); if (f) { e.preventDefault(); send(f); } };
    window.addEventListener("paste", paste); return () => window.removeEventListener("paste", paste);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const term = encodeURIComponent(b.title);
  const [src, setSrc] = useState(() => src0 || artDefault(b)); const S = ART_SOURCES.find((x) => x.k === src);
  const [sgKind, setSgKind] = useState(wide ? "heroes" : "grids");
  const [sq, setSq] = useState(() => (sq0 != null ? sq0 : sgdbTerm(b))); const [res, setRes] = useState(null); const [games, setGames] = useState(null); const [sBusy, setSBusy] = useState(false); const [sErr, setSErr] = useState("");
  const go = async (game, k = src, kind = sgKind) => {
    if (k === "galerie") { setGames(null); setSErr(""); setRes(null); return; }
    const q = sq.trim(); if (!q) return; setSBusy(true); setSErr(""); setRes(null);
    try {
      if (k === "sgdb") { const r = await atelierApi.sgdbSearch(q, game, kind); setGames(r.games?.length > 1 ? { list: r.games, cur: r.game } : null); setRes((r.items || []).map((a) => ({ id: a.id, url: a.url, thumb: a.thumb, title: a.author ? `par ${a.author}` : "" }))); }
      else { setGames(null); setRes(await ART_SOURCES.find((x) => x.k === k).run(q)); }
    } catch (e) { setSErr(k === "sgdb" ? (e?.response?.status === 404 ? "La recherche SteamGridDB n'est pas encore installée sur le serveur de la Station (backend Emergent)." : e?.response?.data?.detail || "SteamGridDB ne répond pas.") : "Cette source ne répond pas pour l'instant. Essaie une autre source ou les liens ci-dessus."); }
    setSBusy(false);
  };
  useEffect(() => { go(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Échap ferme la fenêtre (règle de toute la Station)
  useEffect(() => { const k = (e) => { if (e.key === "Escape") { e.stopPropagation(); onClose?.(); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, [onClose]);
  const pickSrc = (k) => { setSrc(k); go(undefined, k); };
  return createPortal(
    <div className="ax-fiche-wrap sx-pal" onClick={onClose}>
      <form className="ax-fiche ax-coverdlg" onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); onSave(url.trim()); }} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f && multi) sendMany(e.dataTransfer.files); else if (f) send(f); else { const u = e.dataTransfer.getData("text/uri-list") || e.dataTransfer.getData("text/plain"); if (/^https?:/.test(u)) setUrl(u.trim()); } }} role="dialog" aria-modal="true" aria-label="Artwork">
        <p className="mono ax-fiche-top"><span>ARTWORK</span><button type="button" onClick={onClose} aria-label="Fermer"><IoClose size={15} /></button></p>
        <div className="ax-cd">
          <span className="ax-cd-prev" style={url ? { backgroundImage: `url(${url})` } : undefined}>{!url && <i>Glisse une image ici</i>}</span>
          <div>
            <h3>{b.title}</h3>
            <p className="ab">Choisis une image dans la recherche, colle une adresse ou une image copiée (Ctrl V), glisse-la ici ou envoie un fichier.</p>
            <input className="ax-in" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://… (clic droit sur une image : copier l'adresse)" data-testid="alex-cover-url" />
            <p className="mono ax-cd-l">CHERCHER AILLEURS</p>
            <div className="ax-acts">
              <a className="ax-ghost" href={`https://www.google.com/search?tbm=isch&q=${term}+affiche+poster`} target="_blank" rel="noreferrer"><IoOpenOutline size={14} /> Google Images</a>
              <a className="ax-ghost" href={`https://www.themoviedb.org/search?query=${term}`} target="_blank" rel="noreferrer"><IoOpenOutline size={14} /> TMDB</a>
              <a className="ax-ghost" href={`https://www.steamgriddb.com/search/${sgKind}?term=${term}`} target="_blank" rel="noreferrer"><IoOpenOutline size={14} /> SteamGridDB</a>
              <a className="ax-ghost" href={`https://www.pinterest.com/search/pins/?q=${term}+poster`} target="_blank" rel="noreferrer"><IoOpenOutline size={14} /> Pinterest</a>
              <a className="ax-ghost" href={`https://www.metmuseum.org/art/collection/search?q=${term}&showOnly=openAccess`} target="_blank" rel="noreferrer"><IoOpenOutline size={14} /> The Met (libre)</a>
              <a className="ax-ghost" href={`https://www.rijksmuseum.nl/en/search?q=${term}`} target="_blank" rel="noreferrer"><IoOpenOutline size={14} /> Rijksmuseum</a>
            </div>
          </div>
        </div>
        <div className="ax-sg" data-testid="alex-sgdb">
          <div className="ax-sg-games ax-srcs" role="tablist" aria-label="Source">{ART_SOURCES.map((x) => <button type="button" key={x.k} role="tab" aria-selected={src === x.k} className={src === x.k ? "on" : ""} onClick={() => pickSrc(x.k)} title={x.hint} data-testid={`alex-src-${x.k}`}>{x.label}</button>)}</div>
          <div className="ax-sg-bar">
            <p className="mono ax-cd-l">{S.hint.toUpperCase()}</p>
            {src === "galerie" ? <label className="ax-ytq"><IoSearch size={15} /><input value={gq} onChange={(e) => setGq(e.target.value)} placeholder={S.ph} data-testid="alex-gal-q" /></label>
              : <label className="ax-ytq"><IoSearch size={15} /><input value={sq} onChange={(e) => setSq(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); go(); } }} placeholder={S.ph} data-testid="alex-sgdb-q" /><button type="button" onClick={() => go()} disabled={sBusy}>{sBusy ? "…" : "Chercher"}</button></label>}
          </div>
          {src === "galerie" && <div className="ax-sg-games ax-gal-cols">{[["", "Tout"], ...MU.filter((m) => m.imgs.length).map((m) => ["@mur:" + m.id, "Mur · " + m.nom]), ["@mine", "Mes ajouts"], ...galCols.map((c) => [c, c])].map(([k, l]) => <button type="button" key={k || "tout"} className={gcol === k ? "on" : ""} onClick={() => setGcol(k)}>{l}</button>)}</div>}
          {src === "galerie" && !galRes.length && <p className="ax-empty" style={{ padding: "12px 0" }}>{G.length ? "Rien ici." : "Ta galerie est vide : envoie des fichiers, ou garde des images de SteamGridDB et des autres sources."}</p>}
          {src === "sgdb" && <div className="ax-sg-games ax-sg-kind" role="tablist" aria-label="Format">{[["grids", "Affiches · verticales"], ["heroes", "Bannières · horizontales"]].map(([k, l]) => <button type="button" key={k} role="tab" aria-selected={sgKind === k} className={sgKind === k ? "on" : ""} onClick={() => { setSgKind(k); go(games?.cur, "sgdb", k); }} data-testid={`alex-sgdb-kind-${k}`}>{l}</button>)}</div>}
          {games && <div className="ax-sg-games">{games.list.map((g) => <button type="button" key={g.id} className={g.id === games.cur ? "on" : ""} onClick={() => go(g.id)}>{g.name}</button>)}</div>}
          {sErr && <p className="ax-empty" style={{ padding: "12px 0" }}>{sErr}</p>}
          {!sErr && res && !res.length && <p className="ax-empty" style={{ padding: "12px 0" }}>Rien trouvé. Essaie le titre original ou une autre source.</p>}
          {(src === "galerie" ? galRes : res)?.length > 0 && <div className={"ax-sg-grid" + (multi ? " multi" : "")}>{(src === "galerie" ? galRes : res).map((a) => { const on = multi ? picks.includes(a.url) : url === a.url; return <button type="button" key={a.id} className={on ? "on" : ""} aria-pressed={on} onClick={() => pick(a.url)} onDoubleClick={() => (multi ? null : onSave(a.url))} title={a.title} data-testid={`alex-sgdb-${a.id}`}><img src={a.thumb} alt={a.title || ""} loading="lazy" referrerPolicy="no-referrer" />{multi && on && <em className="mono">{picks.indexOf(a.url) + 1}</em>}</button>; })}</div>}
        </div>
        {/* Toujours visible, même sur téléphone : le bouton qui ajoute l'image choisie (plus besoin de la touche Entrée) */}
        <div className="ax-cd-bar" data-testid="alex-cd-bar">
          {multi
            ? <>{picks.slice(-4).map((u) => <span key={u} className="ax-cd-mini" style={{ backgroundImage: `url(${u})` }} aria-hidden="true" />)}<span className="mono">{busy ? "ENVOI…" : picks.length ? `${picks.length} IMAGE${picks.length > 1 ? "S" : ""} CHOISIE${picks.length > 1 ? "S" : ""}` : "TOUCHE LES IMAGES À AJOUTER"}</span><button className="at-btn" type="button" disabled={!picks.length && !url.trim()} onClick={() => onSaveMany?.([...picks, ...(url.trim() && !picks.includes(url.trim()) ? [url.trim()] : [])])} data-testid="alex-cd-add-many">Ajouter {picks.length > 1 ? `les ${picks.length} images` : "l'image"}</button></>
            : <>{url && <span className="ax-cd-mini" style={{ backgroundImage: `url(${url})` }} aria-hidden="true" />}<span className="mono">{url ? "IMAGE CHOISIE" : "CHOISIS UNE IMAGE"}</span><button className="at-btn" type="submit" disabled={busy || !url.trim()} data-testid="alex-cd-use">{busy ? "Envoi…" : "Utiliser cette image"}</button></>}
        </div>
        <div className="ax-acts">
          {multi
            ? <button type="button" className="at-btn ax-add-now" disabled={busy || (!picks.length && !url.trim())} onClick={() => onSaveMany?.([...picks, ...(url.trim() && !picks.includes(url.trim()) ? [url.trim()] : [])])} data-testid="alex-cd-add-now">{busy ? "Envoi…" : picks.length > 1 ? `Ajouter les ${picks.length} images` : "Ajouter"}</button>
            : <button type="button" className="at-btn ax-add-now" disabled={busy || !url.trim()} onClick={() => onSave(url.trim())} data-testid="alex-cd-add-now">{busy ? "Envoi…" : "Ajouter"}</button>}
          <label className="ax-ghost"><IoCloudUploadOutline size={15} /> {multi ? "Envoyer des fichiers" : "Envoyer un fichier"}<input type="file" accept="image/*" multiple={multi} hidden onChange={(e) => { const fl = e.target.files; if (multi) sendMany(fl); else send(fl?.[0]); e.target.value = ""; }} /></label>
          {current && <button type="button" className="ax-ghost" onClick={() => onSave("")} data-testid="alex-cover-remove"><IoTrashOutline size={15} /> Retirer l'artwork</button>}
          {def && current !== def && <button type="button" className="ax-ghost" onClick={() => onSave(null)} data-testid="alex-cover-default"><IoArrowUndo size={15} /> Artwork d'origine</button>}
        </div>
      </form>
    </div>,
    root || document.querySelector(".at-root") || document.body
  );
}


// partagés avec la page de la bibliothèque
export { NOTEK, Grid, LS, NOEDITS, Room, asPaste, bodyEdit, imgSet, imgMode, imgDel, bookNotes, bookToHtml, clean, errText, fmtOf, hue, itemToBook, itemToBookRaw, normT, notesItemOf, notesOf, read, splitSrc, volLook, write, ytDel, ytIns, ytSwap };
