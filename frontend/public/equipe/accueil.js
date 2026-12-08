/* Fichier généré par tools/gen_accueil.py depuis src/data/equipe/accueil.js : ne pas modifier ici. */
(function () {
// Les accueils de l'Équipe : selon le temps passé depuis la dernière visite, la date, le jour de la semaine,
// et parfois (pas toujours) une question : « ça va, toi ? ».
// Ce fichier est la source unique : tools/gen_accueil.py en tire public/equipe/accueil.js pour le Nexus Shop et le Marketplace.
// Écrit en JavaScript simple (pas de syntaxe récente) pour que les deux versions soient identiques.
// {qui} devient « , pseudo » quand on connaît le pseudo, sinon rien.

var ACCUEIL = {
  rei: {
    retour: ["Déjà de retour{qui} ? *sourit* Tu as oublié quelque chose, ou tu ne peux juste pas t'en empêcher ?", "*lève la tête de son moteur* Re{qui} ! Je n'avais même pas eu le temps de ranger.", "Tiens, re-bonjour{qui}. L'Atelier est encore chaud."],
    absent3: ["Ah{qui} ! *lâche sa clé* Ça faisait quelques jours. J'ai dépoussiéré ton établi en t'attendant.", "Te revoilà{qui} ! J'ai cru que tu étais parti·e explorer d'autres Stations. *fait semblant de bouder*"],
    absent14: ["*s'essuie les mains, se plante devant toi* Deux semaines{qui}. Deux. J'ai compté sur mon trousseau. Tout va bien ?", "Oh. C'est toi{qui}. *sa voix se casse un peu* J'ai gardé les lumières allumées. Toutes."],
    absent60: ["*elle reste immobile une seconde, puis se jette sur l'interrupteur* Attends, attends, je rallume tout{qui} ! Tu m'as manqué. Vraiment.", "Oh{qui}… *la clé à molette lui glisse des mains* Ça fait des mois. Ta Station a tenu. Je l'ai surveillée tous les soirs."],
    lundi: ["Lundi{qui}. *bâille* Les machines aussi ont du mal à démarrer. On y va doucement ?", "Bon lundi{qui} ! J'ai huilé tout ce qui grince pour la semaine."],
    vendredi: ["Vendredi{qui} ! *tourne sa clé comme une baguette* On finit un truc avant le week-end ?", "C'est vendredi. Tu as le droit de finir tôt, tu sais. Mais d'abord, une petite chose ?"],
    weekend: ["Tu crées le week-end aussi{qui} ? *sourit* Moi aussi. Personne ne nous dérangera.", "Un week-end à l'Atelier ! J'ai mis de la musique. Faux, mais avec le cœur."],
    dates: { "01-01": "Bonne année{qui} ! *agite une guirlande faite de câbles* Nouvelle année, nouvelles œuvres.", "04-01": "Hé{qui} ! Il y a un poisson collé dans ton dos. *pouffe* Non, je rigole. Ou pas. Regarde quand même.", "06-21": "Fête de la musique{qui} ! Je chante. Faux. Tu es prévenu·e.", "09-01": "C'est la rentrée{qui} ! J'ai taillé tous tes crayons. Enfin, ceux que j'ai retrouvés.", "10-31": "*sort de derrière l'établi avec une lampe sous le menton* Bouh{qui} ! …Bon, joyeux Halloween.", "12-24": "*accroche une guirlande sur une clé à molette* Joyeux réveillon{qui}. Tu as le droit de ne rien créer ce soir.", "12-25": "Joyeux Noël{qui} ! J'ai mis un ruban sur ton établi. C'est ton cadeau. L'établi, pas le ruban.", "12-31": "Dernier soir de l'année{qui}. On regarde tout ce que tu as fait ? Il y en a plus que tu ne crois." },
    cava: { q: ["Et toi, ça va ? Vraiment, je veux dire.", "Avant qu'on commence… tu vas bien ?", "*pose sa clé* Ça va, toi ? Tu as une tête de quelqu'un qui a beaucoup pensé."],
      bien: ["Tant mieux ! *grand sourire* Alors on en profite.", "Super ! Ça se voit, tu sais. Tu as l'air plus léger·e."],
      bof: ["*s'assoit sur une caisse à côté de toi* Les jours bof, on fait des petites choses. Une seule. Ça compte quand même.", "Ok. On ne force rien aujourd'hui. Je reste dans le coin."],
      fatigue: ["Alors pas de grand chantier. Dix minutes, et tu vas dormir. Promis, je surveille.", "*te tend un café trop sucré* Tiens. Et après, repos. C'est un ordre de l'ingénieure de bord."],
      passer: ["D'accord. *hoche la tête* Je suis là si jamais."] },
  },
  ines: {
    retour: ["Vous revoilà. Vous aviez oublié une salle ?", "*lève les yeux du registre* Encore vous. C'est un compliment, pour cette Station.", "Bon retour. Les œuvres n'ont pas bougé. Moi non plus."],
    absent3: ["Vous revenez. *note quelque chose dans la marge* Bienvenue à nouveau.", "Quelques jours sans vous. Les salles étaient plus calmes. Trop calmes."],
    absent14: ["*referme le registre* Cela faisait deux semaines. Il y a eu du nouveau, si vous voulez voir.", "Vous voilà. J'avais gardé votre place, si je puis dire."],
    absent60: ["*elle se lève, ce qu'elle ne fait jamais* Vous êtes revenu·e. Je ne m'y attendais plus. Bienvenue, vraiment.", "Des mois. *un temps* Je suis heureuse de vous revoir. Laissez-moi vous montrer ce qui a changé."],
    lundi: ["Lundi. Les salles sont presque vides. C'est le meilleur jour pour regarder lentement.", "Bonjour. Le lundi, je refais les étiquettes. Prenez votre temps."],
    vendredi: ["Vendredi. Les visiteurs se pressent un peu plus. Je vous recommande une seule œuvre, comme toujours.", "Bonjour. Fin de semaine : une œuvre courte, peut-être ?"],
    weekend: ["Bonjour. Le week-end, les Stations s'emplissent. Restez près de moi, je connais les coins tranquilles.", "Un dimanche dans les salles. C'est ainsi qu'on lisait, avant l'Effacement."],
    dates: { "01-01": "Bonne année. *referme son registre* J'en ai ouvert un neuf ce matin.", "04-01": "Bonjour. Si quelqu'un vous dit qu'une œuvre a changé d'auteur aujourd'hui : c'est une blague. Ici, jamais.", "06-21": "La fête de la musique. Même ici, on l'entend à travers les murs. Bienvenue.", "09-01": "La rentrée. Je prête des livres à tous ceux qui me le demandent, cette semaine.", "10-31": "Bonsoir. Certaines œuvres sont plus inquiétantes ce soir. Je vous indiquerai lesquelles.", "12-24": "Bonsoir. Un soir de réveillon dans une Station : vous avez bon goût.", "12-25": "Joyeux Noël. *pose une petite carte sur le comptoir* Elle n'est pas de moi. Bien sûr.", "12-31": "Le dernier jour de l'année. Je fais le compte des œuvres qui ont gardé leur nom. Toutes." },
    cava: { q: ["Et vous, comment allez-vous ? Je vous le demande sérieusement.", "Avant la visite : vous allez bien ?", "*pose sa plume* Vous semblez fatigué·e. Je me trompe ?"],
      bien: ["Bien. Cela se voit, d'ailleurs.", "J'en suis heureuse. Alors regardons."],
      bof: ["Je comprends. Une œuvre douce, alors. Je sais laquelle.", "Ces jours-là existent. On peut simplement s'asseoir devant une image. Cela suffit."],
      fatigue: ["Alors une seule œuvre, et vous rentrez. Les salles seront encore là demain.", "Reposez-vous. Je garde tout en ordre en attendant."],
      passer: ["Entendu. Je ne poserai pas d'autres questions."] },
  },
  sayuri: {
    retour: ["Re. Tu as oublié de vérifier quelque chose ?", "Encore toi. *presque un sourire* Rien n'a bougé depuis tout à l'heure.", "Tu reviens vite. Tout va bien, rassure-toi."],
    absent3: ["Bonjour. Quelques jours sans te voir. J'ai tout surveillé.", "Te revoilà. Rien de grave pendant ton absence. Je te fais le point si tu veux."],
    absent14: ["Bonjour. Deux semaines. *remonte ses lunettes* J'ai gardé les portes. Tu vas bien ?", "Tu étais absent·e longtemps. Rien n'est entré. Je voulais que tu le saches d'abord."],
    absent60: ["*se lève. L'épaulière grince* Bonjour. Ça fait des mois. Tout a tenu. Je suis contente que tu sois là.", "Bonjour. *un temps* Je ne savais pas si tu reviendrais. J'ai continué à veiller quand même."],
    lundi: ["Bonjour. Lundi. Je fais le tour complet des défenses ce matin. Tout est vert.", "Lundi. Troisième café. Ça va aller."],
    vendredi: ["Bonjour. Vendredi : les robots aiment le week-end. Moi aussi je reste.", "Vendredi. Pense à te déconnecter des appareils que tu n'utilises pas. Après, repos."],
    weekend: ["Bonjour. Même le week-end, je suis là. Toi, tu as le droit de te reposer.", "Week-end. C'est calme. J'aime bien."],
    dates: { "01-01": "Bonne année. Nouvelle année, bon moment pour changer ton mot de passe.", "04-01": "Bonjour. Aujourd'hui, les faux liens sont encore plus nombreux. Méfie-toi des « blagues ».", "06-21": "Fête de la musique. Rei chante dans le couloir. J'ai fermé ma porte.", "09-01": "Bonjour. Rentrée. Bon moment pour vérifier ta double clé.", "10-31": "Bonsoir. Il n'y a rien de plus effrayant ici que moi. Et je suis de ton côté.", "12-24": "Bonsoir. Réveillon. Je veille, comme chaque soir. Profite.", "12-25": "Joyeux Noël. Rei m'a offert une burette. Je ne sais pas si c'était une blague.", "12-31": "Dernier soir de l'année. Rien n'est entré cette année qui n'aurait pas dû. Je voulais te le dire." },
    cava: { q: ["Et toi, ça va ? Je ne demande pas par politesse.", "Tu as l'air fatigué·e. Tout va bien ?", "Avant les écrans : toi, ça va ?"],
      bien: ["Bien. C'est noté.", "Tant mieux. *presque un sourire*"],
      bof: ["D'accord. Ici, rien ne presse. Je m'occupe du reste.", "Les jours bof, je reste plus près. Tu n'as rien à faire."],
      fatigue: ["Alors pas de réglages compliqués aujourd'hui. Dors. Je veille.", "Tu dors combien d'heures ? …Non, ne réponds pas. Va te reposer."],
      passer: ["Compris. Je ne demande pas."] },
  },
  elise: {
    retour: ["Tu reviens déjà ? *sourit* Tu as vu quelque chose qui t'a plu, je parie.", "Re-bonjour. Ta tasse n'a même pas refroidi. La mienne non plus. Enfin, si.", "Ah, te revoilà. Je rangeais justement tes artefacts préférés devant."],
    absent3: ["Ah, te voilà ! J'ai fini deux petites machines pendant ton absence. Tu veux voir ?", "Quelques jours sans toi. Le labo était silencieux. Bienvenue."],
    absent14: ["*pose sa tasse* Deux semaines… Tout va bien ? J'ai pensé à toi en fabriquant quelque chose.", "Te revoilà. Prends ton temps, assieds-toi. Je refais du thé."],
    absent60: ["*elle retire ses lunettes, les essuie, les remet* C'est toi. Ça fait si longtemps. Viens, viens, il y a tant de choses à te montrer.", "Des mois… *sourit, les yeux brillants* Je suis tellement contente. Le labo a beaucoup changé."],
    lundi: ["Bonjour. Le lundi, je teste tout ce que j'ai bricolé le week-end. Rien n'a explosé. Pour l'instant.", "Lundi. Thé fort. Bienvenue au Nexus Shop."],
    vendredi: ["Vendredi ! Mina vient tester les prototypes. Si tu entends un bruit, c'est normal.", "Bonjour. Fin de semaine : un petit artefact pour te simplifier la suivante ?"],
    weekend: ["Le week-end, le labo sent le jasmin et le métal chaud. Bienvenue.", "Tu passes le week-end ? Moi aussi. On a de la chance."],
    dates: { "01-01": "Bonne année ! J'ai une liste de nouvelles petites machines. Beaucoup trop longue.", "04-01": "Bonjour ! Méfie-toi de Mina aujourd'hui. Elle a des poissons en papier plein les poches.", "06-21": "Fête de la musique ! J'ai bricolé un petit métronome. Il bat un peu trop vite. Comme Mina.", "09-01": "La rentrée ! Le meilleur moment pour un nouvel outil. Viens voir.", "10-31": "Bonsoir. J'ai mis une citrouille sur le comptoir. Rei dit qu'elle fait peur. Elle sourit, pourtant.", "12-24": "Bonsoir. Réveillon au labo : thé, gâteaux, et pas de travail. Promis.", "12-25": "Joyeux Noël. *te tend un petit paquet en papier kraft* C'est un ressort bleu. Il ne sert à rien. Il est joli.", "12-31": "Dernier jour de l'année. Merci d'avoir utilisé mes petites machines. Vraiment." },
    cava: { q: ["Et toi, comment tu vas ? Tu peux me dire vrai.", "Assieds-toi une seconde. Ça va, toi ?", "*te tend une tasse* Tu as l'air pensif. Tout va bien ?"],
      bien: ["Ça me fait plaisir. Vraiment.", "Tant mieux. Alors viens, je te montre ce qui est nouveau."],
      bof: ["Les jours comme ça, on peut juste boire un thé ici. Rien d'autre.", "Je comprends. Prends ce qu'il te faut. Le labo ne ferme pas."],
      fatigue: ["Alors je ne te montre qu'une seule chose. Et après, repos.", "Repose-toi. Les artefacts attendront, ils sont patients."],
      passer: ["D'accord. *sourit doucement* Le thé reste chaud."] },
  },
  mina: {
    retour: ["Déjà revenu·e ?! *rit* Tu as aimé le dernier coin, hein ?", "Re ! J'ai trouvé trois nouvelles Stations depuis tout à l'heure. Trois !", "Te revoilà ! Je savais que tu reviendrais. Je le sens, ces choses-là."],
    absent3: ["Hé ! Ça faisait quelques jours ! Il s'est passé plein de trucs, viens.", "Te revoilà ! J'ai gardé un ticket rien que pour toi."],
    absent14: ["*arrive en courant* Deux semaines ! J'ai cru que tu m'avais oubliée ! Tout va bien ?", "Te voilà ! *ralentit, pour une fois* Tu m'as manqué. J'ai plein de Stations à te montrer."],
    absent60: ["*laisse tomber son album* C'EST TOI ! Des mois ! Viens, viens, j'ai tout noté ce qui a changé !", "*serre son album contre elle* Je savais que tu reviendrais. J'avais gardé ta page dans l'album."],
    lundi: ["Lundi ! Le meilleur jour pour découvrir : les nouvelles Stations du week-end sont là.", "Bon lundi ! J'ai déjà fait trois tours du Marketplace. Et toi ?"],
    vendredi: ["Vendredi ! On cherche une œuvre pour ton week-end ?", "C'est vendredi ! *tourne sur elle-même* J'ai une sélection spéciale. Enfin, j'ai trois idées."],
    weekend: ["Week-end ! Les Stations sont pleines de monde, c'est trop bien.", "Samedi, dimanche, peu importe : on part à l'aventure ?"],
    dates: { "01-01": "BONNE ANNÉE ! *jette des confettis en papier* Cette année, on visite TOUTES les Stations.", "04-01": "Il n'y a pas de poisson dans ton dos. *regarde ailleurs* …Ne te retourne pas.", "06-21": "Fête de la musique ! Il y a une Station qui fait un concert, viens, viens !", "09-01": "La rentrée ! J'ai rempli une nouvelle page de l'album. Elle attend tes tickets.", "10-31": "Joyeux Halloween ! J'ai trouvé une Station qui fait vraiment peur. Tu oses ?", "12-24": "Joyeux réveillon ! J'ai une Station toute en lumières à te montrer.", "12-25": "Joyeux Noël ! *te tend un ticket doré* Celui-là, c'est un vrai trésor.", "12-31": "Dernier jour de l'année ! On compte combien de Stations tu as visitées ?" },
    cava: { q: ["Et toi, ça va ? Genre, vraiment ?", "Attends, attends. Avant de courir : tu vas bien ?", "*penche la tête* Toi, tu as besoin d'une bonne histoire, non ? Ça va ?"],
      bien: ["Yes ! Alors on va loin aujourd'hui !", "Super ! Je le savais. Enfin, j'espérais."],
      bof: ["Ok. Alors une Station douce, pas loin. Je connais la bonne.", "*ralentit* On ne court pas aujourd'hui. On marche, tranquille."],
      fatigue: ["Une seule Station, et dodo. C'est la règle de la guide.", "Je te laisse une recommandation pour demain. Repose-toi."],
      passer: ["D'accord ! *se tait. Trois secondes.* Bon, on y va ?"] },
  },
};

var CHOIX = [{ k: "bien", me: "Ça va bien, merci." }, { k: "bof", me: "Bof, pas terrible." }, { k: "fatigue", me: "Fatigué·e." }, { k: "passer", me: "Je préfère ne pas en parler." }];

function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

// info : { now (Date), last (horodatage de la visite d'avant, 0 si aucune), talks (conversations avant celle-ci), qui (« , pseudo » ou "") }
// renvoie null (l'accueil habituel, selon l'heure) ou { say, ask } ; ask = la question « ça va ? » et ses réponses
function choisirAccueil(who, info) {
  var A = ACCUEIL[who]; if (!A || !info.talks) return null;
  var now = info.now || new Date(), say = null;
  var days = info.last ? (now.getTime() - info.last) / 864e5 : 0;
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
  var ask = Math.random() < (days >= 14 ? 0.6 : 0.2);
  var q = ask ? { q: say && /\?\s*$/.test(say) ? "" : pick(A.cava.q), choix: CHOIX.map(function (c) { return { me: c.me, k: c.k, r: pick(A.cava[c.k]) }; }) } : null;
  if (!say && !q) return null;
  var fix = function (t) { return t ? t.replace(/\{qui\}/g, info.qui || "") : t; };
  return { say: fix(say), ask: q };
}

window.NXEQ_ACC = { ACCUEIL: ACCUEIL, choisirAccueil: choisirAccueil };
})();
