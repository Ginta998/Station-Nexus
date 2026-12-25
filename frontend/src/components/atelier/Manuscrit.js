import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import {
  IoAdd, IoArrowBack, IoBookOutline, IoChevronBack, IoChevronDown, IoChevronForward, IoChevronUp, IoClose, IoCreateOutline, IoEyeOutline, IoImageOutline,
  IoListOutline, IoSquareOutline, IoLogoYoutube, IoMusicalNotesOutline, IoPlaySkipBackOutline, IoScanOutline, IoShareOutline, IoTextOutline, IoTrashOutline, IoDocumentTextOutline,
  IoCheckmark, IoDocumentOutline, IoChatbubblesOutline, IoArrowUndo, IoArrowRedo, IoSparklesOutline, IoSwapHorizontal, IoRainyOutline, IoFlameOutline, IoCloudyOutline, IoColorPaletteOutline,
  IoCloudUploadOutline, IoPeopleOutline, IoDownloadOutline } from "react-icons/io5";
import { Reader, Rail, CoverDialog, ReaderMusic, JaquetteFields, JaqPreview, Face, jaqClean, htmlToAlexBlocks, useSpineFont } from "@/components/atelier/AlexCore";
import { labConfirm, labPrompt } from "@/components/atelier/LabDialog";
import { showMenu } from "@/components/atelier/ContextMenu";
import { JAQ_PRESETS, RELIURES, CODEX_TEX, COUVS, cxTex, cxFam } from "@/lib/jaquette";
import { THEMES as LOOKS, THEME_INFO as LOOK_INFO, lookFrom, WEB_FONTS, fontHref } from "@/data/alexandrie/looks";
import { STRUCTURES, cleanHtml, fmtN, textToHtml, toBook, today, uid, words } from "@/lib/manuscrit";
import { createWriter, makeSound, typoFr } from "@/lib/ecriture";
import { ambiance, AMBIANCES } from "@/lib/ambiance";
import { uploadJournalImage, betaRead, betaPost, uploadAsset, listAssets, assetUrl, listAmbiences, ambienceUrl, getCreationFull, updateCreation } from "@/lib/api";
import { YtSearchBox } from "@/components/RichTextEditor";
import { useMusiqueLecture } from "@/components/nexus/WorkReader";
import { useCouche } from "@/lib/couches";
import { atelierApi } from "@/lib/atelier";
import { RetoursPanel } from "@/components/atelier/ManuscritBeta";
import { Immersion } from "@/components/atelier/ManuscritFocus";
import { FichesPanel, VersionsScene, Comparaison } from "@/components/atelier/ManuscritFiches";
import { epubLivre, docxLivre, telecharger } from "@/lib/exportLivre";
import { RatingFields, RatingBadge } from "@/components/Classement";
import { askPublish } from "@/components/atelier/StationLink";
import { PrintStudio } from "@/components/atelier/ManuscritPrint";
import { PRINT_FORMATS, DEF_PRINT, fmtOfPrint, marginsFor, printHtml } from "@/lib/impression";
import { SC_EL, SC_KEYS, NEXT_ON_ENTER, NEXT_ON_TAB, PAGE_SIZES, SC_MARGINS, LANGS, pasteScript, cleanScript, scriptOutline, markContinued, toFountain, scriptPrintCss, charName } from "@/lib/scenario";
import Box3D from "@/components/nexus/Box3D";
import { Etui3D } from "@/components/atelier/AlexEdition";
import "@/components/nexus/launch.css";
import "@/components/atelier/manuscrit.css";
import { urlIci } from "@/lib/station";
// l'objet choisi dans l'atelier du livre, recopié sur la création de la Station (la même jaquette partout)
export async function objetVersStation(cid, jaq, M) { const full = await getCreationFull(cid);
  // l'atelier du livre ne remplace jamais un objet qui n'est pas un livre (une cassette, un disque) : c'est à l'auteur de le décider
  const f = (full.jaquette || {}).format || full.object_format || ""; if (f && !["livre", "codex"].includes(f)) return null;
  // l'intérieur aussi (papier, encre, cœur et liseré du Codex) : la Station lit le livre comme l'Atelier le montre
  const interieur = M ? { look: paperSpec(M) || null, cxInt: M.paper?.cxPage || M.paper?.cxTint ? { cxPage: M.paper.cxPage || "", cxTint: M.paper.cxTint || "" } : null } : full.reader_interieur;
  return updateCreation(cid, { ...full, jaquette: { ...jaq }, ...(interieur ? { reader_interieur: interieur } : {}) }, true); }

// ============ MANUSCRIT — écrire un livre ============
// Un manuscrit est un livre d'Alexandrie qu'on écrit : sa jaquette, sa reliure (ou un Codex), son papier.
// On écrit directement dans ses pages (la page tourne toute seule), en continu (Fluide), ou en session Immersion : la feuille et le texte, rien d'autre.
// Les chapitres sont des onglets au bord des pages ; « Lire » ouvre le livre comme le verront les lecteurs.

const FONTS_ID = "ms-fonts";
function useFonts() {
  useEffect(() => { if (document.getElementById(FONTS_ID)) return; const l = document.createElement("link"); l.id = FONTS_ID; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Spectral:ital,wght@0,400;0,600;1,400&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;1,7..72,400&family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=Special+Elite&display=swap"; document.head.appendChild(l); }, []);
}
const TFONTS = { livre: ["Celle du livre", "La police de lecture de son intérieur", ""], literata: ["Littéraire", "Literata, faite pour les longs textes", '"Literata",Georgia,serif'], garamond: ["Garamond", "Le classique des romans", '"EB Garamond",Garamond,Georgia,serif'], moderne: ["Moderne", "Sans empattement, nette", "Inter,system-ui,sans-serif"], machine: ["Machine à écrire", "Chaque lettre frappée", '"Courier Prime","Special Elite",monospace'] };
const MODES = [["livre", "Livre", "Les pages tournent toutes seules"], ["fluide", "Fluide", "Le texte continue, sans pages, comme un document"]];
const FOCUS = [["immersion", "Immersion", "Une session : ta feuille, ton texte, rien d’autre"]];
// une petite icône par façon d'écrire (dessinée ici, au trait, couleur du texte)
// Immersion : une porte ouverte sur un espace blanc sans fin, où le temps passe autrement
const MODE_ICO = {
  livre: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d="M3 5.5c3-1 6-1 9 1v13c-3-2-6-2-9-1z" /><path d="M12 6.5c2.2-1.5 4.6-2 7-1.6" /><path d="M12 19.5c2.6-1.8 5.4-2.1 9-1V5.5c-.7-.2-1.3-.4-2-.5" /><path d="M14.5 5.2c1.6 2.4 2.4 5.6 2.2 9.8" opacity=".55" /></svg>,
  fluide: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M3 7c2.5-2 5-2 7.5 0s5 2 7.5 0c1-.8 2-1.2 3-1.3" /><path d="M3 12.5c2.5-2 5-2 7.5 0s5 2 7.5 0c1-.8 2-1.2 3-1.3" /><path d="M3 18c2.5-2 5-2 7.5 0 1.6 1.3 3.2 1.8 4.8 1.4" /></svg>,
  immersion: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d="M6 21V3h11v18" /><path d="M6 3l6.5 2.6v17.2L6 21" fill="currentColor" fillOpacity=".22" /><path d="M2 21h20" /><path d="M17 21l4.5 1.5M17 9.5h2.5M17 14h3.5" opacity=".55" /></svg>,
};
// le registre des immersions : date, durée (secondes), mots
const dureeTxt = (sec) => { const m = Math.round((sec || 0) / 60); if (m < 1) return "< 1 min"; if (m < 60) return m + " min"; const h = Math.floor(m / 60), r = m % 60; return h + " h" + (r ? " " + String(r).padStart(2, "0") : ""); };
const motsTxt = (n) => (n || 0).toLocaleString("fr-FR") + " mot" + ((n || 0) > 1 ? "s" : "");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ytId = (u) => (String(u || "").match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/) || [])[1] || null;
const DEF_TEXT = { size: 19, font: "livre", lh: 1.6, align: "justify", indent: true, typing: true };

/* ---------- Le stockage : l'Atelier (pour de vrai) ou la mémoire (l'essai, rien n'est gardé) ---------- */
export function useAtelierStore(at) {
  const all = at.allItems || at.items;
  const list = useMemo(() => (at.items || []).filter((i) => i.kind === "document" && i.fields?.manuscrit).sort((a, b) => String(b.updated_at || "").localeCompare(String(a.updated_at || ""))), [at.items]);
  const scenes = useMemo(() => new Map((all || []).filter((i) => i.kind === "scene" && i.fields?.ms).map((i) => [i.id, i])), [all]);
  return {
    list, scenes, universes: at.universes || [],
    async createMs({ title, goal, daily, universe_id, jaq, look, paper, lines, kind, script, first }) {
      const st = first ? { plan: [["ch", first.chapter], ["sc", first.scene]] } : STRUCTURES[0];
      const ms = await at.createItem({ kind: "document", title, universe_id: universe_id || null, fields: { manuscrit: { v: 2, kind: kind || "livre", script: script || undefined, plan: [], goal, daily, stats: {}, hue: Math.floor(Math.random() * 360), jaq: jaq || null, look: look || "", paper: paper || {}, lines: lines || "", vlabel: "V1" } } });
      const plan = [];
      for (const [t, x] of st.plan) {
        if (t === "sc") { const sc = await at.createItem({ kind: "scene", title: x, content: first?.content || "<p></p>", universe_id: universe_id || null, fields: { ms: ms.id } }); plan.push({ id: sc.id, type: "scene", title: x, status: "idee" }); }
        else plan.push({ id: uid(), type: t === "part" ? "part" : "chapter", title: x });
      }
      return at.saveItem({ ...ms, fields: { ...ms.fields, manuscrit: { ...ms.fields.manuscrit, plan } } });
    },
    saveMs: (ms) => at.saveItem(ms),
    naitre: (ms) => import("@/lib/oeuvreManuscrit").then((m) => m.donnerPage(at, ms)).catch(() => {}), // sa page, en brouillon ; si elle manque, Publier la prépare à l'ouverture
    async removeMs(ms) { for (const n of ms.fields.manuscrit.plan || []) if (n.type === "scene" && scenes.has(n.id)) await at.removeItem(n.id); await at.removeItem(ms.id); },
    createScene: (ms, title, content = "<p></p>") => at.createItem({ kind: "scene", title, content, universe_id: ms.universe_id || null, fields: { ms: ms.id } }),
    // une nouvelle version : le manuscrit entier recopié (ses scènes comprises), rangé avec les autres versions
    async duplicateMs(ms, vlabel) {
      const M = ms.fields.manuscrit; const group = M.vgroup || ms.id;
      const copy = await at.createItem({ kind: "document", title: ms.title, universe_id: ms.universe_id || null, fields: { ...ms.fields, manuscrit: { ...M, plan: [], vgroup: group, vlabel, stats: {}, last: null, out: null } } });
      const plan = [];
      for (const n of M.plan || []) { if (n.type !== "scene") { plan.push({ ...n }); continue; } const sc = scenes.get(n.id); const c = await at.createItem({ kind: "scene", title: sc?.title || n.title, content: sc?.content || "<p></p>", universe_id: ms.universe_id || null, fields: { ms: copy.id } }); plan.push({ ...n, id: c.id }); }
      if (!M.vgroup) await at.saveItem({ ...ms, fields: { ...ms.fields, manuscrit: { ...M, vgroup: group, vlabel: M.vlabel || "V1" } } });
      return at.saveItem({ ...copy, fields: { ...copy.fields, manuscrit: { ...copy.fields.manuscrit, plan } } });
    },
    saveScene: (sc) => at.saveItem(sc),
    removeScene: (sc) => at.removeItem(sc.id),
    // les fiches en marge : celles du livre (toutes ses versions) et les personnages et lieux de son univers
    fiches: (ms) => { const g = ms.fields.manuscrit.vgroup || ms.id; return (all || []).filter((i) => !i.fields?.template && (i.fields?.ms_livre === g ? ["character", "place", "note"].includes(i.kind) : ms.universe_id && i.universe_id === ms.universe_id && ["character", "place"].includes(i.kind))).sort((a, b) => String(a.title || "").localeCompare(String(b.title || ""), "fr")); },
    createFiche: (ms, { kind, title, content }) => at.createItem({ kind, title, content, universe_id: ms.universe_id || null, fields: { ms_livre: ms.fields.manuscrit.vgroup || ms.id } }),
    saveFiche: (it) => at.saveItem(it),
    upload: async (file) => (await uploadJournalImage(file)).url,
    // l'historique automatique du Drive : une copie de chaque scène toutes les 5 minutes d'écriture, restaurable
    hist: {
      list: (id) => atelierApi.versions(id),
      restore: async (id, vid) => { const doc = await atelierApi.restore(id, vid); await at.saveItem(doc); return doc; },
    },
    // la bêta-lecture : des lecteurs invités par lien privé, leurs retours (le serveur garde tout)
    beta: {
      list: (ms) => atelierApi.betaList(ms.id), invite: (ms, name) => atelierApi.betaInvite(ms.id, name), revoke: (ms, id) => atelierApi.betaRevoke(ms.id, id),
      setRetour: (ms, id, st) => atelierApi.retourSet(ms.id, id, st), delRetour: (ms, id) => atelierApi.retourDel(ms.id, id),
      read: (token) => betaRead(token), post: (token, body) => betaPost(token, body), link: (token) => `${urlIci()}/beta/${token}`,
    },
  };
}
export function useMemoryStore(seed) {
  const [state, setState] = useState(() => seed());
  const ref = useRef(state); ref.current = state;
  const betaR = useRef({ invites: [], retours: [] }); // l'essai : la bêta-lecture se simule ici, rien ne part
  const hex = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => x.toString(16).padStart(2, "0")).join("");
  const put = (fn) => setState((s) => { const n = fn(s); ref.current = n; return n; });
  return {
    list: state.list, scenes: state.scenes, universes: [], demo: true,
    async createMs({ title, goal, daily, jaq, look, paper, lines, kind, script, first }) {
      const st = first ? { plan: [["ch", first.chapter], ["sc", first.scene]] } : STRUCTURES[0]; const sc = new Map(ref.current.scenes); const plan = [];
      for (const [t, x] of st.plan) { if (t === "sc") { const id = uid(); sc.set(id, { id, kind: "scene", title: x, content: first?.content || "<p></p>", fields: { ms: "" } }); plan.push({ id, type: "scene", title: x, status: "idee" }); } else plan.push({ id: uid(), type: t === "part" ? "part" : "chapter", title: x }); }
      const ms = { id: uid(), kind: "document", title, updated_at: new Date().toISOString(), fields: { manuscrit: { v: 2, kind: kind || "livre", script: script || undefined, plan, goal, daily, stats: {}, hue: 200, jaq: jaq || null, look: look || "", paper: paper || {}, lines: lines || "", vlabel: "V1" } } };
      put((s) => ({ ...s, list: [ms, ...s.list], scenes: sc })); return ms;
    },
    async saveMs(ms) { const m = { ...ms, updated_at: new Date().toISOString() }; put((s) => ({ ...s, list: s.list.map((x) => (x.id === m.id ? m : x)) })); return m; },
    async duplicateMs(ms, vlabel) {
      const M = ms.fields.manuscrit; const group = M.vgroup || ms.id; const sc = new Map(ref.current.scenes); const id = uid();
      const plan = (M.plan || []).map((n) => { if (n.type !== "scene") return { ...n }; const nid = uid(); const o = sc.get(n.id); sc.set(nid, { id: nid, kind: "scene", title: o?.title || n.title, content: o?.content || "<p></p>", fields: { ms: id } }); return { ...n, id: nid }; });
      const copy = { ...ms, id, updated_at: new Date().toISOString(), fields: { ...ms.fields, manuscrit: { ...M, plan, vgroup: group, vlabel, stats: {}, last: null, out: null } } };
      put((s) => ({ ...s, scenes: sc, list: [copy, ...s.list.map((x) => (x.id === ms.id ? { ...x, fields: { ...x.fields, manuscrit: { ...x.fields.manuscrit, vgroup: group, vlabel: x.fields.manuscrit.vlabel || "V1" } } } : x))] })); return copy;
    },
    async removeMs(ms) { put((s) => ({ ...s, list: s.list.filter((x) => x.id !== ms.id) })); },
    async createScene(ms, title, content = "<p></p>") { const sc = { id: uid(), kind: "scene", title, content, fields: { ms: ms.id } }; put((s) => { const m = new Map(s.scenes); m.set(sc.id, sc); return { ...s, scenes: m }; }); return sc; },
    async saveScene(sc) { put((s) => { const m = new Map(s.scenes); m.set(sc.id, sc); return { ...s, scenes: m }; }); return sc; },
    async removeScene(sc) { put((s) => { const m = new Map(s.scenes); m.delete(sc.id); return { ...s, scenes: m }; }); },
    fiches: (ms) => { const g = ms.fields.manuscrit.vgroup || ms.id; return (ref.current.fiches || []).filter((f) => f.fields.ms_livre === g); },
    async createFiche(ms, { kind, title, content }) { const f = { id: uid(), kind, title, content, fields: { ms_livre: ms.fields.manuscrit.vgroup || ms.id } }; put((s) => ({ ...s, fiches: [...(s.fiches || []), f] })); return f; },
    async saveFiche(f) { put((s) => ({ ...s, fiches: (s.fiches || []).map((x) => (x.id === f.id ? f : x)) })); return f; },
    beta: {
      async list(ms) { const B = betaR.current; return { invites: B.invites.filter((i) => i.ms_id === ms.id), retours: B.retours.filter((r) => r.ms_id === ms.id) }; },
      async invite(ms, name) { const i = { id: uid(), ms_id: ms.id, name: String(name).slice(0, 60), token: hex(), created: new Date().toISOString(), revoked: false, seen: "" }; betaR.current.invites.unshift(i); return i; },
      async revoke(ms, id) { const i = betaR.current.invites.find((x) => x.id === id); if (i) i.revoked = true; },
      async setRetour(ms, id, st) { const r = betaR.current.retours.find((x) => x.id === id); if (r) r.status = st; },
      async delRetour(ms, id) { betaR.current.retours = betaR.current.retours.filter((x) => x.id !== id); },
      async read(token) { const i = betaR.current.invites.find((x) => x.token === token && !x.revoked); if (!i) throw new Error("Ce lien n'est plus actif"); const ms = ref.current.list.find((m) => m.id === i.ms_id); if (!ms) throw new Error("Ce lien n'est plus actif"); i.seen = new Date().toISOString(); const M = ms.fields.manuscrit;
        return { title: ms.title, reader: i.name, kind: M.kind || "livre", version: M.vlabel || "V1", author: M.author || M.script?.author || "", chapters: M.kind === "scenario" ? chaptersOf(normPlan(M.plan)).map((c) => ({ title: "", html: c.scenes.map((n) => ref.current.scenes.get(n.id)?.content || "").join("") })) : printChapters(ms, ref.current.scenes) }; },
      async post(token, body) { const i = betaR.current.invites.find((x) => x.token === token && !x.revoked); if (!i) throw new Error("Ce lien n'est plus actif"); const ms = ref.current.list.find((m) => m.id === i.ms_id);
        const r = { id: uid(), ms_id: i.ms_id, invite_id: i.id, who: i.name, kind: ["note", "aime", "question", "chapitre"].includes(body.kind) ? body.kind : "note", ci: Math.max(0, Number(body.ci) || 0), quote: String(body.quote || "").slice(0, 400), text: String(body.text || "").slice(0, 2000), status: "a_traiter", at: new Date().toISOString(), version: ms?.fields.manuscrit.vlabel || "V1" };
        betaR.current.retours.unshift(r); return r; },
      link: (token) => `https://ta-station.fr/beta/${token}`,
    },
    // l'essai n'envoie rien : l'image reste dans la page (réduite, pour rester légère)
    upload: (file) => new Promise((res, rej) => { const u = URL.createObjectURL(file); const im = new Image(); im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)); const c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL("image/jpeg", 0.85)); }; im.onerror = rej; im.src = u; }),
  };
}

/* ---------- Le livre d'un manuscrit (pour l'étagère et la lecture) ---------- */
const msWords = (ms, scenes) => (ms.fields.manuscrit.plan || []).reduce((a, n) => a + (n.type === "scene" ? words(scenes.get(n.id)?.content) : 0), 0);
export function msBook(ms, scenes) {
  const M = ms.fields.manuscrit; const jaq = M.jaq || {};
  // un manuscrit en cours n'est pas « à compléter » : c'est un livre qui s'écrit
  return { id: "ms:" + ms.id, msId: ms.id, mine: true, title: ms.title || "Sans titre", sub: M.sub || "", author: M.author || "", room: "atelier", roomLabel: "Manuscrit", type: "recit", cote: "MS", house: "STATION NEXUS", kind: (M.genre || "Roman").toUpperCase(),
    n: msWords(ms, scenes), words: Math.max(2001, msWords(ms, scenes)), rating: M.rating || "", ratingBlur: !!M.ratingBlur, rating_topics: M.ratingTopics || [], format: jaq.format === "codex" ? "codex" : "livre", spine: jaq, color: M.hue ?? 12, ...(paperSpec(M) ? { look: paperSpec(M) } : {}), ...(jaq.format === "codex" && (M.paper?.cxPage || M.paper?.cxTint) ? { cxInt: { cxPage: M.paper.cxPage, cxTint: M.paper.cxTint } } : {}) };
}
// une vidéo posée dans le texte devient un lien que le lecteur d'Alexandrie sait lire
const forReader = (html) => String(html || "").replace(/<figure[^>]*data-yt="([\w-]{11})"[^>]*>[\s\S]*?(?:<figcaption>([\s\S]*?)<\/figcaption>)?[\s\S]*?<\/figure>/g, (m, id, cap) => `<p><a href="https://youtu.be/${id}">https://youtu.be/${id}</a> ${cap || ""}</p>`);
const readBook = (ms, scenes, cover) => { const sc = new Map([...scenes].map(([k, v]) => [k, { ...v, content: forReader(v.content) }])); const b = toBook(ms, sc, htmlToAlexBlocks); const base = msBook(ms, scenes); return { ...b, words: Math.max(2001, b.words || 0), rating: base.rating, ratingBlur: base.ratingBlur, id: base.id, format: base.format, spine: base.spine, look: base.look, coverUrl: cover }; };

// les chapitres tels qu'ils seront imprimés (le texte des scènes, avec ✦ entre deux scènes)
export function printChapters(ms, scenes) { return chaptersOf(normPlan(ms.fields.manuscrit.plan)).map((c) => ({ title: c.node.title || "", html: c.scenes.map((n) => cleanHtml(scenes.get(n.id)?.content || "")).filter((h) => h.replace(/<[^>]+>/g, "").trim() || /<img/.test(h)).join('<p class="ms-sep">✦</p>') })); }

/* ---------- L'artefact ---------- */
export default function ManuscritView({ at, radio, startId = null, startCh = null }) {
  const store = useAtelierStore(at);
  return <ManuscritStudio key={(startId || "") + (startCh || "")} store={store} radio={radio} startId={startId} startCh={startCh} />;
}

// onExit : ouvert depuis la page d'une œuvre, par-dessus elle. « Retour » y ramène (pas d'étagère, pas de splash).
export function ManuscritStudio({ store, radio = null, startId = null, startCh = null, onExit = null }) {
  useFonts();
  const [openId, setOpenId] = useState(startId); const [readId, setReadId] = useState(null);
  const ms = store.list.find((m) => m.id === openId) || null;
  useEffect(() => { if (openId && !ms && !onExit) setOpenId(null); }, [openId, ms, onExit]);
  const reading = store.list.find((m) => m.id === readId) || null;
  const book = useMemo(() => (reading ? readBook(reading, store.scenes, reading.fields.manuscrit.cover) : null), [reading]); // eslint-disable-line react-hooks/exhaustive-deps
  // les repères musique : un toucher les lance, en écrivant comme en lisant ; la barre se réduit dans le haut
  const mus = useMusiqueLecture({ radio });
  // ouvert par-dessus une œuvre : la lecture est une couche (le geste retour la ferme, sans quitter le Manuscrit)
  useCouche(!!book && !!onExit, () => setReadId(null));
  return (
    <>
      {mus.engine}
      {ms ? <Writer key={ms.id} store={store} ms={ms} startCh={ms.id === startId ? startCh : null} radio={radio} hidden={!!book} onBack={() => (onExit ? onExit() : setOpenId(null))} onRead={() => setReadId(ms.id)} onSwitch={setOpenId} exitLabel={onExit ? "Revenir à la page de l'œuvre" : ""} musique={book ? null : mus} />
        : onExit ? null : <Shelf store={store} onOpen={setOpenId} onRead={setReadId} />}
      {book && <Reader key={book.id} book={book} at={null} radio={radio} cover={book.coverUrl} backLabel="Revenir au manuscrit" onClose={() => setReadId(null)} onCue={mus.onCue} cueOn={mus.cueOn} musicBar={mus.musicBar} musicMini={mus.musicMini} />}
    </>
  );
}

/* ---------- L'étagère : des livres, comme dans Alexandrie ---------- */
// les versions d'un même manuscrit (V1, V2…) ne font qu'un livre sur l'étagère : la plus récente
export function versionsOf(list, ms) { const g = ms.fields.manuscrit.vgroup; return g ? list.filter((m) => (m.fields.manuscrit.vgroup || m.id) === g).sort((a, b) => String(a.fields.manuscrit.vlabel || "").localeCompare(String(b.fields.manuscrit.vlabel || ""), "fr", { numeric: true })) : [ms]; }
function Shelf({ store, onOpen, onRead }) {
  const [neu, setNeu] = useState(null); const [relier, setRelier] = useState(null); const [print, setPrint] = useState(null);
  useEffect(() => { const f = (e) => setNeu({ k: e.detail === "scenario" ? "scenario" : "livre", direct: true }); window.addEventListener("nx-ms-nouveau", f); return () => window.removeEventListener("nx-ms-nouveau", f); }, []); // « Créer » de Nexus OS
  const heads = useMemo(() => { const seen = new Map(); for (const m of store.list) { const g = m.fields.manuscrit.vgroup || m.id; const cur = seen.get(g); if (!cur || String(m.updated_at || "") > String(cur.updated_at || "")) seen.set(g, m); } return [...seen.values()]; }, [store.list]);
  const books = useMemo(() => heads.map((m) => msBook(m, store.scenes)), [heads, store.scenes]);
  const covers = useMemo(() => Object.fromEntries(heads.map((m) => ["ms:" + m.id, m.fields.manuscrit.cover || ""])), [heads]);
  const isSc = (b) => store.list.find((m) => m.id === b.msId)?.fields.manuscrit.kind === "scenario";
  const livres = books.filter((b) => !isSc(b)); const scens = books.filter(isSc);
  const [sel, setSel] = useState(() => books[0]?.id || null);
  const b = books.find((x) => x.id === sel) || books[0] || null; const ms = b ? store.list.find((m) => m.id === b.msId) : null;
  const del = async () => { if (!ms) return; const vs = versionsOf(store.list, ms); if (!(await labConfirm(vs.length > 1 ? `Supprimer « ${ms.title} » et ses ${vs.length} versions ?` : `Supprimer « ${ms.title} » et ses ${fmtN(b.n)} mots ?`))) return; for (const v of vs) await store.removeMs(v); setSel(null); toast("Manuscrit supprimé"); };
  const M = ms?.fields.manuscrit; const sc = M?.kind === "scenario"; const chs = M ? (M.plan || []).filter((x) => x.type === "chapter") : []; const pub = chs.filter((c) => c.published).length;
  const vs = ms ? versionsOf(store.list, ms) : [];
  const rail = (code, label, list, kanji) => <Rail code={code} label={label} list={list} upFrom={list.length} selId={b?.id} onSel={setSel} covers={covers} wish={[]} kanji={kanji} onOpen={(x) => onOpen(x.msId)} />;
  return (
    <section className="at-view ax-view msx-shelf" data-testid="ms-shelf">
      <header className="ax-top msx-shead">
        <div className="ax-top-t">
          <p className="at-eyebrow mono">// MANUSCRIT · {livres.length} LIVRE{livres.length > 1 ? "S" : ""}{scens.length ? ` · ${scens.length} SCÉNARIO${scens.length > 1 ? "S" : ""}` : ""}</p>
          <h1>Tes manuscrits</h1>
        </div>
        <button className="msx-pri" onClick={() => setNeu("livre")} data-testid="ms-new"><IoAdd size={16} /> Nouveau manuscrit</button>
      </header>
      {!books.length && <div className="msx-portes msb-pick" data-testid="ms-portes">
        <button onClick={() => setNeu({ k: "livre", direct: true })} data-testid="ms-porte-livre"><span className="msb-obj"><span className="nx-ov-obj msb-pick3" style={{ "--rx": "-8deg", "--ry": "24deg" }}><Box3D b={{ id: "ms:porte", title: "Ton livre", sub: "", author: "", room: "atelier", roomLabel: "Manuscrit", mine: true, kind: "ROMAN", spine: { ...DEF_JAQ } }} /></span></span><span className="msb-pt"><b>Un livre</b><small>Roman, nouvelle, essai, poésie</small></span></button>
        <button onClick={() => setNeu({ k: "scenario", direct: true })} data-testid="ms-porte-scenario"><span className="msb-obj"><span className="msb-scv"><ScriptCover title="Ton scénario" S={DEF_SCRIPT} sheet={DEF_SHEET} date={frDate()} /></span></span><span className="msb-pt"><b>Un scénario</b><small>Film, série, court métrage</small></span></button>
      </div>}
      {livres.length > 0 && <>{scens.length > 0 && <p className="mono msx-sect">LIVRES</p>}{rail("MS", "EN COURS D'ÉCRITURE", livres, "")}</>}
      {scens.length > 0 && <><p className="mono msx-sect" data-testid="ms-sect-scenarios">SCÉNARIOS</p>
        <div className="msx-scrow">{scens.map((x) => { const m = store.list.find((y) => y.id === x.msId); const MM = m.fields.manuscrit; return (
          <button key={x.id} className={"msx-scit" + (b?.id === x.id ? " on" : "")} onClick={() => (b?.id === x.id ? onOpen(m.id) : setSel(x.id))} aria-label={`${m.title} : ${b?.id === x.id ? "écrire" : "choisir"}`} data-testid={`ms-sc-${m.id}`}>
            <ScriptCover title={m.title} S={{ ...DEF_SCRIPT, ...(MM.script || {}) }} sheet={MM.sheet} vlabel={MM.vlabel} date={frDate(m.updated_at)} />
          </button>); })}</div></>}
      {ms && (
        <div className="msx-notice" data-testid="ms-notice">
          <div className="msx-nb">
            <p className="mono msx-k">{sc ? "SCÉNARIO" : b.format === "codex" ? "CODEX" : "LIVRE"} · {sc ? "" : `${chs.length} ${uniteDe(M).Mot.toUpperCase()}${chs.length > 1 ? "S" : ""} · `}{fmtN(b.n)} MOTS{vs.length > 1 ? ` · ${M.vlabel || "V1"} SUR ${vs.length} VERSIONS` : ""}{M.out ? " · SORTI" : pub && !sc ? ` · ${pub} PUBLIÉ${pub > 1 ? "S" : ""}` : ""}</p>
            <h2>{ms.title}</h2>
            {M.goal && !sc ? <p className="msx-prog"><i style={{ width: Math.min(100, (b.n / M.goal) * 100) + "%" }} /><em className="mono">{Math.round(Math.min(100, (b.n / M.goal) * 100))} % DE {fmtN(M.goal)} MOTS</em></p> : null}
            {vs.length > 1 && <div className="msx-vers">{vs.map((v) => <button key={v.id} className={v.id === ms.id ? "on" : ""} onClick={() => onOpen(v.id)} title={`Ouvrir ${v.fields.manuscrit.vlabel}`}>{v.fields.manuscrit.vlabel || "V1"}</button>)}</div>}
            <div className="msx-acts">
              <button className="msx-pri" onClick={() => onOpen(ms.id)} data-testid="ms-write"><IoCreateOutline size={16} /> Écrire</button>
              {!sc && <button className="ax-ghost" onClick={() => onRead(ms.id)}><IoBookOutline size={15} /> Lire</button>}
              <button className="ax-ghost" onClick={() => setRelier(ms)} data-testid="ms-relier"><IoColorPaletteOutline size={15} /> {sc ? "La page de titre" : "Relier : livre et papier"}</button>
              {!sc && <button className="ax-ghost" onClick={() => setPrint(ms)} data-testid="ms-print-open"><IoBookOutline size={15} /> Le livre imprimé</button>}
              <button className="ax-ghost" onClick={del}><IoTrashOutline size={15} /> Supprimer</button>
            </div>
          </div>
        </div>
      )}
      {neu && <BookAtelier store={store} kind0={neu.k || neu} direct={!!neu.direct} onClose={() => setNeu(null)} onDone={(m) => { setNeu(null); onOpen(m.id); }} />}
      {relier && <BookAtelier store={store} ms={relier} onClose={() => setRelier(null)} onDone={() => setRelier(null)} />}
      {print && <PrintStudio ms={print} chapters={printChapters(print, store.scenes)} saveMs={(o) => store.saveMs({ ...print, fields: { ...print.fields, manuscrit: { ...print.fields.manuscrit, ...o } } })} onClose={() => setPrint(null)} />}
    </section>
  );
}

/* ---------- Le papier : tout ce qu'on a (couleurs, textures d'Alexandrie, âge, réglure, identités) ---------- */
export const PTONES = [["blanc", "Blanc", "#fbfaf6"], ["creme", "Crème", "#f3ecdd"], ["ivoire", "Ivoire", "#efe6cf"], ["vieilli", "Vieilli", "#ead9b8"], ["sepia", "Sépia", "#e3cfa8"], ["kraft", "Kraft", "#c9a77c"],
  ["gris", "Gris perle", "#dcd9d2"], ["bleu", "Bleuté", "#e3e9ee"], ["rose", "Rosé", "#f1e2dc"], ["vert", "Vert d'eau", "#e2e8da"], ["ardoise", "Ardoise", "#2b2f35"], ["nuit", "Encre de nuit", "#16130f"], ["noir", "Noir", "#1c1b1d"]];
export const PTEX = [["plain", "Lisse"], ["grain", "Grain"], ["laid", "Vergé"], ["fiber", "Fibres"], ["canvas", "Toile"], ["washi", "Washi"], ["frost", "Glacé"], ["watercolor", "Aquarelle"], ["sand", "Sable"], ["news", "Journal"],
  ["fog", "Brume"], ["vignette", "Bords sombres"], ["candle", "Bougie"], ["film", "Pellicule"], ["screen", "Trame"], ["scan", "Écran"], ["stars", "Étoiles"], ["nebula", "Nébuleuse"], ["deco", "Art déco"], ["rig", "Plaque"], ["circle", "Cercle"]];
export const PAGES_AGE = [[0, "Neuf"], [1, "Un peu jauni"], [2, "Ancien"]];
const lumOf = (h) => { const n = parseInt(String(h).slice(1), 16); return ((n >> 16 & 255) * 0.299 + (n >> 8 & 255) * 0.587 + (n & 255) * 0.114) / 255; };
const mix = (h, k) => { const n = parseInt(String(h).slice(1), 16); const f = (v) => Math.round(Math.max(0, Math.min(255, k < 0 ? v * (1 + k) : v + (255 - v) * k))).toString(16).padStart(2, "0"); return "#" + f(n >> 16 & 255) + f(n >> 8 & 255) + f(n & 255); };
// l'identité de la page (celle du lecteur d'Alexandrie) : une identité choisie, retouchée par le papier
export function paperSpec(M) {
  const P = M.paper || {}; const over = {}; const t = PTONES.find((x) => x[0] === P.tone);
  if (t) { const dark = lumOf(t[2]) < 0.4; Object.assign(over, { p: t[2], p2: mix(t[2], dark ? 0.06 : -0.06), p3: mix(t[2], dark ? 0.12 : -0.15), ink: dark ? "#ece6d9" : "#211c15", ink2: dark ? "#a9a294" : "#6a5f4e" }); }
  if (P.tex) over.tex = P.tex;
  if (!M.look && !Object.keys(over).length) return null;
  if (!M.look) Object.assign(over, { d: "Cormorant Garamond", r: "Spectral" });
  return { theme: M.look || undefined, over };
}
const sampleHtml = (title) => `<p class="k">CHAPITRE 1</p><h4>${esc(title || "Ton livre")}</h4><p>La pluie tombait depuis trois jours sur la ville basse. Les néons des enseignes se dédoublaient dans les flaques, et personne ne levait plus les yeux.</p><p>Elle avait appris à se méfier des choses qui étaient en approche.</p>`;

// l'intérieur d'un Codex : la couleur du cœur des pages et celle du liseré (la tranche du verre)
const CX_COEURS = [["", "D'origine"], ["#e7e4dd", "Ivoire"], ["#f4f1ea", "Blanc"], ["#e6d9bf", "Sable"], ["#dde7f0", "Ciel pâle"], ["#151a22", "Fumé"], ["#0f1a2b", "Nuit bleue"], ["#2a1218", "Bordeaux"], ["#13241c", "Forêt"]];
const CX_LISERES = [["", "D'origine"], ["#8fd3bf", "Vert d'eau"], ["#e0a03c", "Ambre"], ["#ff8fb1", "Rose"], ["#9cc8f2", "Glacier"], ["#b9a6ff", "Lavande"], ["#e0533c", "Braise"], ["#d8b45a", "Or"], ["#eef0f2", "Blanc"]];
const clairDe = (h) => { const n = parseInt((h || "#000").slice(1), 16); return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255 > 0.5; };
export const cxVars = (P = {}) => ({ ...(P.cxPage ? { "--cx-core": P.cxPage, color: clairDe(P.cxPage) ? "#17191d" : "#e7eef7" } : {}), ...(P.cxTint ? { "--case": P.cxTint } : {}) });
function CodexInterieur({ P = {}, set }) {
  const ligne = (lab, list, k) => <Tiroir lab={lab} tid={`ms-tir-${k}`} val={(list.find(([c]) => (P[k] || "") === c) || list[0])[1]} ap={<i className="msb-tir-sw" style={{ background: P[k] || "repeating-linear-gradient(45deg,#888 0 3px,#bbb 3px 6px)" }} />}><div className="msb-tones">{list.map(([c, n]) => <button key={n} className={(P[k] || "") === c ? "on" : ""} onClick={() => set({ [k]: c || undefined })} data-testid={`ms-${k}-${n}`}><i style={{ background: c || "repeating-linear-gradient(45deg,#888 0 3px,#bbb 3px 6px)" }} /><span>{n}</span></button>)}</div></Tiroir>;
  return <>{ligne("LE CŒUR DES PAGES", CX_COEURS, "cxPage")}{ligne("LE LISERÉ (LA TRANCHE DU VERRE)", CX_LISERES, "cxTint")}</>;
}

// la page telle qu'elle sera : papier, texture, âge, réglure, encre et polices
function PagePreview({ M, title, two = true }) {
  const look = lookFrom(paperSpec(M) || { theme: "", over: {} }); const codex = M.jaq?.format === "codex"; const cxT = codex ? cxTex(M.jaq) : "";
  const st = { ...(look ? { "--paper": look.p, "--ink": look.ink, "--ink-2": look.ink2, "--acc": look.acc, "--bk-d": `"${look.d}"`, "--bk-r": `"${look.r}"` } : {}), ...(codex ? cxVars(M.paper) : {}) };
  const page = (k) => <div key={k} className={"msb-pg" + (look ? ` tex-${look.tex}` : "") + (codex ? ` cx cxt-${cxT}` : "") + ` age-${(M.paper || {}).age || 0}` + (M.lines ? ` ln-${M.lines}` : "") + (k ? " r" : " l")} style={st} dangerouslySetInnerHTML={{ __html: k ? `<p>Il éteignit sa lampe. Dans le noir, les phares de la rame ne faisaient aucune ombre.</p><p>— Qui est là ? demanda-t-il.</p><i class="n">2</i>` : sampleHtml(title) + '<i class="n">1</i>' }} />;
  return <div className={"msb-book" + (two ? "" : " one")}>{page(0)}{two && page(1)}</div>;
}

// le papier, choisi comme dans le Carnet (sert dans l'atelier du livre et dans le panneau « Papier »)
function PaperFields({ M, set }) {
  const P = M.paper || {}; const codex = M.jaq?.format === "codex"; const look = lookFrom(paperSpec(M) || { theme: "", over: {} });
  const setP = (k, v) => set({ paper: { ...P, [k]: v } });
  if (codex) return <><p className="msx-m">Un Codex a des pages de verre : leur matière (Lames, Cristal, Strates, Circuit…) se choisit dans « Le livre ».</p>
    <Lab>LA RÉGLURE</Lab><div className="msx-chips">{[["", "Uni"], ["ligne", "Ligné"], ["quadrille", "Quadrillé"], ["points", "Pointillé"]].map(([k, n]) => <Chip key={k || "u"} on={(M.lines || "") === k} onClick={() => set({ lines: k })}>{n}</Chip>)}</div></>;
  const base = look?.p || "#f3ecdd";
  return (
    <>
      <Tiroir lab="LA COULEUR DU PAPIER" tid="ms-tir-tone" val={P.tone ? (PTONES.find((x) => x[0] === P.tone) || [, "Auto"])[1] : "Auto"} ap={<i className="msb-tir-sw" style={{ background: P.tone ? (PTONES.find((x) => x[0] === P.tone) || [, , base])[2] : M.look ? (LOOKS[M.look]?.p || base) : "#f3ecdd" }} />}>
      <div className="msb-tones">
        <button className={!P.tone ? "on" : ""} onClick={() => setP("tone", "")} title="Celle de l'intérieur choisi"><i style={{ background: M.look ? (LOOKS[M.look]?.p || base) : "#f3ecdd" }} /><span>Auto</span></button>
        {PTONES.map(([k, n, c]) => <button key={k} className={P.tone === k ? "on" : ""} onClick={() => setP("tone", k)} data-testid={`ms-tone-${k}`}><i style={{ background: c }} /><span>{n}</span></button>)}
      </div></Tiroir>
      <Tiroir lab="LA TEXTURE" tid="ms-tir-tex" val={P.tex ? (PTEX.find((x) => x[0] === P.tex) || [, "Auto"])[1] : "Auto"}>
      <div className="msb-texs">
        <button className={!P.tex ? "on" : ""} onClick={() => setP("tex", "")}><i className={"tex-" + (M.look ? LOOKS[M.look]?.tex || "plain" : "plain")} style={{ "--paper": base }} /><span>Auto</span></button>
        {PTEX.map(([k, n]) => <button key={k} className={P.tex === k ? "on" : ""} onClick={() => setP("tex", k)} data-testid={`ms-tex-${k}`}><i className={"tex-" + k} style={{ "--paper": base, "--acc": look?.acc || "#7a1a1a" }} /><span>{n}</span></button>)}
      </div></Tiroir>
      <Lab>L'ÂGE DU PAPIER</Lab>
      <div className="msx-chips">{PAGES_AGE.map(([k, n]) => <Chip key={k} on={(P.age || 0) === k} onClick={() => setP("age", k)} tid={`ms-age-${k}`}>{n}</Chip>)}</div>
      <Lab>LA RÉGLURE</Lab>
      <div className="msx-chips">{[["", "Uni"], ["ligne", "Ligné"], ["quadrille", "Quadrillé"], ["points", "Pointillé"]].map(([k, n]) => <Chip key={k || "u"} on={(M.lines || "") === k} onClick={() => set({ lines: k })} tid={`ms-lines-${k || "uni"}`}>{n}</Chip>)}</div>
      <p className="msx-m">Les lignes suivent la taille de ton texte.</p>
      <Tiroir lab="L'INTÉRIEUR · POLICES, ENCRE, ORNEMENTS" tid="ms-tir-look" val={M.look ? M.look[0].toUpperCase() + M.look.slice(1) : "Classique"} ap={<i className="msb-tir-sw aa" style={M.look && LOOKS[M.look] ? { background: LOOKS[M.look].p, color: LOOKS[M.look].ink, fontFamily: `"${LOOKS[M.look].d}"` } : { background: "#f3ecdd", color: "#211c15" }}>Aa</i>}>
      <p className="msx-m">Les identités des livres d'Alexandrie. Choisir une identité reprend son papier ; tu peux ensuite en changer la couleur et la texture.</p>
      <div className="msx-looks">
        <button className={!M.look ? "on" : ""} onClick={() => set({ look: "", paper: { age: P.age || 0 } })} data-testid="ms-look-none"><i style={{ background: "#f3ecdd", color: "#211c15" }}>Aa</i><b>Classique</b><small>Papier crème, Spectral</small></button>
        {Object.entries(LOOKS).map(([k, L]) => <button key={k} className={M.look === k ? "on" : ""} onClick={() => set({ look: k, paper: { age: P.age || 0 } })} data-testid={`ms-look-${k}`}><i style={{ background: L.p, color: L.ink, fontFamily: `"${L.d}"`, borderBottom: `3px solid ${L.acc}` }}>Aa</i><b>{k[0].toUpperCase() + k.slice(1)}</b><small>{LOOK_INFO[k] || ""}</small></button>)}
      </div></Tiroir>
    </>
  );
}

/* ---------- L'atelier du livre : créer un manuscrit, ou le relier à neuf, en le voyant ---------- */
const QUICK = [
  ...JAQ_PRESETS.filter((x) => x.k !== "cassette").map((x) => ({ k: x.k, n: x.label, h: x.hint, v: { format: "livre", ...x.v }, sw: { background: x.v.color, borderTop: x.v.bande === "oui" ? `5px solid ${x.v.bandeC}` : undefined } })),
  ...RELIURES.map((r) => ({ k: "rel-" + r.k, n: r.label, h: r.hint, v: { format: "livre", reliure: r.k }, sw: { background: r.sw } })),
  ...CODEX_TEX.map((x) => ({ k: "cx-" + x.k, n: "Codex · " + x.label, h: x.hint, v: { format: "codex", codex: x.k }, sw: { background: x.sw } })),
];
/* ---------- Le scénario comme objet : une liasse de feuilles perforées, tenue par des attaches, et sa page de titre ---------- */
// les couleurs de papier des révisions (l'ordre des plateaux de tournage) : la V2 sort sur du bleu, la V3 sur du rose…
export const SHEET_PAPERS = [["blanc", "Blanc", "#fbfaf6"], ["bleu", "Bleu", "#d8e5f3"], ["rose", "Rose", "#f5dbe3"], ["jaune", "Jaune", "#f6edb8"], ["vert", "Vert", "#d9ecd3"], ["chamois", "Chamois", "#eddcae"], ["saumon", "Saumon", "#f5d0bd"], ["cerise", "Cerise", "#efbcc4"]];
export const SHEET_BINDS = [["laiton", "Attaches laiton"], ["argent", "Attaches argent"], ["noir", "Attaches noires"], ["anneaux", "Anneaux noirs"], ["aucune", "Sans reliure"]];
export const SHEET_FONTS = [["", "Courier (le classique)"], ["Bebas Neue", "Bebas Neue"], ["Anton", "Anton"], ["Playfair Display", "Playfair Display"], ["Cinzel", "Cinzel"], ["Cormorant Garamond", "Cormorant Garamond"], ["Unbounded", "Unbounded"]];
export const DEF_SHEET = { bind: "laiton", paper: "blanc", font: "", logo: "", studio: "" };
const nextPaper = (k) => { const i = SHEET_PAPERS.findIndex((x) => x[0] === k); return SHEET_PAPERS[(i + 1) % SHEET_PAPERS.length][0]; };
const frDate = (d) => new Date(d || Date.now()).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
export function ScriptCover({ title, S, sheet, vlabel, date, big = false }) {
  const sh = { ...DEF_SHEET, ...(sheet || {}) }; const P = SHEET_PAPERS.find((x) => x[0] === sh.paper) || SHEET_PAPERS[0]; const L = LANGS[S?.lang] || LANGS.fr;
  useSpineFont(sh.font || "Courier Prime");
  return (
    <div className={`scv b-${sh.bind}` + (big ? " big" : "") + (S?.size === "a4" ? " a4" : "")} style={{ "--sp": P[2] }} aria-hidden="true">
      <div className="scv-pg">
        <i className="scv-h a" /><i className="scv-h b" /><i className="scv-h c" />
        <div className="scv-tt">{sh.logo ? <img src={sh.logo} alt="" /> : <b style={sh.font ? { fontFamily: `"${sh.font}"`, textDecoration: "none", letterSpacing: ".02em" } : undefined}>{title || "Sans titre"}</b>}</div>
        <p className="scv-by">{L.by}<br />{S?.author || "…"}</p>
        {(sh.studio || S?.contact) && <p className="scv-bl">{[sh.studio, S?.contact].filter(Boolean).join("\n")}</p>}
        <p className="scv-br">{vlabel || "V1"} · {date}</p>
      </div>
    </div>
  );
}
// la page de titre et la liasse : logo, police, attaches, papier, studio
function SheetFields({ sh, set, onLogo }) {
  return (
    <>
      <p className="mono msx-lab">LE TITRE</p>
      <div className="msx-chips">{SHEET_FONTS.map(([k, n]) => <button key={k || "c"} className={"msx-chip" + ((sh.font || "") === k ? " on" : "")} style={{ fontFamily: k ? `"${k}"` : '"Courier Prime","Courier New",monospace' }} onClick={() => set({ font: k })}>{n}</button>)}</div>
      <button className="ax-ghost msx-wide" onClick={onLogo} data-testid="ms-sheet-logo"><IoImageOutline size={15} /> {sh.logo ? "Changer le logo du titre" : "Un logo à la place du titre"}</button>
      {sh.logo && <button className="ax-ghost msx-wide" onClick={() => set({ logo: "" })}><IoTrashOutline size={15} /> Retirer le logo</button>}
      <p className="mono msx-lab">LES ATTACHES</p>
      <div className="msb-binds">{SHEET_BINDS.map(([k, n]) => <button key={k} className={sh.bind === k ? "on" : ""} onClick={() => set({ bind: k })} data-testid={`ms-bind-${k}`}><i className={"bd-" + k} /><span>{n}</span></button>)}</div>
      <p className="mono msx-lab">LE PAPIER</p>
      <div className="msb-tones">{SHEET_PAPERS.map(([k, n, c]) => <button key={k} className={sh.paper === k ? "on" : ""} onClick={() => set({ paper: k })} data-testid={`ms-sheet-${k}`}><i style={{ background: c }} /><span>{n}</span></button>)}</div>
      <p className="msx-m">Sur un tournage, chaque révision sort sur une autre couleur : blanc, bleu, rose, jaune, vert… En dupliquant une version, la suivante prend la couleur d'après.</p>
      <label className="msx-f"><span className="mono">STUDIO OU PRODUCTION (EN BAS À GAUCHE)</span><input className="ax-in" value={sh.studio || ""} maxLength={80} onChange={(e) => set({ studio: e.target.value })} placeholder="Ta société de production, ta Station" /></label>
    </>
  );
}

// la jaquette d'un scénario : du papier de photocopie, une reliure à attaches, le titre tapé à la machine
const SC_JAQ = { format: "livre", style: "moderne", color: "#ece8dc", ink: "#1a1a1a", font: "Courier Prime", bande: "non", titre: "haut", titreFond: "aucun", titreC: "#1a1a1a" };
export const DEF_SCRIPT = { size: "letter", lang: "fr", numbers: true, author: "", contact: "" };
// un livre neuf : une reliure de toile, la lettrine du titre, le titre tel qu'on l'écrit
const DEF_JAQ = { format: "livre", reliure: "toile", color: "#2f4a3a", ink: "#e9dcc0", embl: "lettre", casse: "libre" };
const GENRES = ["Roman", "Récit", "Nouvelles", "Essai", "Poésie", "Théâtre", "Jeunesse", "Conte"];
// l'objet en volume (le même que dans la Station) : on le fait tourner au doigt ou à la souris
function TurnStage({ children, label = "OBJET", scene = false }) {
  // mis en scène (l'étui sur sa table), on le voit d'emblée de trois quarts, le dos du livre bien en vue
  const y34 = scene ? 44 : 26; const [rot, setRot] = useState({ x: -8, y: y34 }); const drag = useRef(null);
  const down = (e) => { if (e.target.closest("button")) return; drag.current = { x: e.clientX, y: e.clientY, r: rot }; e.currentTarget.setPointerCapture?.(e.pointerId); };
  const move = (e) => { const d = drag.current; if (!d) return; setRot({ y: d.r.y + (e.clientX - d.x) * 0.6, x: Math.max(-50, Math.min(50, d.r.x - (e.clientY - d.y) * 0.4)) }); };
  const up = () => { drag.current = null; };
  return (
    <div className={"msb-turn" + (scene ? " has-scene" : "")} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      {scene && <div className="et3-scene" aria-hidden="true"><i className="et3-wall" /><i className="et3-window" /><i className="et3-table" /><i className="et3-contact" /></div>}
      <span className="msb-hud mono" aria-hidden="true">{label} · {Math.round(((rot.y % 360) + 360) % 360)}°</span>
      <div className="nx-ov-obj msb-obj3" style={{ "--rx": rot.x + "deg", "--ry": rot.y + "deg" }}>{children}</div>
      <div className="msb-rot">{[["1re", 0], ["3/4", y34], ["Tranche", 90], ["4e", 180]].map(([l, y]) => <button key={l} onClick={() => setRot({ x: y === y34 ? -8 : 0, y })}>{l}</button>)}</div>
    </div>
  );
}
export function BookAtelier({ store, ms = null, kind0 = "livre", direct = false, onClose, onDone }) {
  const M0 = ms?.fields.manuscrit || {};
  const [d, setD] = useState(() => ({ kind: M0.kind || kind0, script: { ...DEF_SCRIPT, ...(M0.script || {}) }, sheet: { ...DEF_SHEET, ...(M0.sheet || {}) }, title: ms?.title || "", sub: M0.sub || "", author: M0.author || "", genre: M0.genre || "Roman", rating: M0.rating || "tp", ratingTopics: M0.ratingTopics || [], ratingBlur: !!M0.ratingBlur,
    jaq: M0.jaq || { ...DEF_JAQ }, look: M0.look || "", paper: M0.paper || {}, lines: M0.lines || "", cover: M0.cover || "", goal: M0.goal ?? 80000, print: M0.print || { fmt: "a5" } }));
  // un nouveau manuscrit : d'abord ce que c'est (un livre ou un scénario), puis l'atelier complet
  const [step, setStep] = useState(ms ? 1 : 0);
  // 18 déc. : choisi depuis l'étagère (« Un livre » ou « Un scénario ») : on entre directement dans l'atelier, sans redemander
  useEffect(() => { if (direct && !ms) setKind(kind0); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [tab, setTab] = useState(M0.kind === "scenario" ? "sheet" : "objet"); const [view, setView] = useState("objet"); const [busy, setBusy] = useState(false); const [coverDlg, setCoverDlg] = useState(false);
  const set = (o) => setD((x) => ({ ...x, ...o }));
  const setSp = (f) => setD((x) => ({ ...x, jaq: typeof f === "function" ? f(x.jaq) : f }));
  const setSh = (o) => setD((x) => ({ ...x, sheet: { ...x.sheet, ...o } }));
  useSpineFont(d.jaq.font);
  const scr = d.kind === "scenario";
  const b = { id: ms ? "ms:" + ms.id : "ms:new", title: d.title.trim() || (scr ? "Ton scénario" : "Ton livre"), sub: d.sub.trim(), author: d.author.trim(), room: "atelier", roomLabel: "Manuscrit", mine: true, kind: d.genre.toUpperCase(), house: "STATION NEXUS", format: d.jaq.format === "codex" ? "codex" : "livre", spine: d.jaq, words: 60000, cote: "MS" };
  const Mv = { jaq: d.jaq, look: d.look, paper: d.paper, lines: d.lines };
  const setKind = (k) => { set(k === "scenario" ? { kind: k, jaq: { ...SC_JAQ }, paper: { tone: "blanc" }, look: "", lines: "" } : { kind: k, jaq: { ...DEF_JAQ }, paper: {} }); setTab(k === "scenario" ? "sheet" : "objet"); setStep(1); };
  const save = async () => { if (busy) return; setBusy(true); const title = d.title.trim() || "Sans titre"; const jaq = jaqClean(d.jaq) || { format: "livre" }; const meta = { sub: d.sub.trim(), author: d.author.trim(), genre: d.genre, rating: d.rating, ratingTopics: d.rating === "tp" ? [] : d.ratingTopics, ratingBlur: d.rating === "18" && d.ratingBlur };
    try {
      if (ms) { await store.saveMs({ ...ms, title, fields: { ...ms.fields, manuscrit: { ...ms.fields.manuscrit, ...meta, jaq, look: d.look, paper: d.paper, lines: d.lines, cover: d.cover, ...(scr ? { script: d.script, sheet: d.sheet } : {}), print: { ...(ms.fields.manuscrit.print || {}), ...d.print } } } }); toast(scr ? "Page de titre enregistrée" : "Livre relié à neuf");
        // un seul objet : celui du Manuscrit devient celui que tes visiteurs voient (vitrine, étagère, lecture)
        const cid = ms.fields.manuscrit.creation_id; if (cid && !store.demo) objetVersStation(cid, jaq, { ...ms.fields.manuscrit, look: d.look, paper: d.paper }).then((r) => { if (r === null) toast("Sur ta Station, l'objet reste celui que tu as choisi (pas un livre) : change-le depuis la page de l'œuvre, « L'objet »"); }).catch(() => toast.error("L'objet n'a pas pu être envoyé sur ta Station"));
        onDone && onDone(ms); }
      else if (scr) { const m = await store.createMs({ title, goal: 0, daily: 0, jaq, look: "", paper: d.paper, lines: "", kind: "scenario", script: d.script, first: { chapter: title, scene: "Scénario", content: '<p class="sh"><br></p>' } }); const m2 = await store.saveMs({ ...m, fields: { ...m.fields, manuscrit: { ...m.fields.manuscrit, ...meta, sheet: d.sheet } } }); store.naitre?.(m2 || m); onDone && onDone(m2 || m); }
      else { const m = await store.createMs({ title, goal: Math.max(0, Math.min(2000000, Number(d.goal) || 0)), daily: 500, jaq, look: d.look, paper: d.paper, lines: d.lines }); const m2 = await store.saveMs({ ...m, fields: { ...m.fields, manuscrit: { ...m.fields.manuscrit, ...meta, cover: d.cover || "", print: { ...DEF_PRINT, ...d.print } } } }); store.naitre?.(m2 || m); onDone && onDone(m); }
    } catch (_) { toast.error("Le manuscrit n'a pas pu être enregistré"); setBusy(false); } };
  const back = () => (!ms && step > 0 ? setStep(0) : onClose());
  const date = frDate(ms?.updated_at);
  const onModel = (x) => setSp((j) => { const keep = { embl: j.embl, casse: j.casse, titreS: j.titreS, font: x.v.font || j.font }; return x.v.format === "codex" ? { format: "codex", codex: x.v.codex } : x.v.reliure ? { ...keep, format: "livre", reliure: x.v.reliure, color: RELIURES.find((r) => r.k === x.v.reliure)?.sw } : { ...keep, ...x.v, font: x.v.font }; });
  const isOn = (x) => (x.v.format === "codex" ? d.jaq.format === "codex" && d.jaq.codex === x.v.codex : x.v.reliure ? d.jaq.reliure === x.v.reliure : !d.jaq.reliure || d.jaq.reliure === "aucune" ? Object.entries(x.v).every(([kk, v]) => (d.jaq[kk] || "") === v) : false);
  const TABS = scr ? [["sheet", "Page de titre"], ["script", "La page du scénario"], ["qui", "Pour qui ?"]] : [["objet", "L'objet"], ["couv", "Couverture"], ["papier", d.jaq.format === "codex" ? "Les lames" : "Papier"], ["format", "Format"], ["qui", "Pour qui ?"]];
  // l'objet : un livre à jaquette, un livre relié ou un Codex ; les modèles et les réglages suivent
  const obj = d.jaq.format === "codex" ? "codex" : d.jaq.reliure && d.jaq.reliure !== "aucune" ? "relie" : "jaquette";
  const setObj = (k) => { if (k === obj) return; const keep = { embl: d.jaq.embl, casse: d.jaq.casse, titreS: d.jaq.titreS };
    setSp(k === "codex" ? { format: "codex", codex: "lames" } : k === "relie" ? { ...keep, format: "livre", reliure: "toile", color: "#2f4a3a", ink: "#e9dcc0" } : { ...keep, format: "livre", ...JAQ_PRESETS.find((x) => x.k === "typo").v }); };
  const models = QUICK.filter((x) => (obj === "codex" ? x.k.startsWith("cx-") : obj === "relie" ? x.k.startsWith("rel-") : !x.k.startsWith("cx-") && !x.k.startsWith("rel-")));
  const gallery = (list) => <div className="msb-gal">{list.map((x) => { const sp = x.v.format === "codex" ? { format: "codex", codex: x.v.codex } : x.v.reliure ? { format: "livre", reliure: x.v.reliure, embl: d.jaq.embl, casse: d.jaq.casse } : { ...x.v, embl: d.jaq.embl, casse: d.jaq.casse };
    return <button key={x.k} className={isOn(x) ? "on" : ""} onClick={() => onModel(x)} data-testid={`ms-model-${x.k}`}><span className="msb-fz" style={{ "--z": 0.36 }}><Face b={{ ...b, format: sp.format === "codex" ? "codex" : "livre", spine: sp }} cover={d.cover} /></span><b>{x.n.replace("Codex · ", "")}</b></button>; })}</div>;
  const goTab = (k) => { setTab(k); if (!scr) setView(k === "papier" ? "pages" : "objet"); };
  // le livre en 3D suit le format choisi (proportions et taille réelles : A5 = la taille de référence)
  const fmtP = PRINT_FORMATS.find((x) => x.k === (d.print?.fmt || "a5")) || PRINT_FORMATS.find((x) => x.k === "a5");
  const dimH = Math.round(344 * Math.max(.78, Math.min(1.22, fmtP.h / 210)));
  const withEtui = d.jaq.format !== "codex" && !!d.jaq.reliure && d.jaq.reliure !== "aucune" && d.jaq.etui === "oui";
  const objB = { ...b, format: b.format, dim: d.jaq.format === "codex" ? null : { w: Math.round(dimH * fmtP.w / fmtP.h), h: dimH } };
  return createPortal(
    <div className={"msb hudx st-" + step + (scr ? " is-sc" : "")} role="dialog" aria-modal="true" aria-label="L'atelier du livre" data-testid="ms-atelier">
      <header className="msb-top">
        <button className="ax-rb msx-ib" onClick={back} aria-label={!ms && step > 0 ? "Revenir" : "Fermer"} data-testid="ms-atelier-back"><IoArrowBack size={16} /></button>
        <div className="msx-tt"><span className="mono">{step === 0 ? "NOUVEAU MANUSCRIT" : ms ? (scr ? "LA PAGE DE TITRE" : "RELIER") : scr ? "NOUVEAU SCÉNARIO" : "NOUVEAU LIVRE"}</span><b>{step === 0 ? "Qu'est-ce que tu écris ?" : scr ? "L'atelier du scénario" : "L'atelier du livre"}</b></div>
        <span className="grow" />
        {step > 0 && <button className="msx-pri" onClick={save} disabled={busy} data-testid="ms-create">{busy ? "…" : ms ? "Enregistrer" : "Commencer à écrire"}</button>}
      </header>
      {step === 0 ? (
        <div className="msb-pick">
          <button onClick={() => setKind("livre")} data-testid="ms-kind-livre"><span className="msb-obj"><span className="nx-ov-obj msb-pick3" style={{ "--rx": "-8deg", "--ry": "24deg" }}><Box3D b={{ ...b, title: "Ton livre", sub: "", author: "", spine: { ...DEF_JAQ } }} /></span></span><span className="msb-pt"><b>Un livre</b><small>Roman, récit, essai, poésie. Écrit dans ses pages, au format du livre imprimé.</small></span></button>
          <button onClick={() => setKind("scenario")} data-testid="ms-kind-scenario"><span className="msb-obj"><span className="msb-scv"><ScriptCover title="Ton scénario" S={d.script} sheet={DEF_SHEET} date={frDate()} /></span></span><span className="msb-pt"><b>Un scénario</b><small>Film, série, court métrage. Aux normes du cinéma : Courier 12, une page ≈ une minute.</small></span></button>
        </div>
      ) : (<>
      <div className="msb-prev">
        {!scr && <div className="msb-seg" role="tablist"><button className={view === "objet" ? "on" : ""} onClick={() => setView("objet")} data-testid="ms-view-livre">Le livre</button>{withEtui && <button className={view === "etui" ? "on" : ""} onClick={() => setView("etui")} data-testid="ms-view-etui">L'étui</button>}<button className={view === "pages" ? "on" : ""} onClick={() => setView("pages")} data-testid="ms-view-page">Les pages</button></div>}
        <div className="msb-stage">
          {scr ? <div className="msb-scbig"><ScriptCover title={d.title.trim() || "Ton scénario"} S={d.script} sheet={d.sheet} vlabel={M0.vlabel} date={date} big /></div>
            : view === "objet" ? <TurnStage label={d.jaq.format === "codex" ? "CODEX" : d.jaq.reliure && d.jaq.reliure !== "aucune" ? "RELIURE" : "LIVRE"}><Box3D b={objB} cover={d.cover} full /></TurnStage>
            : view === "etui" && withEtui ? <TurnStage label="ÉTUI" scene><Etui3D b={{ ...b, spine: d.jaq }} cover={d.cover} /></TurnStage>
            : <PagePreview M={Mv} title={d.title.trim()} two={window.innerWidth >= 760} />}
        </div>
      </div>
      <div className="msb-side">
        <div className="msb-titles">
          <input className="msb-bigin" value={d.title} maxLength={160} onChange={(e) => set({ title: e.target.value })} placeholder={scr ? "Le titre du scénario" : "Le titre de ton livre"} autoFocus={!ms} data-testid="ms-title" />

        </div>
        <nav className="msb-tabs" role="tablist">{TABS.map(([k, n]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => goTab(k)} data-testid={`ms-tab-${k}`}>{n}</button>)}</nav>
        <div className="msb-body">
          {tab === "sheet" && <SheetFields sh={d.sheet} set={setSh} onLogo={() => setCoverDlg(true)} />}
          {tab === "qui" && <><p className="msx-m">À qui s'adresse {scr ? "ce scénario" : "ce livre"} ? Tous publics par défaut. La classification suit l'œuvre partout : sur ta Station, dans Alexandrie, en bêta-lecture.</p>
            <RatingFields rating={d.rating} topics={d.ratingTopics} blur={d.ratingBlur} set={(o) => set({ ...(o.rating !== undefined ? { rating: o.rating } : {}), ...(o.topics ? { ratingTopics: o.topics } : {}), ...(o.blur !== undefined ? { ratingBlur: o.blur } : {}) })} /></>}
          {tab === "script" && <ScriptFields S={d.script} set={(o) => set({ script: { ...d.script, ...o } })} />}
          {tab === "objet" && <>
            <div className="msb-objs" role="radiogroup" aria-label="L'objet">{[["jaquette", "Livre à jaquette", "Broché ou poche, la couverture illustrée"], ["relie", "Livre relié", "Cuir, toile, dorures, étui"], ["codex", "Codex", "Un écrin usiné, des pages de verre"]].map(([k, n, h]) => <button key={k} role="radio" aria-checked={obj === k} className={obj === k ? "on" : ""} onClick={() => setObj(k)} data-testid={`ms-obj-${k}`}><b>{n}</b><small>{h}</small></button>)}</div>
            <Tiroir lab={`${obj === "codex" ? "LA MATIÈRE" : obj === "relie" ? "LA RELIURE" : "LE MODÈLE"} · ${models.length} CHOIX`} tid="ms-tir-model" val={(models.find(isOn) || { n: "Sur mesure" }).n.replace("Codex · ", "")}>{gallery(models)}</Tiroir>
            <JaquetteFields b={b} sp={d.jaq} setSp={setSp} lockFormat hide="cards,col,titre" />
          </>}
          {tab === "couv" && <>
            <div className="msb-meta"><input className="ax-in" value={d.sub} maxLength={120} onChange={(e) => set({ sub: e.target.value })} placeholder="Sous-titre" data-testid="ms-sub" /><input className="ax-in" value={d.author} maxLength={80} onChange={(e) => set({ author: e.target.value })} placeholder="Nom d'auteur" data-testid="ms-author" />
              <select className="ax-in" value={d.genre} onChange={(e) => set({ genre: e.target.value })} aria-label="Genre">{GENRES.map((g) => <option key={g}>{g}</option>)}</select></div>
            <p className="mono msx-lab">L'IMAGE DE COUVERTURE</p>
            <div className="msb-coverpick">{d.cover ? <img src={d.cover} alt="" /> : <span className="mono">AUCUNE IMAGE</span>}
              <div><button className="msx-pri" onClick={() => setCoverDlg(true)} data-testid="ms-cover-pick"><IoImageOutline size={15} /> {d.cover ? "Changer" : "Choisir une image"}</button>{d.cover && <button className="ax-ghost" onClick={() => set({ cover: "" })}><IoTrashOutline size={14} /> Retirer</button>}
              <small>De ton ordinateur, de ton Drive ou d'un lien. Elle habille la couverture, la tranche et la 4e.</small></div></div>
            {d.jaq.format !== "codex" && (!d.jaq.reliure || d.jaq.reliure === "aucune") && <><p className="mono msx-lab">LA MISE EN PAGE DE LA 1RE</p>
              <div className="msx-chips">{COUVS.map(([k, n]) => <button key={k || "c"} className={"msx-chip" + ((d.jaq.couv || "") === k ? " on" : "")} onClick={() => setSp((j) => ({ ...j, couv: k, ...(k ? { bande: "non" } : {}) }))} data-testid={`ms-couv-${k || "classique"}`}>{n}</button>)}</div>
              {d.jaq.couv === "obi" && <input className="ax-in msx-wide" value={d.jaq.obiT || ""} maxLength={60} onChange={(e) => setSp((j) => ({ ...j, obiT: e.target.value }))} placeholder="L'accroche de la bande" />}</>}
            <JaquetteFields b={b} sp={d.jaq} setSp={setSp} formats={["livre", "codex"]} only="col,titre" />
          </>}
          {tab === "papier" && (d.jaq.format === "codex" ? <><p className="msx-m">Un Codex n'a pas de papier : ses pages sont des lames de verre ou des strates.</p><Tiroir lab="LA MATIÈRE DES PAGES" tid="ms-tir-cx" val={(QUICK.filter((x) => x.k.startsWith("cx-")).find(isOn) || { n: "—" }).n.replace("Codex · ", "")}>{gallery(QUICK.filter((x) => x.k.startsWith("cx-")))}</Tiroir><CodexInterieur P={d.paper} set={(o) => set({ paper: { ...d.paper, ...o } })} /></> : <PaperFields M={Mv} set={set} />)}
          {tab === "format" && <><p className="msx-m">Tu écris directement au format du livre imprimé. Il se change ensuite dans « Le livre imprimé ».</p><div className="pr-fmts">{PRINT_FORMATS.map((x) => <button key={x.k} className={(d.print?.fmt || "a5") === x.k ? "on" : ""} onClick={() => set({ print: { ...(d.print || {}), fmt: x.k } })} data-testid={`ms-pfmt-${x.k}`}><i style={{ width: x.w / 6, height: x.h / 6 }} /><b>{x.n}</b><small>{x.d}</small></button>)}</div>
            {!ms && <label className="msx-f" style={{ marginTop: 14 }}><span className="mono">OBJECTIF : MOTS POUR TOUT LE LIVRE (0 : AUCUN)</span><input className="ax-in" type="number" min="0" step="1000" value={d.goal} onChange={(e) => set({ goal: e.target.value })} /></label>}</>}
          {(() => { const i = TABS.findIndex(([k]) => k === tab); const nx = TABS[i + 1]; return <div className="msb-next">{i > 0 && <button className="ax-ghost" onClick={() => goTab(TABS[i - 1][0])}>Retour</button>}{nx ? <button className="msx-pri" onClick={() => goTab(nx[0])} data-testid="ms-suivant">Suivant : {nx[1].toLowerCase()}</button> : <button className="msx-pri" onClick={save} disabled={busy}>{busy ? "…" : ms ? "Enregistrer" : "Commencer à écrire"}</button>}</div>; })()}
        </div>
      </div>
      </>)}
      {coverDlg && <CoverDialog b={b} current={scr ? d.sheet.logo : d.cover} onClose={() => setCoverDlg(false)} onSave={(u) => { setCoverDlg(false); if (scr) setSh({ logo: u || "" }); else set({ cover: u || "" }); }} />}
    </div>, document.querySelector(".at-root") || document.body);
}

// les réglages d'un scénario : le papier (US Letter pour les États-Unis, A4 en Europe), la langue des mentions, la page de titre
function ScriptFields({ S, set }) {
  return (
    <>
      <p className="mono msx-lab">LE PAPIER</p>
      <div className="msx-chips">{Object.entries(PAGE_SIZES).map(([k, x]) => <button key={k} className={"msx-chip" + (S.size === k ? " on" : "")} onClick={() => set({ size: k })} data-testid={`ms-scsize-${k}`}>{x.n}</button>)}</div>
      <p className="msx-m">US Letter est la norme de Hollywood et des concours américains ; en France, les deux passent, l'A4 est plus courant.</p>
      <p className="mono msx-lab">LES MENTIONS</p>
      <div className="msx-chips">{[["fr", "Français (SUITE, INT./EXT.)"], ["en", "Anglais (CONT'D)"]].map(([k, n]) => <button key={k} className={"msx-chip" + (S.lang === k ? " on" : "")} onClick={() => set({ lang: k })}>{n}</button>)}
        <button className={"msx-chip" + (S.numbers ? " on" : "")} onClick={() => set({ numbers: !S.numbers })} data-testid="ms-scnum">Numéros de séquence</button></div>
      <p className="mono msx-lab">LA PAGE DE TITRE</p>
      <label className="msx-f"><span className="mono">ÉCRIT PAR</span><input className="ax-in" value={S.author || ""} maxLength={120} onChange={(e) => set({ author: e.target.value })} placeholder="Ton nom d'auteur" /></label>
      <label className="msx-f"><span className="mono">CONTACT (EN BAS À GAUCHE)</span><textarea className="ax-in" rows={3} value={S.contact || ""} maxLength={300} onChange={(e) => set({ contact: e.target.value })} placeholder={"Agent, adresse ou e-mail\nN° de dépôt SACD / WGA"} /></label>
    </>
  );
}

/* ---------- Les chapitres d'un manuscrit (chaque chapitre : son titre et ses scènes) ---------- */
function chaptersOf(plan) { const out = []; let cur = null; for (const n of plan) { if (n.type === "chapter") { cur = { node: n, scenes: [] }; out.push(cur); } else if (n.type === "scene" && cur) cur.scenes.push(n); } return out; }
// un plan sans chapitre au début (des scènes seules) reçoit un premier chapitre, pour écrire dans des pages
function normPlan(plan) { const p = [...(plan || [])]; const i = p.findIndex((n) => n.type !== "part"); if (i < 0 || p[i].type !== "chapter") p.splice(i < 0 ? p.length : i, 0, { id: uid(), type: "chapter", title: "Chapitre 1" }); return p; }
const ytCard = (id) => `<div class="ms-yt"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.3v5.4l4.6-2.7z" fill="currentColor"/></svg><span>Vidéo YouTube</span><small>youtu.be/${esc(id)}</small></div>`;
function chapterHtml(ch, scenes, read) {
  let h = `<h1 class="ms-ch">${esc(ch.node.title || "Chapitre")}</h1>`;
  ch.scenes.forEach((n, i) => { const sc = scenes.get(n.id); const body = (cleanHtml(sc?.content || "") || "<p><br></p>").replace(/<p><\/p>/g, "<p><br></p>");
    h += read ? (i ? '<p class="ms-sep">✦</p>' : "") : `<h2 class="ms-sc" data-sc="${esc(n.id)}">${esc(n.title || sc?.title || "Scène")}</h2>`; h += body; });
  if (!ch.scenes.length) h += "<p><br></p>";
  return h;
}
// le texte d'un chapitre, découpé en scènes à chaque titre de scène (ce qui précède le premier va dans la première)
function splitFlow(flow) {
  const out = { title: "", scenes: [] }; let cur = null; const lead = [];
  [...flow.childNodes].forEach((c) => {
    if (c.nodeType === 1 && c.matches("h1.ms-ch")) { out.title = c.textContent.trim(); return; }
    if (c.nodeType === 1 && c.tagName === "H2") { cur = { id: c.dataset.sc || "", title: c.textContent.trim() || "Scène", el: c, html: "" }; out.scenes.push(cur); return; }
    const html = c.nodeType === 1 ? c.outerHTML : c.nodeType === 3 && c.data.trim() ? `<p>${esc(c.data)}</p>` : "";
    if (cur) cur.html += html; else lead.push(html);
  });
  if (lead.join("").replace(/<p><br><\/p>|<p><\/p>/g, "").trim()) { if (out.scenes.length) out.scenes[0].html = lead.join("") + out.scenes[0].html; else out.scenes.push({ id: "", title: "Scène", el: null, html: lead.join("") }); }
  out.scenes.forEach((s) => { s.html = cleanHtml(s.html.replace(/<figure[^>]*data-yt="([\w-]{11})"[^>]*>([\s\S]*?)<\/figure>/g, (m, id, inner) => `<figure class="l ms-ytf" data-yt="${id}">${(inner.match(/<figcaption[\s\S]*?<\/figcaption>/) || [""])[0]}</figure>`)); });
  return out;
}

/* ---------- Le bureau : écrire dans le livre ---------- */
const readUi = () => { try { const u = { mode: "livre", ...JSON.parse(localStorage.getItem("nx-ms-ui") || "{}") }; if (!MODES.some((m) => m[0] === u.mode)) u.mode = "livre"; return u; } catch (_) { return { mode: "livre" }; } };
function Writer({ store, ms, startCh = null, radio, hidden = false, onBack, onRead, onSwitch, exitLabel = "", musique = null }) {
  // 20 déc. (gestes fluides) : le livre ouvert est signalé par une classe sur la page (la règle « html:has(.msx-book) … * » faisait tout recalculer au moindre changement)
  useEffect(() => { if (hidden) return undefined; const h = document.documentElement; h.classList.add("msx-livre-ouvert"); return () => h.classList.remove("msx-livre-ouvert"); }, [hidden]);
  const msR = useRef(ms); msR.current = ms; const M = ms.fields.manuscrit; const storeR = useRef(store); storeR.current = store;
  const scr = M.kind === "scenario"; const SC = { ...DEF_SCRIPT, ...(M.script || {}) };
  const plan = useMemo(() => normPlan(M.plan), [M.plan]);
  const chs = useMemo(() => chaptersOf(plan), [plan]);
  const txt = { ...DEF_TEXT, ...(M.text || {}) }; const txtR = useRef(txt); txtR.current = txt;
  const jaq = M.jaq || {}; const codex = jaq.format === "codex"; const cxT = codex ? cxTex(jaq) : ""; const cxF = cxT ? cxFam(cxT) : "";
  const look = useMemo(() => { const sp = paperSpec(M); return sp ? lookFrom(sp) : null; }, [M.look, M.paper]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { [look?.d, look?.r].filter((f) => f && WEB_FONTS.includes(f)).forEach((f) => { const id = "ms-wf-" + f.replace(/ /g, "-"); if (document.getElementById(id)) return; const l = document.createElement("link"); l.id = id; l.rel = "stylesheet"; l.href = fontHref(f); document.head.appendChild(l); }); }, [look]);
  const [ui, setUi] = useState(readUi); const setU = (k, v) => setUi((u) => { const n = { ...u, [k]: v }; try { localStorage.setItem("nx-ms-ui", JSON.stringify(n)); } catch (_) { /* rien */ } return n; });
  const mode = ui.mode;
  const [ci, setCi] = useState(() => { const k = startCh ? chs.findIndex((c) => c.node.id === startCh) : -1; return k >= 0 ? k : Math.min(Math.max(0, M.last?.ci || 0), Math.max(0, chs.length - 1)); });
  const ciR = useRef(ci); ciR.current = ci;
  const [read, setRead] = useState(false); const [imm, setImm] = useState(false);
  useEffect(() => { const f = () => { if (!document.fullscreenElement) setImm(false); }; document.addEventListener("fullscreenchange", f); return () => document.removeEventListener("fullscreenchange", f); }, []); const [panel, setPanel] = useState(null); const [pgS, setPgS] = useState({ pg: 0, pc: 1, nv: 2 });
  const [writing, setWriting] = useState(false); const [bub, setBub] = useState(null); const [fig, setFig] = useState(null); const [saved, setSaved] = useState(""); const [picker, setPicker] = useState(null);
  const [sound, setSound] = useState(() => { try { return localStorage.getItem("nx-ms-son") !== "0"; } catch (_) { return true; } }); const soundR = useRef(sound); soundR.current = sound;
  const [counts, setCounts] = useState({}); const [reTick, setReTick] = useState(0);
  const R = { root: useRef(null), body: useRef(null), stage: useRef(null), book: useRef(null), clip: useRef(null), inner: useRef(null), papers: useRef(null), flow: useRef(null), measure: useRef(null), top: useRef(null), fmt: useRef(null) };
  const W = useRef(null); const lastRange = useRef(null); const lastBlock = useRef(null);
  // un repère musique dans la page : un toucher le lance (même en écrivant), il s'allume pendant qu'il joue
  const musR = useRef(musique); musR.current = musique;
  useEffect(() => {
    const fl = R.flow.current; if (!fl) return undefined;
    const f = (e) => { const c = e.target.closest?.(".sx-music-cue"); if (!c || !fl.contains(c) || !musR.current) return; e.preventDefault(); musR.current.onCue(c.getAttribute("data-track") || "", c.getAttribute("data-title") || "Musique"); };
    // on se met à écrire : la barre se réduit (le clavier prend la place), le rond reste en haut
    const foc = () => musR.current?.reduire?.();
    fl.addEventListener("click", f); fl.addEventListener("focusin", foc); return () => { fl.removeEventListener("click", f); fl.removeEventListener("focusin", foc); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { (R.flow.current?.querySelectorAll(".sx-music-cue") || []).forEach((c) => c.classList.toggle("on", !!musique?.cueOn?.(c.getAttribute("data-track") || ""))); });

  /* --- enregistrer : le manuscrit (plan, titres, réglages) et les scènes touchées --- */
  const saveMs = useCallback((patch) => { const m = msR.current; const n = { ...m, fields: { ...m.fields, manuscrit: { ...m.fields.manuscrit, ...patch } } }; msR.current = n; return store.saveMs(n).catch(() => toast.error("Le manuscrit n'a pas pu être enregistré")); }, [store]);
  const queue = useRef(Promise.resolve()); const dirty = useRef(false); const saveT = useRef(0); const wordsR = useRef(null);
  const flush = useCallback(() => { if (!dirty.current) return queue.current; dirty.current = false; clearTimeout(saveT.current); const fl = R.flow.current; if (!fl || read) return queue.current;
    const ch = chaptersOf(normPlan(msR.current.fields.manuscrit.plan))[ciR.current]; if (!ch) return queue.current;
    const parts = scr ? { title: "", scenes: [{ id: ch.scenes[0]?.id || "", title: "Scénario", el: null, html: cleanScript(fl.innerHTML) }] } : splitFlow(fl);
    queue.current = queue.current.then(async () => {
      const m = msR.current; const p = normPlan(m.fields.manuscrit.plan); const ci0 = p.findIndex((n) => n.id === ch.node.id); if (ci0 < 0) return;
      let end = ci0 + 1; while (end < p.length && p[end].type === "scene") end++;
      const old = p.slice(ci0 + 1, end); const keep = new Map(old.map((n) => [n.id, n])); const nodes = []; let nw = 0;
      for (const s of parts.scenes) {
        let sc = s.id && store.scenes.get(s.id);
        if (!sc) { sc = await store.createScene(m, s.title, s.html); if (s.el) s.el.dataset.sc = sc.id; }
        else if (sc.content !== s.html || sc.title !== s.title) await store.saveScene({ ...sc, title: s.title, content: s.html });
        nodes.push({ ...(keep.get(sc.id) || { status: "brouillon" }), id: sc.id, type: "scene", title: s.title }); keep.delete(sc.id); nw += words(s.html);
      }
      for (const id of keep.keys()) { const sc = store.scenes.get(id); if (sc) store.removeScene(sc).catch(() => {}); }
      p.splice(ci0, end - ci0, { ...p[ci0], title: parts.title || p[ci0].title }, ...nodes);
      // le compteur du jour : les mots gagnés depuis le dernier enregistrement
      const stats = { ...(m.fields.manuscrit.stats || {}) }; const prev = wordsR.current ?? nw; const d = nw - prev; wordsR.current = nw; if (d) { const k = today(); stats[k] = Math.max(0, (stats[k] || 0) + d); }
      await saveMs({ plan: p, stats, last: { ci: ciR.current, pg: W.current ? W.current.S.pg : 0 } }); setSaved("Enregistré");
    }).catch(() => { toast.error("Le texte n'a pas pu être enregistré"); });
    return queue.current; }, [store, saveMs, read]); // eslint-disable-line react-hooks/exhaustive-deps
  const markDirty = () => { dirty.current = true; setSaved("…"); clearTimeout(saveT.current); saveT.current = setTimeout(flush, 900); };
  useEffect(() => () => { flush(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (JSON.stringify(plan) !== JSON.stringify(M.plan || [])) saveMs({ plan }); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* --- le moteur des pages --- */
  const heads = (i, S) => { if (scr) return [i > 0 && i < S.pc ? `${i + 1}.` : "", ""]; const off = chs.slice(0, ciR.current).reduce((a, c) => a + Math.ceil((counts[c.node.id] || 1) / S.nv) * S.nv, 0); const ch = chs[ciR.current]; return [i === 0 ? "" : S.nv === 2 && i % 2 === 0 ? (msR.current.title || "") : (ch?.node.title || ""), String(off + i + 1)]; };
  const headsR = useRef(heads); headsR.current = heads;
  const sfx = useMemo(() => makeSound(() => codex, () => soundR.current), [codex]);
  useLayoutEffect(() => {
    const w = createWriter({ root: R.root.current, body: R.body.current, stage: R.stage.current, book: R.book.current, clip: R.clip.current, inner: R.inner.current, papers: R.papers.current, flow: R.flow.current, measure: R.measure.current },
      { onChange: (s) => setPgS({ pg: s.pg, pc: s.pc, nv: s.nv }), sound: sfx, heads: (i, S) => headsR.current(i, S), onEdge: (d) => goCh(ciR.current + d, d < 0), barH: () => R.fmt.current?.offsetHeight || 0, topH: () => R.top.current?.getBoundingClientRect().bottom || 56 });
    W.current = w; return () => w.destroy(); }, [sfx]); // eslint-disable-line react-hooks/exhaustive-deps
  const PR = { ...DEF_PRINT, ...(M.print || {}) }; const fmtP = fmtOfPrint(PR);
  const cfg = () => ({ mode, size: txt.size, lhr: txt.lh, lines: ["ligne", "quadrille", "points"].includes(M.lines) ? M.lines : "", ratio: 4 / 3, zoom: ui.zoom || 1,
    print: scr ? { w: PAGE_SIZES[SC.size].w, h: PAGE_SIZES[SC.size].h, pt: 12, lead: 1, m: { top: SC_MARGINS.top, bottom: SC_MARGINS.bottom, inner: SC_MARGINS.left, outer: SC_MARGINS.right, left: SC_MARGINS.left, right: SC_MARGINS.right } }
      : { w: fmtP.w, h: fmtP.h, pt: PR.pt, lead: PR.lead, m: marginsFor(PR, M.pages || 200) } });
  const htmlOf = (ch) => (scr ? cleanScript(store.scenes.get(ch.scenes[0]?.id)?.content || "") || '<p class="sh"><br></p>' : chapterHtml(ch, store.scenes, read));
  const relayout = (keepPg = true) => { const w = W.current; if (!w) return; const k = keepPg && w.S.pc ? w.S.pg / w.S.pc : 0; w.layout(cfg()); if (keepPg) w.setPg(Math.round(k * w.S.pc)); measureAll(); };
  const measureAll = () => { const w = W.current; if (!w) return; const c = {}; chs.forEach((ch, i) => { c[ch.node.id] = i === ciR.current ? w.S.pc : w.measure(htmlOf(ch)); }); setCounts(c); setTimeout(() => w.heads(), 0); };
  const decorate = () => { const fl = R.flow.current; if (scr) { markContinued(fl); return; } const h = fl.querySelector("h1.ms-ch"); if (h) h.dataset.kick = uniteDe(msR.current?.fields?.manuscrit).Mot + " " + (ciR.current + 1);
    fl.querySelectorAll("figure").forEach((f) => { f.contentEditable = "false"; const yt = f.dataset.yt; if (yt && !f.querySelector(".ms-yt")) f.insertAdjacentHTML("afterbegin", ytCard(yt)); let cap = f.querySelector("figcaption"); if (!cap) { cap = document.createElement("figcaption"); f.append(cap); } cap.contentEditable = read ? "false" : "true"; }); };
  const loadCh = (i, pg = 0) => { const w = W.current; const ch = chs[i]; if (!w || !ch) return; ciR.current = i; w.load(htmlOf(ch), pg); decorate(); w.paginate(true); if (pg) w.setPg(Math.max(0, Math.min(pg, (w.S?.pc || 1) - 1))); /* revenir au chapitre précédent demande sa dernière page : bornée, sinon la page reste blanche */ wordsR.current = ch.scenes.reduce((a, n) => a + words(store.scenes.get(n.id)?.content), 0); };
  useLayoutEffect(() => { const w = W.current; if (!w) return; w.layout(cfg()); loadCh(ci, M.last?.ci === ci && !startCh ? M.last?.pg || 0 : 0); measureAll(); }, [mode, read]); // eslint-disable-line react-hooks/exhaustive-deps
  // un manuscrit tout neuf : le curseur attend déjà dans la première scène
  useEffect(() => { const t = setTimeout(() => { if (wordsR.current || read) return; const fl = R.flow.current; const p = fl && [...fl.querySelectorAll("p")].pop(); if (!p) return; const r = document.createRange(); r.selectNodeContents(p); r.collapse(false); fl.focus(); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }, 400); return () => clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { relayout(); }, [txt.size, txt.lh, M.lines, JSON.stringify(M.print || {}), SC.size, ui.zoom]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { let t; const on = () => { if (!W.current) return; placeFmt(); const vv = window.visualViewport; if (vv && window.innerWidth < 760 && vv.height < window.innerHeight - 120) { W.current.liftCheck(); return; } clearTimeout(t); t = setTimeout(() => relayout(), 180); }; window.addEventListener("resize", on); return () => { window.removeEventListener("resize", on); clearTimeout(t); }; }); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { W.current?.setRead(read); }, [read]);

  const goCh = async (i, end = false) => { if (i < 0 || i >= chs.length || i === ciR.current) return; await flush(); const b = R.book.current; b.classList.add("fade"); sfx.rustle(0.8); setTimeout(() => { setCi(i); ciR.current = i; loadCh(i, end ? 1e6 : 0); b.classList.remove("fade"); setTimeout(() => sfx.land(), 150); }, 200); };
  const turn = (d) => { const w = W.current; if (!w) return; if (!w.turn(d)) goCh(ciR.current + d, d < 0); };
  const addCh = async () => { await flush(); const p = normPlan(msR.current.fields.manuscrit.plan); const n = chaptersOf(p).length + 1; p.push({ id: uid(), type: "chapter", title: uniteDe(msR.current.fields.manuscrit).Mot + " " + n, state: "brouillon" }); await saveMs({ plan: p }); toast("Nouveau " + uniteDe(msR.current.fields.manuscrit).mot + " : son titre s'écrit sur sa première page"); };
  useEffect(() => { if (reTick) { loadCh(ciR.current, 0); measureAll(); } }, [reTick]); // eslint-disable-line react-hooks/exhaustive-deps
  const prevLen = useRef(chs.length); useEffect(() => { if (chs.length > prevLen.current) { const i = chs.length - 1; setCi(i); ciR.current = i; loadCh(i, 0); measureAll(); } prevLen.current = chs.length; }, [chs.length]); // eslint-disable-line react-hooks/exhaustive-deps

  /* --- l'immersion et la machine à écrire : le chapitre en cours, par-dessus tout --- */
  const [focus, setFocus] = useState(null);
  const openFocus = async (k) => { await flush(); setPanel(null); setWriting(false); setFocus(k); };
  // la feuille choisie (le papier de la page, l'encre, la police du texte), pour la session Immersion
  const feuille = () => { try { const pg = R.papers.current?.querySelector(".ms-pg"), fl = R.flow.current, a = pg && getComputedStyle(pg), b = fl && getComputedStyle(fl); return { background: a ? a.background : "", color: b?.color, fontFamily: b?.fontFamily, fontSize: b?.fontSize, lineHeight: b?.lineHeight }; } catch (_) { return {}; } };
  const fromFocus = (html, done) => { const fl = R.flow.current; if (!fl) return; fl.innerHTML = html; fl.querySelectorAll(".fw-cur").forEach((x) => x.classList.remove("fw-cur")); decorate(); markDirty(); if (done) { W.current.paginate(true); setFocus(null); setTimeout(() => W.current.follow(), 60); } };
  /* --- la barre d'écriture, la bulle, les images --- */
  const placeFmt = () => { const bar = R.fmt.current; if (!bar) return; if (window.innerWidth < 760) { const vv = window.visualViewport; bar.style.top = ((vv ? vv.offsetTop + vv.height : window.innerHeight) - bar.offsetHeight) + "px"; bar.style.bottom = "auto"; } else { bar.style.top = ""; bar.style.bottom = ""; } };
  useLayoutEffect(placeFmt);
  const exec = (cmd, val) => { R.flow.current.focus(); if (lastRange.current && !R.flow.current.contains(window.getSelection().anchorNode)) { const s = window.getSelection(); s.removeAllRanges(); s.addRange(lastRange.current); } try { document.execCommand("styleWithCSS", false, cmd === "hiliteColor"); } catch (_) { /* rien */ } document.execCommand(cmd, false, val); markDirty(); W.current.follow(); };
  const block = (tag) => { const s = window.getSelection(); if (!s.rangeCount) return; let n = s.anchorNode; const fl = R.flow.current; while (n && n.parentNode !== fl) n = n.parentNode; if (n && n.matches && n.matches("h1.ms-ch")) return; exec("formatBlock", n && n.tagName === tag.toUpperCase() ? "P" : tag); };
  const align = (k) => exec({ left: "justifyLeft", center: "justifyCenter", right: "justifyRight", justify: "justifyFull" }[k]);
  const sceneBreak = () => { R.flow.current.focus(); document.execCommand("insertHTML", false, `<h2 class="ms-sc">Nouvelle scène</h2><p><br></p>`); markDirty(); W.current.follow(); };
  /* --- le scénario : chaque paragraphe est un élément (séquence, action, personnage…) --- */
  const [scEl, setScEl] = useState("sh");
  const curBlock = () => { const s = window.getSelection(); const fl = R.flow.current; if (!s.rangeCount || !fl.contains(s.anchorNode)) return null; let n = s.anchorNode; while (n && n.parentNode !== fl) n = n.parentNode; return n && n.nodeType === 1 ? n : null; };
  const elOf = (b) => (b && [...b.classList].find((x) => SC_KEYS.has(x))) || "sa";
  const caretIn = (b, atEnd = true) => { const r = document.createRange(); r.selectNodeContents(b); r.collapse(!atEnd); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); };
  const setEl = (k, b) => { const fl = R.flow.current; if (!b) { if (lastRange.current) { const s = window.getSelection(); s.removeAllRanges(); s.addRange(lastRange.current); } b = curBlock() || (lastBlock.current && fl.contains(lastBlock.current) ? lastBlock.current : null); } if (!b) return;
    SC_KEYS.forEach((x) => b.classList.remove(x)); b.classList.add(k); setScEl(k); markContinued(fl); fl.focus(); if (!fl.contains(window.getSelection().anchorNode)) caretIn(b); markDirty(); W.current.paginate(); W.current.follow(); };
  const scKey = (e) => { const b = curBlock(); if (!b) return false; const k = elOf(b);
    if (e.key === "Tab") { e.preventDefault(); const nk = e.shiftKey ? (Object.keys(NEXT_ON_TAB).find((x) => NEXT_ON_TAB[x] === k) || "sa") : NEXT_ON_TAB[k] || "sa"; setEl(nk, b); return true; }
    if (e.key !== "Enter" || e.shiftKey) return false;
    e.preventDefault(); const empty = !b.textContent.replace(/\u00a0/g, " ").trim();
    if (empty && k !== "sa") { setEl("sa", b); return true; }
    if (k === "sp") { const t = b.textContent.trim(); if (!t.startsWith("(") || !t.endsWith(")")) { if (!t.startsWith("(")) b.insertBefore(document.createTextNode("("), b.firstChild); if (!t.endsWith(")")) b.append(")"); b.normalize(); caretIn(b); } }
    const s = window.getSelection(); const r = document.createRange(); r.selectNodeContents(b); r.setStart(s.getRangeAt(0).endContainer, s.getRangeAt(0).endOffset); const atEnd = !r.toString().length;
    if (!atEnd) { document.execCommand("insertParagraph"); const nb = curBlock(); if (nb && nb !== b) { SC_KEYS.forEach((x) => nb.classList.remove(x)); nb.classList.add(k); } }
    else { const np = document.createElement("p"); np.className = NEXT_ON_ENTER[k] || "sa"; np.innerHTML = "<br>"; b.after(np); caretIn(np, false); setScEl(np.className); }
    markContinued(R.flow.current); markDirty(); W.current.paginate(); W.current.follow(); return true; };
  // « INT. » ou « EXT. » au début d'une ligne d'action : c'est une séquence
  const scAuto = () => { const b = curBlock(); if (!b) return; const k = elOf(b); setScEl(k); if (k === "sa" && /^(INT|EXT|I\/E|INT\.\/EXT|EXT\.\/INT)\.\s/i.test(b.textContent)) setEl("sh", b); };
  const scNames = () => { const m = new Map(); R.flow.current?.querySelectorAll("p.sc").forEach((p) => { const n = charName(p.textContent); if (n) m.set(n, (m.get(n) || 0) + 1); }); return [...m.entries()].sort((a, b) => b[1] - a[1]).map((x) => x[0]); };
  const putName = (n) => { const b = curBlock() || lastBlock.current; if (!b) return; b.textContent = n; setEl("sc", b); caretIn(b); };
  // une nouvelle page : un saut de page (<hr>) après le paragraphe du curseur, ou à la fin du livre ; le curseur l'attend en haut
  const newPage = (atEnd = false) => { const fl = R.flow.current; if (!fl || read) return; const hr = document.createElement("hr"); const p = document.createElement("p"); p.innerHTML = "<br>";
    let at = atEnd ? null : curBlock() || (lastBlock.current && fl.contains(lastBlock.current) ? lastBlock.current : null); if (at && at.matches && at.matches("h1.ms-ch")) at = at.nextElementSibling || at;
    if (at) at.after(hr, p); else fl.append(hr, p); fl.focus(); caretIn(p, false); markDirty(); W.current.paginate(); setTimeout(() => { const w = W.current; if (atEnd) w.jump(Math.max(0, w.S.pc - 1)); w.follow(); }, 60); setWriting(true); };
  // le récit : les scènes (ou les séquences) dans l'ordre, pour la grille des personnages et des causes
  const goScene = async (sc) => { setPicker(null);
    if (scr) { const [head, n] = [sc.title.toLocaleUpperCase("fr").replace(/\s+/g, " "), +(sc.key.split("#").pop() || 1)]; let k = 0; const h = [...R.flow.current.querySelectorAll("p.sh")].find((p) => p.textContent.trim().toLocaleUpperCase("fr").replace(/\s+/g, " ") === head && ++k === n); if (h) setTimeout(() => W.current.reveal(h), 80); return; }
    if (sc.ch !== ciR.current) { await goCh(sc.ch); await new Promise((r) => setTimeout(r, 380)); }
    const h = R.flow.current.querySelector(`h2.ms-sc[data-sc="${CSS.escape(sc.key)}"]`); if (h) W.current.reveal(h); };
  // aller à un passage (une note, un retour) : le bon chapitre, puis la citation dans le texte, sélectionnée
  const goTo = async (ci2, quote) => { if (ci2 != null && ci2 !== ciR.current && ci2 < chs.length) { await goCh(ci2); await new Promise((r) => setTimeout(r, 380)); }
    const q = String(quote || "").replace(/\s+/g, " ").trim().slice(0, 60).toLocaleLowerCase("fr"); if (!q) return; const fl = R.flow.current; const tw = document.createTreeWalker(fl, NodeFilter.SHOW_TEXT); let nd;
    while ((nd = tw.nextNode())) { const j = nd.data.replace(/\s+/g, " ").toLocaleLowerCase("fr").indexOf(q.slice(0, Math.min(q.length, Math.max(8, nd.data.length)))); if (j >= 0) { const r = document.createRange(); r.setStart(nd, j); r.setEnd(nd, Math.min(nd.data.length, j + q.length)); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); W.current.reveal(r); if (window.innerWidth < 760) setPanel(null); return; } }
    toast("Ce passage a changé depuis : il n'est plus dans le texte"); };
  // coller : nettoyé (jamais le code d'une autre page), mais la mise en page reste — gras, italique, titres ; pour un scénario, ses éléments
  const pasteIn = (h, t) => { const fl = R.flow.current; const html = scr ? pasteScript(h, t) : h ? cleanHtml(h) : textToHtml(t);
    const box = document.createElement("div"); box.innerHTML = html || ""; const blocks = [...box.children]; const b = curBlock();
    if (!blocks.length) { document.execCommand("insertText", false, t); return; }
    const empty = b && !b.textContent.trim() && !b.querySelector("img") && !(b.matches && b.matches("h1.ms-ch,h2.ms-sc"));
    if (blocks.length === 1 && !(scr && empty)) { document.execCommand("insertHTML", false, blocks[0].innerHTML); }
    else { if (b && empty) b.replaceWith(...blocks); else if (b) { const r = document.createRange(); r.selectNodeContents(b); r.setEnd(window.getSelection().getRangeAt(0).startContainer, window.getSelection().getRangeAt(0).startOffset); if (!r.toString().length && !b.matches("h1.ms-ch,h2.ms-sc")) b.before(...blocks); else b.after(...blocks); } else fl.append(...blocks); caretIn(blocks[blocks.length - 1]); }
    decorate(); markDirty(); W.current.paginate(); W.current.follow(); if (blocks.length > 3) toast(scr ? `${blocks.length} éléments collés, mis en page comme un scénario` : `${blocks.length} paragraphes collés, mise en forme gardée`); };
  const curSize = () => { const s = window.getSelection(); if (!s.rangeCount) return txt.size; let n = s.anchorNode; if (n && n.nodeType === 1 && n.childNodes[s.anchorOffset]) n = n.childNodes[s.anchorOffset]; if (n && n.nodeType === 3) n = n.parentElement; return n && R.flow.current.contains(n) ? Math.round(parseFloat(getComputedStyle(n).fontSize)) : txt.size; };
  const setSize = (px) => { px = Math.max(8, Math.min(96, Math.round(px))); const fl = R.flow.current; const s = window.getSelection(); if ((!s.rangeCount || !fl.contains(s.anchorNode)) && lastRange.current) { s.removeAllRanges(); s.addRange(lastRange.current); } if (!s.rangeCount) return; fl.focus();
    if (s.isCollapsed) { let n = s.anchorNode; while (n && n.parentNode !== fl) n = n.parentNode; if (!n || n.nodeType !== 1) return; const r = document.createRange(); r.selectNodeContents(n); s.removeAllRanges(); s.addRange(r); }
    try { document.execCommand("styleWithCSS", false, false); } catch (_) { /* rien */ } document.execCommand("fontSize", false, "7"); const made = [];
    fl.querySelectorAll('font[size="7"], span[style*="xxx-large"]').forEach((f) => { const sp = document.createElement("span"); sp.style.fontSize = px + "px"; while (f.firstChild) sp.append(f.firstChild); f.replaceWith(sp); made.push(sp); sp.querySelectorAll("span[style*='font-size']").forEach((x) => { x.style.fontSize = ""; if (!x.getAttribute("style")) x.replaceWith(...x.childNodes); }); });
    if (made.length) { const r = document.createRange(); r.setStartBefore(made[0]); r.setEndAfter(made[made.length - 1]); s.removeAllRanges(); s.addRange(r); lastRange.current = r.cloneRange(); }
    markDirty(); W.current.follow(); setBub((b) => (b ? { ...b, n: (b.n || 0) + 1 } : b)); };
  const fix = (all) => { const fl = R.flow.current; const s = window.getSelection(); const rng = !all && s.rangeCount && !s.isCollapsed ? s.getRangeAt(0) : null; const tw = document.createTreeWalker(fl, NodeFilter.SHOW_TEXT); let tot = 0; let nd;
    while ((nd = tw.nextNode())) { if (rng && !rng.intersectsNode(nd)) continue; if (nd.parentElement.closest("figure,h2.ms-sc")) continue; const [t, n] = typoFr(nd.data); if (t !== nd.data) { nd.data = t; tot += n; } }
    markDirty(); setBub(null); toast(tot ? `${tot} correction${tot > 1 ? "s" : ""} : espaces, apostrophes, guillemets` : "Rien à corriger, la typographie est propre"); };
  const placeNode = (html) => { const fl = R.flow.current; let at = null; const s = window.getSelection(); if (s.rangeCount && fl.contains(s.anchorNode)) { at = s.anchorNode; while (at && at.parentNode !== fl) at = at.parentNode; } if (!at) at = lastBlock.current && fl.contains(lastBlock.current) ? lastBlock.current : fl.lastElementChild; if (at && at.matches && at.matches("h1.ms-ch")) at = at.nextElementSibling || at;
    const box = document.createElement("div"); box.innerHTML = cleanHtml(html) + "<p><br></p>"; const nodes = [...box.childNodes]; if (at) at.after(...nodes); else fl.append(...nodes); decorate(); markDirty(); W.current.paginate(); setTimeout(() => W.current.reveal(nodes[0]), 60); };
  const insertImg = (url) => { if (!url) return; placeNode(`<figure class="m"><img src="${esc(url)}" alt=""><figcaption></figcaption></figure>`); };
  // un repère musique : le lecteur le lance d'un toucher (comme dans Alexandrie et l'ancien éditeur de chapitres)
  const insertCue = (url, title) => { const e = (x) => String(x).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); const t = (title || "Musique").trim().slice(0, 120); placeNode(`<p><span class="sx-music-cue" contenteditable="false" data-track="${e(url)}" data-title="${e(t)}">${e(t)}</span></p>`); toast.success("Repère musique posé"); };
  const insertYt = (u) => { const id = ytId(u); if (!id) { toast("Ce lien n'est pas une vidéo YouTube"); return false; } placeNode(`<figure class="l ms-ytf" data-yt="${id}"><figcaption></figcaption></figure>`); return true; };
  const removeFig = (f) => { f.remove(); setFig(null); markDirty(); W.current.paginate(true); toast("Image retirée"); };

  /* --- les post-its (Nexus OS) : accrochés à un paragraphe, ils suivent le texte quand les pages bougent ; rangés par chapitre --- */
  const chId = chs[ci]?.node?.id || "";
  const posts = (M.posts || {})[chId] || [];
  const [postPos, setPostPos] = useState({}); const postDrag = useRef(null);
  const savePosts = (L) => saveMs({ posts: { ...(msR.current.fields.manuscrit.posts || {}), [chId]: L } });
  const kids = () => [...(R.flow.current?.children || [])].filter((x) => !x.matches("h1.ms-ch"));
  const pw = () => (W.current?.S?.pw || 400);
  const ancre = (x, y) => { const K = kids(); let best = 0; let bd = 1e9; K.forEach((k, i) => { const r = k.getClientRects()[0] || k.getBoundingClientRect(); const d = Math.abs(r.top - y) + Math.abs(r.left - x) * 0.3; if (d < bd) { bd = d; best = i; } }); const k = K[best]; const r = k ? (k.getClientRects()[0] || k.getBoundingClientRect()) : { left: x, top: y }; return { p: best, dx: (x - r.left) / pw(), dy: y - r.top }; };
  useEffect(() => { if (!posts.length || read || hidden) return undefined; const place = () => { if (postDrag.current) return; const inn = R.inner.current; if (!inn) return; const ir = inn.getBoundingClientRect(); const K = kids(); const o = {};
      posts.forEach((q) => { const el = K[Math.min(q.p || 0, K.length - 1)]; const rc = el ? (el.getClientRects()[0] || el.getBoundingClientRect()) : { left: ir.left, top: ir.top }; o[q.id] = [rc.left - ir.left + (q.dx || 0) * pw(), rc.top - ir.top + (q.dy || 0)]; });
      setPostPos((v) => (JSON.stringify(v) === JSON.stringify(o) ? v : o)); };
    place(); const t = setInterval(place, 700); window.addEventListener("resize", place); return () => { clearInterval(t); window.removeEventListener("resize", place); }; }, [chId, posts.length, read, hidden, mode]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!posts.length || document.getElementById("ms-wf-caveat")) return; const l = document.createElement("link"); l.id = "ms-wf-caveat"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Caveat:wght@500&display=swap"; document.head.append(l); }, [posts.length]);
  const ajoutPost = (x, y) => { const q = { id: "pp" + uid(), t: "", col: 0, ...ancre(x, y) }; savePosts([...posts, q]); setTimeout(() => document.querySelector(`[data-mspost="${q.id}"] .ms-post-t`)?.focus(), 60); };
  const postDown = (e, q) => { if (e.target.closest("button") || e.button) return; e.preventDefault(); const el = e.currentTarget.parentElement; const x0 = e.clientX; const y0 = e.clientY; const l0 = parseFloat(el.style.left); const t0 = parseFloat(el.style.top); postDrag.current = q.id; el.classList.add("tient");
    const mv = (ev) => { el.style.left = l0 + ev.clientX - x0 + "px"; el.style.top = t0 + ev.clientY - y0 + "px"; };
    const up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); el.classList.remove("tient"); const r = el.getBoundingClientRect(); postDrag.current = null; savePosts(posts.map((v) => (v.id === q.id ? { ...v, ...ancre(r.left + 2, r.top + 2) } : v))); };
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); };
  // le clic droit (ou l'appui long) dans le texte : post-it, musique, image, vidéo, pause, éléments du scénario
  const menuTexte = (e) => { if (read) return; e.preventDefault(); e.stopPropagation(); const x = e.clientX; const y = e.clientY;
    try { const rg = document.caretRangeFromPoint ? document.caretRangeFromPoint(x, y) : null; if (rg && R.flow.current.contains(rg.startContainer)) { const sel = window.getSelection(); if (sel.isCollapsed) { sel.removeAllRanges(); sel.addRange(rg); } lastRange.current = rg.cloneRange(); } } catch (_) { /* rien */ }
    showMenu(Math.min(x, window.innerWidth - 260), y, [
      { label: "Post-it ici", onClick: () => ajoutPost(x, y) }, "-",
      { label: "Musique…", onClick: async () => { const u = await labPrompt("Le lien de la musique (YouTube ou un fichier en ligne)", ""); if (!u || !u.trim()) return; const t = await labPrompt("Son titre", "Musique"); insertCue(u.trim(), t || "Musique"); } },
      { label: "Image…", onClick: () => setPicker("img") },
      { label: "Vidéo YouTube…", onClick: async () => { const u = await labPrompt("Le lien de la vidéo YouTube", ""); if (u && u.trim()) insertYt(u.trim()); } },
      ...(scr ? ["-", ...SC_EL.slice(0, 5).map(([k, n]) => ({ label: n, onClick: () => setEl(k) }))] : [{ label: "Pause ✦", onClick: () => { R.flow.current.focus(); document.execCommand("insertHTML", false, '<p class="ms-sep">✦</p><p><br></p>'); markDirty(); } }, { label: "Nouvelle page", onClick: () => newPage() }]),
      "-", { label: "Corriger la typographie", onClick: () => fix(true) },
    ], "Dans le texte"); };

  /* --- les gestes et le texte --- */
  useEffect(() => {
    const fl = R.flow.current;
    const onInput = () => { if (scr) scAuto(); markDirty(); W.current.follow(); if (!read) setWriting(true); };
    const onKey = (e) => { if (scr && !e.isComposing && scKey(e)) return; if (e.key === "PageDown") { e.preventDefault(); turn(1); return; } if (e.key === "PageUp") { e.preventDefault(); turn(-1); return; } };
    const onPaste = (e) => { e.preventDefault(); const cd = e.clipboardData || window.clipboardData; pasteIn(cd.getData("text/html") || "", cd.getData("text/plain") || ""); };
    const onDrop = (e) => e.preventDefault();
    const onClick = (e) => { const f = e.target.closest("figure"); if (f && !e.target.closest("figcaption") && !read) { e.preventDefault(); setFig({ el: f, r: f.getBoundingClientRect() }); } else setFig(null); };
    const onFocus = () => { if (!read) setWriting(true); };
    const onBlur = () => setTimeout(() => { const a = document.activeElement; if (!fl.contains(a) && !R.fmt.current?.contains(a) && !a?.closest?.(".msx-bub")) setWriting(false); }, 180);
    fl.addEventListener("input", onInput); fl.addEventListener("keydown", onKey); fl.addEventListener("paste", onPaste); fl.addEventListener("drop", onDrop); fl.addEventListener("click", onClick); fl.addEventListener("focus", onFocus); fl.addEventListener("blur", onBlur);
    const onSel = () => { const s = window.getSelection(); if (s.rangeCount && fl.contains(s.anchorNode)) { lastRange.current = s.getRangeAt(0).cloneRange(); let n = s.anchorNode; while (n && n.parentNode !== fl) n = n.parentNode; if (n) { lastBlock.current = n; if (scr && n.nodeType === 1) setScEl(elOf(n)); } W.current.follow(); }
      if (document.activeElement?.closest?.(".msx-bub")) return;
      if (read || !s.rangeCount || s.isCollapsed || !fl.contains(s.anchorNode) || !fl.contains(s.focusNode)) { setBub(null); return; } const r = s.getRangeAt(0).getBoundingClientRect(); setBub((b) => ({ r, n: b?.n || 0 })); };
    document.addEventListener("selectionchange", onSel);
    const onKeyW = (e) => { if (e.key === "Escape") { if (imm) setImm(false); else if (panel) setPanel(null); else setFig(null); } if (document.activeElement !== fl && !e.target.closest?.("input,textarea,select")) { if (e.key === "ArrowRight" || e.key === "PageDown") turn(1); if (e.key === "ArrowLeft" || e.key === "PageUp") turn(-1); } };
    window.addEventListener("keydown", onKeyW);
    return () => { fl.removeEventListener("input", onInput); fl.removeEventListener("keydown", onKey); fl.removeEventListener("paste", onPaste); fl.removeEventListener("drop", onDrop); fl.removeEventListener("click", onClick); fl.removeEventListener("focus", onFocus); fl.removeEventListener("blur", onBlur); document.removeEventListener("selectionchange", onSel); window.removeEventListener("keydown", onKeyW); };
  }); // eslint-disable-line react-hooks/exhaustive-deps

  const openPanel = (k) => { flush(); setPanel((p) => (p === k ? null : k)); setWriting(false); };
  const [cueDirect, setCueDirect] = useState(false); // « Poser une musique ici » depuis Musique : Médias s'ouvre déjà sur le choix
  const poserMusique = () => { setCueDirect(true); flush(); setPanel("images"); setWriting(false); };
  const back = async () => { await flush(); onBack(); };
  const off = chs.slice(0, ci).reduce((a, c) => a + Math.ceil((counts[c.node.id] || 1) / pgS.nv) * pgS.nv, 0); const total = chs.reduce((a, c, i) => a + Math.ceil(((i === ci ? pgS.pc : counts[c.node.id]) || 1) / pgS.nv) * pgS.nv, 0);
  const pa = off + pgS.pg + 1; const pb = Math.min(off + pgS.pg + pgS.nv, off + pgS.pc);
  const phone = typeof window !== "undefined" && window.innerWidth < 760;
  const numTxt = scr ? (mode !== "livre" ? "Scénario" : `p. ${pgS.pg + 1} / ${pgS.pc}`) : mode !== "livre" ? `Ch. ${ci + 1} / ${chs.length}` : (pgS.nv === 2 && pb > pa ? `p. ${pa}–${pb}` : `p. ${pa}`) + ` / ${total || "…"}`;
  const fontF = scr ? TFONTS.machine[2] : TFONTS[txt.font]?.[2] || "";
  const cls = "ax-reader lb msx" + (codex ? ` cx-r cxt-${cxT} cxf-${cxF}` : "") + (look ? ` has-look look-${look.key} tex-${look.tex}` + (look.dark ? " look-dark" : " look-light") : "") + (imm ? " imm" : "") + (hidden ? " msx-hidden" : "") + (codex || scr ? "" : ` age-${(M.paper || {}).age || 0}`) + (scr ? " ms-script" + (SC.numbers ? " sc-num" : "") + (SC.lang === "en" ? " sc-en" : "") : "") + (writing && !read ? " writing" : "") + (read ? " ms-read" : "") + (txt.indent && !scr ? " ms-indent" : "") + " m-" + mode + (pgS.nv === 1 || mode !== "livre" ? " ms-one" : "") + (mode !== "livre" ? " ms-scroll" : "") + (mode === "machine" ? " ms-machine" : "");
  const style = { "--h": M.hue ?? 12, ...(look ? { "--bk-d": `"${look.d}"`, "--bk-r": `"${look.r}"`, "--paper": look.p, "--paper-2": look.p2, "--paper-3": look.p3, "--ink": look.ink, "--ink-2": look.ink2, "--acc": look.acc, "--orn": `"${look.orn}"` } : {}), "--mf": fontF || "var(--bk-r, var(--ax-read, Spectral)), var(--ax-read, Georgia), serif", "--malign": txt.align === "left" ? "left" : "justify" };
  const atStart = pgS.pg === 0 && ci === 0; const atEnd = pgS.pg + pgS.nv >= pgS.pc && ci === chs.length - 1;
  const railBtn = (k, label, Icon, fn, on) => <button key={k} className={on ? "on" : ""} onClick={fn} data-testid={`ms-rail-${k}`}><Icon size={20} /><span>{label}</span></button>;

  return createPortal(
    <div ref={R.root} className={cls} style={style} data-testid="ms-writer" role="dialog" aria-modal="true" aria-label={ms.title}>
      <header ref={R.top} className="msx-top">
        <button className="ax-rb msx-ib" onClick={back} title={exitLabel || "Ranger le manuscrit"} aria-label={exitLabel || "Retour à tes manuscrits"} data-testid="ms-back"><IoArrowBack size={16} /></button>
        <div className="msx-tt"><span className="mono">{read ? "LECTURE" : scr ? "SCÉNARIO" : "MANUSCRIT"} · {scr ? (mode === "livre" ? `≈ ${pgS.pc} MIN` : "COURIER 12") : phone ? `${uniteDe(ms.fields.manuscrit).abr.toUpperCase()} ${ci + 1}/${chs.length}` : `CHAPITRE ${ci + 1} / ${chs.length}`}</span><b>{ms.title}</b></div>
        {!read && <VersionChip store={store} getMs={() => msR.current} getStore={() => storeR.current} flush={flush} onSwitch={onSwitch} saveMs={saveMs} chScenes={() => chs[ciR.current]?.scenes || []} chTitle={() => chs[ciR.current]?.node.title || ""} onRestored={() => setReTick((t) => t + 1)} />}
        {!read && !scr && <ModeChip down reg={M.immersions || []} mode={mode} setMode={(m) => { if (m === "immersion") openFocus(m); else { flush(); setU("mode", m); } }} />}
        <span className="grow" />
        <div className="msx-wl" role="tablist" aria-label="Écrire ou lire">
          <button role="tab" aria-selected={!read} className={!read ? "on" : ""} onClick={() => { if (read) setRead(false); }} data-testid="ms-wl-write"><IoCreateOutline size={14} />{!phone && <span>Écrire</span>}</button>
          <button role="tab" aria-selected={read} className={read ? "on" : ""} onClick={async () => { await flush(); setPanel(null); setWriting(false); if (scr) setRead(true); else onRead(); }} title={scr ? "Lire le scénario sans pouvoir le modifier" : "Ton livre tel que le verront tes lecteurs"} data-testid="ms-wl-read"><IoEyeOutline size={14} />{!phone && <span>Lire</span>}</button>
        </div>
        <span className="msx-saved mono">{saved}</span>
        <div className="msx-pager">
          {mode === "livre" && <button className="ax-rb msx-ib msx-start" onClick={() => { if (W.current.S.pg === 0 && ci > 0 && read) goCh(0); else W.current.jump(0); }} title="Revenir au début du chapitre" aria-label="Revenir au début" data-testid="ms-start"><IoPlaySkipBackOutline size={15} /></button>}
          <button className="ax-rb msx-ib msx-pv" disabled={atStart && mode === "livre"} onClick={() => (mode === "livre" ? turn(-1) : goCh(ci - 1))} aria-label={mode === "livre" ? "Page précédente" : "Chapitre précédent"} data-testid="ms-prev"><IoChevronBack size={16} /></button>
          <span className="msx-num mono" data-testid="ms-num">{numTxt}</span>
          <button className="ax-rb msx-ib msx-pv" disabled={atEnd && mode === "livre"} onClick={() => (mode === "livre" ? turn(1) : goCh(ci + 1))} aria-label={mode === "livre" ? "Page suivante" : "Chapitre suivant"} data-testid="ms-next"><IoChevronForward size={16} /></button>
        </div>
        <button className="ax-rb msx-ib" onClick={() => { setImm(true); setPanel(null); try { document.documentElement.requestFullscreen?.().catch(() => {}); } catch (_) { /* rien */ } }} title="Plein écran : rien que ton livre et l'écriture" aria-label="Plein écran" data-testid="ms-imm"><IoScanOutline size={16} /></button>
      </header>
      <div ref={R.body} className="msx-body">
        <div ref={R.stage} className="msx-stage">
          <div ref={R.book} className="msx-book">
            <div ref={R.clip} className="msx-clip"><div ref={R.inner} className="msx-inner"><div ref={R.papers} className="msx-papers" /><div ref={R.flow} className="msx-flow" contentEditable={!read} suppressContentEditableWarning spellCheck lang="fr" role="textbox" aria-multiline="true" aria-label="Le texte du chapitre" data-testid="ms-flow" onContextMenu={menuTexte} />
              {!read && mode !== "focus" && posts.length > 0 && <div className="ms-posts">{posts.map((q) => { const xy = postPos[q.id]; if (!xy) return null; return (
                <div key={q.id} className={"ms-post c" + (q.col || 0)} data-mspost={q.id} style={{ left: xy[0], top: xy[1], "--r": `${((q.id.charCodeAt(2) || 0) % 7) - 3}deg` }}>
                  <div className="ms-post-h" onPointerDown={(e) => postDown(e, q)}><span>{["NOTE", "IDÉE", "À REVOIR", "QUESTION"][q.col || 0]}</span>
                    <button onClick={() => savePosts(posts.map((v) => (v.id === q.id ? { ...v, col: ((v.col || 0) + 1) % 4 } : v)))} aria-label="Couleur">●</button>
                    <button onClick={() => savePosts(posts.filter((v) => v.id !== q.id))} aria-label="Retirer le post-it">✕</button></div>
                  <div className="ms-post-t" contentEditable suppressContentEditableWarning onBlur={(e) => { const t = e.currentTarget.textContent.slice(0, 400); if (t !== (q.t || "")) savePosts(posts.map((v) => (v.id === q.id ? { ...v, t } : v))); }}>{q.t || ""}</div>
                </div>); })}</div>}
            </div></div>
            <div className="msx-gutter" aria-hidden="true" />

            <div className="msx-tabs" role="tablist" aria-label="Chapitres">
              {chs.map((c, i) => <button key={c.node.id} role="tab" aria-selected={i === ci} className={"msx-tab" + (i === ci ? " on" : "")} data-t={c.node.title} aria-label={`${uniteDe(ms.fields.manuscrit).Mot} ${i + 1} : ${c.node.title}`} onClick={() => goCh(i)} data-testid={`ms-tab-${i}`}>{i + 1}</button>)}
              {!read && <button className="msx-tab add" title={`Nouveau ${uniteDe(ms.fields.manuscrit).mot}`} aria-label={`Nouveau ${uniteDe(ms.fields.manuscrit).mot}`} onClick={addCh} data-testid="ms-addch">+</button>}
            </div>
          </div>
        </div>
        {mode === "livre" && <><button className="msx-edge l" disabled={atStart} onClick={() => turn(-1)} aria-label="Page précédente"><IoChevronBack size={24} /></button>{atEnd && !read && !scr ? <button className="msx-edge r msx-addpg" onClick={() => newPage(true)} title="Ajouter une page à la fin" aria-label="Ajouter une page" data-testid="ms-addpage"><IoAdd size={22} /><small>Page</small></button>
          : <button className="msx-edge r" disabled={atEnd} onClick={() => turn(1)} aria-label="Page suivante"><IoChevronForward size={24} /></button>}</>}
        <div className="msx-measure" aria-hidden="true"><div ref={R.measure} className="msx-flow" /></div>
      </div>
      {musique && (musique.musicBar || musique.musicMini) && <div className={"msx-musique" + (musique.musicMini ? " mini" : "")} data-testid="ms-musique">{musique.musicBar}{musique.musicMini}</div>}
      <nav className="msx-rail" aria-label="Outils du manuscrit">
        {railBtn("plan", scr ? "Séquences" : "Plan", IoListOutline, () => openPanel("plan"), panel === "plan")}
        {scr && railBtn("titre", "Titre", IoColorPaletteOutline, () => { flush(); setPicker("relier"); }, false)}
        {!scr && railBtn("papier", "Papier", IoDocumentTextOutline, () => openPanel("papier"), panel === "papier")}
        {railBtn("texte", "Texte", IoTextOutline, () => openPanel("texte"), panel === "texte")}
        {railBtn("musique", "Musique", IoMusicalNotesOutline, () => openPanel("musique"), panel === "musique")}
        {!scr && railBtn("fiches", "Fiches", IoPeopleOutline, () => openPanel("fiches"), panel === "fiches")}
        {railBtn("retours", "Retours", IoChatbubblesOutline, () => openPanel("retours"), panel === "retours")}
        {!read && !scr && railBtn("images", "Médias", IoImageOutline, () => openPanel("images"), panel === "images")}
        {railBtn("publier", scr ? "Exporter" : "Publier", IoShareOutline, () => openPanel("publier"), panel === "publier")}

      </nav>
      {writing && !read && !panel && (
        <div ref={R.fmt} className="msx-fmt" role="toolbar" aria-label="Mise en forme" data-testid="ms-fmt" onMouseDown={(e) => { if (!e.target.closest("input")) e.preventDefault(); }}>
          
          <button onClick={() => exec("undo")} title="Annuler" aria-label="Annuler"><IoArrowUndo size={17} /></button>
          <button onClick={() => exec("redo")} title="Rétablir" aria-label="Rétablir"><IoArrowRedo size={17} /></button><i />
          <button onClick={() => exec("bold")} title="Gras" aria-label="Gras"><b>B</b></button>
          <button onClick={() => exec("italic")} title="Italique" aria-label="Italique"><em style={{ fontFamily: "serif", fontSize: 17 }}>I</em></button>
          <button onClick={() => exec("underline")} title="Souligné" aria-label="Souligné"><u>U</u></button><i />
          {scr ? <>
            <div className="msx-els" role="group" aria-label="Élément du scénario">{SC_EL.map(([k, n]) => <button key={k} className={scEl === k ? "on" : ""} onClick={() => setEl(k)} title={`${n} (Tab change d'élément, Entrée passe au suivant)`} data-testid={`ms-el-${k}`}>{phone ? { sh: "Séq.", sa: "Action", sc: "Perso", sp: "( )", sd: "Dial.", st: "Trans.", ss: "Plan", sx: "Centré" }[k] : n}</button>)}</div>
            {scEl === "sc" && scNames().slice(0, 6).map((n) => <button key={n} className="msx-name" onClick={() => putName(n)}>{n}</button>)}
          </> : <>
          <SizeCtl get={curSize} set={setSize} /><i />
          <button onClick={() => block("h3")} title="Un titre dans le texte" data-testid="ms-h3"><b style={{ fontFamily: "serif", fontSize: 16 }}>T</b><span>Titre</span></button>
          <button onClick={() => block("h4")} title="Un sous-titre" data-testid="ms-h4"><b style={{ fontFamily: "serif", fontSize: 13 }}>T</b><span>Sous-titre</span></button><i />
          <button onClick={() => align("left")} title="Aligner à gauche" aria-label="Aligner à gauche"><AlIc k="left" /></button>
          <button onClick={() => align("center")} title="Centrer" aria-label="Centrer"><AlIc k="center" /></button>
          <button onClick={() => align("right")} title="Aligner à droite" aria-label="Aligner à droite"><AlIc k="right" /></button>
          <button onClick={() => align("justify")} title="Justifier" aria-label="Justifier"><AlIc k="justify" /></button><i />
          <button onClick={() => newPage()} title="Nouvelle page : la suite commence en haut de la page suivante" data-testid="ms-page"><IoDocumentOutline size={16} /><span>Page</span></button>
          <button onClick={sceneBreak} title="Nouvelle scène" data-testid="ms-scene"><IoAdd size={16} /><span>Scène</span></button>
          <button onClick={() => { R.flow.current.focus(); document.execCommand("insertHTML", false, '<p class="ms-sep">✦</p><p><br></p>'); markDirty(); }} title="Un blanc dans la scène ✦" aria-label="Séparateur">✦<span>Pause</span></button>
          <button onClick={() => block("blockquote")} title="Citation" aria-label="Citation">«»<span>Citation</span></button>
          <button onClick={() => { R.flow.current.focus(); document.execCommand("insertHTML", false, '<blockquote class="ms-box"><p><b>À retenir</b></p><p>Ce que le lecteur doit garder en tête.</p></blockquote><p><br></p>'); markDirty(); W.current.follow(); }} title="Un encadré « À retenir »" aria-label="Encadré À retenir" data-testid="ms-box"><IoSquareOutline size={16} /><span>À retenir</span></button>
          <button onClick={() => exec("insertUnorderedList")} title="Liste" aria-label="Liste"><IoListOutline size={17} /><span>Liste</span></button><i />
          <button onClick={() => setPicker("img")} title="Image" aria-label="Image"><IoImageOutline size={17} /><span>Image</span></button>
          </>}
          <button className="msx-done" onClick={() => { R.flow.current.blur(); window.getSelection().removeAllRanges(); setWriting(false); }}><IoCheckmark size={16} /><span>Terminé</span></button>
        </div>
      )}
      {bub && !read && <Bubble r={bub.r} key={bub.n} exec={exec} curSize={curSize} setSize={setSize} fix={() => fix(false)} illu={() => setPicker("img")} topH={() => R.top.current?.getBoundingClientRect().bottom || 56} />}
      {fig && <FigBar f={fig} onClose={() => setFig(null)} onSize={(k) => { fig.el.classList.remove("s", "m", "l"); fig.el.classList.add(k); markDirty(); W.current.paginate(true); setFig({ el: fig.el, r: fig.el.getBoundingClientRect() }); }}
        onCap={() => { const cap = fig.el.querySelector("figcaption"); setFig(null); cap.textContent = cap.textContent || "Légende"; const r = document.createRange(); r.selectNodeContents(cap); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); cap.focus(); markDirty(); }}
        onSwap={fig.el.querySelector("img") ? () => setPicker({ swap: fig.el }) : null} onRemove={() => removeFig(fig.el)} />}
      {panel && <aside className="msx-panel" data-testid={`ms-panel-${panel}`}>
        <div className="msx-ph"><h3>{scr ? { retours: "Notes et retours", plan: "Les séquences", texte: "Page et écriture", musique: "Musique", publier: "Exporter le scénario" }[panel] : { retours: "Notes et retours", plan: "Plan du manuscrit", papier: "Papier et reliure", texte: "Texte", musique: "Musique", images: "Médias : images, vidéos, musique", publier: "Publier", fiches: "En marge : notes et fiches" }[panel]}</h3><button className="ax-rb msx-ib" onClick={() => setPanel(null)} aria-label="Fermer"><IoClose size={16} /></button></div>
        <div className="msx-pb">
          {panel === "retours" && <RetoursPanel store={store} ms={msR.current} getMs={() => msR.current} saveMs={saveMs} chs={chs} ci={ci} scr={scr} quote={() => { const r = lastRange.current; return r && !r.collapsed && R.flow.current?.contains(r.commonAncestorContainer) ? r.toString().replace(/\s+/g, " ").trim().slice(0, 400) : ""; }} goTo={goTo} flush={flush} />}
          {scr && panel === "plan" && <ScriptPlan flow={R.flow} W={W} pc={pgS.pc} mode={mode} tick={saved} />}
          {scr && panel === "texte" && <ScriptText SC={SC} saveSc={(o) => saveMs({ script: { ...SC, ...o } })} zoom={ui.zoom || 1} setZoom={(z) => setU("zoom", z)} mode={mode} setMode={(m) => { flush(); setU("mode", m); }} txt={txt} saveText={(o) => saveMs({ text: { ...txtR.current, ...o } })} sound={sound} setSound={(v) => { setSound(v); try { localStorage.setItem("nx-ms-son", v ? "1" : "0"); } catch (_) { /* rien */ } }} />}
          {scr && panel === "publier" && <ScriptExport ms={msR.current} SC={SC} flow={R.flow} flush={flush} />}
          {!scr && panel === "plan" && <PlanPanel ms={msR.current} chs={chs} ci={ci} counts={counts} scenes={store.scenes} read={read} flow={R.flow} goCh={goCh} W={W} addCh={addCh} saveMs={saveMs} store={store} flush={flush} onLoad={() => loadCh(ciR.current, 0)} close={() => setPanel(null)} />}
          {panel === "papier" && <>{!scr && <><Lab>LA FORME</Lab><div className="msx-chips" data-testid="ms-forme"><Chip on={M.jaq?.format !== "codex"} onClick={() => saveMs({ jaq: { ...(M.jaq || {}), format: "livre" } })}>Livre</Chip><Chip on={M.jaq?.format === "codex"} onClick={() => saveMs({ jaq: { ...(M.jaq || {}), format: "codex", codex: M.jaq?.codex || "lames" } })}>Codex · pages de verre</Chip></div></>}<button className="msx-pri msx-wide" style={{ marginTop: 10 }} onClick={() => setPicker("relier")} data-testid="ms-open-relier"><IoColorPaletteOutline size={16} /> L'atelier du livre : reliure, couverture, papier</button><PaperFields M={M} set={(o) => saveMs(o)} /></>}
          {!scr && panel === "texte" && <TextPanel PR={PR} fmtP={fmtP} setPt={(pt) => saveMs({ print: { ...PR, pt } })} zoom={ui.zoom || 1} setZoom={(z) => setU("zoom", z)} openPrint={() => setPicker("print")} txt={txt} mode={mode} setMode={(m) => { if (m === "immersion") openFocus(m); else { flush(); setU("mode", m); } }} saveText={(o) => saveMs({ text: { ...txtR.current, ...o } })} sound={sound} setSound={(v) => { setSound(v); try { localStorage.setItem("nx-ms-son", v ? "1" : "0"); } catch (_) { /* rien */ } }} fixAll={() => fix(true)} read={read} />}
          {!scr && panel === "fiches" && <FichesPanel key={chs[ci]?.node.id || "x"} store={store} ms={msR.current} ch={chs[ci]} chText={() => R.flow.current?.textContent || ""} saveMs={saveMs} read={read} />}
          {panel === "musique" && <MusicPanel radio={radio} flow={R.flow} scr={scr} onPose={poserMusique} />}
          {panel === "images" && <ImagesPanel ouvrirCue={cueDirect} onCueVu={() => setCueDirect(false)} flow={R.flow} pick={() => setPicker("img")} yt={insertYt} cue={insertCue} cid={M.creation_id || ""} reveal={(f) => W.current.reveal(f)} swap={(f) => setPicker({ swap: f })} remove={(f) => removeFig(f)} />}
          {!scr && panel === "publier" && <PublishPanel ms={msR.current} chs={chs} store={store} getStore={() => storeR.current} saveMs={saveMs} getMs={() => msR.current} flush={flush} words={chs.reduce((a, c) => a + c.scenes.reduce((x, n) => x + words(store.scenes.get(n.id)?.content), 0), 0)} onRead={async () => { await flush(); onRead(); }} openPrint={async () => { await flush(); setPicker("print"); }} />}
        </div>
      </aside>}
      <button className="msx-immout" onClick={() => { setImm(false); try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch (_) { /* rien */ } }} title="Quitter le plein écran" aria-label="Quitter le plein écran"><IoClose size={18} /></button>
      {picker === "img" && <CoverDialog b={msBook(msR.current, store.scenes)} current="" onClose={() => setPicker(null)} onSave={(u) => { setPicker(null); insertImg(u); }} />}
      {picker?.swap && <CoverDialog b={msBook(msR.current, store.scenes)} current={picker.swap.querySelector("img")?.getAttribute("src") || ""} onClose={() => setPicker(null)} onSave={(u) => { const im = picker.swap.querySelector("img"); setPicker(null); if (u && im) { im.src = u; markDirty(); W.current.paginate(true); toast("Image remplacée"); } }} />}
      {picker === "print" && <PrintStudio ms={msR.current} chapters={printChapters(msR.current, store.scenes)} saveMs={saveMs} onClose={() => { setPicker(null); relayout(); }} />}
      {focus && <Immersion html={R.flow.current?.innerHTML || ""} sheet={feuille()} lines={["ligne", "quadrille", "points"].includes(M.lines) ? M.lines : ""} onChange={(h) => fromFocus(h, false)} onExit={(h) => (h == null ? setFocus(null) : fromFocus(h, true))} onSession={(rec) => saveMs({ immersions: [...(msR.current.fields.manuscrit.immersions || []), rec].slice(-300) })} />}
      {picker === "relier" && <BookAtelier store={store} ms={msR.current} onClose={() => setPicker(null)} onDone={() => setPicker(null)} />}
    </div>, document.querySelector(".at-root") || document.body);
}

// l'alignement : quatre petits paragraphes de traits
const AlIc = ({ k }) => <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">{[[3, 15], k === "justify" ? [3, 15] : k === "center" ? [5, 13] : k === "right" ? [7, 15] : [3, 11], [3, 15], k === "justify" ? [3, 15] : k === "center" ? [6, 12] : k === "right" ? [8, 15] : [3, 10]].map(([a, b], i) => <path key={i} d={`M${a} ${4 + i * 3.4}H${b}`} />)}</svg>;
// la façon d'écrire, toujours sous la main : livre, fluide, immersion
function ModeChip({ mode, setMode, down = false, reg = [] }) {
  const [open, setOpen] = useState(null); const ALL = [...MODES, ...FOCUS]; const cur = ALL.find((m) => m[0] === mode) || MODES[0];
  const host = typeof document !== "undefined" ? document.querySelector("[data-testid=ms-writer]") : null;
  useEffect(() => { if (!open) return undefined; const f = (e) => { if (!e.target.closest?.(".msx-modepop,.msx-modeb")) setOpen(null); }; document.addEventListener("pointerdown", f); return () => document.removeEventListener("pointerdown", f); }, [open]);
  const tot = reg.reduce((a, r) => a + (r.s || 0), 0), mots = reg.reduce((a, r) => a + (r.m || 0), 0), long = reg.reduce((a, r) => Math.max(a, r.s || 0), 0);
  const place = (r) => ({ left: Math.max(8, Math.min(window.innerWidth - 308, r.left)), ...(down ? { top: r.bottom + 6, maxHeight: window.innerHeight - r.bottom - 14 } : { bottom: window.innerHeight - r.top + 6, maxHeight: r.top - 14 }) });
  return (
    <span className="msx-mode">
      <button className={"msx-modeb" + (down ? " msx-modeh" : "")} onClick={(e) => setOpen(open ? null : place(e.currentTarget.getBoundingClientRect()))} aria-expanded={!!open} title="La façon d'écrire" data-testid="ms-mode-chip">{MODE_ICO[cur[0]]}<span>{cur[1]}</span><IoChevronDown size={13} /></button>
      {open && host && createPortal(<span className="msx-modepop" role="menu" style={open} onMouseDown={(e) => e.preventDefault()}>
        {ALL.map(([k, n, d]) => <button key={k} role="menuitem" className={k === mode ? "on" : ""} onClick={() => { setOpen(null); setMode(k); }} data-testid={`ms-modepick-${k}`}><i className="msx-mico">{MODE_ICO[k]}</i><span><b>{n}</b><small>{d}</small></span></button>)}
        <span className="msx-reg" data-testid="ms-registre">
          <span className="msx-reg-k">// REGISTRE DES IMMERSIONS</span>
          {reg.length ? <>
            <span className="msx-reg-tot"><span><b>{dureeTxt(tot)}</b><small>en immersion</small></span><span><b>{reg.length}</b><small>session{reg.length > 1 ? "s" : ""}</small></span><span><b>{dureeTxt(long)}</b><small>la plus longue</small></span></span>
            <span className="msx-reg-mots">{motsTxt(mots)} écrits en immersion</span>
            <span className="msx-reg-list">{[...reg].reverse().map((r, i) => <span key={i}><em>{new Date(r.d).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} · {new Date(r.d).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</em><span>{dureeTxt(r.s)}</span><span>{motsTxt(r.m)}</span></span>)}</span>
          </> : <small className="msx-reg-vide">Aucune session pour l'instant. Chaque immersion s'y inscrit : sa durée et ses mots.</small>}
        </span>
      </span>, host)}
    </span>
  );
}
function SizeCtl({ get, set }) {
  const [v, setV] = useState(() => get());
  useEffect(() => { const on = () => { if (!document.activeElement?.classList?.contains("msx-szv")) setV(get()); }; document.addEventListener("selectionchange", on); return () => document.removeEventListener("selectionchange", on); }, [get]);
  return (
    <span className="msx-size">
      <button onClick={() => { const n = get() - 2; set(n); setV(n); }} title="Plus petit" aria-label="Plus petit">A−</button>
      <input className="msx-szv" type="number" min="8" max="96" value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); set(+v); } }} onBlur={() => set(+v)} aria-label="Taille du passage en pixels" />
      <button onClick={() => { const n = get() + 2; set(n); setV(n); }} title="Plus grand" aria-label="Plus grand">A+</button>
    </span>
  );
}
function Bubble({ r, exec, curSize, setSize, fix, illu, topH }) {
  const ref = useRef(null); const [pos, setPos] = useState({ left: -999, top: -999 });
  useLayoutEffect(() => { const b = ref.current.getBoundingClientRect(); if (window.innerWidth < 760) setPos({ left: 8, top: topH() + 6 }); else setPos({ left: Math.max(8, Math.min(window.innerWidth - b.width - 8, r.left + r.width / 2 - b.width / 2)), top: r.top - b.height - 10 < 64 ? r.bottom + 10 : r.top - b.height - 10 }); }, [r]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={ref} className="msx-bub" style={pos} role="toolbar" aria-label="Sélection" data-testid="ms-bub" onMouseDown={(e) => { if (!e.target.closest("input")) e.preventDefault(); }}>
      <button onClick={() => exec("bold")} aria-label="Gras"><b>B</b></button><button onClick={() => exec("italic")} aria-label="Italique"><em style={{ fontFamily: "serif", fontSize: 17 }}>I</em></button><button onClick={() => exec("underline")} aria-label="Souligné"><u>U</u></button>
      <button onClick={() => exec("hiliteColor", "rgba(242,200,75,.55)")} title="Surligner" aria-label="Surligner"><span className="msx-hl">ab</span></button><i />
      <SizeCtl get={curSize} set={setSize} /><i />
      <button onClick={fix} data-testid="ms-fix"><IoSparklesOutline size={16} /><span>Corriger</span></button>
      <button onClick={illu}><IoImageOutline size={16} /><span>Illustrer</span></button>
    </div>
  );
}
function FigBar({ f, onSize, onCap, onSwap, onRemove }) {
  const ref = useRef(null); const [pos, setPos] = useState({ left: -999, top: -999 });
  useLayoutEffect(() => { const b = ref.current.getBoundingClientRect(); setPos({ left: Math.max(8, Math.min(window.innerWidth - b.width - 8, f.r.left + f.r.width / 2 - b.width / 2)), top: Math.max(64, f.r.top - b.height - 10) }); }, [f]);
  return (
    <div ref={ref} className="msx-bub msx-fig" style={pos} role="toolbar" aria-label="Image" data-testid="ms-figbar">
      {[["s", "Petite"], ["m", "Moyenne"], ["l", "Pleine largeur"]].map(([k, n]) => <button key={k} className={f.el.classList.contains(k) ? "on" : ""} onClick={() => onSize(k)}>{n}</button>)}<i />
      <button onClick={onCap}><IoCreateOutline size={15} /><span>Légende</span></button>
      {onSwap && <button onClick={onSwap}><IoSwapHorizontal size={15} /><span>Remplacer</span></button>}
      <button onClick={onRemove}><IoTrashOutline size={15} /><span>Retirer</span></button>
    </div>
  );
}

/* ---------- Les panneaux ---------- */
const Lab = ({ children }) => <p className="mono msx-lab">{children}</p>;
// un réglage = une ligne : son nom et le choix en cours. On la touche, ses choix s'ouvrent (en tiroir sur téléphone, en dessous sur ordinateur) ;
// on choisit, ça se referme. Plus besoin de faire défiler des grilles entières.
function Tiroir({ lab, val, ap, children, tid }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { if (!open) return undefined; const k = (e) => e.key === "Escape" && setOpen(false); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [open]);
  const pick = (e) => { const b = e.target.closest("button"); if (b && !b.closest(".msb-tir-h")) setTimeout(() => setOpen(false), 160); };
  return (
    <div className={"msb-tir" + (open ? " open" : "")}>
      <button type="button" className="msb-tir-l" onClick={() => setOpen(!open)} aria-expanded={open} data-testid={tid}>
        <span className="mono">{lab}</span><b>{ap}<em>{val}</em></b><IoChevronForward size={16} aria-hidden="true" /></button>
      {open && <><div className="msb-tir-scrim" onClick={() => setOpen(false)} aria-hidden="true" />
        <div className="msb-tir-p" role="dialog" aria-label={lab} onClick={pick}>
          <div className="msb-tir-h"><span className="mono">{lab}</span><button type="button" onClick={() => setOpen(false)} aria-label="Fermer"><IoClose size={18} /></button></div>
          <div className="msb-tir-c">{children}</div></div></>}
    </div>);
}
const Chip = ({ on, onClick, children, tid }) => <button className={"msx-chip" + (on ? " on" : "")} onClick={onClick} data-testid={tid}>{children}</button>;

function PlanPanel({ ms, chs, ci, counts, scenes, read, flow, goCh, W, addCh, saveMs, store, flush, onLoad, close }) {
  const [q, setQ] = useState(""); const [hits, setHits] = useState([]); const [del, setDel] = useState(null);
  const M = ms.fields.manuscrit; const wOf = (c) => c.scenes.reduce((a, n) => a + words(scenes.get(n.id)?.content), 0); const tot = chs.reduce((a, c) => a + wOf(c), 0); const day = (M.stats || {})[today()] || 0;
  useEffect(() => { const t = setTimeout(() => { const s = q.trim().toLocaleLowerCase("fr"); if (s.length < 2) { setHits([]); return; } const out = [];
    chs.forEach((c, i) => c.scenes.forEach((n) => { const d = new DOMParser().parseFromString(scenes.get(n.id)?.content || "", "text/html"); const t0 = d.body.textContent || ""; const tl = t0.toLocaleLowerCase("fr"); let k = tl.indexOf(s); let seen = 0; while (k >= 0 && seen < 3 && out.length < 30) { out.push({ i, a: t0.slice(Math.max(0, k - 40), k), m: t0.slice(k, k + s.length), z: t0.slice(k + s.length, k + s.length + 60), ch: c.node.title, n: seen }); seen++; k = tl.indexOf(s, k + s.length); } })); setHits(out); }, 160); return () => clearTimeout(t); }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  const goHit = async (h) => { if (h.i !== ci) { await goCh(h.i); await new Promise((r) => setTimeout(r, 320)); } const fl = flow.current; const ql = q.trim().toLocaleLowerCase("fr"); const tw = document.createTreeWalker(fl, NodeFilter.SHOW_TEXT); let nd; let k = 0;
    while ((nd = tw.nextNode())) { if (nd.parentElement.closest("h1.ms-ch,h2.ms-sc,figure")) continue; const tl = nd.data.toLocaleLowerCase("fr"); let j = tl.indexOf(ql); while (j >= 0) { if (k++ === h.n) { const r = document.createRange(); r.setStart(nd, j); r.setEnd(nd, j + ql.length); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); if (window.innerWidth < 760) close(); W.current.reveal(r); return; } j = tl.indexOf(ql, j + 1); } } };
  const move = async (i, d) => { await flush(); const p = normPlan(M.plan); const blocks = []; let cur = null; const head = []; for (const n of p) { if (n.type === "chapter") { cur = [n]; blocks.push(cur); } else if (cur && n.type === "scene") cur.push(n); else if (!cur) head.push(n); else blocks.push([n]); }
    const chIdx = blocks.map((b, k) => (b[0].type === "chapter" ? k : -1)).filter((k) => k >= 0); const a = chIdx[i]; const b = chIdx[i + d]; if (a == null || b == null) return; [blocks[a], blocks[b]] = [blocks[b], blocks[a]];
    await saveMs({ plan: [...head, ...blocks.flat()] }); if (i === ci) goCh(i + d); else if (i + d === ci) onLoad(); };
  const remove = async (i) => { await flush(); const c = chs[i]; const p = normPlan(M.plan).filter((n) => n.id !== c.node.id && !c.scenes.some((s) => s.id === n.id)); c.scenes.forEach((n) => { const sc = scenes.get(n.id); if (sc) store.removeScene(sc).catch(() => {}); }); setDel(null); await saveMs({ plan: p }); if (i <= ci) setTimeout(() => goCh(Math.max(0, ci - 1)), 50); toast("Chapitre supprimé"); };
  const parts = (M.plan || []).filter((n) => n.type === "part");
  return (
    <>
      <input className="ax-in msx-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher dans tout le manuscrit" aria-label="Chercher dans tout le manuscrit" data-testid="ms-search" />
      {hits.map((h, k) => <button key={k} className="msx-hit" onClick={() => goHit(h)}><small className="mono">CH. {h.i + 1} · {h.ch}</small>…{h.a}<mark>{h.m}</mark>{h.z}…</button>)}
      {q.trim().length > 1 && !hits.length && <p className="msx-m">Rien trouvé.</p>}
      <p className="msx-m">{chs.length} {uniteDe(M).mot}{chs.length > 1 ? "s" : ""} · {fmtN(tot)} mots{M.goal ? ` sur ${fmtN(M.goal)}` : ""} · aujourd'hui {fmtN(day)}{M.daily ? ` / ${fmtN(M.daily)}` : ""} mots</p>
      {chs.map((c, i) => { const prevParts = parts.filter((p) => (M.plan || []).indexOf(p) < (M.plan || []).indexOf(c.node) && (i === 0 || (M.plan || []).indexOf(p) > (M.plan || []).indexOf(chs[i - 1].node)));
        return (
          <div key={c.node.id}>
            {prevParts.map((p) => <p key={p.id} className="mono msx-part">{p.title}</p>)}
            <div className={"msx-chrow" + (i === ci ? " on" : "")} onClick={(e) => { if (e.target.closest(".acts")) return; if (i !== ci) goCh(i); else W.current.jump(0); }} data-testid={`ms-plan-ch-${i}`}>
              <span className="n mono">{i + 1}</span>
              <span className="t"><b>{c.node.title}</b><small>{fmtN(wOf(c))} mots · {counts[c.node.id] || 1} p. <em className={"msx-st " + chState(c.node)[0]}>{chState(c.node)[1]}</em></small></span>
              {!read && <span className="acts">
                <button disabled={i === 0} onClick={() => move(i, -1)} aria-label="Monter"><IoChevronUp size={15} /></button>
                <button disabled={i === chs.length - 1} onClick={() => move(i, 1)} aria-label="Descendre"><IoChevronDown size={15} /></button>
                <button disabled={chs.length < 2} onClick={() => setDel(i)} aria-label="Supprimer"><IoTrashOutline size={15} /></button></span>}
            </div>
            {del === i && <div className="msx-confirm"><p>Supprimer « {c.node.title} » et ses {fmtN(wOf(c))} mots ? Ce n'est pas annulable.</p><div className="msx-rowb"><button className="ax-ghost" onClick={() => setDel(null)}>Garder</button><button className="msx-pri" onClick={() => remove(i)}>Supprimer</button></div></div>}
            {i === ci && !read && [...(flow.current?.querySelectorAll("h2.ms-sc") || [])].map((h, k) => <button key={k} className="msx-scn" onClick={() => W.current.reveal(h)}>{h.textContent || "Scène"}</button>)}
          </div>); })}
      {!read && <button className="ax-ghost msx-wide" onClick={() => { close(); addCh(); }} data-testid="ms-plan-add"><IoAdd size={15} /> Nouveau {uniteDe(ms.fields.manuscrit).mot}</button>}
      <p className="msx-m">Le titre d'un chapitre s'écrit sur sa première page ; une scène commence avec le bouton « Scène » de la barre d'écriture.</p>
    </>
  );
}

function TextPanel({ PR, fmtP, setPt, zoom, setZoom, openPrint, txt, mode, setMode, saveText, sound, setSound, fixAll, read }) {
  const [pt, setPtV] = useState(PR.pt); useEffect(() => setPtV(PR.pt), [PR.pt]); const pRef = useRef(0); const livePt = (x) => { setPtV(x); clearTimeout(pRef.current); pRef.current = setTimeout(() => setPt(x), 160); };
  const [v, setV] = useState(txt.size); useEffect(() => setV(txt.size), [txt.size]);
  const tRef = useRef(0); const live = (n) => { setV(n); clearTimeout(tRef.current); tRef.current = setTimeout(() => saveText({ size: n }), 140); };
  return (
    <>
      <Lab>FAÇON D'ÉCRIRE</Lab>
      {[...MODES, ...FOCUS].map(([k, n, d]) => <button key={k} className={"msx-opt" + (mode === k ? " on" : "")} onClick={() => setMode(k)} data-testid={`ms-mode-${k}`}><b>{n}</b><small>{d}</small></button>)}
      {mode === "livre" ? <>
        <Lab>TAILLE À L'ÉCRAN</Lab>
        <div className="msx-big"><button className="ax-rb msx-ib msx-a" style={{ fontSize: 12 }} onClick={() => setZoom(Math.max(1, +(zoom - 0.25).toFixed(2)))} aria-label="Plus petit">A</button>
          <input type="range" min="1" max="3" step="0.25" value={zoom} onChange={(e) => setZoom(+e.target.value)} aria-label="Taille à l'écran" data-testid="ms-zoom" />
          <button className="ax-rb msx-ib msx-a" style={{ fontSize: 20 }} onClick={() => setZoom(Math.min(3, zoom + 0.25))} aria-label="Plus grand">A</button><b className="mono">{Math.round(zoom * 100)} %</b></div>
        <p className="msx-m">Pour mieux voir : la page grandit à l'écran, ton livre ne change pas (même mise en page, mêmes pages).</p>
        <Lab>TAILLE DANS LE LIVRE IMPRIMÉ</Lab>
        <div className="msx-big"><input type="range" min="8" max="18" step="0.5" value={pt} onChange={(e) => livePt(+e.target.value)} aria-label="Corps du texte imprimé" data-testid="ms-pt" /><b className="mono">{pt} pt</b></div>
        <p className="msx-m">{fmtP.n} ({fmtP.d.split(" · ")[0]}). Un roman se compose entre 10 et 12 pt.{pt < 10 || pt > 12 ? ` À ${pt} pt, le nombre de pages change beaucoup : tu seras prévenu avant d'imprimer.` : ""}</p>
        <button className="ax-ghost msx-wide" onClick={openPrint} data-testid="ms-open-print"><IoBookOutline size={15} /> Format, marges, couverture, PDF</button>
      </> : <>
        <Lab>TAILLE DU TEXTE À L'ÉCRAN</Lab>
        <div className="msx-big"><button className="ax-rb msx-ib msx-a" style={{ fontSize: 12 }} onClick={() => live(Math.max(10, v - 1))} aria-label="Plus petit">A</button>
          <input type="range" min="10" max="48" step="1" value={v} onChange={(e) => live(+e.target.value)} aria-label="Taille du texte" data-testid="ms-size" />
          <button className="ax-rb msx-ib msx-a" style={{ fontSize: 20 }} onClick={() => live(Math.min(48, v + 1))} aria-label="Plus grand">A</button><b className="mono">{v} px</b></div>
        <p className="msx-m">De 10 à 48 px, seulement pour écrire : le livre imprimé garde son format ({fmtP.n}, {PR.pt} pt). Pour un seul passage : sélectionne-le, la bulle a sa propre taille.</p></>}
      <Lab>POLICE</Lab>
      {Object.entries(TFONTS).map(([k, [n, d, f]]) => <button key={k} className={"msx-opt" + ((txt.font || "livre") === k ? " on" : "")} onClick={() => saveText({ font: k })} ><b style={f ? { fontFamily: f } : undefined}>{n}</b><small>{d}</small></button>)}
      <Lab>INTERLIGNE</Lab>
      <div className="msx-chips">{[["Serré", 1.35], ["Normal", 1.6], ["Aéré", 1.9]].map(([n, x]) => <Chip key={n} on={Math.abs(txt.lh - x) < 0.05} onClick={() => saveText({ lh: x })}>{n}</Chip>)}</div>
      <Lab>ALIGNEMENT</Lab>
      <div className="msx-chips"><Chip on={txt.align !== "left"} onClick={() => saveText({ align: "justify" })}>Justifié</Chip><Chip on={txt.align === "left"} onClick={() => saveText({ align: "left" })}>À gauche</Chip><Chip on={!!txt.indent} onClick={() => saveText({ indent: !txt.indent })}>Retrait des paragraphes</Chip></div>
      <Lab>SONS</Lab>
      <div className="msx-chips"><Chip on={sound} onClick={() => setSound(!sound)}>Pages qui tournent</Chip><Chip on={!!txt.typing} onClick={() => saveText({ typing: !txt.typing })}>Touches de la machine</Chip></div>
      {!read && <><Lab>CORRIGER</Lab><button className="ax-ghost msx-wide" onClick={fixAll}><IoSparklesOutline size={15} /> Corriger la typographie du chapitre</button><p className="msx-m">Espaces avant ; : ! ?, apostrophes et guillemets français, points de suspension, doubles espaces.</p></>}
    </>
  );
}

// Une seule entrée pour la musique : ce que tes lecteurs entendront (les repères), puis ce que toi seul entends en écrivant
function MusicPanel({ radio, flow, scr, onPose }) {
  const [cur, setCur] = useState(ambiance.cur); useEffect(() => ambiance.sub(setCur), []);
  const [vol, setVol] = useState(ambiance.vol);
  const IC = { pluie: IoRainyOutline, feu: IoFlameOutline, vent: IoCloudyOutline };
  const cues = [...(flow?.current?.querySelectorAll(".sx-music-cue") || [])];
  return (
    <>
      {!scr && <>
        <Lab>CE QUE TES LECTEURS ENTENDENT</Lab>
        <p className="msx-m">Une musique posée dans le texte apparaît au bon passage : ton lecteur la lance d'un toucher, elle continue pendant qu'il lit. Elle remplace le temps du passage la musique du chapitre (celle des « chapitres en ligne », sur la page de l'œuvre). Une seule musique à la fois, toujours.</p>
        {cues.length > 0 && <div className="msx-cuel">{cues.map((c, k) => <button key={k} onClick={() => c.scrollIntoView({ behavior: "smooth", block: "center" })}><IoMusicalNotesOutline size={15} /> {c.getAttribute("data-title") || "Musique"}</button>)}</div>}
        <button className="msx-pri msx-wide" onClick={onPose} data-testid="ms-musique-poser"><IoMusicalNotesOutline size={16} /> Poser une musique ici</button>
        <Lab>CE QUE TOI SEUL ENTENDS EN ÉCRIVANT</Lab>
      </>}
      <p className="msx-m">La musique continue quand tu écris, tournes les pages, changes de chapitre ou quittes le manuscrit.</p>
      <Lab>AMBIANCES</Lab>
      <div className="msx-amb">{AMBIANCES.map(([k, n]) => { const I = IC[k]; return <button key={k} className={cur === k ? "on" : ""} onClick={() => ambiance.play(cur === k ? null : k)} data-testid={`ms-amb-${k}`}><I size={22} /><span>{n}</span></button>; })}</div>
      <div className="msx-big"><span className="msx-m" style={{ margin: 0 }}>Volume</span><input type="range" min="0" max="1" step="0.05" value={vol} onChange={(e) => { setVol(+e.target.value); ambiance.setVol(+e.target.value); }} aria-label="Volume des ambiances" /></div>
      <Lab>LA RADIO ET YOUTUBE</Lab>
      {radio ? <div className="msx-radio"><ReaderMusic radio={radio} onClose={() => {}} /></div> : <p className="msx-m"><IoLogoYoutube size={14} style={{ verticalAlign: "-2px" }} /> Dans ta Station, ta Radio et la recherche YouTube jouent ici, sans quitter la page.</p>}
    </>
  );
}

// un repère musique : depuis YouTube, les musiques de la Station, les pistes de l'œuvre, ou un fichier
function CuePick({ cid, onPick, onClose }) {
  const [t, setT] = useState(""); const [assets, setAssets] = useState([]); const [amb, setAmb] = useState([]); const [busy, setBusy] = useState(false); const inp = useRef(null);
  useEffect(() => { if (cid) listAssets(cid).then((l) => setAssets(l.filter((x) => x.kind === "audio"))).catch(() => {}); listAmbiences().then(setAmb).catch(() => {}); }, [cid]);
  const up = async (f) => { if (!f || !cid) return; setBusy(true); try { const n = t.trim() || f.name.replace(/\.[^.]+$/, ""); const a = await uploadAsset(cid, f, "audio", n); onPick(assetUrl(a.id), n); } catch (_) { toast.error("Envoi impossible"); } setBusy(false); };
  const it = (k, n, fn) => <button key={k} onClick={fn}><IoMusicalNotesOutline size={15} /> {n}</button>;
  return (
    <div className="msx-confirm msx-cue" data-testid="ms-cue">
      <p>Le titre affiché, puis la musique. Ton lecteur la lance d'un toucher, et elle continue pendant qu'il lit.</p>
      <input className="ax-in" value={t} onChange={(e) => setT(e.target.value)} placeholder="Titre affiché (ex : Thème de bataille)" data-testid="ms-cue-title" />
      <Lab>DEPUIS YOUTUBE</Lab>
      <YtSearchBox placeholder="Chercher : Hisaishi, lo-fi, OST…" onPick={(v) => onPick(`https://www.youtube.com/watch?v=${v.id}`, t.trim() || v.title || "Musique")} />
      {(assets.length > 0 || amb.length > 0) && <><Lab>DÉJÀ LÀ</Lab><div className="msx-cuel">{assets.map((a) => it(a.id, a.name, () => onPick(assetUrl(a.id), t.trim() || a.name)))}{amb.map((a) => it(a.id, a.title, () => onPick(ambienceUrl(a.id), t.trim() || a.title)))}</div></>}
      {cid ? <button className="ax-ghost msx-wide" disabled={busy} onClick={() => inp.current?.click()}>{busy ? "Envoi…" : "Importer une piste (max 12 Mo)"}</button> : <p className="msx-m">Relie le manuscrit à une œuvre pour importer tes propres pistes.</p>}
      <input ref={inp} type="file" accept="audio/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; up(f); }} />
      <div className="msx-rowb"><button className="ax-ghost" onClick={onClose}>Fermer</button></div>
    </div>
  );
}

function ImagesPanel({ flow, pick, yt, cue, cid, reveal, swap, remove, ouvrirCue = false, onCueVu }) {
  const [, force] = useState(0); const [link, setLink] = useState(null); const [mus, setMus] = useState(!!ouvrirCue);
  useEffect(() => { if (ouvrirCue) onCueVu?.(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const cues = [...(flow.current?.querySelectorAll(".sx-music-cue") || [])];
  const figs = [...(flow.current?.querySelectorAll("figure") || [])];
  return (
    <>
      <p className="msx-m">L'image se pose là où est ton curseur, entre deux paragraphes. Touche-la dans la page pour la redimensionner, la remplacer ou la retirer.</p>
      <button className="msx-pri msx-wide" onClick={pick} data-testid="ms-img-add"><IoImageOutline size={16} /> Ajouter une image ici</button>
      <button className="ax-ghost msx-wide" onClick={() => setLink("")}><IoLogoYoutube size={16} /> Insérer une vidéo YouTube</button>
      <button className="ax-ghost msx-wide" onClick={() => setMus((v) => !v)} data-testid="ms-cue-add"><IoMusicalNotesOutline size={16} /> Une musique ici (à écouter en lisant)</button>
      {mus && <CuePick cid={cid} onPick={(u, t) => { cue(u, t); setMus(false); force((x) => x + 1); }} onClose={() => setMus(false)} />}
      {link != null && <div className="msx-confirm"><p>Le lien d'une vidéo YouTube : elle se lira dans la page, sur ta Station.</p><input className="ax-in" autoFocus value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://youtu.be/…" /><div className="msx-rowb"><button className="ax-ghost" onClick={() => setLink(null)}>Annuler</button><button className="msx-pri" onClick={() => { if (yt(link)) { setLink(null); setTimeout(() => force((x) => x + 1), 120); } }}>Insérer</button></div></div>}
      {cues.length > 0 && <><Lab>MUSIQUES DANS CE CHAPITRE ({cues.length})</Lab><div className="msx-cuel">{cues.map((c, k) => <button key={k} onClick={() => c.scrollIntoView({ behavior: "smooth", block: "center" })}><IoMusicalNotesOutline size={15} /> {c.getAttribute("data-title") || "Musique"}</button>)}</div></>}
      <Lab>DANS CE CHAPITRE ({figs.length})</Lab>
      {!figs.length && <p className="msx-m">Aucune image pour l'instant.</p>}
      <div className="msx-imgs">{figs.map((f, k) => { const im = f.querySelector("img"); return (
        <div key={k} className="it">{im ? <img src={im.getAttribute("src")} alt="" /> : <span className="ytm"><IoLogoYoutube size={26} /></span>}
          <div><button onClick={() => reveal(f)}>Voir</button>{im && <button onClick={() => swap(f)}>Remplacer</button>}<button onClick={() => { remove(f); force((x) => x + 1); }}>Retirer</button></div></div>); })}</div>
    </>
  );
}

// un feuilleton dit « épisode » partout ; un livre, « chapitre »
export const uniteDe = (M) => (M?.unite === "épisode" ? { Mot: "Épisode", mot: "épisode", abr: "ép." } : { Mot: "Chapitre", mot: "chapitre", abr: "ch." });
// l'état d'un chapitre : ce qu'il est devenu sur la Station (noté sur le chapitre par la fenêtre « Publier » de l'Atelier)
const chState = (n, U = uniteDe()) => { const p = n.published; if (!p) return ["brouillon", "Brouillon"]; const sch = p.release_at && new Date(p.release_at) > new Date(); return [sch ? "soutien" : "station", `${sch ? "Programmé" : "En ligne"} · ${U.abr} ${(p.index ?? 0) + 1}`]; };
// le chapitre tel qu'il part : son texte de lecture (sans les titres de scène), sous la forme d'un élément que la fenêtre « Publier » sait envoyer
export const chItem = (ms, ch, scenes) => ({ id: "msch-" + ch.node.id, kind: "document", title: ch.node.title || "Chapitre", universe_id: ms.universe_id || null, content: chapterHtml(ch, scenes, true).replace(/^<h1 class="ms-ch">[\s\S]*?<\/h1>/, ""), fields: { published: ch.node.published || null, published_j: ch.node.published_j || null } });

// pour Diffusion : les chapitres d'un manuscrit, chacun sous la forme qu'il a quand il part (le même texte, le même état)
export function msChapters(ms, scenes) { return chaptersOf(normPlan(ms.fields.manuscrit.plan)).map((ch) => ({ ch, it: { ...chItem(ms, ch, scenes), ms } })); }
// noter sur le chapitre ce qu'il est devenu en ligne (depuis Diffusion, sans ouvrir le Manuscrit)
export const msSaveNode = (at, msId) => async (v) => {
  const ms = at.items.find((x) => x.id === msId); if (!ms) return v; const M = ms.fields.manuscrit; const nid = String(v.id).replace(/^msch-/, "");
  const plan = normPlan(M.plan).map((n) => (n.id === nid ? { ...n, published: v.fields.published || null, published_j: v.fields.published_j || null } : n));
  await at.saveItem({ ...ms, fields: { ...ms.fields, manuscrit: { ...M, plan, ...(v.fields.published?.creation_id ? { creation_id: v.fields.published.creation_id } : {}) } } }); return v;
};

function PublishPanel({ ms, chs, store, getStore, saveMs, getMs, flush, words: nw, onRead, openPrint }) {
  const [ask, setAsk] = useState(false); const M = ms.fields.manuscrit;
  const pub = chs.filter((c) => c.node.published).length;
  // une seule manière de publier sur sa Station : la même fenêtre que pour tout l'Atelier (chapitre, épisode, journal ; sortie programmée ; accès anticipé des soutiens)
  const send = async (c) => {
    if (store.demo) { toast("Dans l'essai rien ne part : sur ta Station, la fenêtre « Publier » de l'Atelier s'ouvre ici, la même que pour tout le reste."); return; }
    await flush(); await new Promise((r) => setTimeout(r, 40));
    const cur = getMs(); const CM = cur.fields.manuscrit; const node = normPlan(CM.plan).find((n) => n.id === c.node.id) || c.node;
    const ch = { ...c, node };
    const save = async (v, rt) => { const now = getMs(); const NM = now.fields.manuscrit; const plan = normPlan(NM.plan).map((n) => (n.id === node.id ? { ...n, published: v.fields.published || null, published_j: v.fields.published_j || null } : n)); await saveMs({ plan, ...(v.fields.published?.creation_id ? { creation_id: v.fields.published.creation_id } : {}), ...(rt?.rating ? { rating: rt.rating, ratingTopics: rt.topics || [], ratingBlur: !!rt.blur } : {}) }); return v; };
    askPublish("msch-" + node.id, "chapter", { it: chItem(cur, ch, store.scenes), save, mot: uniteDe(CM).mot, creation_id: CM.creation_id || "", rating: CM.rating ? { rating: CM.rating, topics: CM.ratingTopics || [], blur: !!CM.ratingBlur } : null });
  };
  const out = () => { saveMs({ out: Date.now() }); setAsk(false); toast("Ton livre est marqué comme terminé"); };
  const exporter = async (f) => {
    try { await flush(); await new Promise((r) => setTimeout(r, 60)); const cur = getMs(); const CM = cur.fields.manuscrit;
      const livre = { title: cur.title || "Sans titre", author: CM.author || "", chapters: printChapters(cur, (getStore ? getStore() : store).scenes).filter((c) => c.title || c.html) };
      if (!livre.chapters.length) { toast("Il n'y a encore rien à exporter"); return; }
      telecharger(f === "epub" ? epubLivre(livre) : docxLivre(livre)); toast(f === "epub" ? "L'EPUB est prêt : il est dans tes téléchargements" : "Le fichier Word est prêt : il est dans tes téléchargements"); }
    catch (_) { toast.error("L'export n'a pas pu se faire"); } };
  const [warn, setWarn] = useState(null); // { id, quoi: "maj" | "depub" }
  // dépublier : le chapitre quitte la Station, son texte reste ici ; les numéros des suivants se recalent
  const depub = async (c) => {
    if (store.demo) { toast("Dans l'essai rien ne part."); return; }
    const p = c.node.published; if (!p) return;
    try { const full = await getCreationFull(p.creation_id); const units = full.chapters || []; const idx = units.findIndex((u) => u.id === p.chapter_id);
      if (idx >= 0) await updateCreation(p.creation_id, { ...full, chapters: units.filter((_, i) => i !== idx) }, true);
      const NM = getMs().fields.manuscrit;
      const plan = normPlan(NM.plan).map((n) => { if (n.id === c.node.id) { const { published, ...r } = n; return r; } if (n.type === "chapter" && n.published && idx >= 0 && (n.published.index ?? 0) > idx) return { ...n, published: { ...n.published, index: n.published.index - 1 } }; return n; }); // eslint-disable-line no-unused-vars
      await saveMs({ plan }); setWarn(null); toast("Chapitre retiré de ta Station : il reste ici");
    } catch (_) { toast.error("Le chapitre n'a pas pu être retiré"); }
  };
  return (
    <>
      <p className="msx-m">Publie ton histoire {uniteDe(M).mot} après {uniteDe(M).mot}, pendant que tu l'écris. Chaque {uniteDe(M).mot} part par la fenêtre « Publier » de l'Atelier : la même partout, avec la sortie programmée et l'accès anticipé de tes soutiens.</p>
      {chs.map((c, i) => { const [k, lab] = chState(c.node, uniteDe(M)); const corr = c.node.published?.corrige_en_ligne; const w = warn?.id === c.node.id ? warn.quoi : null; return (
        <div key={c.node.id} className="msx-pubrow"><b>{i + 1}. {c.node.title}</b>
          {corr && <p className="msx-corr">Corrigé dans le livre le {new Date(corr.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })} : une partie n'a pas trouvé sa scène. Reprends-la ici avant de mettre à jour.</p>}
          <div className="msx-pubact"><em className={"msx-st " + k}>{lab}</em>
            {c.node.published && <button className="ax-ghost" onClick={() => setWarn(w === "depub" ? null : { id: c.node.id, quoi: "depub" })} data-testid={`ms-depub-${i}`}>Dépublier</button>}
            <button className={c.node.published ? "ax-ghost" : "msx-pri"} onClick={() => (corr ? setWarn({ id: c.node.id, quoi: "maj" }) : send(c))} data-testid={`ms-pub-${i}`}><IoCloudUploadOutline size={14} /> {c.node.published ? "Mettre à jour" : "Publier"}</button></div>
          {w === "maj" && <div className="msx-confirm"><p>Mettre à jour remplacera la correction faite dans le livre.</p><details className="msx-corr-v"><summary>Voir la version corrigée</summary><div dangerouslySetInnerHTML={{ __html: corr.html }} /></details><div className="msx-rowb"><button className="ax-ghost" onClick={() => setWarn(null)}>Attendre</button><button className="msx-pri" onClick={() => { setWarn(null); send(c); }}>Remplacer quand même</button></div></div>}
          {w === "depub" && <div className="msx-confirm"><p>Il quitte ta Station (avec son image et sa musique de lecture). Son texte reste ici.</p><div className="msx-rowb"><button className="ax-ghost" onClick={() => setWarn(null)}>Garder en ligne</button><button className="msx-pri" onClick={() => depub(c)} data-testid={`ms-depub-ok-${i}`}>Dépublier</button></div></div>}
        </div>); })}
      <Lab>POUR QUI ? {M.rating ? <RatingBadge r={M.rating} /> : null}</Lab>
      <p className="msx-m">La classification du livre. Elle est reprise par la création de ta Station à la première publication.</p>
      <RatingFields compact rating={M.rating || ""} topics={M.ratingTopics || []} blur={!!M.ratingBlur} set={(o) => saveMs({ ...(o.rating !== undefined ? { rating: o.rating } : {}), ...(o.topics ? { ratingTopics: o.topics } : {}), ...(o.blur !== undefined ? { ratingBlur: o.blur } : {}) })} />

      <Lab>LE LIVRE TERMINÉ</Lab>
      {M.out ? <p className="msx-m">Terminé le {new Date(M.out).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}.</p>
        : <><p className="msx-m">{pub}/{chs.length} {uniteDe(M).mot}{chs.length > 1 ? "s" : ""} en ligne. Quand l'histoire est finie et tous ses {uniteDe(M).mot}s publiés, marque-la comme terminée.</p>
          <button className="msx-pri msx-wide" onClick={() => setAsk(true)} disabled={!chs.length || pub < chs.length} data-testid="ms-out"><IoBookOutline size={16} /> Le livre est terminé</button>
          {ask && <div className="msx-confirm"><p>« {ms.title} » : {chs.length} {uniteDe(M).mot}{chs.length > 1 ? "s" : ""}, {fmtN(nw)} mots.</p><div className="msx-rowb"><button className="ax-ghost" onClick={() => setAsk(false)}>Pas encore</button><button className="msx-pri" onClick={out}>C'est terminé</button></div></div>}</>}
      <button className="ax-ghost msx-wide" onClick={onRead}><IoEyeOutline size={15} /> Le voir comme un lecteur</button>
      <Lab>EXPORTER LE TEXTE</Lab>
      <div className="msx-rowb mf-export">
        <button className="ax-ghost" onClick={() => exporter("epub")} data-testid="ms-export-epub"><IoDownloadOutline size={15} /> EPUB</button>
        <button className="ax-ghost" onClick={() => exporter("docx")} data-testid="ms-export-docx"><IoDownloadOutline size={15} /> Word</button>
      </div>
      <p className="msx-m">EPUB pour les liseuses (Kobo, Apple Livres, Kindle via « Envoyer à Kindle ») ; Word pour une relecture, un éditeur ou un concours. Le texte et sa forme partent ; les images, vidéos et musiques restent sur ta Station.</p>
      <Lab>IMPRIMER</Lab>
      <button className="msx-pri msx-wide" onClick={openPrint} data-testid="ms-pub-print"><IoBookOutline size={16} /> Le livre imprimé : couverture, 3D, PDF</button>
      <p className="msx-m">Le format (poche, A5, KDP…), la couverture complète avec le dos et la 4e, et les fichiers pour l'imprimeur ou un illustrateur.</p>
    </>
  );
}

/* ---------- Les versions : V1, V2, V3… (après relecture, pour essayer autre chose sans rien perdre) ---------- */
function VersionChip({ store, getMs, getStore, flush, onSwitch, saveMs, chScenes, chTitle, onRestored }) {
  const [open, setOpen] = useState(false); const [busy, setBusy] = useState(false); const [ren, setRen] = useState(null); const [del, setDel] = useState(false); const [top, setTop] = useState(0);
  const ms = getMs(); const vs = versionsOf(store.list, ms); const cur = ms.fields.manuscrit.vlabel || "V1";
  const next = () => "V" + (Math.max(1, ...vs.map((v) => parseInt(String(v.fields.manuscrit.vlabel || "V1").replace(/\D/g, ""), 10) || 1)) + 1);
  const dup = async () => { if (busy) return; setBusy(true);
    try { await flush(); await new Promise((r) => setTimeout(r, 60)); const st = getStore(); const src = st.list.find((x) => x.id === ms.id) || getMs(); const lab = next(); let c = await st.duplicateMs(src, lab); const CM = c.fields.manuscrit;
      if (CM.kind === "scenario") { const paper = nextPaper((CM.sheet || {}).paper || "blanc"); c = (await st.saveMs({ ...c, fields: { ...c.fields, manuscrit: { ...CM, sheet: { ...DEF_SHEET, ...(CM.sheet || {}), paper } } } })) || c; toast(`${lab} créée sur papier ${SHEET_PAPERS.find((x) => x[0] === paper)[1].toLowerCase()}, comme une révision : la ${cur} reste telle quelle`); }
      else toast(`${lab} créée : la ${cur} reste telle quelle`); setOpen(false); onSwitch && onSwitch(c.id); }
    catch (_) { toast.error("La nouvelle version n'a pas pu être créée"); } setBusy(false); };
  const rename = async () => { const v = String(ren || "").trim().slice(0, 24); setRen(null); if (v && v !== cur) { await saveMs({ vlabel: v }); toast("Version renommée"); } };
  const remove = async () => { const other = vs.find((v) => v.id !== ms.id); if (!other) return; await flush(); await getStore().removeMs(getMs()); setDel(false); setOpen(false); toast(`${cur} supprimée`); onSwitch && onSwitch(other.id); };
  return (
    <div className="msx-ver">
      <button className={"msx-vbtn mono" + (open ? " on" : "")} onClick={(e) => { setTop(e.currentTarget.getBoundingClientRect().bottom + 6); setOpen(!open); }} aria-expanded={open} title="Les versions de ce manuscrit" data-testid="ms-ver">{cur}{vs.length > 1 ? <small>/{vs.length}</small> : null}<IoChevronDown size={12} /></button>
      {open && <div className="msx-vpop" style={{ "--vtop": top + "px" }} data-testid="ms-ver-pop">
        <p className="mono msx-lab" style={{ marginTop: 0 }}>LES VERSIONS</p>
        {vs.map((v) => { const L = v.fields.manuscrit.vlabel || "V1"; const on = v.id === ms.id; return (
          <div key={v.id} className={"msx-vrow" + (on ? " on" : "")}>
            {on && ren != null ? <input className="ax-in" autoFocus value={ren} maxLength={24} onChange={(e) => setRen(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") rename(); if (e.key === "Escape") setRen(null); }} onBlur={rename} aria-label="Nom de la version" />
              : <button onClick={() => { if (!on) { flush(); setOpen(false); onSwitch && onSwitch(v.id); } }} data-testid={`ms-ver-${L}`}><b>{L}</b><small>{on ? "ouverte" : v.updated_at ? new Date(v.updated_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) : ""}</small></button>}
            {on && ren == null && <button className="msx-vmini" onClick={() => setRen(cur)} title="Renommer (V2, « relecture Étienne »…)">Renommer</button>}
          </div>); })}
        <button className="msx-pri msx-wide" onClick={dup} disabled={busy} data-testid="ms-ver-dup"><IoAdd size={15} /> {busy ? "…" : `Dupliquer en ${next()}`}</button>
        <p className="msx-m">Une copie complète, pour réécrire après une relecture. La {cur} ne bouge plus si tu travailles sur la nouvelle.</p>
        {ms.fields.manuscrit.kind !== "scenario" && <VersionsScene key={chTitle()} store={store} getStore={getStore} flush={flush} chScenes={chScenes} demo={store.demo} onRestored={() => { onRestored && onRestored(); }} />}
        <History store={store} flush={flush} chScenes={chScenes} chTitle={chTitle} onRestored={() => { setOpen(false); onRestored && onRestored(); }} />
        {vs.length > 1 && (del ? <div className="msx-confirm"><p>Supprimer la {cur} ? Les autres versions restent.</p><div className="msx-rowb"><button className="ax-ghost" onClick={() => setDel(false)}>Garder</button><button className="msx-pri" onClick={remove}>Supprimer</button></div></div>
          : <button className="ax-ghost msx-wide" onClick={() => setDel(true)}><IoTrashOutline size={14} /> Supprimer cette version</button>)}
      </div>}
    </div>
  );
}

// les copies automatiques du chapitre ouvert (celles du Drive : une toutes les 5 minutes d'écriture, par scène)
function History({ store, flush, chScenes, chTitle, onRestored }) {
  const [list, setList] = useState(null); const [busy, setBusy] = useState(false); const [ask, setAsk] = useState(null); const [cmp, setCmp] = useState(null);
  const load = async () => { if (!store.hist) { setList([]); return; } setList("…");
    const sc = chScenes(); const all = await Promise.all(sc.map((n) => store.hist.list(n.id).then((vs) => vs.map((v) => ({ ...v, sid: n.id, st: n.title || v.data?.title || "Scène" }))).catch(() => [])));
    setList(all.flat().sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 30)); };
  const restore = async (v) => { if (busy) return; setBusy(true);
    try { await flush(); await store.hist.restore(v.sid, v.id); setAsk(null); toast.success("Scène restaurée : la version d'avant est gardée dans l'historique"); onRestored(); }
    catch (_) { toast.error("La restauration n'a pas pu se faire"); } setBusy(false); };
  return (
    <div className="msx-hist" data-testid="ms-hist">
      <p className="mono msx-lab">L'HISTORIQUE · {String(chTitle() || "ce chapitre").toLocaleUpperCase("fr")}</p>
      {list === null ? <button className="ax-ghost msx-wide" onClick={load} data-testid="ms-hist-open">Voir les copies automatiques</button>
        : list === "…" ? <p className="msx-m">Chargement…</p>
        : !list.length ? <p className="msx-m">{store.demo ? "Dans l'essai, rien n'est gardé : sur ta Station, une copie de chaque scène est faite toutes les 5 minutes d'écriture, comme dans le Drive." : "Pas encore de copie : elle se fait toute seule, toutes les 5 minutes d'écriture."}</p>
        : list.map((v) => (
          <div key={v.id} className="msx-hrow">
            <span><b>{new Date(v.at).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</b><small>{v.st} · {fmtN(words(v.data?.content))} mots</small></span>
            {ask === v.id ? <span className="msx-rowb"><button className="ax-ghost" onClick={() => setAsk(null)}>Non</button><button className="msx-pri" onClick={() => restore(v)} disabled={busy} data-testid="ms-hist-go">Restaurer</button></span>
              : <span className="mf-vact"><button className="msx-vmini" onClick={() => setCmp(cmp === v.id ? null : v.id)} data-testid={`ms-hist-cmp-${v.id}`}>Comparer</button><button className="msx-vmini" onClick={() => setAsk(v.id)} data-testid={`ms-hist-${v.id}`}>Revenir</button></span>}
            {cmp === v.id && <Comparaison avant={v.data?.content || ""} apres={store.scenes.get(v.sid)?.content || ""} labA={new Date(v.at).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} labB="aujourd'hui" onClose={() => setCmp(null)} />}
          </div>))}
    </div>
  );
}

/* ---------- Le scénario : séquences, personnages, page, export ---------- */
function ScriptPlan({ flow, W, pc, mode }) {
  const fl = flow.current; const seqs = scriptOutline(fl?.innerHTML || "").filter((s) => s.head || s.lines); const hs = [...(fl?.querySelectorAll("p.sh") || [])];
  const chars = new Map(); seqs.forEach((s) => s.chars.forEach((c, n) => { const x = chars.get(n) || { seq: 0, lines: 0, words: 0 }; x.seq++; x.lines += c.lines; x.words += c.words; chars.set(n, x); }));
  const list = [...chars.entries()].sort((a, b) => b[1].lines - a[1].lines); let n = 0;
  return (
    <>
      <p className="msx-m">{hs.length} séquence{hs.length > 1 ? "s" : ""}{mode === "livre" ? ` · ${pc} page${pc > 1 ? "s" : ""} ≈ ${pc} min à l'écran (une page, une minute : la règle du métier)` : ""}.</p>
      {seqs.map((s, k) => { const i = s.head ? n++ : -1; return (
        <div key={k} className="msx-chrow" role="button" tabIndex={0} onClick={() => i >= 0 && hs[i] && W.current.reveal(hs[i])} data-testid={`ms-seq-${k}`}>
          <span className="n mono">{i >= 0 ? i + 1 : "·"}</span>
          <span className="t"><b>{s.head ? s.head.toLocaleUpperCase("fr") : "Avant la première séquence"}</b><small>{[...s.chars.keys()].join(" · ") || "Sans dialogue"}</small></span>
        </div>); })}
      {!hs.length && <p className="msx-m">Une séquence commence par « INT. » ou « EXT. » : tape-le au début d'une ligne, elle se met en place toute seule.</p>}
      <Lab>PERSONNAGES</Lab>
      {list.length ? <table className="msx-ctab"><thead><tr><th>Nom</th><th>Séq.</th><th>Répl.</th><th>Mots</th></tr></thead><tbody>{list.map(([nm, x]) => <tr key={nm}><td>{nm}</td><td>{x.seq}</td><td>{x.lines}</td><td>{fmtN(x.words)}</td></tr>)}</tbody></table>
        : <p className="msx-m">Les personnages apparaissent dès qu'ils parlent.</p>}
    </>
  );
}

function ScriptText({ SC, saveSc, zoom, setZoom, mode, setMode, txt, saveText, sound, setSound }) {
  const [S, setS] = useState(SC); const t = useRef(0);
  const set = (o) => { const n = { ...S, ...o }; setS(n); clearTimeout(t.current); t.current = setTimeout(() => saveSc(n), o.author != null || o.contact != null ? 500 : 0); };
  const [v, setV] = useState(txt.size); const tR = useRef(0); const live = (x) => { setV(x); clearTimeout(tR.current); tR.current = setTimeout(() => saveText({ size: x }), 140); };
  return (
    <>
      <Lab>FAÇON D'ÉCRIRE</Lab>
      {MODES.map(([k, n, d]) => <button key={k} className={"msx-opt" + (mode === k ? " on" : "")} onClick={() => setMode(k)} data-testid={`ms-mode-${k}`}><b>{n}</b><small>{k === "livre" ? "Les vraies pages du scénario, comme imprimées" : d}</small></button>)}
      {mode === "livre" ? <>
        <Lab>TAILLE À L'ÉCRAN</Lab>
        <div className="msx-big"><input type="range" min="1" max="3" step="0.25" value={zoom} onChange={(e) => setZoom(+e.target.value)} aria-label="Taille à l'écran" data-testid="ms-zoom" /><b className="mono">{Math.round(zoom * 100)} %</b></div>
        <p className="msx-m">La page grandit à l'écran ; le scénario reste en Courier 12, sinon le minutage (une page, une minute) serait faux.</p>
      </> : <>
        <Lab>TAILLE DU TEXTE À L'ÉCRAN</Lab>
        <div className="msx-big"><input type="range" min="10" max="48" step="1" value={v} onChange={(e) => live(+e.target.value)} aria-label="Taille du texte" data-testid="ms-size" /><b className="mono">{v} px</b></div>
      </>}
      <ScriptFields S={S} set={set} />
      <Lab>LES TOUCHES</Lab>
      <p className="msx-m"><b>Entrée</b> passe à l'élément suivant (personnage → dialogue → action). <b>Tab</b> change l'élément de la ligne (action → personnage → transition). <b>Maj+Tab</b> revient en arrière. Une ligne vide + Entrée redevient de l'action.</p>
      <Lab>SONS</Lab>
      <div className="msx-chips"><Chip on={sound} onClick={() => setSound(!sound)}>Pages qui tournent</Chip><Chip on={!!txt.typing} onClick={() => saveText({ typing: !txt.typing })}>Touches de la machine</Chip></div>
    </>
  );
}

function ScriptExport({ ms, SC, flow, flush }) {
  const html = () => { const d = document.createElement("div"); d.innerHTML = cleanScript(flow.current?.innerHTML || ""); markContinued(d); return d.innerHTML; };
  const pdf = async () => { await flush(); const L = LANGS[SC.lang] || LANGS.fr;
    const tp = `<section class="tpage"><p class="t">${esc(ms.title || "Sans titre")}</p><p class="b">${esc(L.by)}</p><p class="b">${esc(SC.author || "")}</p>${SC.contact ? `<p class="c">${esc(SC.contact)}</p>` : ""}</section>`;
    printHtml(ms.title || "Scénario", scriptPrintCss(SC), tp + `<main class="script">${html()}</main>`); };
  const fountain = async () => { await flush(); const txt = toFountain({ title: ms.title, author: SC.author, html: html() });
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "text/plain;charset=utf-8" })); a.download = (ms.title || "scenario").replace(/[\\/:*?"<>|]+/g, " ").trim() + ".fountain"; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); toast("Fichier Fountain téléchargé"); };
  return (
    <>
      <p className="msx-m">Le scénario aux normes de l'industrie : Courier 12, marge de 1,5" à gauche pour la reliure, page de titre, numéros de page en haut à droite{SC.numbers ? ", numéros de séquence des deux côtés" : ""}, ({(LANGS[SC.lang] || LANGS.fr).cont}) quand un personnage reprend la parole.</p>
      <button className="msx-pri msx-wide" onClick={pdf} data-testid="ms-sc-pdf"><IoDocumentTextOutline size={16} /> Le PDF du scénario ({PAGE_SIZES[SC.size].n})</button>
      <p className="msx-m">Dans la fenêtre d'impression, choisis « Enregistrer en PDF », marges « Aucune » ou « Par défaut » : la page est déjà réglée.</p>
      <button className="ax-ghost msx-wide" onClick={fountain} data-testid="ms-sc-fountain"><IoShareOutline size={15} /> Fountain (.fountain)</button>
      <p className="msx-m">Le format ouvert des scénaristes : Final Draft, Fade In, Highland, WriterDuet et Arc Studio l'ouvrent avec toute la mise en page.</p>
      {!SC.author && <p className="msx-m msx-warn">La page de titre n'a pas encore de nom d'auteur : ajoute-le dans « Texte ».</p>}
    </>
  );
}
