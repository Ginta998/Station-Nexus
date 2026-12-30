import { useEffect, useState } from "react";

// La couleur d'une image (moyenne des pixels assez vifs), pour teinter le fond autour d'un jeu, comme une ludothèque de console.
// Une image d'un autre site qui refuse la lecture renvoie simplement « rien » (on garde la couleur de la console).
const memo = new Map(); const sues = new Map(); // déjà calculée : posée tout de suite, sans changement de teinte
export function couleurDe(url) {
  if (!url) return Promise.resolve("");
  if (memo.has(url)) return memo.get(url);
  const p = new Promise((res) => {
    const im = new Image(); im.crossOrigin = "anonymous";
    im.onload = () => { try { const c = document.createElement("canvas"); c.width = c.height = 24; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data;
      let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4) { const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]); if (mx < 40 || mx - mn < 25) continue; r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
      res(n ? `rgb(${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)})` : ""); } catch (_) { res(""); } };
    im.onerror = () => res(""); im.src = url;
  });
  memo.set(url, p); p.then((v) => sues.set(url, v)); return p;
}
export function useCouleur(url) { const [c, setC] = useState(() => sues.get(url) || ""); useEffect(() => { let ok = true; couleurDe(url).then((v) => ok && setC(v)); return () => { ok = false; }; }, [url]); return c; }
