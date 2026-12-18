// Les désaccords (18 déc., Brichel) : pour que les petites disputes ne soient pas toujours les mêmes (Mina et le cadre penché d'Inès).
// D'autres paires, d'autres sujets, d'autres fins : on se réconcilie, on reste fâchées, on te demande de trancher, quelqu'un admet avoir eu tort.
// Même style que events.js : gestes filmables, au présent, le quotidien d'abord. Mina vouvoie tout le monde ; les autres se tutoient entre elles.

export const EVENTS4 = [
  // Élise et Rei : la vitesse contre le soin
  { id: "d_ruban", ensemble: true, titre: "Le ruban adhésif", host: "rei", where: ["atelier"], nodes: {
    a: { who: "elise", expr: "surprise", say: "*Élise est penchée sur l'établi. Elle tient une cartouche NX entre deux doigts, comme un oiseau blessé. Tout autour, du ruban adhésif gris.*\n« Rei. Qu'est-ce que c'est que ça ? »", next: "b" },
    b: { who: "rei", expr: "sourire", say: "« Une réparation ! Le connecteur bougeait. Maintenant, il ne bouge plus. »", next: "c" },
    c: { who: "elise", expr: "inquiete", say: "« Il ne bouge plus parce qu'il est momifié. J'ai mis trois semaines à dessiner ce connecteur. »", next: "d" },
    d: { who: "rei", expr: "serieuse", say: "*Rei croise les bras.*\n« Et moi trois minutes à le sauver. Le Capitaine en avait besoin ce soir, pas dans trois semaines. »", next: "e" },
    e: { who: "elise", expr: "neutre", say: "*Elles se tournent toutes les deux vers ⟨toi¦vous⟩ en même temps.*", choices: [
      { me: "Rei a bien fait. Ça marche, c'est l'essentiel.", lien: { rei: 1, elise: -1 }, go: "f" },
      { me: "Élise a raison. On répare proprement, même si c'est plus long.", lien: { elise: 1, rei: -1 }, go: "g" },
      { me: "Le ruban ce soir, la vraie pièce demain. Ensemble.", go: "h" },
    ] },
    f: { who: "elise", expr: "neutre", say: "« Bien. *Elle repose la cartouche avec une délicatesse exagérée.* Je viendrai l'enlever demain. Avec des pincettes. Et un peu de chagrin. »", next: "@start" },
    g: { who: "rei", expr: "rougit", say: "*Rei décolle le ruban, centimètre par centimètre, en marmonnant.*\n« Ça marchait. Je dis ça, je dis rien. »", next: "@start" },
    h: { who: "rei", expr: "heureuse", say: "*Rei tend un rouleau à Élise. Élise le regarde longtemps, puis arrache un morceau, très droit, avec les dents.*\n« Si tu le dis à quelqu'un… »\n« Jamais. »", next: "@start" },
  } },
  // Mina et Inès : pas le cadre, cette fois. La musique de l'entrée.
  { id: "d_musique_entree", titre: "La musique de l'entrée", host: "ines", where: ["station"], nodes: {
    a: { who: "mina", expr: "sourire", say: "*Dans l'oreillette d'Inès, la voix de Mina, lumineuse :*\n« Inès, j'ai préparé une petite musique pour l'entrée. Quelque chose de doux. Les visiteurs se sentent attendus. »", next: "b" },
    b: { who: "ines", expr: "serieuse", say: "« Non. »", next: "c" },
    c: { who: "mina", expr: "neutre", say: "« Vous ne l'avez pas écoutée. »", next: "d" },
    d: { who: "ines", expr: "neutre", say: "« Pas besoin. Ici, la première chose qu'on entend, ce sont les œuvres. Pas un ascenseur. »\n*Elle ⟨te¦vous⟩ regarde.* « ⟨Toi¦Vous⟩, qu'est-ce que ⟨tu en penses¦vous en pensez⟩ ? ⟨Tu es¦Vous êtes⟩ entré·e sans musique. C'était si triste ? »", choices: [
      { me: "Le silence, c'est bien. On entend les œuvres.", lien: { ines: 1, mina: -1 }, go: "e" },
      { me: "Une musique douce, ce serait accueillant.", lien: { mina: 1, ines: -1 }, go: "f" },
      { me: "Et si le visiteur choisissait ?", go: "g" },
    ] },
    e: { who: "mina", expr: "neutre", say: "« Très bien. *un silence, puis plus bas* Je la garderai pour le hall du Marketplace. Là-bas, au moins, on m'écoute. »", next: "@start" },
    f: { who: "ines", expr: "neutre", say: "*Inès soupire par le nez.*\n« Alors très bas. Et elle s'arrête dès qu'on entre dans une salle. C'est ma seule condition. »\n« Accordé », dit Mina, beaucoup trop vite.", next: "@start" },
    g: { who: "ines", expr: "sourire", say: "*Inès et Mina se taisent en même temps. C'est rare.*\n« …Un bouton », dit Inès.\n« Un joli bouton », dit Mina.\n« Un bouton. » *Elle coupe l'oreillette. Elle sourit quand même.*", next: "@start" },
  } },
  // Sayuri et Rei : les sœurs, la sécurité
  { id: "d_postit", titre: "Le papillon jaune", host: "rei", where: ["atelier"], createur: true, nodes: {
    a: { who: "sayuri", expr: "serieuse", say: "*Grésillement. La voix de Sayuri, plate :*\n« Rei. Le papillon jaune collé sous ton écran. »", next: "b" },
    b: { who: "rei", expr: "surprise", say: "*Rei se penche, arrache un petit papier, le cache dans son poing.*\n« Quel papillon ? »", next: "c" },
    c: { who: "sayuri", expr: "neutre", say: "« Celui où il y a écrit ton code d'accès. En majuscules. Avec un cœur. »", next: "d" },
    d: { who: "rei", expr: "rougit", say: "« C'est pour ne pas l'oublier ! Tu m'as fait changer de code trois fois ce mois-ci ! »", next: "e" },
    e: { who: "sayuri", expr: "serieuse", say: "« Quatre. Et ce sera cinq. Tout de suite. »", next: "f" },
    f: { who: "rei", expr: "neutre", say: "*Rei tape quelque chose en grognant. À ⟨toi¦vous⟩, tout bas :*\n« Elle a raison. C'est ça le pire, elle a toujours raison sur les codes. » *Elle froisse le papier, le met dans sa poche, puis le ressort et le déchire en tout petits morceaux.* « Voilà. Contente ? »\n*Dans l'oreillette, rien. Puis :* « Oui. »", next: "@start" },
  } },
  // Mina et Rei : le planning à la minute
  { id: "d_planning", titre: "Le planning à la minute", host: "rei", where: ["atelier"], nodes: {
    a: { who: "rei", expr: "inquiete", say: "*Rei tient une feuille à bout de bras. Elle la tourne. La retourne.*\n« Mina m'a envoyé le planning de la maintenance de demain. À la minute. Regarde : 9 h 14, vérifier le joint. 9 h 17, le joint est vérifié. »", next: "b" },
    b: { who: "mina", expr: "sourire", say: "*L'oreillette crépite.*\n« Bonjour Rei. Un planning précis, c'est un planning qui se tient. Vous avez des questions ? »", next: "c" },
    c: { who: "rei", expr: "serieuse", say: "« Une seule. Qu'est-ce qui se passe à 9 h 15 si le joint ne veut pas ? »", next: "d" },
    d: { who: "mina", expr: "neutre", say: "« Il voudra. »", next: "e" },
    e: { who: "rei", expr: "heureuse", say: "*Rei attrape un crayon, barre toute la feuille et écrit en travers, en grosses lettres. Elle la prend en photo et l'envoie.*\n« Nouveau planning : entre le café et le moment où ça marche. »", next: "f" },
    f: { who: "mina", expr: "neutre", say: "*Un long silence dans l'oreillette.*\n« …Je l'accepte. Je le déteste profondément, mais je l'accepte. Le café sera à quelle heure ? »\n« Tu vois, quand tu veux. »", next: "@start" },
  } },
  // Inès et Élise : un nom pour une salle
  { id: "d_nom_salle", titre: "Le nom de la salle", host: "ines", where: ["station"], nodes: {
    a: { who: "elise", expr: "heureuse", say: "*La voix d'Élise dans l'oreillette, toute légère :*\n« Inès, pour la nouvelle salle, j'ai trouvé un nom. *Là où les images se souviennent.* »", next: "b" },
    b: { who: "ines", expr: "neutre", say: "*Inès ferme les yeux une seconde.*\n« Élise. C'est la salle des affiches. »", next: "c" },
    c: { who: "elise", expr: "inquiete", say: "« Oui, mais les affiches se souviennent des films… »", next: "d" },
    d: { who: "ines", expr: "serieuse", say: "« Un visiteur qui cherche les affiches doit trouver les affiches. Sans poème. Le poème, c'est l'œuvre qui le fait. Pas la porte. »", next: "e" },
    e: { who: "elise", expr: "neutre", say: "*Un petit silence blessé.*\n« Tu as raison. Je déteste quand tu as raison comme ça, sans ménagement. »", next: "f" },
    f: { who: "ines", expr: "sourire", say: "*Inès regarde la plaque vierge au-dessus de la porte. Elle prend un feutre.*\n« *Les affiches.* Et en dessous, tout petit : *là où les images se souviennent.* » *À ⟨toi¦vous⟩ :* « Ne lui dis pas que j'ai cédé. Elle en parlerait pendant des semaines. »\n« Je vous entends, Inès », dit Élise, ravie.", next: "@start" },
  } },
  // le dernier biscuit : pas vraiment une dispute
  { id: "d_biscuit", ensemble: true, titre: "Le dernier biscuit", host: "rei", where: ["atelier"], nodes: {
    a: { who: "rei", expr: "neutre", say: "*Sur l'établi, une boîte en fer. Dedans, un seul biscuit. Rei tend la main. Une autre main se pose sur le couvercle. Inès, passée chercher un tournevis.*", next: "b" },
    b: { who: "ines", expr: "serieuse", say: "« J'ai apporté cette boîte. »", next: "c" },
    c: { who: "rei", expr: "serieuse", say: "« J'ai réparé ton éclairage. Deux fois. »", next: "d" },
    d: { who: "ines", expr: "neutre", say: "« Une fois. La deuxième, c'était la même panne que tu avais mal réparée la première. »", next: "e" },
    e: { who: "punk", expr: "neutre", say: "*Bip.* *Un bras métallique passe entre elles, prend le biscuit, et Punk repart en roulant, très vite, en clignotant trois fois.*", next: "f" },
    f: { who: "rei", expr: "heureuse", say: "*Rei et Inès regardent la porte. Puis la boîte vide. Puis elles éclatent de rire en même temps.*\n« Il ne mange même pas ! »\n« Il le donne à Sayuri. Il fait ça tout le temps. »", next: "@start" },
  } },
  // Sayuri et Mina : un message de sécurité
  { id: "d_message_secu", titre: "Quatre mots", host: "rei", where: ["atelier"], createur: true, nodes: {
    a: { who: "mina", expr: "sourire", say: "*Deux voix dans l'oreillette, en même temps. Rei grimace et baisse le volume.*\n« …et donc, chère créatrice, cher créateur, afin de garantir votre tranquillité, nous vous invitons, si vous le souhaitez… »", next: "b" },
    b: { who: "sayuri", expr: "serieuse", say: "« Trop long. *Change ton mot de passe.* Quatre mots. »", next: "c" },
    c: { who: "mina", expr: "neutre", say: "« Quatre mots, c'est un ordre, Sayuri. On ne donne pas d'ordre à nos artistes. »", next: "d" },
    d: { who: "sayuri", expr: "neutre", say: "« Quarante mots, personne ne les lit. »\n*Rei ⟨te¦vous⟩ tend l'oreillette en haussant les épaules.* « Tranche, toi. Moi, je ne m'en mêle pas. Elles sont pires que moi. »", choices: [
      { me: "Court. Sayuri a raison.", lien: { sayuri: 1, mina: -1 }, go: "e" },
      { me: "Poli. Mina a raison.", lien: { mina: 1, sayuri: -1 }, go: "f" },
      { me: "Une phrase. Courte, et polie.", go: "g" },
    ] },
    e: { who: "mina", expr: "neutre", say: "« Bien. *Change ton mot de passe.* *un soupir* …Je peux au moins mettre un point ? »\n« Un point », accorde Sayuri.", next: "@start" },
    f: { who: "sayuri", expr: "neutre", say: "*Un silence. Puis Sayuri :* « Alors en gras. Le mot de passe en gras. »\n« Accordé », dit Mina.", next: "@start" },
    g: { who: "sayuri", expr: "sourire", say: "*Les deux voix réfléchissent.*\n« *Pense à changer ton mot de passe.* » propose Sayuri.\n« …C'est parfait », dit Mina, et elle a l'air surprise de le dire.", next: "@start" },
  } },
  // Sayuri et Inès : fermer la Station la nuit ? Elles ne tombent pas d'accord.
  { id: "d_nuit", titre: "La porte de nuit", host: "ines", where: ["station"], nodes: {
    a: { who: "sayuri", expr: "serieuse", say: "*La voix de Sayuri, dans l'oreillette :*\n« Inès. Cette nuit, maintenance du hall. Je ferme les salles de deux heures à quatre heures. »", next: "b" },
    b: { who: "ines", expr: "serieuse", say: "« Non. »", next: "c" },
    c: { who: "sayuri", expr: "neutre", say: "« Ce n'était pas une question. »", next: "d" },
    d: { who: "ines", expr: "neutre", say: "« Il y a des gens qui ne dorment pas, Sayuri. C'est à deux heures du matin qu'ils ont le plus besoin d'un endroit où regarder quelque chose de beau. Tu fais ta maintenance salle par salle. Une reste ouverte. »", next: "e" },
    e: { who: "sayuri", expr: "neutre", say: "*Long silence.*\n« Ça double le temps. »\n« Alors ça double le temps. »", next: "f" },
    f: { who: "ines", expr: "neutre", say: "*Inès coupe l'oreillette. À ⟨toi¦vous⟩ :*\n« Elle va le faire à sa façon. Moi aussi. On en reparlera demain, et on ne sera toujours pas d'accord. » *Elle va poser une petite lampe allumée au fond de la salle trois. Juste au cas où.*", next: "@start" },
  } },
  // Mina reconnaît une erreur
  { id: "d_mina_tort", titre: "Mina avait tort", host: "rei", where: ["atelier"], nodes: {
    a: { who: "mina", expr: "neutre", say: "*L'oreillette crépite. Mina se racle la gorge. Deux fois.*\n« Rei. À propos de l'ancien monte-charge. Celui que je voulais faire retirer. »", next: "b" },
    b: { who: "rei", expr: "surprise", say: "*Rei pose lentement sa clé.*\n« Oui… ? »", next: "c" },
    c: { who: "mina", expr: "rougit", say: "« Le nouveau est en panne. L'ancien a fonctionné toute la matinée. Vous aviez raison de le garder. »", next: "d" },
    d: { who: "rei", expr: "heureuse", say: "*Rei se tourne vers ⟨toi¦vous⟩, les yeux immenses.*\n« ⟨Tu as¦Vous avez⟩ entendu ? Mina, tu peux répéter ? Il y a un témoin. »", next: "e" },
    e: { who: "mina", expr: "neutre", say: "« Je ne répéterai pas. Et je le nierai devant l'Équipe. *un silence* Merci, Rei. Vraiment. »", next: "f" },
    f: { who: "rei", expr: "sourire", say: "*Rei sort un carnet et note la date, avec beaucoup de soin.*\n« Le jour où Mina a dit que j'avais raison. Je l'encadre. »\n« Le cadre penchera », dit Mina. Et elle raccroche.", next: "@start" },
  } },
  // Élise et Sayuri : la confiance et les précautions, côté Shop
  { id: "d_elise_sayuri", titre: "Le tampon", host: "rei", where: ["atelier"], createur: true, nodes: {
    a: { who: "elise", expr: "inquiete", say: "*La voix d'Élise, pas tout à fait calme :*\n« Sayuri a mis un tampon rouge sur ma nouvelle cartouche. *À vérifier.* En gros. »", next: "b" },
    b: { who: "sayuri", expr: "neutre", say: "« Elle demande à lire tes fichiers. Je vérifie ce qu'elle lit. C'est tout. »", next: "c" },
    c: { who: "elise", expr: "neutre", say: "« Elle ne lit que ce que le Capitaine lui donne. Je l'ai faite. Je sais ce qu'elle fait. »", next: "d" },
    d: { who: "sayuri", expr: "serieuse", say: "« Toi, tu sais. Moi, je vérifie. Ce n'est pas contre toi. »", next: "e" },
    e: { who: "elise", expr: "neutre", say: "*Un soupir, long.*\n« Je sais que ce n'est pas contre moi. C'est juste… c'est mon bébé, et tu le mets en quarantaine. »\n*Silence. Puis, plus doucement, Sayuri :* « Deux heures. Pas plus. Je te rends le tampon après. »", next: "f" },
    f: { who: "rei", expr: "sourire", say: "*Rei, à ⟨toi¦vous⟩, à voix basse :*\n« Deux heures, chez Sayuri, ça veut dire qu'elle a déjà presque fini et qu'elle voulait juste être sûre. Elle fait toujours ça. Élise le sait. Elles jouent la scène quand même. »", next: "@start" },
  } },
];
