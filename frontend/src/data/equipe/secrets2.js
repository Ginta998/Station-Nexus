// Les secrets de l'Équipe, deuxième fournée (8 décembre 2026). Même règles que secrets.js :
// seulement ce qui se filme ; au présent ; les retours à la ligne sont des coupes ; le sombre est suggéré, jamais montré.
const t = (m, who) => m.talks[who] || 0;

export const SECRETS2 = [
  // ---------------- Rei ----------------
  { id: "piece", who: "rei", titre: "La pièce des Soutes", quand: "12 conversations avec Rei (créateur)", createur: true, need: (m) => t(m, "rei") >= 12 && m.seen.cle_rouge,
    hookExpr: "inquiete", hook: "*Rei tourne une petite pièce de cuivre entre ses doigts. Elle la cache dès que ⟨tu¦vous⟩ ⟨regardes.*¦regardez.*⟩ ⟨…Tu¦…Vous⟩ ⟨as¦avez⟩ vu Sayuri, ce matin ? Elle ⟨te¦vous⟩ parle encore, à ⟨toi¦vous⟩ ?", oui: "Qu'est-ce qui se passe ?", start: "a",
    nodes: {
      a: { expr: "neutre", say: "*Elle ouvre la main. Une pièce de cuivre, ronde, creusée d'un pas de vis. Vieille. Polie par les doigts.*\n« Un régulateur. On n'en fabrique plus depuis le Grand Noir. »", next: "b" },
      b: { expr: "serieuse", say: "« Il n'en reste que dans les Soutes. Dans les Stations éteintes. »\n*Elle referme la main.*\n« Je suis descendue seule. Sayuri l'a su. On s'est disputées. »", next: "c" },
      c: { expr: "inquiete", say: "« Je ne lui ai pas dit où j'étais allée exactement. »\nUn temps.\n« La porte ronde. La Station aux dessins. Celle de… »\n*Elle ne finit pas. Elle regarde le ruban rouge, à sa ceinture.*", next: "d" },
      d: { expr: "neutre", say: "« J'y retourne, parfois. Je répare un peu. Une ampoule. Une charnière. Personne n'y vit. Mais elle est moins éteinte, comme ça. »",
        choices: [{ me: "⟨Tu¦Vous⟩ ⟨devrais¦devriez⟩ l'emmener avec ⟨toi.¦vous.⟩", go: "e" }, { me: "⟨Ton¦Votre⟩ secret est gardé.", go: "f" }] },
      e: { expr: "rougit", say: "*Elle se mord la lèvre.*\n« Peut-être. Un jour. Quand j'aurai fini de la rallumer. Je voudrais qu'elle la voie allumée. Pas comme moi la première fois. »", next: null },
      f: { expr: "sourire", say: "« Merci. »\n*Elle visse la pièce dans son moteur. Elle tourne. Parfaitement.*\n« ⟨Tu¦Vous⟩ ⟨vois¦voyez⟩ ? Les vieilles choses servent encore. Il suffit que quelqu'un descende les chercher. »", next: null },
    } },
  { id: "trousseau", who: "rei", titre: "La petite clé", quand: "Un manuscrit commencé et 4 conversations avec Rei (créateur)", createur: true, need: (m, c) => !!c.ms && t(m, "rei") >= 4,
    hookExpr: "heureuse", hook: "*Rei cache quelque chose dans son dos. Mal.* ⟨Ferme¦Fermez⟩ les yeux. Non, ⟨attends¦attendez⟩, ⟨ouvre-les.¦ouvrez-les.⟩ C'est mieux les yeux ouverts.", oui: "Qu'est-ce que c'est ?", start: "a",
    nodes: {
      a: { expr: "heureuse", say: "*Le trousseau. Deux cent douze clés, rouillées, dorées, tordues. Elle le pose sur l'établi. Il fait un bruit de chaîne d'ancre.*\nElle en détache une. Petite. Neuve. Encore brillante.", next: "b" },
      b: { expr: "sourire", say: (c) => `« Celle-là, je l'ai taillée quand ⟨tu¦vous⟩ ⟨as¦avez⟩ commencé « ${c.ms || "⟨ton¦votre⟩ manuscrit"} ». »\n*Elle la fait tourner dans la lumière.*\n« D'habitude, je mets une clé quand je répare une Station. Là, personne n'avait rien cassé. ⟨Tu¦Vous⟩ ⟨commençais¦commençiez⟩ juste quelque chose. »`, next: "c" },
      c: { expr: "rougit", say: "*Elle remet la clé au trousseau. Pas au bout : au milieu, à côté du ruban rouge.*\n« Je l'ai mise là. Comme ça, je la vois chaque soir quand je compte. »\n*Main derrière la tête.*\n« C'est bizarre, hein. »", next: "@start" },
    } },

  // ---------------- Sayuri ----------------
  { id: "rire", who: "sayuri", titre: "Avant, je riais fort", quand: "35 conversations avec Sayuri", need: (m) => t(m, "sayuri") >= 35 && m.seen.nao,
    hookExpr: "rougit", hook: "*Sayuri tient une photo à l'envers, face contre la console* Rei dit que je ne souris jamais. Elle a tort. Enfin. Elle avait tort. Avant.", oui: "Montre-moi.", start: "a",
    nodes: {
      a: { expr: "neutre", say: "*Elle retourne la photo. Les couleurs ont passé.*\nDeux filles sur un toit du Nexus, la nuit. L'une a les cheveux en bataille et un carnet sur les genoux. L'autre rit si fort que l'image est floue.", next: "b" },
      b: { expr: "sourire", say: "« Nao. Et moi. »\n*Elle pose le doigt sur la fille floue.*\n« On m'entendait d'une coursive à l'autre. Ma mère disait que j'aurais réveillé une Station éteinte. »", next: "c" },
      c: { expr: "serieuse", say: "« Après le Grand Noir, je me suis arrêtée. Pas exprès. Un jour, j'ai remarqué que ça ne sortait plus. »\nElle range la photo dans la doublure de l'armure. Côté cœur. À côté de la gravure.", next: "d" },
      d: { expr: "neutre", say: "« La semaine dernière, Rei a fait tomber une caisse entière de boulons dans le couloir. Elle a crié « c'est voulu ». »\n*Le coin de sa bouche tremble.*", next: "e" },
      e: { expr: "heureuse", say: "« J'ai ri. Un peu. Dans mon poing. »\n*Elle te regarde. Vraiment.*\n« Ça revient, je crois. Doucement. Ne le dis à personne. Surtout pas à elle. Elle referait tomber les boulons exprès. »", next: null },
    } },

  // ---------------- Inès ----------------
  { id: "poeme", who: "ines", titre: "Le poème qui n'est pas d'elle", quand: "12 conversations avec Inès", need: (m) => t(m, "ines") >= 12 && m.seen.anonyme,
    hookExpr: "rougit", hook: "*Inès glisse une feuille pliée en quatre sous son registre. Trop tard : ⟨tu¦vous⟩ ⟨l'as¦l'avez⟩ vue.* Ce n'est rien. Un texte trouvé. Il n'est pas de moi.", oui: "Je peux le lire quand même ?", start: "a",
    nodes: {
      a: { expr: "serieuse", say: "*Elle hésite. Longtemps. Puis elle déplie la feuille, la pose devant ⟨toi,¦vous,⟩ et détourne les yeux vers la fenêtre.*\nUne écriture fine, régulière. Des ratures. Beaucoup de ratures.", next: "b" },
      b: { expr: "neutre", say: "« On m'a confié des noms\nque personne ne réclame.\nJe les garde au chaud\ndans la colonne de gauche,\ncomme on garde une lampe\npour quelqu'un qui reviendra. »", next: "c" },
      c: { expr: "rougit", say: "*Elle reprend la feuille. La replie en quatre. En huit.*\n« L'auteur est anonyme. »\n*Un temps.*\n« Ne le ⟨dis¦dites⟩ pas à Élise. Elle croit déjà qu'ils sont de moi. »",
        choices: [{ me: "Il est très beau.", go: "d" }, { me: "⟨Tu¦Vous⟩ ⟨devrais¦devriez⟩ le signer.", go: "e" }] },
      d: { expr: "sourire", say: "« L'auteur serait content de l'entendre. Je le lui dirai. »\n*Elle range la feuille dans le registre. Page de gauche. Là où elle écrit les noms.*", next: null },
      e: { expr: "serieuse", say: "*Elle ⟨te¦vous⟩ regarde par-dessus ses lunettes. Longtemps.*\n« ⟨Tu¦Vous⟩ ⟨sais¦savez⟩ ce que ⟨tu¦vous⟩ me ⟨demandes¦demandez⟩ ? »\n*Elle prend sa plume. Ne signe pas. Pas aujourd'hui.*\n« Un jour, peut-être. Ici, c'est possible. »", next: null },
    } },
];
