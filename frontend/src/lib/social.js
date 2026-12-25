export const DEFAULT_WELCOME_MESSAGES = [
  "{salut} {name} ! Contente de te revoir.",
  "Te revoilà, {name} ! La Station t'attendait.",
  "{salut} {name} ! Prêt·e pour une nouvelle histoire ?",
  "Ravie de te retrouver, {name} 🐰",
  "Bon retour à bord, {name} !",
]

// « Bonjour » ou « Bonsoir » selon l'heure
export const salut = (d = new Date()) => (d.getHours() >= 18 || d.getHours() < 5 ? "Bonsoir" : "Bonjour");

