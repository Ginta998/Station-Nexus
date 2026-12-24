// Mes musiques à moi : les ajouter à un album privé, ou en créer un. Les fichiers partent sur le serveur (ou R2), jamais dans le code.
// La liste vit dans les réglages de la Station : albums_meta[clé] = { cover, pistes, et pour un album à soi : prive, title, by }.
import { api, getSettings, updateSettings, uploadJournalImage } from "@/lib/api";
import { loadMusicStatus, syncAlbumsMeta } from "@/lib/albums";
import { etiquette, dureeDe } from "@/lib/mp3";

const slug = (s) => String(s || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
const hasard = (n) => { const a = "abcdefghijkmnpqrstuvwxyz23456789"; return [...crypto.getRandomValues(new Uint8Array(n))].map((x) => a[x % a.length]).join(""); };
export const estMp3 = (f) => /\.mp3$/i.test(f.name) || /^audio\/(mpeg|mp3)$/.test(f.type);
const MAX = 40 * 1024 * 1024;
let file = Promise.resolve(); // un enregistrement à la fois : deux ajouts ne s'écrasent jamais
const ecrire = (fn) => { const t = file.then(async () => { const s = await getSettings(); const meta = { ...(s.albums_meta || {}) }; fn(meta); await updateSettings({ ...s, albums_meta: meta }); syncAlbumsMeta(meta); }); file = t.catch(() => {}); return t; };

export async function ajouterMusiques(liste, cle, onProg) {
  const tous = [...liste], bons = tous.filter((f) => estMp3(f) && f.size > 0 && f.size <= MAX); const refuses = tous.length - bons.length;
  if (!bons.length) return { n: 0, refuses, echecs: 0, cle };
  const neuf = !cle; const dossier = cle && cle.startsWith("perso-") ? cle : neuf ? "perso-" + hasard(12) : "perso-" + hasard(12); const k = cle || dossier;
  const pistes = []; let image = null, artiste = "", album = "", echecs = 0;
  for (const [i, f] of bons.entries()) {
    onProg?.(i + 1, bons.length);
    const e = await etiquette(f); const nom = f.name.replace(/\.[^.]+$/, "").replace(/^\d{1,3}[\s._-]+/, "").replace(/_/g, " ").trim();
    const title = e.titre || nom || "Sans titre"; const cible = `${dossier}/${hasard(4)}-${slug(title) || "titre"}.mp3`;
    const fd = new FormData(); fd.append("key", cible); fd.append("file", f, "titre.mp3");
    try { await api.post("/music/upload", fd, { timeout: 300000 }); } catch (_) { echecs++; continue; }
    pistes.push({ title: title.slice(0, 120), by: e.artiste, file: cible, dur: await dureeDe(f) }); image = image || e.image; artiste = artiste || e.artiste; album = album || e.album;
  }
  if (!pistes.length) return { n: 0, refuses, echecs, cle: k };
  let cover = ""; if (image) { try { cover = (await uploadJournalImage(image)).url || ""; } catch (_) { /* sans pochette : un décor de la Station */ } }
  await ecrire((m) => { const a = { ...(m[k] || {}) }; if (neuf) Object.assign(a, { prive: true, title: album || "Mes musiques", by: artiste }); a.pistes = [...(a.pistes || []), ...pistes]; if (!a.cover && cover) a.cover = cover; m[k] = a; });
  await loadMusicStatus(true);
  return { n: pistes.length, refuses, echecs, cle: k };
}
export const renommerAlbum = (k, title) => ecrire((m) => { m[k] = { ...(m[k] || {}), title: title.trim().slice(0, 80) || "Mes musiques" }; });
export const renommerTitre = (k, f, title) => ecrire((m) => { m[k] = { ...m[k], pistes: (m[k]?.pistes || []).map((t) => (t.file === f ? { ...t, title: title.trim().slice(0, 120) || t.title } : t)) }; });
const effacer = (f) => api.delete("/music/file/" + f).catch(() => {});
export const retirerTitre = async (k, f) => { await ecrire((m) => { m[k] = { ...m[k], pistes: (m[k]?.pistes || []).filter((t) => t.file !== f) }; }); effacer(f); };
export const supprimerAlbum = async (k) => { let l = []; await ecrire((m) => { l = m[k]?.pistes || []; delete m[k]; }); l.forEach((t) => effacer(t.file)); };
