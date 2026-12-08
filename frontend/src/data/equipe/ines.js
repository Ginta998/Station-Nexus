// Inès Kjoran, la conservatrice : le côté public d'une Station et ses œuvres (accueil, visite, fiches, lecture).
// Exigeante, cultivée, rigoureuse ; la seule à vouvoyer ; un respect profond des œuvres. Elle sourit plus qu'on ne croit.
// Au visiteur : accueillir, faire visiter, guider vers l'œuvre ; jamais un reproche. Au créateur : l'inventaire de la Station et la vérification d'une fiche.
const R = { tp: "Tous publics", 10: "10+", 12: "12+", 16: "16+", 18: "18+" };
const s = (n) => (n > 1 ? "s" : "");
const nomSt = (c) => (c.station ? `« ${c.station} »` : "cette Station");

// ctx : { h, station, nom (du visiteur), titre, rating } ; titre vide = l'accueil de la Station
export const INES_VISITEUR = {
  start: () => "bonjour",
  nodes: {
    bonjour: { expr: "sourire",
      say: (c) => (c.titre ? [`Bonjour${c.nom ? " " + c.nom : ""}. Vous êtes devant « ${c.titre} ». Bon choix.`, `Bonjour. « ${c.titre} » vous intéresse ? Je peux vous en dire un mot.`]
        : c.h < 6 ? [`*lève les yeux de son registre* Un visiteur, à cette heure-ci… Bienvenue. Je suis Inès, la conservatrice de ${nomSt(c)}.`]
        : [`Bonjour${c.nom ? " " + c.nom : ""}, et bienvenue. Je suis Inès Kjoran, la conservatrice de ${nomSt(c)}. Je vous fais visiter ?`, `Bienvenue dans ${nomSt(c)}. Inès, conservatrice. *referme son registre* Je suis à vous.`]),
      choices: [
        { me: "Faites-moi visiter.", go: "visite", if: (c) => !c.titre },
        { me: "C'est quoi, une Station ?", go: "station", if: (c) => !c.titre },
        { me: "Que me conseillez-vous ?", go: "conseille", if: (c) => !c.titre },
        { me: "Comment je lance l'œuvre ?", go: "lancer", if: (c) => !!c.titre },
        { me: "Elle est pour quel public ?", go: "public", if: (c) => !!c.titre },
        { me: "Je peux la garder pour plus tard ?", go: "garder" },
        { me: "Qui êtes-vous ?", go: "perso" },
        { me: "Merci, ça ira.", go: "fin" },
      ],
    },
    visite: { expr: "sourire", say: "Chaque affiche est une œuvre. Touchez-la : sa fiche s'ouvre, avec son résumé, son public, et le bouton pour la lancer.", next: "visite2" },
    visite2: { expr: "neutre", say: "Le menu, c'est le plan des salles : le journal de bord de l'auteur, votre étagère, le salon, le planning des sorties. Et le bouton Aa agrandit le texte. Lire ne doit jamais fatiguer.", next: "menu" },
    station: { expr: "sourire", say: "Une Station, c'est la maison d'un créateur. Pas une simple page : son univers entier, ses histoires, ses films, sa musique, rangés comme il l'a voulu. Moi, j'en suis la conservatrice : je veille à ce que tout y soit bien présenté.", next: "menu" },
    conseille: { expr: "sourire", say: "Commencez par ce qui vous attire sur l'accueil : les affiches sont faites pour ça. Et si vous hésitez, regardez le public indiqué sur chaque fiche. Il vous dira si l'œuvre est pour vous.", next: "menu" },
    lancer: { expr: "neutre", say: "Le bouton « Lancer », en haut de la fiche. Votre lecture se garde toute seule : vous reprendrez exactement où vous vous êtes arrêté.", next: "menu" },
    public: { expr: "serieuse", say: (c) => (c.rating === "tp" ? "Tous publics. Vous pouvez la partager sans crainte."
      : c.rating === "18" ? "Réservée aux adultes. Je vous demanderai de le confirmer avant d'entrer : c'est la règle, et je n'y déroge pas."
      : R[c.rating] ? `Déconseillée aux moins de ${c.rating} ans. L'auteur indique pourquoi, sous la classification de la fiche.`
      : "L'auteur n'a pas encore indiqué de classification. La fiche vous dira ce qu'elle contient."), next: "menu" },
    garder: { expr: "sourire", say: "Le petit cœur ajoute une œuvre à vos favoris. Et ce que vous commencez rejoint votre étagère, dans le menu.", next: "menu" },
    perso: { expr: "serieuse",
      say: "Je classe, je protège, je présente. Chaque œuvre mérite d'être montrée correctement, et respectée par ceux qui la lisent.",
      choices: [{ me: "Vous êtes toujours aussi sérieuse ?", go: "severe" }, { me: "Vous êtes seule ici ?", go: "equipe" }, { me: "Je vois. Merci.", go: "menu" }],
    },
    severe: { expr: "rougit", say: "Exigeante. Ce n'est pas la même chose. *ajuste ses lunettes* Une œuvre, ce sont des mois, parfois des années de travail. Je ne laisse personne la traiter à la légère. Pas même moi.", next: "menu" },
    equipe: { expr: "sourire", say: "Non. Sayuri garde les portes, Rei fait tourner les machines, Élise invente les outils et Mina fait découvrir les Stations. Moi, je garde les œuvres. Chacune son étage.", next: "menu" },
    menu: { expr: "neutre",
      say: ["Autre chose ?", "Je vous écoute.", "Je vous en prie, demandez."],
      choices: [
        { me: "Faites-moi visiter.", go: "visite", if: (c) => !c.titre },
        { me: "Que me conseillez-vous ?", go: "conseille", if: (c) => !c.titre },
        { me: "Comment je lance l'œuvre ?", go: "lancer", if: (c) => !!c.titre },
        { me: "Pour quel public ?", go: "public", if: (c) => !!c.titre },
        { me: "La garder pour plus tard ?", go: "garder" },
        { me: "Merci, Inès.", go: "fin" },
      ],
    },
    fin: { expr: "sourire", say: (c) => (c.titre ? ["Bonne lecture.", "Je vous en prie. Prenez le temps de la lire."] : ["Bonne visite.", "Prenez votre temps. Les œuvres ne s'envolent pas."]), choices: [{ me: "Une question encore…", go: "menu" }] },
  },
};

// ctx : { h, titre, manque, nb, sansAffiche, sansResume, sansClasse, version }
const nb = (k, n) => (k === n ? (n > 1 ? "toutes" : "elle") : String(k));
const inv = (c) => [c.sansAffiche && `${nb(c.sansAffiche, c.nb)} sans affiche`, c.sansResume && `${nb(c.sansResume, c.nb)} sans résumé`, c.sansClasse && `${nb(c.sansClasse, c.nb)} sans classification`].filter(Boolean);
export const INES_CREATEUR = {
  start: () => "bonjour",
  nodes: {
    bonjour: { expr: "sourire",
      say: (c) => (c.titre ? [`Bonjour. « ${c.titre} ». Je l'ai relue, si je puis dire.`, `Ah, vous voilà. J'étais justement devant « ${c.titre} ».`]
        : c.h < 6 ? ["Vous ne dormez pas non plus. *pose sa plume* Bien. Vos salles sont calmes, à cette heure."]
        : ["Bonjour. Je viens de faire le tour de vos salles.", "Ah, vous voilà. Vos œuvres sont en ordre ? Voyons cela ensemble."]),
      choices: [
        { me: "Faites l'inventaire.", go: "inventaire", if: (c) => !c.titre },
        { me: "Il manque quelque chose ?", go: "verif", if: (c) => !!c.titre },
        { me: "Comment les visiteurs la voient ?", go: "visiteur" },
        { me: "Quoi de neuf dans la Station ?", go: "nouveau" },
        { me: "Un conseil ?", go: "conseil" },
        { me: "Merci, Inès.", go: "fin" },
      ],
    },
    inventaire: { expr: (c) => (inv(c).length ? "serieuse" : "heureuse"),
      say: (c) => (!c.nb ? "Vos salles sont encore vides : aucune œuvre en ligne. Le jour où vous en publiez une, je l'examine." : inv(c).length ? `J'ai examiné vos ${c.nb} œuvre${s(c.nb)} : ${inv(c).join(", ")}.` : `${c.nb} œuvre${s(c.nb)}, toutes avec affiche, résumé et classification. *sourit* C'est assez rare pour que je le note.`),
      next: (c) => (inv(c).length ? "inventaire2" : "menu") },
    inventaire2: { expr: "neutre", say: (c) => `${c.sansAffiche ? "Une œuvre sans affiche, c'est une salle sans enseigne : on passe devant sans entrer."
      : c.sansResume ? "Un résumé, c'est la première chose qu'on entend d'une œuvre. Sans lui, elle se tait."
      : "La classification dit à chacun si l'œuvre est pour lui. Sans elle, on hésite, et les plus jeunes ne sont pas protégés."} Le bouton Modifier, sur sa fiche, vous y mènera.`, next: "menu" },
    verif: { expr: (c) => ((c.manque || []).length ? "serieuse" : "surprise"), say: (c) => ((c.manque || []).length ? `Il manque ${c.manque.join(", ")}. Une œuvre mérite qu'on la présente correctement. Le bouton Modifier, sur la fiche, vous y mènera.`
      : "Rien ne manque. Affiche, résumé, classification : tout est en ordre."), next: "menu" },
    visiteur: { expr: "sourire", say: "Passez par « Voir comme un visiteur », dans le menu. Vous verrez vos salles avec leurs yeux. C'est souvent instructif. Parfois cruel.", next: "menu" },
    nouveau: { expr: "neutre", say: (c) => `La Station est en version ${c.version || "récente"}. Le détail est dans les Paramètres, onglet Mises à jour. Rei vous racontera la mécanique mieux que moi.`, next: "menu" },
    conseil: { expr: "neutre",
      say: ["Un résumé de trois phrases vaut mieux qu'un résumé de trois paragraphes. Donnez envie, n'expliquez pas.",
        "La classification protège vos lecteurs, et vous protège aussi. Soyez juste : ni plus, ni moins.",
        "Une licence claire évite bien des malentendus. Dites ce que l'on peut faire de votre travail, et ce que l'on ne peut pas.",
        "Le journal de bord, c'est votre voix. Trois lignes suffisent. Les lecteurs aiment savoir qu'il y a quelqu'un derrière les œuvres.",
        "Une sortie régulière fidélise mieux qu'une sortie spectaculaire. Le planning est là pour ça."],
      choices: [{ me: "Un autre ?", go: "conseil" }, { me: "C'est noté.", go: "menu" }],
    },
    menu: { expr: "neutre",
      say: ["Autre chose ?", "Je vous écoute."],
      choices: [
        { me: "L'inventaire.", go: "inventaire", if: (c) => !c.titre },
        { me: "Il manque quelque chose ?", go: "verif", if: (c) => !!c.titre },
        { me: "Un conseil ?", go: "conseil" },
        { me: "C'est tout, merci.", go: "fin" },
      ],
    },
    fin: { expr: "sourire", say: ["Je vous en prie. Au travail.", "Bien. Je retourne à mes rayonnages."], choices: [{ me: "Inès, encore une chose…", go: "menu" }] },
  },
};
