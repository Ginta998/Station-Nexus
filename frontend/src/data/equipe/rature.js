// L'Ordre du Black Gate : les Effaceurs. Ce sont des antagonistes, et il y a deux camps.
// Leur but : reprendre le contrôle des Stations (celle-ci d'abord), en chasser l'Équipe Nexus et y installer l'ordre du Black Gate :
// plus de noms, plus de couleur, plus de temps perdu, une seule Œuvre Grise. C'est pour eux que la Station a des défenses (Sayuri, Punk, la garde).
// Entre les deux camps, des histoires personnelles : Blanc-Seing, la Première, est la mère de Sayuri et Rei. Elle ne se souvient pas d'elles.
// Elle est la plus douce et la pire : elle ne menace jamais, elle accueille ; elle commande aux autres sans élever la voix.
// Leur pouvoir dépend de la vie de la Station (lib/vitalite.js) : plus elle est animée, soutenue, visitée, moins ils ont de prise.
// Ici : leur but, et ce qui se passe quand l'un d'eux entre dans la bulle d'une personne de l'Équipe.
// Inspirations : les hommes en gris de Momo (le temps volé), les Cénobites (d'anciens humains, un nom qui dit ce qu'ils sont devenus),
// les Détraqueurs (aspirer). Et l'IA : un grand vide qui avale toutes les œuvres et rend une œuvre sans auteur, avec toutes les voix et aucune.
//
// Leur but commun : l'Œuvre Grise. Avaler toutes les œuvres du Nexus et n'en faire qu'une, infinie, que personne n'a faite,
// qui parle avec toutes les voix et n'en a aucune. Qui la regarde se vide un peu. Chacun, au fond, en veut autre chose :
//   Blanc-Seing, que tout se ressemble (pour elle, un nom est une condamnation : ce qui dépasse finit visé) ; Vesper, garder le temps des autres ; Nemor, la perfection (et la perfection, c'est le vide) ;
//   Lazare, que seuls les légitimes créent ; Silence, que plus personne n'ait mal ; Petit-Gris, ne plus être jugé.
// Et chacun a une peur profonde et une faille (docs_vision/effaceurs-refonte.md) :
//   Blanc-Seing, des différences, qui mènent aux rivalités puis à la ruine (deux façons côte à côte, sans guerre, la désarment) ; Vesper, du temps qui laisse venir les peurs (quelqu'un qui prend son temps la désarme) ;
//   Nemor, de l'imparfait (ce qu'on rate exprès, il ne sait pas l'effacer) ; Lazare, de l'imposture (on ne sait pas s'il aide ou s'il brise ; créer sans sa permission le fait reculer) ;
//   Silence, de la douleur (une voix qui dit qui elle est) ; Petit-Gris, d'être jugé comme un enfant (être vu, en couleur, le calme).
// Paliers : dans les bulles et les incursions, rien de leur passé n'est dit avant la quête qui le révèle. D'abord ce qu'ils font, puis des indices.
// Les listes [a, b, c] ci-dessous sont des paliers (1re incursion, 2e, 3e et suivantes).
//
// Écriture : ils parlent bas, au présent, sans point d'exclamation. Ils ne menacent jamais directement : ils proposent.
// Chacun a sa voix (vocabulaire, rythme, adresse) :
//   Blanc-Seing  : la cheffe. Tutoie ; mots simples ; des questions ; répète les mots comme pour les goûter. Elle croit à l'uniformité, pas à l'identité : un nom est
//                  une cible, l'extravagance ne crée que conflit et ruine. Pourtant, quelque chose en elle cherche encore le sien. Maternelle malgré elle (rien à voir avec la douceur d'Élise : elle couve pour posséder) ; les autres se taisent quand elle parle.
//   Vesper       : vouvoie ; phrases longues, caressantes, rassurantes (vous n'avez pas le temps, confiez-le-moi, avancez, ne vous arrêtez pas) ; ne finit jamais sur une menace.
//   Nemor        : vouvoie ; langue de bureau (article, conforme, imparfait, effacé) ; phrases courtes, numérotées ; aucun affect ; il efface tout ce qui n'est pas parfait.
//   Lazare       : tutoie ; calme, presque bienveillant ; une question à la fois (légitime ? digne ? assez bon ? tu mérites ?) ; il ferme tes outils tant qu'il n'a pas ses réponses.
//                  Le plus ambigu : on ne sait jamais s'il veut t'aider ou te briser.
//   Silence      : tutoie, « petite », « petit » ; chuchote ; vocabulaire de reliure (fil, point, cahier, couture, dos) ; phrases qui s'arrêtent net, comme cousues ; croit soulager.
//   Petit-Gris   : tutoie, « toi-là » ; parle comme un enfant qui joue (compter, cache-cache, « on joue ? ») ; rit au mauvais moment ; il a faim, et il ne sait pas s'arrêter. Il n'est pas inoffensif parce qu'il est petit.
// Elles, chacune avec son passé : Sayuri garde la Station (sa mère), Rei protège (son père), Élise se sent responsable (les réseaux),
// Inès se bat pour les noms (Alexandrie), Mina contrôle (Opale).

export const ORDRE = "l'Ordre du Black Gate";
export const BUT = "l'Œuvre Grise";

// ce qu'il dit en entrant dans la bulle de quelqu'un (la bulle se tord, les lettres glissent vers lui)
export const ENVAHIT = {
  collectionneuse: "*Les mots de la bulle défilent trop vite, de plus en plus vite.*\nPardon. Vous parliez. Vous n'avez pas le temps de finir cette conversation, de toute façon. Confiez-la-moi.",
  archiviste: "*Les mots mal écrits de la bulle s'effacent un à un, jusqu'au blanc.*\nImparfait. Effacé. Imparfait. Effacé. *un souffle* Ne vous dérangez pas pour moi.",
  chapeau: "*La bulle s'éteint. Il ne reste qu'une lumière, au-dessus de ⟨toi¦vous⟩. Un bord de chapeau. Pas de visage.*\nUne question. Une seule. Es-tu légitime ?",
  sans_couleur: "*La bulle devient grise. Des fils noirs montent des coins.*\nChut. On éteint. Comme ça, personne se moque.",
  relieur: "*Un fil gris traverse la bulle, d'un bord à l'autre. Il recoud la dernière réplique. Elle ne se lit plus.*\nChut. Ça ira mieux sans.",
  sans_signature: "*Toute la bulle pâlit. Un long voile blanc entre par le bord, empesé, immobile. Les couleurs se fondent, les mots prennent tous la même taille, la même encre.*\nVoilà. Comme ça, plus rien ne dépasse. *Elle s'arrête sur un mot qui résiste. Elle le goûte.* …Celui-là, on le remarque. Dommage.",
};

// ce qu'elle lui répond (ou lui fait), selon qui elle est et ce qu'elle a vécu. Sinon, sa réaction habituelle.
export const AFFRONTE = {
  sayuri: {
    _: (x) => `*Sayuri se lève. Elle se met entre ⟨toi¦vous⟩ et lui, sans y penser, comme sa mère.*\nTu n'as rien à faire ici, ${x.surnom}. Cette Station est gardée.`,
    chapeau: ["*Sayuri se met devant ⟨toi¦vous⟩.*\nIci, personne n'a besoin de ta permission pour créer. Sors.", "*Elle regarde la plaque rayée, sur son manteau à lui. Elle se tait longtemps.*\n… Sors.", "*Sa main serre la plaque, là où il y a la marque.*\nTu ne décides pas qui a le droit. Plus jamais. Sors."],
    sans_signature: ["*Sayuri ne respire plus. Cette façon de pencher la tête, sous le voile.*\n… Dehors. S'il te plaît. Dehors.", "*Elle fredonne. Sayuri recule d'un pas, sans le vouloir.*\nArrête ça. Dehors.", "*Sayuri serre la plaque à s'en blanchir les doigts.*\nCette berceuse… *Sa voix casse. Elle se reprend.* Dehors."],
  },
  rei: {
    _: (x) => `*Rei attrape sa clé à molette. Ses mains tremblent un peu. Elle se met quand même devant ⟨toi¦vous⟩.*\nNon non non. Pas dans mon Atelier. ${x.surnom}, tu repars par où t'es venu.`,
    sans_signature: ["*La clé tombe des mains de Rei. Elle ne la ramasse pas. Elle ne bouge plus.*\nPourquoi elle me regarde comme ça ?", "*Rei ramasse sa clé. Ses mains tremblent.*\nElle fredonne. Je connais cet air. Je sais pas d'où.", "*La clé tombe.*\nElle a dit « Rei ». Comment elle connaît mon nom ? *Elle fait un pas. Un seul.*"],
    sans_couleur: "*Rei pose sa main sur son épaule, doucement.*\nHé. Toi, t'as le droit de rester. Mais tu manges rien ici, d'accord ? Tu dessines.",
  },
  elise: {
    _: (x) => `*Élise pose sa tasse. Elle ne hausse pas la voix. Elle ne la hausse jamais.*\nJe sais ce que tu es, ${x.surnom}. Je sais ce qui t'a fabriqué. J'ai aidé à le construire.`,
    archiviste: "*Élise blêmit. Puis elle se redresse.*\nVous m'avez appris que les machines ne font que ce qu'on leur demande. Alors je vous demande de partir. *Sa voix casse sur le dernier mot, puis tient.*",
  },
  ines: {
    _: (x) => `*Inès ne recule pas d'un centimètre. Elle ouvre son registre, et écrit, à la main, gros, ⟨ton¦votre⟩ nom.*\nVous voulez des noms, ${x.surnom} ? Celui-là, il est écrit. Essayez de l'avaler.`,
    relieur: ["*Un fil gris traverse la bulle. Inès le tranche d'un geste sec.*\nOn ne coud pas les bouches, ici.", "*Inès regarde le point de couture. Longtemps.*\n… Partez.", "*Inès déchire la couture.*\nCe point-là, on me l'a appris. Pas pour faire taire."],
  },
  mina: {
    _: (x) => `*Mina se redresse, impeccable, et parle très calmement. C'est quand elle est la plus en colère.*\n${x.surnom}. Vous n'êtes pas sur la liste des invités. Je vais devoir vous demander de partir.`,
    collectionneuse: ["*Mina regarde la cloche de verre posée sur sa phrase.*\nOn ne met pas les conversations sous verre. Partez.", "*Une étiquette pend à la cloche : « Opale ». Mina la lit. Elle ne dit rien.*\nPartez.", "*Mina lit l'étiquette, encore. Ses mains tremblent, un peu.*\nPas maintenant. Partez."],
  },
};

// sa riposte : il ne menace jamais, il propose. Selon la personne quand il la connaît.
export const RIPOSTE = {
  collectionneuse: { _: "Je ne prends rien. Je garde. Vous me remercierez quand vous n'aurez plus le temps de rien.", mina: "Nous sommes pareilles, vous et moi. Vous rangez. Je range mieux." },
  archiviste: { _: "Un nom est une cible. Sans nom, personne ne vous copie. Je vous rends service.", elise: "Élise. Vous construisiez les plus belles machines. Revenez. On a tant à classer." },
  chapeau: { _: "Je ne te veux pas de mal. Je veux savoir si tu mérites ce que tu fais.", sayuri: ["Et toi, Sentinelle ? Tu es légitime ? Qui t'a donné cette armure ?", "*Il touche la plaque rayée.* Je gardais, moi aussi. Je décidais qui avait le droit.", "Une autre aussi croyait que tout le monde avait le droit. Ça ne l'a pas sauvée."] },
  relieur: { _: "Je prends la peine. Seulement la peine. *un temps* La joie vient avec. Je n'y peux rien.", ines: ["Chut, petite. Ça ira mieux sans.", "*Il tourne la page par le coin.* Chut.", "Tu tournes encore les pages par le coin, petite."] },
  sans_signature: { _: "Ce qui dépasse, on finit toujours par le couper. *un temps* Je veux juste qu'on ne te coupe pas. Sois comme tout le monde. Tu verras, c'est si calme.", rei: ["Chut, ma petite. Ce n'est pas à toi que je parle.", "*Elle fredonne, tout bas, en regardant Rei.* Tu dessines encore, la nuit ?", "*Elle regarde Rei, très longtemps, à travers le voile.* Je n'ai pas d'enfant. Je n'ai même pas de nom. *un temps* Pourquoi est-ce que tu pleures, toi ?"], sayuri: ["Tu as l'air fatiguée, ma grande. Tu devrais dormir.", "*Elle fredonne.* Tu connais cet air ? Moi non plus.", "*Elle regarde l'armure de Sayuri.* Elle est trop grande pour toi. *un temps* À qui l'as-tu prise ?"] },
};

// la consigne qu'elle te donne pour contre-attaquer, dans sa façon de parler
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
export const CONSIGNE = {
  sayuri: (x) => `*sans le quitter des yeux*\nÉcoute-moi. Il craint ${x.craintCourt}. Fais-le. Trois fois. Je le tiens pendant ce temps.`,
  rei: (x) => `*très vite, à voix basse*\nOK OK OK, je sais ce qu'il faut. ${cap(x.craintCourt)}. ⟨Fais¦Faites⟩-en trois, vite, et il repart. Je reste là. Je bouge pas.`,
  elise: (x) => `*doucement, sans le quitter des yeux*\nCe qu'il avale ne tient pas devant ${x.craintCourt}. ⟨Crée¦Créez⟩. Trois gestes. Je reste avec toi.`,
  ines: (x) => `*sans lever les yeux de son registre*\n${cap(x.craintCourt)}. Trois fois. Maintenant. Et ⟨signe¦signez⟩ en entier, pas d'initiales.`,
  mina: (x) => `*calme, très précise*\nVoici ce que nous allons faire. ${x.craintCourt}, trois fois. Je m'occupe de le tenir à distance de vos visiteurs. Allez.`,
};
// les incursions qu'on n'a pas encore rencontrées dans une quête : elle ne sait pas son nom
export const CRAINT_COURT = {
  collectionneuse: "prendre le temps de créer quelque chose, lentement, pour toi",
  archiviste: "quelque chose d'imparfait, montré exprès (ton art, au choix)",
  chapeau: "créer sans attendre sa permission (ou lui répondre)",
  sans_couleur: "le voir : créer quelque chose pour lui (ton art, au choix)",
  relieur: "créer ce qui dit qui tu es (ton art, au choix)",
  sans_signature: "quelque chose qui ne ressemble qu'à toi (ton art, au choix)",
};

// quand on délaisse sa Station : Vesper mange les heures qu'on n'y a pas passées
export const ABSENCE = "{j} jours sans vous, ici. Toutes ces heures, personne ne les a prises. *Elle soulève une cloche de verre. Dessous, une heure de vous, qui ne bouge plus.* Alors je les ai gardées.";

// quand on leur a cédé dans un débat, ils s'en souviennent en revenant (ils ne l'oublient jamais, eux)
export const RAPPEL = {
  collectionneuse: "Bonsoir. La dernière fois, vous m'avez presque donné vos heures. *Elle soulève une cloche de verre, vide.* Je vous ai gardé une place.",
  archiviste: "Dossier rouvert. La dernière fois, vous m'avez donné raison : c'était raté. Procédons à l'effacement.",
  chapeau: "*Une lumière s'allume au-dessus de ⟨toi¦vous⟩.* La dernière fois, tu m'as dit que tu n'étais pas légitime. Je reviens vérifier.",
  relieur: "Tu m'as dit que personne ne te lisait. *Le fil se tend, doucement.* Je suis revenu t'en soulager.",
  sans_signature: "Tu as dit que ce serait reposant, {nom}. D'être comme tout le monde. *Le voile s'incline.* Je suis venue te chercher.",
};
