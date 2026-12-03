// Favicon de base : le lapin Stationexus (crème sur bleu), puis ses autres couleurs.
// Les images sont dans le paquet du site (src/assets/favicons) : elles s'affichent partout, même dans l'aperçu
const ctx = require.context("@/assets/favicons", false, /\.webp$/);
const ICON = (k) => { try { const m = ctx(`./${k}.webp`); return m.default || m; } catch (_) { return ""; } };
export const DEFAULT_FAVICON = ICON("stationexus");

export const FAVICONS = [
  { key: "stationexus", label: "Stationexus", hint: "Le lapin crème sur bleu — l'icône de base" },
  { key: "stx-creme", label: "Crème", hint: "Le lapin bleu sur crème" },
  { key: "stx-anthracite", label: "Anthracite", hint: "Le lapin bleu-vert sur anthracite" },
  { key: "stx-serigraphie", label: "Sérigraphie", hint: "Le lapin bleu sur crème, impression décalée" },
  { key: "stx-pinceau", label: "Pinceau", hint: "Crème sur bleu, trait au pinceau" },
  { key: "stx-pinceau-creme", label: "Pinceau crème", hint: "Bleu sur crème, trait au pinceau" },
  { key: "stx-clin", label: "Clin d'œil", hint: "Crème sur bleu, il fait un clin d'œil" },
  { key: "stx-etoiles", label: "Étoiles", hint: "Bleu sur crème, des étoiles dans les yeux" },
  { key: "stx-cool", label: "Cool", hint: "Anthracite, l'air cool" },
  { key: "stx-nuit", label: "Nuit", hint: "Crème sur bleu nuit" },
  { key: "stx-rouge", label: "Rouge", hint: "Crème sur rouge, il sourit" },
  { key: "stx-sakura", label: "Sakura", hint: "Bleu sur rose cerisier" },
  { key: "stx-noir-blanc", label: "Noir & blanc", hint: "Blanc sur noir, sans couleur" },
  { key: "stx-blanc-noir", label: "Blanc & noir", hint: "Noir sur blanc, sans couleur" },
  { key: "stx-noir-rouge", label: "Noir & rouge", hint: "Blanc sur noir, visière rouge" },
  { key: "stx-blanc", label: "Blanc", hint: "Noir sur blanc, oreilles rouges" },
  { key: "stx-blanc-rouge", label: "Blanc & rouge", hint: "Rouge sur blanc, il sourit" },
  { key: "stx-rouge-noir", label: "Rouge & noir", hint: "Noir sur rouge, l'air décidé" },
  { key: "stx-encre", label: "Encre", hint: "Encre noire au pinceau sur papier blanc" },
  { key: "stx-tampon", label: "Tampon", hint: "Rouge sur crème, comme un sceau imprimé" },
  { key: "stx-or", label: "Or", hint: "Or sur noir, l'air cool" },
  { key: "stx-menthe", label: "Menthe", hint: "Vert sapin sur menthe, il rit" },
  { key: "stx-lavande", label: "Lavande", hint: "Violet sur lavande, il somnole" },
  { key: "stx-soleil", label: "Soleil", hint: "Crème sur orange, émerveillé" },
].map((f) => ({ ...f, src: ICON(f.key), base: f.key === "stationexus" }));

export const faviconPng = (src, size = 512) => new Promise((res, rej) => {
  const img = new Image(); img.onerror = rej;
  img.onload = () => { const c = document.createElement("canvas"); c.width = c.height = size; c.getContext("2d").drawImage(img, 0, 0, size, size); res(c.toDataURL("image/png")); };
  img.src = src;
});
