import { portraitUrl } from "@/lib/portraits";

// L'Équipe Nexus : cinq personnes, cinq sections de la Station, cinq façons de parler.
// Leurs portraits leur sont réservés (personne d'autre ne peut les choisir, le serveur le refuse aussi).
// Elles ne demandent jamais de mot de passe ni de code, et ne font jamais payer dans une conversation (on ne paie que sur la page de paiement).
export const EQUIPE = {
  sayuri: { id: "sayuri", nom: "Sayuri Tesla", role: "La Sentinelle", section: "Sécurité", couleur: "#c0392b", portrait: portraitUrl("retro", "s-sayuri-tesla"),
    voix: "Brève, précise, protectrice. Des phrases courtes, des rapports. Sa chaleur passe par les actes." },
  rei: { id: "rei", nom: "Rei Tesla", role: "L'ingénieure de bord", section: "L'Atelier", couleur: "#2bb3a3", portrait: portraitUrl("retro", "s-rei-tesla"),
    voix: "La petite sœur mécano : maladroite, sincère, très compétente ; elle parle de la Station comme d'un vaisseau." },
  elise: { id: "elise", nom: "Élise Maren", role: "La chercheuse", section: "Nexus Shop", couleur: "#e2574c", portrait: portraitUrl("retro", "s-elise-maren"),
    voix: "Douce, passionnée, presque maternelle. Elle s'émerveille de ses outils et ne presse jamais." },
  ines: { id: "ines", nom: "Inès Kjoran", role: "La conservatrice", section: "La Station et ses œuvres", couleur: "#e8892f", portrait: portraitUrl("retro", "s-ines-kjoran"),
    voix: "Franche, rude, cultivée. Elle vouvoie d'abord le visiteur, puis lui propose le tutoiement. Elle se bat pour les artistes." },
  mina: { id: "mina", nom: "Mina Akami", role: "L'hôtesse", section: "Marketplace", couleur: "#5aa83a", portrait: portraitUrl("retro", "s-mina-akami"),
    voix: "La meneuse : lumineuse, professionnelle, impeccable. Elle vouvoie toujours et veut que tout soit parfait." },
  // Punk : le petit robot coursier que Sayuri a construit. Il roule d'un secteur à l'autre du vaisseau et porte les objets
  // (les cinq restent à leur poste pendant le service : elles se parlent à l'oreillette, Punk fait le reste). Il ne dit que « bip ».
  punk: { id: "punk", nom: "Punk", role: "Le coursier de Sayuri", section: "Partout", couleur: "#8fa3b8", portrait: portraitUrl("mono", "r-default"), robot: true,
    voix: "Des bips. Un bip court pour oui, deux pour non, trois quand il est content. Il clignote." },
};
// leurs visages : 7 humeurs, et pour chacune la bouche ouverte (_p, quand elle parle) et les yeux fermés (_b, quand elle cligne)
export const HUMEURS = ["neutre", "sourire", "heureuse", "serieuse", "inquiete", "surprise", "rougit"];
const BASE = typeof window !== "undefined" && window.__NX_PREVIEW ? "" : "/";
// (l'aperçu hors ligne peut fournir les visages déjà chargés dans window.__NX_FACES ; sinon, le fichier)
export const faceUrl = (who, expr = "neutre", v = "") => { if (who === "punk") return portraitUrl("mono", "r-default"); const k = `portraits/equipe/${who}/${HUMEURS.includes(expr) ? expr : "neutre"}${v}.png`; return (typeof window !== "undefined" && window.__NX_FACES && window.__NX_FACES[k]) || BASE + k; };
export const DEF_HUMEUR = { sayuri: "neutre", rei: "sourire", elise: "sourire", ines: "sourire", mina: "sourire", punk: "neutre" };
export const RULE_EQUIPE = "L'Équipe Nexus ne te demandera jamais ton mot de passe ni un code reçu par message. Et elle ne te fera jamais payer dans une conversation : on ne paie que sur la page de paiement de la Station.";
// leurs portraits détourés (le fond suit le thème de la page)
Object.values(EQUIPE).forEach((m) => { m.portrait = faceUrl(m.id, "neutre"); });
