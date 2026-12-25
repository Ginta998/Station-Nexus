// Montrer son écran : la page est décrite (pas filmée), morceau par morceau, et rejouée chez ceux qui regardent (rrweb, MIT).
// Les dessins (carnet, jeux) sont des images : on envoie seulement celles qui ont changé.
// Ce qui est privé ne part jamais : comptes, commandes, réglages, discussions, liens de visa, mots de passe, jetons.
import { salle } from "@/lib/salle";

const PRIVE = ["comptes", "commandes", "simulateur", "stand", "candidatures"];
const CACHE = ".rr-block,[data-prive],.cp-hote,.sg-carte," + PRIVE.map((m) => `iframe[src*="/modules/${m}/"]`).join(",");
const JETON = /eyJ[\w-]{8,}\.[\w-]{8,}\.[\w-]{8,}/g;
const PAS = 150, LARGE = 1200;
let S = null;
const ecoute = new Set();
export const surMontrer = (f) => { ecoute.add(f); return () => ecoute.delete(f); };
export const montre = () => !!S;
const crier = () => ecoute.forEach((f) => f(!!S));

async function serrer(txt) {
  if (typeof CompressionStream === "undefined") return new TextEncoder().encode(txt);
  const r = new Response(new Blob([txt]).stream().pipeThrough(new CompressionStream("gzip"))); return new Uint8Array(await r.arrayBuffer());
}
export async function desserrer(b64) {
  const b = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  if (b[0] !== 0x1f || b[1] !== 0x8b) return new TextDecoder().decode(b);
  return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
}

// toutes les toiles visibles, y compris dans les artefacts ouverts (même origine)
function toiles(doc, L = [], prof = 0) {
  doc.querySelectorAll("canvas").forEach((c) => { if (!c.width || !c.height || c.closest(CACHE)) return; const r = c.getBoundingClientRect(); if (r.width < 8 || r.height < 8 || r.bottom < 0 || r.top > (doc.defaultView?.innerHeight || 0)) return; L.push(c); });
  if (prof < 3) doc.querySelectorAll("iframe").forEach((i) => { if (i.closest(CACHE) || i.matches(CACHE)) return; try { if (i.contentDocument) toiles(i.contentDocument, L, prof + 1); } catch (_) { /* une autre origine */ } });
  return L;
}
const petit = typeof document !== "undefined" ? document.createElement("canvas") : null; if (petit) { petit.width = petit.height = 72; }
const vus = new WeakMap();
function empreinte(src) {
  const x = petit.getContext("2d", { willReadFrequently: true }); x.clearRect(0, 0, 72, 72); x.drawImage(src, 0, 0, 72, 72);
  const d = x.getImageData(0, 0, 72, 72).data; let h = 2166136261, vide = true; for (let i = 0; i < d.length; i += 1) { h = Math.imul(h ^ d[i], 16777619); if (d[i]) vide = false; } return { h, vide };
}
// une toile 3D ne se relit pas après coup : on passe par son flux vidéo
function source(c) {
  const v = vus.get(c) || {}; if (!v.vid) return c;
  return v.vid.readyState >= 2 ? v.vid : null;
}
function fluxDe(c, v) { try { const vid = document.createElement("video"); vid.muted = true; vid.playsInline = true; vid.srcObject = c.captureStream(12); vid.play().catch(() => {}); v.vid = vid; v.depuis = Date.now(); } catch (_) { v.vid = null; v.non = true; } }

function images(force) {
  const out = []; if (!S) return out;
  for (const c of toiles(document)) {
    const id = S.record.mirror.getId(c); if (id < 0) continue;
    const v = vus.get(c) || {}; vus.set(c, v);
    try {
      const s = source(c); if (!s) continue; const e = empreinte(s);
      if (e.vide && !v.vid && !v.non && (v.blanc = (v.blanc || 0) + 1) === 6 && c.width * c.height > 40000) { fluxDe(c, v); continue; }
      if (!force && v.h === e.h) continue; v.h = e.h;
      const k = Math.min(1, LARGE / Math.max(c.width, c.height)), w = Math.max(1, Math.round(c.width * k)), h = Math.max(1, Math.round(c.height * k)); const t = v.t || (v.t = document.createElement("canvas")); if (t.width !== w || t.height !== h) { t.width = w; t.height = h; } const x = t.getContext("2d"); x.clearRect(0, 0, w, h); x.drawImage(s, 0, 0, w, h);
      out.push({ cv: id, d: t.toDataURL("image/webp", 0.72) });
    } catch (_) { v.non = true; /* une toile protégée ne se montre pas */ }
  }
  return out;
}

async function pousser() {
  if (!S || S.enVol) return; const m = S; const entier = m.neuf; if (!m.file.length && !entier) return;
  if (entier) { m.neuf = false; const i = m.file.map((e) => e.type).lastIndexOf(4); if (i > 0) m.file.splice(0, i); }
  const L = m.file.splice(0); m.enVol = true;
  try {
    const corps = await serrer(JSON.stringify(L).replace(JETON, "x"));
    const r = await salle.v.post("/salle/ecran", corps, { params: { ...(entier ? { debut: 1, quoi: m.quoi } : { serie: m.serie }) }, headers: { "Content-Type": "application/octet-stream" }, timeout: 60000, transformRequest: [(d) => d] });
    if (S !== m) return; m.serie = r.serie; m.rate = 0; if (r.refaire) refaire();
  } catch (e) {
    if (S !== m) return; const s = e?.response?.status;
    if (s === 409 && !entier) refaire(); else if (s && s !== 429 && s < 500) { arreter(); salle.crier("refus", { m: e.response?.data?.detail || "Ton écran ne peut pas être montré" }); } else if (++m.rate > 6) arreter(); else refaire();
  } finally { m.enVol = false; }
}
const refaire = () => { if (!S) return; S.file = []; S.neuf = true; S.record.takeFullSnapshot(); S.file.push(...images(true)); };

export async function montrer(quoi = "") {
  if (S) return; const { record } = await import("@rrweb/record");
  S = { file: [], neuf: true, serie: "", record, quoi, enVol: false, rate: 0 };
  S.stop = record({ emit: (e) => { S?.file.push(e); }, blockSelector: CACHE, maskInputOptions: { password: true, email: true, tel: true }, inlineStylesheet: true, collectFonts: false, recordCanvas: false, recordCrossOriginIframes: false, sampling: { mousemove: 90, scroll: 100, media: 800, input: "last" }, slimDOMOptions: "all", errorHandler: () => true });
  if (!S) return; let n = 0;
  S.tic = setInterval(() => { if (!S) return; if (!S.enVol || S.file.length < 400) S.file.push(...(S.enVol ? [] : images(++n % 80 === 0))); pousser(); }, PAS);
  S.file.push(...images(true)); crier();
}
export function arreter() { if (!S) return; const m = S; S = null; clearInterval(m.tic); try { m.stop?.(); } catch (_) { /* rien */ } if (salle.v) salle.v.del("/salle/ecran").catch(() => {}); crier(); }

/* ---------- la main : les gestes de l'autre, rejoués dans l'artefact ouvert, et seulement là ---------- */
// un jeu, un carnet, un croquis, une page à plusieurs. Jamais le bureau, les réglages ou une fenêtre de confirmation de la Station.
const OUI = ["jeux", "carnet", "grib", "carnet-sb"].map((m) => `iframe[src*="/modules/${m}/"]`).join(",") + ",iframe.ar-frame,[data-main-ok]";
export const artefactOuvert = () => [...document.querySelectorAll(OUI)].some((e) => { const r = e.getBoundingClientRect(); return r.width > 60 && r.height > 60 && !e.closest(".dort"); });
function cible(x, y) {
  let e = document.elementFromPoint(x, y); const ok = e?.closest?.(OUI); if (!ok) return null;
  while (e?.tagName === "IFRAME") { const r = e.getBoundingClientRect(); const d = e.contentDocument; if (!d) return null; const k = r.width / (e.clientWidth || r.width) || 1; x = (x - r.left) / k - e.clientLeft; y = (y - r.top) / k - e.clientTop; const n = d.elementFromPoint(x, y); if (!n) return { e: d.body, x, y, w: d.defaultView }; e = n; }
  return { e, x, y, w: e.ownerDocument.defaultView };
}
const prise = {};
export function rejouerClic(d, qui) {
  if (!S) return; const g = prise[qui] || (prise[qui] = {}); const t = cible(d.x, d.y); if (d.k === "down" && !t) return;
  const cur = d.k === "down" ? t : t && g.w === t.w ? { ...t, e: g.prend || t.e } : g.t; if (!cur) return; const w = cur.w;
  if (!w.__nxMain) { w.__nxMain = true; const P = w.Element.prototype, a = P.setPointerCapture, b = P.releasePointerCapture; P.setPointerCapture = function (i) { if (i === 77) { g.prend = this; return undefined; } return a.call(this, i); }; P.releasePointerCapture = function (i) { if (i === 77) { g.prend = null; return undefined; } return b.call(this, i); }; const hc = P.hasPointerCapture; P.hasPointerCapture = function (i) { return i === 77 ? g.prend === this : hc.call(this, i); }; }
  const o = { bubbles: true, cancelable: true, composed: true, view: w, clientX: cur.x, clientY: cur.y, screenX: cur.x, screenY: cur.y, button: d.k === "move" ? -1 : 0, buttons: d.k === "up" ? 0 : g.bas || d.k === "down" ? 1 : 0, pointerId: 77, pointerType: d.t || "mouse", isPrimary: true, pressure: d.k === "up" ? 0 : d.p || 0.5, width: 1, height: 1 };
  const P = (n) => cur.e.dispatchEvent(new w.PointerEvent(n, o)), M = (n) => cur.e.dispatchEvent(new w.MouseEvent(n, { ...o, button: 0 }));
  if (d.k === "down") { g.bas = true; g.w = w; g.t = cur; g.e0 = cur.e; P("pointerdown"); M("mousedown"); try { (cur.e.closest("input,textarea,[contenteditable],button,[tabindex]") || w).focus?.({ preventScroll: true }); } catch (_) { /* rien */ } }
  if (d.k === "move") { P("pointermove"); M("mousemove"); }
  if (d.k === "up") { P("pointerup"); M("mouseup"); if (g.e0 && (g.e0 === cur.e || g.e0.contains(cur.e) || cur.e.contains(g.e0))) (g.e0.contains(cur.e) ? g.e0 : cur.e).dispatchEvent(new w.MouseEvent("click", { ...o, button: 0, detail: 1 })); g.bas = false; g.prend = null; g.t = null; }
}
// les touches : au clavier du jeu ouvert ; dans une console, elles tiennent la manette 2 (ou la 1, si on la lui passe)
const PAD = { ArrowUp: 4, ArrowDown: 5, ArrowLeft: 6, ArrowRight: 7, KeyX: 0, KeyZ: 8, KeyW: 8, KeyA: 9, KeyS: 1, KeyQ: 10, KeyE: 11, Enter: 3, ShiftRight: 2, Space: 2 };
export function rejouerTouche(d) {
  if (!S) return; const con = document.querySelector("iframe.ar-frame"); const w = con?.contentWindow;
  if (w?.EJS_emulator?.gameManager) { const b = PAD[d.code]; if (b != null) try { w.EJS_emulator.gameManager.simulateInput(d.j === 1 ? 0 : 1, b, d.k === "down" ? 1 : 0); } catch (_) { /* rien */ } return; }
  const f = [...document.querySelectorAll('iframe[src*="/modules/jeux/"]')].find((e) => e.getBoundingClientRect().width > 60); const W = f?.contentWindow; if (!W) return;
  const e = new W.KeyboardEvent(d.k === "down" ? "keydown" : "keyup", { key: d.key, code: d.code, bubbles: true, cancelable: true }); (W.document.activeElement || W.document.body).dispatchEvent(e);
}
