import { mediaUrl } from "@/lib/api";
// une image (fichier ou adresse) en données, réduite ; la transparence est gardée. null si elle ne se laisse pas relire.
export const enDonnees = (x, max = 1400) => new Promise((ok) => {
  const f = typeof x !== "string", u = f ? URL.createObjectURL(x) : mediaUrl(x), im = new Image(), fin = (v) => { if (f) URL.revokeObjectURL(u); ok(v); };
  if (/^https?:/.test(u) && !u.startsWith(window.location.origin)) im.crossOrigin = "anonymous";
  im.onerror = () => fin(null);
  im.onload = () => { try { const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0, c.width, c.height);
    const D = g.getImageData(0, 0, c.width, c.height).data; let alpha = false; for (let i = 3; i < D.length; i += 4 * 37) if (D[i] < 250) { alpha = true; break; }
    fin(alpha ? c.toDataURL("image/webp", 0.88) : c.toDataURL("image/jpeg", 0.88)); } catch (_) { fin(null); } };
  im.src = u;
});
