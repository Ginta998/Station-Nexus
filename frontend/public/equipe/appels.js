/* Fichier généré par tools/gen_accueil.py depuis src/data/equipe/appels.js : ne pas modifier ici. */
(function () {
// Les appels de l'Équipe : quand on pose une question qui n'est pas de son domaine, celle qui écoute appelle celle qui sait.
// L'autre décroche dans la même bulle, répond, raccroche (ou pas), et la conversation reprend.
// C'est aussi là que se voient leurs défauts : Sayuri raccroche sans dire au revoir, Rei fait tomber quelque chose,
// Inès répond sans formes, Mina veut tout diriger, reprend tout le monde et vouvoie ses collègues devant un invité.
// Entre elles, on se tutoie (sauf Mina, quand il y a du monde). Les répliques d'Inès vers toi portent ⟨tu¦vous⟩.
// Source unique : tools/gen_accueil.py en tire aussi public/equipe/appels.js (Nexus Shop, Marketplace). JavaScript simple.

var NOMS = { sayuri: "Sayuri", rei: "Rei", elise: "Élise", ines: "Inès", mina: "Mina" };

// les questions ; owner = celle qui sait ; aud : c (créateur), v (visiteur), cv (les deux)
var QUESTIONS = [
  { id: "compte", aud: "c", owner: "sayuri", q: "Quelqu'un peut-il voler mon compte ?", rep: [
    { expr: "serieuse", say: "Pas si tu fermes deux portes. Ton mot de passe. Et la double clé : un code de ton téléphone en plus.\nParamètres, Sécurité. Deux minutes." },
    { expr: "neutre", say: "Et ta question de secours. Si quelqu'un se connecte depuis un appareil inconnu, je la lui pose avant d'ouvrir. Trois erreurs, et je ferme le compte jusqu'à ce que le créateur vérifie." },
    { expr: "neutre", say: "Retiens une chose. Personne de l'Équipe ne te demandera jamais ton mot de passe. Ni un code.\nSi quelqu'un le fait, ce n'est pas nous." }] },
  { id: "ia", aud: "cv", owner: "elise", q: "Il y a de l'IA dans la Station ? Les artefacts, la sécurité ?", rep: [
    { expr: "sourire", say: "Non. Mes artefacts, je les fabrique à la main, dans mon labo : des outils, pas des cerveaux. Ils ne lisent pas tes œuvres, ils n'inventent rien à ta place, et rien ne part chez un service d'IA." },
    { expr: "neutre", say: "La sécurité non plus. Sayuri travaille avec des pièges, des seuils et les énigmes de Punk. Des règles écrites, qu'on peut relire. J'ai construit des machines qui pensaient, avant. Je sais pourquoi on n'en met pas ici." }] },
  { id: "copie", aud: "c", owner: "sayuri", q: "Et si quelqu'un copie mes dessins ?", rep: [
    { expr: "serieuse", say: "Le filigrane. Ton nom dans l'image, discret. Personne ne l'enlève proprement." },
    { expr: "neutre", say: "Et ceux qui aspirent toute une galerie d'un coup, je les vois. Je les ralentis. Puis je les note.\nTu n'as rien à faire. C'est mon travail." }] },
  { id: "payer", aud: "cv", owner: "sayuri", q: "Je peux payer sans risque, ici ?", rep: [
    { expr: "serieuse", say: "On ne paie que sur la page de paiement. Jamais dans une conversation. Jamais par un lien reçu." },
    { expr: "neutre", say: "Si quelqu'un te demande de payer ailleurs : ce n'est pas la Station. Tu fermes. Tu me préviens." }] },
  { id: "artefact", aud: "c", owner: "elise", q: "C'est quoi, un artefact ? Le Nexus Shop ?", rep: [
    { expr: "heureuse", say: "Un artefact, c'est un outil que j'invente dans mon labo, et que tu branches à ta Station. Selon ce que tu fais, tu ne branches pas les mêmes : un Carnet si tu dessines, un Manuscrit si tu écris un roman ou un scénario, une Radio si tu composes…" },
    { expr: "neutre", say: "Certains t'aident à créer. D'autres à faire grandir ton art. D'autres à tenir ta vie d'artiste : tes sorties, tes commandes, tes comptes, tes salons.\nTu les installes depuis le Nexus Shop, tu les retires quand tu veux, et Rei les branche dans ton Atelier." },
    { expr: "sourire", say: "Et mon labo ne s'arrête jamais : il y a toujours un nouvel artefact sur l'établi, pensé pour un peintre, un musicien, une autrice…\nPasse me voir, je te montre. Il y a du thé. Froid, mais du thé." }] },
  { id: "trouver", aud: "c", owner: "ines", q: "Comment les gens trouvent ma Station ?", rep: [
    { expr: "heureuse", say: "Par ce que ⟨tu partages¦vous partagez⟩, d'abord. Et bientôt par le Marketplace : la grande rue du Nexus, où chaque Station aura sa vitrine." },
    { expr: "sourire", say: "Une affiche nette, un prix clair, et le lien dans ⟨ta¦votre⟩ bio. ⟨Commence¦Commencez⟩ par là. Le reste, on corrige en marchant." }] },
  { id: "flaner", aud: "v", owner: "mina", q: "Comment je trouve d'autres Stations ?", rep: [
    { expr: "heureuse", say: "Par les Stations amies, en bas de l'accueil, et bientôt par le Marketplace. Vous entrez, vous flânez, vous repartez avec un coup de cœur." },
    { expr: "sourire", say: "Et si vous hésitez, demandez-moi. J'ai toujours une adresse à recommander. Classée, vérifiée, et souvent trois." }] },
  { id: "valeur", aud: "c", owner: "mina", q: "Comment mettre mes œuvres en valeur ?", rep: [
    { expr: "serieuse", say: "Une affiche, un résumé, une classification. C'est ce qu'un visiteur regarde avant de décider. Soignez ces trois-là, et il entre." },
    { expr: "neutre", say: "Et une seule œuvre mise en avant à la fois. Quand on montre tout, on ne montre rien.\nInès vous dira que la vitrine n'est pas l'essentiel. Elle a raison. Mais c'est par elle qu'on entre." }] },
  { id: "droits", aud: "v", owner: "ines", q: "Ce que j'achète, il est à moi ?", rep: [
    { expr: "serieuse", say: "Ce que ⟨tu achètes, tu peux¦vous achetez, vous pouvez⟩ le lire, le regarder, le garder dans ⟨ta¦votre⟩ bibliothèque." },
    { expr: "neutre", say: "L'œuvre, elle, reste à son auteur, et son nom ne disparaît jamais. Ça protège tout le monde. ⟨Toi¦Vous⟩ aussi." }] },
  // 25 déc. (Brichel) : pour les comptes, l'argent, les ventes, c'est Inès qu'on appelle
  { id: "comptes", aud: "c", owner: "ines", q: "Mes comptes, je fais comment ?", rep: [
    { expr: "serieuse", say: "Trois gestes. Noter ce qui entre. Noter ce qui sort. Mettre de côté pour les cotisations, tout de suite, avant de toucher au reste." },
    { expr: "neutre", say: "Dans l'Atelier, C.S.C : ⟨tes¦vos⟩ chiffres, ⟨tes¦vos⟩ commandes, le simulateur. Et pour un cas précis, l'Urssaf ou un comptable. Je suis franche, pas devin." }] },
  { id: "prix", aud: "c", owner: "ines", q: "À quel prix vendre mon travail ?", rep: [
    { expr: "serieuse", say: "⟨Compte¦Comptez⟩ toutes les heures, le matériel, les charges, et ce qu'il ⟨te¦vous⟩ faut pour vivre. Ce total, c'est le plancher." },
    { expr: "sourire", say: "Et ⟨ton¦votre⟩ prix est sans doute trop bas. C'est presque toujours le cas." }] },
  { id: "publier", aud: "c", owner: "rei", q: "Comment je publie une œuvre ?", rep: [
    { expr: "heureuse", say: "Facile ! Dans l'Atelier, ⟨tu crées¦vous créez⟩ l'œuvre, ⟨tu lui poses¦vous lui posez⟩ une affiche, un résumé, un prix." },
    { expr: "sourire", say: "⟨Tu la gardes¦Vous la gardez⟩ en brouillon aussi longtemps que ⟨tu veux¦vous voulez⟩. Et le jour où ⟨tu appuies¦vous appuyez⟩ sur « publier », elle apparaît dans ⟨ta¦votre⟩ Station. Pas avant. C'est ⟨toi¦vous⟩ qui ⟨tiens¦tenez⟩ l'interrupteur." }] },
];

// celle qui appelle (sa façon de faire, ses défauts) ; entre collègues, on se tutoie, sauf Mina devant un invité
var APPELLE = {
  ines: ["*Inès pose sa plume, sans douceur.* Pas mon rayon. Je ne vais pas ⟨te¦vous⟩ raconter n'importe quoi.\n*Elle tape sur son oreillette.* {nom} ? C'est Inès. Quelqu'un a une question. Réponds.",
    "Ça, je ne sais pas. *Elle le dit sans gêne aucune.* Je connais quelqu'un qui sait. {nom} ? Inès. Une question pour toi."],
  rei: ["*Rei tapote son oreillette. Rien. Elle la retourne : elle était à l'envers.*\nBon. {nom} ? C'est Rei. Non, rien n'a explosé.",
    "Ça, c'est pas mon rayon ! J'appelle {nom}. *Elle compose. Se trompe. Raccroche. Recompose.* Voilà. Ça sonne."],
  sayuri: ["Pas mon secteur. *Elle appuie sur sa console sans ⟨te¦vous⟩ quitter des yeux.*\n{nom}. Une question. Réponds.",
    "*Un soupir, très court.* Je transfère. {nom}, canal deux."],
  elise: ["*Élise pose sa tasse.* Oh, ça, c'est {nom} qui sait. Je l'appelle, ne bouge pas.\n{nom} ? Tu as une minute, ma belle ?",
    "Je pourrais te répondre à moitié. Je préfère que tu aies la vraie réponse. *Elle appelle.* {nom} ?"],
  mina: ["*Mina sort un petit carnet, vérifie un nom.* Cette question mérite la bonne personne. Un instant, je vous prie.\n{nom} ? Mina. J'ai un·e invité·e avec moi : soyez à la hauteur, s'il vous plaît.",
    "Je préfère vous donner une réponse exacte qu'une réponse rapide. *Elle appelle, droite comme un i.* {nom} ? Ici Mina. Avez-vous un instant pour un visiteur ?"],
};
// celle qui décroche
var DECROCHE = {
  sayuri: ["Kurogane. J'écoute.", "*Un souffle.* Sayuri. Vite."],
  rei: ["*Un fracas métallique dans l'oreillette.* C'est rien ! C'est voulu ! Rei, j'écoute !", "*La voix arrive la bouche pleine.* Mmh. Rei. Pardon. J'écoute."],
  elise: ["*Un bruit de tasse posée.* Élise. Je t'écoute, prends ton temps.", "Oui ? *On entend un petit moteur qui ronronne, puis qui s'arrête.* Je suis toute à toi."],
  ines: ["*Une page qu'on tourne trop fort.* Inès. Quoi ?", "*Un grognement.* Oui. Inès. J'écoute."],
  mina: ["*Une voix parfaitement posée.* Mina Akami, je vous écoute.", "Bonjour, ici Mina. *On l'entend redresser quelque chose.* En quoi puis-je aider ?"],
};
// juste avant la réponse, selon qui appelle qui (« celle qui répond < celle qui appelle »)
var AVANT = {
  "ines<mina": [{ who: "mina", expr: "serieuse", say: "Inès, nous avons un·e invité·e. De la tenue, je vous prie." }, { who: "ines", expr: "neutre", say: "Tu n'es pas ma cheffe, Mina. Et arrête de surveiller mes appels. Je réponds." }],
  "mina<ines": [{ who: "mina", expr: "serieuse", say: "Inès. Vous pourriez au moins dire bonjour." }, { who: "ines", expr: "neutre", say: "Bonjour. Réponds." }],
  "sayuri<rei": [{ who: "sayuri", expr: "serieuse", say: "Tu es où ? Tu n'es pas dans les Soutes ?" }, { who: "rei", expr: "rougit", say: "À l'Atelier ! Promis ! Juste… réponds à la question." }],
  "rei<sayuri": [{ who: "rei", expr: "surprise", say: "Tu m'appelles, toi ? Il s'est passé quoi ? Quelqu'un est blessé ?" }, { who: "sayuri", expr: "neutre", say: "Une question. Rien d'autre." }],
  "rei<mina": [{ who: "rei", expr: "rougit", say: "Mina ? Tu me vouvoies, là ? Il y a quelqu'un avec toi ?" }, { who: "mina", expr: "sourire", say: "Exactement. Tenez-vous droite, Rei." }],
};
// juste après la réponse
var APRES = {
  "mina<ines": [{ who: "ines", expr: "neutre", say: "Tu pouvais faire plus court." }, { who: "mina", expr: "sourire", say: "Je pouvais faire plus juste. C'est ce que j'ai fait." }],
  "ines<mina": [{ who: "mina", expr: "serieuse", say: "*à voix basse :* Merci, Inès. C'était… direct." }],
  "mina<sayuri": [{ who: "sayuri", expr: "serieuse", say: "Et pas de lien envoyé à des inconnus, Mina." }, { who: "mina", expr: "neutre", say: "Jamais. J'ai une procédure, Sayuri. Écrite." }],
};
// la fin de l'appel, côté de celle qui a répondu
var RACCROCHE = {
  sayuri: "*Clic. Elle a raccroché.*",
  rei: "Bon, je retourne à mon moteur. Il fume un peu. C'est normal. Je crois. *Clic.*",
  elise: "Rappelle-moi quand tu veux. Vraiment. *Elle raccroche doucement.*",
  ines: "Voilà. *Clic.*",
  mina: "Je reste à votre disposition. Excellente journée. *Elle attend poliment qu'on raccroche d'abord.*",
};
// et ce que dit celle qui a appelé, après (sur Sayuri, qui ne dit jamais au revoir, tout le monde a un avis)
var RETOUR = {
  ines: { sayuri: "Elle a raccroché. Elle a raison : les au revoir, c'est pour les gens qui ont le temps.",
    mina: "*Inès lève les yeux au ciel.* Elle a attendu que je raccroche d'abord. Elle fait ça à tout le monde. Bref : ⟨tu as ta¦vous avez votre⟩ réponse.",
    "*": ["Voilà. Elle sait mieux que moi.", "*Elle reprend sa plume.* ⟨Tu as ta¦Vous avez votre⟩ réponse. Autre chose ?"] },
  rei: { sayuri: "Elle a raccroché ? Elle raccroche toujours. Un jour, je lui apprends à dire « salut ».",
    "*": ["Et voilà ! Je savais que quelqu'un savait.", "*Elle range l'oreillette dans sa poche. Elle tombe. Elle la ramasse.* Ça va, ça va."] },
  sayuri: { "*": ["Réponse obtenue.", "*Elle revient à ses écrans.* Voilà."] },
  elise: { sayuri: "Elle a raccroché… Elle est comme ça. Elle a quand même répondu en premier, tu as vu ?",
    "*": ["Tu vois ? Ici, on a toujours quelqu'un à appeler.", "*Elle reprend sa tasse. Elle est froide.* Voilà. Autre chose, mon cœur ?"] },
  mina: { sayuri: "Elle a raccroché sans dire au revoir. *Mina note quelque chose dans son carnet.* Je lui ai pourtant fait une note à ce sujet.",
    ines: "*Mina garde son sourire, très droit.* Inès est… franche. C'est une grande qualité. Parfois.",
    "*": ["Voilà. La bonne réponse, par la bonne personne.", "Je tenais à ce que vous ayez une réponse exacte. C'est fait."] },
};
var ECOUTE = {
  ines: ["⟨Vas-y¦Allez-y⟩. Si ce n'est pas mon domaine, je connais quelqu'un. Je n'invente pas.", "⟨Demande¦Demandez⟩. Je ne sais pas tout, et je ne fais pas semblant."],
  rei: ["⟨Vas-y¦Allez-y⟩ ! Et si je sais pas, j'appelle quelqu'un.", "⟨Pose¦Posez⟩ ! Au pire, j'ai le numéro de tout le monde."],
  sayuri: ["Pose ta question.", "J'écoute. Si ce n'est pas pour moi, je transfère."],
  elise: ["Bien sûr. Demande-moi tout, et si je ne sais pas, on appelle.", "Je t'écoute, mon cœur."],
  mina: ["Je vous écoute. Et si je n'ai pas la réponse, j'ai la bonne personne.", "Demandez. Je tiens un annuaire impeccable."],
};

// leur avis sur l'IA (textes validés par Brichel, 28 déc. 2026) : elles ne pensent pas toutes la même chose. Sayuri est pour, Inès est contre.
// Mina est la seule à poser une question en retour. Le débat entre Mina et Inès viendra plus tard. « La Station n'a pas d'IA » reste vrai partout.
var AVIS = {
  ines: { q: "⟨Tu penses¦Vous pensez⟩ quoi de l'IA ?", dit: [
      ["serieuse", "Je suis contre. L'IA prend le travail des artistes sans leur demander et sans les payer. Pour moi, c'est du vol."],
      ["neutre", "J'ai été archiviste pendant dix ans. Je cherchais qui avait fait des œuvres dont on avait effacé le nom. Souvent, je n'ai pas trouvé."],
      ["serieuse", "Les Effaceurs font ça : ils prennent une œuvre et ils enlèvent le nom de l'artiste. L'IA fait pareil."]],
    eux: "Pour corriger des fautes, d'accord. Mais une image faite par une IA n'entre pas ici.",
    plus: [["Sayuri est pour, elle.", "serieuse", "Je sais. On n'en parle plus à table."]] },
  sayuri: { q: "Tu penses quoi de l'IA ?", dit: [
      ["neutre", "Je suis pour. Une IA ne dort pas et surveille mille portes en même temps. Moi, j'en surveille une vingtaine et je bois trop de café."],
      ["serieuse", "J'en voulais une pour garder la Station. Les autres ont voté contre. Quatre voix à une. J'ai perdu, je respecte."],
      ["sourire", "Mais pour garder une porte. Pas pour dessiner à ta place. On ne demande pas au vigile de peindre le tableau."]],
    eux: "Ils ont raison, si c'est pour se protéger ou gagner du temps. Si c'est pour copier le travail d'un autre, ils auront affaire à moi." },
  rei: { q: "⟨Tu penses¦Vous pensez⟩ quoi de l'IA ?", dit: [
      ["serieuse", "Je n'aime pas ça. Quand une machine crée à ⟨ta¦votre⟩ place, ⟨tu finis¦vous finissez⟩ par ne plus avoir envie de créer."],
      ["inquiete", "J'ai vu des gens devenir comme ça, à cause des Effaceurs. Ma mère est partie les arrêter. Elle n'est jamais revenue."],
      ["sourire", "Une machine, ça copie vite, et sans faute. Mais ce que ⟨tu fais avec tes¦vous faites avec vos⟩ mains, même de travers, elle ne l'aura jamais vécu."]],
    eux: "Je ne leur en veux pas. Souvent, ils ont juste peur que ce soit moche. Qu'ils viennent me voir : on fera moche ensemble, c'est plus drôle." },
  elise: { q: "Tu penses quoi de l'IA ?", dit: [
      ["serieuse", "Je m'en méfie, parce que j'ai fait la même erreur. Avant, je construisais des machines qui copiaient les œuvres et enlevaient le nom des artistes. Je le regrette."],
      ["sourire", "Aujourd'hui, mes artefacts t'aident à créer. Ils ne créent jamais à ta place."]],
    eux: "Je suis mal placée pour les juger. Pour chercher une idée, je comprends. Mais l'œuvre, il faut la faire soi-même." },
  mina: { q: "Vous pensez quoi de l'IA ?", dit: [
      ["sourire", "Vous savez pourquoi on s'arrête devant une œuvre ? Parce qu'on se dit : quelqu'un a fait ça. Et on ne comprend pas comment."],
      ["neutre", "C'est ça, l'émerveillement. Avec une IA, il n'y a personne. Alors on dit « c'est joli », et on passe."],
      ["serieuse", "Les Effaceurs laissent des gens comme ça derrière eux. Ils disent « c'est joli » de tout, et ne ressentent plus rien. Je n'en veux pas chez nous."],
      ["sourire", "*Elle redresse un cadre qui était déjà droit.*\nEt vous ? La dernière œuvre qui vous a coupé le souffle, vous savez qui l'a faite ?"]],
    eux: "Dans leur Atelier, pour chercher une idée, ils font ce qu'ils veulent. Devant le public, c'est non. Et là-dessus, je ne négocie pas.",
    plus: [["Oui.", "heureuse", "Alors allez le lui dire. Ça lui fera sa semaine."], ["Non.", "sourire", "Cherchez son nom. Je vous attends."]] },
};
function avisDe(who, nodes, back) {
  var A = AVIS[who]; if (!A) return;
  var fin = [{ me: "Et ceux qui l'utilisent ?", go: "avis_eux" }, { me: "Merci.", go: back }];
  var plus = (A.plus || []).map(function (p, i) { nodes["avis_p" + i] = { expr: p[1], say: p[2], choices: fin }; return { me: p[0], go: "avis_p" + i }; });
  A.dit.forEach(function (d, i) { var n = { expr: d[0], say: d[1] }; if (i < A.dit.length - 1) n.next = "avis_" + (i + 1); else n.choices = plus.concat(fin); nodes[i ? "avis_" + i : "avis"] = n; });
  nodes.avis_eux = { expr: "serieuse", say: A.eux, choices: [{ me: "Merci. Une autre question.", go: back }] };
}
// la question se pose dès les premières réponses, chez les cinq, et juste après « il y a de l'IA ici ? »
function avecAvis(who, s, ctx) {
  var A = AVIS[who]; if (!A || !s || !s.nodes || typeof s.start !== "function") return s;
  var d; try { d = s.start(ctx); } catch (_) { return s; }
  var nodes = Object.assign({}, s.nodes), P = ["menu", "hub", "bonjour", "salut", "__suite"], back = P.filter(function (k) { return nodes[k]; })[0]; if (!back) return s;
  if (!nodes.avis) avisDe(who, nodes, back);
  var q = { me: A.q, go: "avis" }, glisse = function (L) { if (L.some(function (c) { return c && c.go === "avis"; })) return L; L = L.slice(); L.splice(Math.max(0, L.length - 1), 0, q); return L; };
  var pose = function (k) { var n = nodes[k]; if (!n) return; if (!n.choices) { if (n.next && ["ia", "ia3", "p_ia"].indexOf(k) >= 0) { var x = Object.assign({}, n, { choices: [q, { me: "Je vois. Merci.", go: n.next }] }); delete x.next; nodes[k] = x; } return; }
    var c = n.choices; nodes[k] = Object.assign({}, n, { choices: typeof c === "function" ? function (z) { return glisse(c(z)); } : glisse(c) }); };
  P.concat(d === "acc_q" ? Object.keys(nodes).filter(function (k) { return /^acc_/.test(k) && k !== "acc_q"; }) : [d], ["p_ia"], who === "rei" ? [] : ["ia", "ia3"]).filter(function (k, i, L) { return L.indexOf(k) === i; }).forEach(pose);
  var out = {}; Object.keys(s).forEach(function (k) { out[k] = s[k]; }); out.nodes = nodes; return out;
}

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

window.NXEQ_APP = { ajouterAppels: ajouterAppels, avecAvis: avecAvis };
})();
