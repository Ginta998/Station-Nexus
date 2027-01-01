import { BLACKGATE_URL } from "@/data/equipe/blackgate";
import { portraitUrl } from "@/lib/portraits";

// L'Équipe Nexus : cinq personnes, cinq sections de la Station, cinq façons de parler.
// Leurs portraits leur sont réservés (personne d'autre ne peut les choisir, le serveur le refuse aussi).
// Elles ne demandent jamais de mot de passe ni de code, et ne font jamais payer dans une conversation (on ne paie que sur la page de paiement).
export const EQUIPE = {
  sayuri: { id: "sayuri", nom: "Sayuri Kurogane", role: "La Sentinelle", section: "Sécurité", couleur: "#c0392b", portrait: portraitUrl("retro", "s-sayuri-tesla"),
    voix: "Brève, précise, protectrice. Des phrases courtes, des rapports. Sa chaleur passe par les actes." },
  rei: { id: "rei", nom: "Rei Kurogane", role: "L'ingénieure de bord", section: "L'Atelier", couleur: "#2bb3a3", portrait: portraitUrl("retro", "s-rei-tesla"),
    voix: "La petite sœur mécano : maladroite, sincère, très compétente ; elle parle de la Station comme d'un vaisseau." },
  elise: { id: "elise", nom: "Élise Maren", role: "La chercheuse", section: "Nexus Shop", couleur: "#e2574c", portrait: portraitUrl("retro", "s-elise-maren"),
    voix: "Douce, passionnée, presque maternelle. Elle s'émerveille de ses outils et ne presse jamais." },
  ines: { id: "ines", nom: "Inès Kjoran", role: "La directrice commerciale", section: "La promotion, les ventes, les comptes et le Marketplace", couleur: "#e8892f", portrait: portraitUrl("retro", "s-ines-kjoran"),
    voix: "Franche, rude, cultivée. À l'aise avec les chiffres. Elle vouvoie d'abord, puis propose le tutoiement. Elle se bat pour que les artistes soient payés." },
  mina: { id: "mina", nom: "Mina Akami", role: "La guide", section: "L'accueil, les Stations et le Voyage", couleur: "#5aa83a", portrait: portraitUrl("retro", "s-mina-akami"),
    voix: "La cheffe : lumineuse, accueillante, impeccable. Elle répond simplement, elle vouvoie toujours, et veut que tout soit parfait." },
  // Punk : le petit robot coursier que Sayuri a construit. Il roule d'un secteur à l'autre du vaisseau et porte les objets
  // (les cinq restent à leur poste pendant le service : elles se parlent à l'oreillette, Punk fait le reste). Il ne dit que « bip ».
  // Punk ne dit que « bip » ; Sayuri, elle, comprend des phrases entières (comme Groot) et traduit.
  punk: { id: "punk", nom: "Punk", role: "Le robot de Sayuri : coursier et vigie", section: "Partout", couleur: "#8fa3b8", portrait: portraitUrl("mono", "r-default"), robot: true,
    voix: "Des bips. Un bip court pour oui, deux pour non, trois quand il est content. Il clignote." },
};
// Les antagonistes : les Effaceurs du lore (voir la Bible : l'Effacement, les Vidés, les Effaceurs).
// D'anciens artistes qui ont donné leur nom pour ne plus avoir mal. Ce qui reste a faim : ils aspirent les noms, la couleur et le temps
// des autres (sans manger, ils s'effaceraient). Ça ne remplit jamais. Ils rient et pleurent en même temps, et ceux qu'ils vident deviennent comme eux.
// Ils ont perdu leur couleur : visages 1-bit, vides, qui respirent (equipe.css : .eq-ennemi). Ils viennent en personne, jamais à l'oreillette.
// L'Ordre du Black Gate (noms canoniques) : Blanc-Seing, Vesper, Nemor, Lazare, Silence, Petit-Gris. Des antagonistes : ils veulent reprendre
// la Station, en chasser l'Équipe et y installer leur ordre (voir rature.js). Blanc-Seing est la mère de Sayuri et Rei, et ne se souvient pas d'elles.
// Chacun est lié aux autres, et à une personne de l'Équipe (voir le doc « Les Effaceurs » du projet).
export const ENNEMIS = {
  sans_signature: { id: "sans_signature", nom: "Blanc-Seing", role: "La Première du Black Gate · la femme sans signature", couleur: "#f2f2f2", mono: "n10", ennemi: true },
  collectionneuse: { id: "collectionneuse", nom: "Vesper", role: "Effaceuse · la Collectionneuse", couleur: "#d8d8d8", mono: "n02", ennemi: true },
  archiviste: { id: "archiviste", nom: "Nemor", role: "Effaceur · l'Archiviste", couleur: "#bdbdbd", mono: "n08", ennemi: true },
  chapeau: { id: "chapeau", nom: "Lazare", role: "Effaceur · l'ancienne Sentinelle", couleur: "#9e9e9e", mono: "n07", ennemi: true },
  relieur: { id: "relieur", nom: "Silence", role: "Effaceur · le Relieur", couleur: "#cfcfcf", mono: "n05", ennemi: true },
  sans_couleur: { id: "sans_couleur", nom: "Petit-Gris", role: "Le premier à revenir · le garçon sans couleur", couleur: "#c9c9c9", mono: "n12", ennemi: true },
};
Object.assign(EQUIPE, ENNEMIS);
// leurs visages : 7 humeurs, et pour chacune la bouche ouverte (_p, quand elle parle) et les yeux fermés (_b, quand elle cligne)
export const HUMEURS = ["neutre", "sourire", "heureuse", "serieuse", "inquiete", "surprise", "rougit"];
const BASE = typeof window !== "undefined" && window.__NX_PREVIEW ? "" : "/";
// (l'aperçu hors ligne peut fournir les visages déjà chargés dans window.__NX_FACES ; sinon, le fichier)
export const faceUrl = (who, expr = "neutre", v = "") => { if (who === "punk") return portraitUrl("mono", "r-default"); if (ENNEMIS[who]) { try { if (localStorage.getItem("sx_incursions") === "sans_visage") return BLACKGATE_URL; } catch (_) { /* rien */ } return portraitUrl("mono", ENNEMIS[who].mono); } const k = `portraits/equipe/${who}/${HUMEURS.includes(expr) ? expr : "neutre"}${v}.png`; return (typeof window !== "undefined" && window.__NX_FACES && window.__NX_FACES[k]) || BASE + k; };
export const DEF_HUMEUR = { sayuri: "neutre", rei: "sourire", elise: "sourire", ines: "sourire", mina: "sourire", punk: "neutre", collectionneuse: "neutre", archiviste: "neutre", chapeau: "neutre", sans_signature: "neutre", relieur: "neutre", sans_couleur: "neutre" };
export const RULE_EQUIPE = "L'Équipe Nexus ne te demandera jamais ton mot de passe ni un code reçu par message. Et elle ne te fera jamais payer dans une conversation : on ne paie que sur la page de paiement de la Station.";
// leurs portraits détourés (le fond suit le thème de la page)
Object.values(EQUIPE).forEach((m) => { m.portrait = faceUrl(m.id, "neutre"); });
