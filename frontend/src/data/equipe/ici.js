// Ce qu'elles disent selon l'endroit où l'on est (20 déc., Brichel : « selon la section où tu es, elle dit des choses différentes »).
// Une petite phrase ajoutée après le bonjour, pas à chaque fois : le bonjour reste la base.
// Rei : l'appli qui est devant toi dans l'Atelier (Nexus OS). Inès : la page de la Station où se trouve le visiteur
// (sur une œuvre, elle parle déjà de l'œuvre elle-même : rien à ajouter).

const REI = {
  home: ["Le tableau de bord est à jour. J'ai vérifié chaque voyant, deux fois.", "*tapote l'écran* Tout est au vert. Enfin, presque tout. Rien de grave."],
  creations: ["⟨Tes¦Vos⟩ créations. Je passe un chiffon sur les affiches de temps en temps. Ne le dis pas à Inès.", "Toutes ⟨tes¦vos⟩ œuvres au même endroit. Ça fait quelque chose, vu d'ici."],
  universes: ["Le Drive ronronne. ⟨Tes¦Vos⟩ mondes sont bien rangés… enfin, presque.", "*ouvre un tiroir du Drive* Tout y est. J'ai juste resserré deux ou trois boulons."],
  drive: ["Le Drive ronronne. ⟨Tes¦Vos⟩ mondes sont bien rangés… enfin, presque."],
  inbox: ["L'Inbox. Les idées qui attendent, c'est comme des pièces détachées : un jour, elles servent toutes.", "*jette un œil à l'Inbox* Il y a de quoi faire. On en trie trois ?"],
  templates: ["Les modèles. Pas besoin de partir d'une page blanche : la charpente est déjà montée."],
  tasks: ["⟨Ta¦Votre⟩ liste. Une tâche à la fois, et on coche. J'adore le petit bruit que ça fait.", "*compte sur ses doigts* Pas la peine de tout faire aujourd'hui. Choisis-en une."],
  "@focus": ["Focus ? Je baisse la musique de l'atelier et je ferme la porte. Personne ne passe.", "*met son casque* Mode Focus. Je ne parle plus. Enfin, après cette phrase."],
  bureau: ["Le bureau. Mets-le comme ⟨tu l'aimes¦vous l'aimez⟩, je ne dirai rien sur le désordre.", "*regarde les widgets* Joli. Moi, mon bureau, c'est un moteur ouvert."],
  alexandrie: ["Alexandrie… Inès dit qu'on y chuchote. Alors je chuchote.", "*baisse la voix* Les livres d'Alexandrie, j'ai réparé l'escabeau. Il ne grince plus."],
  cinema: ["Le Cinéma ! J'ai rembobiné toutes les cassettes. À la main.", "*souffle sur une VHS* Les rayons sont prêts. Qu'est-ce qu'on regarde ?"],
  salon: ["La Vidéothèque. ⟨Lance¦Lancez⟩ quelque chose, je ramène le pop-corn. Ou des boulons, c'est pareil.", "*s'installe sur un pouf* Une vidéo, et après on bosse. Promis."],
  radio: ["La Radio tourne. J'ai réglé les basses moi-même. Ne touche pas au bouton rouge.", "*hoche la tête en rythme* Bon son. Ça aide à visser droit."],
  arcade: ["L'Arcade… Un seul niveau, et après on travaille. Bon, deux.", "*craque ses doigts* Je ⟨te¦vous⟩ préviens : sur ce jeu, je suis imbattable."],
  journal: ["Le Journal. Écris comme ⟨tu parles¦vous parlez⟩, ça se lit mieux.", "Un mot dans le Journal, même court. Ceux qui ⟨te¦vous⟩ suivent adorent ça."],
  carnet: ["⟨Ton¦Votre⟩ carnet. Les croquis ratés, garde-les : on apprend plus d'eux que des autres."],
  storyboard: ["Le storyboard ! Case par case, comme un moteur qu'on remonte."],
  publish: ["Publier, c'est le grand levier. Vérifie l'affiche, et tire.", "*pose la main sur le levier* Quand ⟨tu veux¦vous voulez⟩. Pas avant."],
  stats: ["Les chiffres. Regarde-les sans t'y noyer : une courbe, ça monte et ça descend, comme la marée."],
  newsletter: ["La lettre. Ceux qui ⟨te¦vous⟩ lisent l'ont demandée : ils ⟨t'attendent¦vous attendent⟩."],
  vision: ["⟨Ta¦Votre⟩ vision. Celle-là, je n'y touche pas : c'est le plan du vaisseau."],
  settings: ["Les réglages… *ouvre la trappe* Attention aux fils.", "*range sa clé* Ici, on touche doucement. Tout est relié."],
  "@shop": ["Le Shop ! Élise a encore rangé les cartouches par couleur.", "*lèche-vitrine* Il y a une nouvelle cartouche, non ? Élise ne m'a rien dit."],
  "@galerie": ["La galerie. J'ai épousseté les cadres. Ceux du haut aussi, j'ai pris l'escabeau d'Alexandrie."],
};

// côté Station, c'est Mina qui accueille
const MINA = [
  [/^\/$/, ["⟨Tu es¦Vous êtes⟩ à l'entrée de la Station. Tout commence ici : ⟨prends¦prenez⟩ le temps de regarder.", "*désigne l'allée* Les dernières œuvres sont devant ⟨toi¦vous⟩. Je ⟨te¦vous⟩ laisse choisir."]],
  [/^\/univers\//, ["Ici, un univers entier. Les œuvres s'y répondent ; ⟨laisse-toi¦laissez-vous⟩ porter.", "Un monde complet. Commence par celle qui ⟨t'attire¦vous attire⟩ : les autres suivront."]],
  [/^\/journal/, ["Le journal de la Station : ce que le créateur fabrique, au jour le jour.", "*tourne une page* Le journal. On y voit les œuvres avant qu'elles soient finies."]],
  [/^\/planning/, ["Le planning : ce qui arrive bientôt. Je vous y retrouve le jour J."]],
  [/^\/etagere/, ["L'étagère. Ce qu'il lit, regarde, écoute. On apprend beaucoup d'un créateur par ce qu'il aime."]],
  [/^\/membres/, ["Les membres : ceux qui soutiennent la Station. Ils ont droit à quelques surprises."]],
  [/^\/soutien/, ["Soutenir la Station, c'est lui permettre de continuer. Rien n'est obligatoire, tout compte."]],
  [/^\/contact/, ["Un mot pour le créateur ? Il lit tout. Moi aussi, d'ailleurs."]],
  [/^\/parta/, ["Partager une œuvre, c'est le plus beau compliment qu'on puisse lui faire."]],
  [/^\/carnet\//, ["Un carnet de travail. Les brouillons disent souvent plus que l'œuvre finie."]],
];

const pick = (a) => a[Math.floor(Math.random() * a.length)];
// la petite phrase de l'endroit, ou "" ; ctx.ici = la clé de l'appli (Rei) ou le chemin de la page (Mina)
export function motIci(who, ctx) {
  const ici = String(ctx?.ici || ""); if (!ici || ctx?.titre) return "";
  if (who === "rei") { const L = REI[ici]; return L ? pick(L) : ""; }
  if (who === "mina") { const e = MINA.find(([re]) => re.test(ici)); return e ? pick(e[1]) : ""; }
  return "";
}
