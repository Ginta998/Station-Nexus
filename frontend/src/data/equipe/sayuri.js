// Sayuri Tesla, la Sentinelle. Brève, précise, protectrice : des phrases courtes, des rapports, jamais un mot de trop.
// Elle tutoie. Elle ne révèle jamais où sont les pièges ni comment ils marchent dans le détail, même au créateur, sauf sur sa page.
// ctx : { h (heure), n (adresses suspectes), max (0-3), att (niveau Attaque), top (la plus sérieuse : { ip, label, last }), todo, repo, backup, seen (déjà venu) }
const s = (n) => (n > 1 ? "s" : "");
// « à 3 h 12 », « hier à 23 h 40 », « le 3 déc. »
const when = (iso) => { const d = new Date(iso); if (isNaN(d)) return ""; const h = d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }); const days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5);
  return days <= 0 ? `à ${h}` : days === 1 ? `hier à ${h}` : `le ${d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}`; };

export const SAYURI_PAGE = {
  start: (c) => (c.max >= 3 ? "alerte" : c.n > 0 ? "aexaminer" : "calme"),
  nodes: {
    calme: {
      say: (c) => (c.h < 6 ? ["Tu es encore debout. Moi aussi. Rien à signaler : la Station dort tranquille.", "Trois heures du matin, ou presque. Les portes sont fermées. Va dormir, je reste."]
        : c.h < 12 ? ["Bonjour. Nuit calme. Personne n'a touché aux portes.", "Bonjour. Rien cette nuit. C'est comme ça que je les aime."]
        : c.h < 18 ? ["Rien à signaler. Les portes sont fermées, les pièges en place.", "Tout est calme. Je garde un œil ouvert quand même."]
        : ["Bonsoir. Journée calme. Je reste de garde.", "Bonsoir. Rien d'anormal aujourd'hui. Tu peux souffler."]),
      choices: [
        { me: "Fais-moi le rapport.", go: "rapport" },
        { me: "Qu'est-ce que je dois régler ?", go: "controle" },
        { me: "Comment tu protèges la Station ?", go: "protege" },
        { me: "Et toi, ça va ?", go: "perso" },
      ],
    },
    aexaminer: {
      say: (c) => [`${c.n} adresse${s(c.n)} suspecte${s(c.n)} à examiner. Rien de grave. Je t'explique ?`, `J'ai noté ${c.n} visite${s(c.n)} qui n'avai${c.n > 1 ? "ent" : "t"} rien à faire là. Rien n'est sorti.`],
      choices: [
        { me: "Vas-y, fais-moi le rapport.", go: "rapport" },
        { me: "Plus tard. Autre chose à régler ?", go: "controle" },
        { me: "Rappelle-moi comment tu protèges la Station.", go: "protege" },
      ],
    },
    alerte: {
      say: (c) => `Attention. ${c.att} visite${s(c.att)} de niveau Attaque. Rien n'est sorti, mais je veux ton avis.`,
      choices: [
        { me: "Montre-moi.", go: "rapport" },
        { me: "C'est grave ?", go: "alerte_grave" },
      ],
    },
    alerte_grave: {
      say: ["Non. Le serveur n'a rien donné. Mais quelqu'un a cherché nos portes avec un outil. Ce n'est pas un hasard.", "Pas grave. Sérieux. Il cherchait les clés. Il n'a trouvé que des portes vides."],
      next: "rapport",
    },
    rapport: {
      say: (c) => (c.n === 0 ? ["Aucune visite suspecte. Les pièges n'ont pas bougé.", "Rapport vide. Le meilleur des rapports."]
        : `${c.n} adresse${s(c.n)} suspecte${s(c.n)}. Niveau le plus haut : ${c.top?.label || "—"}. La plus sérieuse vient de ${c.top?.ip || "?"}, ${when(c.top?.last)}.`),
      act: "rapport",
      next: "conseil",
    },
    conseil: {
      say: (c) => (c.n === 0 ? "Je reste en place. Rien à décider."
        : c.max >= 3 ? "Celle-ci, je la bloquerais sept jours. Un outil de scan ne se trompe pas de porte."
        : c.max === 2 ? "Une fouille. Peut-être un curieux qui sait coder. Six heures suffisent, si tu veux. Ou rien."
        : "Un curieux. Quelqu'un a tapé une adresse au hasard. Je classerais sans suite."),
      choices: [
        { me: "Je regarde la liste et je décide.", go: "hub", if: (c) => c.n > 0 },
        { me: "Pourquoi tu ne bloques pas toute seule ?", go: "pourquoi_moi" },
        { me: "D'accord. Autre chose ?", go: "hub" },
      ],
    },
    pourquoi_moi: {
      say: ["Parce qu'une adresse peut être partagée par des dizaines de gens. Un opérateur mobile, un lycée. Je préfère que tu tranches. Je donne mon avis, tu décides.", "Une erreur de ma part, et ce sont tes lecteurs qui restent dehors. Je n'aime pas les erreurs. Alors je te demande."],
      next: "hub",
    },
    controle: {
      say: (c) => (c.todo === 0 ? "Tout est vert. Ce qui dépend de moi, et ce qui dépend de toi." : `${c.todo} point${s(c.todo)} à régler. Le plus important d'abord.`),
      act: "controle",
      choices: [
        { me: "Lequel ?", go: "controle_un", if: (c) => c.todo > 0 },
        { me: "Parfait.", go: "hub", if: (c) => c.todo === 0 },
      ],
    },
    controle_un: {
      say: (c) => (!c.repo ? "Ton dépôt GitHub est public. Tout le code de la Station s'y lit. Passe-le en privé : c'est le geste qui compte le plus."
        : !c.backup ? "Pas de sauvegarde récente. Si un jour tout tombe, on repart de là. Fais-en une, et coche-la ici."
        : "La double clé de ton compte n'existe pas encore. Elle arrive. Je te préviendrai."),
      act: "controle",
      choices: [
        { me: "Pourquoi c'est si important ?", go: "controle_pourquoi" },
        { me: "Je m'en occupe.", go: "controle_ok" },
      ],
    },
    controle_pourquoi: {
      say: (c) => (!c.repo ? "Un pickpocket qui lit le plan de la banque n'a plus besoin de chercher. Le code privé, c'est le plan rangé au coffre."
        : !c.backup ? "Tout peut casser. Un serveur, une erreur, une mauvaise manipulation. Une sauvegarde, c'est le seul retour en arrière qui marche à tous les coups."
        : "Un mot de passe se vole. Deux clés, beaucoup moins."),
      next: "controle_ok",
    },
    controle_ok: { say: ["Bien. Coche-le quand c'est fait. Je le verrai.", "Merci. Je déteste les portes ouvertes."], next: "hub" },
    protege: {
      say: "Trois principes. Le serveur décide de tout. Personne n'entre sans y être invité. Et ce qui sort laisse une trace.",
      next: "protege_menu",
    },
    protege_menu: {
      say: ["Sur quoi tu veux que je m'arrête ?", "Demande."],
      choices: [
        { me: "« Le serveur décide de tout » ?", go: "p_serveur" },
        { me: "Les pièges, ils servent à quoi ?", go: "p_pieges" },
        { me: "Et si quelqu'un copie la Station ?", go: "p_sig" },
        { me: "Les mineurs, face aux œuvres 18+ ?", go: "p_min" },
        { me: "Qu'est-ce qui arrive bientôt ?", go: "p_futur" },
        { me: "C'est clair, merci.", go: "hub" },
      ],
    },
    p_serveur: { say: "Une page peut mentir. Le serveur, non. Chapitre payant, bêta-lecture privée, œuvre 18+ : c'est lui qui vérifie, à chaque fois. Copier l'interface ne donne rien. Les œuvres restent au coffre.", next: "protege_menu" },
    p_pieges: { say: "Des portes que personne n'a de raison d'ouvrir. Qui les pousse, je le note, avec un niveau : curieux, fouille, attaque. Le reste, c'est toi qui décides. Je ne bloque personne sans toi.", next: "protege_menu" },
    p_sig: { say: "La Station porte une signature discrète, dans son code et dans ses réponses. Si une copie apparaît ailleurs, elle porte notre nom. Ça s'appelle une preuve.", next: "protege_menu" },
    p_min: { say: "Un compte de moins de dix-huit ans ne reçoit rien d'une œuvre 18+. Ni texte, ni film, ni lien. Même en forçant la porte. Et un adulte connecté n'a pas à le redire à chaque fois.", next: "protege_menu" },
    p_futur: { say: "Bientôt : une marque invisible sur chaque lecture, la détection des aspirateurs de chapitres, une double clé pour ton compte, un journal des actions sensibles, des liens vidéo qui expirent, et un navigateur qui refuse les scripts étrangers. Je te les présenterai une par une.", next: "protege_menu" },
    perso: {
      say: ["Ça va. Je ne dors pas beaucoup. Quelqu'un doit veiller pendant que les autres créent.",
        "Rei dit que je devrais sortir de la salle de contrôle. Elle a peut-être raison. Plus tard.",
        "Ma sœur construit. Moi, je protège ce qu'elle construit. Ça nous va bien, à toutes les deux.",
        "Ça va. Le café de la salle de contrôle est mauvais. C'est la seule faille que je n'arrive pas à corriger."],
      choices: [
        { me: "Pourquoi tu fais ce métier ?", go: "perso_pourquoi" },
        { me: "Merci d'être là.", go: "perso_merci" },
        { me: "On reprend.", go: "hub" },
      ],
    },
    perso_pourquoi: {
      say: "Un jour, quelqu'un a volé le travail d'une amie. Des mois de dessins, publiés sous un autre nom. Je n'étais pas là pour l'empêcher. Maintenant, je suis là.",
      choices: [
        { me: "Elle s'en est remise ?", go: "perso_amie" },
        { me: "Je comprends mieux.", go: "perso_merci" },
      ],
    },
    perso_amie: { say: "Elle dessine encore. Moins souvent. C'est pour des gens comme elle que je garde cette porte.", next: "hub" },
    perso_merci: { say: ["…De rien. Retourne créer. Je m'occupe du reste.", "C'est mon travail. Mais… merci de le dire."], next: "hub" },
    hub: {
      say: ["Autre chose ?", "Je t'écoute.", "Oui ?"],
      choices: [
        { me: "Le rapport, encore.", go: "rapport" },
        { me: "Qu'est-ce que je dois régler ?", go: "controle" },
        { me: "Comment tu protèges la Station ?", go: "protege_menu" },
        { me: "Et toi, ça va ?", go: "perso" },
        { me: "C'est tout. Bonne garde.", go: "fin" },
      ],
    },
    fin: { say: ["Bonne création. Je veille.", "Entendu. Je reste là.", "Va. Les portes sont fermées."], choices: [{ me: "Une dernière chose…", go: "hub" }] },
  },
};
