import { tirerDefi } from "@/data/equipe/defis";
// Rei Kurogane, l'ingénieure de bord : l'Atelier, l'espace privé du créateur (et la mécanique de la Station).
// Un peu gauche, sincère, très compétente : elle se détend en tête-à-tête. Elle ne parle qu'au créateur. Tutoie. Gestes entre astérisques.
// Lore : la cadette des Kurogane. Elle a grandi dans les salles des machines du Nexus, en l'an 4026, à réparer ce que les autres jetaient.
// Elle collectionne les vieilles clés (une par Station réparée), chante faux en travaillant, frappe deux coups avant d'entrer.
// Sa sœur Sayuri garde les portes ; Élise invente les artefacts, Rei les installe. Elle relit les œuvres en cachette (« ne le dis pas à Inès »).
// ctx : { h, pseudo, taches, inbox, ms (dernier manuscrit) }
const qui = (c) => (c.pseudo ? ", " + c.pseudo : "");

export const REI_ATELIER = {
  id: "rei_atelier",
  start: () => "bonjour",
  nodes: {
    // une pique (data/equipe/piques.js) : la réponse peut froisser, ou plaire
    p_laisse: { expr: "inquiete", say: "*Elle recule, les mains levées, la clé en l'air.* Pardon, pardon. Je… je repasse. *Elle repart un peu trop vite.*", choices: [{ me: "Attends. Je ne voulais pas être brusque.", lien: { rei: 1 }, go: "menu" }, { me: "Merci.", go: "fin" }] },
    // une pique (data/equipe/piques.js) : la réponse peut froisser, ou plaire
    p_defi: { expr: "serieuse", say: "*Elle arrête de tourner sa clé.* …Ok. Alors fais-le en dix minutes, le défi « pour débutants ». Je chronomètre. *Elle ne sourit pas.*", choices: [{ me: "Pardon. Je le fais.", lien: { rei: 1 }, go: "defi" }, { me: "On verra.", go: "menu" }] },
    bonjour: { expr: "heureuse",
      say: (c) => (c.h < 6 ? [`⟨Toi¦Vous⟩ aussi ⟨tu¦vous⟩ ⟨crées¦créez⟩ la nuit${qui(c)} ? *rallume une lampe* Bienvenue à l'Atelier. Je ⟨te¦vous⟩ tiens compagnie.`, `*sursaute* Oh ! C'est ⟨toi${qui(c)}.¦vous${qui(c)}.⟩ Je croyais être la seule debout. Entre, j'ai fait du café. Enfin, quelque chose qui y ressemble.`, `Encore debout${qui(c)} ? *pousse une tasse fumante vers ⟨toi*¦vous*⟩ La nuit, l'Atelier est à nous deux.`, `*chuchote* Bonsoir${qui(c)}. Les machines dorment, mais moi non. On travaille en silence ?`]
        : c.h < 12 ? [`Salut${qui(c)} ! *pose sa clé* L'Atelier est chaud, les machines tournent. On s'y met ?`, `Bonjour${qui(c)} ! J'ai rangé ⟨ton¦votre⟩ établi. Enfin, j'ai essayé.`, `*frappe deux coups sur la cloison* Bonjour${qui(c)} ! Tout est prêt. Le café aussi.`, `*sort la tête de sous une machine* Bonjour${qui(c)} ! J'ai une tache de graisse sur le nez, c'est ça ? Laisse.`, `Bonjour${qui(c)} ! Le soleil tape sur l'établi, la lumière est parfaite pour créer.`]
        : c.h < 18 ? [`⟨Te¦Vous⟩ revoilà${qui(c)} ! Qu'est-ce qu'on construit aujourd'hui ?`, `Hé${qui(c)} ! Pile à l'heure. J'avais une question sur ⟨ton¦votre⟩ Drive, mais elle peut attendre.`, `*essuie ses mains sur sa combinaison* Salut${qui(c)}. L'après-midi, c'est le meilleur moment pour avancer. Le cerveau est réveillé, et le monde est occupé ailleurs.`, `*range un tournevis derrière son oreille* Salut${qui(c)} ! Tu tombes bien, je viens de finir une réparation.`, `Re${qui(c)} ! L'Atelier n'attendait que ⟨toi.¦vous.⟩ Bon, et moi aussi.`]
        : [`Bonsoir${qui(c)}. Une dernière session avant de dormir ?`, `Bonsoir${qui(c)} ! L'Atelier est tout à ⟨toi.¦vous.⟩ Moi, je reste dans le coin.`, `*baisse la lumière du couloir* Bonsoir${qui(c)}. C'est calme, ce soir. Parfait pour créer.`, `Bonsoir${qui(c)}. *allume la petite lampe orange* Celle-là, c'est pour les idées du soir.`, `*s'étire* Bonsoir${qui(c)} ! Longue journée ? On peut juste faire une petite chose, tu sais.`]),
      choices: [
        { me: "Qu'est-ce qui m'attend aujourd'hui ?", go: "jour" },
        { me: "On parle de mes univers ?", go: "ia" },
        { me: "Tu peux me laisser bosser deux minutes ?", lien: { rei: -1 }, go: "p_laisse" },
        { me: "On discute un peu ?", go: "perso" },
      ],
    },
    jour: { expr: (c) => (c.taches ? "neutre" : "heureuse"),
      say: (c) => `${c.taches ? `${c.taches} tâche${c.taches > 1 ? "s" : ""} en cours dans le Cockpit.` : "Rien d'urgent dans le Cockpit."} ${c.inbox ? `Et ${c.inbox} idée${c.inbox > 1 ? "s" : ""} qui t'attend${c.inbox > 1 ? "ent" : ""} dans l'Inbox.` : "L'Inbox est vide. Tout est rangé, bravo."}${c.ms ? ` Ton manuscrit « ${c.ms} » t'attend aussi.` : ""}`,
      choices: [
        { me: "⟨Ouvre¦Ouvrez⟩ le Cockpit.", act: "go:tasks", go: "emmene", if: (c) => c.taches > 0 },
        { me: "⟨Montre-moi¦Montrez-moi⟩ l'Inbox.", act: "go:inbox", go: "emmene", if: (c) => c.inbox > 0 },
        { me: "Mon manuscrit.", act: "go:manuscrit", go: "emmene", if: (c) => !!c.ms },
        { me: "Par quoi je commence ?", go: "ordre", if: (c) => c.taches > 2 },
        { me: "Plus tard.", go: "menu" },
      ],
    },
    ordre: { expr: "neutre", say: "Ma méthode de mécano : la tâche la plus petite d'abord. Ça lance la machine. Ensuite la plus importante, pendant que ⟨tu¦vous⟩ ⟨es¦êtes⟩ chaud. Et les autres… elles peuvent souvent attendre demain.", next: "menu" },
    emmene: { expr: "heureuse", say: ["C'est parti !", "Voilà. Je reste à côté si ⟨tu¦vous⟩ ⟨as¦avez⟩ besoin.", "Hop. ⟨Tu¦Vous⟩ y ⟨es.¦êtes.⟩"], next: "menu" },

    // les défis
    defi: { expr: "heureuse", say: () => `*sort un papier plié de sa poche* « ${tirerDefi()} »`,
      choices: [{ me: "Tes défis, c'est pour les débutants.", lien: { rei: -1 }, go: "p_defi" }, { me: "Un autre !", go: "defi" }, { me: "J'essaie.", act: "feuille:defi", go: null }, { me: "D'où ⟨tu¦vous⟩ ⟨sors¦sortez⟩ ces papiers ?", go: "papiers" }] },
    papiers: { expr: "rougit", say: "Je les écris le soir, quand les machines dorment. J'en ai des boîtes entières. Inès dit que certains sont « presque littéraires ». Venant d'elle, c'est une médaille.", next: "menu" },


    // conseils
    conseil: { expr: "neutre",
      say: ["Ne corrige pas en écrivant. ⟨Écris¦Écrivez⟩ d'abord, répare ensuite. Moi je fais pareil avec les moteurs.",
        "Un chapitre court publié vaut mieux qu'un chapitre parfait jamais sorti.",
        "⟨Note¦Notez⟩ ⟨tes¦vos⟩ idées dans l'Inbox dès qu'elles arrivent. Une idée, ça s'envole plus vite qu'un boulon en apesanteur.",
        "⟨Fais¦Faites⟩ des pauses. Le mode Focus est là pour ça : vingt-cinq minutes, puis ⟨tu¦vous⟩ ⟨respires.¦respirez.⟩",
        "Quand ⟨tu¦vous⟩ ⟨bloques,¦bloquez,⟩ ⟨change¦changez⟩ d'outil. ⟨Dessine¦Dessinez⟩ la scène dans le Carnet, puis ⟨reviens¦revenez⟩ l'écrire.",
        "⟨Sauvegarde¦Sauvegardez⟩ ⟨ta¦votre⟩ Station une fois par mois. C'est ennuyeux, je sais. Les pannes aussi sont ennuyeuses, mais en pire.",
        "⟨Arrête-toi¦Arrêtez-vous⟩ au milieu d'une phrase que ⟨tu¦vous⟩ ⟨sais¦savez⟩ finir. Demain, ⟨tu¦vous⟩ ⟨repartiras¦repartirez⟩ sans effort.",
        "⟨Relis¦Relisez⟩ à voix haute. Ce qui accroche à l'oreille accroche aussi à l'œil.",
        "⟨Ton¦Votre⟩ premier jet a le droit d'être moche. Le mien, sur un moteur, fume toujours un peu.",
        "Donne à chaque personnage une chose qu'il veut et une chose qui l'en empêche. Sans ça, il reste debout au milieu de la scène, les bras ballants.",
        "Dans une dispute, personne ne dit ce qu'il pense vraiment. C'est ce qu'ils taisent qui fait le bruit.",
        "⟨Coupe¦Coupez⟩ la première page. Souvent, l'histoire commence à la deuxième. Je l'ai appris avec les notices d'Élise.",
        "Un lieu, c'est un personnage. Donne-lui une odeur, un bruit, un défaut. Ma coursive grince à la quatrième marche.",
        "⟨Écris¦Écrivez⟩ à heure fixe, même dix minutes. Un moteur qu'on démarre chaque jour démarre mieux.",
        "⟨Garde¦Gardez⟩ un fichier « chutes » : ce que ⟨tu¦vous⟩ ⟨coupes¦coupez⟩ n'est pas perdu. Je garde toutes les pièces qui ne servent à rien. Un jour, si.",
        "Quand une scène ne marche pas, ⟨demande-toi¦demandez-vous⟩ qui la regarde. ⟨Change¦Changez⟩ le témoin, souvent tout se débloque.",
        "⟨Montre¦Montrez⟩ la tasse qu'on repose sans la boire. Pas « elle est triste ». Le lecteur fera le reste, il aime ça.",
        "⟨Termine¦Terminez⟩ ⟨tes¦vos⟩ chapitres sur une question, pas sur une réponse. C'est comme laisser une porte entrouverte.",
        "⟨Fais¦Faites⟩ lire ⟨tes¦vos⟩ pages à quelqu'un, par lien de bêta-lecture. Un œil neuf voit la vis qui dépasse.",
        "⟨Finis¦Finissez⟩ avant de peaufiner. Un livre fini et imparfait se répare. Un livre parfait à moitié, non.",
        "⟨Note¦Notez⟩ la date sur ⟨tes¦vos⟩ brouillons. Dans un an, ⟨tu¦vous⟩ ⟨verras¦verrez⟩ le chemin. C'est ma partie préférée."],
      choices: [{ me: "Un autre !", go: "conseil" }, { me: "Merci, Rei.", go: "menu" }] },

    // elle
    perso: { expr: "heureuse",
      say: ["Avec plaisir ! J'adore quand on vient me voir sans raison.", "Discuter ? Toujours. Les machines, elles, ne répondent jamais."],
      choices: [
        { me: "⟨Tu¦Vous⟩ ⟨connais¦connaissez⟩ mon pseudo, alors ?", go: "pseudo" },
        { me: "⟨Tu¦Vous⟩ ⟨fais¦faites⟩ quoi quand je ne suis pas là ?", go: "absent" },
        { me: "D'où ⟨tu¦vous⟩ ⟨viens,¦venez,⟩ Rei ?", go: "origine" },
        { me: "C'est quoi, une Station éteinte ?", go: "eteinte" },
        { me: "Et ⟨ta¦votre⟩ sœur, Sayuri ?", go: "soeur" },
        { me: "Et avec les autres, ça se passe comment ?", go: "liens" },
        { me: "Parle-moi de l'Équipe.", go: "equipe" },
        { me: "Pourquoi ⟨tu¦vous⟩ ⟨te¦vous⟩ ⟨grattes¦grattez⟩ toujours la tête ?", go: "tete" },
      ] },
    pseudo: { expr: "sourire", say: (c) => (c.pseudo ? `Évidemment, ${c.pseudo}. Je connais chaque recoin de ⟨ta¦votre⟩ Station, je ne vais pas oublier le nom du capitaine.` : "⟨Tu¦Vous⟩ ⟨n'as¦n'avez⟩ pas encore de pseudo ! ⟨Mets-en¦Mettez-en⟩ un dans ⟨ton¦votre⟩ profil, que je sache comment ⟨t'appeler.¦vous appeler.⟩"), next: "menu" },
    absent: { expr: "rougit", say: "Je repeins des cloisons. Je réorganise ⟨tes¦vos⟩ étagères. Et parfois… je relis ⟨tes¦vos⟩ œuvres. Chut. Ne le dis pas à Inès, elle dirait que ce n'est pas mon rôle.", next: "menu" },
    origine: { expr: "neutre", say: "*pose la clé à molette sur l'établi*\nDes Soutes. Tout en bas, là où les néons grésillent.\nJ'ai appris à lire dans les manuels de réparation. *rit* Mes premiers romans, c'étaient des schémas de turbines.", next: "origine2" },
    origine2: { expr: "serieuse", say: "Là-bas, on démontait les Stations éteintes. On récupérait les pièces. Personne ne regardait les murs.\n\nMoi, je regardais les murs.",
      choices: [{ me: "Qu'est-ce qu'il y avait, sur les murs ?", go: "cles" }, { me: "C'était comment, avant ?", go: "avant" }, { me: "C'est beau, Rei.", go: "beau" }] },
    avant: { expr: "neutre", say: "*arrête de visser*\nJe ne m'en souviens pas vraiment. Je me souviens des gens dans les coursives. Ils marchaient. Ils répondaient quand on leur parlait.\nIls ne fredonnaient jamais.", next: "avant2" },
    avant2: { expr: "sourire", say: "*quelque part, une radio grésille, quelqu'un chante ⟨faux*\nTu¦faux*\nVous⟩ ⟨entends¦entendez⟩ ? C'est moi, enregistrée. Je la laisse tourner dans les couloirs.\nJe chante faux exprès. Pour que ça s'entende.", next: "menu" },
    cles: { expr: "heureuse", say: "Des dessins. Partout.\n*sort un trousseau énorme, le fait sonner comme une cloche*\nUne clé par Station que j'ai rallumée. Celle-là, avec le ruban rouge… *la remet dans sa poche de poitrine, pas sur le trousseau*\nUne autre fois.", next: "menu" },
    beau: { expr: "rougit", say: "*détourne les yeux* ⟨Arrête¦Arrêtez⟩, je vais rouiller. Allez, au travail.", next: "menu" },
    soeur: { expr: "rougit", say: "Sayuri… sérieuse comme une alarme incendie. Elle me gronde quand je laisse traîner mes outils. *se gratte la tête* Elle a raison. Je ne lui dirai jamais.", next: "soeur2" },
    soeur2: { expr: "sourire", say: "Mais si quelqu'un touche à ⟨ton¦votre⟩ travail, c'est elle que ⟨tu¦vous⟩ ⟨veux¦voulez⟩ à côté de ⟨toi.¦vous.⟩ Moi je construis, elle protège. Si ⟨tu¦vous⟩ ⟨veux¦voulez⟩ la voir, je ⟨t'emmène¦vous emmène⟩ à son poste.",
      choices: [{ me: "Emmène-moi chez elle.", act: "securite", go: "chezelle" }, { me: "Elle a toujours été comme ça ?", go: "soeur3" }, { me: "Une autre fois.", go: "menu" }] },
    soeur3: { expr: "neutre", say: "Petite, c'est elle qui riait le plus fort.\n\nEt puis maman n'est pas revenue du Grand Noir. Et puis il y a eu Nao.\n*la main monte derrière la tête, s'arrête à mi-chemin*\nQuand Sayuri a recommencé à rire, elle portait déjà l'armure.", next: "menu" },
    chezelle: { expr: "heureuse", say: "*frappe deux coups* Sayuri ? C'est moi. J'ai de la visite pour toi.", next: "menu" },
    equipe: { expr: "heureuse", say: "Sayuri, ma sœur, garde les portes. Mina accueille tout le monde, Élise invente ⟨tes¦vos⟩ outils, Inès tient les comptes et le Marketplace. Et moi, je fais tourner la ⟨tienne.¦vôtre.⟩ On est là pour ⟨toi.¦vous.⟩",
      choices: [{ me: "Et Élise, alors ?", go: "elise" }, { me: "Inès a l'air sévère.", go: "ines" }, { me: "Et Mina ?", go: "mina" }] },
    elise: { expr: "sourire", say: "Élise invente, moi j'installe. Ses plans sont toujours trop compliqués, je râle, elle me fait un thé, et je finis par trouver comment ça rentre. *rit* C'est notre façon de travailler.", next: "menu" },
    ines: { expr: "rougit", say: "Sévère ? Exigeante, elle dirait. Elle m'a appris à lire autre chose que des schémas. Elle me prête des livres, et elle me fait réciter. *chuchote* Je fais semblant d'avoir tout lu.", next: "menu" },
    mina: { expr: "heureuse", say: "Mina ne tient jamais en place. Elle a visité toutes les Stations, et elle me ramène des pièces détachées de partout. La moitié ne sert à rien. Je les garde toutes.", next: "menu" },
    tete: { expr: "rougit", say: "*s'arrête net, la main derrière la tête* …Je ne m'en rends même pas compte. Sayuri dit que je fais ça quand je réfléchis. Ou quand on me fait un compliment. *baisse la main* Voilà. ⟨Tu¦Vous⟩ ⟨m'as¦m'avez⟩ eue.", next: "menu" },
    eteinte: { expr: "serieuse", say: "Une Station où plus personne ne crée.\nLes lumières restent allumées un moment. Puis elles baissent. Un ton. Puis un autre.\n*elle frappe deux coups sur l'établi, sans y penser*\nLa ⟨tienne,¦vôtre,⟩ je la surveille. Elle est bien allumée.", next: "menu" },
    // les liens : chaleureux, ou qui accrochent (voir la Bible, compléments)
    liens: { expr: "neutre", say: "*elle compte sur ses doigts, s'arrête, recommence*\nAlors. Ça dépend des jours.",
      choices: [{ me: "Avec Élise ?", go: "l_elise" }, { me: "Avec Inès ?", go: "l_ines" }, { me: "Avec Mina ?", go: "l_mina" }, { me: "Avec Sayuri ?", go: "soeur" }, { me: "On parle d'autre chose.", go: "menu" }] },
    l_elise: { expr: "sourire", say: "On se dispute une fois par semaine. Ses plans font sept pages, et il y a toujours un ressort marqué « facultatif ».\n*elle sourit malgré elle*\nEt puis je l'installe, ça marche, et elle me regarde comme si j'avais réparé le ciel.", next: "l_elise2" },
    l_elise2: { expr: "serieuse", say: "Une fois, j'ai refusé une de ses machines. Elle comptait trop de choses sur les gens.\nElle a dit merci. Juste merci.\n*elle repose sa clé*\nÇa m'a fait plus mal qu'une vraie dispute.", choices: [{ me: "Et les autres ?", go: "liens" }, { me: "Merci, Rei.", go: "menu" }] },
    l_ines: { expr: "rougit", say: "Elle me prête des livres et elle me fait réciter. *grimace* Je fais semblant de les avoir finis. Elle le sait. Elle me prête le suivant quand même.", next: "l_ines2" },
    l_ines2: { expr: "inquiete", say: "*plus bas*\nDes fois, elle me regarde comme si elle savait un truc sur moi. Sur ma famille. Elle ne dit rien.\nÇa m'énerve un peu. Et ça me rassure aussi. Je sais pas.", choices: [{ me: "Et les autres ?", go: "liens" }, { me: "Merci, Rei.", go: "menu" }] },
    l_mina: { expr: "heureuse", say: "Ma complice ! Elle me ramène des pièces qui ne servent à rien, je les garde toutes. Quand Sayuri me gronde, c'est Mina qui fait diversion.\n*rire*\nElle court trop vite. Un jour, elle va se cogner dans une porte que j'ai pas encore réparée.", choices: [{ me: "Et les autres ?", go: "liens" }, { me: "Merci, Rei.", go: "menu" }] },

    menu: { expr: "sourire", say: ["Autre chose ?", "Je ⟨t'écoute.¦vous écoute.⟩", "On continue ?"],
      choices: [
        { me: "Qu'est-ce qui m'attend ?", go: "jour" },
        { me: "On parle de mes univers ?", go: "ia" },
        { me: "Un conseil ?", go: "conseil" },
        { me: "C'est tout, merci.", go: "fin" },
      ] },
    ia: { expr: "sourire", say: ["*Rei tire vers elle un vieux terminal, souffle sur le clavier, le branche.* Le terminal de bord. Je lis ⟨ton¦votre⟩ lore, j'aide à écrire une scène, à résumer un document, à ranger les tâches. ⟨Vas-y¦Allez-y⟩, je ⟨t'écoute¦vous écoute⟩.", "*Elle allume le terminal d'un coup de poing sur le côté. Il démarre.* Voilà. ⟨Dis-moi¦Dites-moi⟩ tout. Je connais ⟨tes¦vos⟩ univers par cœur. Enfin, presque."], choices: [{ me: "C'est parti.", act: "ia" }, { me: "Plus tard.", go: "menu" }] },
    fin: { expr: "heureuse", say: (c) => [`Bonne création${qui(c)} ! Je suis là si ça coince.`, "Au boulot ! Moi je retourne à mes moteurs.", "*fait un salut avec sa clé à molette* À tout à l'heure."], choices: [{ me: "Rei, attends…", go: "menu" }] },
  },
};
