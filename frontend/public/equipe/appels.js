/* Fichier généré par tools/gen_accueil.py depuis src/data/equipe/appels.js : ne pas modifier ici. */
(function () {
// Les appels de l'Équipe : quand on pose une question qui n'est pas de son domaine, celle qui écoute appelle celle qui sait.
// L'autre décroche dans la même bulle, répond, raccroche (ou pas), et la conversation reprend.
// C'est aussi là que se voient leurs petits défauts : Sayuri raccroche sans dire au revoir, Rei fait tomber quelque chose,
// Mina va trop vite et Inès la reprend, Inès finit sa ligne avant de décrocher.
// Source unique : tools/gen_accueil.py en tire aussi public/equipe/appels.js (Nexus Shop, Marketplace). JavaScript simple.

var NOMS = { sayuri: "Sayuri", rei: "Rei", elise: "Élise", ines: "Inès", mina: "Mina" };

// les questions ; owner = celle qui sait ; aud : c (créateur), v (visiteur), cv (les deux)
var QUESTIONS = [
  { id: "compte", aud: "c", owner: "sayuri", q: "Quelqu'un peut-il voler mon compte ?", rep: [
    { expr: "serieuse", say: "Pas si tu fermes deux portes. Ton mot de passe. Et la double clé : un code de ton téléphone en plus.\nParamètres, Sécurité. Deux minutes." },
    { expr: "neutre", say: "Retiens une chose. Personne de l'Équipe ne te demandera jamais ton mot de passe. Ni un code.\nSi quelqu'un le fait, ce n'est pas nous." }] },
  { id: "copie", aud: "c", owner: "sayuri", q: "Et si quelqu'un copie mes dessins ?", rep: [
    { expr: "serieuse", say: "Le filigrane. Ton nom dans l'image, discret. Personne ne l'enlève proprement." },
    { expr: "neutre", say: "Et ceux qui aspirent toute une galerie d'un coup, je les vois. Je les ralentis. Puis je les note.\nTu n'as rien à faire. C'est mon travail." }] },
  { id: "payer", aud: "cv", owner: "sayuri", q: "Je peux payer sans risque, ici ?", rep: [
    { expr: "serieuse", say: "On ne paie que sur la page de paiement. Jamais dans une conversation. Jamais par un lien reçu." },
    { expr: "neutre", say: "Si quelqu'un te demande de payer ailleurs : ce n'est pas la Station. Tu fermes. Tu me préviens." }] },
  { id: "artefact", aud: "c", owner: "elise", q: "C'est quoi, un artefact ? Le Nexus Shop ?", rep: [
    { expr: "heureuse", say: "Un artefact, c'est une petite machine que j'ai fabriquée pour toi. Écrire un roman, tenir tes comptes, ranger tes idées…\nTu l'installes depuis le Nexus Shop, et tu la retires quand tu veux. Rien n'est obligatoire." },
    { expr: "sourire", say: "Je les confie à Rei, elle les branche dans ton Atelier. Elle râle contre mes plans, mais elle les branche.\nPasse me voir au Nexus Shop, j'en ai plein à te montrer. Il y a du thé. Froid, mais du thé." }] },
  { id: "trouver", aud: "c", owner: "mina", q: "Comment les gens trouvent ma Station ?", rep: [
    { expr: "heureuse", say: "Par le Marketplace ! C'est la grande rue : chaque Station a sa vitrine, rangée par univers, par humeur, par nouveauté." },
    { expr: "sourire", say: "Mon conseil : une affiche qui claque, une phrase qui donne envie. Le reste, c'est moi. Je fais visiter, je raconte, je traîne les gens par la manche." }] },
  { id: "flaner", aud: "v", owner: "mina", q: "Comment je trouve d'autres Stations ?", rep: [
    { expr: "heureuse", say: "Le Marketplace ! Toutes les Stations, rangées par univers. Tu entres, tu flânes, tu repars avec un coup de cœur." },
    { expr: "sourire", say: "Et si tu ne sais pas quoi choisir, tu me demandes. J'ai toujours une adresse dans ma poche. Souvent trois." }] },
  { id: "valeur", aud: "c", owner: "ines", q: "Comment mettre mes œuvres en valeur ?", rep: [
    { expr: "serieuse", say: "Une affiche, un résumé, une classification. Ce sont les trois choses qu'un visiteur regarde avant de décider." },
    { expr: "sourire", say: "Et une seule œuvre mise en avant à la fois. Quand on montre tout, on ne montre rien." }] },
  { id: "droits", aud: "v", owner: "ines", q: "Ce que j'achète, il est à moi ?", rep: [
    { expr: "serieuse", say: "Ce que vous achetez, vous pouvez le lire, le regarder, le garder dans votre bibliothèque." },
    { expr: "sourire", say: "L'œuvre, elle, reste à son auteur, et son nom ne disparaît jamais. C'est ce qui protège tout le monde. Vous aussi." }] },
  { id: "publier", aud: "c", owner: "rei", q: "Comment je publie une œuvre ?", rep: [
    { expr: "heureuse", say: "Facile ! Dans l'Atelier, tu crées l'œuvre, tu lui poses une affiche, un résumé, un prix." },
    { expr: "sourire", say: "Tu la gardes en brouillon aussi longtemps que tu veux. Et le jour où tu appuies sur « publier », elle apparaît dans ta Station. Pas avant. C'est toi qui tiens l'interrupteur." }] },
];

// celle qui appelle (sa façon de faire, ses défauts)
var APPELLE = {
  ines: ["*Inès pose sa plume à plat, bien parallèle au registre. Elle touche son oreillette.*\nCe n'est pas mon domaine, et je préfère ne pas vous dire une approximation. Un instant. {nom} ?",
    "*Elle se redresse, lisse son col, comme si on allait la voir.*\nJe vous passe la personne qui sait. {nom}, vous avez une minute ?"],
  rei: ["*Rei tapote son oreillette. Rien. Elle la retourne : elle était à l'envers.*\nBon. {nom} ? C'est Rei. Non, rien n'a explosé.",
    "Ça, c'est pas mon rayon ! J'appelle {nom}. *Elle compose. Se trompe. Raccroche. Recompose.* Voilà. Ça sonne."],
  sayuri: ["Pas mon secteur. *Elle appuie sur sa console sans te quitter des yeux.*\n{nom}. Une question. Réponds.",
    "*Un soupir, très court.* Je transfère. {nom}, canal deux."],
  elise: ["*Élise pose sa tasse.* Oh, ça, c'est {nom} qui sait. Je l'appelle, ne bouge pas.\n{nom} ? Tu as une minute, ma belle ?",
    "Je pourrais te répondre à moitié. Je préfère que tu aies la vraie réponse. *Elle appelle.* {nom} ?"],
  mina: ["Ça, c'est pas moi, c'est {nom} ! Bouge pas, deux secondes. *Elle compose avant d'avoir fini sa phrase.*",
    "Attends, attends, je connais quelqu'un ! *Elle appelle en marchant.* {nom} ! C'est moi ! Oui, encore."],
};
// celle qui décroche
var DECROCHE = {
  sayuri: ["Tesla. J'écoute.", "*Un souffle.* Sayuri. Vite."],
  rei: ["*Un fracas métallique dans l'oreillette.* C'est rien ! C'est voulu ! Rei, j'écoute !", "*La voix arrive la bouche pleine.* Mmh. Rei. Pardon. J'écoute."],
  elise: ["*Un bruit de tasse posée.* Élise. Je t'écoute, prends ton temps.", "Oui ? *On entend un petit moteur qui ronronne, puis qui s'arrête.* Je suis toute à toi."],
  ines: ["*Un temps. Une page qu'on tourne.* Un instant, je termine cette ligne.\n… Voilà. Inès Kjoran, je vous écoute.", "*Elle décroche à la première sonnerie.* Inès. Dites-moi."],
  mina: ["Ouiii ? Mina ! Vas-y, vas-y, je cours, mais j'écoute !", "*Du vent, des pas, une porte.* Mina ! J'arrive ! Enfin non, je reste là. Dis !"],
};
// juste avant la réponse, selon qui appelle qui (« celle qui répond < celle qui appelle »)
var AVANT = {
  "ines<mina": [{ who: "mina", expr: "heureuse", say: "Inès, version courte, s'il te plaît !" }, { who: "ines", expr: "serieuse", say: "Il n'y a pas de version courte, Mina." }],
  "sayuri<rei": [{ who: "sayuri", expr: "serieuse", say: "Tu es où ? Tu n'es pas dans les Soutes ?" }, { who: "rei", expr: "rougit", say: "À l'Atelier ! Promis ! Juste… réponds à la question." }],
  "rei<sayuri": [{ who: "rei", expr: "surprise", say: "Tu m'appelles, toi ? Il s'est passé quoi ? Quelqu'un est blessé ?" }, { who: "sayuri", expr: "neutre", say: "Une question. Rien d'autre." }],
};
// juste après la réponse
var APRES = {
  "mina<ines": [{ who: "ines", expr: "serieuse", say: "Mina. Plus lentement. Et ne promettez rien à sa place." }, { who: "mina", expr: "rougit", say: "Je promets rien ! Je dis juste que ça marche !" }],
  "mina<sayuri": [{ who: "sayuri", expr: "serieuse", say: "Et pas de lien envoyé à des inconnus, Mina." }, { who: "mina", expr: "neutre", say: "Oui, chef. *On l'entend gonfler les joues.*" }],
  "ines<mina": [{ who: "mina", expr: "neutre", say: "*Elle mime un bâillement, hors de vue d'Inès.*" }],
};
// la fin de l'appel, côté de celle qui a répondu
var RACCROCHE = {
  sayuri: "*Clic. Elle a raccroché.*",
  rei: "Bon, je retourne à mon moteur. Il fume un peu. C'est normal. Je crois. *Clic.*",
  elise: "Rappelle-moi quand tu veux. Vraiment. *Elle raccroche doucement.*",
  ines: "Rappelez-moi si quelque chose n'est pas clair. Je préfère que tout soit exact. *Elle raccroche.*",
  mina: "Bisous, je file ! *Clic. Puis, presque aussitôt, la voix revient :* Non, rien, je voulais juste dire bisous. *Clic.*",
};
// et ce que dit celle qui a appelé, après (sur Sayuri, qui ne dit jamais au revoir, tout le monde a un avis)
var RETOUR = {
  ines: { sayuri: "Elle ne dit jamais au revoir. Rei dit que c'est de la pudeur. Je dis que c'est de l'impolitesse. Nous avons sans doute raison toutes les deux.",
    "*": ["Voilà. Je préfère cela à une réponse approximative.", "*Elle reprend sa plume.* Vous avez votre réponse. Autre chose ?"] },
  rei: { sayuri: "Elle a raccroché ? Elle raccroche toujours. Un jour, je lui apprends à dire « salut ».",
    "*": ["Et voilà ! Je savais que quelqu'un savait.", "*Elle range l'oreillette dans sa poche. Elle tombe. Elle la ramasse.* Ça va, ça va."] },
  sayuri: { "*": ["Réponse obtenue.", "*Elle revient à ses écrans.* Voilà."] },
  elise: { sayuri: "Elle a raccroché… Elle est comme ça. Elle a quand même répondu en premier, tu as vu ?",
    "*": ["Tu vois ? Ici, on a toujours quelqu'un à appeler.", "*Elle reprend sa tasse. Elle est froide.* Voilà. Autre chose, mon cœur ?"] },
  mina: { sayuri: "Elle a raccroché. Classique. Un bisou, ça la tuerait.",
    "*": ["Et voilà ! Je connais tout le monde, moi.", "Tu vois, j'ai pas tout dans la tête, mais j'ai tout dans mon téléphone !"] },
};
var ECOUTE = {
  ines: ["Je vous écoute. Si ce n'est pas mon domaine, je connais la bonne personne.", "Demandez. Je ne sais pas tout, mais je sais qui sait."],
  rei: ["Vas-y ! Et si je sais pas, j'appelle quelqu'un.", "Pose ! Au pire, j'ai le numéro de tout le monde."],
  sayuri: ["Pose ta question.", "J'écoute. Si ce n'est pas pour moi, je transfère."],
  elise: ["Bien sûr. Demande-moi tout, et si je ne sais pas, on appelle.", "Je t'écoute, mon cœur."],
  mina: ["Vas-y ! Et si je sais pas, je connais quelqu'un qui sait !", "Pose ! J'ai réponse à tout. Ou presque. Ou un numéro."],
};

function pickA(a) { return Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a; }

// ajoute « J'ai une question… » au menu de celle qui parle, et les nœuds des questions (préfixe ap_)
function ajouterAppels(who, s, creator) {
  var back = s.nodes.menu ? "menu" : s.nodes.hub ? "hub" : s.nodes.bonjour ? "bonjour" : null;
  if (!back || !APPELLE[who]) return s;
  var nodes = {}; Object.keys(s.nodes).forEach(function (k) { nodes[k] = s.nodes[k]; });
  var aud = creator ? "c" : "v";
  var qs = QUESTIONS.filter(function (q) { return q.aud.indexOf(aud) >= 0; });
  qs = qs.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 5);
  nodes.ap_q = { expr: "sourire", say: ECOUTE[who], choices: qs.map(function (q) { return { me: q.q, go: "ap_" + q.id }; }).concat([{ me: "Non, rien. Merci.", go: back }]) };
  qs.forEach(function (q) {
    var o = q.owner, P = "ap_" + q.id, seq = [];
    if (o === who) q.rep.forEach(function (r) { seq.push({ expr: r.expr, say: r.say }); });
    else {
      seq.push({ expr: "neutre", say: pickA(APPELLE[who]).replace(/\{nom\}/g, NOMS[o]) });
      seq.push({ who: o, expr: "neutre", say: DECROCHE[o] });
      (AVANT[o + "<" + who] || []).forEach(function (x) { seq.push(x); });
      q.rep.forEach(function (r) { seq.push({ who: o, expr: r.expr, say: r.say }); });
      (APRES[o + "<" + who] || []).forEach(function (x) { seq.push(x); });
      seq.push({ who: o, expr: "neutre", say: RACCROCHE[o] });
      var R = RETOUR[who] || {}; seq.push({ expr: o === "sayuri" && R.sayuri ? "neutre" : "sourire", say: R[o] || R["*"] });
    }
    seq.forEach(function (n, i) {
      var id = i ? P + "_" + i : P, x = { who: n.who && n.who !== who ? n.who : undefined, expr: n.expr, say: n.say };
      if (i < seq.length - 1) x.next = P + "_" + (i + 1);
      else x.choices = [{ me: "Une autre question.", go: "ap_q" }, { me: "Merci.", go: back }];
      nodes[id] = x;
    });
  });
  var add = function (k) { var n = nodes[k]; if (!n || !n.choices) return; var cs = n.choices.slice(); cs.splice(Math.max(0, cs.length - 1), 0, { me: "J'ai une question…", go: "ap_q" }); nodes[k] = Object.assign({}, n, { choices: cs }); };
  add(back); if (back !== "bonjour") add("bonjour");
  var out = {}; Object.keys(s).forEach(function (k) { out[k] = s[k]; }); out.nodes = nodes; return out;
}

window.NXEQ_APP = { ajouterAppels: ajouterAppels };
})();
