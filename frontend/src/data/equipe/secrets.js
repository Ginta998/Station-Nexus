// Les secrets de l'Équipe : de courtes scènes, écrites comme des plans de film, qui se débloquent avec le temps.
// need(m, ctx) : m = mémoire (m.talks[who] = conversations, m.seen = secrets vus). Voir la Bible de l'Équipe Nexus.
// Style : seulement ce qui se filme ; au présent ; les retours à la ligne sont des coupes ; le sombre est suggéré.
import { allSecretsSeen } from "@/components/equipe/memoire";
import { SECRETS2 } from "@/data/equipe/secrets2";

const t = (m, who) => m.talks[who] || 0;

export const SECRETS = [
  // ---------------- Sayuri ----------------
  { id: "gravure", who: "sayuri", titre: "La gravure", quand: "8 conversations avec Sayuri", need: (m) => t(m, "sayuri") >= 8,
    hookExpr: "neutre", hook: "*ne lève pas les yeux de l'écran* Tu reviens souvent. …Tu veux voir quelque chose ? Rei me tuerait si elle savait.", start: "a",
    nodes: {
      a: { expr: "neutre", say: "*Salle de contrôle. Trois heures. Les écrans seuls éclairent.*\nSayuri défait la sangle de l'épaulière. Lentement.\nLe métal est tiède.", next: "b" },
      b: { expr: "serieuse", say: "À l'intérieur, au niveau du cœur, une ligne gravée à la pointe d'un tournevis.\nDes lettres de travers.\n« Tu n'es pas obligée de tenir toute seule. — R. »", next: "c" },
      c: { expr: "rougit", say: "Elle passe le pouce dessus. Une fois.\nElle remet l'épaulière. Resserre la sangle d'un cran de trop.\n« Ne lui dis pas que je te l'ai montré. »",
        choices: [{ me: "Promis.", go: "d" }, { me: "Tu devrais lui dire merci.", go: "e" }] },
      d: { expr: "neutre", say: "*hoche la tête, une seule fois* Bien. Retourne créer.", next: "@start" },
      e: { expr: "serieuse", say: "*un temps* Je lui fais un café tous les matins. Trop sucré. Comme elle les aime.\nC'est ma façon.", next: "@start" },
    } },
  { id: "plaque", who: "sayuri", titre: "La marque sous la plaque", quand: "15 conversations avec Sayuri", need: (m) => t(m, "sayuri") >= 15,
    hookExpr: "serieuse", hook: "Tu m'as demandé, une fois, pourquoi cette armure. Je t'ai donné la moitié de la réponse.", oui: "Je veux bien l'autre moitié.", start: "a",
    nodes: {
      a: { expr: "neutre", say: "Sayuri pose la main à plat sur la plaque du ventre.\nDessous, on devine un creux. Lisse. Comme si le métal avait fondu un instant, puis s'était repris.", next: "b" },
      b: { expr: "serieuse", say: "« Le Grand Noir. Ma mère tenait la porte de la Station Lumen. Trois jours. Seule.\nLes Effaceurs ne sont pas passés. »", next: "c" },
      c: { expr: "inquiete", say: "Elle ne dit pas la suite.\nElle regarde ses propres mains, posées sur le métal de quelqu'un d'autre.\n« L'armure est revenue. Elle, non. »", next: "d" },
      d: { expr: "neutre", say: "« Rei l'a réparée onze fois. Elle n'a jamais touché à ce creux. »\nUn écran clignote. Sayuri se tourne vers lui. La conversation est finie.",
        choices: [{ me: "Merci de me l'avoir dit.", go: null }, { me: "Elle serait fière de toi.", go: "e" }] },
      e: { expr: "rougit", say: "*ses doigts se serrent sur la plaque*\n…Va. Je surveille.", next: null },
    } },
  { id: "nao", who: "sayuri", titre: "Nao", quand: "25 conversations avec Sayuri", need: (m) => t(m, "sayuri") >= 25,
    hookExpr: "neutre", hook: "Je vais faire une visite, demain matin. Tu veux savoir chez qui ?", start: "a",
    nodes: {
      a: { expr: "neutre", say: "*Une coursive du Nexus, côté résidences. La lumière est grise.*\nSayuri tient un petit carnet de croquis neuf, sous le bras. Elle frappe. Elle attend.", next: "b" },
      b: { expr: "serieuse", say: "La porte s'ouvre sur une femme de son âge. Un pull trop grand. Les mains immobiles le long du corps.\nElle regarde Sayuri. Sans la voir tout à fait.", next: "c" },
      c: { expr: "inquiete", say: "« Bonjour, Nao. »\nNao prend le carnet. Le pose sur la table, à côté des autres. Une pile. Tous neufs. Tous fermés.", next: "d" },
      d: { expr: "neutre", say: "Sayuri ne s'assoit pas. Elle reste dix minutes.\nEn partant, elle remarque un trait de crayon sur la couverture du premier carnet. Un seul. Il n'y était pas la semaine dernière.", next: "e" },
      e: { expr: "sourire", say: "Elle ne dit rien.\nDans la coursive, elle marche un peu moins vite que d'habitude.\n*De retour, à toi :* « C'est pour elle que je garde la porte. Et pour toi. »", next: null },
    } },

  // ---------------- Rei ----------------
  { id: "cle_rouge", who: "rei", titre: "La clé au ruban rouge", quand: "6 conversations avec Rei", need: (m) => t(m, "rei") >= 6,
    hookExpr: "rougit", hook: "*joue avec son trousseau* ⟨Tu¦Vous⟩ me ⟨demandes¦demandez⟩ jamais pour les clés. Tout le monde demande pour les clés.", oui: "Alors je demande.", start: "a",
    nodes: {
      a: { expr: "heureuse", say: "Le trousseau tombe sur l'établi. Un bruit de cloche.\nDes dizaines de clés. Du laiton, du fer, une en plastique transparent.\n« Une par Station que j'ai rallumée. »", next: "b" },
      b: { expr: "neutre", say: "Elle en sort une, plus vieille que les autres. Un ruban rouge noué à l'anneau, effiloché.\nElle ne la pose pas sur l'établi. Elle la garde dans sa main.", next: "c" },
      c: { expr: "serieuse", say: "« Celle-là, c'est la première. Une Station éteinte, au fond des Soutes. Des dessins partout. Du sol au plafond.\nJe l'ai rallumée. Personne n'est revenu. »", next: "d" },
      d: { expr: "rougit", say: "*remet la clé dans sa poche de poitrine, pas sur le trousseau*\n« Bon. Au travail. »\n*se gratte la tête*",
        choices: [{ me: "À qui était cette Station ?", go: "e" }, { me: "Au travail.", go: "@start" }] },
      e: { expr: "neutre", say: "Rei ouvre la bouche. La referme.\n« Je ⟨te¦vous⟩ dirai. Un jour. »\nElle frappe deux coups sur l'établi. Comme sur une porte.", next: "@start" },
    } },
  { id: "pere", who: "rei", titre: "La Station du père", quand: "20 conversations avec Rei (créateur)", createur: true, need: (m) => t(m, "rei") >= 20 && m.seen.cle_rouge,
    hookExpr: "neutre", hook: "*Rei ne sourit pas, pour une fois* ⟨Tu te souviens¦Vous vous souvenez⟩ de la clé au ruban rouge ? Je ⟨t'avais¦vous avais⟩ dit « un jour ».", oui: "Je me souviens.", start: "a",
    nodes: {
      a: { expr: "neutre", say: "*Les Soutes. Une porte ronde, rouillée. Rei tourne la clé. Le mécanisme résiste, puis cède.*\nLa lumière s'allume par à-coups. Néon après néon.", next: "b" },
      b: { expr: "serieuse", say: "Les murs sont couverts de dessins. Des Stations, des coursives, des visages. Au crayon, à l'encre, à la craie.\nCertains ont pâli. D'autres sont encore nets.", next: "c" },
      c: { expr: "inquiete", say: "Dans un coin, près du sol, une signature. Grattée. On devine encore les deux premières lettres.\nRei s'accroupit. Elle pose le doigt dessous, sans toucher.", next: "d" },
      d: { expr: "neutre", say: "« T. E. »\nUn temps.\n« Tesla. Mon père dessinait les Stations avant qu'elles existent. Les Effaceurs ont gratté son nom. Lui, il a fini par oublier qu'il dessinait. »", next: "e" },
      e: { expr: "rougit", say: "« Sayuri ne sait pas. Elle croit qu'il est parti. »\nRei se relève. Éteint la lumière, néon après néon.\n« Je la garde allumée une heure par semaine. C'est tout ce que je peux faire. »",
        choices: [{ me: "⟨Tu¦Vous⟩ ⟨devrais¦devriez⟩ le dire à Sayuri.", go: "f" }, { me: "Je garderai le secret.", go: "g" }] },
      f: { expr: "inquiete", say: "*serre la clé dans son poing*\n« Elle a déjà une porte à tenir. Je ne veux pas lui en donner une deuxième. »", next: null },
      g: { expr: "sourire", say: "« Merci. »\nElle frappe deux coups sur la porte ronde. Comme pour dire au revoir.", next: null },
    } },

  // ---------------- Inès ----------------
  { id: "anonyme", who: "ines", titre: "La fiche « Anonyme »", quand: "6 conversations avec Inès", need: (m) => t(m, "ines") >= 6,
    hookExpr: "serieuse", hook: "*referme son registre, puis le rouvre* ⟨Tu¦Vous⟩ ⟨reviens¦revenez⟩ souvent. Je vais ⟨te¦vous⟩ montrer ce que je faisais avant.", oui: "Je ⟨t'écoute.¦vous écoute.⟩", start: "a",
    nodes: {
      a: { expr: "neutre", say: "Inès tourne les pages du registre par le coin. Jamais par le milieu.\nDes colonnes. Une écriture fine, régulière.\nEt une ligne qui revient, encore et encore.", next: "b" },
      b: { expr: "serieuse", say: "« Anonyme. Nexus, vers 4011. »\n« Anonyme. Nexus, vers 4009. »\n« Anonyme. Nexus, date inconnue. »", next: "c" },
      c: { expr: "neutre", say: "« Dix ans à Alexandrie. Neuf œuvres sur dix restaient sans nom. Je les cataloguais quand même. Chaque fiche anonyme, je la signais de ma main. »\nElle pose la plume.", next: "d" },
      d: { expr: "sourire", say: "« Ici, je n'en signe aucune. Ici, chaque œuvre porte le nom de celle ou celui qui l'a faite. »\n*Elle referme le registre. Un sourire, très bref.*\n« C'est pour cela que je suis exigeante. ⟨Tu¦Vous⟩ ⟨comprends,¦comprenez,⟩ maintenant. »", next: "@start" },
    } },
  { id: "carnet", who: "ines", titre: "Le carnet relié", quand: "18 conversations avec Inès", need: (m) => t(m, "ines") >= 18 && m.seen.anonyme,
    hookExpr: "inquiete", hook: "*ses mains reposent sur un carnet qu'elle ne montre jamais* Je vais ⟨te¦vous⟩ confier quelque chose. ⟨Toi¦Vous⟩ seul.", oui: "Je ne dirai rien.", start: "a",
    nodes: {
      a: { expr: "neutre", say: "Un carnet de croquis, recousu à la main. Des fils neufs dans une reliure ancienne.\nDes Stations dessinées avant qu'elles existent. Des coursives. Une porte ronde.", next: "b" },
      b: { expr: "serieuse", say: "« Je l'ai restauré à Alexandrie. Anonyme, comme les autres.\nEn recousant la reliure, j'ai trouvé un nom, écrit à l'intérieur du dos. Là où personne ne regarde. »", next: "c" },
      c: { expr: "inquiete", say: "Elle ne dit pas le nom.\nElle tourne le carnet vers la fenêtre. Sur la dernière page, deux petites silhouettes. L'une porte une armure trop grande. L'autre, une clé à molette.", next: "d" },
      d: { expr: "neutre", say: "« Ce n'est pas à moi de le leur dire. Un jour, elles viendront le chercher. Ou je le leur apporterai. Je n'ai pas encore décidé. »\nElle range le carnet. Tout en haut de l'étagère.",
        choices: [{ me: "Elles ont le droit de savoir.", go: "e" }, { me: "⟨Tu¦Vous⟩ ⟨sauras¦saurez⟩ quand ce sera le moment.", go: "f" }] },
      e: { expr: "serieuse", say: "« Oui. Et le droit de ne pas savoir, aussi. C'est ce qui me retient. »", next: null },
      f: { expr: "sourire", say: "*un temps* « ⟨Tu¦Vous⟩ ⟨parles¦parlez⟩ comme Élise. »\nVenant d'elle, c'est un compliment.", next: null },
    } },

  // ---------------- des moments réels de ta Station ----------------
  { id: "registre", who: "ines", titre: "Ton nom dans le registre", quand: "Ta première œuvre en ligne (créateur)", createur: true, need: (m, c) => (c.nb || 0) >= 1 && t(m, "ines") >= 3,
    hookExpr: "sourire", hook: "*Inès ⟨te¦vous⟩ tend son registre, ouvert* ⟨Approche.¦Approchez.⟩ Je voudrais que ⟨tu¦vous⟩ ⟨voies¦voyiez⟩ ceci.", oui: "Je regarde.", start: "a",
    nodes: {
      a: { expr: "neutre", say: "Une page neuve. Une écriture fine, régulière.\nLa date. Le titre de ⟨ta¦votre⟩ première œuvre.\nEt, dans la colonne « Auteur », la plume s'est arrêtée.", next: "b" },
      b: { expr: "serieuse", say: "« À Alexandrie, j'écrivais « Anonyme » neuf fois sur dix. »\nElle trempe la plume. Écrit ⟨ton¦votre⟩ nom. Lettre par lettre. Sans se presser.", next: "c" },
      c: { expr: "sourire", say: "Elle souffle sur l'encre.\n« Voilà. Celle-ci, personne ne ⟨te¦vous⟩ la prendra. »\n*Elle referme le registre. Pose la main dessus, à plat, une seconde de plus que nécessaire.*", next: "@start" },
    } },
  { id: "carte", who: "sayuri", titre: "Une lumière sur la carte", quand: "Cinq œuvres en ligne", createur: true, need: (m, c) => (c.nb || 0) >= 5 && t(m, "sayuri") >= 4,
    hookExpr: "neutre", hook: "*Sayuri tourne un écran vers toi. Pour une fois, elle ne dit pas « rapport ».* Regarde.", oui: "Je regarde.", start: "a",
    nodes: {
      a: { expr: "neutre", say: "Une carte du Nexus. Des milliers de points gris. Quelques-uns allumés, çà et là, comme des braises.\nElle zoome. Un point brille plus fort que les autres.", next: "b" },
      b: { expr: "serieuse", say: "« Une Station qui publie souvent, ça se voit d'ici. Les Effaceurs la voient aussi. »\nUn temps.\n« C'est pour ça que je suis là. »", next: "c" },
      c: { expr: "sourire", say: "Elle ne quitte pas le point des yeux.\n« Continue. Moi, je tiens la porte. »", next: "@start" },
    } },

  // ---------------- la deuxième fournée (secrets2.js) ----------------
  ...SECRETS2,

  // ---------------- toutes ensemble ----------------
  { id: "ensemble", who: "rei", titre: "Toutes ensemble", quand: "Tous les autres secrets vus", need: (m) => allSecretsSeen(m),
    hookExpr: "heureuse", hook: "*passe la tête par la porte* Hé. Ce soir, on se retrouve toutes au pont d'observation. Tu viens ?", oui: "J'arrive.", start: "a",
    nodes: {
      a: { who: "rei", expr: "heureuse", say: "*Le pont d'observation. Une grande baie. Dehors, les lumières des Stations, une à une.*\nRei arrive la dernière, avec un thermos et cinq gobelets dépareillés.", next: "b" },
      b: { who: "mina", expr: "heureuse", say: "« Tu es en retard ! » *Mina est assise sur la rambarde, les jambes dans le vide, son album ouvert sur les genoux.*\n« Regarde, la Station du coin, là. Elle s'est rallumée cette semaine. Nouveau ticket ! »", next: "c" },
      c: { who: "ines", expr: "sourire", say: "*Inès, debout, ne s'appuie pas à la vitre.*\n« Descends de cette rambarde. »\nMina ne descend pas. Inès ne le redemande pas.", next: "d" },
      d: { who: "elise", expr: "sourire", say: "*Élise sert le thé à tout le monde. Il est trop chaud. Personne ne le dit.*\n« J'ai compté. Quarante-trois Stations allumées, ce soir. Il y en avait onze, après le Grand Noir. »", next: "e" },
      e: { who: "sayuri", expr: "neutre", say: "*Sayuri, un peu à l'écart, le dos au mur, face à la porte. Comme toujours.*\nElle boit une gorgée. Grimace.\n« Rei. Tu as encore mis trois sucres. »", next: "f" },
      f: { who: "rei", expr: "rougit", say: "« Quatre. »\n*Sayuri boit quand même.*\nPersonne ne parle pendant un long moment. Dehors, une Station de plus s'allume.", next: "g" },
      g: { who: "sayuri", expr: "sourire", say: "*À toi, sans se retourner :*\n« Quarante-quatre. La tienne compte. »", next: null },
    } },
];
