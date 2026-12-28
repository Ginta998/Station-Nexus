// Montrer son écran : la page est décrite (pas filmée), morceau par morceau, et rejouée chez ceux qui regardent (rrweb, MIT).
// Les dessins (carnet, jeux) sont des images : on envoie seulement celles qui ont changé.
// Ce qui est privé ne part jamais : comptes, commandes, réglages, discussions, liens de visa, mots de passe, jetons.
import { salle } from "@/lib/salle";

const PRIVE = ["comptes", "commandes", "simulateur", "stand", "candidatures"];
const CACHE = ".rr-block,[data-sonner-toaster],[data-prive],.cp-hote,.sg-carte," + PRIVE.map((m) => `iframe[src*="/modules/${m}/"]`).join(",");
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

// Les images écrites en toutes lettres dans la page (étiquettes, vignettes) : une seule fois chacune, à la taille où on les voit.
const LETTRE = /data:image\/(?:png|jpe?g|webp);base64,[A-Za-z0-9+/=]{6000,}/g; const legeres = new Map();
async function plusLegere(u, large) {
  if (legeres.has(u)) return legeres.get(u); let r = u;
  try { const im = await createImageBitmap(new Blob([Uint8Array.from(atob(u.slice(u.indexOf(",") + 1)), (c) => c.charCodeAt(0))], { type: u.slice(5, u.indexOf(";")) })); const k = Math.min(1, (large ? Math.max(160, large * 2) : 900) / im.width); const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, c.width, c.height); im.close(); const d = c.toDataURL("image/webp", 0.8); if (d.length < u.length) r = d; } catch (_) { /* on garde l'image d'origine */ }
  if (legeres.size > 300) legeres.clear(); legeres.set(u, r); return r;
}
async function alleger(txt, toilesVues) { // les toiles sont déjà réduites : on n'y touche pas
  const U = [...new Set(txt.match(LETTRE) || [])].filter((u) => !toilesVues.has(u)); if (!U.length) return txt; const vues = new Map(); const voir = new Set(U); for (const i of document.images) { const s = i.getAttribute("src"); if (voir.has(s)) vues.set(s, Math.max(vues.get(s) || 0, i.getBoundingClientRect().width)); }
  const T = []; for (const u of U) T.push(await plusLegere(u, vues.get(u))); const n = new Map(U.map((u, i) => [u, i]));
  return JSON.stringify({ im: T, ev: txt.replace(LETTRE, (u) => (n.has(u) ? `nxi:${n.get(u)}:` : u)) });
}
export const deplier = (txt) => { const d = JSON.parse(txt); return Array.isArray(d) ? d : JSON.parse(d.ev.replace(/nxi:(\d+):/g, (x, i) => d.im[i] || x)); };

// toutes les toiles visibles, y compris dans les artefacts ouverts (même origine)
function toiles(doc, L = [], prof = 0) {
  doc.querySelectorAll("canvas").forEach((c) => { if (!c.width || !c.height || c.closest(CACHE)) return; const r = c.getBoundingClientRect(); if (r.width < 8 || r.height < 8 || r.bottom < 0 || r.top > (doc.defaultView?.innerHeight || 0)) return; L.push(c); });
  if (prof < 3) doc.querySelectorAll("iframe").forEach((i) => { if (i.closest(CACHE) || i.matches(CACHE)) return; try { if (i.contentDocument) toiles(i.contentDocument, L, prof + 1); } catch (_) { /* une autre origine */ } });
  return L;
}
// comparer, réduire et compresser se fait dans un fil à part : celui qui montre son écran ne doit jamais sentir son crayon ralentir
const FIL = `const V=new Map();const P=new OffscreenCanvas(72,72),p=P.getContext("2d",{willReadFrequently:true});let T=null;
onmessage=async e=>{const{id,im,force}=e.data;try{p.clearRect(0,0,72,72);p.drawImage(im,0,0,72,72);const d=p.getImageData(0,0,72,72).data;let h=2166136261,vide=true;for(let i=0;i<d.length;i++){h=Math.imul(h^d[i],16777619);if(d[i])vide=false}
if(!force&&V.get(id)===h){im.close();postMessage({id,vide});return}V.set(id,h);if(!T||T.width!==im.width||T.height!==im.height)T=new OffscreenCanvas(im.width,im.height);const x=T.getContext("2d");x.clearRect(0,0,T.width,T.height);x.drawImage(im,0,0);im.close();
const b=await T.convertToBlob({type:"image/webp",quality:.72});const r=new FileReaderSync();postMessage({id,vide,d:r.readAsDataURL(b)})}catch(x){postMessage({id,err:1})}}`;
const vus = new WeakMap();
// une toile 3D ne se relit pas après coup : on passe par son flux vidéo
const source = (v, c) => (!v.vid ? c : v.vid.readyState >= 2 ? v.vid : null);
function fluxDe(c, v) { try { const vid = document.createElement("video"); vid.muted = true; vid.playsInline = true; vid.srcObject = c.captureStream(15); vid.play().catch(() => {}); v.vid = vid; } catch (_) { v.non = true; } }
let bas = false; const dn = () => { bas = true; }, up = () => { bas = false; };
function images(force) {
  const m = S; if (!m?.fil) return; let n = 0; const L = toiles(document);
  // pendant qu'on dessine : une toile à la fois, la plus récente d'abord ; sinon quatre
  const max = force ? 200 : bas ? 1 : 4; const R = L.map((c) => { let v = vus.get(c); if (!v) vus.set(c, (v = { vu: 0 })); return [c, v]; }).filter(([, v]) => !v.att && !v.non).sort((x, y) => (y[1].bouge || 0) - (x[1].bouge || 0) || x[1].vu - y[1].vu); const tour = m.tour = (m.tour || 0) + 1;
  if (!force && !bas) R.sort((x, y) => x[1].vu - y[1].vu); else if (!force && tour % 3 === 0) R.sort((x, y) => x[1].vu - y[1].vu);
  for (const [c, v] of R) {
    if (n >= max) break; const id = m.record.mirror.getId(c); if (id < 0) continue; const s = source(v, c); if (!s) continue; n++; v.vu = Date.now(); v.att = true; m.L.set(id, [c, v]);
    const k = Math.min(1, LARGE / Math.max(c.width, c.height)); const o = k < 1 ? { resizeWidth: Math.max(1, Math.round(c.width * k)), resizeHeight: Math.max(1, Math.round(c.height * k)), resizeQuality: "medium" } : undefined;
    (o ? createImageBitmap(s, o) : createImageBitmap(s)).then((im) => { if (S !== m) { im.close(); return; } m.fil.postMessage({ id, im, force: !!force }, [im]); }).catch(() => { v.att = false; v.non = true; });
  }
}
function recu(m, e) { const { id, d, vide, err } = e.data; const x = m.L.get(id); if (!x) return; const [c, v] = x; v.att = false; if (err) { v.non = true; return; }
  if (vide && !v.vid && (v.blanc = (v.blanc || 0) + 1) === 6 && c.width * c.height > 40000 && !c.closest(".stage")) fluxDe(c, v); if (d) { v.bouge = Date.now(); m.file.push({ cv: id, d }); } }

async function pousser() {
  if (!S || S.enVol) return; const m = S; const entier = m.neuf; if (!m.file.length && !entier) return;
  if (entier) { m.neuf = false; const i = m.file.map((e) => e.type).lastIndexOf(4); if (i > 0) m.file.splice(0, i); }
  const L = m.file.splice(0); m.enVol = true;
  try {
    const corps = await serrer(await alleger(JSON.stringify(L).replace(JETON, "x"), new Set(L.filter((e) => e.cv).map((e) => e.d))));
    const r = await salle.v.post("/salle/ecran", corps, { params: { ...(entier ? { debut: 1, quoi: m.quoi } : { serie: m.serie }) }, headers: { "Content-Type": "application/octet-stream" }, timeout: 60000, transformRequest: [(d) => d] });
    if (S !== m) return; m.serie = r.serie; m.rate = 0; if (r.refaire) refaire();
  } catch (e) {
    if (S !== m) return; const s = e?.response?.status;
    if (s === 409 && !entier) refaire(); else if (s && s !== 429 && s < 500) { arreter(); salle.crier("refus", { m: e.response?.data?.detail || "Ton écran ne peut pas être montré" }); } else if (++m.rate > 6) arreter(); else refaire();
  } finally { m.enVol = false; }
}
const refaire = () => { if (!S) return; S.file = []; S.neuf = true; S.record.takeFullSnapshot(); images(true); };

export async function montrer(quoi = "") {
  if (S) return; const { record } = await import("@rrweb/record");
  S = { file: [], neuf: true, serie: "", record, quoi, enVol: false, rate: 0 };
  S.stop = record({ emit: (e) => { S?.file.push(e); }, blockSelector: CACHE, maskInputOptions: { password: true, email: true, tel: true }, inlineStylesheet: false /* les feuilles de style sont celles de la Station : celui qui regarde les a déjà */, collectFonts: false, recordCanvas: false, recordCrossOriginIframes: false, sampling: { mousemove: 90, scroll: 100, media: 800, input: "last" }, slimDOMOptions: "all", errorHandler: () => true });
  if (!S) return; try { const m = S; m.L = new Map(); m.fil = new Worker(URL.createObjectURL(new Blob([FIL], { type: "text/javascript" }))); m.fil.onmessage = (e) => recu(m, e); m.fil.onerror = () => { m.fil = null; }; } catch (_) { S.fil = null; }
  window.addEventListener("pointerdown", dn, true); window.addEventListener("pointerup", up, true); window.addEventListener("pointerdown", moiAppuie, true); window.addEventListener("pointerup", moiLache, true); window.addEventListener("pointercancel", moiLache, true); let n = 0;
  S.tic = setInterval(() => { if (!S) return; document.querySelectorAll("iframe").forEach((f) => { try { const w = f.contentWindow; if (w.document && !w.__nxBas) { w.__nxBas = true; w.addEventListener("pointerdown", dn, true); w.addEventListener("pointerdown", moiAppuie, true); ["pointerup", "pointercancel"].forEach((k) => w.addEventListener(k, moiLache, true)); w.addEventListener("pointerup", up, true); w.addEventListener("pointercancel", up, true); } } catch (_) { /* une autre origine */ } }); if (S.file.length < 300) images(++n % 120 === 0 && !bas); pousser(); }, PAS);
  images(true); crier();
}
export function arreter() { if (!S) return; const m = S; S = null; clearInterval(m.tic); m.fil?.terminate(); window.removeEventListener("pointerdown", dn, true); window.removeEventListener("pointerup", up, true); window.removeEventListener("pointerdown", moiAppuie, true); window.removeEventListener("pointerup", moiLache, true); window.removeEventListener("pointercancel", moiLache, true); moiW = null; garderMains([]); bas = false; try { m.stop?.(); } catch (_) { /* rien */ } if (salle.v) salle.v.del("/salle/ecran").catch(() => {}); crier(); }

/* ---------- la main : les gestes de l'autre, rejoués dans l'artefact ouvert, et seulement là ---------- */
// un jeu, un carnet, un croquis, une page à plusieurs. Jamais le bureau, les réglages ou une fenêtre de confirmation de la Station.
const OUI = ["jeux", "carnet", "grib", "carnet-sb"].map((m) => `iframe[src*="/modules/${m}/"]`).join(",") + ",iframe.ar-frame,[data-main-ok]";
function cible(x, y) {
  let e = document.elementFromPoint(x, y); const ok = e?.closest?.(OUI); if (!ok) return null;
  while (e?.tagName === "IFRAME") { const r = e.getBoundingClientRect(); const d = e.contentDocument; if (!d) return null; const k = r.width / (e.clientWidth || r.width) || 1; x = (x - r.left) / k - e.clientLeft; y = (y - r.top) / k - e.clientTop; const n = d.elementFromPoint(x, y); if (!n) return { e: d.body, x, y, w: d.defaultView }; e = n; }
  return { e, x, y, w: e.ownerDocument.defaultView };
}
// 28 déc. (Brichel : « on va mettre le plusieurs souris ») : plusieurs personnes ont la main en même temps. Un carnet ou un jeu ne connaît qu'une
// souris : dans une même fenêtre, les appuis passent l'un après l'autre, et celui qui attend est rejoué entier, juste après. Personne ne perd un trait,
// deux traits ne se mélangent jamais. L'hôte, lui, n'attend jamais : son appui coupe celui de l'autre, qui reprend ensuite.
const prise = {}, attente = {}; let acteur = null, moiW = null, moiT = 0, mains = [];
const occupe = (w, qui) => (moiW === w && Date.now() - moiT < 30000) || Object.entries(prise).some(([q, g]) => q !== qui && g.bas && g.w === w);
export function garderMains(L) { mains = L; Object.keys(prise).filter((q) => !L.includes(q)).forEach((q) => { delete attente[q]; if (prise[q].bas) jouer({ k: "up", ...prise[q].der }, q); delete prise[q]; }); liberer(); }
export function rejouerClic(d, qui) {
  if (!S) return; const g = prise[qui] || (prise[qui] = {}); const A = attente[qui];
  if (A) { if (A.length < 6000) A.push(d); return; }
  if (g.coupe) { if (d.k === "up") { g.coupe = false; return; } g.coupe = false; attente[qui] = [{ ...d, ...g.der, k: "down" }, d]; liberer(); return; } // on repart du point où il a été coupé
  if (!g.bas) { const t = cible(d.x, d.y); if (t && occupe(t.w, qui)) { if (d.k === "down") attente[qui] = [d]; return; } }
  jouer(d, qui); if (d.k === "up") liberer();
}
// la place est libre : ceux qui attendaient sont rejoués, dans l'ordre
function liberer() {
  for (const q of Object.keys(attente)) { const A = attente[q]; if (!A) continue; const t = A[0] && cible(A[0].x, A[0].y); if (t && occupe(t.w, q)) continue; delete attente[q]; A.forEach((d) => rejouerClic(d, q)); }
}
// l'hôte appuie dans une fenêtre où quelqu'un trace : ce trait se termine là, la suite viendra après le sien
function moiAppuie(e) { if (!e.isTrusted) return; const w = e.view || window; Object.entries(prise).forEach(([q, g]) => { if (g.bas && g.w === w) { jouer({ k: "up", ...g.der }, q); g.coupe = true; } }); moiW = w; moiT = Date.now(); }
function moiLache(e) { if (!e.isTrusted || !moiW) return; setTimeout(() => { moiW = null; liberer(); }, 0); }
function jouer(d, qui) {
  const g = prise[qui]; if (!g) return; const t = cible(d.x, d.y); if (d.k === "down" && !t) return; g.der = { x: d.x, y: d.y, p: d.p, t: d.t }; acteur = g;
  const cur = d.k === "down" ? t : t && g.w === t.w ? { ...t, e: g.prend || t.e } : g.t; if (!cur) return; const w = cur.w;
  if (!w.__nxMain) { w.__nxMain = true; const P = w.Element.prototype, a = P.setPointerCapture, b = P.releasePointerCapture; P.setPointerCapture = function (i) { if (i === 77) { if (acteur) acteur.prend = this; return undefined; } return a.call(this, i); }; P.releasePointerCapture = function (i) { if (i === 77) { if (acteur) acteur.prend = null; return undefined; } return b.call(this, i); }; const hc = P.hasPointerCapture; P.hasPointerCapture = function (i) { return i === 77 ? acteur?.prend === this : hc.call(this, i); }; }
  const o = { bubbles: true, cancelable: true, composed: true, view: w, clientX: cur.x, clientY: cur.y, screenX: cur.x, screenY: cur.y, button: d.k === "move" ? -1 : 0, buttons: d.k === "up" ? 0 : g.bas || d.k === "down" ? 1 : 0, pointerId: 77, pointerType: d.t || "mouse", isPrimary: true, pressure: d.k === "up" ? 0 : d.p || 0.5, width: 1, height: 1 };
  const P = (n) => cur.e.dispatchEvent(new w.PointerEvent(n, o)), M = (n) => cur.e.dispatchEvent(new w.MouseEvent(n, { ...o, button: 0 }));
  if (d.k === "down") { g.bas = true; g.w = w; g.t = cur; g.e0 = cur.e; P("pointerdown"); M("mousedown"); try { (cur.e.closest("input,textarea,[contenteditable],button,[tabindex]") || w).focus?.({ preventScroll: true }); } catch (_) { /* rien */ } }
  if (d.k === "move") { P("pointermove"); M("mousemove"); }
  if (d.k === "up") { P("pointerup"); M("mouseup"); if (g.e0 && (g.e0 === cur.e || g.e0.contains(cur.e) || cur.e.contains(g.e0))) (g.e0.contains(cur.e) ? g.e0 : cur.e).dispatchEvent(new w.MouseEvent("click", { ...o, button: 0, detail: 1 })); g.bas = false; g.prend = null; g.t = null; }
}
// les touches : au clavier du jeu ouvert ; dans une console, elles tiennent la manette 2 (ou la 1, si on la lui passe)
const tenu = {}, depuis = {};
// à plusieurs : la manette 2 pour le premier qui a eu la main, la 3 et la 4 pour les suivants (si le jeu les connaît)
const PAD = { ArrowUp: 4, ArrowDown: 5, ArrowLeft: 6, ArrowRight: 7, KeyX: 0, KeyZ: 8, KeyW: 8, KeyA: 9, KeyS: 1, KeyQ: 10, KeyE: 11, Enter: 3, ShiftRight: 2, Space: 2 };
export function rejouerTouche(d, qui) {
  if (!S) return; const con = document.querySelector("iframe.ar-frame"); const w = con?.contentWindow;
  if (w?.EJS_emulator?.gameManager) { const b = PAD[d.code]; if (b == null) return; const jr = d.j === 1 ? 0 : Math.min(3, 1 + Math.max(0, mains.indexOf(qui))), c = jr + ":" + b; const go = (v) => { try { w.EJS_emulator.gameManager.simulateInput(jr, b, v); } catch (_) { /* rien */ } };
    // une pression très courte (ou deux messages arrivés ensemble) dure au moins quelques images, sinon le jeu ne la voit pas
    if (d.k === "down") { clearTimeout(tenu[c]); depuis[c] = Date.now(); go(1); } else { const r = 90 - (Date.now() - (depuis[c] || 0)); if (r > 0) tenu[c] = setTimeout(() => go(0), r); else go(0); } return; }
  const f = [...document.querySelectorAll('iframe[src*="/modules/jeux/"]')].find((e) => e.getBoundingClientRect().width > 60); const W = f?.contentWindow; if (!W) return;
  const e = new W.KeyboardEvent(d.k === "down" ? "keydown" : "keyup", { key: d.key, code: d.code, bubbles: true, cancelable: true }); (W.document.activeElement || W.document.body).dispatchEvent(e);
}
