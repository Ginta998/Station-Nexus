import { notifier } from "@/components/atelier/nexusos/systeme";
import Dialogue from "@/components/equipe/Dialogue";
import { useEffect, useState } from "react";
import { SALON_PAGES, pageOn, pageLabel, menuOps } from "@/components/atelier/groups";

// Un module installé depuis le Nexus Shop : à la première ouverture de l'Atelier qui suit, Rei dit qu'elle l'a installé et vérifié,
// et propose de l'essayer (sa bulle s'ouvre au-dessus de son icône, en bas à droite).
export const MODULES = {
  carnet: { n: "Carnet", page: "carnet", text: "Ton étagère est prête. Un bouton, et ton premier carnet s'ouvre.", try: "On en crée un ?" },
  // le Manuscrit est de base : il n'arrive pas, il est là (pas d'annonce)
  comptes: { n: "Comptes", page: "comptes", text: "Mina va te poser deux ou trois questions, une seule fois, puis elle tient tes échéances.", try: "On commence ?" },
  commandes: { n: "Commandes", page: "commandes", text: "Tes offres, les demandes et le suivi. Il y a des exemples pour voir : modifie-les ou supprime-les, c'est à toi.", try: "On regarde ?" },
  stand: { n: "Stand", page: "stand", text: "Ta caisse de salon. Prépare ton stand la veille, et le soir tu as le bilan.", try: "On prépare ?" },
  sorties: { n: "Sorties", page: "sorties", text: "Ton planning de sorties, et ce que voit ton public le jour J.", try: "On regarde ?" },
  presse: { n: "Présentation", page: "presse", text: "Des diapos en plein écran, un dossier, un pitch : choisis un modèle, tes œuvres sont déjà dedans.", try: "On regarde ?" },
  livret: { n: "Livret", page: "livret", text: "Un album, un artbook, un manuel de jeu : des pages qu'on tourne, à ton style. Il se range aussi dans ton journal.", try: "On en fait un ?" },
  kit: { n: "Kit de promotion", page: "kit", text: "Des visuels pour chaque réseau, faits avec tes œuvres.", try: "On en fait un ?" },
  candid: { n: "Candidatures", page: "candidatures", text: "Résidences, prix, festivals : je te rappelle chaque échéance.", try: "On regarde ?" },
  podcast: { n: "Podcasts", page: "podcasts", text: "Ton studio « À l'antenne », et une bibliothèque rangée par licence.", try: "On écoute ?" },
  avap: { n: "Avant / après", page: "avantapres", text: "Le chemin de ton œuvre, étape par étape.", try: "On essaie ?" },
  grib: { n: "Gribouille du jour", page: "gribouille", text: "Un petit défi par jour, dix minutes, pas plus.", try: "On en fait une ?" },
  calques: { n: "Calques et storyboard", page: "storyboard", text: "La mise à jour du Carnet est là : des calques, et un storyboard en cases. Je l'ai rangée avec tes carnets.", try: "On fait une planche ?" },
  ensemble: { n: "Ciné Club", page: "ensemble", text: "Ta salle pour regarder des films avec tes amis. Je l'ai rangée avec le Salon.", try: "On entre ?" },
  mannequin: { n: "Mannequin", page: "mannequin", text: "Un modèle qui garde la pose aussi longtemps qu'il faut. Bois ou squelette, et la lumière où tu veux.", try: "On pose ?" },
  simu: { n: "Simulateur", page: "simulateur", text: "Tu bouges un curseur, le résultat change juste en dessous. Rien ne part nulle part.", try: "On l'essaie ?" },
};
const KEY = "nx-at-mods-seen";
const seen = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (_) { return []; } };
const mark = (id) => { try { localStorage.setItem(KEY, JSON.stringify([...new Set([...seen(), id])])); } catch (_) { /* rien */ } };

// Le Salon n'est qu'un rangement : quand plusieurs modules de détente sont installés chacun à sa place,
// Bunny propose une fois de les réunir (un onglet chacun). On peut toujours les séparer ensuite (menu de l'Atelier).
const SALON_ASKED = "nx-at-salon-asked";
const salonPages = (menu, modules) => {
  const on = SALON_PAGES.filter((p) => pageOn(p, modules)); if (on.length < 2 || !menu) return null;
  if (menu.entries.some((e) => on.filter((p) => e.pages.includes(p)).length > 1)) return null; // déjà regroupés, à sa façon
  try { if (localStorage.getItem(SALON_ASKED)) return null; } catch (_) { /* rien */ }
  return on;
};
export default function ModuleArrival({ modules = [], go, menu, saveMenu }) {
  const [id, setId] = useState(null);
  // 18 déc. : dans Nexus OS, l'arrivée d'un artefact n'ouvre plus de bulle : une notification courte, signée Rei, avec « Ouvrir »
  useEffect(() => { const t = setTimeout(() => { modules.filter((x) => MODULES[x] && !seen().includes(x)).forEach((x) => { const M = MODULES[x]; mark(x); notifier({ titre: `${M.n} est installé`, texte: M.text, qui: "Rei", app: M.page, cle: "arrivee-" + x }); }); }, 1600); return () => clearTimeout(t); }, [modules.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!id) return null;
  // la même bulle que partout ailleurs (nom, rôle, visage vivant), posée au-dessus de l'icône de Rei sans la toucher
  const bubble = (sid, say, choices, onAct, testid) => (
    <div className="at-arrive" role="status" data-testid={testid}>
      <Dialogue who="rei" script={{ id: sid, start: () => "a", nodes: { a: { say, expr: "heureuse", choices } } }} ctx={{}} onAction={onAct} onClose={() => onAct("later")} testid={testid + "-b"} />
    </div>);
  // après avoir rangé le Salon toute seule, Rei montre comment le faire soi-même (et comment tout réarranger)
  if (id === "@salon-aide") return bubble("rei_salon_aide", "C'est rangé. Pour le faire toi-même : clic droit sur le menu (appui long sur téléphone), puis « Organiser ». Tu poses une page sur une autre pour en faire des onglets, tu la tires dehors pour la séparer, et tu peux renommer ou masquer chaque espace.",
    [{ me: "Montre-moi", go: null, act: "show" }, { me: "Compris", go: null, act: "ok" }], (a) => { setId(null); if (a === "show") window.dispatchEvent(new CustomEvent("nx-menu-edit", { detail: {} })); }, "salon-aide");
  if (id === "@salon") {
    const pages = salonPages(menu, modules) || [];
    const done = (yes) => { try { localStorage.setItem(SALON_ASKED, "1"); } catch (_) { /* rien */ } if (yes && pages.length > 1) { saveMenu?.(menuOps.salon(menu, pages)); setId("@salon-aide"); } else setId(null); };
    return bubble("rei_salon", `Tu as ${pages.map(pageLabel).join(", ").replace(/, ([^,]*)$/, " et $1")}. Je peux les ranger ensemble dans un Salon, un onglet chacun. Tu pourras toujours les séparer.`,
      [{ me: "Range-les dans un Salon", go: null, act: "yes" }, { me: "Garde-les séparés", go: null, act: "no" }], (a) => done(a === "yes"), "salon-offer");
  }
  const M = MODULES[id];
  const close = (open) => { mark(id); setId(open ? null : salonPages(menu, modules) ? "@salon" : null); if (open) go({ name: M.page }); };
  return bubble("rei_arrivee_" + id, `*range sa clé à molette* C'est installé : ${M.n}. J'ai tout vérifié, ça tourne. ${M.text}`,
    [{ me: M.try, go: null, act: "open" }, { me: "Plus tard", go: null, act: "later" }], (a) => close(a === "open"), "module-arrival");
}
