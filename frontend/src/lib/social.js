export const DEFAULT_WELCOME_MESSAGES = [
  "{salut} {name} ! Contente de te revoir.",
  "Te revoilà, {name} ! La Station t'attendait.",
  "{salut} {name} ! Prêt·e pour une nouvelle histoire ?",
  "Ravie de te retrouver, {name} 🐰",
  "Bon retour à bord, {name} !",
]

const ANON_HELLO = ["{salut} ! Bienvenue à bord de la Station 🐰", "{salut} ! Fais comme chez toi, je suis là si tu te perds.", "Coucou ! Prends le temps de flâner, il y a plein de mondes à visiter."];
// « Bonjour » ou « Bonsoir » selon l'heure
export const salut = (d = new Date()) => (d.getHours() >= 18 || d.getHours() < 5 ? "Bonsoir" : "Bonjour");
// Ce que dit le lapin dans sa bulle : un message avec le prénom si la personne est connectée, sinon un bonjour sans prénom
export function bunnyHello(messages, name) {
  const m = !name ? ANON_HELLO[Math.floor(Math.random() * ANON_HELLO.length)] : pickWelcome(messages, name);
  return m.replace(/\{salut\}/g, salut());
}

export function pickWelcome(messages, name) {
  const list = messages && messages.length ? messages : DEFAULT_WELCOME_MESSAGES;
  const m = list[Math.floor(Math.random() * list.length)] || "Bon retour, {name} !";
  return m.replace(/\{name\}/g, name || "").trim();
}
