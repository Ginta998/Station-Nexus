import { Attente } from "@/components/Reponse";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { unzipSync } from "fflate";
import { IoAdd, IoClose, IoCheckmark, IoSearch, IoCloudUploadOutline, IoArchiveOutline, IoGameControllerOutline, IoTrashOutline, IoImagesOutline, IoChevronBack, IoGridOutline, IoPlay, IoPause, IoSwapHorizontal, IoReorderTwo, IoColorWandOutline } from "react-icons/io5";
import { atelierApi } from "@/lib/atelier";
import { useQueryClient } from "@tanstack/react-query";
import { GalerieBoucles, useBoucles } from "@/components/atelier/nexusos/boucles";
import { parsePaste } from "@/data/alexandrie/paste";

// 18 déc. (Brichel) : « Ma galerie ». Toutes tes images au même endroit : on les ajoute par lot (fichiers, archive .zip,
// SteamGridDB), on les range par collection, et on s'en sert partout : fond de l'ordinateur ou du téléphone, widgets Photo,
// hologramme, profils tout faits. Les images vont sur ton stockage (serveur ou R2) ; seules leurs adresses sont gardées.

// ---------- le stockage : S.galerie (dans l'état de Nexus OS, synchronisé avec le serveur) ----------
const lireS = () => { try { return JSON.parse(localStorage.getItem("nx-os-1") || "{}"); } catch (_) { return {}; } };
export const lireGalerie = () => (Array.isArray(lireS().galerie) ? lireS().galerie : []);
export const lireProfilsPerso = () => (Array.isArray(lireS().profils) ? lireS().profils : []);
const poser = (d) => { window.dispatchEvent(new CustomEvent("nx-os-set", { detail: d })); setTimeout(() => window.dispatchEvent(new Event("nx-galerie-maj")), 30); };
export const poserGalerie = (L) => poser({ galerie: L });
const uid = () => "i" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// ---------- 19 déc. (Brichel) : les murs d'inspiration. Un mur = un nom et des images de ta galerie (60 au plus).
// Un widget « Mur d'inspiration » peut suivre un mur : il montre ses six premières images, et toutes en grand.
export const MUR_MAX = 60;
export const lireMurs = () => (Array.isArray(lireS().murs) ? lireS().murs : []);
export const poserMurs = (M) => poser({ murs: M });
export function useMurs() {
  const [M, setM] = useState(lireMurs);
  useEffect(() => { const f = () => setM(lireMurs()); window.addEventListener("nx-galerie-maj", f); window.addEventListener("storage", f); return () => { window.removeEventListener("nx-galerie-maj", f); window.removeEventListener("storage", f); }; }, []);
  return M;
}
export const nouveauMur = (nom, imgs = []) => { const m = { id: "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), nom: nom || "Mon mur", imgs: [...new Set(imgs)].slice(0, MUR_MAX) }; poserMurs([m, ...lireMurs()]); return m; };
export const ajouterAuMur = (id, imgs) => { let n = 0; poserMurs(lireMurs().map((m) => { if (m.id !== id) return m; const L = [...m.imgs]; imgs.forEach((x) => { if (!L.includes(x) && L.length < MUR_MAX) { L.push(x); n++; } }); return { ...m, imgs: L }; })); return n; };
const majMur = (id, o) => poserMurs(lireMurs().map((m) => (m.id === id ? { ...m, ...o } : m)));
// ouvrir un mur depuis ailleurs (le widget) : Ma galerie s'ouvre sur lui
export const ouvrirMur = (id) => { window.__nxMurAOuvrir = id; window.__nxos?.ouvrirApp?.("@galerie"); setTimeout(() => window.dispatchEvent(new CustomEvent("nx-galerie-mur", { detail: id })), 60); };

// la galerie de l'aperçu (fournie avec la vitrine) : en lecture seule, à côté de la tienne
let PREV = null;
const chargerPrev = () => { if (PREV) return PREV; PREV = fetch("vitrine/galerie.json").then((r) => (r.ok ? r.json() : null)).then((x) => (x?.images || []).map((i) => ({ ...i, prev: true }))).catch(() => []); return PREV; };

export function useGalerie() {
  const [mine, setMine] = useState(lireGalerie); const [prev, setPrev] = useState([]);
  useEffect(() => { const f = () => setMine(lireGalerie()); window.addEventListener("nx-galerie-maj", f); window.addEventListener("storage", f); chargerPrev().then((x) => setPrev(x || [])); return () => { window.removeEventListener("nx-galerie-maj", f); window.removeEventListener("storage", f); }; }, []);
  return useMemo(() => [...mine, ...prev.filter((p) => !mine.some((m) => m.src === p.src))], [mine, prev]);
}

// ---------- envoyer une image : réduite à 2000 px, envoyée sur ton stockage ----------
const reduire = (blob, max = 2000, q = 0.86) => new Promise((ok) => {
  const url = URL.createObjectURL(blob); const im = new Image();
  im.onerror = () => { URL.revokeObjectURL(url); ok(null); };
  im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    if (blob.type === "image/gif") return ok({ blob, w: im.width, h: im.height });
    c.toBlob((b) => ok(b ? { blob: b, w: c.width, h: c.height } : null), "image/jpeg", q); };
  im.src = url;
});
export async function envoyer(blob, nom = "image.jpg") {
  const f = new File([blob], nom.replace(/\.[^.]+$/, "") + ".jpg", { type: blob.type || "image/jpeg" });
  const up = await atelierApi.upload(f).catch(() => null);
  if (up?.url && !String(up.url).startsWith("blob:")) return up.url;
  // l'aperçu : les images vont dans les fichiers de l'artefact (une adresse « blob: » disparaîtrait au rechargement)
  try { const as = window.claude?.use ? await window.claude.use("assets") : null; if (as) { const r = await as.upload(f); if (r?.url) return r.url; } } catch (_) { /* rien */ }
  if (up?.url) return up.url;
  // dernier recours (hors ligne, aperçu) : l'image reste sur cet appareil, assez petite pour y tenir
  if (blob.size < 450000) return await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ok(null); r.readAsDataURL(blob); });
  return null;
}
// 23 déc. (Brichel : « mettre les affiches animées en image de profil ») : une vidéo courte entre dans la galerie comme une image.
// Son image fixe sert partout (vignettes, profils) ; en fond, c'est la vidéo qui tourne, sans son.
export const VIDEO_MAX = 20 * 1024 * 1024;
const arretImage = (f) => new Promise((ok) => { const url = URL.createObjectURL(f); const v = document.createElement("video"); let fait = false; const fin = (x) => { if (fait) return; fait = true; clearTimeout(garde); v.removeAttribute("src"); v.load(); URL.revokeObjectURL(url); ok(x); }; const garde = setTimeout(() => fin(null), 15000);
  v.muted = v.playsInline = true; v.preload = "auto"; v.onerror = () => fin(null); v.onloadeddata = () => { v.currentTime = Math.min(1, (v.duration || 1) / 3); };
  v.onseeked = () => { try { const k = Math.min(1, 2000 / Math.max(v.videoWidth, v.videoHeight)); const c = document.createElement("canvas"); c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k); c.getContext("2d").drawImage(v, 0, 0, c.width, c.height); c.toBlob((b) => fin(b ? { blob: b, w: c.width, h: c.height } : null), "image/jpeg", 0.86); } catch (_) { fin(null); } }; v.src = url; });
const envoyerVideo = async (f) => { const up = await atelierApi.upload(f).catch(() => null); if (up?.url && !String(up.url).startsWith("blob:")) return up.url;
  try { const as = window.claude?.use ? await window.claude.use("assets") : null; if (as) { const r = await as.upload(f); if (r?.url) return r.url; } } catch (_) { /* rien */ } return up?.url || null; };
export const videoDe = (src, L = lireGalerie()) => (src && L.find((x) => x.src === src)?.vid) || "";
// des fichiers d'image → la galerie (avec une collection, si on en donne une)
export async function ajouterFichiers(files, { tag = "", onProg } = {}) {
  const L = [...files].filter((f) => /^image\/|^video\/(mp4|webm|quicktime)$/.test(f.type || "")); const res = []; let n = 0, rate = 0;
  for (const f of L) {
    if (f.type.startsWith("video/")) { const r = f.size <= VIDEO_MAX ? await arretImage(f) : null; const src = r && await envoyer(r.blob, f.name); const vid = src && await envoyerVideo(f);
      if (vid) res.push({ id: uid(), src, vid, w: r.w, h: r.h, t: tag ? [tag] : [] }); else rate++; onProg?.(++n, L.length); continue; }
    const r = await reduire(f); const url = r && await envoyer(r.blob, f.name);
    if (url) res.push({ id: uid(), src: url, w: r.w, h: r.h, t: tag ? [tag] : [] }); else rate++;
    onProg?.(++n, L.length);
  }
  if (res.length) poserGalerie([...res, ...lireGalerie()]);
  return { ajoutees: res.length, ratees: rate };
}
// des adresses (SteamGridDB, ou une image du navigateur) : gardées telles quelles
export function ajouterAdresses(items, tag = "") {
  const deja = new Set(lireGalerie().map((x) => x.src));
  const res = items.filter((x) => x?.src && !deja.has(x.src)).map((x) => ({ id: uid(), src: x.src, w: x.w || 0, h: x.h || 0, t: tag ? [tag] : (x.t || []) }));
  if (res.length) poserGalerie([...res, ...lireGalerie()]);
  return res.length;
}
// 20 déc. (Brichel : « que ça détecte la V3 directement ») : on regarde ce que contient une archive sans la décompresser.
// « sons » : les sons privés (dossiers sfx-…, clavier-…, menu-…) ; « galerie » : des images ou un galerie.json ; « musique » : des MP3.
export function genreArchive(u8) {
  const noms = []; try { unzipSync(u8, { filter: (f) => { noms.push(f.name); return false; } }); } catch (_) { return null; }
  const n = noms.filter((x) => !/__MACOSX|(^|\/)\._/.test(x));
  if (n.some((x) => /(^|\/)(sfx|clavier|menu)-[^/]+\/[^/]+\.mp3$/i.test(x))) return "sons";
  if (n.some((x) => /(^|\/)galerie\.json$/i.test(x)) || n.some((x) => /\.(jpe?g|png|webp|gif)$/i.test(x))) return "galerie";
  if (n.some((x) => /\.mp3$/i.test(x))) return "musique";
  return null;
}
const empreinte = async (u8) => { try { const h = await crypto.subtle.digest("SHA-1", u8); return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join(""); } catch (_) { return ""; } };
// une archive .zip : ses images, et s'il y en a, galerie.json (collections) et profils.json (profils tout faits)
export async function importerArchive(file, onProg) {
  const zip = unzipSync(new Uint8Array(await file.arrayBuffer()));
  const lire = (k) => { const e = Object.keys(zip).find((x) => x.split("/").pop() === k); try { return e ? JSON.parse(new TextDecoder().decode(zip[e])) : null; } catch (_) { return null; } };
  const meta = lire("galerie.json"); const profils = lire("profils.json");
  const tags = {}; const horsG = new Set(); // hors (23 déc., Brichel) : une image qu'un profil réutilise ; elle sert au profil, sans revenir en double dans la galerie
  (meta?.images || []).forEach((i) => { const n = String(i.src).split("/").pop(); tags[n] = i.t || []; if (i.hors) horsG.add(n); });
  const imgs = Object.keys(zip).filter((k) => /\.(jpe?g|png|webp|gif)$/i.test(k) && !k.split("/").pop().startsWith("._"));
  // 20 déc. : une nouvelle version de la même galerie (la V3 après la V2) n'envoie que les images nouvelles.
  // Chaque image importée garde son empreinte (fp) ; celles d'avant, sans empreinte, sont reconnues à leur taille et à leurs collections.
  const G0 = lireGalerie(); const horsFp = { ...(lireS().horsFp || {}) }; const parFp = new Map([...Object.entries(horsFp).map(([k, src]) => [k, { src }]), ...G0.filter((x) => x.fp).map((x) => [x.fp, x])]);
  const anciennes = {}; G0.filter((x) => !x.fp).forEach((x) => { const c = x.w + "x" + x.h + "|" + (x.t || []).join(","); (anciennes[c] = anciennes[c] || []).push(x); });
  const adr = {}; const res = []; let n = 0, rate = 0, deja = 0; const maj = new Map();
  for (const k of imgs) {
    const nom = k.split("/").pop(); const type = /png$/i.test(nom) ? "image/png" : /webp$/i.test(nom) ? "image/webp" : /gif$/i.test(nom) ? "image/gif" : "image/jpeg";
    const fp = await empreinte(zip[k]); const t = tags[nom] || [];
    let vu = fp && parFp.get(fp);
    const r = vu ? null : await reduire(new Blob([zip[k]], { type }));
    if (!vu && r && !horsG.has(nom)) { const L = anciennes[r.w + "x" + r.h + "|" + t.join(",")]; if (L?.length) { vu = L.shift(); if (fp) maj.set(vu.src, fp); } }
    if (vu) { adr[k] = vu.src; adr["img/" + nom] = vu.src; deja++; onProg?.(++n, imgs.length); continue; }
    const url = r && await envoyer(r.blob, nom);
    if (url) { adr[k] = url; adr["img/" + nom] = url; const it = { id: uid(), src: url, w: r.w, h: r.h, t, fp }; if (!horsG.has(nom)) res.push(it); else if (fp) horsFp[fp] = url; if (fp) parFp.set(fp, it); } else rate++;
    onProg?.(++n, imgs.length);
  }
  const avant = lireGalerie().map((x) => (maj.has(x.src) ? { ...x, fp: maj.get(x.src) } : x)); const dejaSrc = new Set(avant.map((x) => x.src));
  poserGalerie([...res.filter((x) => !dejaSrc.has(x.src)), ...avant]);
  if (horsG.size) poser({ horsFp });
  let nP = 0;
  if (Array.isArray(profils) && profils.length) {
    const remplace = (o) => (typeof o === "string" ? (adr[o] || o) : Array.isArray(o) ? o.map(remplace) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([a, b]) => [a, remplace(b)])) : o);
    const P = profils.map((p) => ({ ...remplace(p), id: "p-" + (p.id || uid()) }));
    const ids = new Set(P.map((p) => p.id)); poser({ profils: [...P, ...lireProfilsPerso().filter((p) => !ids.has(p.id))] }); nP = P.length;
  }
  // 19 déc. (Brichel) : des livres d'Alexandrie dans l'archive (livres/*.txt, le format « Coller un livre »).
  // Leurs images (img/…) sont celles qu'on vient d'envoyer : les adresses sont remplacées, rien ne passe par le dépôt.
  let nL = 0; const docs = [];
  const livres = Object.keys(zip).filter((k) => /(^|\/)livres\/[^/]+\.txt$/i.test(k) && !k.split("/").pop().startsWith("._"));
  const faits = Array.isArray(lireS().livresImportes) ? lireS().livresImportes : [];
  for (const k of livres) {
    let t = new TextDecoder().decode(zip[k]);
    t = t.replace(/\bimg\/[\w.-]+\.(?:jpe?g|png|webp|gif)\b/gi, (m) => adr[m] || m);
    const { meta, body, errors } = parsePaste(t);
    if (errors.length || !meta.title || faits.includes(meta.title)) continue;
    const esc = (x) => String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const html = body.split(/\n\s*\n/).map((b) => b.trim()).filter((b) => b && !/^@|^!!/.test(b)).map((b) => (b.startsWith("# ") ? `<h2>${esc(b.slice(2))}</h2>` : `<p>${esc(b)}</p>`)).join("");
    try {
      const it = await atelierApi.createItem({ kind: "document", title: meta.title, content: html, universe_id: null, fields: { alexandrie: { room: meta.room, type: meta.type, sub: meta.sub, about: meta.about, src: t } }, tags: ["alexandrie"], links: [], image: "", date: "", pinned: false, media: [] });
      if (it?.id) { nL++; faits.push(meta.title); docs.push(it); }
    } catch (_) { /* le livre reste dans l'archive : on pourra le coller à la main */ }
  }
  if (nL) poser({ livresImportes: faits });
  return { ajoutees: res.length, deja, ratees: rate, profils: nP, livres: nL, docs };
}

// ---------- la grille, partagée par l'appli et le sélecteur ----------
function Grille({ L, sel, onTap, onLong }) {
  return (<div className="gl-g">{L.map((x) => <button key={x.id + x.src} className={"gl-t" + (sel?.has(x.src) ? " on" : "")} onClick={() => onTap(x)} onContextMenu={(e) => { if (onLong) { e.preventDefault(); onLong(x); } }} aria-label={x.t?.[0] || "Image"} data-testid="gl-tuile">
    <img src={x.src} alt="" loading="lazy" decoding="async" draggable="false" />{sel?.has(x.src) && <i className="gl-ok"><IoCheckmark size={16} /></i>}</button>)}</div>);
}
const collections = (L) => { const c = {}; L.forEach((x) => (x.t || []).forEach((t) => { c[t] = (c[t] || 0) + 1; })); return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([t]) => t); };
function Filtres({ L, col, setCol, q, setQ }) {
  const C = collections(L);
  return (<div className="gl-f">
    <div className="gl-cols">{[["", "Tout"], ["@mine", "Mes ajouts"], ...C.map((c) => [c, c])].map(([k, l]) => <button key={k || "tout"} className={col === k ? "on" : ""} onClick={() => setCol(k)}>{l}</button>)}</div>
    <label className="gl-q"><IoSearch size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Une collection…" /></label>
  </div>);
}
const filtrer = (L, col, q) => L.filter((x) => (!col || (col === "@mine" ? !x.prev : (x.t || []).includes(col))) && (!q || (x.t || []).some((t) => t.toLowerCase().includes(q.toLowerCase()))));

// ---------- le sélecteur : partout où l'on pose une image (fonds, widgets, hologramme, cartouches, murs).
// 19 déc. (Brichel) : c'est la même page « Artwork » que partout (Alexandrie, Créations…), avec « Ma galerie » en premier.
// Ce qu'on y prend ailleurs (SteamGridDB, affiches, fichiers…) entre aussi dans ta galerie : c'est le Pinterest de Nexus.
const ProfilFabrique = lazy(() => import("@/components/atelier/nexusos/profilFabrique"));
const CoverDialog = lazy(() => import("@/components/atelier/AlexCore").then((m) => ({ default: m.CoverDialog })));
export function ChoisirGalerie({ multi = false, max = 12, titre = "Ta galerie", onChoisir, onClose, wide = false }) {
  // un portail transmet quand même les clics à ses parents React (le panneau du widget se fermait) : on les arrête ici
  return (<div style={{ display: "contents" }} onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()} onContextMenu={(e) => e.stopPropagation()}>
    <Suspense fallback={<Attente />}><CoverDialog b={{ id: "nx-galerie", title: titre, room: "art", format: "livre" }} current="" src0="galerie" sq0="" garder multi={multi} wide={wide} onClose={onClose}
      onSave={(u) => { if (u) onChoisir([{ src: u }]); else onClose(); }} onSaveMany={(us) => onChoisir((us || []).slice(0, max).map((src) => ({ src })))} /></Suspense>
  </div>);
}

// ---------- l'appli « Ma galerie » ----------
export default function GalerieApp({ D }) {
  const qc = useQueryClient();
  const L = useGalerie(); const [col, setCol] = useState(""); const [q, setQ] = useState("");
  const [choix, setChoix] = useState(false); const [sel, setSel] = useState(() => new Set());
  const [vu, setVu] = useState(null); const [prog, setProg] = useState(null); const [msg, setMsg] = useState("");
  const [sgdb, setSgdb] = useState(false); const fic = useRef(null); const arc = useRef(null);
  const V = filtrer(L, col, q);
  const B = useBoucles(); const M = useMurs(); const [ong, setOng] = useState(() => (window.__nxMurAOuvrir ? "murs" : "images")); const [mur, setMur] = useState(() => window.__nxMurAOuvrir || null); const [versMur, setVersMur] = useState(false);
  useEffect(() => { window.__nxMurAOuvrir = null; const f = (e) => { setOng("murs"); setMur(e.detail); window.__nxMurAOuvrir = null; }; window.addEventListener("nx-galerie-mur", f); return () => window.removeEventListener("nx-galerie-mur", f); }, []);
  const dire = (t) => { setMsg(t); setTimeout(() => setMsg(""), 4200); };
  const tap = (x) => { if (choix) setSel((s) => { const n = new Set(s); if (n.has(x.src)) n.delete(x.src); else n.add(x.src); return n; }); else setVu(V.indexOf(x)); };
  const choisis = () => L.filter((x) => sel.has(x.src));
  const finir = () => { setChoix(false); setSel(new Set()); };
  const fond = (cible) => { const C = choisis(); if (!C.length) return;
    if (cible === "p") poser({ imgP: C[0].src, accP: "" });
    else if (C.length === 1) poser({ img: C[0].src, imgs: [], acc: "" });
    else poser({ img: "", imgs: C.slice(0, 8).map((x) => ({ src: x.src, acc: "" })), acc: "" });
    dire(cible === "p" ? "C'est le fond du téléphone." : C.length > 1 ? `Tes ${Math.min(8, C.length)} images tournent en fond d'ordinateur.` : "C'est le fond de l'ordinateur."); finir(); };
  const enWidget = () => { const C = choisis(); if (!C.length) return; window.__nxos?.bureauAjout?.({ t: "photo", s: C.length > 1 ? "l" : "m", tour: C.length > 1 ? "diapo" : "fixe", imgs: C.slice(0, 12).map((x) => x.src) }); dire("Un widget Photo est posé sur ton bureau."); finir(); };
  const enMur = () => { if (choisis().length) setVersMur(true); };
  const verserMur = (id, nom) => { const C = choisis().map((x) => x.src); let m, n;
    if (id) { n = ajouterAuMur(id, C); m = lireMurs().find((x) => x.id === id); } else { m = nouveauMur(nom, C); n = m.imgs.length; }
    setVersMur(false); finir(); dire(n ? `${n} image${n > 1 ? "s" : ""} sur le mur « ${m?.nom} ».` : `Elles étaient déjà sur « ${m?.nom} ».`); };
  const retirer = () => { const C = new Set(choisis().filter((x) => !x.prev).map((x) => x.src)); if (!C.size) return dire("Les images de la galerie Nexus ne se retirent pas d'ici."); poserGalerie(lireGalerie().filter((x) => !C.has(x.src))); dire(`${C.size} image${C.size > 1 ? "s" : ""} retirée${C.size > 1 ? "s" : ""}.`); finir(); };
  const [nomCol, setNomCol] = useState(null); const [fab, setFab] = useState(null); // « En faire un profil » : les images et le nom de départ
  const ajout = async (files) => { if (!files?.length) return; setProg([0, files.length]); const r = await ajouterFichiers(files, { tag: col && col !== "@mine" ? col : "", onProg: (a, b) => setProg([a, b]) }); setProg(null); dire(r.ratees ? `${r.ajoutees} ajoutée${r.ajoutees > 1 ? "s" : ""}, ${r.ratees} n'ont pas pu être envoyées.` : `${r.ajoutees} image${r.ajoutees > 1 ? "s" : ""} ajoutée${r.ajoutees > 1 ? "s" : ""}.`); };
  const archive = async (f) => { if (!f) return; setProg([0, 1]);
    try { const g = genreArchive(new Uint8Array(await f.arrayBuffer()));
      if (g === "sons" || g === "musique") { const { importerSonsArchive } = await import("@/components/AlbumImport"); const r = await importerSonsArchive(f, (a, b) => setProg([a, b])); setProg(null);
        dire(r.reconnus ? `${g === "sons" ? "Sons privés" : "Musique"} : ${r.envoyes} fichier${r.envoyes > 1 ? "s" : ""} envoyé${r.envoyes > 1 ? "s" : ""}${r.deja ? `, ${r.deja} déjà là` : ""}${r.echecs ? `, ${r.echecs} en échec (relance : seuls les manquants repartiront)` : ""}. Ils jouent déjà sur la Station.` : "Cette archive ne contient pas de sons que la Station reconnaît."); return; }
    } catch (_) { /* on tente l'import d'images */ }
    try { const r = await importerArchive(f, (a, b) => setProg([a, b])); if (r.docs?.length) qc.setQueryData(["atelier"], (d) => (d ? { ...d, items: [...r.docs, ...(d.items || [])] } : d)); dire(`${r.ajoutees} image${r.ajoutees > 1 ? "s" : ""} ajoutée${r.ajoutees > 1 ? "s" : ""}${r.deja ? ` (${r.deja} déjà dans ta galerie)` : ""}${r.profils ? `, ${r.profils} profil${r.profils > 1 ? "s" : ""} dans Habiller › Profils` : ""}${r.livres ? `, ${r.livres} livre${r.livres > 1 ? "s" : ""} dans Alexandrie` : ""}${r.ratees ? ` (${r.ratees} ratée${r.ratees > 1 ? "s" : ""})` : ""}.`); } catch (_) { dire("Cette archive n'a pas pu être ouverte."); } setProg(null); };
  const onglets = (<div className="gl-ong" role="tablist">{[["images", "Images", L.length], ["murs", "Murs d'inspiration", M.length], ["boucles", "Boucles", B.length]].map(([k, l, n]) => <button key={k} role="tab" aria-selected={ong === k} className={ong === k ? "on" : ""} onClick={() => { setOng(k); setMur(null); finir(); }} data-testid={"gl-ong-" + k}>{l}<small>{n}</small></button>)}</div>);
  if (ong === "boucles") return (<div className="gl-app" data-testid="galerie-app">{onglets}<GalerieBoucles /></div>);
  if (ong === "murs") return (<div className="gl-app" data-testid="galerie-app">{!mur && onglets}<Murs M={M} L={L} mur={mur} setMur={setMur} dire={dire} />{msg && <p className="gl-msg" role="status">{msg}</p>}</div>);
  return (<div className="gl-app" data-testid="galerie-app" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const F = [...(e.dataTransfer?.files || [])]; const z = F.find((f) => /\.zip$/i.test(f.name)); if (z) archive(z); else ajout(F); }}>
    {onglets}
    <div className="gl-barre">
      <button className="gl-b fort" onClick={() => fic.current?.click()} data-testid="gl-ajouter"><IoCloudUploadOutline size={17} /> Ajouter des images</button>
      <button className="gl-b" onClick={() => arc.current?.click()} data-testid="gl-archive"><IoArchiveOutline size={17} /> Une archive .zip</button>
      <button className="gl-b" onClick={() => setSgdb(true)} data-testid="gl-sgdb"><IoGameControllerOutline size={17} /> SteamGridDB</button>
      <span className="gl-sp" />
      {!choix && col && col !== "@mine" && V.length > 0 && <button className="gl-b" onClick={() => setFab({ L: V, nom: col })} data-testid="gl-profil"><IoColorWandOutline size={17} /> En faire un profil</button>}
      <button className={"gl-b" + (choix ? " on" : "")} onClick={() => (choix ? finir() : setChoix(true))} data-testid="gl-choisir">{choix ? "Annuler" : "Choisir"}</button>
      <input ref={fic} type="file" accept="image/*,video/mp4,video/webm" multiple hidden onChange={(e) => { ajout([...e.target.files]); e.target.value = ""; }} />
      <input ref={arc} type="file" accept=".zip,application/zip" hidden onChange={(e) => { archive(e.target.files[0]); e.target.value = ""; }} />
    </div>
    <Filtres L={L} col={col} setCol={setCol} q={q} setQ={setQ} />
    {prog && <div className="gl-prog"><i style={{ width: Math.round((prog[0] / Math.max(1, prog[1])) * 100) + "%" }} /><span>{prog[0]} / {prog[1]}</span></div>}
    {V.length ? <Grille L={V} sel={choix ? sel : null} onTap={tap} onLong={(x) => { setChoix(true); setSel(new Set([x.src])); }} />
      : <div className="gl-vide"><IoImagesOutline size={30} /><p>{L.length ? "Rien dans cette collection." : "Glisse tes images ici, ou une archive .zip."}</p></div>}
    {choix && sel.size > 0 && <div className="gl-act" data-testid="gl-actions">
      <b>{sel.size} choisie{sel.size > 1 ? "s" : ""}</b>
      <button onClick={() => fond("d")}>Fond de l'ordinateur</button>
      <button onClick={() => fond("p")}>Fond du téléphone</button>
      <button onClick={enWidget}>{sel.size > 1 ? "Un diaporama" : "Un widget Photo"}</button>
      <button onClick={enMur} data-testid="gl-vers-mur">Sur un mur</button>
      <button onClick={() => setNomCol("")}>Une collection</button>
      <button onClick={() => { setFab({ L: choisis(), nom: col && col !== "@mine" ? col : "" }); finir(); }} data-testid="gl-profil-choix">Un profil</button>
      <button className="dang" onClick={retirer} aria-label="Retirer"><IoTrashOutline size={16} /></button>
    </div>}
    {nomCol != null && <div className="gl-ov" onClick={(e) => { if (e.target === e.currentTarget) setNomCol(null); }}><form className="gl-nom" onSubmit={(e) => { e.preventDefault(); const t = nomCol.trim(); if (!t) return; const C = new Set(choisis().filter((x) => !x.prev).map((x) => x.src)); poserGalerie(lireGalerie().map((x) => (C.has(x.src) ? { ...x, t: [...new Set([...(x.t || []), t])] } : x))); setNomCol(null); finir(); dire(`Rangées dans « ${t} ».`); }}>
      <b>Ranger dans une collection</b><input autoFocus value={nomCol} onChange={(e) => setNomCol(e.target.value)} placeholder="Ghibli, références, couleurs…" /><div><button type="button" onClick={() => setNomCol(null)}>Annuler</button><button type="submit" className="gl-go">Ranger</button></div></form></div>}
    {fab && <Suspense fallback={<Attente />}><ProfilFabrique L={fab.L} nom0={fab.nom} dire={dire} onClose={() => setFab(null)} /></Suspense>}
    {versMur && <VersMur M={M} n={sel.size} onClose={() => setVersMur(false)} onChoisir={verserMur} />}
    {msg && <p className="gl-msg" role="status">{msg}</p>}
    {vu != null && V[vu] && <Visionneuse L={V} i0={vu} onClose={() => setVu(null)} onFond={(x, c) => { poser(c === "p" ? { imgP: x.src } : { img: x.src, imgs: [] }); dire(c === "p" ? "C'est le fond du téléphone." : "C'est le fond de l'ordinateur."); }} />}
    {sgdb && <SgdbPanneau onClose={() => setSgdb(false)} onAjout={(n) => dire(`${n} image${n > 1 ? "s" : ""} de SteamGridDB ajoutée${n > 1 ? "s" : ""}.`)} />}
  </div>);
}

// choisir le mur où poser les images choisies (ou en créer un)
function VersMur({ M, n, onClose, onChoisir }) {
  const [nom, setNom] = useState("");
  useEffect(() => { const k = (e) => { if (e.key === "Escape") { e.stopImmediatePropagation(); onClose(); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, [onClose]);
  return (<div className="gl-ov" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="gl-nom gl-vm" role="dialog" aria-label="Sur un mur" data-testid="gl-vers-mur-panneau">
      <b>{n} image{n > 1 ? "s" : ""} sur un mur</b>
      {M.length > 0 && <div className="gl-vml">{M.map((m) => <button key={m.id} onClick={() => onChoisir(m.id)}><Mosaique imgs={m.imgs} petit /><span><b>{m.nom}</b><small>{m.imgs.length} image{m.imgs.length > 1 ? "s" : ""}</small></span></button>)}</div>}
      <form onSubmit={(e) => { e.preventDefault(); onChoisir(null, nom.trim() || "Mon mur"); }}><input autoFocus={!M.length} value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Un nouveau mur : Cosmic Bunny, lumières…" data-testid="gl-mur-nom" /><button type="submit" className="gl-go" data-testid="gl-mur-creer">Créer</button></form>
    </div>
  </div>);
}

// la mosaïque d'un mur (les cartes de la liste, le panneau « Sur un mur »)
function Mosaique({ imgs, petit = false }) {
  const L = imgs.slice(0, petit ? 4 : 5);
  return <span className={"gl-mo n" + L.length + (petit ? " p" : "")} aria-hidden="true">{L.length ? L.map((x, j) => <i key={j} style={{ backgroundImage: `url(${JSON.stringify(x)})` }} />) : <i className="vide"><IoGridOutline size={petit ? 16 : 24} /></i>}</span>;
}

// les murs : la liste, puis un mur ouvert en grand
function Murs({ M, L, mur, setMur, dire }) {
  const [nom, setNom] = useState(null); const [col, setCol] = useState("");
  const C = collections(L);
  const m = mur && M.find((x) => x.id === mur);
  if (m) return <MurOuvert m={m} L={L} onBack={() => setMur(null)} dire={dire} />;
  return (<>
    <div className="gl-murs">
      <button className="gl-mc nouveau" onClick={() => setNom("")} data-testid="gl-mur-nouveau"><span className="gl-mo n0"><i className="vide"><IoAdd size={28} /></i></span><b>Un nouveau mur</b><small>Pour une œuvre, une ambiance, des couleurs</small></button>
      {M.map((x) => <button key={x.id} className="gl-mc" onClick={() => setMur(x.id)} data-testid="gl-mur-carte"><Mosaique imgs={x.imgs} /><b>{x.nom}</b><small>{x.imgs.length} image{x.imgs.length > 1 ? "s" : ""}</small></button>)}
    </div>
    {nom != null && <div className="gl-ov" onClick={(e) => { if (e.target === e.currentTarget) setNom(null); }}><form className="gl-nom" onSubmit={(e) => { e.preventDefault(); const imgs = col ? L.filter((x) => (x.t || []).includes(col)).map((x) => x.src) : []; const n = nouveauMur(nom.trim() || col || "Mon mur", imgs); setNom(null); setCol(""); setMur(n.id); }}>
      <b>Un nouveau mur</b><input autoFocus value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Cosmic Bunny, néons, la mer…" data-testid="gl-mur-nom" />
      {C.length > 0 && <><small className="gl-mh2">Partir d'une collection (facultatif)</small><div className="gl-cols">{[["", "Mur vide"], ...C.map((c) => [c, c])].map(([k, l]) => <button type="button" key={k || "vide"} className={col === k ? "on" : ""} onClick={() => setCol(k)}>{l}</button>)}</div></>}
      <div><button type="button" onClick={() => setNom(null)}>Annuler</button><button type="submit" className="gl-go" data-testid="gl-mur-creer">Créer le mur</button></div></form></div>}
  </>);
}

function MurOuvert({ m, L, onBack, dire }) {
  const [gal, setGal] = useState(false); const [edit, setEdit] = useState(false); const [vu, setVu] = useState(null); const [rempl, setRempl] = useState(null); const [diapo, setDiapo] = useState(null); const [nom, setNom] = useState(null); const [suppr, setSuppr] = useState(false);
  useEffect(() => { const k = (e) => { if (e.key === "Escape" && !gal && vu == null && nom == null && rempl == null && diapo == null) { e.stopImmediatePropagation(); if (suppr) setSuppr(false); else if (edit) setEdit(false); else onBack(); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); });
  const poserBureau = () => { window.__nxos?.bureauAjout?.({ t: "photo", v: "mur", s: "l", mur: m.id, imgs: m.imgs.slice(0, 6) }); dire(`Le mur « ${m.nom} » est sur ton bureau. Il suivra tes changements.`); };
  const V = m.imgs.map((src) => ({ id: src, src }));
  return (<div className="gl-mur" data-testid="gl-mur-ouvert">
    <header className="gl-mhd">
      <button className="gl-x" onClick={onBack} aria-label="Tous les murs"><IoChevronBack size={18} /></button>
      <div><small>MUR D'INSPIRATION</small><b>{m.nom}</b><span>{m.imgs.length} / {MUR_MAX} images</span></div>
    </header>
    <div className="gl-barre">
      <button className="gl-b fort" onClick={() => setGal(true)} disabled={m.imgs.length >= MUR_MAX} data-testid="gl-mur-ajout"><IoAdd size={17} /> Ajouter des images</button>
      <button className="gl-b" onClick={() => setDiapo(0)} disabled={!m.imgs.length} data-testid="gl-mur-diapo"><IoPlay size={15} /> Diaporama</button>
      <button className="gl-b" onClick={poserBureau} disabled={!m.imgs.length} data-testid="gl-mur-bureau">Poser sur le bureau</button>
      <span className="gl-sp" />
      <button className={"gl-b" + (edit ? " on" : "")} onClick={() => setEdit((x) => !x)} data-testid="gl-mur-edit">{edit ? "Terminé" : "Arranger"}</button>
    </div>
    {edit && <div className="gl-barre gl-mrg"><button className="gl-b" onClick={() => setNom(m.nom)}>Renommer</button><button className="gl-b dang" onClick={() => setSuppr(true)}><IoTrashOutline size={16} /> Supprimer le mur</button></div>}
    {suppr && <div className="gl-conf" role="alertdialog"><span>Supprimer « {m.nom} » ? Les images restent dans ta galerie.</span><button className="gl-b" onClick={() => setSuppr(false)}>Garder</button><button className="gl-b dang fort2" onClick={() => { poserMurs(lireMurs().filter((x) => x.id !== m.id)); onBack(); dire(`Le mur « ${m.nom} » est supprimé.`); }} data-testid="gl-mur-suppr-ok">Supprimer</button></div>}
    {m.imgs.length ? <MurGrille m={m} edit={edit} onVoir={setVu} onRemplacer={setRempl} />
      : <div className="gl-vide"><IoGridOutline size={30} /><p>Ce mur est vide. Ajoute des images de ta galerie.</p></div>}
    {gal && <ChoisirGalerie multi max={MUR_MAX - m.imgs.length} titre={`Sur le mur « ${m.nom} »`} onClose={() => setGal(false)} onChoisir={(C) => { const n = ajouterAuMur(m.id, C.map((x) => x.src)); setGal(false); dire(`${n} image${n > 1 ? "s" : ""} ajoutée${n > 1 ? "s" : ""}.`); }} />}
    {rempl != null && <ChoisirGalerie titre="L'image qui prend sa place" onClose={() => setRempl(null)} onChoisir={(C) => { const j = rempl; setRempl(null); if (!C[0]) return; const src = C[0].src; const I = m.imgs.map((x, k) => (k === j ? src : x)).filter((x, k, a) => a.indexOf(x) === k); majMur(m.id, { imgs: I }); dire("L'image est remplacée."); }} />}
    {diapo != null && <Diaporama imgs={m.imgs} i0={diapo} titre={m.nom} onClose={() => setDiapo(null)} />}
    {nom != null && <div className="gl-ov" onClick={(e) => { if (e.target === e.currentTarget) setNom(null); }}><form className="gl-nom" onSubmit={(e) => { e.preventDefault(); if (nom.trim()) majMur(m.id, { nom: nom.trim() }); setNom(null); }}><b>Renommer le mur</b><input autoFocus value={nom} onChange={(e) => setNom(e.target.value)} /><div><button type="button" onClick={() => setNom(null)}>Annuler</button><button type="submit" className="gl-go">Renommer</button></div></form></div>}
    {vu != null && V[vu] && <Visionneuse L={V} i0={vu} onClose={() => setVu(null)} onFond={(x, c) => { poser(c === "p" ? { imgP: x.src } : { img: x.src, imgs: [] }); dire(c === "p" ? "C'est le fond du téléphone." : "C'est le fond de l'ordinateur."); }} />}
  </div>);
}

// 22 déc. (Brichel : « que je réorganise vite, que je puisse remplacer une image, fluide sur téléphone, tablette ou PC ») :
// en mode Arranger, des vignettes carrées en ordre de lecture. On prend une image par sa poignée (au doigt) ou n'importe où (à la souris),
// on la glisse : les autres s'écartent ; on lâche, c'est rangé. Sur chaque image : plus tôt, plus tard, remplacer, retirer.
function MurGrille({ m, edit, onVoir, onRemplacer }) {
  const [L, setL] = useState(m.imgs); const [drag, setDrag] = useState(null); const ghost = useRef(null); const st = useRef(null);
  useEffect(() => { if (!st.current) setL(m.imgs); }, [m.imgs]);
  const bouge = (j, d) => { const I = [...m.imgs]; const k = j + d; if (k < 0 || k >= I.length) return; [I[j], I[k]] = [I[k], I[j]]; majMur(m.id, { imgs: I }); };
  const vers = (j, k) => { const I = [...m.imgs]; const [x] = I.splice(j, 1); I.splice(k, 0, x); majMur(m.id, { imgs: I }); };
  const prendre = (e, j, src) => {
    if (!edit || e.button > 0) return; if (e.target.closest(".gl-mt")) return;
    const poignee = !!e.target.closest(".gl-poi"); if (e.pointerType !== "mouse" && !poignee) return;
    const fig = e.currentTarget; const r = fig.getBoundingClientRect();
    st.current = { src, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, h: r.height, on: false, L: [...m.imgs] };
    try { fig.setPointerCapture(e.pointerId); } catch (_) { /* rien */ }
    if (poignee) e.preventDefault();
  };
  const glisser = (e) => {
    const S = st.current; if (!S) return;
    if (!S.on) { if (Math.hypot(e.clientX - S.x0, e.clientY - S.y0) < 6) return; S.on = true; setDrag(S.src); try { navigator.vibrate?.(8); } catch (_) { /* rien */ } }
    if (ghost.current) ghost.current.style.transform = `translate3d(${e.clientX - S.dx}px,${e.clientY - S.dy}px,0) scale(1.06)`;
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest?.("[data-gl-j]"); if (!el) return;
    const k = +el.dataset.glJ; const j = S.L.indexOf(S.src); if (k === j || isNaN(k)) return;
    const I = [...S.L]; I.splice(j, 1); I.splice(k, 0, S.src); S.L = I; setL(I);
  };
  const lacher = () => { const S = st.current; st.current = null; setDrag(null); if (S?.on && S.L.join("|") !== m.imgs.join("|")) majMur(m.id, { imgs: S.L }); else setL(m.imgs); };
  const S = st.current;
  return (<div className={"gl-mm" + (edit ? " edit" : "") + (drag ? " glisse" : "")} data-testid="gl-mur-grille">
    {(edit ? L : m.imgs).map((x, j) => <figure key={x} data-gl-j={j} className={drag === x ? "place" : ""} onPointerDown={(e) => prendre(e, j, x)} onPointerMove={glisser} onPointerUp={lacher} onPointerCancel={lacher}>
      <img src={x} alt="" loading="lazy" decoding="async" draggable="false" onClick={() => !edit && onVoir(j)} />
      {edit && <>
        <span className="gl-poi" aria-label="Glisser pour déplacer" title="Glisser pour déplacer"><IoReorderTwo size={18} /></span>
        <span className="gl-num">{j + 1}</span>
        <span className="gl-mt">
          <button onClick={() => bouge(j, -1)} disabled={!j} aria-label="Plus tôt">‹</button>
          <button onClick={() => bouge(j, 1)} disabled={j === L.length - 1} aria-label="Plus tard">›</button>
          <button onClick={() => onRemplacer(j)} aria-label="Remplacer cette image" title="Remplacer"><IoSwapHorizontal size={15} /></button>
          <button onClick={() => majMur(m.id, { imgs: m.imgs.filter((_, k) => k !== j) })} aria-label="Retirer du mur"><IoClose size={15} /></button>
        </span>
        {j > 0 && <button className="gl-debut" onClick={() => vers(j, 0)} aria-label="Mettre en premier">En premier</button>}
      </>}
    </figure>)}
    {drag && S && createPortal(<img ref={ghost} className="gl-ghost" src={drag} alt="" style={{ width: S.w, height: S.h, transform: `translate3d(${S.x0 - S.dx}px,${S.y0 - S.dy}px,0) scale(1.06)` }} />, document.body)}
  </div>);
}

// 22 déc. : le diaporama d'un mur. Plein écran, défilement tout seul (durée au choix, gardée), fondu doux et lent travelling ;
// glisser ou flèches pour passer, espace pour la pause, un toucher pour montrer ou cacher les commandes.
const DUREES = [3, 5, 8, 12];
function Diaporama({ imgs, i0 = 0, titre, onClose }) {
  const n = imgs.length; const [i, setI] = useState(i0); const [prev, setPrev] = useState(-1); const [joue, setJoue] = useState(true);
  const [dur, setDur] = useState(() => { try { const v = +localStorage.getItem("nx-diapo-dur"); return DUREES.includes(v) ? v : 5; } catch (_) { return 5; } });
  const [cmd, setCmd] = useState(true); const tCmd = useRef(0); const x0 = useRef(null); const root = useRef(null);
  const va = (d) => { setI((x) => { setPrev(x); return (x + d + n) % n; }); };
  const montrer = () => { setCmd(true); clearTimeout(tCmd.current); tCmd.current = setTimeout(() => setCmd(false), 2600); };
  useEffect(() => { montrer(); return () => clearTimeout(tCmd.current); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!joue || n < 2) return undefined; const t = setTimeout(() => va(1), dur * 1000); return () => clearTimeout(t); }, [i, joue, dur, n]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (prev < 0) return undefined; const t = setTimeout(() => setPrev(-1), 1300); return () => clearTimeout(t); }, [prev]);
  useEffect(() => { try { localStorage.setItem("nx-diapo-dur", String(dur)); } catch (_) { /* rien */ } }, [dur]);
  useEffect(() => { let lock = null; try { navigator.wakeLock?.request("screen").then((l) => { lock = l; }).catch(() => {}); } catch (_) { /* rien */ }
    try { root.current?.requestFullscreen?.().catch(() => {}); } catch (_) { /* rien */ }
    const k = (e) => { if (e.key === "Escape") { e.stopImmediatePropagation(); onClose(); } else if (e.key === "ArrowRight") { va(1); montrer(); } else if (e.key === "ArrowLeft") { va(-1); montrer(); } else if (e.key === " ") { e.preventDefault(); setJoue((j) => !j); montrer(); } };
    window.addEventListener("keydown", k, true);
    return () => { window.removeEventListener("keydown", k, true); try { lock?.release?.(); } catch (_) { /* rien */ } try { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); } catch (_) { /* rien */ } };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const im = (k, cl) => <img key={imgs[k] + cl} className={"dp-img " + cl} src={imgs[k]} alt="" draggable="false" style={{ "--dp": dur + 1.4 + "s" }} />;
  return createPortal(<div ref={root} className={"dp-ov" + (cmd ? " cmd" : "")} role="dialog" aria-label={`Diaporama ${titre || ""}`} data-testid="gl-diaporama"
    onPointerDown={(e) => { x0.current = e.clientX; }} onPointerUp={(e) => { if (e.target.closest(".dp-bar")) return; const d = x0.current == null ? 0 : e.clientX - x0.current; x0.current = null; if (Math.abs(d) > 50) { va(d < 0 ? 1 : -1); montrer(); } else if (cmd) setCmd(false); else montrer(); }} onPointerMove={(e) => { if (e.pointerType === "mouse") montrer(); }}>
    {prev >= 0 && im(prev, "sort")}{im(i, "entre")}
    <div className="dp-haut"><b>{titre}</b><span>{i + 1} / {n}</span><button className="dp-x" onClick={onClose} aria-label="Fermer le diaporama">✕</button></div>
    {n > 1 && <i className="dp-prog" key={i + (joue ? "j" : "p") + dur} style={{ "--d": dur + "s", animationPlayState: joue ? "running" : "paused" }} />}
    <div className="dp-bar" onPointerDown={(e) => e.stopPropagation()}>
      <button onClick={() => { va(-1); montrer(); }} aria-label="Précédente">‹</button>
      <button className="dp-play" onClick={() => { setJoue((j) => !j); montrer(); }} aria-label={joue ? "Pause" : "Lecture"}>{joue ? <IoPause size={18} /> : <IoPlay size={18} />}</button>
      <button onClick={() => { va(1); montrer(); }} aria-label="Suivante">›</button>
      <span className="dp-sep" />
      {DUREES.map((d) => <button key={d} className={"dp-d" + (dur === d ? " on" : "")} onClick={() => { setDur(d); montrer(); }} aria-label={`${d} secondes par image`}>{d} s</button>)}
    </div>
  </div>, document.body);
}

function Visionneuse({ L, i0, onClose, onFond }) {
  const [i, setI] = useState(i0); const n = L.length; const va = (d) => setI((x) => (x + d + n) % n); let x0 = null;
  useEffect(() => { const k = (e) => { if (e.key === "Escape") { e.stopImmediatePropagation(); onClose(); } else if (e.key === "ArrowRight") va(1); else if (e.key === "ArrowLeft") va(-1); }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); });
  return createPortal(<div className="wv-ov" role="dialog" aria-label="Image en grand" onClick={onClose} onPointerDown={(e) => { x0 = e.clientX; }} onPointerUp={(e) => { if (x0 != null && Math.abs(e.clientX - x0) > 50) { e.stopPropagation(); va(e.clientX < x0 ? 1 : -1); } x0 = null; }}>
    <img key={i} src={L[i].src} alt="" draggable="false" onClick={(e) => e.stopPropagation()} />
    {n > 1 && <><button className="wv-f g" onClick={(e) => { e.stopPropagation(); va(-1); }} aria-label="Précédente">‹</button><button className="wv-f d" onClick={(e) => { e.stopPropagation(); va(1); }} aria-label="Suivante">›</button></>}
    <div className="gl-vb" onClick={(e) => e.stopPropagation()}><button onClick={() => onFond(L[i], "d")}>Fond de l'ordinateur</button><button onClick={() => onFond(L[i], "p")}>Fond du téléphone</button><span>{i + 1} / {n}</span></div>
    <button className="wv-x" onClick={onClose} aria-label="Fermer">✕</button>
  </div>, document.body);
}

// SteamGridDB : chercher un jeu, une œuvre ; choisir plusieurs images ; les ajouter d'un coup
function SgdbPanneau({ onClose, onAjout }) {
  const [q, setQ] = useState(""); const [kind, setKind] = useState("heroes"); const [r, setR] = useState(null); const [err, setErr] = useState(""); const [sel, setSel] = useState(() => new Set()); const [busy, setBusy] = useState(false);
  const chercher = async (e, game) => { e?.preventDefault(); if (!q.trim() && !game) return; setBusy(true); setErr(""); try { const x = await atelierApi.sgdbSearch(q.trim(), game, kind); setR(Array.isArray(x) ? { games: [], items: [] } : x); setSel(new Set()); } catch (ex) { setErr(ex?.response?.data?.detail || "SteamGridDB ne répond pas."); } setBusy(false); };
  useEffect(() => { const k = (e) => { if (e.key === "Escape") { e.stopImmediatePropagation(); onClose(); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, [onClose]);
  const items = r?.items || [];
  return createPortal(<div className="gl-ov" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="gl-pick" role="dialog" aria-label="SteamGridDB" data-testid="gl-sgdb-panneau">
      <header><b>SteamGridDB</b><button className="gl-x" onClick={onClose} aria-label="Fermer"><IoClose size={18} /></button></header>
      <form className="gl-sq" onSubmit={chercher}><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Un jeu, une œuvre : NieR, Akira, Persona…" /><button className="gl-go" disabled={busy}>{busy ? "…" : "Chercher"}</button></form>
      <div className="gl-cols">{[["heroes", "Bannières (fonds)"], ["grids", "Affiches"]].map(([k, l]) => <button key={k} className={kind === k ? "on" : ""} onClick={() => setKind(k)}>{l}</button>)}</div>
      {r?.games?.length > 1 && <div className="gl-cols">{r.games.map((g) => <button key={g.id} className={r.game === g.id ? "on" : ""} onClick={() => chercher(null, g.id)}>{g.name}</button>)}</div>}
      {err && <p className="gl-vide">{err}</p>}
      {items.length > 0 ? <div className="gl-g">{items.map((x) => <button key={x.id} className={"gl-t" + (sel.has(x.url) ? " on" : "")} onClick={() => setSel((s) => { const n = new Set(s); if (n.has(x.url)) n.delete(x.url); else n.add(x.url); return n; })}><img src={x.thumb} alt="" loading="lazy" />{sel.has(x.url) && <i className="gl-ok"><IoCheckmark size={16} /></i>}</button>)}</div>
        : r && !err && <p className="gl-vide">Rien trouvé{q ? ` pour « ${q} »` : ""}.</p>}
      <footer><span>{sel.size} choisie{sel.size > 1 ? "s" : ""}</span><button className="gl-go" disabled={!sel.size} onClick={() => { const n = ajouterAdresses(items.filter((x) => sel.has(x.url)).map((x) => ({ src: x.url, w: x.w, h: x.h })), (r?.games || []).find((g) => g.id === r.game)?.name || "SteamGridDB"); onAjout(n); onClose(); }}><IoAdd size={16} /> Ajouter à ma galerie</button></footer>
    </div>
  </div>, document.body);
}
