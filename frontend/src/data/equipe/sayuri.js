// Sayuri Tesla, la Sentinelle. Brève, précise, protectrice : des phrases courtes, des rapports, jamais un mot de trop.
// Elle tutoie. Elle ne révèle jamais où sont les pièges ni comment ils marchent dans le détail, même au créateur, sauf sur sa page.
// ctx : { h (heure), n (adresses suspectes), max (0-3), att (niveau Attaque), top (la plus sérieuse : { ip, label, last }), todo, repo, backup, seen (déjà venu) }
const s = (n) => (n > 1 ? "s" : "");
// « à 3 h 12 », « hier à 23 h 40 », « le 3 déc. »
const when = (iso) => { const d = new Date(iso); if (isNaN(d)) return ""; const h = d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }); const days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5);
  return days <= 0 ? `à ${h}` : days === 1 ? `hier à ${h}` : `le ${d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}`; };

export const SAYURI_PAGE = {
  // elle commence toujours par dire bonjour, comme une personne ; le travail vient après
  start: () => "bonjour",
  nodes: {
    bonjour: { expr: "neutre",
      say: (c) => (c.h < 6 ? ["Tu es encore debout ?… Moi aussi, remarque.", "Il est tard. Tu ne dors pas non plus, hein."]
        : c.h < 12 ? ["Bonjour. Tu as pris un café ? Moi, j'en suis au troisième.", "Bonjour. Bien dormi ?"]
        : c.h < 18 ? ["Te voilà. Assieds-toi, je t'en prie.", "Salut. J'espère que ta journée est plus calme que mes écrans."]
        : ["Bonsoir. Longue journée ?", "Bonsoir. Contente de te voir."]),
      choices: [
        { me: (c) => (c.h < 6 ? "Je n'arrive pas à dormir." : c.h < 12 ? "Bonjour, Sayuri. Un seul café, moi." : c.h < 18 ? "Merci. Ça va, toi ?" : "Assez longue, oui."), go: "petitmot" },
        { me: "Salut, Sayuri. Quoi de neuf ?", go: (c) => (c.max >= 3 ? "alerte" : c.n > 0 ? "aexaminer" : "calme") },
      ],
    },
    petitmot: { expr: "sourire",
      say: (c) => (c.h < 6 ? "Alors on veille ensemble. Je te fais le point, ça occupe."
        : c.h < 12 ? "Un seul… Tu es plus raisonnable que moi. Rei dit que je finirai en machine à café."
        : c.h < 18 ? "Ça va. Merci de demander. Peu de gens le font."
        : "Alors je fais court. Tu as mérité de souffler."),
      next: (c) => (c.max >= 3 ? "alerte" : c.n > 0 ? "aexaminer" : "calme"),
    },
    calme: { expr: "neutre",
      say: ["Côté Station : rien à signaler. Les portes sont fermées, les pièges en place.", "Tout est calme. C'est comme ça que je les aime.", "Rien cette nuit. Ni cette journée. Je garde un œil ouvert quand même."],
      choices: [
        { me: "Fais-moi le rapport.", go: "rapport" },
        { me: "Qu'est-ce que je dois régler ?", go: "controle" },
        { me: "Comment tu protèges la Station ?", go: "protege" },
        { me: "Et toi, ça va ?", go: "perso" },
      ],
    },
    aexaminer: { expr: "serieuse",
      say: (c) => [`${c.n} adresse${s(c.n)} suspecte${s(c.n)} à examiner. Rien de grave. Je t'explique ?`, `J'ai noté ${c.n} visite${s(c.n)} qui n'avai${c.n > 1 ? "ent" : "t"} rien à faire là. Rien n'est sorti.`],
      choices: [
        { me: "Vas-y, fais-moi le rapport.", go: "rapport" },
        { me: "Plus tard. Autre chose à régler ?", go: "controle" },
        { me: "Rappelle-moi comment tu protèges la Station.", go: "protege" },
      ],
    },
    alerte: { expr: "serieuse",
      say: (c) => [`Je ne vais pas tourner autour : ${c.att} visite${s(c.att)} de niveau Attaque. Rien n'est sorti. Mais je veux ton avis.`, `Il faut que je te montre quelque chose. ${c.att} visite${s(c.att)} de niveau Attaque. Rassure-toi : les portes ont tenu.`],
      choices: [
        { me: "Montre-moi.", go: "rapport" },
        { me: "C'est grave ?", go: "alerte_grave" },
      ],
    },
    alerte_grave: { expr: "inquiete",
      say: ["Non. Le serveur n'a rien donné. Mais quelqu'un a cherché nos portes avec un outil. Ce n'est pas un hasard.", "Pas grave. Sérieux. Il cherchait les clés. Il n'a trouvé que des portes vides."],
      next: "rapport",
    },
    rapport: { expr: "serieuse",
      say: (c) => (c.n === 0 ? ["Aucune visite suspecte. Les pièges n'ont pas bougé.", "Rapport vide. Le meilleur des rapports."]
        : `${c.n} adresse${s(c.n)} suspecte${s(c.n)}. Niveau le plus haut : ${c.top?.label || "—"}. La plus sérieuse vient de ${c.top?.ip || "?"}, ${when(c.top?.last)}.`),
      act: "rapport",
      next: "conseil",
    },
    conseil: { expr: "neutre",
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
    pourquoi_moi: { expr: "inquiete",
      say: ["Parce qu'une adresse peut être partagée par des dizaines de gens. Un opérateur mobile, un lycée. Je préfère que tu tranches. Je donne mon avis, tu décides.", "Une erreur de ma part, et ce sont tes lecteurs qui restent dehors. Je n'aime pas les erreurs. Alors je te demande."],
      next: "hub",
    },
    controle: { expr: "neutre",
      say: (c) => (c.todo === 0 ? "Tout est vert. Ce qui dépend de moi, et ce qui dépend de toi." : `${c.todo} point${s(c.todo)} à régler. Le plus important d'abord.`),
      act: "controle",
      choices: [
        { me: "Lequel ?", go: "controle_un", if: (c) => c.todo > 0 },
        { me: "Parfait.", go: "hub", if: (c) => c.todo === 0 },
      ],
    },
    controle_un: { expr: "serieuse",
      say: (c) => (!c.repo ? "Ton dépôt GitHub est public. Tout le code de la Station s'y lit. Passe-le en privé : c'est le geste qui compte le plus."
        : !c.backup ? "Pas de sauvegarde récente. Si un jour tout tombe, on repart de là. Fais-en une, et coche-la ici."
        : "La double clé de ton compte n'existe pas encore. Elle arrive. Je te préviendrai."),
      act: "controle",
      choices: [
        { me: "Pourquoi c'est si important ?", go: "controle_pourquoi" },
        { me: "Je m'en occupe.", go: "controle_ok" },
      ],
    },
    controle_pourquoi: { expr: "serieuse",
      say: (c) => (!c.repo ? "Un pickpocket qui lit le plan de la banque n'a plus besoin de chercher. Le code privé, c'est le plan rangé au coffre."
        : !c.backup ? "Tout peut casser. Un serveur, une erreur, une mauvaise manipulation. Une sauvegarde, c'est le seul retour en arrière qui marche à tous les coups."
        : "Un mot de passe se vole. Deux clés, beaucoup moins."),
      next: "controle_ok",
    },
    controle_ok: { expr: "sourire", say: ["Bien. Coche-le quand c'est fait. Je le verrai.", "Merci. Je déteste les portes ouvertes."], next: "hub" },
    protege: { expr: "neutre",
      say: "Trois principes. Le serveur décide de tout. Personne n'entre sans y être invité. Et ce qui sort laisse une trace.",
      next: "protege_menu",
    },
    protege_menu: { expr: "neutre",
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
    p_serveur: { expr: "serieuse", say: "Une page peut mentir. Le serveur, non. Chapitre payant, bêta-lecture privée, œuvre 18+ : c'est lui qui vérifie, à chaque fois. Copier l'interface ne donne rien. Les œuvres restent au coffre.", next: "protege_menu" },
    p_pieges: { expr: "neutre", say: "Des portes que personne n'a de raison d'ouvrir. Qui les pousse, je le note, avec un niveau : curieux, fouille, attaque. Le reste, c'est toi qui décides. Je ne bloque personne sans toi.", next: "protege_menu" },
    p_sig: { expr: "sourire", say: "La Station porte une signature discrète, dans son code et dans ses réponses. Si une copie apparaît ailleurs, elle porte notre nom. Ça s'appelle une preuve.", next: "protege_menu" },
    p_min: { expr: "serieuse", say: "Un compte de moins de dix-huit ans ne reçoit rien d'une œuvre 18+. Ni texte, ni film, ni lien. Même en forçant la porte. Et un adulte connecté n'a pas à le redire à chaque fois.", next: "protege_menu" },
    p_futur: { expr: "neutre", say: "Bientôt : une marque invisible sur chaque lecture, la détection des aspirateurs de chapitres, une double clé pour ton compte, un journal des actions sensibles, des liens vidéo qui expirent, et un navigateur qui refuse les scripts étrangers. Je te les présenterai une par une.", next: "protege_menu" },
    perso: { expr: "sourire",
      say: ["Ça va. Je ne dors pas beaucoup. Quelqu'un doit veiller pendant que les autres créent.",
        "Rei dit que je devrais sortir de la salle de contrôle. Elle a peut-être raison. Plus tard.",
        "Ma sœur construit. Moi, je protège ce qu'elle construit. Ça nous va bien, à toutes les deux.",
        "Ça va. Le café de la salle de contrôle est mauvais. C'est la seule faille que je n'arrive pas à corriger."],
      choices: [
        { me: "Pourquoi tu fais ce métier ?", go: "perso_pourquoi" },
        { me: "Et Rei, ta sœur ?", go: "perso_rei" },
        { me: "Merci d'être là.", go: "perso_merci" },
        { me: "On reprend.", go: "hub" },
      ],
    },
    perso_pourquoi: { expr: "inquiete",
      say: "Un jour, quelqu'un a volé le travail d'une amie. Des mois de dessins, publiés sous un autre nom. Je n'étais pas là pour l'empêcher. Maintenant, je suis là.",
      choices: [
        { me: "Elle s'en est remise ?", go: "perso_amie" },
        { me: "Je comprends mieux.", go: "perso_merci" },
      ],
    },
    perso_rei: { expr: "rougit", say: "Rei… *soupire* Elle laisse ses clés à molette partout dans l'Atelier. Elle chante faux en réparant les moteurs. Elle frappe deux coups avant d'entrer, toujours.", next: "perso_rei2" },
    perso_rei2: { expr: "sourire", say: "Elle construit, je protège. Sans elle, je n'aurais rien à garder. Ne lui répète pas ça : elle serait insupportable pendant une semaine.", next: "hub" },
    perso_amie: { expr: "neutre", say: "Elle dessine encore. Moins souvent. C'est pour des gens comme elle que je garde cette porte.", next: "hub" },
    perso_merci: { expr: "rougit", say: ["…De rien. Retourne créer. Je m'occupe du reste.", "C'est mon travail. Mais… merci de le dire."], next: "hub" },
    hub: { expr: "neutre",
      say: ["Autre chose ?", "Je t'écoute.", "Oui ?"],
      choices: [
        { me: "Le rapport, encore.", go: "rapport" },
        { me: "Qu'est-ce que je dois régler ?", go: "controle" },
        { me: "Comment tu protèges la Station ?", go: "protege_menu" },
        { me: "Et toi, ça va ?", go: "perso" },
        { me: "C'est tout. Bonne garde.", go: "fin" },
      ],
    },
    fin: { expr: "sourire", say: ["Bonne création. Je veille.", "Entendu. Je reste là.", "Va. Les portes sont fermées."], choices: [{ me: "Une dernière chose…", go: "hub" }] },
  },
};

// Sayuri pour tout le monde (Paramètres de la Station, Marketplace) : comment la Station protège, sans rien révéler de ses pièges.
// ctx : { h, admin (le créateur de la Station), connecte }
export const SAYURI_PUBLIC = {
  start: () => "bonjour",
  nodes: {
    bonjour: { expr: "neutre",
      say: (c) => (c.admin ? ["Ah, c'est toi. Bonjour. Tout va bien de mon côté.", "Bonjour. Je passais vérifier tes réglages, par habitude."]
        : c.h < 6 ? ["Bonsoir… ou bonjour, à cette heure-ci. Je suis Sayuri. Je veille sur la Station.", "Tu ne dors pas ? Moi non plus. Je suis Sayuri, je garde la Station."]
        : ["Bonjour. Je suis Sayuri Tesla. Je veille sur la Station : sur les œuvres, et sur toi.", "Salut. Sayuri, de l'Équipe Nexus. C'est moi qui garde les portes."]),
      choices: [
        { me: "Ma page Sécurité, s'il te plaît.", go: "page", if: (c) => c.admin },
        { me: "Comment tu protèges les créateurs ?", go: "createurs" },
        { me: "Et mon compte, il est protégé ?", go: "compte" },
        { me: "Comment je te reconnais, toi ?", go: "reconnaitre" },
        { me: "Merci, c'est tout.", go: "fin" },
      ],
    },
    page: { expr: "sourire", say: ["Je te l'ouvre. Le rapport t'attend.", "Voilà. Tout est dedans."], act: "page-securite", next: "menu" },
    createurs: { expr: "serieuse",
      say: ["Une œuvre ne sort jamais du coffre sans y avoir droit. Chaque chapitre, chaque film, chaque accès est vérifié à chaque fois. Pas par la page : par le serveur.", "Ce qui est réservé reste réservé. Payant, privé, adulte : c'est vérifié à chaque fois, pas seulement à l'entrée."],
      next: "createurs2",
    },
    createurs2: { expr: "sourire",
      say: "Et je garde les portes. Ceux qui cherchent les failles, je les vois passer. Je ne t'en dirai pas plus : un garde qui raconte ses rondes n'est plus un garde.",
      next: "menu",
    },
    compte: { expr: "neutre",
      say: "Ton mot de passe ne voyage jamais en clair. Trop de tentatives, et le serveur ralentit. Et un compte de moins de dix-huit ans n'a pas accès aux œuvres adultes, même en insistant.",
      next: "compte2",
    },
    compte2: { expr: "serieuse",
      say: "De ton côté : un mot de passe que tu n'utilises nulle part ailleurs. Et ne le donne à personne. Pas même à moi.",
      next: "menu",
    },
    reconnaitre: { expr: "serieuse",
      say: "Mon portrait n'appartient qu'à moi : personne ne peut le prendre sur la Station. Et retiens bien ceci : l'Équipe Nexus ne te demandera jamais ton mot de passe, ni un code reçu par message. Et on ne te fera jamais payer dans une conversation : on ne paie que sur la page de paiement de la Station. Si quelqu'un te demande ça en mon nom, ce n'est pas moi. Signale-le.",
      next: "menu",
    },
    menu: { expr: "neutre",
      say: ["Autre chose ?", "Je t'écoute."],
      choices: [
        { me: "Ma page Sécurité.", go: "page", if: (c) => c.admin },
        { me: "Les créateurs, comment ils sont protégés ?", go: "createurs" },
        { me: "Et mon compte ?", go: "compte" },
        { me: "Comment je te reconnais ?", go: "reconnaitre" },
        { me: "C'est tout, merci.", go: "fin" },
      ],
    },
    fin: { expr: "sourire", say: ["Bonne visite. Je reste là.", "À bientôt. Les portes sont fermées."], choices: [{ me: "Une question encore…", go: "menu" }] },
  },
};

// Sayuri dans la tour de contrôle : le point de la journée sur toute la Station, puis elle t'emmène où il faut.
// ctx : { h, comptes, sem, sig, sus, nuke }
export const SAYURI_TOUR = {
  start: () => "bonjour",
  nodes: {
    bonjour: { expr: (c) => (c.nuke ? "inquiete" : c.sus || c.sig ? "serieuse" : "sourire"),
      say: (c) => (c.nuke ? ["Bonjour. *ne lève pas les yeux de l'écran* Une suppression totale est programmée. Je préfère te le dire en premier."]
        : c.h < 6 ? ["Toi aussi, à la tour à cette heure-ci. Bonjour. *tire une deuxième chaise* Assieds-toi."]
        : ["Bonjour. Bienvenue dans la tour. D'ici, on voit toute la Station.", "Bonjour. J'ai allumé les écrans. Tout est là."]),
      choices: [
        { me: "Fais-moi le point.", go: "point" },
        { me: "Qu'est-ce que je peux faire d'ici ?", go: "quoi" },
        { me: "La suppression programmée ?", go: "nuke", if: (c) => c.nuke },
        { me: "Pourquoi une tour à part ?", go: "pourquoi" },
        { me: "Merci, Sayuri.", go: "fin" },
      ] },
    point: { expr: (c) => (c.sus || c.sig ? "serieuse" : "sourire"),
      say: (c) => `${c.comptes} compte${c.comptes > 1 ? "s" : ""}${c.sem ? `, dont ${c.sem} cette semaine` : ""}. ${c.sig ? `${c.sig} signalement${c.sig > 1 ? "s" : ""} attend${c.sig > 1 ? "ent" : ""} une décision.` : "Aucun signalement en attente."} ${c.sus ? `Et ${c.sus} adresse${c.sus > 1 ? "s" : ""} suspecte${c.sus > 1 ? "s" : ""} dans mon rapport.` : "Les pièges n'ont pas bougé."}`,
      choices: [
        { me: "Les signalements.", act: "moderation", go: "va", if: (c) => c.sig > 0 },
        { me: "Le rapport de la Sentinelle.", act: "sentinelle", go: "va", if: (c) => c.sus > 0 },
        { me: "Les comptes.", act: "comptes", go: "va" },
        { me: "D'accord.", go: "menu" },
      ] },
    va: { expr: "neutre", say: ["Voilà.", "C'est ouvert.", "Je te laisse regarder. Je reste là."], next: "menu" },
    quoi: { expr: "neutre", say: "Les comptes, la modération, ma Sentinelle, le journal, les données. Télécharger toute la Station, ou la supprimer : avec un délai, toujours. Une Station ne disparaît jamais sur un faux geste.", next: "menu" },
    pourquoi: { expr: "sourire", say: "Parce qu'une Station, c'est fait pour créer. La tienne doit rester un atelier, pas un bureau d'administration. Ici, tu gères ; là-bas, tu crées. Et les artistes qui viendront n'auront jamais accès à cette pièce.", next: "menu" },
    nuke: { expr: "inquiete", say: "Tout le contenu sera effacé à la date prévue. D'ici là, rien n'a bougé, et tu peux annuler d'un geste dans « Données ». *te regarde enfin* Tu es sûr ? Je ne te jugerai pas. Mais je préfère demander.",
      choices: [{ me: "Montre-moi.", act: "donnees", go: "va" }, { me: "Oui, j'en suis sûr.", go: "sur" }] },
    sur: { expr: "neutre", say: "D'accord. Je garderai les comptes et les preuves d'achat, comme la loi le demande. Et le journal : quelqu'un doit se souvenir.", next: "menu" },
    menu: { expr: "neutre", say: ["Autre chose ?", "Je t'écoute."],
      choices: [{ me: "Le point.", go: "point" }, { me: "Ce que je peux faire d'ici.", go: "quoi" }, { me: "C'est tout.", go: "fin" }] },
    fin: { expr: "sourire", say: ["Je garde les écrans allumés.", "Va. Je surveille."], choices: [{ me: "Sayuri…", go: "menu" }] },
  },
};
