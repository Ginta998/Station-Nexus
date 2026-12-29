import AlexCarrousel from "@/components/atelier/AlexCarrousel";
import { copierTexte } from "@/lib/copier";
import { readFmtOf } from "@/lib/jaquette";
import LesPages from "@/components/nexus/LesPages";
import { livreAvecPages, pagesDeLivre } from "@/lib/pages";
import { reagir } from "@/components/atelier/nexusos/systeme";
import { Entree, CarteLecteur, Commandes, Rangee, SallePanneau, SallesListe } from "@/components/atelier/AlexLieux";
import { addShortcut } from "@/components/atelier/Shortcuts";
import { useEffect, useMemo, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { IoAdd, IoSearch, IoStarOutline, IoImageOutline, IoPlay, IoCreateOutline, IoTrashOutline, IoHeart, IoHeartOutline } from "react-icons/io5";
import { toast } from "sonner";
import { atelierApi } from "@/lib/atelier";
import { DEFAULT_COVERS, mergeCovers, sgdbTerm } from "@/data/alexandrie/covers";
import { IoRefreshOutline, IoChevronDown, IoEllipsisHorizontal } from "react-icons/io5";
import { IoImagesOutline, IoCheckmarkCircle, IoTimeOutline, IoClipboardOutline, IoDownloadOutline, IoPrintOutline, IoArrowUndo, IoColorPaletteOutline } from "react-icons/io5";
import { parsePaste, pasteToBook, nextCote, withCote, setCatalog } from "@/data/alexandrie/paste";
import AlexPaste from "@/components/atelier/AlexPaste";
import { splitLots, applyLot, findTarget, countWords } from "@/data/alexandrie/lots";
import { labConfirm, labPrompt } from "@/components/atelier/LabDialog";
import { envoyerImages, lirePack, poser } from "@/components/atelier/imagesLivres";

import { ROOMS, TYPES, UPCOMING, COFFRETS, parseBook, BOOKS as LIVRES } from "@/data/alexandrie";
// Les éditions en coffret de certains livres-journaux : leur reliure par défaut (on la change, ou on remet « Aucune », dans la jaquette)
const COF = Object.fromEntries(COFFRETS.map((e) => [e.id, { reliure: "motif", relM: e.m, color: e.c, ink: e.i, inkSet: true, relX: e.x || "", etui: "oui", etuiS: "m-assorti" }]));
const cofSpine = (id) => COF[id] || null;
import { useAlexCatalog, refreshLibrary, resetLibrary, liveInfo, alexCatalog, donnerLivres } from "@/lib/alexLive";
import { useApp } from "@/context/AppContext";
import { playLaunch, getLaunchSound, useLaunchSync, launchFormatOf } from "@/lib/launchSound";
import "@/components/nexus/nexus.css";
import "@/components/nexus/launch.css";
import Box3D from "@/components/nexus/Box3D";
import { launchDuration } from "@/components/nexus/launchTiming";
import "@/components/atelier/alexandrie.css";
import { EtuiLaunch, edOf } from "@/components/atelier/AlexEdition";
import { relOf, FORMATS } from "@/lib/jaquette";
import { NOTEK, AlexSearch, CoverDialog, SpineDialog, Face, Grid, LS, NOEDITS, Reader, Room, asPaste, autoIllustrate, bareText, bodyEdit, imgSet, imgMode, imgDel, bookNotes, bookToHtml, clean, keepMedia, errText, exportBook, fmtOf, hue, itemToBook, itemToBookRaw, normT, notesItemOf, notesOf, read, splitSrc, volLook, write, ytDel, ytIns, ytSwap } from "@/components/atelier/AlexCore";
donnerLivres(LIVRES); setCatalog(alexCatalog().books);
// compatibilité : les autres fichiers importaient ces pièces d'ici
export { Face, Rail, Reader, CoverDialog, htmlToAlexBlocks } from "@/components/atelier/AlexCore";

// Nouvelles versions déjà validées par Brichel : installées sans demander par-dessus une ancienne copie
const VALIDES = ["rois-des-ombres", "lumumba", "guru", "robespierre"];

export default function Alexandrie({ at, open, radio, room: startRoom, book: startBook }) {
  // Les livres : ceux de la Station, ou leur dernière version prise sur GitHub (Actualiser la bibliothèque)
  const { books: BOOKS, versions: VERSIONS } = useAlexCatalog(); setCatalog(BOOKS);
  const { sfx, uiVolume = 0.6, muted } = useApp();
  useLaunchSync();
  // L'ouverture d'un livre, comme sur la station : l'objet en volume, le son de lancement, puis la lecture
  const [launching, setLaunching] = useState(null);
  useEffect(() => { if (!launching) return undefined; const t = setTimeout(() => { setReading(launching); setLaunching(null); }, launchDuration()); return () => clearTimeout(t); }, [launching]);
  const [room, setRoom] = useState(startRoom || null);
  useEffect(() => { setRoom(startRoom || null); }, [startRoom]);
  const [type, setType] = useState("all");
  const [view, setView] = useState(() => read(LS.view, "rayon"));
  const pickView = (v) => { setView(v); write(LS.view, v); sfx?.("select"); };
  const [search, setSearch] = useState(false);
  const [reading, setReading] = useState(null);
  const [sel, setSel] = useState({});
  const [coverFor, setCoverFor] = useState(null);
  const [wish, setWish] = useState(() => read(LS.wish, []));
  // Titres à paraître retirés des rayons. Gardés sur le serveur (tous les appareils) et dans le navigateur.
  const srvHid = at.config?.alexandrie?.hiddenUp;
  const [hidUp, setHidUp] = useState(() => srvHid || read(LS.hideUp, []));
  useEffect(() => { if (srvHid) setHidUp(srvHid); }, [JSON.stringify(srvHid || null)]); // eslint-disable-line react-hooks/exhaustive-deps
  const saveHid = (h) => { setHidUp(h); write(LS.hideUp, h); at.saveConfig({ alexandrie: { ...(at.config?.alexandrie || {}), hiddenUp: h } }).catch(() => {}); };
  // Mes lectures : lus, à lire, coups de cœur. Gardés sur le serveur (tous les appareils) et dans le navigateur.
  const [shelf, setShelf] = useState(() => ({ read: [], want: [], fav: read(LS.fav, []), ...read(LS.shelf, {}), ...(at.config?.alexandrie?.shelf || {}) }));
  const srvShelf = at.config?.alexandrie?.shelf;
  useEffect(() => { if (srvShelf) setShelf((x) => ({ ...x, ...srvShelf })); }, [JSON.stringify(srvShelf || null)]); // eslint-disable-line react-hooks/exhaustive-deps
  const saveShelf = (sh) => { setShelf(sh); write(LS.shelf, sh); at.saveConfig({ alexandrie: { ...(at.config?.alexandrie || {}), shelf: sh } }).catch(() => {}); };
  const setStatus = (k, id, on) => { const has = shelf[k].includes(id); const want = on ?? !has; if (want === has) return;
    const sh = { ...shelf, [k]: want ? [id, ...shelf[k]] : shelf[k].filter((x) => x !== id) };
    if (want && k === "read") sh.want = sh.want.filter((x) => x !== id); if (want && k === "want") sh.read = sh.read.filter((x) => x !== id);
    saveShelf(sh); sfx?.("select"); if (want && k === "read") reagir("livre", { titre: "Livre terminé", app: "alexandrie" }); };
  const favs = shelf.fav; const toggleFav = (id) => setStatus("fav", id);
  const stOf = (id) => ({ read: shelf.read.includes(id), want: shelf.want.includes(id), fav: shelf.fav.includes(id) });
  const [stf, setStf] = useState("all"); const [mineTab, setMineTab] = useState(null);
  // les quatre sections du hall (comme dans l'essai) : une à la fois, plus tout empilé sur une page
  const [sec, setSec] = useState(() => { const v = read("nx-alex-sec", "hall"); return ["hall", "salles", "commandes", "mes"].includes(v) ? v : "hall"; });
  const pickSec = (k) => { setSec(k); write("nx-alex-sec", k); sfx?.("nav"); };
  const [filOpen, setFilOpen] = useState(false); const [tirage, setTirage] = useState(0); const [outils, setOutils] = useState(false);
  const [readNotes, setReadNotes] = useState(false);
  const [localCovers, setLocalCovers] = useState(() => read(LS.covers, {}));
  const [bad, setBad] = useState({});
  const rawCovers = { ...localCovers, ...(at.config?.alexandrie?.covers || {}) };
  const covers = mergeCovers(localCovers, at.config?.alexandrie?.covers, bad);
  // Un artwork par défaut qui ne répond pas est écarté : le volume garde sa couverture dessinée.
  useEffect(() => { Object.values(DEFAULT_COVERS).forEach((u) => { const im = new Image(); im.onerror = () => setBad((x) => ({ ...x, [u]: 1 })); im.src = u; }); }, []);
  const prog = read(LS.prog, {});
  // Livres de la bibliothèque. Les modifier ouvre une copie dans l'éditeur de documents (le même que pour écrire un livre) :
  // la copie remplace le livre sur les rayons, l'original reste dans le code et revient d'un clic.
  const edits = at.config?.alexandrie?.edits || NOEDITS;
  const overrides = useMemo(() => Object.fromEntries(at.items.filter((i) => i.fields?.alexandrie?.of).map((i) => [i.fields.alexandrie.of, i])), [at.items]);
  const rawOf = (b) => ({ ...b, ...(edits[b.id] || {}) });
  // Texte « à coller » d'un livre tel qu'il est dans le code (sans ta copie)
  const codePaste = (id) => { const raw = rawOf(BOOKS.find((x) => x.id === id)); return asPaste({ ...parseBook(raw), ...raw }); };
  // Une copie enregistrée est-elle plus ancienne que le livre du code ? (date de mise à jour + empreinte : versions.json)
  // Sans empreinte gardée (copies d'avant), on compare les dates et le texte sans images : une copie qui n'a fait qu'illustrer n'est pas en retard.
  const freshOf = (b, o, base) => {
    const V = VERSIONS[b.id]; const a = o.fields.alexandrie; if (!V) return null;
    if (a.base) return a.base === V.hash ? null : { ...V, words: base.words };
    if (Date.parse(V.date) <= Date.parse(o.created_at || o.updated_at || 0)) return null;
    try { if (a.src && bareText(a.src) === bareText(codePaste(b.id))) return null; } catch (_) { /* on propose */ }
    return { ...V, words: base.words };
  };
  const books = useMemo(() => BOOKS.map((b) => {
    const base0 = (() => { try { return parseBook(rawOf(b)); } catch (_) { return parseBook(b); } })();
    const base = { ...base0, updated: VERSIONS[b.id]?.date || "" };
    const o = overrides[b.id]; if (!o) return edits[b.id] ? { ...base, edited: true } : base;
    const copy = { edited: true, copyId: o.id, copyAt: o.updated_at || o.created_at || "", fresh: freshOf(b, o, base) };
    if (o.fields.alexandrie.src) { try { const x = pasteToBook(o.fields.alexandrie.src, { id: b.id }); return { ...base, ...x, id: b.id, cote: x.cote === "PERS." ? base.cote : x.cote, ...copy }; } catch (_) { return base; } }
    try { const x = itemToBookRaw(o); const a = o.fields.alexandrie; return { ...base, title: o.title || base.title, sub: a.sub ?? base.sub, about: a.about ?? base.about, chapters: x.chapters, words: x.words, text: x.text, ...copy }; } catch (_) { return base; }
  }), [edits, overrides, BOOKS]); // eslint-disable-line react-hooks/exhaustive-deps
  // Nouvelle version : le texte du code, avec tes images et vidéos remises chapitre par chapitre. L'ancienne copie reste dans l'historique des versions.
  const takeNew = async (b, quiet = false) => {
    const it = overrides[b.id]; const V = VERSIONS[b.id]; if (!it || !V) return;
    if (!quiet && !(await labConfirm(`Remplacer ta copie de « ${b.title} » par la nouvelle version ? Tes images et tes vidéos sont gardées ; ton ancienne copie reste dans l'historique des versions.`))) return;
    try {
      const { text, kept } = keepMedia(codePaste(b.id), it.fields.alexandrie.src || "");
      const { meta, body } = parsePaste(text);
      await at.saveItem({ ...clean(it), title: meta.title || it.title, content: bookToHtml(body), fields: { ...it.fields, alexandrie: { ...it.fields.alexandrie, room: meta.room, type: meta.type, sub: meta.sub, about: meta.about, src: text, base: V.hash } } });
      (quiet ? toast.message : toast.success)(`Nouvelle version de « ${b.title} » installée${kept ? ` · ${kept} image${kept > 1 ? "s" : ""} ou vidéo${kept > 1 ? "s" : ""} gardée${kept > 1 ? "s" : ""}` : ""}`); sfx?.("select");
    } catch (e) { toast.error("La nouvelle version n'a pas pu être installée : " + errText(e)); }
  };
  // Livres dont tu as déjà validé la nouvelle version : elle remplace ta copie toute seule, une seule fois par version
  // (images et vidéos gardées, ancienne copie dans l'historique des versions).
  useEffect(() => {
    books.filter((b) => b.fresh && VALIDES.includes(b.id)).forEach((b) => {
      const k = "nx-alex-auto-" + b.id + "-" + (VERSIONS[b.id]?.hash || "");
      try { if (localStorage.getItem(k)) return; localStorage.setItem(k, "1"); } catch (_) { return; }
      takeNew(b, true);
    });
  }, [books]); // eslint-disable-line react-hooks/exhaustive-deps
  const keepMine = async (b) => {
    const it = overrides[b.id]; const V = VERSIONS[b.id]; if (!it || !V) return;
    try { await at.saveItem({ ...clean(it), fields: { ...it.fields, alexandrie: { ...it.fields.alexandrie, base: V.hash } } }); toast.success("Ta version est gardée. Le badge reviendra à la prochaine mise à jour du livre."); }
    catch (e) { toast.error("Impossible d'enregistrer ton choix : " + errText(e)); }
  };
  // Modifier par copier-coller : le texte complet du livre (réglages + chapitres) s'ouvre dans la fenêtre de collage.
  const [paste, setPaste] = useState(null); // { text, item?, of?, title? }
  const itemOf = (b) => (b.itemId ? at.items.find((i) => i.id === b.itemId) : overrides[b.id]);
  const modifyBook = (b) => {
    const it = itemOf(b);
    setReading(null);
    // un livre écrit autrefois dans l'éditeur de documents s'ouvre aussi ici : son texte est converti au format d'Alexandrie
    const src = it ? it.fields?.alexandrie?.src || asPaste({ ...b, mine: true }) : asPaste(rawBook(b));
    setPaste({ text: src, item: it, of: it ? undefined : b.id, title: b.title });
  };
  const rawBook = (b) => { const r = rawOf(BOOKS.find((x) => x.id === b.id) || b); return { ...b, ...r }; };
  // Illustrer automatiquement : une image par chapitre qui n'en a pas, sans doublon ; le texte s'ouvre dans la fenêtre de collage pour relecture
  const [illBusy, setIllBusy] = useState(false);
  const illustrate = async (b) => {
    const it = itemOf(b);
    if (illBusy) return; setIllBusy(true);
    const tid = toast.loading(`Recherche d'images pour « ${b.title} »…`);
    try {
      const text = it ? it.fields?.alexandrie?.src || asPaste({ ...b, mine: true }) : asPaste(rawBook(b));
      const parsed = pasteToBook(text, { id: b.id });
      const r = await autoIllustrate(text, { ...parsed, id: b.id, room: parsed.room || b.room, format: parsed.format || b.format }, covers[b.id]);
      toast.dismiss(tid);
      if (!r.added) { toast.info(r.found ? "Chaque chapitre a déjà son image." : "Aucune image libre trouvée pour ce livre. Ajoute une ligne ILLUSTRATIONS (anime:, manga:, ol:, sgdb:, commons:) puis réessaie."); return; }
      setReading(null);
      setPaste({ text: r.text, item: it, of: it ? undefined : b.id, title: b.title });
      toast.success(`${r.added} image${r.added > 1 ? "s" : ""} ajoutée${r.added > 1 ? "s" : ""} sur ${r.chapters} chapitres. Vérifie avec « Lire l'aperçu », puis enregistre.`);
    } catch (e) { toast.dismiss(tid); toast.error("La recherche d'images a échoué : " + (e?.message || "erreur")); }
    finally { setIllBusy(false); }
  };
  // Vidéos : dans le texte collé du livre (ou sa copie), sinon dans le document de l'éditeur. Un livre du code reçoit une copie.
  const editVideos = async (b, fn, htmlFn, ok, fail = "La vidéo n'a pas pu être modifiée") => {
    const it = itemOf(b);
    try {
      if (it?.fields?.alexandrie?.src) { const src = fn(it.fields.alexandrie.src); await at.saveItem({ ...clean(it), content: bookToHtml(splitSrc(src).body), fields: { ...it.fields, alexandrie: { ...it.fields.alexandrie, src } } }); }
      else if (it) { const doc = new DOMParser().parseFromString(`<div>${it.content || ""}</div>`, "text/html").body.firstChild; htmlFn(doc); await at.saveItem({ ...clean(it), title: it.title || b.title, content: doc.innerHTML }); }
      else { const src = fn(asPaste(rawBook(b))); const r = rawBook(b);
        const made = await at.createItem({ kind: "document", title: r.title, content: bookToHtml(splitSrc(src).body), tags: ["alexandrie"], fields: { alexandrie: { of: b.id, src, base: VERSIONS[b.id]?.hash || "", room: b.room, type: b.type, sub: r.sub || "", about: r.about || "" } } });
        if (!made?.id) throw new Error("le serveur n'a pas créé la copie"); }
      toast.success(ok); sfx?.("select"); return true;
    } catch (e) { console.error("[Alexandrie] vidéo", e); toast.error(fail + " : " + errText(e)); return false; }
  };
  // Corriger dans le livre : chaque passage modifié remplace son texte d'origine, à sa place dans le texte du livre
  const fixText = async (b, edits) => {
    const it = itemOf(b);
    if (it && !it.fields?.alexandrie?.src) { toast.error("Ce livre vient de l'éditeur de documents : corrige-le avec « Modifier »."); return false; }
    let miss = 0;
    const fn = (parts) => edits.forEach((e) => { const p = parts[e.si]; if (p == null || !p.includes(e.old)) { miss++; return; } parts[e.si] = p.replace(e.old, () => e.x); });
    const n = edits.length;
    const ok = await editVideos(b, (src) => { const out = bodyEdit(src, fn); if (miss >= n) throw new Error("les passages n'ont pas été retrouvés dans le texte du livre"); return out; }, () => {},
      `${n - miss} correction${n - miss > 1 ? "s" : ""} enregistrée${n - miss > 1 ? "s" : ""}`, "La correction n'a pas pu être enregistrée");
    if (ok && miss) toast.warning(`${miss} passage${miss > 1 ? "s" : ""} non retrouvé${miss > 1 ? "s" : ""} : utilise « Modifier » pour ${miss > 1 ? "ceux-là" : "celui-là"}.`);
    return ok;
  };
  const ytNodes = (doc, id) => [...doc.childNodes].filter((n) => n.nodeType === 1 && (n.innerHTML || "").includes(id));
  const swapVideo = (b, oldId, newId) => editVideos(b, (src) => bodyEdit(src, ytSwap(oldId, newId)), (doc) => ytNodes(doc, oldId).forEach((n) => { n.innerHTML = n.innerHTML.split(oldId).join(newId); }), "Vidéo remplacée");
  const removeVideo = (b, id) => editVideos(b, (src) => bodyEdit(src, ytDel(id)), (doc) => ytNodes(doc, id).forEach((n) => n.remove()), "Vidéo supprimée");
  // Ajouter une vidéo à la page où l'on est : juste après le dernier paragraphe qui commence sur cette page.
  const addVideo = (b, si, id, cap) => { const line = `@yt ${id} | ${cap || "Vidéo"}`;
    return editVideos(b, (src) => bodyEdit(src, ytIns(si, line)), (doc) => {
      const p = document.createElement("p"); const a = document.createElement("a"); a.href = `https://www.youtube.com/watch?v=${id}`; a.textContent = `▶ ${cap || "Vidéo"}`; p.appendChild(a);
      const ref = doc.childNodes[si]; if (ref) ref.after(p); else doc.appendChild(p); }, "Vidéo ajoutée à cette page"); };
  // Modifier le texte du livre (sa copie, créée au besoin à partir du code)
  const editSrc = async (b, fn, ok) => {
    const it = itemOf(b);
    try {
      const src = fn(it ? it.fields?.alexandrie?.src || asPaste({ ...b, mine: true }) : asPaste(rawBook(b)));
      const { meta, body } = parsePaste(src); const fa = { room: meta.room, type: meta.type, sub: meta.sub, about: meta.about };
      if (it) await at.saveItem({ ...clean(it), content: bookToHtml(body), fields: { ...it.fields, alexandrie: { ...it.fields.alexandrie, ...fa, src } } });
      else { const made = await at.createItem({ kind: "document", title: meta.title || b.title, content: bookToHtml(body), tags: ["alexandrie"], fields: { alexandrie: { of: b.id, ...fa, src, base: VERSIONS[b.id]?.hash || "" } } }); if (!made?.id) throw new Error("le serveur n'a pas créé la copie"); }
      toast.success(ok); sfx?.("select"); return true;
    } catch (e) { toast.error("Modification impossible : " + errText(e)); return false; }
  };
  // Images dans la lecture (clic droit) : changer par la recherche, par une adresse, ou retirer
  const [imgFor, setImgFor] = useState(null); // { book, si, url }
  const onImage = async (book, action, si, url) => {
    if (action === "del") { if (await labConfirm("Retirer cette image du livre ?")) editSrc(book, (src) => bodyEdit(src, imgDel(si, url)), "Image retirée"); return; }
    if (action === "url") { const u = (await labPrompt("Adresse de la nouvelle image (https://…)", url || ""))?.trim(); if (u && /^https?:\/\//.test(u)) editSrc(book, (src) => bodyEdit(src, imgSet(si, u, "", url)), "Image remplacée"); else if (u) toast.error("Ce n'est pas une adresse d'image"); return; }
    if (action.startsWith("mode:")) { const m = action.slice(5); editSrc(book, (src) => bodyEdit(src, imgMode(si, m, url)), m === "pleine" ? "Image en pleine page" : m ? "Image en silhouette" : "Image en mise en page normale"); return; }
    setImgFor({ book, si, url });
  };
  // Installer des images depuis un fichier : elles partent dans la Station, puis chacune prend sa place dans son livre
  const packR = useRef(null); const [packBusy, setPackBusy] = useState(false);
  const installer = async (f) => {
    if (!f || packBusy) return; let p; try { p = await lirePack(f); } catch (e) { toast.error("Installation impossible : " + e.message); return; }
    const L = Object.entries(p.livres).map(([id, x]) => ({ b: books.find((y) => y.id === id), x })).filter((y) => y.b); if (!L.length) { toast.error("Aucun de tes livres n'est concerné par ce fichier"); return; }
    if (!(await labConfirm(`Mettre ${Object.keys(p.images).length} images dans ${L.map((y) => `« ${y.b.title} »`).join(", ")} ? Elles remplacent des images déjà en place. Le texte ne change pas.`))) return;
    setPackBusy(true); const tid = toast.loading("Envoi des images…");
    try { const url = await envoyerImages(p.images, (k, n) => toast.loading(`Image ${k} sur ${n}`, { id: tid })); toast.dismiss(tid); const cv = {};
      for (const { b, x } of L) { if (x.images?.length && !(await editSrc(b, (src) => bodyEdit(src, poser(x.images, url)), `« ${b.title} » a ses images`))) throw new Error(`« ${b.title} » n'a pas été modifié`); if (url[x.couverture]) cv[b.id] = url[x.couverture]; }
      if (Object.keys(cv).length) { const c = { ...rawCovers, ...cv }; setLocalCovers(c); write(LS.covers, c); await at.saveConfig({ alexandrie: { ...(at.config?.alexandrie || {}), covers: c } }); }
    } catch (e) { toast.dismiss(tid); toast.error("Tout n'a pas été installé : " + errText(e)); } setPackBusy(false); };
  const revertEdit = async (b) => {
    if (!(await labConfirm(`Revenir au texte d'origine de « ${b.title} » ? Tes modifications seront perdues.`))) return;
    try {
      if (overrides[b.id]) await at.removeItem(overrides[b.id].id);
      if (edits[b.id]) { const e = { ...edits }; delete e[b.id]; await at.saveConfig({ alexandrie: { ...(at.config?.alexandrie || {}), edits: e } }); }
      toast.success("Texte d'origine rétabli");
    } catch (_) { toast.error("Le texte d'origine n'a pas pu être rétabli"); }
  };
  const menuFor = (b, upc) => () => ({ title: b.title, entries: [
    !upc && { id: "read", label: prog[b.id]?.page > 0 ? `Reprendre page ${prog[b.id].page + 1}` : "Lire", icon: <IoPlay size={14} />, onClick: () => openBook(b) },
    upc && { id: "wish", label: wish.includes(b.id) ? "Ne plus demander" : "Je veux le lire", icon: <IoStarOutline size={14} />, onClick: () => toggleWish(b.id) },
    upc && { id: "up-write", label: "Écrire ce livre", icon: <IoCreateOutline size={14} />, onClick: () => writeUp(b) },
    !upc && b.fresh && { id: "take-new", label: "Prendre la nouvelle version", icon: <IoArrowUndo size={14} style={{ transform: "scaleX(-1)" }} />, onClick: () => takeNew(b) },
    !upc && b.fresh && { id: "keep-mine", label: "Garder ma version", icon: <IoCheckmarkCircle size={14} />, onClick: () => keepMine(b) },
    !upc && b.fresh && "-",
    !upc && { id: "modify", label: "Modifier", icon: <IoCreateOutline size={14} />, onClick: () => modifyBook(b) },
    !upc && { id: "illustrate", label: "Illustrer automatiquement", icon: <IoImagesOutline size={14} />, onClick: () => illustrate(b) },
    !upc && { id: "copy", label: "Copier le texte du livre", icon: <IoClipboardOutline size={14} />, onClick: () => copierTexte(asPaste(b.mine || b.edited ? b : rawBook(b))).then(() => toast.success("Texte copié : il se colle tel quel dans « Coller un livre »"), () => toast.error("La copie n'a pas marché")) },
    "-",
    !upc && { id: "st-read", label: shelf.read.includes(b.id) ? "Retirer de « Lus »" : "Marquer comme lu", icon: <IoCheckmarkCircle size={14} />, onClick: () => setStatus("read", b.id) },
    !upc && { id: "st-want", label: shelf.want.includes(b.id) ? "Retirer de « À lire »" : "À lire", icon: <IoTimeOutline size={14} />, onClick: () => setStatus("want", b.id) },
    !upc && { id: "fav", label: favs.includes(b.id) ? "Retirer des coups de cœur" : "Coup de cœur", icon: favs.includes(b.id) ? <IoHeart size={14} /> : <IoHeartOutline size={14} />, onClick: () => toggleFav(b.id) },
    !upc && { id: "pdf", label: "Exporter en PDF", icon: <IoPrintOutline size={14} />, onClick: () => exportBook(b, covers[b.id], bookNotes(at, b.id, 0)) },
    "-",
    !upc && { id: "format", label: "Format", icon: <IoColorPaletteOutline size={14} />, sub: [...FORMATS, ["", "Celui d'origine"]].map(([f, l]) => ({ id: "fmt-" + (f || "o"), label: ((spineOf(b.id)?.format || "") === f ? "✓ " : "") + l, onClick: () => { const { format: _f, ...rest } = spineOf(b.id) || {}; const v = f ? { ...rest, format: f } : rest; saveSpine(b.id, Object.keys(v).length ? v : null, f ? `Désormais : ${l.toLowerCase()}` : "Format d'origine remis"); } })) },
    !upc && { id: "spine", label: "Jaquette et reliure…", icon: <IoColorPaletteOutline size={14} />, onClick: () => setSpineFor(b) },
    { id: "cover", label: covers[b.id] ? "Changer l'artwork" : "Mettre un artwork", icon: <IoImageOutline size={14} />, onClick: () => setCoverFor(b) },
    covers[b.id] && { id: "uncover", label: "Retirer l'artwork", icon: <IoTrashOutline size={14} />, onClick: () => saveCover(b.id, "") },
    DEFAULT_COVERS[b.id] && covers[b.id] !== DEFAULT_COVERS[b.id] && { id: "recover", label: "Remettre l'artwork d'origine", icon: <IoArrowUndo size={14} />, onClick: () => saveCover(b.id, null) },
    !upc && b.edited && "-",
    !upc && b.edited && { id: "revert", label: "Revenir au texte d'origine", icon: <IoArrowUndo size={14} />, danger: true, onClick: () => revertEdit(b) },
    upc && "-",
    upc && { id: "up-hide", label: "Retirer des titres à paraître", icon: <IoTrashOutline size={14} />, danger: true, onClick: () => hideUp(b) },
    b.mine && "-",
    b.mine && { id: "del", label: "Supprimer le livre", icon: <IoTrashOutline size={14} />, danger: true, onClick: () => deleteBook(b) },
  ] });
  const deleteBook = async (b) => {
    if (!(await labConfirm(`Supprimer « ${b.title} » ? Il disparaîtra des rayons et du Nexus Drive.`))) return;
    try { await at.removeItem(b.itemId); toast.success("Livre supprimé"); } catch (e) { toast.error("Le livre n'a pas pu être supprimé : " + errText(e)); }
  };
  // Un titre à paraître : l'écrire (la fenêtre de collage s'ouvre avec ses réglages) ou le retirer des rayons.
  const writeUp = (b) => {
    const T = TYPES[b.type]; setReading(null);
    setPaste({ up: b.id, text: `// Les réglages viennent du titre à paraître. Écris ou colle le livre sous la ligne ---.\nTITRE : ${b.title}\n${b.sub ? `SOUS-TITRE : ${b.sub}\n` : ""}SALLE : ${b.room}\nGENRE : ${T ? T.label.toLowerCase() : "récit"}\nFORMAT : ${b.format || "livre"}\n---\n\n# Premier chapitre\n\nLe texte du chapitre.\n` });
  };
  const hideUp = async (b) => {
    if (!(await labConfirm(`Retirer « ${b.title} » des titres à paraître ? Tu pourras le remettre en bas de la bibliothèque.`))) return;
    saveHid([...hidUp.filter((x) => x !== b.id), b.id]);
    if (wish.includes(b.id)) { const w = wish.filter((x) => x !== b.id); setWish(w); write(LS.wish, w); }
    toast.success(`« ${b.title} » retiré des rayons`); sfx?.("select");
  };
  const restoreUp = () => { saveHid([]); toast.success("Titres à paraître remis sur les rayons"); sfx?.("select"); };
  // Enregistrer ce qui a été collé : un livre modifié, ou un ou plusieurs livres nouveaux.
  const savePaste = async (blocks) => {
    const roomNow = R?.key; const made = [];
    try {
      if (paste.item || paste.of) {
        const src = blocks[0]; const { meta, body } = parsePaste(src); const fa = { room: meta.room, type: meta.type, sub: meta.sub, about: meta.about };
        if (paste.item) await at.saveItem({ ...clean(paste.item), title: meta.title, content: bookToHtml(body), fields: { ...paste.item.fields, alexandrie: { ...paste.item.fields.alexandrie, ...fa, src } } });
        else { const it = await at.createItem({ kind: "document", title: meta.title, content: bookToHtml(body), tags: ["alexandrie"], fields: { alexandrie: { of: paste.of, ...fa, src, base: VERSIONS[paste.of]?.hash || "" } } }); if (!it?.id) throw new Error("création refusée"); }
        if (blocks.length > 1) toast("Seul le premier livre a été gardé : la modification porte sur un seul volume.");
        toast.success(`« ${meta.title} » enregistré`);
      } else {
        const sh = { ...shelf, read: [...shelf.read], want: [...shelf.want], fav: [...shelf.fav] }; const cv = {};
        for (const t0 of blocks) {
          let { meta } = parsePaste(t0);
          if (!/^\s*salle\s*:/im.test(t0) && roomNow) meta = { ...meta, room: roomNow }; // collé dans une salle : il y reste
          const src = meta.cote ? t0 : withCote(t0, nextCote(meta.room, [...all, ...made]));
          const { body } = parsePaste(src); const fa = { room: meta.room, type: meta.type, sub: meta.sub, about: meta.about };
          const it = await at.createItem({ kind: "document", title: meta.title, content: bookToHtml(body), tags: ["alexandrie"], fields: { alexandrie: { ...fa, src: /^\s*salle\s*:/im.test(src) ? src : src.replace(/^(\s*titre\s*:.*)$/im, `$1\nSALLE : ${meta.room}`) } } });
          if (!it?.id) throw new Error("création refusée");
          const id = "item:" + it.id; made.push({ id, cote: parsePaste(src).meta.cote, room: meta.room });
          if (meta.status) { sh[meta.status] = [id, ...sh[meta.status]]; if (meta.status === "read") sh.want = sh.want.filter((x) => x !== id); }
          if (meta.cover) cv[id] = meta.cover;
        }
        if (made.length) { if (JSON.stringify(sh) !== JSON.stringify(shelf)) saveShelf(sh);
          if (Object.keys(cv).length) { const c = { ...rawCovers, ...cv }; setLocalCovers(c); write(LS.covers, c); at.saveConfig({ alexandrie: { ...(at.config?.alexandrie || {}), covers: c } }).catch(() => {}); } }
        if (paste.up && made.length && !hidUp.includes(paste.up)) saveHid([...hidUp, paste.up]); // écrit : il quitte les titres à paraître
        toast.success(made.length > 1 ? `${made.length} livres ajoutés aux rayons` : "Livre ajouté aux rayons");
      }
      sfx?.("select"); setPaste(null);
    } catch (e) { console.error("[Alexandrie] collage", e); toast.error(`Enregistrement interrompu${made.length ? ` après ${made.length} livre(s)` : ""} : ${errText(e)}`); }
  };
  // Les lots : plusieurs mises à jour de livres collées en une fois. Chaque lot vise un livre (identifiant ou titre),
  // et s'applique sur le texte actuel du livre (sa copie modifiée s'il en a une). Un lot qui vise un livre inexistant et porte un TITRE en crée un.
  const srcOf = (b) => { const it = itemOf(b); if (it) return it.fields?.alexandrie?.src || null; return asPaste(rawBook(b)); };
  const planLots = (text) => {
    const cur = {}; // id -> texte après les lots précédents
    return splitLots(text).map((l, i) => {
      const b = findTarget(l.target, all);
      if (!b) {
        const up = upcoming.find((u) => u.id === l.target.trim() || normT(u.title) === normT(l.target));
        if (/^\s*titre\s*:/im.test(l.text) || up) {
          const t = /^\s*titre\s*:/im.test(l.text) ? l.text : `TITRE : ${up?.title || l.target}\n${up?.sub ? `SOUS-TITRE : ${up.sub}\n` : ""}SALLE : ${up?.room || "atelier"}\n${l.text.trim().startsWith("#") ? "---\n\n" : ""}${l.text}`;
          const p = parsePaste(t);
          return { i, target: l.target, kind: "create", title: p.meta.title, text: t, before: 0, after: countWords(p.body), ops: ["nouveau livre"], errors: p.errors, up: up?.id };
        }
        return { i, target: l.target, kind: "error", title: l.target, ops: [], errors: [`Livre introuvable : « ${l.target} ». Mets son identifiant, son titre exact, ou une ligne TITRE pour en créer un.`] };
      }
      const src = cur[b.id] ?? srcOf(b);
      if (src == null) return { i, target: l.target, kind: "error", title: b.title, ops: [], errors: ["Ce livre est écrit dans l'éditeur : copie-colle-le une fois (clic droit, Modifier) avant de lui appliquer des lots."] };
      const r = applyLot(src, l.text); const p = parsePaste(r.text);
      if (!r.errors.length) cur[b.id] = r.text;
      return { i, target: l.target, kind: "update", book: b, title: b.title, text: r.text, before: countWords(parsePaste(src).body), after: countWords(p.body), ops: r.ops, errors: [...r.errors, ...p.errors] };
    });
  };
  const saveLots = async (plans) => {
    let n = 0; const done = new Set();
    try {
      // un livre visé par plusieurs lots n'est enregistré qu'une fois, avec le texte final
      const last = {}; plans.forEach((pl) => { if (pl.kind === "update") last[pl.book.id] = pl; });
      for (const pl of plans) {
        if (pl.kind === "update") {
          if (done.has(pl.book.id) || last[pl.book.id] !== pl) continue; done.add(pl.book.id);
          const { meta, body } = parsePaste(pl.text); const it = itemOf(pl.book); const fa = { room: meta.room, type: meta.type, sub: meta.sub, about: meta.about };
          if (it) await at.saveItem({ ...clean(it), title: meta.title, content: bookToHtml(body), fields: { ...it.fields, alexandrie: { ...it.fields.alexandrie, ...fa, src: pl.text } } });
          else { const made = await at.createItem({ kind: "document", title: meta.title, content: bookToHtml(body), tags: ["alexandrie"], fields: { alexandrie: { of: pl.book.id, ...fa, src: pl.text, base: VERSIONS[pl.book.id]?.hash || "" } } }); if (!made?.id) throw new Error("création refusée"); }
          n++;
        } else if (pl.kind === "create") {
          const { meta } = parsePaste(pl.text); const src = meta.cote ? pl.text : withCote(pl.text, nextCote(meta.room, all));
          const { body } = parsePaste(src); const fa = { room: meta.room, type: meta.type, sub: meta.sub, about: meta.about };
          const it = await at.createItem({ kind: "document", title: meta.title, content: bookToHtml(body), tags: ["alexandrie"], fields: { alexandrie: { ...fa, src } } });
          if (!it?.id) throw new Error("création refusée");
          if (pl.up && !hidUp.includes(pl.up)) saveHid([...hidUp, pl.up]);
          n++;
        }
      }
      toast.success(`${n} livre${n > 1 ? "s" : ""} mis à jour`); sfx?.("select"); setPaste(null);
    } catch (e) { console.error("[Alexandrie] lots", e); toast.error(`Lots interrompus après ${n} livre(s) : ${errText(e)}`); }
  };
  // Actualiser la bibliothèque : seulement les livres, pris sur GitHub (pas besoin de mettre à jour toute la Station)
  const [refreshing, setRefreshing] = useState(false);
  const refreshBooks = async () => {
    if (refreshing) return; setRefreshing(true);
    try { const r = await refreshLibrary(); sfx?.("select");
      toast.success(r.nouveaux || r.misAJour ? `Bibliothèque à jour : ${r.nouveaux ? `${r.nouveaux} nouveau${r.nouveaux > 1 ? "x" : ""} livre${r.nouveaux > 1 ? "s" : ""}` : ""}${r.nouveaux && r.misAJour ? ", " : ""}${r.misAJour ? `${r.misAJour} mis à jour` : ""}` : `Bibliothèque déjà à jour (${r.total} livres)`); }
    catch (e) { toast.error("Actualisation impossible : " + (e?.message || "réseau")); }
    setRefreshing(false);
  };
  // Exporter mes livres : tous les livres écrits ou collés, et les copies modifiées, dans un seul fichier à recoller.
  const exportMine = () => {
    const list = [...books.filter((b) => b.edited), ...mine];
    if (!list.length) { toast("Aucun livre à exporter pour l'instant : seuls tes livres et tes copies modifiées le sont."); return; }
    const txt = list.map(asPaste).join("\n\n=====\n\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "text/plain;charset=utf-8" }));
    a.download = `alexandrie-mes-livres-${new Date().toISOString().slice(0, 10)}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast.success(`${list.length} livre${list.length > 1 ? "s" : ""} exporté${list.length > 1 ? "s" : ""}. Le fichier se recolle tel quel.`);
  };
  const mine = useMemo(() => at.items.filter((i) => i.fields?.alexandrie && !i.fields.alexandrie.of).map(itemToBook), [at.items]);
  // Tranches habillées (Habiller la tranche), gardées avec la bibliothèque sur le serveur
  const spines = at.config?.alexandrie?.spines || NOEDITS;
  // Reliures : gardées dans la jaquette du livre (spines). Les anciennes « éditions reliées » y sont reprises.
  const editions = at.config?.alexandrie?.editions || NOEDITS;
  const spineOf = (id) => { const e = editions[id]; const sp = spines[id]; return e?.style && !sp?.reliure ? { ...(sp || {}), reliure: e.style, etui: e.etui ? "oui" : "" } : sp; };
  // Les pages (couleur, texture, style) choisies au crayon pendant la lecture, gardées avec la bibliothèque
  const interieurs = at.config?.alexandrie?.interieurs || NOEDITS; const [essai, setEssai] = useState(null);
  const garderPages = async (id, M) => { const I = { ...interieurs }; if (M) I[id] = M; else delete I[id]; try { await at.saveConfig({ alexandrie: { ...(at.config?.alexandrie || {}), interieurs: I } }); toast.success(M ? "Les pages du livre sont changées" : "Pages d'origine remises"); setEssai(null); return true; } catch (_) { toast.error("Les pages n'ont pas pu être gardées. Réessaie."); return false; } };
  const all = useMemo(() => [...books, ...mine].map((b0) => { const b = livreAvecPages(b0, interieurs[b0.id]); const sp = spineOf(b.id) || cofSpine(b.id); if (!sp) return b; const x = { ...b, spine: sp, ...(sp.format ? { format: sp.format } : {}) }; return relOf(sp) ? { ...x, edition: relOf(sp), format: "livre" } : x; }), [books, mine, spines, editions, interieurs]); // eslint-disable-line react-hooks/exhaustive-deps
  const [spineFor, setSpineFor] = useState(null);
  const saveSpine = (id, v, msg) => { const sp = { ...spines }; if (v) sp[id] = v; else delete sp[id]; const ed = { ...editions }; delete ed[id]; at.saveConfig({ alexandrie: { ...(at.config?.alexandrie || {}), spines: sp, editions: ed } }).then(() => { toast.success(msg || (v ? "Tranche habillée" : "Tranche d'origine remise")); sfx?.("select"); }, () => toast.error("La tranche n'a pas pu être enregistrée")); setSpineFor(null); };
  // Un titre à paraître disparaît quand il est retiré, ou quand un de tes livres porte le même titre.
  // Titres à paraître ajoutés à la main (titre + sous-titre), gardés sur le serveur avec la bibliothèque
  const customUp = useMemo(() => (at.config?.alexandrie?.customUp || []).map((u) => ({ ...u, type: u.type || "recit", format: u.format || (u.room === "lore" ? "codex" : u.room === "musique" ? "vinyle" : "livre") })), [at.config]);
  const upcoming = useMemo(() => { const own = new Set([...mine, ...BOOKS].map((b) => normT(b.title))); return [...customUp, ...UPCOMING].filter((u) => !hidUp.includes(u.id) && !own.has(normT(u.title))); }, [hidUp, mine, customUp]);
  const hasard = useMemo(() => [...all].filter((b) => !b.upcoming).sort(() => Math.random() - 0.5).slice(0, 14), [all.length, tirage]); // eslint-disable-line react-hooks/exhaustive-deps
  const addUp = async (room) => {
    const title = (await labPrompt("Titre du livre à paraître"))?.trim(); if (!title) return;
    const sub = (await labPrompt("Sous-titre (facultatif)"))?.trim() || "";
    const u = { id: "up-mine-" + Date.now().toString(36), room, title, sub };
    await at.saveConfig({ alexandrie: { ...(at.config?.alexandrie || {}), customUp: [...(at.config?.alexandrie?.customUp || []), u] } });
    setSel((x) => ({ ...x, [room]: u.id })); toast.success(`« ${title} » ajouté aux titres à paraître`); sfx?.("select");
  };
  const luNu = reading && (all.find((b) => b.id === reading.id) || reading); const luBase = reading && [...books, ...mine].find((b) => b.id === reading.id);
  const readingBook = luNu && essai && luBase ? { ...luNu, cxInt: undefined, ...(({ look, cxInt }) => ({ look, cxInt }))(livreAvecPages(luBase, essai)) } : luNu;
  const match = (b) => (type === "all" || b.type === type) && (stf === "all" || shelf[stf].includes(b.id));
  const matchUp = (b) => (type === "all" || b.type === type) && (stf === "all" || (stf === "want" && wish.includes(b.id)));
  useEffect(() => { if (!startBook) return; const b = all.find((x) => x.id === startBook); if (b) { setSel((x) => ({ ...x, [b.room]: b.id })); setReading(b); } }, [startBook]); // eslint-disable-line react-hooks/exhaustive-deps
  // Mis à jour récemment : les livres dont le texte a vraiment changé (versions.json › maj), du plus récent au plus ancien.
  // « Nouveau pour toi » tant que tu ne l'as pas ouvert depuis cette mise à jour (gardé dans ce navigateur).
  const [majSeen, setMajSeen] = useState(() => read("nx-alex-majseen", {}));
  const seeMaj = (id) => { const V = VERSIONS[id]; if (!V?.maj) return; const n = { ...majSeen, [id]: V.maj }; setMajSeen(n); write("nx-alex-majseen", n); };
  const isFreshMaj = (id) => { const V = VERSIONS[id]; if (!V?.maj) return false; if (majSeen[id]) return majSeen[id] < V.maj; return Date.now() - Date.parse(V.maj) < 8 * 864e5; };
  const recentMaj = all.filter((b) => VERSIONS[b.id]?.maj).sort((a, b) => VERSIONS[b.id].maj.localeCompare(VERSIONS[a.id].maj) || (VERSIONS[b.id].car || 0) - (VERSIONS[a.id].car || 0)).slice(0, 12);
  const current = all.filter((b) => prog[b.id] && prog[b.id].page > 0 && prog[b.id].page < (prog[b.id].pages || 1) - 1).sort((a, b) => prog[b.id].at - prog[a.id].at).slice(0, 4);
  const toggleWish = (id) => { const w = wish.includes(id) ? wish.filter((x) => x !== id) : [...wish, id]; setWish(w); write(LS.wish, w); sfx?.("select"); };
  // Écrire un livre : la fenêtre d'Alexandrie s'ouvre avec un modèle (plus de détour par l'éditeur du Nexus Drive)
  const addBook = (rk) => {
    const room = typeof rk === "string" && rk ? rk : "atelier";
    setReading(null);
    setPaste({ text: `TITRE : Nouveau livre\nSALLE : ${room}\n---\n\n# Premier chapitre\n\nÉcris ici. Chaque ligne « # Titre » ouvre un nouveau chapitre.\n` });
  };
  const openBook = (b) => {
    setSearch(false);
    const fmt = volLook(b).fmt;
    playLaunch(muted ? 0 : uiVolume, getLaunchSound(launchFormatOf(fmt)));
    if (b.preview || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setReading(b); return; }
    setLaunching(b);
  };
  const enter = (k) => { sfx?.("open"); setRoom(k); document.querySelector(".at-main, main")?.scrollTo?.({ top: 0 }); };
  // Habiller une salle : pour chaque cassette sans artwork choisi par toi, prend le mieux noté sur SteamGridDB.
  const [dressing, setDressing] = useState(false);
  const dressRoom = async (list) => {
    const todo = list.filter((b) => ["vhs", "codex"].includes(fmtOf(b)) && !rawCovers[b.id]);
    if (!todo.length) { toast("Tous les volumes de cette salle ont déjà un artwork choisi."); return; }
    setDressing(true); const t = toast.loading(`Artworks : 0 / ${todo.length}`); const found = {}; let miss = 0;
    for (let i = 0; i < todo.length; i++) {
      try { const r = await atelierApi.sgdbSearch(sgdbTerm(todo[i])); if (r?.items?.[0]) found[todo[i].id] = r.items[0].url; else miss++; }
      catch (e) { const st = e?.response?.status; if (st === 503 || st === 404) { toast.error(st === 404 ? "La recherche SteamGridDB n'est pas encore installée sur le serveur de la Station." : e.response.data?.detail || "Clé SteamGridDB absente", { id: t }); setDressing(false); return; } miss++; }
      toast.loading(`Artworks : ${i + 1} / ${todo.length}`, { id: t });
    }
    const c = { ...rawCovers, ...found }; setLocalCovers(c); write(LS.covers, c); at.saveConfig({ alexandrie: { ...(at.config?.alexandrie || {}), covers: c } }).catch(() => {});
    toast.success(`${Object.keys(found).length} artworks posés${miss ? `, ${miss} introuvables` : ""}. Change ceux qui ne te plaisent pas.`, { id: t });
    setDressing(false);
  };
  // url : une adresse = cet artwork ; "" = retiré (couverture dessinée) ; null = artwork d'origine.
  const saveCover = (id, url) => { const c = { ...rawCovers }; if (url === null) delete c[id]; else if (url) c[id] = url; else if (DEFAULT_COVERS[id]) c[id] = "-"; else delete c[id]; setLocalCovers(c); write(LS.covers, c); at.saveConfig({ alexandrie: { ...(at.config?.alexandrie || {}), covers: c } }).catch(() => {}); setCoverFor(null); };
  // « / » ouvre l'index, Échap revient au plan
  useEffect(() => {
    const k = (e) => { if (reading || coverFor || search) return; if (/^(INPUT|TEXTAREA)$/.test(e.target?.tagName) || e.target?.isContentEditable) return;
      if (e.key === "/") { e.preventDefault(); setSearch(true); } if (e.key === "Escape" && room) { setRoom(null); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [reading, coverFor, search, room]);
  const R = ROOMS.find((r) => r.key === room); const ri = ROOMS.indexOf(R);
  // la salle des étuis : tous les livres reliés dans un étui (les livres-journaux en coffret, et les tiens)
  const etuis = useMemo(() => all.filter((b) => edOf(b)?.etui), [all]);
  const inRoom = (k) => (k === "etuis" ? { here: etuis, up: [] } : { here: all.filter((b) => b.room === k), up: upcoming.filter((b) => b.room === k) });

  const cov = (b) => <Face b={b} cover={covers[b.id]} />;
  const avecCouv = (L) => [...L.filter((b) => covers[b.id]), ...L.filter((b) => !covers[b.id])].map((b) => (covers[b.id] ? { ...b, __cover: covers[b.id] } : b));
  const menuLivre = (b) => () => ({ title: b.title, entries: [{ label: prog[b.id]?.page > 0 ? "Reprendre" : "Lire", onClick: () => openBook(b) }, { label: "La notice, dans sa salle", onClick: () => { setSel((x) => ({ ...x, [b.room]: b.id })); enter(b.room); } }] });
  const menuSalle = (r) => () => ({ title: r.label, entries: [{ label: "Entrer", onClick: () => enter(r.key) }, { label: "Ajouter aux raccourcis", onClick: () => addShortcut(at, { t: "page", id: "alexandrie", room: r.key }) }] });
  const axHead = (<>
          <header className="ax-hd">
            <button className="ax-mk" onClick={() => { if (R) setRoom(null); pickSec("hall"); }} aria-label="Alexandrie — le hall"><span className="lg" aria-hidden="true">亜</span><span className="nm"><b>ALEXANDRIE</b><small className="mono">図書館 · {all.length} VOLUMES</small></span></button>
            <button className="ax-qb" onClick={() => setSearch(true)} aria-label="Chercher un volume" data-testid="alex-find"><IoSearch size={18} /><span>Chercher un volume, un nom, un mot…</span></button>
            <button className="ax-perdre" onClick={() => { const L = all.filter((b) => !b.upcoming); if (L.length) openBook(L[Math.floor(Math.random() * L.length)]); }} aria-label="Se perdre : un volume au hasard" data-testid="alex-perdre"><i aria-hidden="true">迷</i><span>Se perdre</span></button>
            <input ref={packR} type="file" accept=".json,application/json" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; installer(f); }} data-testid="alex-images-fichier" />
            <div className="ax-outils">
              <button onClick={() => setOutils(!outils)} aria-expanded={outils} aria-label="Ajouter, coller, actualiser, exporter" data-testid="alex-outils"><IoEllipsisHorizontal size={18} /></button>
              {outils && <><i className="ax-filtre-voile" onClick={() => setOutils(false)} aria-hidden="true" />
              <div className="ax-filtre-p" role="menu" onClick={() => setOutils(false)}>
                <button role="menuitem" onClick={() => addBook("atelier")} data-testid="alex-add"><span>Écrire un livre</span><IoAdd size={15} /></button>
                <button role="menuitem" onClick={() => setPaste({ text: "" })} data-testid="alex-paste-open"><span>Coller des livres ou des lots</span><IoClipboardOutline size={15} /></button>
                <button role="menuitem" onClick={() => packR.current?.click()} disabled={packBusy} data-testid="alex-images"><span>{packBusy ? "Installation…" : "Installer des images"}</span><IoImagesOutline size={15} /></button>
                <button role="menuitem" onClick={refreshBooks} disabled={refreshing}><span>{refreshing ? "Actualisation…" : "Actualiser la bibliothèque"}</span><IoRefreshOutline size={15} /></button>
                {liveInfo() && <button role="menuitem" onClick={() => resetLibrary().then(() => toast.success("Livres de la Station remis"))}><span>Revenir aux livres de la Station</span></button>}
                <button role="menuitem" onClick={exportMine} data-testid="alex-export"><span>Exporter mes livres</span><IoDownloadOutline size={15} /></button>
              </div></>}
            </div>
          </header>
          <nav className="ax-rail2" role="tablist" aria-label="Alexandrie" data-testid="alex-rail">{[["hall", "門", "Hall"], ["salles", "館", "Salles"], ["commandes", "注", "Commandes"], ["mes", "読", "Mes lectures"]].map(([k, kj, l], i) => (
            <button key={k} role="tab" aria-selected={R ? k === "salles" : sec === k} className={(R ? k === "salles" : sec === k) ? "on" : ""} onClick={() => { if (R) setRoom(null); pickSec(k); }} data-testid={`alex-sec-${k}`}><small className="mono">{String(i + 1).padStart(2, "0")}</small><i aria-hidden="true">{kj}</i>{k === "mes" ? <><span className="ax-mes">Mes lectures</span><span className="ax-mes2">Lectures</span></> : <span>{l}</span>}</button>))}</nav>
  </>);
  return (
    <section className={"at-view ax-view" + (R ? " in-room" : "")} data-testid="alexandrie">
      {!R ? (
        <>
          {axHead}
          {sec === "hall" && <>
          <AlexCarrousel list={[...current, ...all.filter((x) => !current.includes(x) && covers[x.id]), ...all.filter((x) => !current.includes(x) && !covers[x.id])].filter((x) => !x.upcoming).slice(0, 24)} covers={covers} prog={prog}
            onOpen={openBook} onNotice={(b) => { setSel((x) => ({ ...x, [b.room]: b.id })); enter(b.room); }}
            menu={(b) => () => ({ title: b.title, entries: [{ label: prog[b.id]?.page > 0 ? "Reprendre" : "Lire", onClick: () => openBook(b) }, { label: "La notice, dans sa salle", onClick: () => { setSel((x) => ({ ...x, [b.room]: b.id })); enter(b.room); } }] })} />
          <Rangee id="rep" titre="Reprendre" kj="続" list={current} renderCover={cov} onOpen={openBook} prog={prog} sous={(b) => `Page ${prog[b.id].page + 1} / ${prog[b.id].pages}`} menu={menuLivre} />
          <Rangee id="maj" titre="Mis à jour" kj="新" list={recentMaj} renderCover={cov} onOpen={(b) => { seeMaj(b.id); openBook(b); }} menu={menuLivre}
            sous={(b) => { const V = VERSIONS[b.id]; return `${isFreshMaj(b.id) ? "Nouveau pour toi · " : V.nouveau ? "Nouveau · " : ""}${new Date(V.maj).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}`; }} />
          <Rangee id="fav" titre="Coups de cœur" kj="愛" list={shelf.fav.map((id) => all.find((b) => b.id === id)).filter(Boolean)} renderCover={cov} onOpen={openBook} menu={menuLivre} />
          <Rangee id="hasard" titre="Au hasard des rayons" kj="迷" list={hasard} renderCover={cov} onOpen={openBook} menu={menuLivre} lien={<button className="ax-lk" onClick={() => setTirage((t) => t + 1)} data-testid="alex-tirer">D'autres ↻</button>} />
          <section className="ax-s ax-rg" data-testid="alex-rg-salles"><div className="ax-sh"><h3><i aria-hidden="true">館</i>Les salles</h3><span className="ax-rgn"><button className="ax-lk" onClick={() => pickSec("salles")}>Voir toutes les salles</button></span></div>
            <div className="ax-rgl sp">{ROOMS.filter((r) => inRoom(r.key).here.length).map((r) => <SallePanneau key={r.key} r={r} n={ROOMS.indexOf(r) + 1} court books={avecCouv(inRoom(r.key).here)} renderCover={cov} onEnter={enter} menu={menuSalle} />)}</div></section>
          </>}
          {sec === "mes" && <div className="axk axk-seul axk-mes"><CarteLecteur nom={at.config?.pseudo || at.config?.lecteur || ""} depuis={at.config?.alex_depuis || Date.now()}
              compte={[["EN COURS", current.length], ["LUS", shelf.read.length], ["CŒURS", shelf.fav.length], ["À LIRE", shelf.want.length], ["COMMANDES", (at.config?.alex_commandes || []).length]]} /></div>}
          {sec === "mes" && (() => {
            // mes idées et mes pensées : toutes les notes prises dans les livres, comme « Mes notes » du Cinéma
            const L = (at.items || []).filter((i) => i.fields?.alexNotes).map((i) => ({ b: all.find((x) => x.id === i.fields.alexNotes), n: notesOf(i) })).filter((x) => x.b && x.n.length)
              .sort((a, b) => Math.max(0, ...b.n.map((z) => z.at || 0)) - Math.max(0, ...a.n.map((z) => z.at || 0)));
            return (
              <div className="ax-mnotes" data-testid="alex-mes-notes">
                <p className="mono ax-plan-t"><span>MES IDÉES ET MES PENSÉES</span><i /></p>
                {!L.length ? <p className="ax-vide">Dans un livre, touche la plume pour garder une idée (ce qui te donne envie de créer) ou une pensée (ce que le livre te fait réfléchir). Elles se retrouvent ici, et dans le Nexus Drive.</p>
                  : <div className="ax-mnotes-l">{L.map(({ b, n }) => { const last = [...n].sort((x, y) => (y.at || 0) - (x.at || 0))[0]; const ni = n.filter((z) => z.k === "idee").length, np = n.filter((z) => z.k === "pensee").length;
                    return (
                      <button key={b.id} className="ax-mnote" onClick={() => { setReadNotes(true); openBook(b); }} style={{ "--h": b.color ?? hue(b.title) }} data-testid={`alex-mnote-${b.id}`}>
                        <span className="cv" style={covers[b.id] ? { backgroundImage: `url(${covers[b.id]})` } : undefined}>{!covers[b.id] && <i>{b.emblem || "書"}</i>}</span>
                        <span className="tx"><small className="mono">{[ni && `${ni} IDÉE${ni > 1 ? "S" : ""}`, np && `${np} PENSÉE${np > 1 ? "S" : ""}`, n.length - ni - np && `${n.length - ni - np} NOTE${n.length - ni - np > 1 ? "S" : ""}`].filter(Boolean).join(" · ")}</small>
                          <b>{b.title}</b><em>{NOTEK[last.k] ? `${NOTEK[last.k]} · ` : ""}{String(last.t).slice(0, 140)}{String(last.t).length > 140 ? "…" : ""}</em></span>
                      </button>); })}</div>}
              </div>); })()}
          {sec === "mes" && (shelf.read.length + shelf.want.length + shelf.fav.length === 0) && <p className="ax-vide">Rien encore. Dans une notice, marque un livre « À lire », « Lu » ou « Coup de cœur » : il viendra ici.</p>}
          {sec === "mes" && (shelf.read.length + shelf.want.length + shelf.fav.length > 0) && (() => {
            const k = mineTab || (shelf.want.length ? "want" : shelf.read.length ? "read" : "fav"); const list = shelf[k].map((id) => all.find((b) => b.id === id)).filter(Boolean);
            return (
              <div className="ax-mine" data-testid="alex-mine">
                <p className="mono ax-plan-t"><span>MES LECTURES</span><i /></p>
                <div className="ax-types" role="tablist" aria-label="Mes lectures">{[["want", "À lire"], ["read", "Lus"], ["fav", "Coups de cœur"]].map(([v, l]) => <button key={v} role="tab" aria-selected={k === v} className={k === v ? "on" : ""} onClick={() => setMineTab(v)} data-testid={`alex-mine-${v}`}>{l} · {shelf[v].filter((id) => all.some((b) => b.id === id)).length}</button>)}</div>
                {list.length ? <Grid list={list} upFrom={list.length} selId={null} onSel={(id) => { const b = all.find((x) => x.id === id); if (b) { setSel((x) => ({ ...x, [b.room]: b.id })); enter(b.room); } }} covers={covers} onOpen={(b) => openBook(b)} menuFor={menuFor} stOf={stOf} /> : <p className="ax-empty">Rien ici pour l'instant.</p>}
              </div>
            ); })()}
          {sec === "commandes" && <div className="axk axk-seul">
            <Commandes liste={at.config?.alex_commandes || []} salles={ROOMS.filter((r) => r.key !== "atelier" && !r.virtual)} onSave={(l) => at.saveConfig({ alex_commandes: l, ...(at.config?.alex_depuis ? {} : { alex_depuis: Date.now() }) })} />
          </div>}
          {sec === "salles" && <SallesListe rooms={ROOMS.filter((r) => inRoom(r.key).here.length)} booksOf={(k) => inRoom(k).here} covers={covers} renderCover={cov} onEnter={enter} menu={menuSalle} />}
        </>
      ) : (
        <>
          {axHead}
          <Entree room={R} books={[...inRoom(R.key).here]} covers={covers} ri={ri} total={ROOMS.length} onBack={() => { sfx?.("close"); setRoom(null); }}
            prev={ROOMS[(ri + ROOMS.length - 1) % ROOMS.length].label} next={ROOMS[(ri + 1) % ROOMS.length].label}
            onPrev={() => enter(ROOMS[(ri + ROOMS.length - 1) % ROOMS.length].key)} onNext={() => enter(ROOMS[(ri + 1) % ROOMS.length].key)} onOpen={openBook} />
          <header className="ax-top ax-roomhead avec-entree" key={R.key}>
            <span className="ax-plaque-k" aria-hidden="true">{R.kanji}</span>
            <div className="ax-top-t"><h1>{R.label}</h1><p className="ax-top-ab">{R.about}</p></div>
            <div className="ax-tools">
              {(() => { const H = inRoom(R.key).here; const st = [["all", "Tous les volumes", H.length], ["fav", "Mes coups de cœur", H.filter((b) => shelf.fav.includes(b.id)).length], ["want", "À lire", H.filter((b) => shelf.want.includes(b.id)).length], ["read", "Déjà lus", H.filter((b) => shelf.read.includes(b.id)).length]];
                const ty = Object.entries(TYPES).map(([k, v]) => [k, v.label, H.filter((b) => b.type === k).length]).filter((x) => x[2] > 0);
                const lab = [stf !== "all" ? st.find((x) => x[0] === stf)?.[1] : "", type !== "all" ? TYPES[type]?.label : ""].filter(Boolean).join(" · ") || "Tous les volumes";
                return (
                <div className="ax-filtre">
                  <button className={"ax-filtre-b" + (stf !== "all" || type !== "all" ? " actif" : "")} aria-expanded={filOpen} onClick={() => setFilOpen(!filOpen)} data-testid="alex-filtre"><span>Afficher</span><b>{lab}</b><IoChevronDown size={14} /></button>
                  {filOpen && <><i className="ax-filtre-voile" onClick={() => setFilOpen(false)} aria-hidden="true" />
                  <div className="ax-filtre-p" role="menu">
                    <p className="mono">MES LECTURES</p>
                    {st.map(([k, l, n]) => <button key={k} role="menuitemradio" aria-checked={stf === k} className={stf === k ? "on" : ""} onClick={() => { setStf(k); setFilOpen(false); }} data-testid={`alex-stf-${k}`}><span>{l}</span><small>{n}</small></button>)}
                    {ty.length > 1 && <><p className="mono">GENRE</p>
                    {[["all", "Tous les genres", H.length], ...ty].map(([k, l, n]) => <button key={k} role="menuitemradio" aria-checked={type === k} className={type === k ? "on" : ""} onClick={() => { setType(k); setFilOpen(false); }}><span>{l}</span><small>{n}</small></button>)}</>}
                  </div></>}
                </div>); })()}
              <div className="ax-vues" role="group" aria-label="Affichage">
                <button className={view === "rayon" ? "on" : ""} aria-pressed={view === "rayon"} onClick={() => pickView("rayon")} data-testid="alex-view-rayon">Le rayon</button>
                <button className={view === "grille" ? "on" : ""} aria-pressed={view === "grille"} onClick={() => pickView("grille")} data-testid="alex-view-grille">Grille</button>
              </div>
              <div className="ax-act">
              {["vhs", "codex"].includes(R.format) && <button className="ax-ghost" onClick={() => dressRoom([...inRoom(R.key).here, ...inRoom(R.key).up])} disabled={dressing} data-testid="alex-dress"><IoImageOutline size={15} /> {dressing ? "Recherche…" : "Habiller la salle"}</button>}
              <button className="ax-ghost" onClick={() => addUp(R.key)} data-testid="alex-up-add"><IoTimeOutline size={15} /> À paraître</button>
              <button className="ax-ghost" onClick={() => setPaste({ text: "" })} data-testid="alex-paste-open"><IoClipboardOutline size={15} /> Coller</button>
              <button className="at-btn" onClick={() => addBook(R.key)} data-testid="alex-add"><IoAdd size={16} /> Écrire</button>
              </div>
            </div>
          </header>
          <Room r={R} n={ri + 1} here={inRoom(R.key).here.filter(match)} up={inRoom(R.key).up.filter(matchUp)} selId={sel[R.key]} onSel={(id) => { sfx?.("nav"); setSel((s) => ({ ...s, [R.key]: id })); }} covers={covers} wish={wish} prog={prog} onRead={openBook} onWish={toggleWish} onWriteUp={writeUp} onHideUp={hideUp} onCover={setCoverFor} onSpine={setSpineFor} onModify={modifyBook} onTakeNew={takeNew} onKeepMine={keepMine} menuFor={menuFor} noteCount={(id) => notesOf(notesItemOf(at, id)).length} onNotes={(b) => { setReadNotes(true); openBook(b); }} favs={favs} onFav={toggleFav} view={view} stOf={stOf} onStatus={setStatus} />
        </>
      )}
      {wish.length > 0 && <p className="ax-wishes mono">★ {wish.length} TITRE{wish.length > 1 ? "S" : ""} DEMANDÉ{wish.length > 1 ? "S" : ""} : {wish.map((id) => upcoming.find((u) => u.id === id)?.title).filter(Boolean).join(" · ")}</p>}
      {hidUp.length > 0 && <p className="ax-wishes mono">{hidUp.length} TITRE{hidUp.length > 1 ? "S" : ""} À PARAÎTRE RETIRÉ{hidUp.length > 1 ? "S" : ""} · <button className="ax-linkbtn" onClick={restoreUp} data-testid="alex-up-restore">LES REMETTRE</button></p>}
      {spineFor && <SpineDialog b={{ ...spineFor, format: fmtOf(books.find((x) => x.id === spineFor.id) || spineFor) }} current={spineOf(spineFor.id)} onSave={(v) => saveSpine(spineFor.id, v)} onClose={() => setSpineFor(null)} />}
      {imgFor && <CoverDialog b={{ ...imgFor.book, title: imgFor.book.title }} current={imgFor.url} onClose={() => setImgFor(null)} onSave={(u) => { const f = imgFor; setImgFor(null); if (u === "") editSrc(f.book, (src) => bodyEdit(src, imgDel(f.si, f.url)), "Image retirée"); else if (u && u !== f.url) editSrc(f.book, (src) => bodyEdit(src, imgSet(f.si, u, "", f.url)), "Image remplacée"); }} />}
      {coverFor && <CoverDialog b={coverFor} current={covers[coverFor.id]} def={DEFAULT_COVERS[coverFor.id]} onSave={(u) => saveCover(coverFor.id, u)} onClose={() => setCoverFor(null)} />}
      {search && <AlexSearch books={all} upcoming={upcoming} onClose={() => setSearch(false)} onOpen={openBook} onGoto={(b) => { setSearch(false); setRoom(b.room); setSel((s) => ({ ...s, [b.room]: b.id })); }} />}
      {paste && <AlexPaste initial={paste.text} editing={paste.title} onSave={savePaste} planLots={paste.title ? null : planLots} onSaveLots={saveLots} onClose={() => setPaste(null)} onPreview={(b) => setReading(b)} renderCover={(b) => <Face b={b} cover={b.coverUrl || covers[b.id]} />} />}
      {launching && createPortal(
        <div className={"nx-launchfx f-" + volLook(launching).fmt} onClick={() => { setReading(launching); setLaunching(null); }} role="status" aria-label={`Ouverture de ${launching.title}`} data-testid="alex-launch" style={{ zIndex: 3000 }}>
          <i className="nx-lf-glow" aria-hidden="true" />
          <div className="nx-lf-obj">
            {edOf(launching)?.etui
              ? <EtuiLaunch b={launching} em={launching.emblem || "書"} cover={covers[launching.id]}><Face b={launching} cover={covers[launching.id]} /></EtuiLaunch>
              : <Box3D b={{ ...launching, format: volLook(launching).fmt, house: "ALEXANDRIE" }} cover={covers[launching.id]} open />}
          </div>
          <p className="nx-lf-t"><span className="mono">{volLook(launching).fmt === "vhs" ? "▶ PLAY" : volLook(launching).fmt === "vinyle" ? "◉ FACE A" : volLook(launching).fmt === "codex" ? "◈ CODEX" : "OUVERTURE"}</span>{launching.title}</p>
          <small className="mono nx-lf-skip">TOUCHE OU CLIC POUR PASSER</small>
        </div>, document.body)}
      {readingBook && (readingBook.preview
        ? <Reader key={readingBook.id + readingBook.words} book={readingBook} at={null} radio={radio} cover={readingBook.coverUrl} onClose={() => { sfx?.("close"); setReading(null); }} />
        : <Reader key={readingBook.id} book={readingBook} edition={edOf(readingBook)} at={at} startNotes={readNotes} radio={radio} cover={covers[readingBook.id]} onClose={() => { sfx?.("close"); setReading(null); setEssai(null); setReadNotes(false); }}
          onCover={() => setCoverFor(readingBook)} onModify={() => modifyBook(readingBook)} onImage={(a, si, u) => onImage(readingBook, a, si, u)} onIllustrate={() => illustrate(readingBook)} onSwap={(oldId, newId) => swapVideo(readingBook, oldId, newId)} onRemoveVideo={(id) => removeVideo(readingBook, id)} onAddVideo={(si, id, cap) => addVideo(readingBook, si, id, cap)} onFix={(edits) => fixText(readingBook, edits)}
          onPages={luBase ? () => setEssai(interieurs[readingBook.id] || pagesDeLivre(luBase)) : undefined}
          onDone={() => setStatus("read", readingBook.id, true)} />)}
      {readingBook && essai && <LesPages v={essai} set={setEssai} codex={readFmtOf(fmtOf(readingBook)) === "codex"} fermer={() => setEssai(null)} mot="Garder ces pages" garder={() => garderPages(readingBook.id, essai)} origine={interieurs[readingBook.id] ? () => garderPages(readingBook.id, null) : undefined} />}
    </section>
  );
}
