// Les branchements : quel son pour quel moment de la Station. L'admin choisit (Réglages › Sons de la Station, ou la page de tri),
// les visiteurs entendent ce choix. Sans choix, c'est la proposition ci-dessous qui joue.
// Identifiants : sNNN (un son Candy ou Next Gen UI), cNN (une composition de plusieurs sons), o:pack/fichier (un ancien pack), aucun (silence).
// Les sons par défaut de Nexus : Candy et Crépuscule pour presque tout ; Next Gen UI seulement pour les moments « machine » (démarrage, écrans, clavier).
// Un ancien défaut encore enregistré dans les branchements (Next Gen UI) suit le nouveau défaut ; un son choisi exprès reste.
export const ANCIENS_DEFAUTS = {"choisir": "s043", "onglet": "s044", "fermer": "s106", "revenir": "s143", "ajouter": "s045", "enregistrer": "s054", "erreur": "s112", "message": "s036"};
export const FAMILLES = [
  { k: "grands", t: "Les grands moments", m: [
    { k: "splash", t: "Splash de la Station", d: "Le lapin apparaît, le logo se pose : le tout premier son.", def: "c03", sug: ["c03", "c55", "c56", "c20", "c58", "c15", "c60", "c16", "c61", "c62", "c48", "c64", "c49", "c65", "c51", "c68", "c74", "c52", "c54", "c77", "s124", "s070", "s132", "s066", "s126", "s062"] },
    { k: "materialisation", t: "Entrer dans un univers", d: "La matérialisation : on entre dans la Station d’un artiste ou dans le monde d’une œuvre.", def: "c04", sug: ["c04", "c27", "s066", "c28", "s130", "s062", "s070", "c33", "s064", "c34"] },
    { k: "atelier_entrer", t: "Entrer dans l’Atelier", d: "Le splash de l’Atelier : la porte de l’espace de création s’ouvre.", def: "labo", sug: ["labo", "c11", "c09", "c12", "c42", "c43"] },
    { k: "lancer_jeu", t: "Lancer un jeu", d: "Une création jouable démarre (Arcade, émulateur, jeu de l’Atelier).", def: "c08", sug: ["c37", "c08", "s069", "s003", "s126", "s017", "s124", "s132", "s127"] },
    { k: "lancer_livre", t: "Ouvrir un livre", d: "Le livre ou le manuscrit s’ouvre (lancement format Livre).", def: "s069", sug: ["c37", "c08", "s069", "s003", "s126", "s017", "s124", "s132", "s127"] },
    { k: "lancer_codex", t: "Ouvrir un codex", d: "Le Codex s’ouvre.", def: "s017", sug: ["c37", "c08", "s069", "s003", "s126", "s017", "s124", "s132", "s127"] },
    { k: "lancer_vhs", t: "Lancer une VHS", d: "Une vidéo démarre (format VHS).", def: "c37", sug: ["c37", "c08", "s069", "s003", "s126", "s017", "s124", "s132", "s127"] },
    { k: "lancer_vinyle", t: "Lancer un vinyle", d: "Un album démarre (format Vinyle ou CD).", def: "s126", sug: ["c37", "c08", "s069", "s003", "s126", "s017", "s124", "s132", "s127"] },
    { k: "monde_ouvrir", t: "Ouvrir un monde (défaut)", d: "Le son d’entrée d’un monde, quand le monde n’en a pas choisi.", def: "s066", sug: ["c28", "c29", "c32", "s066", "s062", "s070", "s068", "s067", "s063", "s071"] },
  ] },
  { k: "quetes", t: "Quêtes et récompenses", m: [
    { k: "quete_nouvelle", t: "Nouvelle quête", d: "Une quête apparaît dans le journal.", def: "s020", sug: ["s020", "s027", "s031"] },
    { k: "quete_etape", t: "Étape validée", d: "Une étape d’une quête est remplie.", def: "s018", sug: ["s018", "s019", "s054", "s029", "o:crepuscule/grant0"] },
    { k: "quete_finie", t: "Quête accomplie", d: "La quête est terminée.", def: "c05", sug: ["c05", "s015", "s016", "s019", "s022"] },
    { k: "artefact", t: "Artefact gagné", d: "Un artefact rejoint la collection.", def: "c06", sug: ["c06", "s017", "s022", "s002"] },
    { k: "debloquer", t: "Quelque chose se débloque", d: "Un lieu, un thème ou une fonction s’ouvre.", def: "s025", sug: ["s025", "s024", "s054", "o:crepuscule/grant0"] },
  ] },
  { k: "equipe", t: "L’Équipe", m: [
    { k: "equipe_bulle", t: "Une bulle s’ouvre", d: "Une fille de l’Équipe a quelque chose à dire.", def: "s031", sug: ["s031", "s027", "s028", "s036", "o:crepuscule/open0"] },
    { k: "equipe_suite", t: "Réplique suivante", d: "On passe à la réplique d’après.", def: "s032", sug: ["s032", "s038", "s027", "o:crepuscule/nav0"] },
    { k: "lien_monte", t: "Le lien monte", d: "Le lien avec une fille de l’Équipe gagne un niveau.", def: "s029", sug: ["s029", "s018", "s015"] },
    { k: "equipe_part", t: "Elle s’en va", d: "La bulle se ferme, elle repart.", def: "s030", sug: ["s030", "s106", "s143"] },
    { k: "secret", t: "Secret révélé", d: "Une confidence, un secret débloqué.", def: "s033", sug: ["s033", "s017", "s034"] },
    { k: "elise_idee", t: "Élise a une idée", d: "Élise propose une amélioration (Nexus Shop).", def: "s034", sug: ["s034", "s031", "s027"] },
    { k: "message", t: "Message reçu", d: "Un message arrive.", def: "s031", sug: ["s031", "s036", "s028", "o:crepuscule/nav1"] },
  ] },
  { k: "effaceurs", t: "Effaceurs et alertes", m: [
    { k: "effaceurs_arrivent", t: "Les Effaceurs arrivent", d: "Une présence se manifeste.", def: "c07", sug: ["c07", "s086", "s063", "s064"] },
    { k: "incursion", t: "Incursion", d: "L’incursion commence.", def: "c10", sug: ["c24", "c18", "c10", "s087", "s095", "s123"] },
    { k: "effaceur_coup", t: "Coup des Effaceurs", d: "Un impact, un effacement.", def: "s088", sug: ["s088", "s092", "s097"] },
    { k: "glitch", t: "Écran brouillé", d: "Une donnée se corrompt.", def: "s090", sug: ["s090", "s091"] },
    { k: "alerte", t: "Alerte de la Sentinelle", d: "Sayuri suit une menace.", def: "s096", sug: ["s096", "s095", "s094"] },
    { k: "defense_rate", t: "Défense qui rate", d: "La défense échoue.", def: "s097", sug: ["s097", "s092", "s112"] },
    { k: "panne", t: "Panne", d: "Tout s’éteint.", def: "s092", sug: ["s092", "s098"] },
  ] },
  { k: "tour", t: "La tour et Nexus OS", m: [
    { k: "tour_entrer", t: "Entrer dans la tour", d: "Le code est bon, la tour s’ouvre.", def: "c09", sug: ["c09", "s080", "s024", "s140"] },
    { k: "code_faux", t: "Mauvais code", d: "Le code de la tour est refusé.", def: "s093", sug: ["s093", "s112", "s094"] },
    { k: "nexus_os", t: "Ouvrir Nexus OS", d: "Le bureau Nexus OS s’allume.", def: "s083", sug: ["s083", "s082", "s084"] },
    { k: "carte", t: "La carte s’affiche", d: "La carte de la Station.", def: "s136", sug: ["s136", "s084"] },
    { k: "stats", t: "Les chiffres s’affichent", d: "Statistiques, courbes.", def: "s137", sug: ["s137", "s141", "s085"] },
    { k: "connexion", t: "Connexion", d: "Quelqu’un se connecte, bienvenue.", def: "s026", sug: ["s026", "s116", "s122"] },
    { k: "eteindre", t: "Se déconnecter", d: "On éteint, on part.", def: "s098", sug: ["s098", "s106"] },
  ] },
  { k: "gestes", t: "Les gestes", m: [
    { k: "survol", t: "Survol", d: "La souris passe sur un élément.", def: "s038", sug: ["s038", "o:minimal/hover0", "o:cristal/hover0", "o:crepuscule/hover0"] },
    { k: "choisir", t: "Choisir", d: "Un clic sur un choix.", def: "o:crepuscule/select0", sug: ["o:crepuscule/select0", "s043", "s044", "s038", "o:crepuscule/select1"] },
    { k: "onglet", t: "Onglet, champ", d: "Changer d’onglet, entrer dans un champ.", def: "o:crepuscule/nav0", sug: ["o:crepuscule/nav0", "s044", "s043", "o:crepuscule/nav1"] },
    { k: "ouvrir", t: "Ouvrir", d: "Ouvrir une fiche ou un panneau.", def: "s099", sug: ["s099", "s105", "s077", "o:crepuscule/open0"] },
    { k: "fermer", t: "Fermer", d: "Fermer, mettre en veille.", def: "o:crepuscule/close0", sug: ["o:crepuscule/close0", "s106", "s143"] },
    { k: "revenir", t: "Revenir", d: "Revenir en arrière.", def: "o:crepuscule/back0", sug: ["o:crepuscule/back0", "s143", "s144"] },
    { k: "ajouter", t: "Ajouter", d: "Ajouter au panier, aux envies.", def: "s028", sug: ["s028", "s045", "s054", "o:crepuscule/grant0"] },
    { k: "enregistrer", t: "Enregistrer", d: "Une modification est enregistrée.", def: "o:crepuscule/grant0", sug: ["o:crepuscule/grant0", "s054", "s052", "s045"] },
    { k: "publier", t: "Publier", d: "Une œuvre est mise en ligne.", def: "s025", sug: ["s025", "s054", "s018", "o:crepuscule/grant0"] },
    { k: "erreur", t: "Erreur", d: "Quelque chose ne marche pas, sans agresser.", def: "o:crepuscule/oops0", sug: ["o:crepuscule/oops0", "s112", "s030", "s093"] },
    { k: "clavier", t: "Clavier", d: "Une touche frappée.", def: "s057", sug: ["s057", "s058", "aucun"] },
  ] },
  { k: "transitions", t: "Transitions", m: [
    { k: "page", t: "Changer de page", d: "Une page remplace l’autre.", def: "s076", sug: ["s076", "s081", "o:crepuscule/nav1"] },
    { k: "parametres_ouvrir", t: "Ouvrir les Paramètres", d: "La page des réglages de la Station s’ouvre.", def: "s081", sug: ["s081", "s076", "s079", "s038", "aucun"] },
    { k: "fiche_ouvrir", t: "Ouvrir la fiche d’une œuvre", d: "L’éditeur « Modifier l’œuvre » s’ouvre.", def: "s077", sug: ["s077", "s081", "s076", "s038", "aucun"] },
    { k: "monde_editeur", t: "Ouvrir l’éditeur de monde", d: "On entre dans l’édition d’un monde (couleurs, polices, disposition).", def: "s079", sug: ["s079", "s081", "s077", "s038", "aucun"] },
    { k: "tiroir", t: "Ouvrir un tiroir", d: "Un panneau glisse.", def: "s077", sug: ["s077", "s099", "o:crepuscule/open0"] },
    { k: "monde_monde", t: "D’un monde à l’autre", d: "Passer d’un monde à un autre.", def: "s079", sug: ["s079", "s081", "c04"] },
    { k: "ecran", t: "Un écran s’allume", d: "Un écran de machine s’allume.", def: "s082", sug: ["s082", "s083"] },
  ] },
  { k: "radio", t: "Radio et musique", m: [
    { k: "radio_jingle", t: "Jingle de la Radio", d: "Entre deux émissions.", def: "s124", sug: ["s124", "s125", "s128", "s129", "s130", "s131", "s135"] },
    { k: "titre_suivant", t: "Titre suivant", d: "On passe au titre d’après.", def: "s134", sug: ["s134", "s127", "s129"] },
    { k: "episode", t: "Nouvel épisode", d: "Un épisode ou un titre arrive.", def: "s127", sug: ["s127", "s128", "s135"] },
    { k: "fin_album", t: "Fin d’album", d: "Le dernier titre se termine.", def: "s126", sug: ["s126", "s132"] },
  ] },
];
export const MOMENTS = Object.fromEntries(FAMILLES.flatMap((f) => f.m.map((m) => [m.k, m])));
