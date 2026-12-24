// Des vignettes légères faites sur l'appareil : une image de 2000 px pèse 10 Mo une fois ouverte, un mur en montre trente.
// Chacune est réduite une fois, gardée (Cache Storage), puis relue telle quelle. { u, r } : l'adresse et le format (largeur / hauteur).
const memo = new Map(); const NOM = "nx-vignettes-1"; let enCours = 0; const file = [];
const tour = () => { while (enCours < 3 && file.length) { enCours++; const f = file.shift(); f().finally(() => { enCours--; tour(); }); } };
const cache = () => { try { return window.caches ? caches.open(NOM).catch(() => null) : Promise.resolve(null); } catch (_) { return Promise.resolve(null); } };
const mesure = (u) => new Promise((ok) => { const im = new Image(); im.decoding = "async"; im.onload = () => ok(im); im.onerror = () => ok(null); im.src = u; });
async function faire(src, max) {
  const cle = `/nx-vignette/${max}/${encodeURIComponent(src).slice(-1500)}`; const garde = /^(data|blob):/.test(src) ? null : await cache();
  try { const v = await garde?.match(cle); if (v) { const u = URL.createObjectURL(await v.blob()); const im = await mesure(u); if (im) return { u, r: im.naturalWidth / im.naturalHeight || 1 }; } } catch (_) { /* on la refait */ }
  const im = await mesure(src); if (!im || !im.naturalWidth) return null; const r = im.naturalWidth / im.naturalHeight;
  const k = Math.min(1, max / Math.min(im.naturalWidth, im.naturalHeight)); if (k > 0.8) return { u: src, r };
  try { const c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, c.width, c.height);
    const b = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.84)); c.width = c.height = 0; if (!b) return { u: src, r };
    try { await garde?.put(cle, new Response(b, { headers: { "Content-Type": "image/jpeg" } })); } catch (_) { /* pas de place : seulement en mémoire */ }
    return { u: URL.createObjectURL(b), r };
  } catch (_) { return { u: src, r }; } // une image d'ailleurs qui ne se laisse pas copier : l'originale
}
export function vignette(src, max = 360) { const k = max + "|" + src; if (!memo.has(k)) memo.set(k, new Promise((ok) => { file.push(() => faire(src, max).catch(() => null).then((v) => { if (!v) memo.delete(k); ok(v); })); tour(); })); return memo.get(k); }
