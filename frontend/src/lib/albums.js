import M from "@/data/albums.json";
import { api, API } from "@/lib/api";
import { decorOf } from "@/lib/decors";

// Les albums de la Station (data/albums.json : titres, durées, crédits, thèmes liés).
// Les fichiers sont dans Cloudflare R2, privés : le serveur signe des liens d'écoute temporaires (/api/music/urls).
// Une ambiance de la Station peut être un album : son identifiant est « album:<clé> ».
// les albums privés (musiques de menu des consoles…) : seulement pour l'admin de la Station ; jamais proposés ailleurs
export const ALBUMS = M.albums.filter((a) => !a.prive);
export const ALBUMS_TOUS = M.albums;
export const AMBIANCES = M.ambiances;
export const AMBIANCE_CREDIT = M.ambiance_credit;
const COVERS = {};
try { const ctx = require.context("../assets/albums", false, /\.webp$/); ctx.keys().forEach((k) => { COVERS[k.replace(/^\.\/|\.webp$/g, "")] = ctx(k); }); } catch (_) { /* rien */ }
// Pochette choisie par l'admin (Paramètres › Son) : un décor de la Station, la pochette d'un autre album, ou une image à lui
let META = {};
export const syncAlbumsMeta = (m) => { if (m && m !== META) META = m; };
export const albumCoverChoice = (k) => META[k]?.cover || "";
export const resolveCover = (v) => (!v ? "" : v.startsWith("decor:") ? decorOf(v.slice(6))?.full || "" : v.startsWith("album:") ? COVERS[v.slice(6)] || "" : v);
export const defaultCover = (k) => COVERS[k] || "";
export const albumCover = (a) => (a ? resolveCover(META[a.key]?.cover) || COVERS[a.key] || "" : "");
export const albumOf = (k) => ALBUMS_TOUS.find((a) => a.key === k) || null;
export const isAlbumId = (id) => typeof id === "string" && id.startsWith("album:");
export const albumKeyOf = (id) => (isAlbumId(id) ? id.slice(6) : "");
// L'album d'un thème : celui que l'admin a choisi dans l'éditeur (ambience_id « album:<clé> », « - » = aucun), sinon le lien d'origine
export const defaultAlbumForTheme = (themeKey) => ALBUMS.find((a) => a.themes.includes(themeKey))?.key || "";
export const albumForTheme = (themeKey, def) => { const id = def?.ambience_id || ""; if (id === "-") return ""; if (isAlbumId(id)) return albumKeyOf(id); return id ? "" : defaultAlbumForTheme(themeKey); };
export const fmtDur = (s) => { s = Math.round(s || 0); const h = Math.floor(s / 3600); const m = Math.floor((s % 3600) / 60); return h ? `${h} h ${String(m).padStart(2, "0")}` : `${m} min`; };

// Le stockage est-il branché ? (sinon on n'affiche pas les albums, on ne lance rien)
// Où sont les fichiers : sur R2 (tout l'album est là) ou sur le serveur (seulement les morceaux importés).
// Rien n'est jamais dans le code : l'admin importe ses albums dans Paramètres › Son › Albums.
const avail = { r2: false, files: new Set(), loaded: false };
let st = null;
export const loadMusicStatus = (force = false) => {
  if (force) st = null;
  return (st ??= api.get("/music/status").then((r) => { avail.r2 = !!r.data?.r2 || !!r.data?.configured; avail.files = new Set(r.data?.files || []); avail.loaded = true; window.dispatchEvent(new Event("nx-music-status")); return avail; }).catch(() => avail));
};
export const r2Ready = () => loadMusicStatus().then((a) => a.r2);
export const hasTrack = (file) => avail.r2 || avail.files.has(file);
export const albumAvail = (a) => !!a && (avail.r2 || a.tracks.some((t) => avail.files.has(t.file)));
export const playable = async (a) => { await loadMusicStatus(); return albumAvail(a); };
export const musicReady = async () => { await loadMusicStatus(); return avail.r2 || avail.files.size > 0; };
export const musicStatus = () => avail;
const absUrl = (u) => (u.startsWith("/api/") ? API + u.slice(4) : u);

// Liens signés, gardés tant qu'ils valent encore plus de 10 minutes ; on en demande plusieurs d'un coup
const urls = new Map();
export async function trackUrls(files) {
  const now = Date.now(); const miss = files.filter((f) => !(urls.get(f)?.exp > now + 600000));
  if (miss.length) {
    const r = await api.post("/music/urls", { files: miss.slice(0, 80) });
    const ttl = (r.data?.ttl || 3600) * 1000;
    Object.entries(r.data?.urls || {}).forEach(([f, u]) => urls.set(f, { u: absUrl(u), exp: now + ttl }));
  }
  return files.map((f) => urls.get(f)?.u || "");
}
export const trackUrl = async (file, also = []) => (await trackUrls([file, ...also]))[0];

// Towball's Crossing : un morceau pour chaque heure ; on commence par celui de l'heure qu'il est
const HOURS = { Midnight: 0, Noon: 12 };
export function hourTrack(a, d = new Date()) {
  if (a?.key !== "towball") return -1;
  const h = d.getHours();
  return a.tracks.findIndex((t) => { const m = /^(\d+)(am|pm)$/.exec(t.title); const v = m ? (+m[1] % 12) + (m[2] === "pm" ? 12 : 0) : HOURS[t.title]; return v === h; });
}
const LS = (k) => "nx-album-i:" + k;
export const albumPos = (k) => { try { return Math.max(0, +localStorage.getItem(LS(k)) || 0); } catch (_) { return 0; } };
export const setAlbumPos = (k, i) => { try { localStorage.setItem(LS(k), String(i)); } catch (_) {} };
