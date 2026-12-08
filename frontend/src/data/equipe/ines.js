// Inès Kjoran, la conservatrice : les créations (fiches, lancement, lecture).
// Exigeante, cultivée, rigoureuse ; la seule à vouvoyer ; un respect profond des œuvres.
// Au visiteur : guider vers l'œuvre, la classification, la lecture ; jamais un reproche. Au créateur : la vérification de la fiche.
const R = { tp: "Tous publics", 10: "10+", 12: "12+", 16: "16+", 18: "18+" };

// ctx : { h, titre, rating }
export const INES_VISITEUR = {
  start: () => "bonjour",
  nodes: {
    bonjour: { expr: "neutre",
      say: (c) => (c.titre ? [`Bonjour. Inès Kjoran, conservatrice. Vous êtes devant « ${c.titre} ». Bon choix.`, `Bonjour. Je suis Inès. « ${c.titre} » vous intéresse ? Je peux vous en dire un mot.`]
        : ["Bonjour. Inès Kjoran, conservatrice. Je veille sur les œuvres de cette Station."]),
      choices: [
        { me: "Comment je lance l'œuvre ?", go: "lancer" },
        { me: "Elle est pour quel public ?", go: "public", if: (c) => !!c.titre },
        { me: "Je peux la garder pour plus tard ?", go: "garder" },
        { me: "Qui êtes-vous ?", go: "perso" },
        { me: "Merci, ça ira.", go: "fin" },
      ],
    },
    lancer: { expr: "neutre", say: "Le bouton « Lancer », en haut de la fiche. Votre lecture se garde toute seule : vous reprendrez exactement où vous vous êtes arrêté.", next: "menu" },
    public: { expr: "serieuse", say: (c) => (c.rating === "tp" ? "Tous publics. Vous pouvez la partager sans crainte."
      : c.rating === "18" ? "Réservée aux adultes. Je vous demanderai de le confirmer avant d'entrer : c'est la règle, et je n'y déroge pas."
      : R[c.rating] ? `Déconseillée aux moins de ${c.rating} ans. L'auteur indique pourquoi, sous la classification de la fiche.`
      : "L'auteur n'a pas encore indiqué de classification. La fiche vous dira ce qu'elle contient."), next: "menu" },
    garder: { expr: "sourire", say: "Le petit cœur l'ajoute à vos favoris. Et ce que vous commencez rejoint votre étagère, dans le menu.", next: "menu" },
    perso: { expr: "serieuse",
      say: "Je classe, je protège, je présente. Chaque œuvre mérite d'être montrée correctement, et respectée par ceux qui la lisent.",
      choices: [{ me: "Vous êtes toujours aussi sérieuse ?", go: "severe" }, { me: "Je vois. Merci.", go: "menu" }],
    },
    severe: { expr: "serieuse", say: "Exigeante. Ce n'est pas la même chose. *ajuste ses lunettes* Une œuvre, ce sont des mois, parfois des années de travail. Je ne laisse personne la traiter à la légère. Pas même moi.", next: "menu" },
    menu: { expr: "neutre",
      say: ["Autre chose ?", "Je vous écoute."],
      choices: [
        { me: "Comment je lance l'œuvre ?", go: "lancer" },
        { me: "Pour quel public ?", go: "public", if: (c) => !!c.titre },
        { me: "La garder pour plus tard ?", go: "garder" },
        { me: "Merci, Inès.", go: "fin" },
      ],
    },
    fin: { expr: "sourire", say: ["Bonne lecture.", "Je vous en prie. Prenez le temps de la lire."], choices: [{ me: "Une question encore…", go: "menu" }] },
  },
};

// ctx : { h, titre, manque: ["une affiche", "un résumé", ...] }
export const INES_CREATEUR = {
  start: () => "bonjour",
  nodes: {
    bonjour: { expr: "neutre",
      say: (c) => (c.titre ? [`Bonjour. « ${c.titre} ». Je l'ai relue, si je puis dire.`, `Ah, vous voilà. J'étais justement devant « ${c.titre} ».`] : ["Bonjour. Vos œuvres sont en ordre ? Voyons cela."]),
      choices: [
        { me: "Il manque quelque chose ?", go: "verif" },
        { me: "Comment les visiteurs la voient ?", go: "visiteur" },
        { me: "Un conseil ?", go: "conseil" },
        { me: "Merci, Inès.", go: "fin" },
      ],
    },
    verif: { expr: (c) => ((c.manque || []).length ? "serieuse" : "surprise"), say: (c) => ((c.manque || []).length ? `Il manque ${c.manque.join(", ")}. Une œuvre mérite qu'on la présente correctement. Le bouton Modifier, sur la fiche, vous y mènera.`
      : "Rien ne manque. Affiche, résumé, classification : tout est en ordre. C'est assez rare pour que je le note."), next: "menu" },
    visiteur: { expr: "sourire", say: "Passez par « Voir comme un visiteur », dans le menu. Vous verrez la fiche avec leurs yeux. C'est souvent instructif. Parfois cruel.", next: "menu" },
    conseil: { expr: "neutre",
      say: ["Un résumé de trois phrases vaut mieux qu'un résumé de trois paragraphes. Donnez envie, n'expliquez pas.",
        "La classification protège vos lecteurs, et vous protège aussi. Soyez juste : ni plus, ni moins.",
        "Une licence claire évite bien des malentendus. Dites ce que l'on peut faire de votre travail, et ce que l'on ne peut pas."],
      choices: [{ me: "Un autre ?", go: "conseil" }, { me: "C'est noté.", go: "menu" }],
    },
    menu: { expr: "neutre",
      say: ["Autre chose ?", "Je vous écoute."],
      choices: [
        { me: "Il manque quelque chose ?", go: "verif" },
        { me: "Un conseil ?", go: "conseil" },
        { me: "C'est tout, merci.", go: "fin" },
      ],
    },
    fin: { expr: "neutre", say: ["Je vous en prie. Au travail.", "Bien. Je retourne à mes rayonnages."], choices: [{ me: "Inès, encore une chose…", go: "menu" }] },
  },
};
