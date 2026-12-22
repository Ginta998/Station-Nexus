import { useEffect, useRef, useState } from "react";
import { IoAdd, IoCheckmark, IoTrashOutline } from "react-icons/io5";
import { atelierApi } from "@/lib/atelier";
import "@/components/atelier/nexusos/boucles.css";

// 22 déc. (Brichel) : la dalle de pixels (le troisième visage du widget Hologramme) et sa galerie de boucles.
// Une boucle = une petite vidéo, un GIF ou une image (2 Mo au plus), gardée dans S.boucles et réutilisable dans chaque dalle ;
// sept boucles sont dessinées par la Station (aucun fichier). La dalle redessine tout en vrais gros pixels, 12 fois par seconde au plus,
// et s'arrête dès qu'elle sort de l'écran.
export const BOUCLE_MAX = 2 * 1024 * 1024, BOUCLES_MAX = 60;
const lireS = () => { try { return JSON.parse(localStorage.getItem("nx-os-1") || "{}"); } catch (_) { return {}; } };
export const lireBoucles = () => (Array.isArray(lireS().boucles) ? lireS().boucles : []);
const poserBoucles = (L) => { window.dispatchEvent(new CustomEvent("nx-os-set", { detail: { boucles: L } })); setTimeout(() => window.dispatchEvent(new Event("nx-galerie-maj")), 30); };
export function useBoucles() { const [L, setL] = useState(lireBoucles); useEffect(() => { const f = () => setL(lireBoucles()); window.addEventListener("nx-galerie-maj", f); window.addEventListener("storage", f); return () => { window.removeEventListener("nx-galerie-maj", f); window.removeEventListener("storage", f); }; }, []); return L; }

// ---------- les boucles de la Station ----------
const h = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }; // un hasard toujours pareil
const px = (x, c, X, Y, W = 1, H = 1) => { x.fillStyle = c; x.fillRect(Math.round(X), Math.round(Y), Math.max(1, Math.round(W)), Math.max(1, Math.round(H))); };
const ciel = (x, w, k, L) => L.forEach((c, i) => px(x, c, 0, (i * k) / L.length, w, k / L.length + 1));
const POLICE = { 0: "111101101101111", 1: "010110010010111", 2: "111001111100111", 3: "111001111001111", 4: "101101111001001", 5: "111100111001111", 6: "111100111101111", 7: "111001010010010", 8: "111101111101111", 9: "111101111001111" };
const chiffre = (x, n, X, Y, z, c) => { [...POLICE[n]].forEach((b, i) => b === "1" && px(x, c, X + (i % 3) * z, Y + Math.floor(i / 3) * z, z, z)); };
const SCENES = {
  pluie: ["Pluie en ville", (x, w, k, t) => { ciel(x, w, k, ["#120f2b", "#1b1740", "#2a2157", "#3d2c6b"]);
    for (let b = 0, X = 0; X < w; b++) { const L = 6 + h(b) * 8, H = k * (0.3 + h(b + 40) * 0.38); px(x, b % 2 ? "#0c0a1c" : "#151130", X, k - H, L, H); for (let i = 0; i < 40; i++) { const fx = X + 1 + (i % 4) * 2, fy = k - H + 2 + Math.floor(i / 4) * 3; if (fx < X + L - 1 && fy < k - 1 && h(b * 50 + i + Math.floor(t / 5 + h(i + b) * 5)) > 0.62) px(x, h(i + b) > 0.8 ? "#ff9e6b" : "#ffd98a", fx, fy); } X += L; }
    for (let i = 0; i < w * 0.8; i++) { const v = 34 + h(i) * 26, y = (h(i + 9) * k + t * v) % (k + 4) - 3; px(x, "rgba(170,190,255,.6)", (h(i + 3) * w + w - t * 5) % w, y, 1, 3); } }],
  etoiles: ["Nuit claire", (x, w, k, t) => { ciel(x, w, k, ["#070a1f", "#0c1233", "#141c4a", "#232a63", "#3b3a7a"]); for (let i = 0; i < w * k * 0.018; i++) { const s = h(i + 5) + Math.sin(t * (1 + h(i) * 2) + i) * 0.35; if (s > 0.35) px(x, s > 0.95 ? "#fff" : "#9fb0ff", h(i + 11) * w, h(i + 77) * k * 0.8); }
    const r = Math.min(w, k) * 0.13, mx = w * 0.72, my = k * 0.24; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j < r * r && (i + r * 0.55) ** 2 + (j + r * 0.2) ** 2 > r * r * 0.8) px(x, "#fff3c9", mx + i, my + j);
    const f = (t % 7) / 0.8; if (f < 1) for (let i = 0; i < 9; i++) px(x, `rgba(255,255,255,${(1 - i / 9) * (1 - f)})`, w * (0.1 + f * 0.6) - i, k * (0.12 + f * 0.3) - i * 0.5);
    for (let X = 0; X < w; X++) { px(x, "#0a0d24", X, k * (0.86 + 0.05 * Math.sin(X * 0.13) + 0.03 * Math.sin(X * 0.37)), 1, k); } }],
  feu: ["Feu de camp", (x, w, k, t, M) => { if (!M.f || M.f.length !== w * k) M.f = new Float32Array(w * k); const F = M.f, C = ["#120608", "#3a0d0c", "#7a1a10", "#c23a14", "#f07a1c", "#ffc04a", "#fff0b0"];
    for (let i = 0; i < w; i++) F[(k - 1) * w + i] = Math.random() * Math.max(0, 1.25 - Math.abs(i - w / 2) / (w * 0.3)); for (let y = 0; y < k - 1; y++) for (let i = 0; i < w; i++) { const s = i + ((Math.random() * 3) | 0) - 1; F[y * w + i] = Math.max(0, (F[(y + 1) * w + Math.min(w - 1, Math.max(0, s))] * 2 + F[(y + 1) * w + i]) / 3 - Math.random() * (1.9 / k)); }
    for (let y = 0; y < k; y++) for (let i = 0; i < w; i++) px(x, C[Math.min(6, (F[y * w + i] * 7.5) | 0)], i, y); px(x, "#4a2c18", w * 0.24, k - 3, w * 0.52, 2); px(x, "#2c190d", w * 0.3, k - 1, w * 0.4, 1); }],
  vagues: ["Coucher de soleil", (x, w, k, t) => { const hz = Math.round(k * 0.56); ciel(x, w, hz, ["#3b2169", "#7a2f7d", "#c5486f", "#f2795a", "#ffb35c"]); const r = Math.min(w, k) * 0.2; for (let j = -r; j < 0; j++) { const L = Math.sqrt(r * r - j * j); px(x, "#fff0b8", w / 2 - L, hz + j, L * 2, 1); }
    for (let y = hz; y < k; y++) { const d = (y - hz) / (k - hz); px(x, d < 0.3 ? "#5a2a6e" : d < 0.65 ? "#3d215f" : "#28184a", 0, y, w, 1); const L = r * (0.9 - d * 0.35) + Math.sin(t * 2 + y * 1.7) * r * 0.45; if ((y + Math.floor(t * 2)) % 2) px(x, "#ffb871", w / 2 - L, y, L * 2, 1); for (let i = 0; i < w / 9; i++) if (h(i + y * 7) > 0.6) px(x, "#8a4a86", (h(i * 3 + y) * w + t * (3 + d * 9)) % w, y, 2 + d * 3, 1); } }],
  neige: ["Neige", (x, w, k, t) => { ciel(x, w, k, ["#23395b", "#34527a", "#5a7ba0", "#93aec7"]); for (let X = 0; X < w; X++) { const a = k * (0.42 + 0.16 * Math.abs(Math.sin(X * 0.085 + 1)) + h(X) * 0.02); px(x, "#2c4260", X, a, 1, k); px(x, "#dfeaf5", X, a, 1, 2 + h(X + 3) * 3); px(x, "#eef4fa", X, k * (0.83 + 0.04 * Math.sin(X * 0.11)), 1, k); }
    for (let i = 0; i < 6; i++) { const X = w * (0.08 + i * 0.17), H = k * (0.13 + h(i) * 0.1), b = k * 0.87; for (let j = 0; j < H; j++) px(x, j % 4 ? "#1d3a36" : "#cfdfea", X - (j * 0.36), b - H + j, j * 0.72 + 1, 1); }
    for (let i = 0; i < w * 1.1; i++) { const v = 5 + h(i) * 9; px(x, "#fff", (h(i + 3) * w + Math.sin(t + i) * 3 + w) % w, (h(i + 9) * k + t * v) % k); } }],
  sakura: ["Sakura", (x, w, k, t) => { ciel(x, w, k, ["#f7c9d6", "#f9d8de", "#fbe6e4", "#fdf1e8"]); for (let i = 0; i < w * 0.75; i++) px(x, "#5b3a3a", i, k * 0.2 + Math.sin(i * 0.12) * k * 0.05 - i * 0.05, 1, 3 - (i / w) * 2.4); for (let i = 0; i < w * 1.6; i++) { const X = h(i) * w * 0.85, Y = k * 0.17 + (h(i + 50) - 0.5) * k * 0.3; px(x, ["#f08aa8", "#f7a9bf", "#fbc6d3", "#d9668a"][(h(i + 7) * 4) | 0], X + Math.sin(t * 0.8 + i) * 0.7, Y, 2, 2); }
    for (let i = 0; i < w * 0.4; i++) px(x, i % 3 ? "#f08aa8" : "#e06b90", (h(i + 3) * w + t * (4 + h(i) * 5) + Math.sin(t * 1.4 + i) * 3) % w, (h(i + 9) * k + t * (5 + h(i + 1) * 6)) % k, 1 + (Math.sin(t * 3 + i) > 0 ? 1 : 0), 1); }],
  heure: ["L'heure", (x, w, k, t) => { const d = new Date(), H = d.getHours(), nuit = H < 7 || H > 19; ciel(x, w, k, nuit ? ["#0a0d26", "#131845", "#262a66"] : H < 10 ? ["#f3a683", "#f7cf9c", "#ffeccc"] : H < 17 ? ["#3f8fd6", "#6db3e8", "#a9d8f2"] : ["#5b2a6e", "#c04c6c", "#f59a62"]); for (let i = 0; i < 26; i++) if (nuit) { if (Math.sin(t + i * 2) > -0.4) px(x, "#b9c4ff", h(i) * w, h(i + 30) * k); } else px(x, "rgba(255,255,255,.75)", ((h((i / 7) | 0) * w + t * (1 + ((i / 7) | 0) * 0.5) + (i % 7) * 2) % (w + 14)) - 7, k * (0.12 + h((i / 7) | 0) * 0.6) - (i % 7 > 1 && i % 7 < 5 ? 1 : 0), 2, 2);
    const s = [Math.floor(H / 10), H % 10, Math.floor(d.getMinutes() / 10), d.getMinutes() % 10], une = w > k * 1.3, z = Math.max(1, Math.floor(une ? w / 19 : Math.min(w / 9, k / 14))), L = une ? 17 * z : 7 * z, X = Math.floor((w - L) / 2), Y = Math.floor((k - (une ? 5 : 12) * z) / 2);
    s.forEach((n, i) => { const cx = une ? X + (i * 4 + (i > 1 ? 2 : 0)) * z : X + (i % 2) * 4 * z, cy = une ? Y : Y + (i > 1 ? 7 * z : 0); chiffre(x, n, cx + 1, cy + 1, z, "rgba(0,0,0,.35)"); chiffre(x, n, cx, cy, z, "#fff"); }); if (une && d.getSeconds() % 2) { px(x, "#fff", X + 8 * z, Y + z, z, z); px(x, "#fff", X + 8 * z, Y + 3 * z, z, z); } }],
};
export const BOUCLES_STATION = Object.entries(SCENES).map(([k, [nom]]) => ({ src: "nx:" + k, nom, mt: "scene" }));

// ---------- lire une boucle : { dessine(ctx, w, k, t), fin() } ----------
const enBlob = async (u) => { if (/^data:/.test(u)) { const b = atob(u.slice(u.indexOf(",") + 1)), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; } const r = await fetch(u); if (!r.ok) throw new Error("absent"); return r.arrayBuffer(); };
const couvrir = (x, im, iw, ih, w, k) => { if (!iw || !ih) return; const s = Math.max(w / iw, k / ih), L = iw * s, H = ih * s; x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(im, (w - L) / 2, (k - H) / 2, L, H); };
function source(b, anime) {
  if (/^nx:/.test(b.src)) { const f = (SCENES[b.src.slice(3)] || SCENES.etoiles)[1], M = {}; return { dessine: (x, w, k, t) => f(x, w, k, t, M), fin() {} }; }
  if (b.mt === "video") { const v = document.createElement("video"); v.muted = v.loop = v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "auto"; v.src = b.src; if (anime) v.play().catch(() => {}); else v.addEventListener("loadedmetadata", () => { try { v.currentTime = 0.05; } catch (_) { /* rien */ } }, { once: true });
    return { dessine: (x, w, k) => { if (v.readyState >= 2) couvrir(x, v, v.videoWidth, v.videoHeight, w, k); }, jouer: (o) => { if (anime) { if (o) v.play().catch(() => {}); else v.pause(); } }, fin() { v.pause(); v.removeAttribute("src"); v.load(); } }; }
  const im = new Image(); im.src = b.src; let D = null, F = null, n = 0, i = 0, prochain = 0, mort = false, lit = false;
  // un GIF animé ne bouge pas dans un canvas : on lit ses images une à une quand le navigateur sait le faire (sinon, sa première image)
  if (anime && b.gif && window.ImageDecoder) (async () => { try { const d = new window.ImageDecoder({ data: await enBlob(b.src), type: "image/gif" }); await d.tracks.ready; if (mort) return d.close(); n = d.tracks.selectedTrack.frameCount; if (n > 1) D = d; else d.close(); } catch (_) { /* l'image fixe suffit */ } return undefined; })();
  const suivante = async (t) => { if (lit) return; lit = true; try { const r = await D.decode({ frameIndex: i }); if (mort) r.image.close(); else { F?.close(); F = r.image; prochain = t + Math.max(0.04, (r.image.duration || 1e5) / 1e6); i = (i + 1) % n; } } catch (_) { D = null; } lit = false; };
  return { dessine: (x, w, k, t) => { if (D && t >= prochain) suivante(t); if (F) couvrir(x, F, F.displayWidth, F.displayHeight, w, k); else if (im.complete) couvrir(x, im, im.naturalWidth, im.naturalHeight, w, k); }, fin() { mort = true; F?.close(); try { D?.close(); } catch (_) { /* rien */ } } };
}

// ---------- la dalle ---------- grain : pixels sur le petit côté (jamais plus petits que 4 px à l'écran, pour rester nets)
export function Dalle({ boucles, grain = 64, duree = 12, anime = true, mini = false }) {
  const boite = useRef(null), cv = useRef(null); const [i, setI] = useState(0); const [T, setT] = useState(null); const n = boucles.length, b = boucles[n ? i % n : 0];
  useEffect(() => { const el = boite.current; const f = () => { const W = el.clientWidth, H = el.clientHeight; if (!W || !H) return; const c = Math.max(mini ? 2 : 4, Math.floor(Math.min(W, H) / grain)); setT((o) => { const x = { c, w: Math.floor(W / c), k: Math.floor(H / c) }; return o && o.c === x.c && o.w === x.w && o.k === x.k ? o : x; }); }; f(); const o = new ResizeObserver(f); o.observe(el); return () => o.disconnect(); }, [grain, mini]);
  useEffect(() => { if (n < 2 || !anime || !duree) return undefined; const t = setInterval(() => { if (!document.hidden) setI((x) => (x + 1) % n); }, duree * 1000); return () => clearInterval(t); }, [n, duree, anime]);
  const cle = b?.src;
  useEffect(() => { if (!T || !b || !cv.current) return undefined; const x = cv.current.getContext("2d"), S = source(b, anime); let vu = true, av = 0, id = 0, t0 = performance.now(), essais = 0; const eco = document.documentElement.classList.contains("eco"), pas = eco ? 250 : 83;
    const f = (t) => { id = 0; if (!vu || document.hidden) return; if (t - av >= pas) { av = t; S.dessine(x, T.w, T.k, (t - t0) / 1000 + 3); essais++; } if (anime || essais < 30) id = requestAnimationFrame(f); };
    const go = () => { if (!id) id = requestAnimationFrame(f); }; const io = new IntersectionObserver(([e]) => { vu = e.isIntersecting; S.jouer?.(vu); if (vu) go(); }); io.observe(cv.current); document.addEventListener("visibilitychange", go); go();
    return () => { cancelAnimationFrame(id); io.disconnect(); document.removeEventListener("visibilitychange", go); S.fin(); }; }, [T, cle, anime]); // eslint-disable-line react-hooks/exhaustive-deps
  return (<span className={"dl" + (mini ? " mini" : "")} onClick={mini || n < 2 ? undefined : () => setI((x) => (x + 1) % n)} title={mini ? undefined : b?.nom}><span className="dl-in" ref={boite}>{T && <span className="dl-px" style={{ width: T.w * T.c, height: T.k * T.c, "--c": T.c + "px" }}><canvas ref={cv} width={T.w} height={T.k} /></span>}</span></span>);
}

// ---------- la galerie de boucles ---------- choix : les adresses allumées ; onChoix(liste) ; sans choix, on gère seulement la galerie
async function garder(f) { const up = await atelierApi.upload(f).catch(() => null); if (up?.url && !/^blob:/.test(String(up.url))) return up.url;
  try { const as = window.claude?.use ? await window.claude.use("assets") : null; if (as) { const r = await as.upload(f); if (r?.url) return r.url; } } catch (_) { /* rien */ }
  if (f.size > 450000) return up?.url || null; return new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ok(null); r.readAsDataURL(f); }); }
export function GalerieBoucles({ choix, onChoix }) {
  const L = useBoucles(); const [etat, setEtat] = useState(""); const fic = useRef(null);
  const ajouter = async (files) => { const F = [...files], R = [], non = []; for (const f of F) { const mt = f.type.startsWith("video/") ? "video" : f.type.startsWith("image/") ? "image" : ""; if (!mt) { non.push(`${f.name} n'est ni une image ni une vidéo`); continue; } if (f.size > BOUCLE_MAX) { non.push(`${f.name} dépasse 2 Mo`); continue; } if (lireBoucles().length + R.length >= BOUCLES_MAX) { non.push(`ta galerie est pleine (${BOUCLES_MAX})`); break; }
      setEtat(`Envoi ${R.length + 1} sur ${F.length}…`); const src = await garder(f); if (src) R.push({ id: "b" + Date.now().toString(36) + R.length + Math.random().toString(36).slice(2, 5), src, mt, gif: f.type === "image/gif" || undefined, nom: f.name.replace(/\.[^.]+$/, "").slice(0, 40), poids: f.size }); else non.push(`${f.name} n'a pas pu être envoyé`); }
    if (R.length) { poserBoucles([...R, ...lireBoucles()]); onChoix?.([...(choix || []), ...R.map((x) => x.src)]); } setEtat(non.length ? non.join(" ; ") + "." : ""); };
  const toucher = (s) => onChoix?.(choix.includes(s) ? choix.filter((x) => x !== s) : [...choix, s]);
  const oter = (s) => { poserBoucles(lireBoucles().filter((x) => x.src !== s)); if (choix?.includes(s)) onChoix(choix.filter((x) => x !== s)); };
  const tuile = (b, mienne) => { const on = choix?.includes(b.src); return (<div key={b.src} className={"bc" + (on ? " on" : "")}><button className="bc-v" onClick={() => toucher(b.src)} disabled={!onChoix} aria-pressed={onChoix ? on : undefined} aria-label={b.nom} data-testid={"boucle-" + b.src.slice(0, 20)}><Dalle boucles={[b]} grain={32} mini anime={b.mt === "scene" || on} />{on && <i><IoCheckmark size={14} /></i>}</button><span>{b.nom}</span>{mienne && <button className="bc-x" onClick={() => oter(b.src)} aria-label={"Retirer " + b.nom}><IoTrashOutline size={16} /></button>}</div>); };
  return (<div className="bcs" data-testid="galerie-boucles" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); e.stopPropagation(); ajouter(e.dataTransfer?.files || []); }}>
    <input ref={fic} type="file" multiple hidden accept="video/mp4,video/webm,image/gif,image/png,image/webp,image/jpeg" onChange={(e) => { const F = [...e.target.files]; e.target.value = ""; ajouter(F); }} data-testid="boucles-fichiers" />
    <button className="bcs-a" onClick={() => fic.current?.click()}><IoAdd size={20} /> Ajouter des vidéos, GIF ou images</button><p className="bcs-e" role="status">{etat || `2 Mo par boucle · ${L.length} sur ${BOUCLES_MAX}`}</p>
    <div className="bcs-g">{L.map((b) => tuile(b, true))}{BOUCLES_STATION.map((b) => tuile(b, false))}</div></div>);
}
// les boucles d'un widget : celles qu'il a choisies, encore là ; à défaut, une boucle de la Station
export const bouclesDe = (w, L) => { const T = [...L, ...BOUCLES_STATION], R = (w?.boucles || []).map((s) => T.find((x) => x.src === s)).filter(Boolean); return R.length ? R : w?.src ? [{ src: w.src, mt: w.mt, gif: /\.gif(\?|$)|^data:image\/gif/.test(w.src) || undefined, nom: w.nom || "" }] : [BOUCLES_STATION[0]]; };
