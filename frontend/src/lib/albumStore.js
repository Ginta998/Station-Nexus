import { useSyncExternalStore } from "react";
import { trackLink, api, API } from "@/lib/api";

// La musique d'un album, pour toute la Station : un seul lecteur, qui continue quand on change de page.
// Le grand lecteur (AlbumPlayer) et le mini-lecteur lisent le même état. Deux éléments audio : celui qui joue,
// et le suivant, préparé à l'avance pour qu'il n'y ait presque pas de blanc entre deux titres.
let S = { item: null, cover: null, accent: null, cur: -1, playing: false, t: 0, d: 0, mode: null, full: false, fin: false, err: "" };
const subs = new Set();
const emit = () => subs.forEach((f) => f());
const set = (p) => { S = { ...S, ...p }; emit(); };
export const useAlbum = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => S);
export const albumState = () => S;

let A = null; let k = 0; // A[k] joue, A[1-k] prépare le suivant
const pret = { i: -1, r: null }; // le titre préparé
let reqSeq = 0;
function audios() {
  if (A) return A;
  A = [new Audio(), new Audio()];
  A.forEach((a) => {
    a.preload = "auto";
    const me = () => a === A[k];
    a.addEventListener("timeupdate", () => { if (me()) set({ t: a.currentTime || 0, d: isFinite(a.duration) ? a.duration : S.d }); });
    a.addEventListener("loadedmetadata", () => { if (me() && isFinite(a.duration)) set({ d: a.duration }); });
    a.addEventListener("play", () => { if (me()) set({ playing: true }); });
    a.addEventListener("pause", () => { if (me()) set({ playing: false }); });
    a.addEventListener("ended", () => { if (!me()) return; if (S.mode && !S.mode.entier) set({ fin: true, playing: false }); else suivant(1); });
  });
  // une autre musique de la Station prend la main : l'album se met en pause
  window.addEventListener("nx-album-pause", () => { A && A[k].pause(); });
  if ("mediaSession" in navigator) {
    try {
      navigator.mediaSession.setActionHandler("nexttrack", () => suivant(1));
      navigator.mediaSession.setActionHandler("previoustrack", () => suivant(-1));
      navigator.mediaSession.setActionHandler("play", () => A[k].play().catch(() => {}));
      navigator.mediaSession.setActionHandler("pause", () => A[k].pause());
    } catch (_) { /* rien */ }
  }
  return A;
}
const tracksOf = () => (S.item?.tracks || []).filter((t) => t.title || t.has_audio);
const prochain = (i, sens = 1) => { const L = tracksOf(); for (let j = i + sens; j >= 0 && j < L.length; j += sens) if (L[j].has_audio) return j; return -1; };

// préparer le titre suivant (le lien est éphémère et le serveur ne garde rien en cache : on le charge dans l'autre élément)
async function preparer(i) {
  const L = tracksOf(); const x = L[i]; if (!x || !S.item) return;
  try {
    const r = await trackLink(S.item.id, x.id);
    if (prochain(S.cur) !== i) return;
    const b = audios()[1 - k]; b.src = r.url; b.load(); pret.i = i; pret.r = r;
  } catch (_) { pret.i = -1; }
}

export async function jouer(i) {
  const L = tracksOf(); const x = L[i]; if (!x || !S.item) return;
  if (!x.has_audio) { set({ err: "Ce titre n'a pas encore de son." }); return; }
  const seq = ++reqSeq; audios();
  set({ cur: i, fin: false, t: 0, d: x.duration || 0, err: "" });
  try {
    let r;
    if (pret.i === i && pret.r) { A[k].pause(); k = 1 - k; r = pret.r; } // le suivant était prêt : on bascule
    else { r = await trackLink(S.item.id, x.id); if (seq !== reqSeq) return; A[k].pause(); A[k].src = r.url; }
    pret.i = -1; pret.r = null;
    set({ mode: r }); window.dispatchEvent(new Event("nx-album-joue"));
    await A[k].play();
    if ("mediaSession" in navigator) {
      try { navigator.mediaSession.metadata = new window.MediaMetadata({ title: x.title, artist: S.item.artiste || "", album: S.item.title, artwork: S.cover ? [{ src: S.cover }] : [] }); } catch (_) { /* rien */ }
    }
    const n = prochain(i); if (n >= 0 && r.entier) preparer(n);
  } catch (e) { if (seq === reqSeq) set({ err: e?.response?.data?.detail || "Ce titre ne se lance pas pour l'instant.", playing: false }); }
}
export function suivant(sens = 1) { const n = prochain(S.cur, sens); if (n >= 0) jouer(n); else set({ playing: false }); }
export function basculer() { audios(); if (S.cur < 0) return suivant(1); const a = A[k]; if (a.paused) a.play().catch(() => {}); else a.pause(); }
export function chercher(ratio) { const a = audios()[k]; if (a && S.d) a.currentTime = Math.max(0, Math.min(S.d, ratio * S.d)); }
export function finVue() { set({ fin: false }); }
// ouvrir un album (le grand lecteur) ; si c'est déjà lui qui joue, on garde la lecture
export function ouvrir(item, cover, accent) {
  if (S.item?.id === item.id) set({ item: { ...S.item, ...item }, cover: cover || S.cover, accent: accent || S.accent, full: true });
  else { if (A) { A[k].pause(); A[1 - k].removeAttribute("src"); } pret.i = -1; set({ item, cover, accent, cur: -1, playing: false, t: 0, d: 0, mode: null, fin: false, full: true, err: "" }); }
}
export const reduire = () => set({ full: false });
export const agrandir = () => set({ full: true });
export function arreter() { if (A) { A.forEach((a) => { a.pause(); a.removeAttribute("src"); }); } pret.i = -1; set({ item: null, cur: -1, playing: false, full: false, mode: null, fin: false }); }
// télécharger un titre acheté
export async function telecharger(cid, tid) {
  const r = await api.post(`/creations/${cid}/tracks/${tid}/download`).then((x) => x.data);
  const url = /^(blob|data):/.test(r.url) ? r.url : `${API}${r.url.replace(/^\/api/, "")}`;
  const a = document.createElement("a"); a.href = url; a.rel = "noopener"; a.download = ""; document.body.appendChild(a); a.click(); a.remove();
}
// la fiche a changé (un achat, un enregistrement) : le lecteur garde la lecture, avec les nouvelles données
export function majItem(item) { if (S.item?.id === item?.id) set({ item: { ...S.item, ...item } }); }
