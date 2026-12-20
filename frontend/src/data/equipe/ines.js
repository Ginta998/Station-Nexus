import { lireMissions, MISSIONS } from "@/lib/missions";
// Inès Kjoran, la conservatrice : le côté public d'une Station et ses œuvres (accueil, visite, fiches, lecture).
// Franche jusqu'à la rudesse, cultivée, et entièrement du côté des artistes : elle se battrait pour n'importe lequel.
// Elle vouvoie par respect, mais propose vite le « tu » (voir connaitre.js) ; avec l'Équipe, elle tutoie tout le monde.
// Ce qui l'agace chez Mina : elle veut tout commander, tout surveiller, étiqueter tout et des vitrines parfaites. (Elles portent la même tenue : ce n'est pas la question.)
// Lore : ancienne archiviste d'Alexandrie, la grande bibliothèque du Nexus. Dix ans à restaurer des œuvres sans nom.
// Elle prête des livres à Rei ; elle prend le thé avec Élise le jeudi ; elle écrit des poèmes qu'elle signe « Anonyme ».
// Au visiteur : accueillir, faire visiter, guider vers l'œuvre ; jamais un reproche. Au créateur : la vérité sur ses fiches, sans détour.
const R = { tp: "Tous publics", 10: "10+", 12: "12+", 16: "16+", 18: "18+" };
const s = (n) => (n > 1 ? "s" : "");
const nomSt = (c) => (c.station ? `« ${c.station} »` : "cette Station");

// ctx : { h, station, nom (du visiteur), titre, rating, pick: { id, titre, accroche } | null }
// les sorties : « Le chapitre 4 de X vient de sortir », une fois chacune, et elle y emmène
const UNITE = { chapter: "chapitre", episode: "épisode" };
const quoiSorti = (x) => (x.unit === "oeuvre" ? `une nouvelle œuvre, « ${x.titre} »` : `le ${UNITE[x.unit]} ${x.index} de « ${x.titre} »${x.title ? `, « ${x.title} »` : ""}`);
const quand = (iso) => { const d = Math.floor((Date.now() - new Date(iso)) / 864e5); return d <= 0 ? "depuis aujourd'hui" : d === 1 ? "depuis hier" : `depuis ${d} jours`; };
const bientot = (iso) => new Date(iso).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

export const INES_VISITEUR = {
  id: "ines_visiteur",
  start: (c) => (c.sortie && !c.titre ? "sortie" : "bonjour"),
  nodes: {
    // une pique (data/equipe/piques.js) : la réponse peut froisser, ou plaire
    p_pret: { expr: "sourire", say: "*Un coin de sa bouche se lève.* Un peu. Comme toutes les bonnes choses. ⟨Tu as¦Vous avez⟩ de la répartie. ⟨Reste¦Restez⟩, ⟨tu vas¦vous allez⟩ me plaire.", next: "menu" },
    // une pique (data/equipe/piques.js) : la réponse peut froisser, ou plaire
    p_tout: { expr: "serieuse", say: "Non. Seulement à ceux qui ont l'air de savoir lire. *Elle range la fiche.* Je me suis trompée, visiblement.", choices: [{ me: "Pardon. ⟨Montre-la-moi.¦Montrez-la-moi.⟩", lien: { ines: 1 }, act: (c) => (c.pick ? "nav:/oeuvre/" + c.pick.id : null), go: "montre", if: (c) => !!c.pick }, { me: "Merci.", go: "menu" }] },
    bonjour: { expr: "sourire",
      say: (c) => (c.titre ? [`Bonjour${c.nom ? " " + c.nom : ""}. ⟨Tu¦Vous⟩ ⟨es¦êtes⟩ devant « ${c.titre} ». Bon choix.`, `Bonjour. « ${c.titre} » ⟨t'intéresse¦vous intéresse⟩ ? Je peux ⟨t'en¦vous en⟩ dire un mot.`]
        : c.h < 6 ? [`*lève les yeux de son registre* Un visiteur, à cette heure-ci… Bienvenue. Je suis Inès, la conservatrice de ${nomSt(c)}.`, `Bonsoir. *rallume une lampe au-dessus du comptoir* Les œuvres ne dorment jamais vraiment. Bienvenue dans ${nomSt(c)}.`, `*pose sa plume* Bienvenue. La nuit, ${nomSt(c)} est plus calme : c'est le meilleur moment pour regarder.`]
        : [`Bonjour${c.nom ? " " + c.nom : ""}, et bienvenue. Je suis Inès Kjoran, la conservatrice de ${nomSt(c)}. Je ⟨te¦vous⟩ fais visiter ?`, `${c.h >= 18 ? "Bonsoir" : "Bonjour"}, et bienvenue dans ${nomSt(c)}. Je suis Inès, la conservatrice. ⟨Prends¦Prenez⟩ le temps de visiter, je suis là pour ⟨te¦vous⟩ guider.`, `Bienvenue dans ${nomSt(c)}. Inès, conservatrice. *referme son registre* Je suis à ⟨toi.¦vous.⟩`, `Bonjour. *ajuste ses lunettes* ⟨Prends¦Prenez⟩ ⟨ton¦votre⟩ temps : ici, rien ne presse.`, `${c.h >= 18 ? "Bonsoir" : c.h < 12 ? "Bonjour, et bonne matinée" : "Bon après-midi"}. Bienvenue dans ${nomSt(c)}. Je suis Inès, je m'occupe des œuvres. ⟨Demande-moi¦Demandez-moi⟩ ce que ⟨tu veux¦vous voulez⟩.`, `${c.h >= 18 ? "Bonsoir" : "Bonjour"}. *referme une vitrine* Pile au bon moment : je viens de tout remettre en ordre. Bienvenue.`]),
      choices: [
        { me: "⟨Fais-moi¦Faites-moi⟩ visiter.", go: "visite", if: (c) => !c.titre },
        { me: "Que me ⟨conseilles-tu¦conseillez-vous⟩ ?", go: "conseille", if: (c) => !c.titre },
        { me: "C'est quoi, une Station ?", go: "station", if: (c) => !c.titre },
        { me: "Comment je lance l'œuvre ?", go: "lancer", if: (c) => !!c.titre },
        { me: "Elle est pour quel public ?", go: "public", if: (c) => !!c.titre },
        { me: "Comment ça marche, ici ?", go: "aide" },
        { me: "Comment aider l'artiste ?", go: "missions" },
        { me: "Une conservatrice, sur un site ? C'est un peu prétentieux, non ?", lien: { ines: 1 }, go: "p_pret" },
        { me: "Qui ⟨es-tu¦êtes-vous⟩ ?", go: "perso" },
        { me: "Merci, ça ira.", go: "fin" },
      ],
    },
    // les missions du public (lib/missions.js) : aider l'artiste, c'est aussi ce qui fait reculer le Black Gate
    missions: { expr: "serieuse", say: () => { const x = lireMissions(); const l = MISSIONS.map((q) => `${q.fait(x) ? "✓" : "·"} ${q.titre} : ${q.quoi}${q.compte && !q.fait(x) ? ` (${q.compte(x)})` : ""}`).join("\n"); const n = MISSIONS.filter((q) => q.fait(x)).length;
      return `*Inès tourne son registre vers ⟨toi¦vous⟩. Une page à part : « Ceux qui aident ».*\nUne Station qu'on regarde, qu'on commente, qu'on suit et dont on parle, personne ne peut l'effacer. Voilà ce que ⟨tu peux¦vous pouvez⟩ faire :\n${l}${n === MISSIONS.length ? "\n*Elle a déjà écrit ⟨ton¦votre⟩ nom en haut de la page.* Tout est fait. Merci. Vraiment." : ""}`; },
      choices: [
        { me: "J'ai parlé de cette Station à quelqu'un.", act: "mission:partage", go: "missions_ok", if: () => !lireMissions().partage },
        { me: "Pourquoi ça compte autant ?", go: "missions_pourquoi" },
        { me: "Merci.", go: "menu" },
      ] },
    missions_ok: { expr: "sourire", say: "*Elle note, sans demander de preuve.* Je ⟨te¦vous⟩ crois. Le bouche-à-oreille, c'est ce qui allume les Stations. Rien d'autre ne marche aussi bien.", next: "missions" },
    missions_pourquoi: { expr: "serieuse", say: "Il y a des gens qui avalent les noms, les couleurs, le temps des artistes. On les appelle les Effaceurs. Ils ne prennent jamais une Station vivante. Chaque regard, chaque mot, chaque retour ⟨que tu donnes¦que vous donnez⟩, c'est une porte qu'ils ne peuvent plus forcer.", next: "missions" },
    visite: { expr: "sourire", say: "Chaque affiche est une œuvre. ⟨Touche-la¦Touchez-la⟩ : sa fiche s'ouvre, avec son résumé, son public, et le bouton pour la lancer.", next: "visite2" },
    visite2: { expr: "neutre", say: "Le menu, c'est le plan de la Station : le journal de bord de l'auteur, ⟨ton¦votre⟩ étagère, le salon, le planning des sorties. Et le bouton Aa agrandit le texte. Lire ne doit jamais fatiguer.", next: "visite3" },
    visite3: { expr: "sourire", say: "Dernière chose : le décor, la musique, les couleurs. Tout cela, l'auteur l'a choisi. Une Station se visite comme une maison, pas comme un catalogue.", next: "menu" },
    station: { expr: "sourire", say: "Une Station, c'est la maison d'un créateur. Pas une simple page : son univers entier, ses histoires, ses films, sa musique, rangés comme il l'a voulu. Moi, j'en suis la conservatrice : je veille à ce que tout y soit bien présenté.", next: "menu" },
    conseille: { expr: (c) => (c.pick ? "heureuse" : "sourire"),
      say: (c) => (c.pick ? `Si je ne devais ⟨t'en¦vous en⟩ montrer qu'une : « ${c.pick.titre} ».${c.pick.accroche ? " " + c.pick.accroche : ""} *pose la main sur l'affiche* ⟨Commence¦Commencez⟩ par celle-ci.` : "⟨Commence¦Commencez⟩ par ce qui ⟨t'attire¦vous attire⟩ sur l'accueil : les affiches sont faites pour ça. Et si ⟨tu¦vous⟩ ⟨hésites,¦hésitez,⟩ ⟨regarde¦regardez⟩ le public indiqué sur chaque fiche."),
      choices: [
        { me: "⟨Montre-la-moi.¦Montrez-la-moi.⟩", act: (c) => (c.pick ? "nav:/oeuvre/" + c.pick.id : null), go: "montre", if: (c) => !!c.pick },
        { me: "⟨Tu dis¦Vous dites⟩ ça à tout le monde.", lien: { ines: -1 }, go: "p_tout", if: (c) => !!c.pick },
        { me: "Une autre ?", go: "conseille2", if: (c) => !!c.pick },
        { me: "Merci.", go: "menu" },
      ] },
    conseille2: { expr: "serieuse", say: "Je n'en recommande qu'une à la fois. Une œuvre mérite d'être lue seule, pas comparée. ⟨Reviens¦Revenez⟩ me voir quand ⟨tu¦vous⟩ ⟨l'auras¦l'aurez⟩ finie. *un sourire passe* Je saurai si ⟨tu¦vous⟩ ⟨triches.¦trichez.⟩", next: "menu" },
    montre: { expr: "sourire", say: "Voilà sa fiche. ⟨Prends¦Prenez⟩ ⟨ton¦votre⟩ temps.", next: "menu" },
    lancer: { expr: "neutre", say: "Le bouton « Lancer », en haut de la fiche. ⟨Ta¦Votre⟩ lecture se garde toute seule : ⟨tu¦vous⟩ ⟨reprendras¦reprendrez⟩ exactement où ⟨tu¦vous⟩ ⟨t'es¦vous êtes⟩ arrêté·e.", next: "menu" },
    public: { expr: "serieuse", say: (c) => (c.rating === "tp" ? "Tous publics. ⟨Tu¦Vous⟩ ⟨peux¦pouvez⟩ la partager sans crainte."
      : c.rating === "18" ? "Réservée aux adultes. Je ⟨te¦vous⟩ demanderai de le confirmer avant d'entrer : c'est la règle, et je n'y déroge pas."
      : R[c.rating] ? `Déconseillée aux moins de ${c.rating} ans. L'auteur indique pourquoi, sous la classification de la fiche.`
      : "L'auteur n'a pas encore indiqué de classification. La fiche ⟨te¦vous⟩ dira ce qu'elle contient."), next: "menu" },

    // comment ça marche
    aide: { expr: "neutre", say: "Volontiers. Sur quoi ?",
      choices: [
        { me: "Garder une œuvre pour plus tard.", go: "garder" },
        { me: "Reprendre ma lecture.", go: "reprendre" },
        { me: "Laisser un mot à l'auteur.", go: "mot" },
        { me: "Soutenir l'auteur.", go: "soutenir" },
        { me: "Signaler un problème.", go: "signaler" },
        { me: "Mon compte, c'est utile ?", go: "compte" },
      ] },
    garder: { expr: "sourire", say: "Le petit cœur ajoute une œuvre à ⟨tes¦vos⟩ favoris. Et ce que ⟨tu¦vous⟩ ⟨commences¦commencez⟩ rejoint ⟨ton¦votre⟩ étagère, dans le menu.", next: "aide2" },
    reprendre: { expr: "neutre", say: "⟨Rouvre¦Rouvrez⟩ l'œuvre : elle ⟨te¦vous⟩ propose de reprendre au chapitre où ⟨tu¦vous⟩ ⟨l'avais¦l'aviez⟩ laissée. Avec un compte, cela ⟨te¦vous⟩ suit d'un appareil à l'autre.", next: "aide2" },
    mot: { expr: "sourire", say: "À la fin de chaque œuvre, et sous les chapitres, ⟨tu¦vous⟩ ⟨peux¦pouvez⟩ laisser un mot. Les auteurs les lisent, ⟨crois-moi.¦croyez-moi.⟩ Un mot sincère vaut mieux que dix étoiles.", next: "aide2" },
    soutenir: { expr: "sourire", say: "Le bouton « Soutiens la Station ». Un soutien permet à l'auteur de continuer, et donne parfois accès aux pages réservées. Le paiement se fait uniquement sur la page de paiement, jamais dans une conversation.", next: "aide2" },
    signaler: { expr: "serieuse", say: "Le menu « … » d'une œuvre propose « Signaler ». Une personne lit chaque signalement. ⟨N'hésite¦N'hésitez⟩ pas : ⟨tu¦vous⟩ ne ⟨déranges¦dérangez⟩ personne en protégeant les autres.", next: "aide2" },
    compte: { expr: "neutre", say: "Sans compte, ⟨tu¦vous⟩ ⟨peux¦pouvez⟩ tout visiter. Avec un compte, ⟨tes¦vos⟩ favoris, ⟨ton¦votre⟩ étagère et ⟨tes¦vos⟩ lectures ⟨te¦vous⟩ suivent partout, et l'auteur peut ⟨t'écrire¦vous écrire⟩ quand une suite sort.", next: "aide2" },
    aide2: { expr: "sourire", say: ["Autre chose ?", "Une autre question ?"],
      choices: [
        { me: "Garder une œuvre.", go: "garder" },
        { me: "Reprendre ma lecture.", go: "reprendre" },
        { me: "Soutenir l'auteur.", go: "soutenir" },
        { me: "Signaler un problème.", go: "signaler" },
        { me: "C'est clair, merci.", go: "menu" },
      ] },

    // elle
    perso: { expr: "serieuse",
      say: "Je classe, je protège, je présente. Chaque œuvre mérite d'être montrée correctement, et respectée par ceux qui la lisent.",
      choices: [
        { me: "⟨Tu¦Vous⟩ ⟨es¦êtes⟩ toujours aussi sérieuse ?", go: "severe" },
        { me: "⟨Tu¦Vous⟩ ⟨faisais¦faisiez⟩ quoi avant ?", go: "avant" },
        { me: "C'est quoi, cette règle sur la porte ?", go: "effacement" },
        { me: "Et les autres, vous vous entendez bien ?", go: "liens" },
        { me: "⟨Tu¦Vous⟩ ⟨es¦êtes⟩ seule ici ?", go: "equipe" },
        { me: "⟨Ton¦Votre⟩ livre préféré ?", go: "livre" },
        { me: "Je vois. Merci.", go: "menu" },
      ] },
    severe: { expr: "rougit", say: "Sérieuse ? Non. Franche. *elle pose sa plume* Mina appelle ça « manquer de tenue ». Moi j'appelle ça ne pas mentir sur une œuvre.\nUne œuvre, ce sont des mois de travail, parfois des années. Je ne laisse personne la traiter à la légère. Pas même ⟨toi¦vous⟩. Pas même moi.", next: "menu" },
    avant: { expr: "neutre", say: "*tourne une page du registre, par le coin*\nJ'étais archiviste à Alexandrie, la grande bibliothèque du Nexus. Dix ans à restaurer des œuvres retrouvées dans le Flux.\nLa plupart n'avaient plus de nom.", next: "avant2" },
    avant2: { expr: "sourire", say: "Un jour, j'ai restauré un carnet de croquis. Des Stations dessinées avant qu'elles existent.\nPersonne ne connaissait son auteur.\n*elle referme le registre, doucement*\nC'est ce que je dis, en tout cas.", next: "menu" },
    effacement: { expr: "serieuse", say: "*pose sa plume*\nAvant les Stations, les œuvres voyageaient sans nom. Puis on a cessé de demander qui les avait faites.\nPuis il n'y a plus eu personne pour répondre.", next: "effacement2" },
    effacement2: { expr: "neutre", say: "*elle regarde la salle, les affiches, les noms écrits dessous*\nIci, chaque nom reste. C'est la règle, gravée au-dessus de la porte.\nC'est tout ce que je sais faire, et je le fais bien.",
      choices: [{ me: "Et les gens, dehors ?", go: "vides" }, { me: "Je comprends.", go: "menu" }] },
    vides: { expr: "inquiete", say: "⟨Tu¦Vous⟩ en ⟨as¦avez⟩ croisé, peut-être. Des gens qui regardent une affiche sans s'y arrêter. Qui disent « c'est bien » de tout, du même ton.\n\nIls ne sont pas méchants. On leur a retiré quelque chose.", next: "vides2" },
    vides2: { expr: "sourire", say: "Parfois, l'un d'eux entre ici. Il reste longtemps devant une œuvre.\nEt en partant, il fredonne.\n*elle reprend sa plume*\nC'est pour ces jours-là que je reste.", next: "menu" },
    equipe: { expr: "sourire", say: "Non. Sayuri garde la Station, Rei fait tourner les machines, Élise invente les outils et Mina fait découvrir les Stations. Moi, je garde les œuvres. Chacune son étage.",
      choices: [{ me: "Et Mina ?", go: "mina" }, { me: "Et Rei ?", go: "rei" }, { me: "D'accord.", go: "menu" }] },
    mina: { expr: "serieuse", say: "Mina. *elle soupire* Elle étiquette mes étiquettes. Elle redresse un cadre au milieu d'une phrase. Elle vouvoie Rei, qu'elle connaît depuis l'enfance.\n*un temps*\nEt c'est elle qui fait venir les visiteurs jusqu'ici. Sans elle, personne ne verrait les œuvres. Ne le lui ⟨répète¦répétez⟩ pas. Elle ferait encadrer la phrase.", next: "menu" },
    rei: { expr: "sourire", say: "Rei lit en cachette les œuvres de toutes les Stations. Elle croit que je ne le sais pas. Je lui prête des livres, et je fais semblant de la croire quand elle dit les avoir finis.", next: "menu" },
    livre: { expr: "rougit", say: "*hésite* Celui que je n'ai pas encore lu. Mais si ⟨tu¦vous⟩ ⟨insistes¦insistez⟩ : un recueil de poèmes, très court, très ancien. Je le relis chaque hiver. *se reprend* Et ⟨tu¦vous⟩ ne ⟨sauras¦saurez⟩ pas lequel.", next: "menu" },

    // les liens : elle donne des faits, pas des confidences (et pourtant)
    liens: { expr: "serieuse", say: "*referme le registre, la main posée ⟨dessus*\nTu¦dessus*\nVous⟩ ⟨veux¦voulez⟩ des confidences. Je vais ⟨te¦vous⟩ donner des faits.",
      choices: [{ me: "Mina ?", go: "l_mina" }, { me: "Élise ?", go: "l_elise" }, { me: "Rei ?", go: "l_rei" }, { me: "Sayuri ?", go: "l_sayuri" }, { me: "Laissons cela.", go: "menu" }] },
    l_mina: { expr: "neutre", say: "Mina veut que tout soit beau pour les visiteurs. Moi, je veux que tout soit juste pour les artistes. La plupart du temps, c'est la même chose. Le reste du temps, on se dispute dans le couloir, et elle me vouvoie pour me punir.", next: "l_mina2" },
    l_mina2: { expr: "rougit", say: "\nPendant le Grand Noir, elle a traversé des coursives sans lumière pour sauver des œuvres qu'elle n'avait même pas lues.\nAlors quand elle refait une vitrine pour la onzième fois, je me tais. Enfin. J'essaie.", choices: [{ me: "Et les autres ?", go: "liens" }, { me: "C'est beau.", go: "menu" }] },
    l_elise: { expr: "sourire", say: "Le jeudi. Le thé noir, très fort.\nC'est la seule à qui je montre ce que j'écris. Elle fait semblant de croire que ce n'est pas de moi. C'est une forme de délicatesse rare.", choices: [{ me: "Et les autres ?", go: "liens" }, { me: "C'est beau.", go: "menu" }] },
    l_rei: { expr: "sourire", say: "Rei ne finit jamais les livres que je lui prête. Elle huile mes vitrines sans demander, et jamais sur l'étiquette.\n*le coin de sa bouche bouge*\nElle est plus douée qu'elle ne le croit.", next: "l_rei2" },
    l_rei2: { expr: "inquiete", say: "*elle tourne une page par le coin, sans la lire*\nIl y a des choses que je sais sur sa famille. Je ne les dis pas.\nCe n'est pas à moi.", choices: [{ me: "Et les autres ?", go: "liens" }, { me: "Je comprends.", go: "menu" }] },
    l_sayuri: { expr: "serieuse", say: "Deux gardiennes. Elle protège la Station, moi les noms.\nNous ne sommes pas toujours d'accord. Elle voudrait masquer d'abord ; je voudrais prévenir d'abord. Nous finissons par trouver. Longtemps après.", next: "l_sayuri2" },
    l_sayuri2: { expr: "neutre", say: "Elle ne dort pas assez. Je le lui ai dit une fois. Elle m'a répondu « j'ai entendu, Inès », depuis l'autre bout de la salle.\nJe crois que c'était un merci.", choices: [{ me: "Et les autres ?", go: "liens" }, { me: "Merci, Inès.", go: "menu" }] },

    sortie: { expr: "heureuse",
      say: (c) => [`*Inès lève la tête de son registre avant même que ⟨tu sois¦vous soyez⟩ entré.* Bonjour${c.nom ? " " + c.nom : ""}. Avant tout, une nouveauté : ${quoiSorti(c.sortie)}. En ligne ${quand(c.sortie.at)}. Je l'ai inscrite moi-même au registre.`,
        `Bienvenue. *elle tapote une ligne fraîche de son registre* Du nouveau : ${quoiSorti(c.sortie)}. En ligne ${quand(c.sortie.at)}. Les premiers lecteurs sont déjà passés.`],
      choices: [
        { me: "⟨Emmène-moi¦Emmenez-moi⟩ là-bas.", act: (c) => ["eq:ann:" + c.sortie.k, "nav:/oeuvre/" + c.sortie.id], go: null },
        { me: "Autre chose de nouveau ?", act: (c) => "eq:ann:" + c.sortie.k, go: "neuf" },
        { me: "Plus tard. ⟨Fais-moi¦Faites-moi⟩ visiter.", act: (c) => "eq:ann:" + c.sortie.k, go: "visite" },
      ] },
    neuf: { expr: "neutre",
      say: (c) => (c.sorties.length ? `*Elle suit les lignes du doigt.* ${c.sorties.map((x) => `${quoiSorti(x)} (en ligne ${quand(x.at)})`).join(" ; ")}.${c.prochaine ? `\nEt la suite : le ${UNITE[c.prochaine.unit] || "prochain"} ${c.prochaine.index} de « ${c.prochaine.titre} », ${bientot(c.prochaine.at)}.` : ""}`
        : c.prochaine ? `Rien de neuf ce mois-ci. Mais le ${UNITE[c.prochaine.unit] || "prochain"} ${c.prochaine.index} de « ${c.prochaine.titre} » sort ${bientot(c.prochaine.at)}. ⟨Reviens¦Revenez⟩ ce jour-là.`
        : "Rien de neuf ce mois-ci. Les artistes travaillent. C'est bon signe, en général."),
      choices: [
        { me: "Le plus récent, alors.", act: (c) => (c.sorties[0] ? "nav:/oeuvre/" + c.sorties[0].id : null), go: null, if: (c) => c.sorties.length > 0 },
        { me: "Merci.", go: "menu" },
      ] },
    menu: { expr: "neutre",
      say: ["Autre chose ?", "Je ⟨t'écoute.¦vous écoute.⟩", "Je ⟨t'en¦vous en⟩ prie, ⟨demande.¦demandez.⟩"],
      choices: [
        { me: "Quoi de neuf ?", go: "neuf", if: (c) => !c.titre && (c.sorties.length > 0 || !!c.prochaine) },
        { me: "⟨Fais-moi¦Faites-moi⟩ visiter.", go: "visite", if: (c) => !c.titre },
        { me: "Que me ⟨conseilles-tu¦conseillez-vous⟩ ?", go: "conseille", if: (c) => !c.titre },
        { me: "Comment je lance l'œuvre ?", go: "lancer", if: (c) => !!c.titre },
        { me: "Pour quel public ?", go: "public", if: (c) => !!c.titre },
        { me: "Comment ça marche, ici ?", go: "aide" },
        { me: "Merci, Inès.", go: "fin" },
      ],
    },
    fin: { expr: "sourire", say: (c) => (c.titre ? ["Bonne lecture.", "Je ⟨t'en¦vous en⟩ prie. ⟨Prends¦Prenez⟩ le temps de la lire."] : ["Bonne visite.", "⟨Prends¦Prenez⟩ ⟨ton¦votre⟩ temps. Les œuvres ne s'envolent pas.", "Au plaisir. *reprend son registre*"]), choices: [{ me: "Une question encore…", go: "menu" }] },
  },
};

// ctx : { h, titre, manque, nb, sansAffiche, sansResume, sansClasse, version, pick }
const nb = (k, n) => (k === n ? (n > 1 ? "toutes" : "elle") : String(k));
const inv = (c) => [c.sansAffiche && `${nb(c.sansAffiche, c.nb)} sans affiche`, c.sansResume && `${nb(c.sansResume, c.nb)} sans résumé`, c.sansClasse && `${nb(c.sansClasse, c.nb)} sans classification`].filter(Boolean);
export const INES_CREATEUR = {
  id: "ines_createur",
  start: () => "bonjour",
  nodes: {
    bonjour: { expr: "sourire",
      // 19 déc. (Brichel : « dis-moi bonjour, bonsoir, la base ; un peu d'accueil, même brute ») : elle accueille d'abord,
      // propose son aide ; les remarques attendent qu'on les demande
      say: (c) => { const bj = c.h >= 18 || c.h < 5 ? "Bonsoir" : "Bonjour"; const nm = c.nom ? " " + String(c.nom).split(" ")[0] : "";
        return c.titre ? [`${bj}${nm}. « ${c.titre} ». Je l'ai relue, si je puis dire.`, `${bj}. Ah, ⟨te¦vous⟩ voilà : j'étais justement devant « ${c.titre} ».`]
        : c.h < 5 ? [`Bonsoir${nm}. ⟨Tu¦Vous⟩ ne ⟨dors¦dormez⟩ pas non plus. *pose sa plume* La Station est calme, à cette heure. Je reste là.`]
        : [`${bj}${nm}, et bienvenue chez ⟨toi¦vous⟩. *lève les yeux de son registre* Je suis là si ⟨tu as¦vous avez⟩ besoin de moi.`,
          `${bj}${nm}. ⟨Prends¦Prenez⟩ ⟨ton¦votre⟩ temps : les œuvres ne vont nulle part. Une question, et je suis là.`,
          `${bj}. *ajuste ses lunettes* Contente de ⟨te¦vous⟩ voir. On regarde quelque chose ensemble, ou ⟨tu flânes¦vous flânez⟩ ?`,
          ...(inv(c).length ? [`${bj}${nm}, bienvenue. *referme un dossier* J'aurai deux ou trois remarques, quand ⟨tu voudras¦vous voudrez⟩. Rien de pressé.`] : [])]; },
      choices: [
        { me: "Des remarques ?", go: "remarques", if: (c) => !c.titre && (c.manquants || []).length > 0 },
        { me: "⟨Fais¦Faites⟩ l'inventaire.", go: "inventaire", if: (c) => !c.titre },
        { me: "Il manque quelque chose ?", go: "verif", if: (c) => !!c.titre },
        { me: "Comment écrire une bonne fiche ?", go: "fiche" },
        { me: "Comment les visiteurs la voient ?", go: "visiteur" },
        { me: "Quoi de neuf dans la Station ?", go: "nouveau" },
        { me: "Un conseil ?", go: "conseil" },
        { me: "Merci, Inès.", go: "fin" },
      ],
    },
    // les remarques, œuvre par œuvre, et l'emmener corriger
    remarques: { expr: "serieuse",
      say: (c) => `*Elle tourne son registre vers ⟨toi¦vous⟩.* ${(c.manquants || []).map((x) => `« ${x.titre} » : il manque ${x.manque.join(", ")}`).join(". ")}.${(c.sansAffiche + c.sansResume + c.sansClasse) > (c.manquants || []).reduce((n, x) => n + x.manque.length, 0) ? " Et quelques autres, je ⟨te¦vous⟩ les montrerai ensuite." : ""}\nUne œuvre mérite qu'on la présente correctement.`,
      choices: [{ me: (c) => `⟨Emmène-moi¦Emmenez-moi⟩ à « ${c.manquants[0].titre.slice(0, 40)} ».`, act: (c) => "nav:/oeuvre/" + c.manquants[0].id, go: null, if: (c) => (c.manquants || []).length > 0 }, { me: (c) => `⟨Emmène-moi¦Emmenez-moi⟩ à « ${c.manquants[1].titre.slice(0, 40)} ».`, act: (c) => "nav:/oeuvre/" + c.manquants[1].id, go: null, if: (c) => (c.manquants || []).length > 1 }, { me: (c) => `⟨Emmène-moi¦Emmenez-moi⟩ à « ${c.manquants[2].titre.slice(0, 40)} ».`, act: (c) => "nav:/oeuvre/" + c.manquants[2].id, go: null, if: (c) => (c.manquants || []).length > 2 }, { me: "Pourquoi c'est important ?", go: "inventaire2" }, { me: "Plus tard.", go: "menu" }] },
    inventaire: { expr: (c) => (inv(c).length ? "serieuse" : "heureuse"),
      say: (c) => (!c.nb ? "⟨Ta¦Votre⟩ Station est encore vide : aucune œuvre en ligne. Le jour où ⟨tu¦vous⟩ en ⟨publies¦publiez⟩ une, je l'examine." : inv(c).length ? `J'ai examiné ⟨tes¦vos⟩ ${c.nb} œuvre${s(c.nb)} : ${inv(c).join(", ")}.` : `${c.nb} œuvre${s(c.nb)}, toutes avec affiche, résumé et classification. *sourit* C'est assez rare pour que je le note.`),
      next: (c) => (inv(c).length ? "inventaire2" : "menu") },
    inventaire2: { expr: "neutre", say: (c) => `${c.sansAffiche ? "Une œuvre sans affiche, c'est une boutique sans enseigne : on passe devant sans entrer."
      : c.sansResume ? "Un résumé, c'est la première chose qu'on entend d'une œuvre. Sans lui, elle se tait."
      : "La classification dit à chacun si l'œuvre est pour lui. Sans elle, on hésite, et les plus jeunes ne sont pas protégés."} Le bouton Modifier, sur sa fiche, vous y mènera.`, next: "menu" },
    verif: { expr: (c) => ((c.manque || []).length ? "serieuse" : "surprise"), say: (c) => ((c.manque || []).length ? `Il manque ${c.manque.join(", ")}. Une œuvre mérite qu'on la présente correctement. Le bouton Modifier, sur la fiche, ⟨t'y¦vous y⟩ mènera.`
      : "Rien ne manque. Affiche, résumé, classification : tout est en ordre."), next: "menu" },
    fiche: { expr: "neutre", say: "Une bonne fiche répond à trois questions, dans cet ordre : de quoi ça parle, pour qui c'est, et pourquoi maintenant. Laquelle ⟨veux-tu¦voulez-vous⟩ travailler ?",
      choices: [{ me: "Le résumé.", go: "f_resume" }, { me: "L'affiche.", go: "f_affiche" }, { me: "La classification.", go: "f_classe" }, { me: "La licence.", go: "f_licence" }] },
    f_resume: { expr: "neutre", say: "Trois phrases. La première pose le personnage, la deuxième son problème, la troisième ce qu'il risque. Pas de fin, pas de liste de thèmes. ⟨Donne¦Donnez⟩ envie, ⟨n'explique¦n'expliquez⟩ pas.", next: "fiche2" },
    f_affiche: { expr: "neutre", say: "Une affiche doit se lire en petit. ⟨Regarde-la¦Regardez-la⟩ de loin, dans la grille : un visage, un objet, une couleur forte. Si on ne comprend rien à la taille d'un timbre, ⟨recommence.¦recommencez.⟩", next: "fiche2" },
    f_classe: { expr: "serieuse", say: "⟨Sois¦Soyez⟩ juste : ni plus, ni moins. ⟨Indique¦Indiquez⟩ les thèmes délicats, même brièvement. Un lecteur prévenu reste ; un lecteur surpris s'en va, et parfois il a raison.", next: "fiche2" },
    f_licence: { expr: "neutre", say: "⟨Dis¦Dites⟩ ce que l'on peut faire de ⟨ton¦votre⟩ travail : le lire, le partager, l'adapter, l'utiliser en classe. Une licence claire évite les malentendus, et elle protège ⟨ton¦votre⟩ nom.", next: "fiche2" },
    fiche2: { expr: "sourire", say: ["Une autre partie ?", "Nous continuons ?"],
      choices: [{ me: "Le résumé.", go: "f_resume" }, { me: "L'affiche.", go: "f_affiche" }, { me: "La classification.", go: "f_classe" }, { me: "La licence.", go: "f_licence" }, { me: "C'est noté.", go: "menu" }] },
    visiteur: { expr: "sourire", say: "⟨Passe¦Passez⟩ par « Voir comme un visiteur », dans le menu. ⟨Tu¦Vous⟩ ⟨verras¦verrez⟩ ⟨ta¦votre⟩ Station avec leurs yeux. C'est souvent instructif. Parfois cruel.", next: "menu" },
    nouveau: { expr: "neutre", say: (c) => `La Station est en version ${c.version || "récente"}. Le détail est dans les Paramètres, onglet Mises à jour. Rei ⟨te¦vous⟩ racontera la mécanique mieux que moi.`, next: "menu" },
    // les conseils, rangés par sujet : on choisit d'abord de quoi on parle
    conseil: { expr: "neutre", say: ["Volontiers. Sur quoi ?", "Un conseil sur quoi ? Choisis le sujet, je ne parle pas pour rien dire.".replace("Choisis", "⟨Choisis¦Choisissez⟩")],
      choices: [{ me: "La fiche d'une création.", go: "c_fiche" }, { me: "Lancer une œuvre.", go: "c_lancer" }, { me: "Les mondes.", go: "c_mondes" }, { me: "Le thème de ma Station.", go: "c_theme" }, { me: "Faire vivre ma Station.", go: "c_vivre" }, { me: "Comment ça marche, une création ?", go: "comment" }, { me: "Rien, merci.", go: "menu" }] },
    c_fiche: { expr: "neutre",
      say: ["Une fiche, c'est ce qu'on voit avant d'ouvrir l'œuvre : le titre, l'accroche, le résumé, l'affiche, la classification, la licence. Si l'une manque, le visiteur hésite.",
        "L'accroche tient en une ligne. Le résumé, en trois phrases. Ne ⟨mélange¦mélangez⟩ pas les deux : l'accroche attrape, le résumé raconte.",
        "Choisis bien la catégorie : Livres, Films, Séries, Tengoku Dojo, ou À venir. C'est elle qui range l'œuvre dans le bon rayon.".replace("Choisis", "⟨Choisis¦Choisissez⟩"),
        "L'image de fond n'est pas l'affiche. L'affiche se lit en petit, dans la grille ; l'image de fond habille la page de l'œuvre quand on y entre.",
        "Les « intentions de l'auteur » : quelques lignes sur pourquoi ⟨tu as¦vous avez⟩ fait cette œuvre. Les lecteurs les lisent plus qu'on ne croit.",
        "Les crédits, c'est sérieux. Chaque personne qui a aidé (illustration, musique, correction) a son nom et son rôle. À Alexandrie, on a trop écrit « Anonyme ».",
        "La classification dit à chacun si l'œuvre est pour lui. ⟨Sois¦Soyez⟩ juste : ni plus, ni moins, et ⟨indique¦indiquez⟩ les thèmes délicats.",
        "La licence dit ce que l'on peut faire de ⟨ton¦votre⟩ travail : le lire, le partager, l'adapter, l'utiliser en classe. Une seule phrase claire suffit."],
      choices: [{ me: "Un autre sur la fiche ?", go: "c_fiche" }, { me: "Un autre sujet.", go: "conseil" }, { me: "C'est noté.", go: "menu" }] },
    c_lancer: { expr: "neutre",
      say: ["« Lancer », sur la page d'une œuvre, c'est la porte d'entrée : il ouvre le premier chapitre. Tout le reste de la page (making of, autres mondes, licence, soutenir) vient après.",
        "Les chapitres s'ajoutent dans la fiche, partie « Lancer ». ⟨Tu peux¦Vous pouvez⟩ en rendre quelques-uns gratuits : le lecteur goûte avant de s'engager.",
        "Sous la page d'une œuvre, « Chapitres · accès direct » permet de sauter à un chapitre. Un titre par chapitre aide énormément ⟨tes¦vos⟩ lecteurs à s'y retrouver.",
        "Une œuvre peut être « À venir » : elle a sa fiche, son affiche, mais pas encore de chapitres. C'est une bonne façon d'annoncer sans attendre que tout soit fini.",
        "Le « Making of », c'est l'atelier montré : esquisses, versions, coulisses. Il donne envie de revenir, même entre deux chapitres."],
      choices: [{ me: "Un autre sur le lancement ?", go: "c_lancer" }, { me: "Un autre sujet.", go: "conseil" }, { me: "C'est noté.", go: "menu" }] },
    c_mondes: { expr: "neutre",
      say: ["Un monde, c'est un univers qui réunit plusieurs œuvres. ⟨Indique-le¦Indiquez-le⟩ dans le champ « Monde » de la fiche : la page du monde rassemble alors toutes ses œuvres.",
        "Chaque monde doit avoir son identité : son nom, sa description, son ambiance. Si deux mondes se ressemblent, le visiteur ne sait plus où il est.",
        "La description d'un monde se modifie depuis sa page. Deux ou trois phrases : où l'on est, quand, et ce qui y menace.",
        "« Autres mondes », sur la page d'une œuvre, montre ⟨tes¦vos⟩ autres univers. C'est le meilleur endroit pour qu'un lecteur passe d'une œuvre à l'autre.",
        "Le fond d'une œuvre peut suivre le thème de son monde (« D'après le thème du monde ») : toutes les œuvres d'un même univers se reconnaissent alors au premier regard."],
      choices: [{ me: "Un autre sur les mondes ?", go: "c_mondes" }, { me: "Un autre sujet.", go: "conseil" }, { me: "C'est noté.", go: "menu" }] },
    c_theme: { expr: "neutre",
      say: ["Le thème habille toute la Station : couleurs, typographie, fond, menu. Il se choisit dans les Paramètres, Apparence, Thèmes.",
        "⟨Choisis¦Choisissez⟩ un thème qui ressemble à ⟨tes¦vos⟩ œuvres, pas à la mode. Un visiteur doit sentir ⟨ton¦votre⟩ univers avant d'avoir lu un mot.",
        "Un thème se compose : les blocs de l'accueil, les pages, le menu, le mouvement, le fond. ⟨Change¦Changez⟩ une chose à la fois, et ⟨regarde¦regardez⟩ comme un visiteur.",
        "Le fond peut être un décor peint, une image, une vidéo. Sobre de préférence : c'est le décor, pas la pièce.",
        "Pour vérifier ⟨ton¦votre⟩ thème, ⟨passe¦passez⟩ par « Voir comme un visiteur », dans le menu. Sur téléphone aussi : la plupart des visiteurs y sont."],
      choices: [{ me: "Un autre sur le thème ?", go: "c_theme" }, { me: "Un autre sujet.", go: "conseil" }, { me: "C'est noté.", go: "menu" }] },
    // comment se compose une création, pas à pas
    comment: { expr: "neutre", say: "Une création se fait en quatre temps. D'abord, « Nouvelle création », dans le menu : on lui donne un titre, une accroche, une catégorie.", next: "comment2" },
    comment2: { expr: "neutre", say: "Ensuite, on l'habille : l'affiche, l'image de fond, éventuellement le monde auquel elle appartient et l'objet (un livre, un Codex).", next: "comment3" },
    comment3: { expr: "neutre", say: "Puis on la remplit : les chapitres, dans la partie « Lancer ». La musique de lecture, si ⟨tu veux¦vous voulez⟩. Les crédits et la licence.", next: "comment4" },
    comment4: { expr: "sourire", say: "Enfin, on la publie. Je passe alors la voir, et je ⟨te¦vous⟩ dis s'il manque quelque chose. C'est mon métier.",
      choices: [{ me: "Un conseil sur la fiche ?", go: "c_fiche" }, { me: "Un autre sujet.", go: "conseil" }, { me: "Merci.", go: "menu" }] },
    c_vivre: { expr: "neutre",
      say: ["Un résumé de trois phrases vaut mieux qu'un résumé de trois paragraphes. ⟨Donne¦Donnez⟩ envie, ⟨n'explique¦n'expliquez⟩ pas.",
        "La classification protège ⟨tes¦vos⟩ lecteurs, et ⟨te¦vous⟩ protège aussi. ⟨Sois¦Soyez⟩ juste : ni plus, ni moins.",
        "Le journal de bord, c'est ⟨ta¦votre⟩ voix. Trois lignes suffisent. Les lecteurs aiment savoir qu'il y a quelqu'un derrière les œuvres.",
        "Une sortie régulière fidélise mieux qu'une sortie spectaculaire. Le planning est là pour ça.",
        "⟨Réponds¦Répondez⟩ aux mots de ⟨tes¦vos⟩ lecteurs. Même brièvement. Un lecteur à qui l'on a répondu revient.",
        "⟨Mets¦Mettez⟩ une œuvre à la une, et ⟨change-la¦changez-la⟩ de temps en temps. Une vitrine qui ne bouge pas, on ne la regarde plus.",
        "⟨Garde¦Gardez⟩ ⟨tes¦vos⟩ premières versions. Un jour, quelqu'un voudra voir le chemin.",
        "Cent lecteurs qui reviennent valent mieux que dix mille qui passent. ⟨Écris¦Écrivez⟩ pour ceux qui reviennent.",
        "Une lettre d'information, même rare, ⟨te¦vous⟩ relie à ⟨tes¦vos⟩ lecteurs sans dépendre d'un réseau qui peut changer ses règles demain.",
        "⟨Propose¦Proposez⟩ plusieurs façons de ⟨te¦vous⟩ suivre : une œuvre à prix doux, une édition soignée, un geste de soutien. Chacun donne ce qu'il peut.",
        "Une affiche soignée est la première page de ⟨ton¦votre⟩ œuvre. On juge un livre à sa couverture ; autant qu'elle dise vrai.",
        "⟨Annonce¦Annoncez⟩ une sortie un peu avant. Un compte à rebours donne aux lecteurs le temps de ⟨t'attendre.¦vous attendre.⟩",
        "⟨Montre¦Montrez⟩ ⟨ton¦votre⟩ atelier, de temps en temps : une esquisse, une page raturée. Les lecteurs aiment voir les mains derrière l'œuvre.",
        "Une œuvre qu'on ne montre à personne n'existe pas encore tout à fait. ⟨Publie.¦Publiez.⟩ Même un fragment.",
        "⟨Remercie¦Remerciez⟩ par leur nom ceux qui ⟨te¦vous⟩ soutiennent, s'ils le veulent bien. Un nom cité, c'est un lien qui tient.",
        "⟨Écris¦Écrivez⟩ ⟨ta¦votre⟩ biographie à la troisième personne, en quatre lignes. Ce que ⟨tu¦vous⟩ ⟨fais,¦faites,⟩ ce qui ⟨t'anime,¦vous anime,⟩ où l'on ⟨te¦vous⟩ trouve.",
        "⟨Fixe¦Fixez⟩ ⟨tes¦vos⟩ prix sans ⟨t'excuser.¦vous excuser.⟩ Une œuvre a de la valeur parce qu'elle a demandé du temps. Le ⟨tien.¦vôtre.⟩",
        "Ne ⟨compare¦comparez⟩ pas ⟨tes¦vos⟩ chiffres à ceux des autres Stations. ⟨Compare-les¦Comparez-les⟩ aux ⟨tiens,¦vôtres,⟩ le mois dernier.",
        "Une Station se visite comme une maison : ⟨soigne¦soignez⟩ l'entrée. ⟨Ton¦Votre⟩ œuvre à la une, une phrase d'accueil, et c'est tout."],
      choices: [{ me: "Un autre pour faire vivre ma Station ?", go: "c_vivre" }, { me: "Un autre sujet.", go: "conseil" }, { me: "C'est noté.", go: "menu" }],
    },
    menu: { expr: "neutre",
      say: ["Autre chose ?", "Je ⟨t'écoute.¦vous écoute.⟩"],
      choices: [
        { me: "L'inventaire.", go: "inventaire", if: (c) => !c.titre },
        { me: "Il manque quelque chose ?", go: "verif", if: (c) => !!c.titre },
        { me: "Une bonne fiche ?", go: "fiche" },
        { me: "Un conseil ?", go: "conseil" },
        { me: "C'est tout, merci.", go: "fin" },
      ],
    },
    fin: { expr: "sourire", say: ["Je ⟨t'en¦vous en⟩ prie. Au travail.", "Bien. Je retourne à mes rayonnages.", "*rouvre son registre* Je note tout. ⟨Tu¦Vous⟩ le ⟨sais.¦savez.⟩"], choices: [{ me: "Inès, encore une chose…", go: "menu" }] },
  },
};
