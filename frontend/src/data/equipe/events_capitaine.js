// Les conversations du Capitaine : seulement avec l'administrateur de la plateforme, celui qui a écrit l'Équipe.
// Comme les satellites de Vegapunk avec Stella : chacune porte une part de lui, partage sa mémoire, le contredit.
//   Sayuri = sa vigilance · Rei = ses mains · Élise = sa douceur
//   Mina = son exigence (pétillante en surface, intraitable sur le détail, avec elle-même d'abord — la quête des vitrines)
//   Inès = son envie de partager et son insolence (dans l'action : faire, quitte à se tromper ; exigeante, jamais psychorigide)
// Ce qu'elles savent de lui (son entretien avec Bunny) : le corps comme moteur (la cité : courir, tenir debout, se faire respecter
// sans être un bagarreur ; l'anime : le dépassement, le sacrifice), USF (chaque pouvoir se paie dans la chair), S.A.M (l'au-delà en guichet),
// Katana Kid (le meurtre ubérisé), l'extraordinaire frotté au banal, Ippo (Takamura contre Bryan Hawk), Gurren Lagann, Air Gear,
// Eternal Zéro ; le sakuga comme méthode vivante ; la série comme terrain (créer beaucoup avec peu) ; la voie du pirate
// (le cap, le rythme, l'équipage) ; dans trois ans, une fiction française qui prend aux tripes et rassemble ; montrer plutôt que bavarder.
// Style : sakuga, court, des gestes plutôt que des discours. Elles l'appellent Capitaine ; d'égal à égal, jamais « à vos ordres ».

export const EVENTS_CAPITAINE = [
  // ---------------- dans l'Atelier (Rei) ----------------
  { id: "cap_mains", capitaine: true, createur: true, titre: "Les mains", host: "rei", where: ["atelier"], nodes: {
    a: { who: "rei", expr: "neutre", say: "*Rei regarde ses paumes. Noires de graisse.*\nCapitaine. Toi, tu écris avec ton corps. Tu me l'as dit à Bunny : tu veux sentir la scène de l'intérieur.", next: "b" },
    b: { who: "rei", expr: "sourire", say: "*Elle serre le poing, le rouvre.*\nMoi, je suis la partie de toi qui a besoin de toucher la matière. Alors je démonte. Je remonte. Ça te va ?", choices: [
      { me: "C'est exactement ça.", go: "c" },
      { me: "Tant que tu remontes.", go: "d" }] },
    c: { who: "rei", expr: "heureuse", say: "*Elle tape deux fois sur l'établi, comme un cœur.*\nAlors on fabrique. Pas de grand discours. On fait.", next: "@start" },
    d: { who: "rei", expr: "rougit", say: "*Une vis roule sous l'établi. Elle la suit des yeux.*\n…Presque toujours.", next: "@start" },
  } },
  { id: "cap_serie", capitaine: true, createur: true, titre: "Beaucoup avec peu", host: "rei", where: ["atelier"], nodes: {
    a: { who: "rei", expr: "serieuse", say: "*Elle aligne trois vieilles pièces sur l'établi. Rouillées. Dépareillées.*\nTu veux faire de la série ton terrain, Capitaine. Créer beaucoup avec peu.", next: "b" },
    b: { who: "rei", expr: "sourire", say: "*Elle visse les trois ensemble. Ça tient. Ça tourne.*\nVoilà. Un épisode, ce n'est pas un film raté. C'est un moteur qui tourne chaque semaine.", next: "c" },
    c: { who: "mina", expr: "serieuse", say: "*La voix de Mina, dans l'oreillette :*\n« Qui tourne bien. Chaque semaine. Pas « à peu près ». »", next: "d" },
    d: { who: "rei", expr: "rougit", say: "*Rei lève les yeux au plafond.*\nElle écoute toujours. Bon. Elle a raison. Comme toi, quand tu relis à deux heures du matin.", next: "@start" },
  } },
  { id: "cap_takamura", capitaine: true, createur: true, ensemble: true, titre: "Takamura contre Hawk", host: "rei", where: ["atelier"], nodes: {
    a: { who: "rei", expr: "surprise", say: "*Rei a mis Hajime no Ippo sur le vieil écran. Takamura contre Bryan Hawk. Le son à fond.*\nCapitaine ! Regarde ses épaules. On sent chaque coup.", next: "b" },
    b: { who: "sayuri", expr: "serieuse", say: "*Sayuri entre, s'arrête net devant l'écran. Ne dit rien. Regarde jusqu'au bout.*", next: "c" },
    c: { who: "sayuri", expr: "neutre", say: "« C'est ça qu'il veut dans USF. Que chaque pouvoir coûte quelque chose dans la chair. »", next: "d" },
    d: { who: "rei", expr: "sourire", say: "*à toi :* Tu vois ? Même elle. *elle baisse le son* Quand tu écris un combat, Capitaine, écris-le comme ça. Avec le corps. Le reste, on le coupe.", next: "@start" },
  } },
  { id: "cap_pirate", capitaine: true, createur: true, titre: "La voie du pirate", host: "rei", where: ["atelier"], nodes: {
    a: { who: "rei", expr: "neutre", say: "*Rei a dessiné trois traits à la craie sur le sol de l'Atelier.*\nTa voie du pirate, Capitaine. Le cap. Le rythme. L'équipage.", next: "b" },
    b: { who: "rei", expr: "serieuse", say: "*Elle pose le pied sur le premier.*\nLe cap, tu l'as. *le deuxième* Le rythme, on le tient : un dimanche, une sortie. *elle hésite devant le troisième*", choices: [
      { me: "Et l'équipage ?", go: "c" },
      { me: "Le troisième, c'est vous.", go: "d" }] },
    c: { who: "rei", expr: "sourire", say: "*Elle saute dessus à pieds joints.*\nL'équipage, ce sont les artistes qui viendront. Et ceux qui les liront. On leur garde une place.", next: "@start" },
    d: { who: "rei", expr: "rougit", say: "*Elle reste figée sur la craie. Puis rit, trop fort.*\nCinq filles et un Capitaine, ça fait un demi-équipage. Il faut les autres.", next: "@start" },
  } },

  // ---------------- dans la Station publique (Inès) ----------------
  { id: "cap_ouvrir", capitaine: true, createur: true, titre: "Ouvrir les salles", host: "ines", where: ["station"], nodes: {
    a: { who: "ines", expr: "serieuse", say: "*Inès pousse une porte qui grince. Une salle vide, éclairée pour personne.*\nCapitaine. Une œuvre que personne ne voit n'existe qu'à moitié.", next: "b" },
    b: { who: "ines", expr: "neutre", say: "Publie-la. Même imparfaite. On corrigera en marchant. *un temps* Dix ans à Alexandrie, Capitaine. J'ai vu trop d'œuvres attendre d'être prêtes et ne jamais sortir.", choices: [
      { me: "Et si elle n'est pas prête ?", go: "c" },
      { me: "D'accord. On ouvre.", go: "d" }] },
    c: { who: "ines", expr: "sourire", say: "*Elle hausse un sourcil.*\nRien n'est jamais prêt. Mina vérifiera les détails derrière nous. C'est son rôle, pas le mien.", next: "@start" },
    d: { who: "ines", expr: "heureuse", say: "*Elle allume toutes les lumières d'un geste, sans cérémonie.*\nVoilà. Maintenant, elle existe.", next: "@start" },
  } },
  { id: "cap_vitrine", capitaine: true, createur: true, titre: "La vitrine et la course", host: "ines", where: ["station"], nodes: {
    a: { who: "mina", expr: "serieuse", say: "*Mina est à genoux devant une vitrine. Elle recale une étiquette d'un millimètre. Puis d'un autre.*\n« Le titre déborde sur téléphone. Je ne laisse pas passer ça. »", next: "b" },
    b: { who: "ines", expr: "neutre", say: "« Mina. Il y a trois visiteurs qui attendent derrière la vitre. »", next: "c" },
    c: { who: "mina", expr: "sourire", say: "*Elle se relève, sourire immense, voix pétillante :*\n« Et ils verront une vitrine parfaite. *plus bas* Je suis aussi dure avec moi qu'avec vous. »", next: "d" },
    d: { who: "ines", expr: "sourire", say: "*à toi, en ouvrant la porte aux visiteurs :*\nElle et moi, on se dispute tous les jours, Capitaine. C'est pour ça que la Station avance droit.", next: "@start" },
  } },
  { id: "cap_guichet", capitaine: true, createur: true, titre: "Le guichet", host: "ines", where: ["station"], nodes: {
    a: { who: "ines", expr: "neutre", say: "*Inès tamponne un formulaire. Puis un autre. Le bruit sec résonne dans la salle.*\nTu sais ce qui m'amuse, Capitaine ? Dans S.A.M, l'au-delà est un guichet.", next: "b" },
    b: { who: "ines", expr: "sourire", say: "*Elle repose le tampon.*\nEt moi, je tiens un guichet dans un sanctuaire de l'art. L'extraordinaire contre le banal. Tu mets ça partout. Même dans mes journées.", choices: [
      { me: "C'est là que ça frotte.", go: "c" },
      { me: "Tu t'ennuies au guichet ?", go: "d" }] },
    c: { who: "ines", expr: "heureuse", say: "C'est là que ça prend vie. Un tueur qu'on commande comme un repas, dans Katana Kid. Un mort qui fait la queue. Continue.", next: "@start" },
    d: { who: "ines", expr: "serieuse", say: "Jamais. Chaque visiteur qui passe est une histoire. *un temps* Mais je préfère quand ils repartent avec l'envie de créer.", next: "@start" },
  } },
  { id: "cap_jeunesse", capitaine: true, createur: true, titre: "Les plus jeunes", host: "ines", where: ["station"], nodes: {
    a: { who: "ines", expr: "neutre", say: "*Un adolescent est planté devant une affiche depuis dix minutes. Inès le regarde de loin, sans s'approcher.*", next: "b" },
    b: { who: "ines", expr: "sourire", say: "Tu étais comme lui, Capitaine. Devant un écran de cinéma, au lycée. C'est là que tout a commencé pour toi.", next: "c" },
    c: { who: "ines", expr: "serieuse", say: "Inspirer la jeunesse. Tu l'as dit à Bunny. *elle glisse une carte de la Station dans la poche du garçon, sans qu'il la voie* Je fais ma part.", next: "@start" },
  } },
  { id: "cap_trois_ans", capitaine: true, createur: true, ensemble: true, titre: "Dans trois ans", host: "ines", where: ["station"], nodes: {
    a: { who: "ines", expr: "neutre", say: "*Inès déplie un plan de la Station sur un banc. Un vaisseau, au crayon.*\nDans trois ans, Capitaine : une fiction française qui prend aux tripes.", next: "b" },
    b: { who: "mina", expr: "heureuse", say: "*Mina se penche par-dessus son épaule.*\n« Des fan arts. Des fanfictions. Des gens qui se retrouvent pour en parler. Il faut que chaque épisode soit irréprochable pour ça. »", next: "c" },
    c: { who: "ines", expr: "sourire", say: "« Il faut surtout qu'ils sortent. »", next: "d" },
    d: { who: "mina", expr: "sourire", say: "*Elles se regardent. Un temps. Puis Mina tend la main, et Inès la serre.*\n« Ils sortent. Et ils sont parfaits. » *à toi :* « On a voté, Capitaine. Les deux. »", next: "@start" },
  } },

  // ---------------- dans la tour et la Sécurité (Sayuri) ----------------
  { id: "cap_tenir", capitaine: true, createur: true, titre: "Tenir debout", host: "sayuri", where: ["tour", "securite"], nodes: {
    a: { who: "sayuri", expr: "serieuse", say: "*Sayuri vérifie les défenses, une à une. Elle ne lève pas les yeux.*\nCapitaine. Tu as grandi là où il fallait tenir debout. Courir. Se faire respecter sans chercher la bagarre. Moi, derrière une porte que ma mère tenait.", next: "b" },
    b: { who: "sayuri", expr: "neutre", say: "On a ça en commun. Je ne frappe pas la première. Mais personne ne touche à ce que tu as bâti.", choices: [
      { me: "Merci, Sayuri.", go: "c" },
      { me: "Et si quelqu'un essaie ?", go: "d" }] },
    c: { who: "sayuri", expr: "sourire", say: "*un temps*\nNe me remercie pas. Va dormir. Je garde la porte.", next: "@start" },
    d: { who: "sayuri", expr: "serieuse", say: "Un curieux, je t'alerte et tu décides. Une vraie attaque, je ferme la porte tout de suite, et je sonne. Tu la rouvres si tu veux. Moi, je ne la rouvre jamais seule.", next: "@start" },
  } },
  { id: "cap_sacrifice", capitaine: true, createur: true, titre: "Le prix", host: "sayuri", where: ["tour", "securite"], nodes: {
    a: { who: "sayuri", expr: "neutre", say: "*Elle a laissé tourner Eternal Zéro sur un écran de contrôle. Le son coupé.*\nTu aimes les histoires où l'on donne tout, Capitaine. Le dépassement. Le sacrifice.", next: "b" },
    b: { who: "sayuri", expr: "inquiete", say: "*Elle éteint l'écran.*\nDans tes histoires, oui. Pas dans ta vie. Tu n'as pas à te brûler pour que la Station tienne.", next: "c" },
    c: { who: "elise", expr: "sourire", say: "*La voix douce d'Élise, dans l'oreillette :*\n« Elle a raison, Capitaine. Un équipage a besoin d'un capitaine entier. »", next: "@start" },
  } },
  { id: "cap_drill", capitaine: true, createur: true, ensemble: true, titre: "Percer le ciel", host: "sayuri", where: ["tour", "securite"], nodes: {
    a: { who: "rei", expr: "heureuse", say: "*Rei déboule dans la tour avec une perceuse énorme, bricolée, bien trop grande pour elle.*\n« Capitaine ! Gurren Lagann ! On perce le ciel ! »", next: "b" },
    b: { who: "sayuri", expr: "serieuse", say: "« Rei. Pas dans la tour. »", next: "c" },
    c: { who: "rei", expr: "rougit", say: "*Rei baisse la perceuse. Lentement.*\n« …On perce le ciel dehors, alors. »", next: "d" },
    d: { who: "sayuri", expr: "sourire", say: "*à toi, presque un sourire :*\nTon énergie, elle l'a toute prise. Moi, j'ai pris le reste. Ça s'équilibre.", next: "@start" },
  } },
];
