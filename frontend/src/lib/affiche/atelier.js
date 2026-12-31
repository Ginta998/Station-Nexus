// L'affiche d'une œuvre : lire ses images, préparer ce que le moteur attend, en sortir des images et des vidéos.
import "./polices.css";
import { cadrer, fondCalme, logoDe, TOUR, POLICES, palette, preparer, peindre, MODELES, ORDRE, stylesDe, CAM, OUTILS, toile } from "./moteur";
import Mp4Muxer from "./mp4-muxer";

const ctx = require.context("@/assets/decors-prives/affiche", false, /\.webp$/);
const URLD = Object.fromEntries(ctx.keys().map((k) => { const m = ctx(k); return [k.slice(2, -5), m.default || m]; }));
export const decorSrc = (id) => URLD[id] || "";
const AIR = 0.86; // la taille de départ d'une image au fond calme
export const FIXE = 14; // l'instant de l'affiche fixe
// l'image de l'étagère, l'image de la une, et leurs films (peu de poids : elles se chargent chez les visiteurs)
export const DEBOUT = { w: 1200, h: 1800, film: { w: 720, h: 1080, debit: 1.5e6, t0: 0, tours: 2 } }; // l'entrée, puis un tour qui se répète
export const UNE = { w: 1600, h: 900, film: { w: 1600, h: 900, debit: 2.6e6, t0: TOUR, tours: 1 } };
// sans texte, derrière la page de l'œuvre : couché pour les écrans larges, debout pour le téléphone
export const FOND = { w: 1600, h: 900, film: { w: 1280, h: 720, debit: 1.3e6, t0: TOUR, tours: 1 } };
export const FOND_V = { w: 900, h: 1600, film: { w: 720, h: 1280, debit: 1.3e6, t0: TOUR, tours: 1 } };
export const derriere = (S) => ({ ...S, modele: "derriere", couv: false });
export const PARTAGE = { story: { w: 1080, h: 1920 }, post: { w: 1080, h: 1350 }, carre: { w: 1080, h: 1080 } };

const image = (src) => new Promise((ok) => { if (!src) { ok(null); return; } const i = new Image(); if (/^(https?:|\/\/)/.test(src) && !src.startsWith(window.location.origin)) i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
const DEC = {}; const decor = (id) => DEC[id] || (DEC[id] = image(decorSrc(id)));
const LUES = new Map();
export const lue = (src) => { if (!LUES.has(src)) { if (LUES.size > 24) LUES.delete(LUES.keys().next().value); LUES.set(src, image(src).then((i) => { if (!i) return null; try { return { ...preparer(i), im: i }; } catch (_) { return null; } })); } return LUES.get(src); }; // une image d'un autre site peut refuser d'être relue

// le fond choisi est peint à chaque image : 2000 points suffisent, même pour un tableau en 4K
const GRANDS = new Map();
const grandFond = (src) => { if (!GRANDS.has(src)) { if (GRANDS.size > 5) GRANDS.delete(GRANDS.keys().next().value); GRANDS.set(src, image(src).then((i) => { if (!i) return null; const k = Math.min(1, 2000 / Math.max(i.naturalWidth, i.naturalHeight)), c = toile(Math.round(i.naturalWidth * k), Math.round(i.naturalHeight * k)); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); return c; })); } return GRANDS.get(src); };

const LOGOS = new Map(); export const logo = (src) => { if (!LOGOS.has(src)) { if (LOGOS.size > 6) LOGOS.delete(LOGOS.keys().next().value); LOGOS.set(src, image(src).then((i) => { try { return i && logoDe(i); } catch (_) { return null; } })); } return LOGOS.get(src); };

let outils = null;
export const pretMoteur = () => outils || (outils = Promise.all([...[...document.fonts].filter((f) => /^["']?Nx(?!Kus)/.test(f.family) && !/^["']?Nx(Signe[MD]K|P[a-z])/.test(f.family)).map((f) => f.load().catch(() => 0)), ...["glare-01", "glare-trainee"].map((n) => image(decorSrc(n)).then((i) => { if (i) OUTILS[n] = i; }))]));

export const SIGNES = [..."月炎魂龍光森海空夜夢花影星風雷雪刀武鬼王心絆旅街音彩兎拳剣桜道"];
// Les deux formats d'une même affiche (31 déc., Brichel : « comme sur Steam »). Le modèle, les couleurs et les mots sont communs ;
// en paysage, l'image, sa taille et sa place peuvent être les siennes (lImg, lT, lX, lY). Sans réglage à elle, elle suit l'affiche debout.
export const enPaysage = (a) => { const { lImg, lT, lX, lY, ...r } = a, sienne = lImg !== undefined; return { ...r, ...(sienne ? { img: lImg, hors: a.img ?? -1, entier: a.entier || 1, sans: undefined, coupe: undefined, figT: undefined, figX: undefined, figY: undefined } : {}), ...(lT !== undefined ? { figT: lT } : {}), ...(lX !== undefined ? { figX: lX } : {}), ...(lY !== undefined ? { figY: lY } : {}) }; };
// o : { titre, sous, accroche, genre, credits, signe, images: [adresses] } ; a : les réglages gardés
export async function pret(a, o) {
  await pretMoteur(); const po = POLICES.find((p) => p.id === a.police); if (po?.f.startsWith('"NxP')) await document.fonts.load(`40px ${po.f}`, "Aé").catch(() => 0); // chaque lettrage se charge quand on s'en sert
  const sg = a.signe ?? ""; if (sg) await Promise.all([document.fonts.load('40px "NxSigneM"', sg), document.fonts.load('40px "NxSigneD"', sg), ...([...sg].every((c) => SIGNES.includes(c)) ? [] : [document.fonts.load('40px "NxSigneMK"', sg), document.fonts.load('40px "NxSigneDK"', sg)])]).catch(() => 0); // les kanji hors de la liste : un fichier à part, chargé seulement s'il en faut
  // un fond à soi, derrière le personnage : une des images gardées, mise à part des autres
  const iH = a.hors ?? a.lImg ?? -1; // l'image de l'autre format ne se mêle pas à celui-ci
  const iF = o.images[a.fondImg] ? a.fondImg : -1, fondIm = iF >= 0 ? await grandFond(o.images[iF]) : null, iL = o.images[a.logo] ? a.logo : -1, G = iL >= 0 ? await logo(o.images[iL]) : null, iC = o.images[a.coupe] ? a.coupe : -1, C = iC >= 0 ? await lue(o.images[iC]) : null, T = await Promise.all(o.images.map((s, k) => (k === iF || k === iL || k === iC || k === iH ? null : lue(s)))), iFig = T.findIndex((x) => x?.fig), iPho = T.findIndex((x) => x?.photo && !x.fig);
  const i = (a.img === iF || a.img === iL || a.img === iC ? null : a.img) ?? (a.entier ? Math.max(0, T.findIndex((x) => x?.photo || x?.fig)) : iFig >= 0 ? iFig : Math.max(0, iPho)), L = T[i] || null; let photo = L?.photo || null, fig = a.entier && photo ? null : C?.fig || L?.fig || null; // entier : l'image comme elle est (28 déc.) ; une image transparente reste un personnage
  if (a.sans) photo = fig = null; if (a.entier === 2 && !photo && fig && !a.sans) { photo = surFond(fig, a.fond); fig = null; }
  // un modèle fait pour une image pleine reçoit le personnage posé sur la couleur du fond
  if (fig && MODELES[a.modele] && !MODELES[a.modele].ok({ titre: "x", fig, tous: [] })) { photo = surFond(fig, a.fond); fig = null; }
  if (photo && !fig && L?.photo && a.entier && MODELES[a.modele]?.photo) photo = (await grandFond(o.images[i])) || photo;
  if (fig) photo = iPho >= 0 && iPho !== i ? T[iPho].photo : null;
  const tous = T.filter((x) => x && (x.fig || x.photo)), dk = !fondIm && a.decor && (fig || !photo || a.decorChoisi) ? a.decor : "";
  // la taille : au choix ; un sujet sur un fond calme arrive avec un peu d'air autour
  const depart = photo && !fig && fondCalme(photo) ? AIR : 1, taille = a.figT || depart; if (photo && !fig) photo = cadrer(photo, taille, a.figX || 0, a.figY || 0);
  const c = palette(a.fond, L?.coul || []); if (a.vif) c.vif = a.vif;
  return { titre: a.titre ?? o.titre, sous: a.sous ?? o.sous ?? "", signe: a.signe ?? "", accroche: a.accroche ?? o.accroche ?? "", genre: o.genre || "", credits: a.credits ?? o.credits ?? "", tous: tous.length > 1 && !a.sans ? tous : null, i0: i, decor: dk, decorIm: fondIm || (dk ? await decor(dk) : null), fondX: fondIm ? a.fondX ?? 0.5 : null,
    modele: a.modele, police: a.police, amb: a.amb, kv: a.kv, tv: a.tv || "", mv: a.mv || "", fixe: a.fixe ? 1 : 0, tirage: a.tirage ? 1 : 0, grain: a.grain ? 0.8 : 0, vie: a.vie ?? 1, taille, figT: fig ? a.figT || 1 : 1, figX: fig ? a.figX || 0 : 0, figY: fig ? a.figY || 0 : 0, c, tome: a.tome || "", logo: G, logoT: a.logoT || 1, logoTeinte: G ? !!(a.logoTeinte ?? (G.gris ? 1 : 0)) : false, fig, photo, decoupable: !!L?.photo, propre: !!(C?.fig || (L?.fig && !L.fig.sale)), image: !!(L?.photo || L?.fig), coul: L?.coul || [], couv: false };
}

// une image au fond transparent, montrée entière : posée sur la couleur du fond
const POSES = new Map();
function surFond(F, c) { const k = F.id + c; if (POSES.has(k)) return POSES.get(k); const m = Math.max(F.w, F.h) * 0.08, o = toile(F.w + 2 * m, F.h + (F.bas ? m : 2 * m)), x = o.getContext("2d"); x.fillStyle = c || "#101116"; x.fillRect(0, 0, o.width, o.height); x.drawImage(F.c, m, m); if (POSES.size > 6) POSES.clear(); POSES.set(k, o); return o; }

// ---------- le fichier modifiable : les réglages et les images d'origine, pour reprendre l'affiche ailleurs ----------
const CLES = { modele: "t", police: "t", amb: "t", kv: "t", decor: "t", titre: "t", sous: "t", accroche: "t", credits: "t", signe: "t", fond: "c", vif: "c", img: "n", figT: "n", figX: "n", figY: "n", vie: "n", decorChoisi: "n", fondImg: "n", fondX: "n", entier: "n", creditI: "t", creditL: "t", creditF: "t", tome: "t", coupe: "n", sans: "n", mv: "t", tv: "t", fixe: "n", tirage: "n", grain: "n", logo: "n", logoT: "n", logoTeinte: "n", lImg: "n", lT: "n", lX: "n", lY: "n" };
const propre = (r) => Object.fromEntries(Object.entries(CLES).filter(([k, t]) => (t === "t" ? typeof r?.[k] === "string" && r[k].length < 200 : t === "c" ? /^#[0-9a-f]{6}$/i.test(r?.[k] || "") : Number.isFinite(r?.[k]))).map(([k]) => [k, r[k]]));
export const enFichier = (a, o, sources) => new Blob([JSON.stringify({ nx: "affiche", version: 1, oeuvre: { titre: o.titre || "", sous: o.sous || "", accroche: o.accroche || "", genre: o.genre || "", credits: o.credits || "", signe: o.signe || "" }, reglages: propre(a), sources })], { type: "application/json" });
export async function lireFichier(f) {
  if (f.size > 14e6) return null; let d; try { d = JSON.parse(await f.text()); } catch (_) { return null; } if (d?.nx !== "affiche") return null;
  const a = propre(d.reglages); if (!MODELES[a.modele] || a.modele === "derriere" || !a.fond) return null; if (!POLICES.some((p) => p.id === a.police)) a.police = "dela"; if (a.decor && !decorSrc(a.decor)) a.decor = "";
  const sources = (Array.isArray(d.sources) ? d.sources : []).filter((s) => typeof s === "string" && /^data:image\/(png|jpeg|webp);base64,[\w+/=]+$/.test(s)).slice(0, 8);
  return { a, sources, oeuvre: Object.fromEntries(["sous", "accroche", "genre", "credits", "signe"].map((k) => [k, typeof d.oeuvre?.[k] === "string" ? d.oeuvre[k].slice(0, 200) : ""])) };
}
// enregistrer sur l'appareil : le partage du téléphone d'abord (il propose « Enregistrer l'image »), sinon un téléchargement
export async function surAppareil(b, nom) {
  if (window.claude?.use) { const d = await Promise.race([window.claude.use("downloads").catch(() => null), new Promise((r) => setTimeout(r, 4000))]); if (!d) return false; await d.save({ filename: nom, data: b }); return true; }
  const f = new File([b], nom, { type: b.type }); if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return true; } catch (e) { if (e?.name === "AbortError") return null; } }
  const l = document.createElement("a"); l.href = URL.createObjectURL(b); l.download = nom; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(l.href), 3e4); return true;
}

const SEULS = ["orbite", "contrejour", "billet", "livre", "coupe", "signe"]; // ceux qui ouvrent la liste sans image
// Tous les modèles, toujours (29 déc., Brichel : « des modèles ont totalement disparu »). Entière ou détourée, c'est l'image qui change :
// les modèles restent les mêmes, dans le même ordre. Sans image, il reste ceux qui tiennent avec le titre seul.
export const GROUPES = [["entier", "Image entière"], ["detoure", "Image détourée"], ["sans", "Sans image"]];
export const groupeDe = (a) => (a.sans ? "sans" : a.entier ? "entier" : "detoure");
export function modeles(coul, g, n = 1) {
  const avec = g !== "sans", faux = { titre: "x", signe: "", tous: n > 1 && avec ? Array(n).fill({}) : null, photo: avec ? {} : null, fig: avec ? {} : null };
  const ok = ORDRE.filter((m) => MODELES[m].ok(faux)), p = avec ? [] : SEULS;
  return [...p, ...ok.filter((m) => !p.includes(m))].map((m) => { const s = stylesDe(m, coul)[0]; return { cle: m, nom: MODELES[m].nom, a: { modele: m, fond: s.fond, vif: s.vif, police: s.police, decor: s.decor, tirage: MODELES[m].dabord } }; });
}

const blobUrl = (b) => new Promise((ok, non) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = non; r.readAsDataURL(b); });
export function enImage(S, f, t = FIXE) { const c = toile(f.w, f.h), av = [CAM.x, CAM.y]; CAM.x = CAM.y = 0; try { peindre(c.getContext("2d"), f.w, f.h, { ...S, kv: "", tv: "", mv: S.mv === "non" ? "non" : "" }, t); } finally { [CAM.x, CAM.y] = av; }
  return new Promise((ok, non) => c.toBlob((b) => (b ? blobUrl(b).then(ok, non) : non(new Error("image"))), "image/jpeg", 0.88)); }
// les images d'origine, gardées avec l'affiche pour la retoucher (la transparence est conservée)
export async function origines(srcs, iFond = -1, iGrand = -1, iLarge = -1) { const out = []; for (const [n, s] of srcs.slice(0, 8).entries()) { const L = await lue(s); if (!L) continue; const i = L.im, k = Math.min(1, (n === iFond || n === iGrand || n === iLarge ? 1600 : 1100) / Math.max(i.naturalWidth, i.naturalHeight)), c = toile(i.naturalWidth * k, i.naturalHeight * k); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); let u = c.toDataURL("image/webp", 0.86); if (!u.startsWith("data:image/webp")) u = L.photo ? c.toDataURL("image/jpeg", 0.88) : u; out.push(u); } return out; }

// ---------- le film : fabriqué ici, image par image, sans bloquer la Station ----------
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
async function codec(w, h, debit) {
  if (!window.VideoEncoder || !window.VideoFrame) return null;
  for (const [c, m] of [["avc1.640028", "avc"], ["avc1.4d0028", "avc"], ["avc1.42e028", "avc"], ["avc1.42e01f", "avc"], ["vp09.00.40.08", "vp9"]]) {
    const cfg = { codec: c, width: w, height: h, bitrate: debit, framerate: 30, ...(m === "avc" ? { avc: { format: "avc" } } : {}) };
    try { if ((await window.VideoEncoder.isConfigSupported(cfg)).supported) return { cfg, m }; } catch (_) { /* au suivant */ }
  }
  return null;
}
export async function enFilm(S, { w, h, debit, t0 = 0, tours = 1 }, prog = () => {}, arret = () => false) {
  const D = TOUR * tours, N = D * 30, c = toile(w, h), x = c.getContext("2d", { alpha: false }), cod = await codec(w, h, debit);
  const peins = (t) => { const av = [CAM.x, CAM.y]; CAM.x = CAM.y = 0; try { peindre(x, w, h, S, t); } finally { [CAM.x, CAM.y] = av; } };
  if (cod) {
    const M = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: cod.m, width: w, height: h, frameRate: 30 }, fastStart: "in-memory" }); let err = null;
    const E = new window.VideoEncoder({ output: (k, m) => M.addVideoChunk(k, m), error: (e) => { err = e; } }); E.configure(cod.cfg);
    try {
      for (let i = 0; i < N; i++) { if (arret()) return null; if (err) throw err; peins(t0 + i / 30); const v = new window.VideoFrame(c, { timestamp: Math.round((i * 1e6) / 30), duration: Math.round(1e6 / 30) }); E.encode(v, { keyFrame: i % 120 === 0 }); v.close(); prog((i + 1) / N); while (E.encodeQueueSize > 4 && !err) await pause(4); await pause(0); }
      await E.flush(); if (err) throw err; M.finalize(); return new Blob([M.target.buffer], { type: "video/mp4" });
    } finally { try { E.close(); } catch (_) { /* déjà fermé */ } }
  }
  // pas d'encodeur : on filme l'affiche en direct, le temps qu'elle dure
  if (!window.MediaRecorder || !c.captureStream) throw new Error("video");
  const mime = ["video/mp4", "video/webm;codecs=vp9", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m)); if (!mime) throw new Error("video");
  peins(t0); const R = new MediaRecorder(c.captureStream(30), { mimeType: mime, videoBitsPerSecond: debit }), P = []; R.ondataavailable = (e) => e.data.size && P.push(e.data); const fin = new Promise((r) => { R.onstop = r; }); R.start(); const d = performance.now(); let stop = false;
  await new Promise((r) => { const tour = () => { const t = (performance.now() - d) / 1000; if (arret()) { stop = true; r(); return; } if (t >= D) { r(); return; } peins(t0 + t); prog(t / D); requestAnimationFrame(tour); }; tour(); });
  R.stop(); await fin; return stop ? null : new Blob(P, { type: mime.split(";")[0] });
}
