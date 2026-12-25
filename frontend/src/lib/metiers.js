// Ce qu'un artiste peut proposer, par métier. Des idées de noms pour démarrer, jamais de prix ni de texte inventé : tout se change.
export const METIERS = [
  ["dessin", "Dessin", "estampe-018", ["Une illustration", "Un personnage", "Une couverture", "Une planche de BD"]],
  ["musique", "Musique", "nocturne-100", ["Une chanson", "Une musique de film", "Un instrumental", "Un mixage"]],
  ["voix", "Voix", "nocturne-018", ["Une voix off", "Un doublage", "Une lecture"]],
  ["ecriture", "Écriture", "nostalgie-001", ["Un scénario", "Une relecture", "Un texte de chanson", "Une traduction"]],
  ["video", "Vidéo", "licinio-06", ["Un montage", "Un clip", "Une bande-annonce", "Un court métrage"]],
  ["photo", "Photo", "nuages-rose", ["Une séance photo", "Des retouches"]],
  ["design", "Design", "vienne-005", ["Une affiche", "Un logo", "Une pochette", "Une maquette de livre"]],
  ["jeu", "Jeu et animation", "licinio-35", ["Une animation", "Un décor", "Un jeu"]],
  ["scene", "Scène", "vienne-013", ["Un concert", "Un spectacle", "Une présentation"]],
  ["cours", "Cours et conseils", "nostalgie-030", ["Un cours", "Un atelier", "Un avis sur un projet"]],
  ["autre", "Autre chose", "estampe-006", []],
];
export const decorDe = (g) => (METIERS.find((m) => m[0] === g) || METIERS[METIERS.length - 1])[2];
export const PRIX = [["fixe", "Prix fixe"], ["des", "À partir de"], ["parler", "Vous en parlez"]];
export const prixDe = (o) => { const n = Number(o?.montant) || 0; if (o?.prix_type === "parler" || !n) return "Prix à voir ensemble"; const t = n.toLocaleString("fr-FR", { maximumFractionDigits: 2 }) + " €"; return o.prix_type === "des" ? `À partir de ${t}` : t; };
