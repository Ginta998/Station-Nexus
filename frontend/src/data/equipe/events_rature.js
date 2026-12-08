// Les events avec les Effaceurs : ils passent, et l'Équipe réagit selon qui elle est et ce qu'elle a vécu.
// Plus ou moins violents, plus ou moins mystérieux, et ils font agir la personne (créer, ouvrir une porte, regarder une œuvre, écrire un nom).
// Pour l'artiste : seulement après avoir rencontré l'Effaceur dans une quête. Pour le public : des traces, jamais d'horreur,
// et le visiteur peut aider (un regard, un nom écrit dans le registre). Tout s'arrête si l'artiste coupe les Effaceurs (Paramètres › Équipe).
// ton : "mystere" ou "violent" (affiché dans la tour, onglet Nouveautés).
// Act « inc:venir:<id> » : l'Effaceur arrive pour de bon (une incursion commence). « nav:/… » : on y va.
const fini = (m, id) => (m.q || {})[id] === "fin";
const nuit = (c) => c.h >= 23 || c.h < 4;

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
  { id: "r_lazare_portes", titre: "Quelqu'un teste les portes", ton: "violent", effaceur: "chapeau", host: "ines", where: ["station"], createur: true, need: (m) => fini(m, "nom_gratte"), if: nuit, nodes: {
    a: { who: "sayuri", expr: "serieuse", say: "*L'oreillette crache un bruit de métal. Puis la voix de Sayuri, très basse, essoufflée.*\nLes portes du secteur trois. Toutes. Quelqu'un les essaie une par une. Il ne force pas. Il attend qu'elles cèdent.", next: "b" },
    b: { who: "ines", expr: "inquiete", say: "*Un coup sourd, loin. Puis un autre. La lumière baisse d'un cran dans la salle.*\nSayuri, reculez. Vous m'entendez ? Ne restez pas devant.", next: "c" },
    c: { who: "sayuri", expr: "serieuse", say: "Je ne recule pas. *Un temps. On entend son armure grincer à l'épaule.* C'est lui. Lazare. Il était devant Lumen. Il est devant ma porte. *Sa voix tremble, puis ne tremble plus.* Il ne force pas une porte ouverte. Ouvre-en une. Vite.", choices: [
      { me: "J'écris une page du journal.", act: "nav:/journal/nouveau", go: null },
      { me: "Qu'il vienne. On l'attend.", act: "inc:venir:chapeau", go: "d" },
    ] },
    d: { who: "ines", expr: "serieuse", say: "*Inès pose sa plume. Elle se lève. Elle ne dit rien. Le froid entre par le bas de la porte.*", next: "@start" },
  } },
  { id: "r_silence_fil", titre: "Le fil", ton: "violent", effaceur: "relieur", host: "ines", where: ["station"], createur: true, need: (m) => fini(m, "carnet"), nodes: {
    a: { who: "ines", expr: "neutre", say: "Je voulais ⟨te¦vous⟩ montrer la nouvelle fiche de la vitrine trois, elle est—", next: "b" },
    b: { who: "relieur", expr: "neutre", say: "*Un fil gris passe entre ses lèvres. D'un côté à l'autre. Un point. Puis un deuxième. Elle ne peut plus parler.*\nChut. Tu parles trop des autres, petite. Ça fait mal, à force.", next: "c" },
    c: { who: "ines", expr: "serieuse", say: "*Inès attrape le fil. Elle tire. D'un coup. Ses lèvres saignent un peu. Elle ne regarde pas sa main.*\nPersonne. Ne me fait taire. *Elle respire.* Pas même vous, maître.", next: "d" },
    d: { who: "elise", expr: "inquiete", say: "*L'oreillette. Élise, la voix serrée.*\n« Inès. J'ai vu le pic sur mes capteurs. Tu es blessée ? »", next: "e" },
    e: { who: "ines", expr: "neutre", say: "Une égratignure. *Elle essuie sa bouche du revers de la main, et se tourne vers toi.* Écris un nom à la main. Un seul. Qu'il voie qu'on écrit encore.", choices: [
      { me: "J'écris un nom dans l'Atelier.", act: "nav:/atelier", go: null },
      { me: "Inès, assieds-toi une seconde.", go: "f" },
    ] },
    f: { who: "ines", expr: "rougit", say: "*Elle s'assoit. Une seconde. Exactement une.*\nVoilà. Assise. Maintenant on travaille.", next: "@start" },
  } },
  { id: "r_blanc_seing_voile", titre: "Le voile derrière la vitre", ton: "mystere", effaceur: "sans_signature", host: "rei", where: ["atelier"], createur: true, need: (m) => fini(m, "sans_couleur"), nodes: {
    a: { who: "rei", expr: "surprise", say: "*Rei se fige, une clé à la main. Derrière la vitre de l'Atelier, dans la coursive, une silhouette passe. Un long voile blanc, empesé. Elle ne marche pas. Elle avance.*", next: "b" },
    b: { who: "rei", expr: "inquiete", say: "*Sur l'établi, toutes les étiquettes écrites à la main pâlissent en même temps. Puis reviennent. Une seconde à peine.*\n…⟨T'as¦Vous avez⟩ vu ? Dis-moi que ⟨t'as¦vous avez⟩ vu.", next: "c" },
    c: { who: "sans_signature", expr: "neutre", say: "*Derrière la vitre, la silhouette s'arrête. Elle tourne la tête vers l'établi. Vers les plans de Rei, tracés à l'encre.*\n…Je connais ce trait.", next: "d" },
    d: { who: "rei", expr: "serieuse", say: "*Rei pose sa main à plat sur les plans, pour les cacher. Elle tremble. Elle ne les retire pas.*\nDessine. N'importe quoi. Et signe. Elle part quand elle voit un dessin signé. Je sais pas comment je le sais. Je le sais.", choices: [
      { me: "Je dessine et je signe.", act: "nav:/atelier", go: null },
      { me: "Rei… tu la connais ?", go: "e" },
    ] },
    e: { who: "rei", expr: "rougit", say: "*Elle rit, faux.*\nMoi ? Non. Non non. *Elle range ses plans très vite, sans les regarder.* C'est juste… l'encre. Elle avait la même que… Laisse tomber. On travaille.", next: "@start" },
  } },
  { id: "r_rei_soutes", titre: "Ce qui rit dans les Soutes", ton: "mystere", effaceur: "sans_couleur", host: "rei", where: ["atelier"], createur: true, need: (m) => fini(m, "archiviste"), nodes: {
    a: { who: "rei", expr: "neutre", say: "*Rei a l'oreille collée à la grille d'aération. Elle te fait signe de te taire.*\nÉcoute. Tout en bas. Dans les Soutes.", next: "b" },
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
    b: { who: "ines", expr: "neutre", say: "⟨Ne t'inquiète¦Ne vous inquiétez⟩ pas. Ça arrive, ici. Il y a des… choses qui ont faim de ce qu'on ressent devant les œuvres. *Elle se tourne vers toi.* Elles ne supportent pas qu'on les regarde exprès. Longtemps.", choices: [
      { me: (c) => (c.pick ? `Je vais regarder « ${c.pick.titre} ».` : "Je regarde une œuvre, longtemps."), act: (c) => (c.pick ? `nav:/oeuvre/${c.pick.id}` : null), go: null },
      { me: "Des choses ? Quelles choses ?", go: "c" },
    ] },
    c: { who: "ines", expr: "serieuse", say: "Des gens, avant. Des artistes qui ont donné leur nom pour ne plus avoir mal. *un temps* On les appelle les Effaceurs. Si ⟨tu tends¦vous tendez⟩ l'oreille, un soir, ⟨tu les entendras¦vous les entendrez⟩. Ils rient et ils pleurent en même temps.", next: "@start" },
  } },
  { id: "v_registre", titre: "Le registre des visiteurs", ton: "mystere", host: "ines", where: ["station"], visiteur: true, nodes: {
    a: { who: "ines", expr: "neutre", say: "*Inès tourne son registre vers toi. Une page de noms, écrits à la main, de toutes les écritures. Au milieu, une ligne grise, vide, comme un nom qu'on aurait aspiré.*", next: "b" },
    b: { who: "ines", expr: "serieuse", say: "Chaque visiteur peut y laisser son nom. Ce n'est pas pour la politesse. *Elle tapote la ligne grise.* Un nom écrit à la main, ils n'arrivent pas à l'avaler. Plus il y en a, plus la Station tient.", choices: [
      { me: "J'écris mon nom.", go: "c" },
      { me: "Qui a laissé cette ligne vide ?", go: "d" },
    ] },
    c: { who: "ines", expr: "sourire", say: "*Elle ⟨te¦vous⟩ tend sa plume. C'est rare. Tu écris. L'encre tient.*\nVoilà. Celui-là, il est à ⟨toi¦vous⟩. Personne ne le prendra.", next: "@start" },
    d: { who: "ines", expr: "inquiete", say: "*Elle regarde la ligne longtemps.*\nUne visiteuse, il y a trois semaines. Elle venait tous les soirs. Un jour elle a dit qu'elle n'avait plus le temps. *un temps* Je ne me souviens plus de son nom. C'est ça qui me fait peur.", next: "@start" },
  } },
  { id: "v_petit_gris", titre: "Le garçon au crayon bleu", ton: "mystere", host: "ines", where: ["station"], visiteur: true, nodes: {
    a: { who: "ines", expr: "neutre", say: "*Dans un coin de la salle, un garçon est assis par terre. Son visage est noir et blanc, comme une photocopie. Il dessine sur une feuille, au crayon bleu. Seul le bleu a de la couleur.*", next: "b" },
    b: { who: "sans_couleur", expr: "neutre", say: "*Il lève les yeux vers toi. Il cache sa feuille. Puis il la montre, un peu.*\nC'est ta Station préférée ? Moi je dessine celle-là. Je l'avais oubliée.", next: "c" },
    c: { who: "ines", expr: "sourire", say: "*À voix basse :*\nIl s'appelle Petit-Gris. Il apprend à revenir. Ne ⟨lui fais¦lui faites⟩ pas peur. Et ne ⟨lui donne¦lui donnez⟩ rien qui se mange. ⟨Donne-lui¦Donnez-lui⟩ plutôt une couleur.", choices: [
      { me: "Je lui dis quelle est ma couleur préférée.", go: "d" },
      { me: "Je le laisse dessiner.", go: "@start" },
    ] },
    d: { who: "sans_couleur", expr: "neutre", say: "*Il écoute. Il cherche dans sa boîte. Il n'a que le bleu. Il note le nom de la couleur sur un coin de feuille, très soigneusement.*\nJe la trouverai. Merci. *un temps* Ça ne fait pas mal, une couleur. Ils m'avaient dit que si.", next: "@start" },
  } },
];
