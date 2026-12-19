import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { unzipSync } from "fflate";
import { IoAdd, IoClose, IoCheckmark, IoSearch, IoCloudUploadOutline, IoArchiveOutline, IoGameControllerOutline, IoTrashOutline, IoImagesOutline, IoChevronBack, IoGridOutline } from "react-icons/io5";
import { atelierApi } from "@/lib/atelier";
import { useQueryClient } from "@tanstack/react-query";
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
async function envoyer(blob, nom = "image.jpg") {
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
// des fichiers d'image → la galerie (avec une collection, si on en donne une)
export async function ajouterFichiers(files, { tag = "", onProg } = {}) {
  const L = [...files].filter((f) => f.type?.startsWith("image/")); const res = []; let n = 0, rate = 0;
  for (const f of L) {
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
// une archive .zip : ses images, et s'il y en a, galerie.json (collections) et profils.json (profils tout faits)
export async function importerArchive(file, onProg) {
  const zip = unzipSync(new Uint8Array(await file.arrayBuffer()));
  const lire = (k) => { const e = Object.keys(zip).find((x) => x.split("/").pop() === k); try { return e ? JSON.parse(new TextDecoder().decode(zip[e])) : null; } catch (_) { return null; } };
  const meta = lire("galerie.json"); const profils = lire("profils.json");
  const tags = {}; (meta?.images || []).forEach((i) => { tags[String(i.src).split("/").pop()] = i.t || []; });
  const imgs = Object.keys(zip).filter((k) => /\.(jpe?g|png|webp|gif)$/i.test(k) && !k.split("/").pop().startsWith("._"));
  const adr = {}; const res = []; let n = 0, rate = 0;
  for (const k of imgs) {
    const nom = k.split("/").pop(); const type = /png$/i.test(nom) ? "image/png" : /webp$/i.test(nom) ? "image/webp" : /gif$/i.test(nom) ? "image/gif" : "image/jpeg";
    const r = await reduire(new Blob([zip[k]], { type })); const url = r && await envoyer(r.blob, nom);
    if (url) { adr[k] = url; adr["img/" + nom] = url; res.push({ id: uid(), src: url, w: r.w, h: r.h, t: tags[nom] || [] }); } else rate++;
    onProg?.(++n, imgs.length);
  }
  const deja = new Set(lireGalerie().map((x) => x.src));
  poserGalerie([...res.filter((x) => !deja.has(x.src)), ...lireGalerie()]);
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
  return { ajoutees: res.length, ratees: rate, profils: nP, livres: nL, docs };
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
// 19 déc. (Brichel) : « le Pinterest de Nexus », toujours là. Trois sources dans le même panneau :
// ta galerie (collections et murs), SteamGridDB, et tes fichiers. Ce qui vient de SteamGridDB ou de tes fichiers
// entre d'abord dans ta galerie, puis est choisi : tout ce que tu poses quelque part s'y retrouve.
export function ChoisirGalerie({ multi = false, max = 12, titre = "Ta galerie", onChoisir, onClose }) {
  const L = useGalerie(); const M = useMurs(); const [src, setSrc] = useState("gal"); const [col, setCol] = useState(""); const [q, setQ] = useState(""); const [sel, setSel] = useState(() => new Set());
  const [prog, setProg] = useState(null); const fic = useRef(null);
  useEffect(() => { const k = (e) => { if (e.key === "Escape") { e.stopImmediatePropagation(); onClose(); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, [onClose]);
  const prendre = (srcs) => { if (!multi) { const x = L.find((y) => y.src === srcs[0]) || { src: srcs[0] }; onChoisir([x]); return true; } setSel((s) => { const n = new Set(s); srcs.forEach((u) => { if (n.size < max) n.add(u); }); return n; }); return false; };
  const tap = (x) => { if (!multi) { onChoisir([x]); return; } setSel((s) => { const n = new Set(s); if (n.has(x.src)) n.delete(x.src); else if (n.size < max) n.add(x.src); return n; }); };
  const importer = async (files) => { const F = [...files].filter((f) => f.type?.startsWith("image/")).slice(0, multi ? max : 1); if (!F.length) return; setProg([0, F.length]);
    const avant = new Set(lireGalerie().map((x) => x.src)); await ajouterFichiers(F, { onProg: (a, b) => setProg([a, b]) }); setProg(null);
    const neuves = lireGalerie().filter((x) => !avant.has(x.src)).map((x) => x.src); setSrc("gal"); setCol(""); if (neuves.length) prendre(neuves); };
  const mur = col.startsWith("@mur:") ? M.find((m) => "@mur:" + m.id === col) : null;
  const V = mur ? mur.imgs.map((u) => L.find((x) => x.src === u) || { id: u, src: u }) : filtrer(L, col, q);
  const C = collections(L);
  // un portail transmet quand même les clics à ses parents React (le panneau du widget se fermait) : on les arrête ici
  return createPortal(<div className="gl-ov" onClick={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) onClose(); }} onPointerDown={(e) => e.stopPropagation()} onContextMenu={(e) => e.stopPropagation()}>
    <div className="gl-pick gl-pick2" role="dialog" aria-label={titre} data-testid="galerie-choix">
      <header><b>{titre}</b><button className="gl-x" onClick={onClose} aria-label="Fermer"><IoClose size={18} /></button></header>
      <div className="gl-ong gl-src" role="tablist">
        <button role="tab" aria-selected={src === "gal"} className={src === "gal" ? "on" : ""} onClick={() => setSrc("gal")}>Ma galerie<small>{L.length}</small></button>
        <button role="tab" aria-selected={src === "sgdb"} className={src === "sgdb" ? "on" : ""} onClick={() => setSrc("sgdb")} data-testid="galerie-choix-sgdb">SteamGridDB</button>
        <button onClick={() => fic.current?.click()} data-testid="galerie-choix-fichiers">Mes fichiers</button>
        <input ref={fic} type="file" accept="image/*" multiple={multi} hidden onChange={(e) => { importer(e.target.files); e.target.value = ""; }} />
      </div>
      {prog && <div className="gl-prog"><i style={{ width: Math.round((prog[0] / Math.max(1, prog[1])) * 100) + "%" }} /><span>Dans ta galerie… {prog[0]} / {prog[1]}</span></div>}
      {src === "sgdb" ? <SgdbRecherche onPris={(items, nom) => { ajouterAdresses(items, nom); const fini = prendre(items.map((x) => x.src)); if (!fini) setSrc("gal"); }} multi={multi} />
        : <>
          <div className="gl-f">
            <div className="gl-cols">{[["", "Tout"], ...M.filter((m) => m.imgs.length).map((m) => ["@mur:" + m.id, "Mur · " + m.nom]), ["@mine", "Mes ajouts"], ...C.map((c) => [c, c])].map(([k, l]) => <button key={k || "tout"} className={col === k ? "on" : ""} onClick={() => setCol(k)}>{l}</button>)}</div>
            {!mur && <label className="gl-q"><IoSearch size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Une collection…" /></label>}
          </div>
          {V.length ? <Grille L={V} sel={multi ? sel : null} onTap={tap} /> : <div className="gl-vide"><IoImagesOutline size={28} /><p>{L.length ? "Rien ici." : "Ta galerie est vide."}</p><button className="gl-b fort" onClick={() => fic.current?.click()}><IoCloudUploadOutline size={17} /> Mes fichiers</button></div>}
        </>}
      {multi && <footer><span>{sel.size} / {max}</span><button className="gl-go" disabled={!sel.size} onClick={() => onChoisir([...sel].map((u) => L.find((x) => x.src === u) || { src: u }))} data-testid="galerie-choix-ok">Prendre {sel.size || ""} image{sel.size > 1 ? "s" : ""}</button></footer>}
    </div>
  </div>, document.body);
}

// SteamGridDB dans le sélecteur : chercher, choisir, et les images vont dans ta galerie
function SgdbRecherche({ onPris, multi }) {
  const [q, setQ] = useState(""); const [kind, setKind] = useState("heroes"); const [r, setR] = useState(null); const [err, setErr] = useState(""); const [sel, setSel] = useState(() => new Set()); const [busy, setBusy] = useState(false);
  const chercher = async (e, game) => { e?.preventDefault(); if (!q.trim() && !game) return; setBusy(true); setErr(""); try { const x = await atelierApi.sgdbSearch(q.trim(), game, kind); setR(Array.isArray(x) ? { games: [], items: [] } : x); setSel(new Set()); } catch (ex) { setErr(ex?.response?.data?.detail || "SteamGridDB ne répond pas."); } setBusy(false); };
  const items = r?.items || []; const nom = (r?.games || []).find((g) => g.id === r?.game)?.name || q.trim() || "SteamGridDB";
  const versGal = (L) => onPris(L.map((x) => ({ src: x.url, w: x.w, h: x.h })), nom);
  return (<>
    <form className="gl-sq" onSubmit={chercher}><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Un jeu, une œuvre : NieR, Akira, Persona…" /><button className="gl-go" disabled={busy}>{busy ? "…" : "Chercher"}</button></form>
    <div className="gl-cols">{[["heroes", "Bannières (fonds)"], ["grids", "Affiches"]].map(([k, l]) => <button key={k} className={kind === k ? "on" : ""} onClick={() => setKind(k)}>{l}</button>)}</div>
    {r?.games?.length > 1 && <div className="gl-cols">{r.games.map((g) => <button key={g.id} className={r.game === g.id ? "on" : ""} onClick={() => chercher(null, g.id)}>{g.name}</button>)}</div>}
    {err && <p className="gl-vide">{err}</p>}
    {items.length > 0 ? <div className="gl-g">{items.map((x) => <button key={x.id} className={"gl-t" + (sel.has(x.url) ? " on" : "")} onClick={() => { if (!multi) { versGal([x]); return; } setSel((s) => { const n = new Set(s); if (n.has(x.url)) n.delete(x.url); else n.add(x.url); return n; }); }}><img src={x.thumb} alt="" loading="lazy" />{sel.has(x.url) && <i className="gl-ok"><IoCheckmark size={16} /></i>}</button>)}</div>
      : r && !err ? <p className="gl-vide">Rien trouvé{q ? ` pour « ${q} »` : ""}.</p> : <div className="gl-g gl-g0" />}
    {multi && sel.size > 0 && <div className="gl-sgok"><button className="gl-go" onClick={() => versGal(items.filter((x) => sel.has(x.url)))} data-testid="galerie-choix-sgdb-ok"><IoAdd size={16} /> Garder {sel.size} dans ma galerie</button></div>}
  </>);
}

// ---------- l'appli « Ma galerie » ----------
export default function GalerieApp({ D }) {
  const qc = useQueryClient();
  const L = useGalerie(); const [col, setCol] = useState(""); const [q, setQ] = useState("");
  const [choix, setChoix] = useState(false); const [sel, setSel] = useState(() => new Set());
  const [vu, setVu] = useState(null); const [prog, setProg] = useState(null); const [msg, setMsg] = useState("");
  const [sgdb, setSgdb] = useState(false); const fic = useRef(null); const arc = useRef(null);
  const V = filtrer(L, col, q);
  const M = useMurs(); const [ong, setOng] = useState(() => (window.__nxMurAOuvrir ? "murs" : "images")); const [mur, setMur] = useState(() => window.__nxMurAOuvrir || null); const [versMur, setVersMur] = useState(false);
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
  const [nomCol, setNomCol] = useState(null);
  const ajout = async (files) => { if (!files?.length) return; setProg([0, files.length]); const r = await ajouterFichiers(files, { tag: col && col !== "@mine" ? col : "", onProg: (a, b) => setProg([a, b]) }); setProg(null); dire(r.ratees ? `${r.ajoutees} ajoutée${r.ajoutees > 1 ? "s" : ""}, ${r.ratees} n'ont pas pu être envoyées.` : `${r.ajoutees} image${r.ajoutees > 1 ? "s" : ""} ajoutée${r.ajoutees > 1 ? "s" : ""}.`); };
  const archive = async (f) => { if (!f) return; setProg([0, 1]); try { const r = await importerArchive(f, (a, b) => setProg([a, b])); if (r.docs?.length) qc.setQueryData(["atelier"], (d) => (d ? { ...d, items: [...r.docs, ...(d.items || [])] } : d)); dire(`${r.ajoutees} image${r.ajoutees > 1 ? "s" : ""} ajoutée${r.ajoutees > 1 ? "s" : ""}${r.profils ? `, ${r.profils} profil${r.profils > 1 ? "s" : ""} dans Habiller › Profils` : ""}${r.livres ? `, ${r.livres} livre${r.livres > 1 ? "s" : ""} dans Alexandrie` : ""}${r.ratees ? ` (${r.ratees} ratée${r.ratees > 1 ? "s" : ""})` : ""}.`); } catch (_) { dire("Cette archive n'a pas pu être ouverte."); } setProg(null); };
  const onglets = (<div className="gl-ong" role="tablist">{[["images", "Images", L.length], ["murs", "Murs d'inspiration", M.length]].map(([k, l, n]) => <button key={k} role="tab" aria-selected={ong === k} className={ong === k ? "on" : ""} onClick={() => { setOng(k); setMur(null); finir(); }} data-testid={"gl-ong-" + k}>{l}<small>{n}</small></button>)}</div>);
  if (ong === "murs") return (<div className="gl-app" data-testid="galerie-app">{!mur && onglets}<Murs M={M} L={L} mur={mur} setMur={setMur} dire={dire} />{msg && <p className="gl-msg" role="status">{msg}</p>}</div>);
  return (<div className="gl-app" data-testid="galerie-app" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const F = [...(e.dataTransfer?.files || [])]; const z = F.find((f) => /\.zip$/i.test(f.name)); if (z) archive(z); else ajout(F); }}>
    {onglets}
    <div className="gl-barre">
      <button className="gl-b fort" onClick={() => fic.current?.click()} data-testid="gl-ajouter"><IoCloudUploadOutline size={17} /> Ajouter des images</button>
      <button className="gl-b" onClick={() => arc.current?.click()} data-testid="gl-archive"><IoArchiveOutline size={17} /> Une archive .zip</button>
      <button className="gl-b" onClick={() => setSgdb(true)} data-testid="gl-sgdb"><IoGameControllerOutline size={17} /> SteamGridDB</button>
      <span className="gl-sp" />
      <button className={"gl-b" + (choix ? " on" : "")} onClick={() => (choix ? finir() : setChoix(true))} data-testid="gl-choisir">{choix ? "Annuler" : "Choisir"}</button>
      <input ref={fic} type="file" accept="image/*" multiple hidden onChange={(e) => { ajout([...e.target.files]); e.target.value = ""; }} />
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
      <button className="dang" onClick={retirer} aria-label="Retirer"><IoTrashOutline size={16} /></button>
    </div>}
    {nomCol != null && <div className="gl-ov" onClick={(e) => { if (e.target === e.currentTarget) setNomCol(null); }}><form className="gl-nom" onSubmit={(e) => { e.preventDefault(); const t = nomCol.trim(); if (!t) return; const C = new Set(choisis().filter((x) => !x.prev).map((x) => x.src)); poserGalerie(lireGalerie().map((x) => (C.has(x.src) ? { ...x, t: [...new Set([...(x.t || []), t])] } : x))); setNomCol(null); finir(); dire(`Rangées dans « ${t} ».`); }}>
      <b>Ranger dans une collection</b><input autoFocus value={nomCol} onChange={(e) => setNomCol(e.target.value)} placeholder="Ghibli, références, couleurs…" /><div><button type="button" onClick={() => setNomCol(null)}>Annuler</button><button type="submit" className="gl-go">Ranger</button></div></form></div>}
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
  const [gal, setGal] = useState(false); const [edit, setEdit] = useState(false); const [vu, setVu] = useState(null); const [nom, setNom] = useState(null); const [suppr, setSuppr] = useState(false);
  useEffect(() => { const k = (e) => { if (e.key === "Escape" && !gal && vu == null && nom == null) { e.stopImmediatePropagation(); if (suppr) setSuppr(false); else if (edit) setEdit(false); else onBack(); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); });
  const bouge = (j, d) => { const I = [...m.imgs]; const k = j + d; if (k < 0 || k >= I.length) return; [I[j], I[k]] = [I[k], I[j]]; majMur(m.id, { imgs: I }); };
  const poserBureau = () => { window.__nxos?.bureauAjout?.({ t: "photo", v: "mur", s: "l", mur: m.id, imgs: m.imgs.slice(0, 6) }); dire(`Le mur « ${m.nom} » est sur ton bureau. Il suivra tes changements.`); };
  const V = m.imgs.map((src) => ({ id: src, src }));
  return (<div className="gl-mur" data-testid="gl-mur-ouvert">
    <header className="gl-mhd">
      <button className="gl-x" onClick={onBack} aria-label="Tous les murs"><IoChevronBack size={18} /></button>
      <div><small>MUR D'INSPIRATION</small><b>{m.nom}</b><span>{m.imgs.length} / {MUR_MAX} images</span></div>
    </header>
    <div className="gl-barre">
      <button className="gl-b fort" onClick={() => setGal(true)} disabled={m.imgs.length >= MUR_MAX} data-testid="gl-mur-ajout"><IoAdd size={17} /> Ajouter des images</button>
      <button className="gl-b" onClick={poserBureau} disabled={!m.imgs.length} data-testid="gl-mur-bureau">Poser sur le bureau</button>
      <span className="gl-sp" />
      <button className={"gl-b" + (edit ? " on" : "")} onClick={() => setEdit((x) => !x)} data-testid="gl-mur-edit">{edit ? "Terminé" : "Arranger"}</button>
    </div>
    {edit && <div className="gl-barre gl-mrg"><button className="gl-b" onClick={() => setNom(m.nom)}>Renommer</button><button className="gl-b dang" onClick={() => setSuppr(true)}><IoTrashOutline size={16} /> Supprimer le mur</button></div>}
    {suppr && <div className="gl-conf" role="alertdialog"><span>Supprimer « {m.nom} » ? Les images restent dans ta galerie.</span><button className="gl-b" onClick={() => setSuppr(false)}>Garder</button><button className="gl-b dang fort2" onClick={() => { poserMurs(lireMurs().filter((x) => x.id !== m.id)); onBack(); dire(`Le mur « ${m.nom} » est supprimé.`); }} data-testid="gl-mur-suppr-ok">Supprimer</button></div>}
    {m.imgs.length ? <div className={"gl-mm" + (edit ? " edit" : "")}>{m.imgs.map((x, j) => <figure key={x + j}>
        <img src={x} alt="" loading="lazy" decoding="async" draggable="false" onClick={() => !edit && setVu(j)} />
        {edit && <span className="gl-mt"><button onClick={() => bouge(j, -1)} disabled={!j} aria-label="Plus tôt">‹</button><button onClick={() => bouge(j, 1)} disabled={j === m.imgs.length - 1} aria-label="Plus tard">›</button><button onClick={() => majMur(m.id, { imgs: m.imgs.filter((_, k) => k !== j) })} aria-label="Retirer du mur"><IoClose size={15} /></button></span>}
      </figure>)}</div>
      : <div className="gl-vide"><IoGridOutline size={30} /><p>Ce mur est vide. Ajoute des images de ta galerie.</p></div>}
    {gal && <ChoisirGalerie multi max={MUR_MAX - m.imgs.length} titre={`Sur le mur « ${m.nom} »`} onClose={() => setGal(false)} onChoisir={(C) => { const n = ajouterAuMur(m.id, C.map((x) => x.src)); setGal(false); dire(`${n} image${n > 1 ? "s" : ""} ajoutée${n > 1 ? "s" : ""}.`); }} />}
    {nom != null && <div className="gl-ov" onClick={(e) => { if (e.target === e.currentTarget) setNom(null); }}><form className="gl-nom" onSubmit={(e) => { e.preventDefault(); if (nom.trim()) majMur(m.id, { nom: nom.trim() }); setNom(null); }}><b>Renommer le mur</b><input autoFocus value={nom} onChange={(e) => setNom(e.target.value)} /><div><button type="button" onClick={() => setNom(null)}>Annuler</button><button type="submit" className="gl-go">Renommer</button></div></form></div>}
    {vu != null && V[vu] && <Visionneuse L={V} i0={vu} onClose={() => setVu(null)} onFond={(x, c) => { poser(c === "p" ? { imgP: x.src } : { img: x.src, imgs: [] }); dire(c === "p" ? "C'est le fond du téléphone." : "C'est le fond de l'ordinateur."); }} />}
  </div>);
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
