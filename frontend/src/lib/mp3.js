// Lire l'étiquette d'un MP3 (ID3v2) : titre, artiste, album et pochette. Tout se passe sur l'appareil.
const texte = (b) => { const enc = b[0]; const d = b.subarray(1); const nom = enc === 1 ? (d[0] === 0xfe ? "utf-16be" : "utf-16le") : enc === 2 ? "utf-16be" : enc === 3 ? "utf-8" : "windows-1252";
  try { return new TextDecoder(nom).decode(d).replace(/^\uFEFF/, "").split("\0")[0].trim(); } catch (_) { return ""; } };
export async function etiquette(file) {
  const out = { titre: "", artiste: "", album: "", image: null };
  try {
    const h = new Uint8Array(await file.slice(0, 10).arrayBuffer()); if (h[0] !== 0x49 || h[1] !== 0x44 || h[2] !== 0x33) return out;
    const v = h[3], sync = (b, i) => ((b[i] & 127) << 21) | ((b[i + 1] & 127) << 14) | ((b[i + 2] & 127) << 7) | (b[i + 3] & 127), plein = (b, i) => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;
    const n = Math.min(sync(h, 6), 12e6); let b = new Uint8Array(await file.slice(10, 10 + n).arrayBuffer());
    if (h[5] & 0x80 && v < 4) { const r = []; for (let i = 0; i < b.length; i++) { r.push(b[i]); if (b[i] === 255 && b[i + 1] === 0) i++; } b = new Uint8Array(r); }
    let p = h[5] & 0x40 ? (v === 4 ? sync(b, 0) : plein(b, 0) + 4) : 0; const vieux = v === 2, T = vieux ? { TT2: "titre", TP1: "artiste", TAL: "album" } : { TIT2: "titre", TPE1: "artiste", TALB: "album" };
    while (p + (vieux ? 6 : 10) < b.length && b[p]) {
      const id = String.fromCharCode(...b.subarray(p, p + (vieux ? 3 : 4))); const t = vieux ? (b[p + 3] << 16) | (b[p + 4] << 8) | b[p + 5] : v === 4 ? sync(b, p + 4) : plein(b, p + 4); p += vieux ? 6 : 10;
      if (!t || p + t > b.length) break; const d = b.subarray(p, p + t); p += t;
      if (T[id]) out[T[id]] = texte(d).slice(0, 120);
      else if ((id === "APIC" || id === "PIC") && !out.image) { let i = 1, mime = "";
        if (vieux) { mime = String.fromCharCode(...d.subarray(1, 4)) === "PNG" ? "image/png" : "image/jpeg"; i = 4; } else { while (i < d.length && d[i]) mime += String.fromCharCode(d[i++]); i++; }
        i++; if (d[0] === 1 || d[0] === 2) { while (i + 1 < d.length && (d[i] || d[i + 1])) i += 2; i += 2; } else { while (i < d.length && d[i]) i++; i++; }
        const img = d.slice(i); if (img.length > 200) { const png = img[0] === 0x89; if (png || img[0] === 0xff) out.image = new File([img], png ? "pochette.png" : "pochette.jpg", { type: png ? "image/png" : "image/jpeg" }); } }
    }
  } catch (_) { /* étiquette illisible : le nom du fichier suffit */ }
  return out;
}
export const dureeDe = (file) => new Promise((ok) => { const u = URL.createObjectURL(file), a = new Audio(); const fin = (d) => { clearTimeout(t); URL.revokeObjectURL(u); a.removeAttribute("src"); ok(Number.isFinite(d) ? Math.round(d) : 0); };
  const t = setTimeout(() => fin(0), 6000); a.preload = "metadata"; a.onloadedmetadata = () => fin(a.duration); a.onerror = () => fin(0); a.src = u; });
