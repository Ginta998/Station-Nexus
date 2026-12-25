// Poser un mot reçu sur son bureau : il attend ici que Nexus OS soit ouvert.
const K = "nx-mots-a-poser";
export const poserMot = (n) => { try { const L = JSON.parse(localStorage.getItem(K) || "[]"); L.push({ id: n.id, texte: n.texte, style: n.style, teinte: n.teinte, taille: n.taille, visa_id: n.visa_id, user_name: n.user_name, a_dessin: !!n.dessin }); localStorage.setItem(K, JSON.stringify(L.slice(-30))); } catch (_) { /* rien */ } window.dispatchEvent(new Event("nx-mot-a-poser")); };
export const prendreMots = () => { try { const L = JSON.parse(localStorage.getItem(K) || "[]"); if (L.length) localStorage.removeItem(K); return L; } catch (_) { return []; } };
