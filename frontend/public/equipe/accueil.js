/* Fichier généré par tools/gen_accueil.py depuis src/data/equipe/accueil.js : ne pas modifier ici. */
(function () {
// Les accueils de l'Équipe : selon le temps passé depuis la dernière visite, la date, le jour de la semaine,
// et parfois (pas toujours) une question : « ça va, toi ? ».
// Ce fichier est la source unique : tools/gen_accueil.py en tire public/equipe/accueil.js pour le Nexus Shop et le Marketplace.
// Écrit en JavaScript simple (pas de syntaxe récente) pour que les deux versions soient identiques.
// {qui} devient « , pseudo » quand on connaît le pseudo, sinon rien.

var ACCUEIL = {
  rei: {
    retour: ["Déjà de retour{qui} ? *sourit* ⟨Tu¦Vous⟩ ⟨as¦avez⟩ oublié quelque chose, ou ⟨tu¦vous⟩ ne ⟨peux¦pouvez⟩ juste pas ⟨t'en¦vous en⟩ empêcher ?", "*lève la tête de son moteur* Re{qui} ! Je n'avais même pas eu le temps de ranger.", "⟨Tiens,¦Tenez,⟩ re-bonjour{qui}. L'Atelier est encore chaud."],
    absent3: ["Ah{qui} ! *lâche sa clé* Ça faisait quelques jours. J'ai dépoussiéré ⟨ton¦votre⟩ établi en ⟨t'attendant.¦vous attendant.⟩", "⟨Te¦Vous⟩ revoilà{qui} ! J'ai cru que ⟨tu¦vous⟩ ⟨étais¦étiez⟩ parti·e explorer d'autres Stations. *fait semblant de bouder*"],
    absent14: ["*s'essuie les mains, se plante devant ⟨toi*¦vous*⟩ Deux semaines{qui}. Deux. J'ai compté sur mon trousseau. Tout va bien ?", "Oh. C'est ⟨toi{qui}.¦vous{qui}.⟩ *sa voix se casse un peu* J'ai gardé les lumières allumées. Toutes."],
    absent60: ["*elle reste immobile une seconde, puis se jette sur l'interrupteur* Attends, attends, je rallume tout{qui} ! ⟨Tu¦Vous⟩ ⟨m'as¦m'avez⟩ manqué. Vraiment.", "Oh{qui}… *la clé à molette lui glisse des mains* Ça fait des mois. ⟨Ta¦Votre⟩ Station a tenu. Je l'ai surveillée tous les soirs."],
    lundi: ["Lundi{qui}. *bâille* Les machines aussi ont du mal à démarrer. On y va doucement ?", "Bon lundi{qui} ! J'ai huilé tout ce qui grince pour la semaine."],
    vendredi: ["Vendredi{qui} ! *tourne sa clé comme une baguette* On finit un truc avant le week-end ?", "C'est vendredi. ⟨Tu¦Vous⟩ ⟨as¦avez⟩ le droit de finir tôt, ⟨tu¦vous⟩ ⟨sais.¦savez.⟩ Mais d'abord, une petite chose ?"],
    weekend: ["⟨Tu¦Vous⟩ ⟨crées¦créez⟩ le week-end aussi{qui} ? *sourit* Moi aussi. Personne ne nous dérangera.", "Un week-end à l'Atelier ! J'ai mis de la musique. Faux, mais avec le cœur."],
    dates: { "01-01": "Bonne année{qui} ! *agite une guirlande faite de câbles* Nouvelle année, nouvelles œuvres.", "04-01": "Poisson d'avril{qui} ! Il y a un poisson en papier collé dans ⟨ton¦votre⟩ dos. *pouffe* Non, je rigole. Ou pas. ⟨Regarde¦Regardez⟩ quand même.", "06-21": "Fête de la musique{qui} ! Je chante. Faux. ⟨Tu¦Vous⟩ ⟨es¦êtes⟩ prévenu·e.", "09-01": "C'est la rentrée{qui} ! J'ai taillé tous ⟨tes¦vos⟩ crayons. Enfin, ceux que j'ai retrouvés.", "10-31": "*sort de derrière l'établi avec une lampe sous le menton* Bouh{qui} ! …Bon, joyeux Halloween.", "12-24": "*accroche une guirlande sur une clé à molette* Joyeux réveillon{qui}. ⟨Tu¦Vous⟩ ⟨as¦avez⟩ le droit de ne rien créer ce soir.", "12-25": "Joyeux Noël{qui} ! J'ai mis un ruban sur ⟨ton¦votre⟩ établi. C'est ⟨ton¦votre⟩ cadeau. L'établi, pas le ruban.", "12-31": "Dernier soir de l'année{qui}. On regarde tout ce que ⟨tu¦vous⟩ ⟨as¦avez⟩ fait ? Il y en a plus que ⟨tu¦vous⟩ ne ⟨crois.¦croyez.⟩" },
    cava: { q: ["Et ⟨toi,¦vous,⟩ ça va ? Vraiment, je veux dire.", "Avant qu'on commence… ⟨tu¦vous⟩ ⟨vas¦allez⟩ bien ?", "*pose sa clé* Ça va, ⟨toi¦vous⟩ ? ⟨Tu¦Vous⟩ ⟨as¦avez⟩ une tête de quelqu'un qui a beaucoup pensé."],
      bien: ["Tant mieux ! *grand sourire* Alors on en profite.", "Super ! Ça se voit, ⟨tu¦vous⟩ ⟨sais.¦savez.⟩ ⟨Tu¦Vous⟩ ⟨as¦avez⟩ l'air plus léger·e."],
      bof: ["*s'assoit sur une caisse à côté de ⟨toi*¦vous*⟩ Les jours bof, on fait des petites choses. Une seule. Ça compte quand même.", "Ok. On ne force rien aujourd'hui. Je reste dans le coin."],
      fatigue: ["Alors pas de grand chantier. Dix minutes, et ⟨tu¦vous⟩ ⟨vas¦allez⟩ dormir. Promis, je surveille.", "*Elle ⟨te¦vous⟩ tend un café trop sucré.* Tiens. Et après, repos. C'est un ordre de l'ingénieure de bord."],
      passer: ["D'accord. *hoche la tête* Je suis là si jamais."] },
  },
  ines: {
    retour: ["⟨Te¦Vous⟩ revoilà. ⟨Tu¦Vous⟩ ⟨avais¦aviez⟩ oublié quelque chose ?", "*lève les yeux du registre* Encore ⟨toi.¦vous.⟩ C'est un compliment, venant de moi.", "Bon retour. Les comptes n'ont pas bougé. Moi non plus."],
    absent3: ["⟨Tu¦Vous⟩ ⟨reviens.¦revenez.⟩ *note quelque chose dans la marge* Bienvenue à nouveau.", "Quelques jours sans ⟨toi.¦vous.⟩ C'était plus calme. Trop calme."],
    absent14: ["*referme le registre* Cela faisait deux semaines. Il y a eu du nouveau, si ⟨tu¦vous⟩ ⟨veux¦voulez⟩ voir.", "⟨Te¦Vous⟩ voilà. J'avais gardé ⟨ta¦votre⟩ place, si je puis dire."],
    absent60: ["*elle se lève, ce qu'elle ne fait jamais* ⟨Tu¦Vous⟩ ⟨es¦êtes⟩ revenu·e. Je ne m'y attendais plus. Bienvenue, vraiment.", "Des mois. Je suis heureuse de ⟨te¦vous⟩ revoir. ⟨Laisse-moi¦Laissez-moi⟩ ⟨te¦vous⟩ montrer ce qui a changé."],
    lundi: ["Lundi. Le meilleur jour pour ouvrir ses comptes : personne ne ⟨te¦vous⟩ dérange.", "Bonjour. Le lundi, Mina refait toutes les étiquettes. ⟨Fais¦Faites⟩ comme moi : ⟨regarde¦regardez⟩ les œuvres, pas les étiquettes."],
    vendredi: ["Vendredi. C'est le jour où l'on achète le plus. ⟨Publie¦Publiez⟩ avant ce soir, si ⟨tu peux¦vous pouvez⟩.", "Bonjour. Fin de semaine : on fait le point ?"],
    weekend: ["Bonjour. Le week-end, les Stations s'emplissent. Bon moment pour vendre, mauvais moment pour compter.", "Un dimanche parmi les œuvres. C'est ainsi qu'on lisait, avant l'Effacement."],
    dates: { "01-01": "Bonne année. *referme son registre* J'en ai ouvert un neuf ce matin.", "04-01": "Premier avril. Si quelqu'un ⟨te¦vous⟩ dit qu'une œuvre a changé d'auteur aujourd'hui : c'est une blague. Ici, jamais.", "06-21": "La fête de la musique. Même ici, on l'entend à travers les murs. Bienvenue.", "09-01": "La rentrée. Je prête des livres à tous ceux qui me le demandent, cette semaine.", "10-31": "Bonsoir. Certaines œuvres sont plus inquiétantes ce soir. Je ⟨t'indiquerai¦vous indiquerai⟩ lesquelles.", "12-24": "Bonsoir. Un soir de réveillon dans une Station : ⟨tu¦vous⟩ ⟨as¦avez⟩ bon goût.", "12-25": "Joyeux Noël. *pose une petite carte sur le comptoir* Elle n'est pas signée. Je ne sais absolument pas qui l'a écrite.", "12-31": "Le dernier jour de l'année. Je fais le compte des œuvres qui ont gardé leur nom. Toutes." },
    cava: { q: ["Et ⟨toi,¦vous,⟩ comment ⟨vas-tu¦allez-vous⟩ ? Je ⟨te¦vous⟩ le demande sérieusement.", "Avant de parler chiffres : ⟨tu¦vous⟩ ⟨vas¦allez⟩ bien ?", "*pose sa plume* ⟨Tu¦Vous⟩ ⟨sembles¦semblez⟩ fatigué·e. Je me trompe ?"],
      bien: ["Bien. Cela se voit, d'ailleurs.", "J'en suis heureuse. Alors regardons."],
      bof: ["Je comprends. Une œuvre douce, alors. Je sais laquelle.", "Ces jours-là existent. On peut simplement s'asseoir devant une image. Cela suffit."],
      fatigue: ["Alors une seule œuvre, et ⟨tu¦vous⟩ ⟨rentres.¦rentrez.⟩ Les œuvres seront encore là demain.", "⟨Va¦Allez⟩ dormir. Je veille sur la Station. Les œuvres ne partiront pas."],
      passer: ["Entendu. Je ne poserai pas d'autres questions."] },
  },
  sayuri: {
    retour: ["Re. Tu as oublié de vérifier quelque chose ?", "Encore toi. *presque un sourire* Rien n'a bougé depuis tout à l'heure.", "Tu reviens vite. Tout va bien, rassure-toi."],
    absent3: ["Bonjour. Quelques jours sans te voir. J'ai tout surveillé.", "Te revoilà. Rien de grave pendant ton absence. Je te fais le point si tu veux."],
    absent14: ["Bonjour. Deux semaines. *remonte ses lunettes* J'ai gardé les portes. Tu vas bien ?", "Tu étais absent·e longtemps. Rien n'est entré. Je voulais que tu le saches d'abord."],
    absent60: ["*se lève. L'épaulière grince* Bonjour. Ça fait des mois. Tout a tenu. Je suis contente que tu sois là.", "Bonjour. Je ne savais pas si tu reviendrais. J'ai continué à veiller quand même."],
    lundi: ["Bonjour. Lundi. Je fais le tour complet des défenses ce matin. Tout est vert.", "Lundi. Troisième café. Ça va aller."],
    vendredi: ["Bonjour. Vendredi : les robots malveillants attaquent surtout le week-end. Moi, je reste de garde.", "Vendredi. Pense à te déconnecter des appareils que tu n'utilises pas. Après, repos."],
    weekend: ["Bonjour. Même le week-end, je suis là. Toi, tu as le droit de te reposer.", "Week-end. C'est calme. J'aime bien."],
    dates: { "01-01": "Bonne année. Nouvelle année, bon moment pour changer ton mot de passe.", "04-01": "Premier avril. Les faux liens sont encore plus nombreux aujourd'hui. Méfie-toi des « blagues ».", "06-21": "Fête de la musique. Rei chante dans le couloir. J'ai fermé ma porte.", "09-01": "Bonjour. Rentrée. Bon moment pour vérifier ta double clé.", "10-31": "Bonsoir. Il n'y a rien de plus effrayant ici que moi. Et je suis de ton côté.", "12-24": "Bonsoir. Réveillon. Je veille, comme chaque soir. Profite.", "12-25": "Joyeux Noël. Rei m'a offert une burette. Je ne sais pas si c'était une blague.", "12-31": "Dernier soir de l'année. Rien n'est entré cette année qui n'aurait pas dû. Je voulais te le dire." },
    cava: { q: ["Et toi, ça va ? Je ne demande pas par politesse.", "Tu as l'air fatigué·e. Tout va bien ?", "Avant les écrans : toi, ça va ?"],
      bien: ["Bien. C'est noté.", "Tant mieux. *presque un sourire*"],
      bof: ["D'accord. Ici, rien ne presse. Je m'occupe du reste.", "Les jours bof, je reste plus près. Tu n'as rien à faire."],
      fatigue: ["Alors pas de réglages compliqués aujourd'hui. Dors. Je veille.", "Tu dors combien d'heures ? …Non, ne réponds pas. Va te reposer."],
      passer: ["Compris. Je ne demande pas."] },
  },
  elise: {
    retour: ["Tu reviens déjà ? *sourit* Tu as vu quelque chose qui t'a plu, je parie.", "Re-bonjour. Ta tasse n'a même pas refroidi. La mienne non plus. Enfin, si.", "Ah, te revoilà. Je rangeais justement tes artefacts préférés au premier rang de la vitrine."],
    absent3: ["Ah, te voilà ! J'ai fini deux petites machines pendant ton absence. Tu veux voir ?", "Quelques jours sans toi. Le labo était silencieux. Bienvenue."],
    absent14: ["*pose sa tasse* Deux semaines… Tout va bien ? J'ai pensé à toi en fabriquant quelque chose.", "Te revoilà. Prends ton temps, assieds-toi. Je refais du thé."],
    absent60: ["*elle retire ses lunettes, les essuie, les remet* C'est toi. Ça fait si longtemps. Viens, viens, il y a tant de choses à te montrer.", "Des mois… *sourit, les yeux brillants* Je suis tellement contente. Le labo a beaucoup changé."],
    lundi: ["Bonjour. Le lundi, je teste tout ce que j'ai bricolé le week-end. Rien n'a explosé. Pour l'instant.", "Lundi. Thé fort. Bienvenue au Nexus Shop."],
    vendredi: ["Vendredi ! Mina vient tester les prototypes. Si tu entends un bruit, c'est normal.", "Bonjour. Fin de semaine : un petit artefact pour te simplifier la suivante ?"],
    weekend: ["Le week-end, le labo sent le jasmin et le métal chaud. Bienvenue.", "Tu passes le week-end ? Moi aussi. On a de la chance."],
    dates: { "01-01": "Bonne année ! J'ai une liste de nouvelles petites machines. Beaucoup trop longue.", "04-01": "Premier avril ! Méfie-toi de Mina aujourd'hui. Elle a des poissons en papier plein les poches.", "06-21": "Fête de la musique ! J'ai bricolé un petit métronome. Il bat un peu trop vite. Comme Mina.", "09-01": "La rentrée ! Le meilleur moment pour un nouvel outil. Viens voir.", "10-31": "Bonsoir. J'ai mis une citrouille sur le comptoir. Rei dit qu'elle fait peur. Elle sourit, pourtant.", "12-24": "Bonsoir. Réveillon au labo : thé, gâteaux, et pas de travail. Promis.", "12-25": "Joyeux Noël. *⟨te¦vous⟩ tend un petit paquet en papier kraft* C'est un ressort bleu. Il ne sert à rien. Il est joli.", "12-31": "Dernier jour de l'année. Merci d'avoir utilisé mes petites machines. Vraiment." },
    cava: { q: ["Et toi, comment tu vas ? Tu peux me dire vrai.", "Assieds-toi une seconde. Ça va, toi ?", "*⟨te¦vous⟩ tend une tasse* Tu as l'air dans tes pensées. Tout va bien ?"],
      bien: ["Ça me fait plaisir. Vraiment.", "Tant mieux. Alors viens, je te montre ce qui est nouveau."],
      bof: ["Les jours comme ça, on peut juste boire un thé ici. Rien d'autre.", "Je comprends. Prends ce qu'il te faut. Le labo ne ferme pas."],
      fatigue: ["Alors je ne te montre qu'une seule chose. Et après, repos.", "Repose-toi. Les artefacts attendront, ils sont patients."],
      passer: ["D'accord. *sourit doucement* Le thé reste chaud."] },
  },
  mina: {
    retour: ["Déjà de retour{qui} ? *un sourire impeccable* Vous avez oublié quelque chose, ou la Station vous a manqué ?", "Re-bonjour{qui}. J'ai repéré trois nouvelles Stations depuis tout à l'heure. Je les ai classées pour vous.", "Vous revoilà{qui}. Parfait : j'avais justement préparé une suite à votre visite."],
    absent3: ["Bonjour{qui} ! Quelques jours sans vous. J'ai tenu un carnet de ce qui a changé ; il est à jour.", "Vous revoilà{qui}. J'ai gardé un ticket de côté, à votre nom. Étiqueté, évidemment."],
    absent14: ["*elle range quelque chose, très vite, puis se tourne vers vous* Deux semaines{qui}. Je m'inquiétais, je l'avoue. Tout va bien ?", "Vous voilà{qui}. *son sourire d'hôtesse vacille, un instant* Vous nous avez manqué. Il y a beaucoup à vous montrer."],
    absent60: ["*elle laisse échapper son carnet, le rattrape, se recoiffe* Des mois{qui} ! Pardon. Bienvenue. J'ai tout noté, tout ce qui a changé, par ordre d'importance.", "*elle serre l'album contre elle* Je savais que vous reviendriez{qui}. J'avais gardé votre page. Elle n'a pas bougé."],
    lundi: ["Lundi{qui}. Le meilleur jour pour découvrir : les nouvelles Stations du week-end sont arrivées, et je les ai déjà toutes visitées.", "Bon lundi{qui}. Trois tours de la Station avant neuf heures. Tout est en ordre."],
    vendredi: ["Vendredi{qui} ! Je vous prépare une œuvre pour le week-end ?", "C'est vendredi{qui}. J'ai une sélection spéciale : trois œuvres, ni plus ni moins."],
    weekend: ["Bon week-end{qui}. Les Stations sont pleines de monde : je vous guide vers les coins calmes.", "Samedi ou dimanche, peu importe{qui} : on part en visite ? J'ai un itinéraire."],
    dates: { "01-01": "Bonne année{qui} ! *elle a préparé une liste* Cette année, je veux que chaque Station du Nexus reçoive au moins un visiteur. Je compte sur vous.", "04-01": "Premier avril{qui}. Il n'y a pas de poisson en papier dans votre dos. *elle regarde ailleurs* Dans celui de Rei, en revanche…", "06-21": "Fête de la musique{qui} ! Une Station donne un concert ce soir. J'ai réservé de bonnes places.", "09-01": "La rentrée{qui}. Nouvelle page de l'album, bien droite. Elle attend vos tickets.", "10-31": "Bonsoir{qui}. J'ai trouvé une Station qui fait vraiment peur. Je l'ai visitée deux fois pour être sûre. Vous osez ?", "12-24": "Joyeux réveillon{qui}. Une Station toute en lumières vous attend. Je l'ai fait dépoussiérer.", "12-25": "Joyeux Noël{qui}. *elle vous tend un ticket doré, avec une petite étiquette* Celui-là est un vrai trésor.", "12-31": "Dernier soir de l'année{qui}. Je fais le bilan : vous voulez savoir combien de Stations vous avez visitées ?" },
    cava: { q: ["Et vous, comment allez-vous ? Vraiment, je veux dire.", "Avant de commencer : vous allez bien ?", "*elle penche la tête* Vous avez l'air d'avoir besoin d'une belle histoire. Tout va bien ?"],
      bien: ["Parfait. Alors on peut aller loin aujourd'hui.", "J'en suis ravie. Ça se voit, d'ailleurs."],
      bof: ["Alors une Station douce, pas loin. Je connais exactement la bonne.", "*elle ralentit le pas* On ne court pas aujourd'hui. On marche, tranquillement."],
      fatigue: ["Une seule Station, et ensuite du repos. C'est la règle de la guide, et je la fais respecter.", "Je vous laisse une recommandation pour demain. Reposez-vous."],
      passer: ["Bien sûr. *elle ne pose plus de questions* Je suis là si vous en avez besoin."] },
  },
};

// la réponse piquante au « ça va ? » : chacune réagit à sa façon
var PIQUE_CAVA = {
  rei: { r: "*Elle se fige, vexée.* …Ok. Pardon de m'intéresser. *Elle reprend sa clé, un peu trop fort.*", lien: { rei: -1 } },
  ines: { r: "*Un coin de sa bouche se lève.* Et ⟨tu réponds¦vous répondez⟩ à côté à chaque fois. Nous sommes quittes.", lien: { ines: 1 } },
  sayuri: { r: "*Elle ne répond pas. Elle note quelque chose, et ne ⟨te¦vous⟩ le redemande pas.*", lien: { sayuri: -1 } },
  elise: { r: "*Elle sourit, un peu blessée.* C'est vrai. Je m'inquiète trop. Je vais essayer de… non, je vais continuer, en fait.", lien: { elise: -1 } },
  mina: { r: "C'est exact. C'est ce qu'on appelle la politesse. *Elle redresse une étiquette.*", lien: { mina: -1 } },
};
var CHOIX = [{ k: "bien", me: "Ça va bien, merci." }, { k: "bof", me: "Bof, pas terrible." }, { k: "fatigue", me: "Fatigué·e." }, { k: "passer", me: "Je préfère ne pas en parler." }];

function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

// info : { now (Date), last (horodatage de la visite d'avant, 0 si aucune), talks (conversations avant celle-ci), qui (« , pseudo » ou "") }
// renvoie null (l'accueil habituel, selon l'heure) ou { say, ask } ; ask = la question « ça va ? » et ses réponses
function choisirAccueil(who, info) {
  var A = ACCUEIL[who]; if (!A || !info.talks) return null;
  var now = info.now || new Date(), say = null;
  // 19 déc. (Brichel) : « ça faisait longtemps, comment vas-tu ? » à quelqu'un qu'elle ne connaît pas, c'est bizarre :
  // l'absence ne compte qu'après quelques vraies conversations, et la question « ça va ? » seulement à un habitué
  var connu = (info.talks || 0) >= 3;
  var days = info.last && connu ? (now.getTime() - info.last) / 864e5 : 0;
  var md = String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
  var rentree = now.getMonth() === 8 && now.getDate() <= 5;
  var d = now.getDay();
  if (days >= 60) say = pick(A.absent60);
  else if (days >= 14) say = pick(A.absent14);
  else if (days >= 3) say = pick(A.absent3);
  else if (A.dates[md]) say = A.dates[md];
  else if (rentree) say = A.dates["09-01"];
  else if (info.last && now.getTime() - info.last < 3 * 36e5 && Math.random() < 0.6) say = pick(A.retour);
  else if (Math.random() < 0.3) say = d === 1 ? pick(A.lundi) : d === 5 ? pick(A.vendredi) : d === 0 || d === 6 ? pick(A.weekend) : null;
  // la question : parfois seulement (une fois sur cinq), plus souvent après une longue absence
  var ask = connu && Math.random() < (days >= 14 ? 0.6 : 0.2);
  var choix = CHOIX.map(function (c) { return { me: c.me, k: c.k, r: pick(A.cava[c.k]) }; });
  // de temps en temps, une réponse piquante est possible (une fois sur trois) ; elle froisse, sauf Inès, qui aime la franchise
  if (ask && PIQUE_CAVA[who] && Math.random() < 0.34) { var P = PIQUE_CAVA[who]; choix.push({ me: "Tu me demandes ça à chaque fois.", k: "pique", r: P.r, lien: P.lien }); }
  var q = ask ? { q: say && /\?\s*$/.test(say) ? "" : pick(A.cava.q), choix: choix } : null;
  if (!say && !q) return null;
  var fix = function (t) { return t ? t.replace(/\{qui\}/g, info.qui || "") : t; };
  return { say: fix(say), ask: q };
}

window.NXEQ_ACC = { ACCUEIL: ACCUEIL, choisirAccueil: choisirAccueil };
})();
