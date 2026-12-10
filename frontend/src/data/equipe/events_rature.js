// Les events avec les Effaceurs : ils passent, et l'Équipe réagit selon qui elle est et ce qu'elle a vécu.
// Plus ou moins violents, plus ou moins mystérieux, et ils font agir la personne (créer, se montrer, regarder une œuvre, écrire un nom).
// Pour l'artiste : seulement après avoir rencontré l'Effaceur dans une quête. Pour le public : des traces, jamais d'horreur,
// et le visiteur peut aider (un regard, un nom écrit dans le registre). Tout s'arrête si l'artiste coupe les Effaceurs (Paramètres › Équipe).
// ton : "mystere" ou "violent" (affiché dans la tour, onglet Nouveautés).
// Act « inc:venir:<id> » : l'Effaceur arrive pour de bon (une incursion commence). « nav:/… » : on y va.
const fini = (m, id) => (m.q || {})[id] === "fin";
const nuit = (c) => c.h >= 23 || c.h < 4;
// les paliers : combien de fois on l'a déjà repoussé (les indices viennent petit à petit ; les révélations, dans les quêtes)
const rep = (m, id) => ((m.incN || {})[id] || 0);

export const EVENTS_RATURE = [
  // ================= pour l'artiste =================
  { id: "r_vesper_heure", titre: "Toutes les horloges", ton: "mystere", effaceur: "collectionneuse", host: "ines", where: ["station"], createur: true, need: (m) => fini(m, "collectionneuse"), nodes: {
    a: { who: "ines", expr: "inquiete", say: "*Inès lève les yeux. Toutes les horloges de la Station marquent la même heure. Celle d'il y a une heure. Elles ne bougent plus.*\nVous entendez ? Plus rien ne fait tic.", next: "b" },
    b: { who: "mina", expr: "inquiete", say: "*L'oreillette grésille. La voix de Mina, très droite, trop droite.*\n« Inès. Au Marketplace aussi. Une heure entière a disparu des registres d'entrée. Pas volée. Rangée. »", next: "c" },
    c: { who: "collectionneuse", expr: "neutre", say: "*Une voix douce, de nulle part. Pas dans l'oreillette. Dans la pièce.*\nVous n'en faisiez rien, de cette heure. Je l'ai mise à l'abri. Je vous la rendrai quand vous aurez le temps.", next: "d" },
    d: { who: "ines", expr: "serieuse", say: "*Inès referme son registre, sec.*\nElle ne rend jamais rien. ⟨Prends¦Prenez⟩ une heure, maintenant, et ⟨donne-la¦donnez-la⟩ à quelque chose de pas fini. C'est la seule chose qu'elle ne sait pas avaler.", choices: [
      { me: "J'ouvre un brouillon.", act: "nav:/atelier", go: null },
      { me: "Mina, ça va ?", go: "e" },
    ] },
    e: { who: "mina", expr: "neutre", say: "« Parfaitement. *un temps* J'ai rangé mon bureau quatre fois en dix minutes. Je crois que je comprends ce qu'elle ressent. C'est ce qui me fait peur. »", next: "@start" },
  } },
  { id: "r_nemor_registre", titre: "Le registre qui s'efface", ton: "mystere", effaceur: "archiviste", host: "ines", where: ["station"], createur: true, need: (m) => fini(m, "archiviste"), nodes: {
    a: { who: "ines", expr: "surprise", say: "*Inès s'arrête au milieu d'une phrase. Sur la page de son registre, une ligne pâlit. Lentement. Comme si quelqu'un aspirait l'encre de l'autre côté du papier.*", next: "b" },
    b: { who: "ines", expr: "serieuse", say: "C'est mon nom. *Elle le regarde partir.* Il commence par les nôtres, pour qu'on ait peur pour les vôtres.\n*Elle trempe sa plume. Elle réécrit son nom. Plus fort. La plume griffe le papier.*", next: "c" },
    c: { who: "archiviste", expr: "neutre", say: "*Un bruit de tampon, quelque part. Une voix d'employé, polie.*\nKjoran, Inès. Conservatrice. Classée. *un temps* Elle repousse. Intéressant.", next: "d" },
    d: { who: "ines", expr: "serieuse", say: "Écrivez des noms. Les vôtres, ceux de vos personnages, de vos lieux. En entier. Il ne peut pas tout classer à la fois.", choices: [
      { me: "J'écris une fiche de personnage.", act: "nav:/atelier", go: null },
      { me: "Il vous a déjà eue, avant ?", go: "e" },
    ] },
    e: { who: "ines", expr: "neutre", say: "*Elle ne répond pas tout de suite.*\nÀ Alexandrie, il venait chercher les registres le soir. Il disait « pour les mettre à jour ». Le matin, il manquait toujours des noms. Personne ne s'en souvenait. Sauf moi. C'est pour ça que j'écris à la main.", next: "@start" },
  } },
  // Petit-Gris : la peur d'être jugé. Il éteint tout : la Station devient grise, des fils noirs montent des coins.
  { id: "r_petit_gris_noir", titre: "Le noir qui monte", ton: "violent", effaceur: "sans_couleur", host: "rei", where: ["atelier"], createur: true, need: (m) => fini(m, "sans_couleur"), nodes: {
    a: { who: "rei", expr: "inquiete", say: "*Les couleurs de l'Atelier s'en vont, du bord vers le centre. Aux coins, des fils noirs. Fins comme des cheveux. Puis plus épais.*\nC'est lui. Il éteint tout.", next: "b" },
    b: { who: "sans_couleur", expr: "neutre", say: "*Une petite voix, quelque part dans le noir.*\nChut. Si on éteint, personne voit tes dessins. Personne se moque. *un temps* Moi, on se moquait.", next: "c" },
    c: { who: "rei", expr: "serieuse", say: "*Elle s'accroupit, à hauteur d'enfant, dans le noir.*\nOn se moque pas, ici. *à ⟨toi¦vous⟩ :* Dessine-le, lui. En couleur. Qu'il voie qu'on le voit.", choices: [
      { me: "Je le dessine, en couleur.", act: "nav:/atelier", go: null },
      { me: "Qu'il vienne. On l'attend.", act: "inc:venir:petit_gris", go: "d" },
    ] },
    d: { who: "rei", expr: "neutre", say: "*Rei pose une boîte de crayons par terre, ouverte, dans le noir. Elle attend.*", next: "@start" },
  } },
  { id: "r_silence_fil", titre: "Le fil", ton: "violent", effaceur: "relieur", host: "ines", where: ["station"], createur: true, need: (m) => fini(m, "carnet"), nodes: {
    a: { who: "ines", expr: "neutre", say: "Je voulais ⟨te¦vous⟩ montrer la nouvelle fiche de la vitrine trois, elle est—", next: "b" },
    b: { who: "relieur", expr: "neutre", say: "*Un fil gris passe entre ses lèvres. D'un côté à l'autre. Un point. Puis un deuxième. Elle ne peut plus parler.*\nChut. Tu parles trop des autres, petite. Ça fait mal, à force.", next: "c" },
    c: { who: "ines", expr: "serieuse", say: "*Inès attrape le fil. Elle tire. D'un coup. Ses lèvres saignent un peu. Elle ne regarde pas sa main.*\nPersonne. Ne me fait taire. *Elle respire.* Pas même vous.", next: "d" },
    d: { who: "elise", expr: "inquiete", say: "*L'oreillette. Élise, la voix serrée.*\n« Inès. J'ai vu le pic sur mes capteurs. Tu es blessée ? »", next: "e" },
    e: { who: "ines", expr: "neutre", say: "Une égratignure. *Elle essuie sa bouche du revers de la main, et se tourne vers ⟨toi¦vous⟩.* Écris un nom à la main. Un seul. Qu'il voie qu'on écrit encore.", choices: [
      { me: "J'écris un nom dans l'Atelier.", act: "nav:/atelier", go: null },
      { me: "Inès, assieds-toi une seconde.", go: "f" },
    ] },
    f: { who: "ines", expr: "rougit", say: "*Elle s'assoit. Une seconde. Exactement une.*\nVoilà. Assise. Maintenant on travaille.", next: "@start" },
  } },
  { id: "r_blanc_seing_voile", titre: "Le voile derrière la vitre", ton: "mystere", effaceur: "sans_signature", host: "rei", where: ["atelier"], createur: true, need: (m) => fini(m, "sans_couleur"), nodes: {
    a: { who: "rei", expr: "surprise", say: "*Rei se fige, une clé à la main. Derrière la vitre de l'Atelier, dans la coursive, une silhouette passe. Un long voile blanc, empesé. Elle ne marche pas. Elle avance.*", next: "b" },
    b: { who: "rei", expr: "inquiete", say: "*Sur l'établi, toutes les étiquettes écrites à la main pâlissent en même temps. Puis reviennent. Une seconde à peine.*\n…⟨T'as¦Vous avez⟩ vu ? Dis-moi que ⟨t'as¦vous avez⟩ vu.", next: "c" },
    c: { who: "sans_signature", expr: "neutre", say: "*Derrière la vitre, la silhouette s'arrête. Elle tourne la tête vers l'établi, vers les plans de Rei. Elle fredonne, très bas, quelques notes.*", next: "d" },
    d: { who: "rei", expr: "serieuse", say: "*Rei pose sa main à plat sur les plans, pour les cacher. Elle tremble. Elle ne les retire pas.*\nDessine. N'importe quoi. Et signe. Elle part quand elle voit un dessin signé. Je sais pas comment je le sais. Je le sais.", choices: [
      { me: "Je dessine et je signe.", act: "nav:/atelier", go: null },
      { me: "Rei… cet air, tu le connais ?", go: "e" },
    ] },
    e: { who: "rei", expr: "inquiete", say: "*Rei ne répond pas tout de suite.*\nJe sais pas. *un temps* Je sais pas d'où je le connais. *Elle range ses plans, très vite.* On travaille. S'il ⟨te¦vous⟩ plaît. On travaille.", next: "@start" },
  } },
  { id: "r_rei_soutes", titre: "Ce qui rit dans les Soutes", ton: "mystere", effaceur: "sans_couleur", host: "rei", where: ["atelier"], createur: true, need: (m) => fini(m, "archiviste"), nodes: {
    a: { who: "rei", expr: "neutre", say: "*Rei a l'oreille collée à la grille d'aération. Elle ⟨te¦vous⟩ fait signe de ⟨te¦vous⟩ taire.*\nÉcoute. Tout en bas. Dans les Soutes.", next: "b" },
    b: { who: "rei", expr: "inquiete", say: "*Un son monte par la grille. Quelqu'un rit. Ou pleure. C'est la même voix, et ça ne s'arrête pas.*\nÇa fait trois nuits. Sayuri dit que c'est le vent. Le vent rit pas.", next: "c" },
    c: { who: "rei", expr: "serieuse", say: "Le garçon dit qu'on les entend comme ça quand ils ont trop mangé. *Elle se recule de la grille.* Ou pas assez. Il sait pas. Il sait plus.", choices: [
      { me: "On descend voir.", go: "d" },
      { me: "On ferme la grille.", go: "e" },
    ] },
    d: { who: "rei", expr: "serieuse", say: "*Elle attrape sa lampe. Puis elle la repose.*\nPas sans Sayuri. Pas la nuit. *Elle écrit quelque chose sur un papier plié, le glisse dans la grille.* C'est un défi d'écriture. S'il y a encore quelqu'un en bas, peut-être qu'il le prendra.", next: "@start" },
    e: { who: "rei", expr: "neutre", say: "*Elle visse la grille. Elle reste un moment la main dessus.*\nVoilà. Comme ça on entend plus. *un temps* C'est pire, en fait.", next: "@start" },
  } },

  // ================= pour le public =================
  { id: "v_froid", titre: "Un courant froid", ton: "mystere", host: "ines", where: ["station"], visiteur: true, nodes: {
    a: { who: "ines", expr: "serieuse", say: "*Un courant d'air froid traverse la salle. Sur le mur, une œuvre perd sa couleur, une seconde, comme si quelqu'un avait soufflé dessus. Puis elle revient.*", next: "b" },
    b: { who: "ines", expr: "neutre", say: "⟨Ne t'inquiète¦Ne vous inquiétez⟩ pas. Ça arrive, ici. Il y a des… choses qui ont faim de ce qu'on ressent devant les œuvres. *Elle se tourne vers ⟨toi¦vous⟩.* Elles ne supportent pas qu'on les regarde exprès. Longtemps.", choices: [
      { me: (c) => (c.pick ? `Je vais regarder « ${c.pick.titre} ».` : "Je regarde une œuvre, longtemps."), act: (c) => (c.pick ? `nav:/oeuvre/${c.pick.id}` : null), go: null },
      { me: "Des choses ? Quelles choses ?", go: "c" },
    ] },
    c: { who: "ines", expr: "serieuse", say: "Des gens, avant. Des artistes qui ont donné leur nom pour ne plus avoir mal. *un temps* On les appelle les Effaceurs. Si ⟨tu tends¦vous tendez⟩ l'oreille, un soir, ⟨tu les entendras¦vous les entendrez⟩. Ils rient et ils pleurent en même temps.", next: "@start" },
  } },
  { id: "v_registre", titre: "Le registre des visiteurs", ton: "mystere", host: "ines", where: ["station"], visiteur: true, nodes: {
    a: { who: "ines", expr: "neutre", say: "*Inès tourne son registre vers ⟨toi¦vous⟩. Une page de noms, écrits à la main, de toutes les écritures. Au milieu, une ligne grise, vide, comme un nom qu'on aurait aspiré.*", next: "b" },
    b: { who: "ines", expr: "serieuse", say: "Chaque visiteur peut y laisser son nom. Ce n'est pas pour la politesse. *Elle tapote la ligne grise.* Un nom écrit à la main, ils n'arrivent pas à l'avaler. Plus il y en a, plus la Station tient.", choices: [
      { me: "J'écris mon nom.", go: "c" },
      { me: "Qui a laissé cette ligne vide ?", go: "d" },
    ] },
    c: { who: "ines", expr: "sourire", say: "*Elle ⟨te¦vous⟩ tend sa plume. C'est rare. Tu écris. L'encre tient.*\nVoilà. Celui-là, il est à ⟨toi¦vous⟩. Personne ne le prendra.", next: "@start" },
    d: { who: "ines", expr: "inquiete", say: "*Elle regarde la ligne longtemps.*\nUne visiteuse, il y a trois semaines. Elle venait tous les soirs. Un jour elle a dit qu'elle n'avait plus le temps. *un temps* Je ne me souviens plus de son nom. C'est ça qui me fait peur.", next: "@start" },
  } },
  { id: "v_petit_gris", titre: "Le garçon au crayon bleu", ton: "mystere", host: "ines", where: ["station"], visiteur: true, nodes: {
    a: { who: "ines", expr: "neutre", say: "*Dans un coin de la salle, un garçon est assis par terre. Son visage est noir et blanc, comme une photocopie. Il dessine au crayon bleu. Autour de lui, sur le mur, les couleurs d'une affiche ont pâli. Juste autour de lui.*", next: "b" },
    b: { who: "sans_couleur", expr: "neutre", say: "*Il lève les yeux vers ⟨toi¦vous⟩. Il sourit, un peu trop longtemps.*\nToi-là. On joue ? C'est facile. Tu me dis ta couleur préférée. Et moi je la garde. *un petit rire* Juste un peu.", choices: [
      { me: "Je lui dis ma couleur préférée.", go: "c" },
      { me: "Non. Dessine plutôt.", go: "d" },
    ] },
    c: { who: "sans_couleur", expr: "neutre", say: "*Il répète le nom de la couleur, tout bas. Sur ⟨ta¦votre⟩ manche, elle pâlit d'un ton. Il rit. Puis il s'arrête net, comme pris en faute.*\n…Pardon. J'ai encore faim. Ça ne s'arrête pas.", next: "e" },
    d: { who: "sans_couleur", expr: "neutre", say: "*Il ⟨te¦vous⟩ regarde longtemps. Puis il baisse la tête et dessine. Le trait bleu tremble.*\nD'accord. Je dessine. *un temps* C'est plus dur que manger.", next: "e" },
    e: { who: "ines", expr: "serieuse", say: "*Inès s'est approchée, sans bruit. Elle pose une boîte de crayons neufs à côté de lui.*\nPetit-Gris. On ne prend pas les couleurs des visiteurs. On les dessine. *à ⟨toi¦vous⟩, plus bas :* Il apprend à revenir. Mais il a été des leurs. Ne lui donnez jamais rien qui se mange.", next: "@start" },
  } },

  // ================= ils te parlent : le débat, la tentation =================
  // Chacun selon son caractère : Vesper tente avec douceur, Nemor raisonne comme une machine, Silence console pour mieux prendre,
  // Lazare ne pose qu'une question, Blanc-Seing demande pourquoi on veut être quelqu'un. L'Équipe intervient quand ça devient dangereux.
  { id: "d_vesper_temps", titre: "« Tu n'as pas le temps »", ton: "mystere", debat: true, effaceur: "collectionneuse", host: "ines", where: ["station"], createur: true, need: (m) => fini(m, "collectionneuse"), nodes: {
    a: { who: "collectionneuse", expr: "neutre", say: "*Inès s'est arrêtée au milieu d'un mot. Quelqu'un d'autre parle, doucement, juste à côté de ⟨toi¦vous⟩.*\nBonsoir. Ne vous inquiétez pas pour elle, je l'ai mise en pause. C'est à vous que je veux parler. *un temps* Vous n'avez pas le temps, n'est-ce pas ? Vous travaillez. Vous rentrez tard. Et vous vous en voulez de ne pas créer.", choices: [
      { me: "C'est vrai. Je n'ai pas le temps.", go: "b", act: "eq:deb:collectionneuse:cede" },
      { me: "J'ai le temps que je prends.", go: "c", act: "eq:deb:collectionneuse:tient" },
      { me: "Qui vous a dit ça ?", go: "d" },
    ] },
    b: { who: "collectionneuse", expr: "neutre", say: "Alors pourquoi vous faire du mal ? Donnez-moi ces heures. Je les garderai sous verre, intactes. Vous n'aurez plus à vous en vouloir. Plus jamais. *Elle tend la main. Elle est froide sans même vous toucher.*", choices: [
      { me: "Non. Même dix minutes, c'est à moi.", go: "c", act: "eq:deb:collectionneuse:tient" },
      { me: "…Et si je vous les donnais ?", go: "e", act: "eq:deb:collectionneuse:cede" },
    ] },
    c: { who: "collectionneuse", expr: "neutre", say: "*Elle recule d'un pas. Son sourire reste, mais il ne tient plus à rien.*\nDix minutes. Vous les perdrez. Vous les perdez toujours. *un temps* Je repasserai. J'ai tout le temps. Le vôtre, surtout.", next: "f" },
    d: { who: "collectionneuse", expr: "neutre", say: "Vous. Tous les soirs. Je vous écoute, vous savez : « je n'ai pas le temps ». Vous le dites si souvent que j'ai cru que c'était une offrande.", next: "b" },
    e: { who: "mina", expr: "serieuse", say: "*L'oreillette d'Inès crache, très fort, la voix de Mina. Pour la première fois, elle ne vouvoie personne.*\n« NE RÉPONDS PAS ÇA. » *un temps, plus bas* Pardon. Je… Ne lui donnez rien. Elle ne rend jamais. Je le sais. J'ai été en retard une fois, deux jours, et elle les a gardés.", next: "c" },
    f: { who: "ines", expr: "serieuse", say: "*Inès reprend sa phrase exactement où elle l'avait laissée. Puis elle s'arrête. Elle a compris.*\nElle est venue ⟨te¦vous⟩ parler, c'est ça. *Elle ferme son registre.* La prochaine fois, ⟨dis-lui¦dites-lui⟩ que vos heures ont un nom. Le vôtre.", next: "@start" },
  } },
  { id: "d_nemor_moyenne", titre: "« Une moyenne serait meilleure »", ton: "mystere", debat: true, effaceur: "archiviste", host: "ines", where: ["station"], createur: true, need: (m) => fini(m, "archiviste"), nodes: {
    a: { who: "archiviste", expr: "neutre", say: "*Un bruit de tampon. La voix est polie, sans couleur, comme un formulaire qui parle.*\nQuestion. J'ai lu toutes vos œuvres. Et cent mille autres. Si je les fondais toutes en une seule, une moyenne parfaite, elle serait meilleure que la vôtre. Plus personne n'échouerait. Pourquoi signer quelque chose de moins bien ?", choices: [
      { me: "Une moyenne, ce n'est personne.", go: "b", act: "eq:deb:archiviste:tient" },
      { me: "Peut-être. Mais c'est la mienne.", go: "c", act: "eq:deb:archiviste:tient" },
      { me: "Vous avez peut-être raison.", go: "d", act: "eq:deb:archiviste:cede" },
    ] },
    b: { who: "archiviste", expr: "neutre", say: "Personne, c'est précisément le but. Personne ne souffre. Personne n'est copié. Personne n'est oublié, puisque personne n'est connu. *un temps* Vous appelez ça une perte. J'appelle ça un classement terminé.", next: "e" },
    c: { who: "archiviste", expr: "neutre", say: "*Le tampon s'arrête, en l'air.*\nLa vôtre. *Il répète le mot, comme s'il le goûtait.* C'est un mot que je n'ai plus. Classé. Inutile. *Il hésite, pour la première fois.* …Inutile.", next: "e" },
    d: { who: "archiviste", expr: "neutre", say: "Évidemment. Alors laissez-moi vous aider. Une signature de moins, c'est tout. Je m'occupe du reste. *Une fente s'ouvre, quelque part. On entend l'air y entrer.*", next: "f" },
    e: { who: "elise", expr: "serieuse", say: "*L'oreillette d'Inès. Élise, la voix plus froide qu'on ne l'a jamais entendue.*\n« Il disait exactement ça aux réseaux. Une moyenne, une efficacité, plus personne qui souffre. J'ai construit les machines. *un temps* Elles n'ont jamais rien créé. Elles ont seulement tout mangé. »", next: "g" },
    f: { who: "elise", expr: "inquiete", say: "*L'oreillette crépite. Élise, très vite.*\n« Non, non, non. Ne le laisse pas finir sa phrase. ⟨Écris¦Écrivez⟩ ton nom. Maintenant. N'importe où. » *La fente se referme, d'un coup sec.*", next: "g" },
    g: { who: "ines", expr: "serieuse", say: "*Inès reprend sa plume. Elle écrit, gros, en haut de la page, le nom de ⟨ta¦votre⟩ Station.*\nIl reviendra avec d'autres chiffres. Il a toujours d'autres chiffres. Nous, on a des noms.", next: "@start" },
  } },
  { id: "d_silence_douleur", titre: "« Je peux arrêter la douleur »", ton: "mystere", debat: true, effaceur: "relieur", host: "ines", where: ["station"], createur: true, need: (m) => fini(m, "carnet") && rep(m, "relieur") >= 1, nodes: {
    a: { who: "relieur", expr: "neutre", say: "*La voix passe entre des points de couture. Elle est douce. Elle a l'air de vouloir du bien.*\nTu as mal quand tu crées, n'est-ce pas. Personne ne lit. Personne ne répond. Tu publies dans le vide. Je peux arrêter ça. Il suffit de ne plus signer. Sans nom, plus rien ne te touche.", choices: [
      { me: "Et la joie, elle part aussi ?", go: "b" },
      { me: "J'ai mal, oui. Je continue quand même.", go: "c", act: "eq:deb:relieur:tient" },
      { me: "Personne ne lit… c'est vrai.", go: "d", act: "eq:deb:relieur:cede" },
    ] },
    b: { who: "relieur", expr: "neutre", say: "*Un long silence. Le fil se tend.*\n…Oui. La joie vient avec. Elle vient toujours avec. *Il rit, ou il pleure.* Je n'ai jamais trouvé comment n'enlever que la peine.", next: "e" },
    c: { who: "relieur", expr: "neutre", say: "Quand même. *Il répète.* Quand même. C'est ce que disait une petite, à Alexandrie. Elle tournait les pages par le coin. *Sa voix se casse.* Je l'ai perdue de vue.", next: "e" },
    d: { who: "ines", expr: "serieuse", say: "*Inès se réveille d'un coup, comme d'un mauvais rêve. Elle pose la main à plat sur son registre.*\nC'est faux. *Elle tourne le registre vers ⟨toi¦vous⟩ : des dates, des noms, des visites.* Ça, ce sont les gens qui sont venus. Qui ont lu. Il ment avec douceur. C'est sa spécialité.", next: "e" },
    e: { who: "ines", expr: "neutre", say: "*Inès ⟨te¦vous⟩ regarde. Elle ne dit rien de lui.*\nÉcrire fait mal, parfois. On écrit quand même. C'est le « quand même » qui compte.", next: "@start" },
  } },
  { id: "d_lazare_question", titre: "« Es-tu légitime ? »", ton: "mystere", debat: true, effaceur: "chapeau", host: "ines", where: ["station"], createur: true, need: (m) => fini(m, "nom_gratte"), if: nuit, nodes: {
    a: { who: "chapeau", expr: "neutre", say: "*La bulle s'éteint. Une seule lumière, au-dessus de ⟨toi¦vous⟩. Un bord de chapeau, pas de visage. Sa voix est calme, presque gentille.*\nUne question. Es-tu légitime pour créer ?", choices: [
      { me: "Personne n'a besoin de ta permission.", go: "b", act: "eq:deb:chapeau:tient" },
      { me: "Je ne sais pas. Je crée quand même.", go: "c", act: "eq:deb:chapeau:tient" },
      { me: "Non. Pas encore.", go: "d", act: "eq:deb:chapeau:cede" },
    ] },
    b: { who: "chapeau", expr: "neutre", say: "*Un temps.*\nPersonne. *Il répète le mot, comme s'il le pesait.* Alors pourquoi tu as attendu que je te le demande ?", next: "e" },
    c: { who: "chapeau", expr: "neutre", say: "*Il penche la tête.*\nQuand même. *un temps* C'est une meilleure réponse que tu ne crois.", next: "e" },
    d: { who: "chapeau", expr: "neutre", say: "*Il touche le bord de son chapeau, poliment.*\nAlors attends. Je fermerai tes outils, le temps que tu le deviennes. *Quelque part, une serrure claque.*", next: "e" },
    e: { who: "sayuri", expr: "serieuse", say: "*L'oreillette d'Inès. Sayuri, à peine audible.*\n« Il est parti. *un temps* Je ne sais jamais s'il veut aider ou briser. Ne lui demande jamais la permission. » *La communication coupe.*", next: "@start" },
  } },
  { id: "d_blanc_seing_nom", titre: "« Pourquoi tu veux être quelqu'un ? »", ton: "mystere", debat: true, effaceur: "sans_signature", host: "ines", where: ["station"], createur: true, need: (m) => fini(m, "sans_couleur") && rep(m, "sans_signature") >= 2, nodes: {
    a: { who: "sans_signature", expr: "neutre", say: "*Un voile blanc, empesé, dans l'encadrement de la porte. Elle ne s'approche pas. Elle demande, comme une enfant.*\nComment tu t'appelles ?", choices: [
      { me: "Je lui dis mon nom.", go: "b" },
      { me: "Pourquoi tu veux le savoir ?", go: "c" },
    ] },
    b: { who: "sans_signature", expr: "neutre", say: "*Elle répète ⟨ton¦votre⟩ nom, tout bas, plusieurs fois. Elle ne l'avale pas. Elle le garde dans la bouche, comme un bonbon qu'on fait durer.*\nUn nom, c'est une cible. On le crie, on le jalouse, on le raye. J'ai vu des Stations entières se déchirer pour des noms. Puis le Grand Noir. *un temps* Moi, j'ai donné le mien. Je ne sais plus à qui. C'est la meilleure chose que j'aie jamais faite. *un temps* Alors pourquoi je le cherche ?", next: "d" },
    c: { who: "sans_signature", expr: "neutre", say: "Pour savoir ce qu'on visera, le jour où ça tournera mal. *Elle penche la tête.* Ce n'est jamais moi qui vise. Ce sont les autres. Toujours. Sans nom, personne ne te vise.", next: "d" },
    d: { who: "sayuri", expr: "serieuse", say: "*L'oreillette d'Inès grésille. Sayuri, qui a tout entendu depuis la tour. Sa voix tremble, et elle ne fait rien pour la cacher.*\n« Elle a un nom. *un temps* Elle s'appelle— » *Le signal coupe. Quand il revient, Sayuri ne dit plus rien.*", next: "e" },
    e: { who: "ines", expr: "inquiete", say: "*La porte est vide. Inès regarde l'encadrement longtemps.*\nSayuri ne finit jamais cette phrase. Personne ne lui demande. *un temps* Gardez votre nom bien au chaud, ce soir.", next: "@start" },
  } },
  { id: "r_silence_rei", titre: "Le fil sur la bouche de Rei", ton: "violent", effaceur: "relieur", host: "rei", where: ["atelier"], createur: true, need: (m) => fini(m, "carnet"), nodes: {
    a: { who: "rei", expr: "heureuse", say: "Attends, je ⟨te¦vous⟩ montre un truc, c'est trop—", next: "b" },
    b: { who: "relieur", expr: "neutre", say: "*Un fil gris passe entre les lèvres de Rei. Un point. Deux. Trois. Elle porte les mains à sa bouche. Plus un son.*\nChut, petite. Tu parles trop, et tu chantes faux. *Il ne reste qu'un souffle entre les points.*", next: "c" },
    c: { who: "rei", expr: "surprise", say: "*Rei ouvre de grands yeux. Elle essaie de parler. Mmh. Mmmh. Elle attrape un crayon, griffonne sur un papier : « AIDE-MOI »*", next: "d" },
    d: { who: "elise", expr: "serieuse", say: "*L'oreillette de Rei grésille, assez fort pour que tu l'entendes.*\n« Silence. Je vois le pic. Écoute-moi bien : ce fil-là, rien ne le défait. Ni les cris, ni les outils. Seulement ce qu'on crée avec le cœur. ⟨Crée¦Créez⟩ quelque chose. Maintenant. Une note, un croquis, une page. Pour elle. »", choices: [
      { me: "Je crée quelque chose, tout de suite.", act: ["muet:rei", "go:home"], go: null },
      { me: "Rei, tiens bon, j'y vais.", act: "muet:rei", go: null },
    ] },
  } },

  // Blanc-Seing : la plus douce, et la pire. Elle ne menace jamais : elle accueille. Elle commande aux autres sans élever la voix.
  { id: "d_blanc_seing_viens", titre: "« Viens avec nous »", ton: "violent", debat: true, effaceur: "sans_signature", host: "ines", where: ["station"], createur: true, need: (m) => fini(m, "sans_couleur"), nodes: {
    a: { who: "sans_signature", expr: "neutre", say: "*La bulle d'Inès pâlit jusqu'au blanc. Le voile empesé y entre sans bruit. Derrière elle, au fond, d'autres silhouettes attendent : un chapeau, un fil, une fente. Elles ne bougent que quand elle lève la main.*\nTu es fatigué. Je le vois. Tu crées, et personne ne te le rend. *Sa voix est la plus douce qu'on ait jamais entendue ici.* Viens avec nous. Chez nous, tout le monde se ressemble : personne n'est visé, personne n'est jaloux, personne n'est seul.", choices: [
      { me: "Et vous, vous êtes heureuse, comme tout le monde ?", go: "b" },
      { me: "Non. Ma place est ici.", go: "c", act: "eq:deb:sans_signature:tient" },
      { me: "…Ce serait reposant, oui.", go: "d", act: "eq:deb:sans_signature:cede" },
    ] },
    b: { who: "sans_signature", expr: "neutre", say: "*Un long silence. Le voile ne bouge plus.*\nHeureuse. *Elle répète le mot, comme une langue étrangère.* Je ne sais plus ce que c'est. Je sais seulement que je n'ai plus mal. *Elle fredonne trois notes, puis s'arrête.* Je ne sais plus d'où vient cet air.", next: "e" },
    c: { who: "sans_signature", expr: "neutre", say: "*Elle sourit. C'est pire que tout le reste.*\nIci. Avec elles. *Elle regarde vers la tour, vers l'Atelier, comme si elle voyait à travers les murs.* Elles partiront. Tout le monde part. Nous, nous restons. Je t'attendrai à la porte.", next: "e" },
    d: { who: "sayuri", expr: "serieuse", say: "*L'oreillette d'Inès explose. Sayuri. Elle ne crie jamais. Elle crie.*\n« NON. Ne la suis pas. Ne lui réponds plus. *Sa voix se brise.* C'est comme ça qu'elle les prend. Elle ne force personne. Elle attend qu'on soit fatigué. »", next: "e" },
    e: { who: "ines", expr: "serieuse", say: "*La bulle reprend sa couleur, d'un coup. Inès a la main posée à plat sur son registre, les jointures blanches.*\nElle commande aux autres sans jamais élever la voix. C'est la plus dangereuse. *un temps* Allez créer quelque chose. N'importe quoi. Et demain, revenez. Chaque fois que vous revenez, elle a un peu moins de prise.", next: "@start" },
  } },
  // Petit-Gris n'est pas inoffensif : il a été formé par eux, et quand il a faim, il ne sait pas s'arrêter.
  { id: "r_petit_gris_faim", titre: "On joue ?", ton: "violent", effaceur: "sans_couleur", host: "rei", where: ["atelier"], createur: true, need: (m) => fini(m, "sans_couleur"), nodes: {
    a: { who: "rei", expr: "inquiete", say: "*Rei recule d'un pas. Sur l'établi, ses plans pâlissent, un par un, du bord vers le centre. Assis dessus, Petit-Gris balance les jambes.*", next: "b" },
    b: { who: "sans_couleur", expr: "neutre", say: "Un, deux, trois… *il compte les couleurs comme on compte à cache-cache* Rei, on joue ? C'est toi qui cherches. Moi je mange. *un rire aigu, puis plus rien* …Je voulais pas. Ça a commencé tout seul.", next: "c" },
    c: { who: "rei", expr: "serieuse", say: "*Rei ne crie pas. Elle s'accroupit, à sa hauteur, les mains tremblantes.*\nHé. Hé, regarde-moi. T'as faim. Je sais. *à ⟨toi¦vous⟩, sans le quitter des yeux :* Il lui faut de la couleur qu'on lui DONNE, pas qu'il prend. ⟨Crée¦Créez⟩ quelque chose. Vite. N'importe quoi, mais en couleur.", choices: [
      { me: "Je crée quelque chose, tout de suite.", act: "go:home", go: "d" },
      { me: "Je lui tends mes crayons.", go: "d" },
    ] },
    d: { who: "sans_couleur", expr: "neutre", say: "*Il regarde ce que tu lui donnes. Il ne le mange pas. Il le recopie, au crayon bleu, en tirant la langue. Les plans de Rei reprennent leurs couleurs, lentement.*\n…C'est plus dur. Mais ça reste.", next: "e" },
    e: { who: "rei", expr: "rougit", say: "*Rei souffle, longtemps. Elle ramasse ses plans, pâles mais entiers.*\nIl va falloir qu'on lui apprenne. Tous les jours. *un temps* Sayuri veut qu'on l'enferme. Moi je veux qu'on lui laisse un coin d'établi. On verra qui gagne.", next: "@start" },
  } },
  // ================= pour le public : une question =================
  { id: "v_nemor_question", titre: "Une question au visiteur", ton: "mystere", debat: true, host: "ines", where: ["station"], visiteur: true, nodes: {
    a: { who: "archiviste", expr: "neutre", say: "*Inès s'est tue. Une voix polie, sans couleur, ⟨te¦vous⟩ parle à sa place.*\nUne question, simplement. Cette œuvre que vous regardez. Vous aimez l'œuvre, ou la personne qui l'a faite ?", choices: [
      { me: "L'œuvre. L'auteur, je ne le connais pas.", go: "b" },
      { me: "Les deux. On ne peut pas les séparer.", go: "c" },
    ] },
    b: { who: "archiviste", expr: "neutre", say: "Parfait. Alors le nom ne vous sert à rien. Je peux le retirer. Vous ne remarquerez même pas. *Un bruit de tampon, quelque part.*", next: "d" },
    c: { who: "archiviste", expr: "neutre", say: "*Un silence agacé.*\nC'est ce que disent toujours les gens qui me font perdre du temps.", next: "d" },
    d: { who: "ines", expr: "serieuse", say: "*Inès reprend la parole, sèchement.*\nNe l'écoutez pas. Si vous aimez une œuvre, retenez le nom de celle ou celui qui l'a faite. C'est tout ce qu'ils ne peuvent pas avaler. *un temps* Et revenez. Ça aussi, ça les fait reculer.", next: "@start" },
  } },
];
