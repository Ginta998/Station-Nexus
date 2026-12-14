// Les secrets de l'Équipe, deuxième fournée. Mêmes règles que secrets.js : à la première personne,
// les gestes courts entre astérisques, ouverts par les quêtes.
const t = (m, who) => m.talks[who] || 0;
const fini = (m, id) => ((m.q || {})[id]) === "fin";

export const SECRETS2 = [
  // ---------------- Rei ----------------
  { id: "piece", who: "rei", titre: "La pièce des Soutes", quand: "Après la quête « Le café trop sucré » et le secret de la clé", createur: true, need: (m) => fini(m, "cafe") && m.seen.cle_rouge,
    hookExpr: "inquiete", hook: "*Elle tourne une petite pièce de cuivre entre ses doigts, et la cache dès que ⟨tu¦vous⟩ ⟨regardes¦regardez⟩.* …Le café, l'autre jour. C'était pas qu'une histoire de lampe oubliée.", oui: "Qu'est-ce qui se passe ?", start: "a",
    nodes: {
      a: { expr: "neutre", say: "*Elle ouvre la main.*\nUn régulateur. ⟨Tu vois¦Vous voyez⟩ le pas de vis ? On n'en fabrique plus depuis le Grand Noir. Celui-là a été poli par des doigts pendant des années.", next: "b" },
      b: { expr: "serieuse", say: "Il n'en reste que dans les Soutes, dans les Stations éteintes. Je suis descendue seule le chercher. Sayuri l'a su. C'est pour ça qu'on s'est disputées.", next: "c" },
      c: { expr: "inquiete", say: "Je lui ai pas dit où j'étais allée exactement. La porte ronde. La Station aux dessins. Celle de… *Elle ne finit pas. Elle regarde le ruban rouge.*", next: "d" },
      d: { expr: "neutre", say: "J'y retourne, parfois. Je répare un peu. Une ampoule, une charnière. Personne n'y vit. Mais elle est moins éteinte, comme ça.",
        choices: [{ me: "⟨Tu¦Vous⟩ ⟨devrais¦devriez⟩ l'emmener avec ⟨toi.¦vous.⟩", go: "e" }, { me: "⟨Ton¦Votre⟩ secret est gardé.", go: "f" }] },
      e: { expr: "rougit", say: "*Elle se mord la lèvre.*\nPeut-être. Quand j'aurai fini de la rallumer. Je voudrais qu'elle la voie allumée. Pas comme moi, la première fois.", next: null },
      f: { expr: "sourire", say: "Merci. *Elle visse la pièce dans son moteur. Il tourne, parfaitement.* ⟨Tu vois¦Vous voyez⟩ ? Les vieilles choses servent encore. Il suffit que quelqu'un descende les chercher.", next: null },
    } },
  { id: "trousseau", who: "rei", titre: "La petite clé", quand: "Un manuscrit commencé et 4 conversations avec Rei (créateur)", createur: true, need: (m, c) => !!c.ms && t(m, "rei") >= 4,
    hookExpr: "heureuse", hook: "*Elle cache quelque chose dans son dos. Mal.* ⟨Ferme¦Fermez⟩ les yeux. Non, ⟨attends¦attendez⟩, ⟨ouvre-les.¦ouvrez-les.⟩ C'est mieux les yeux ouverts.", oui: "Qu'est-ce que c'est ?", start: "a",
    nodes: {
      a: { expr: "heureuse", say: "*Le trousseau tombe sur l'établi avec un bruit de chaîne d'ancre.*\nDeux cent douze clés. Et celle-là. *Elle en détache une, petite, encore brillante.* Elle est neuve.", next: "b" },
      b: { expr: "sourire", say: (c) => `Je l'ai taillée quand ⟨tu¦vous⟩ ⟨as¦avez⟩ commencé « ${c.ms || "⟨ton¦votre⟩ manuscrit"} ». D'habitude, je mets une clé quand je répare une Station. Là, personne n'avait rien cassé. ⟨Tu¦Vous⟩ ⟨commençais¦commenciez⟩ juste quelque chose.`, next: "c" },
      c: { expr: "rougit", say: "*Elle la remet au trousseau, pas au bout : au milieu, près du ruban rouge.*\nComme ça, je la vois chaque soir quand je compte. *Main derrière la tête.* C'est bizarre, hein.", next: "@start" },
    } },

  // ---------------- Sayuri ----------------
  { id: "rire", who: "sayuri", titre: "Avant, je riais fort", quand: "Après la quête « Rallumer la Station du père »", need: (m) => fini(m, "rallumer") && m.seen.nao,
    hookExpr: "rougit", hook: "*Elle tient une photo à l'envers, face contre la console.* Dans la Station de papa, j'ai ri. Fort. Tu étais là. Rei dit que je ne souris jamais. Elle avait tort. Avant.", oui: "Montre-moi.", start: "a",
    nodes: {
      a: { expr: "neutre", say: "*Elle retourne la photo. Les couleurs ont passé.*\nNao et moi, sur un toit du Nexus, la nuit. Elle, c'est celle avec le carnet. Moi, je suis la fille floue. Je riais trop fort pour l'appareil.", next: "b" },
      b: { expr: "sourire", say: "On m'entendait d'une coursive à l'autre. Ma mère disait que j'aurais réveillé une Station éteinte.", next: "c" },
      c: { expr: "serieuse", say: "Après le Grand Noir, je me suis arrêtée. Pas exprès. Un jour, j'ai remarqué que ça ne sortait plus. *Elle range la photo dans la doublure de l'armure, côté cœur, à côté de la gravure.*", next: "d" },
      d: { expr: "neutre", say: "Et puis il y a eu les lumières qui montaient, les dessins de papa, et le nom qui revenait partout. *Le coin de sa bouche tremble.* Ça m'a échappé.", next: "e" },
      e: { expr: "heureuse", say: "Ça revient, je crois. Doucement. Ne le dis à personne. Surtout pas à Rei. Elle ferait tomber des boulons exprès pour l'entendre.", next: null },
    } },

  // ---------------- Inès ----------------
  { id: "poeme", who: "ines", titre: "Le poème qui n'est pas d'elle", quand: "Après la quête « L'inspection »", need: (m) => fini(m, "inspection") && m.seen.anonyme,
    hookExpr: "rougit", hook: "*Elle glisse une feuille pliée en quatre sous son registre. Trop tard : ⟨tu¦vous⟩ ⟨l'as¦l'avez⟩ vue.* Ce n'est rien. Un texte trouvé. Il n'est pas de moi.", oui: "Je peux le lire quand même ?", start: "a",
    nodes: {
      a: { expr: "serieuse", say: "*Elle hésite. Longtemps. Puis elle déplie la feuille, la pose devant ⟨toi¦vous⟩ et regarde ailleurs.*\n⟨Lis¦Lisez⟩. À voix basse, s'il ⟨te¦vous⟩ plaît. Il y a des ratures. Ne les ⟨lis¦lisez⟩ pas.", next: "b" },
      b: { expr: "neutre", say: "« On m'a confié des noms\nque personne ne réclame.\nJe les garde au chaud\ndans la colonne de gauche,\ncomme on garde une lampe\npour quelqu'un qui reviendra. »", next: "c" },
      c: { expr: "rougit", say: "*Elle reprend la feuille. La replie en quatre. En huit.*\nL'auteur est anonyme. Ne le ⟨dis¦dites⟩ pas à Élise. Elle croit déjà qu'ils sont de moi.",
        choices: [{ me: "Il est très beau.", go: "d" }, { me: "⟨Tu¦Vous⟩ ⟨devrais¦devriez⟩ le signer.", go: "e" }] },
      d: { expr: "sourire", say: "L'auteur serait content de l'entendre. Je le lui dirai. *Elle range la feuille page de gauche. Là où elle écrit les noms.*", next: null },
      e: { expr: "serieuse", say: "*Par-dessus ses lunettes, longtemps.*\n⟨Tu sais¦Vous savez⟩ ce que ⟨tu¦vous⟩ me ⟨demandes¦demandez⟩ ? *Elle prend sa plume. Ne signe pas.* Un jour, peut-être. Ici, c'est possible.", next: null },
    } },
];
