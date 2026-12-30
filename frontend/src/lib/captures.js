import { useEffect, useRef, useState } from "react";
import { autreAdresse } from "@/lib/arcade";
import { uploadJournalImage } from "@/lib/api";

// Les images du Shop (30 déc., Brichel : « on ne peut pas juste télécharger les images une fois pour les fixer ? »).
// Chaque capture est téléchargée UNE fois, réduite en vignette fixe (un GIF devient une image), et rangée sur l'appareil.
// À l'ouverture de l'Arcade, tout le coffre est relu d'un coup : le Shop s'affiche directement avec ses images.
const RAW = "https://raw.githubusercontent.com/"; const BASE = "nx-shop-vignettes"; const LARGE = 480;
const pretes = new Map(); const enRoute = new Map(); const tenues = new Map();
const urgent = []; const fond = []; let nU = 0; let nF = 0; const pannes = {};

// ---------- le coffre (IndexedDB : relu en une seule fois)
let bd = null;
const ouvreBd = () => (bd ||= new Promise((ok) => { try { const q = indexedDB.open(BASE, 1); q.onupgradeneeded = () => q.result.createObjectStore("v"); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => ok(null); } catch (_) { ok(null); } }));
const range = async (u, b) => { const d = await ouvreBd(); try { d?.transaction("v", "readwrite").objectStore("v").put(b, u); } catch (_) { /* plein : elle reste en mémoire */ } };
let coffre = null; let relu = false;
export const coffreRelu = () => relu;
export function ouvrirCoffre() {
  return (coffre ||= (async () => {
    try { window.caches?.delete("nx-shop-captures-1"); navigator.storage?.persist?.().catch(() => {}); } catch (_) { /* rien */ }
    const lire = async () => { const d = await ouvreBd(); if (!d) return; await new Promise((ok) => { const s = d.transaction("v").objectStore("v"); const k = s.getAllKeys(); const v = s.getAll(); v.onsuccess = () => { k.result.forEach((u, i) => { if (!pretes.has(u)) pretes.set(u, URL.createObjectURL(v.result[i])); }); ok(); }; v.onerror = () => ok(); }); };
    await Promise.race([lire().catch(() => {}), new Promise((ok) => setTimeout(ok, 1500))]); relu = true;
  })());
}
// garder l'image décodée : en revenant sur un onglet elle est peinte tout de suite
export const tenir = (u) => { if (!u || tenues.has(u)) return Promise.resolve(); const im = new Image(); im.src = u; tenues.set(u, im); if (tenues.size > 160) tenues.delete(tenues.keys().next().value); return im.decode ? im.decode().catch(() => {}) : Promise.resolve(); };

// ---------- aller chercher
const hote = (u) => (u.startsWith(RAW) ? "raw" : "hh"); const dispo = (u) => !(pannes[hote(u)]?.jusqua > Date.now());
const note = (u, ok) => { const p = (pannes[hote(u)] ||= { n: 0, jusqua: 0 }); if (ok) { p.n = 0; p.jusqua = 0; } else if (++p.n >= 5) { p.n = 0; p.jusqua = Date.now() + 90000; } };
const sources = (u) => [u, autreAdresse(u)].filter(Boolean).sort((x, y) => (hote(y) === "raw") - (hote(x) === "raw"));
const TYPES = { jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", bmp: "image/bmp", webp: "image/webp" };
const fichier = async (u) => { const a = new AbortController(); const t = setTimeout(() => a.abort(), 15000);
  try { const r = await fetch(u, { signal: a.signal, credentials: "omit" }); if (!r.ok) return null; return new Blob([await r.arrayBuffer()], { type: TYPES[u.split(".").pop().toLowerCase()] || "image/png" }); } catch (_) { return null; } finally { clearTimeout(t); } };
const parImage = (u) => new Promise((ok) => { const im = new Image(); let fini = false; const bout = (r) => { if (fini) return; fini = true; clearTimeout(t); if (!r) im.src = ""; ok(r); }; const t = setTimeout(() => bout(""), 12000); im.onload = () => bout(u); im.onerror = () => bout(""); im.src = u; });
// une seule image d'un GIF : celle du milieu (la première est souvent noire)
const dessinable = async (b) => {
  if (b.type === "image/gif" && window.ImageDecoder) { try { const d = new window.ImageDecoder({ data: await b.arrayBuffer(), type: b.type }); await d.completed; const n = d.tracks.selectedTrack.frameCount; const { image } = await d.decode({ frameIndex: Math.floor(n / 2) }); return [image, image.displayWidth, image.displayHeight]; } catch (_) { /* la première, alors */ } }
  const i = await createImageBitmap(b); return [i, i.width, i.height];
};
const redessine = async (b, taille, type) => { const [i, w, h] = await dessinable(b); const [L, H, net] = taille(w, h); const c = document.createElement("canvas"); c.width = L; c.height = H; const x = c.getContext("2d"); x.imageSmoothingEnabled = !net; x.imageSmoothingQuality = "high"; x.drawImage(i, 0, 0, L, H); i.close?.(); return new Promise((ok) => c.toBlob(ok, type, 0.86)); };
const vignette = async (b) => { try { if (b.type !== "image/gif" && b.size < 24000) return b; return (await redessine(b, (w, h) => { const k = Math.min(1, LARGE / w); return [Math.round(w * k), Math.round(h * k)]; }, "image/webp")) || b; } catch (_) { return b; } };
const cherche = async (u) => {
  for (const x of sources(u)) { if (!dispo(x)) continue;
    if (hote(x) === "raw") { const b = await fichier(x); note(x, !!b); if (b) { const v = await vignette(b); range(u, v); return URL.createObjectURL(v); } }
    else { const r = await parImage(x); note(x, !!r); if (r) return r; } }
  return "";
};
// ce qui est à l'écran passe devant (six à la fois) ; le reste du catalogue suit doucement (deux à la fois)
const suivant = () => { while (nU < 6 && urgent.length) { nU++; urgent.pop()().finally(() => { nU--; suivant(); }); } while (nF < 2 && !nU && !urgent.length && fond.length) { nF++; fond.shift()().finally(() => { nF--; suivant(); }); } };
export const capture = (u, presse = true) => { if (!u) return Promise.resolve(""); if (pretes.has(u)) return Promise.resolve(pretes.get(u)); const e = enRoute.get(u); if (e) { if (presse && !e.presse) { e.presse = true; const i = fond.indexOf(e.f); if (i >= 0) { fond.splice(i, 1); urgent.push(e.f); suivant(); } } return e.p; }
  const o = { presse }; o.p = new Promise((ok) => { o.f = () => cherche(u).catch(() => "").then(async (r) => { if (r && o.presse) await tenir(r); enRoute.delete(u); if (r) pretes.set(u, r); ok(r); }); }); enRoute.set(u, o); (presse ? urgent : fond).push(o.f); suivant(); return o.p; };
// tout le catalogue, une fois pour toutes ; pas sur le forfait mobile, ni si le téléphone économise les données
export function toutGarder(L) { const c = navigator.connection; if (c?.saveData || c?.type === "cellular") return () => {}; const mes = []; L.forEach((u) => { if (u && !pretes.has(u) && !enRoute.has(u)) { capture(u, false); const o = enRoute.get(u); if (o) mes.push([u, o]); } });
  return () => mes.forEach(([u, o]) => { const i = fond.indexOf(o.f); if (i >= 0) { fond.splice(i, 1); enRoute.delete(u); } }); }

// ---------- l'image d'un jeu : "ok", "attend" (case calme) ou "rien" (jaquette dessinée)
export function useEtatCapture(u, actif = true) {
  const [v, setV] = useState({ u, r: "", e: "attend" }); const deja = useRef({ u: null, d: false }); if (deja.current.u !== u) deja.current = { u, d: pretes.has(u) };
  useEffect(() => { let la = true; let t; if (!u || !actif) return undefined; if (pretes.has(u)) { tenir(pretes.get(u)); return undefined; } let n = 0;
    const va = () => capture(u).then((r) => { if (!la) return; setV({ u, r, e: r ? "ok" : "rien" }); if (!r && ++n < 3) t = setTimeout(va, n * 15000); }); va();
    return () => { la = false; clearTimeout(t); }; }, [u, actif]);
  if (!u) return ["", "rien", false]; const r = pretes.get(u) || (v.u === u ? v.r : ""); return [r, r ? "ok" : v.u === u ? v.e : "attend", !!r && !deja.current.d];
}
export const useCapture = (u, actif = true) => useEtatCapture(u, actif)[0];
// la page d'un jeu : la vignette tout de suite, l'image entière dès qu'elle est prête
export function useGrande(u) { const petite = useCapture(u); const [g, setG] = useState({ u: "", r: "" });
  useEffect(() => { let la = true; if (!u) return undefined; (async () => { for (const x of sources(u)) { const r = await parImage(x); if (r) { await tenir(r); if (la) setG({ u, r }); return; } } })(); return () => { la = false; }; }, [u]);
  return g.u === u && g.r ? g.r : petite; }
export function useProche() { const r = useRef(null); const [p, setP] = useState(false);
  useEffect(() => { const n = r.current; if (!n || p) return undefined; if (!window.IntersectionObserver) { setP(true); return undefined; } const o = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setP(true); o.disconnect(); } }, { rootMargin: "350px" }); o.observe(n); return () => o.disconnect(); }, [p]);
  return [r, p]; }

// La pochette d'un jeu installé : une copie dans ta Station, à toi (elle ne dépend plus du Shop).
// La capture y est entière, jamais rognée : posée sur la largeur de la boîte, prolongée par la couleur de ses propres bords.
const FACE = { nes: [170, 107] }; // la face d'une boîte (largeur, hauteur) ; les autres consoles du Shop ont une boîte haute
const bord = (x, y, l) => { const d = x.getImageData(0, y, l, 1).data; const m = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) m[k] += d[i + k]; return `rgb(${m.map((v) => Math.round((v * 4) / d.length)).join(",")})`; };
const compose = async (b, console_) => {
  const [i, w, h] = await dessinable(b); const [fl, fh] = FACE[console_] || [101, 150]; const L = 960; const H = Math.round((L * fh) / fl);
  const k = Math.min(L / w, H / h); const l = Math.round(w * k); const t = Math.round(h * k); const c = document.createElement("canvas"); c.width = L; c.height = H; const x = c.getContext("2d", { willReadFrequently: true });
  const px = Math.round((L - l) / 2); const py = Math.round((H - t) * 0.42); x.imageSmoothingEnabled = w > 320; x.imageSmoothingQuality = "high"; x.drawImage(i, 0, 0, l, t); const haut = bord(x, 2, l); const bas = bord(x, t - 3, l);
  x.fillStyle = haut; x.fillRect(0, 0, L, py + t / 2); x.fillStyle = bas; x.fillRect(0, py + t / 2, L, H); x.drawImage(i, px, py, l, t); i.close?.(); return new Promise((ok) => c.toBlob(ok, "image/webp", 0.92));
};
export async function pochetteDe(u, console_) {
  if (!u) return ""; const s = sources(u);
  for (const x of s) { if (hote(x) !== "raw") continue; const b = await fichier(x); if (!b) continue;
    try { const p = await compose(b, console_); const r = await uploadJournalImage(new File([p], "pochette.webp", { type: p.type })); if (r?.url) return r.url; } catch (_) { /* on garde l'adresse */ } return x; }
  return s[0] || "";
}
