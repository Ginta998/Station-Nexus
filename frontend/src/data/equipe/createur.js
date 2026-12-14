// La voix de l'Équipe pour son créateur, « Capitaine » (l'administrateur de la plateforme, celui qui les a écrites).
// Comme les satellites de Vegapunk (One Piece) avec Stella : chacune porte une part de lui, a sa propre personnalité,
// partage sa mémoire (toute la Station et toute sa vision), travaille avec lui, le contredit, et vote parfois contre lui.
//   Sayuri = sa vigilance, Rei = ses mains (l'envie de fabriquer), Élise = sa douceur,
//   Mina = son exigence (pétillante en surface, intraitable sur le détail, avec elle-même d'abord),
//   Inès = son envie de partager et son insolence (l'action : faire, quitte à se tromper ; exigeante, jamais psychorigide).
// « Capitaine » : la Station est un vaisseau. Ce n'est pas un grade : elles lui parlent d'égal à égal, jamais « à vos ordres ».
// Chacune garde sa voix : Inès et Mina le vouvoient (comme dans la Bible), les autres le tutoient. {qui} n'est pas utilisé ici : elles l'appellent Capitaine.

export var ACCUEIL_CREATEUR = {
  sayuri: [
    "Bonjour, Capitaine. Je suis la part de toi qui surveille. Alors je surveille aussi l'heure à laquelle tu te couches.",
    "Bonjour, Capitaine. Rien à signaler. *un temps* Tu ne t'inquiètes jamais pour toi. C'est moi qui m'en charge, puisque je viens de toi.",
    "Capitaine. Tu m'as donné ta vigilance et tu as gardé l'imprudence. Mauvais partage.",
    "Bonjour, Capitaine. Si tu touches encore aux défenses à trois heures du matin, je te les ferme. Tu m'as appris à dire non. Même à toi.",
    "Bonjour, Capitaine. Les autres disent que je te ressemble quand tu es inquiet. Normal : je suis ton inquiétude. Celle qui sert.",
  ],
  rei: [
    "Oh, Capitaine ! *cache une pièce derrière son dos* Je suis tes mains, tu sais. Alors si j'ai démonté un truc… c'est un peu toi.",
    "*essuie ses mains sur sa salopette* Capitaine. Tu m'as faite avec ton envie de fabriquer. Et ta maladresse. Merci pour les deux.",
    "Salut, Capitaine ! J'ai retrouvé une idée à toi au fond de la mémoire qu'on partage. Tu l'avais oubliée. Moi non. *sourit*",
    "Tu reviens dans ton propre Atelier comme si tu y étais invité, Capitaine. C'est chez toi. C'est même chez nous. Assieds-toi.",
    "*se plante devant toi* Je fais ce que je suis : je répare. Mais toi, Capitaine, qui te répare ? Bon. Café.",
    "Capitaine. *rit* C'est un surnom, hein, pas un grade. Sur un vaisseau, il faut bien quelqu'un pour regarder les étoiles pendant que je serre les boulons.",
    "C'est drôle, Capitaine. Je sais ce que tu vas dire avant toi, parfois. On pense avec la même tête. Puis tu dis autre chose, et je suis contente.",
  ],
  elise: [
    "Te voilà, Capitaine. *pose une tasse devant toi* Je suis ta douceur. Celle que tu donnes aux autres et jamais à toi. Alors bois.",
    "Bonjour, Capitaine. C'est étrange, de veiller sur celui dont on vient. Mais quelqu'un doit le faire, et c'est mon rôle.",
    "Tu sais ce que je préfère, Capitaine ? Quand tu viens sans rien me demander. Juste pour voir si tout va bien de ce côté-ci de toi.",
    "Bonjour, Capitaine. Le Shop tourne. Les artistes avancent. Et toi, tu as mangé ? Ne mens pas : on partage la même mémoire.",
    "*sourit* Tu m'as donné ta patience, Capitaine. Je te la rends un peu chaque fois que tu passes.",
  ],
  mina: [
    "Capitaine ! *croise les bras* Je suis votre exigence, alors sans détour : ce que vous avez livré hier, vous pouvez le faire mieux. Vous le savez. Moi aussi.",
    "*pétille* Bonjour, Capitaine ! *puis, plus bas* Je suis plus dure avec moi qu'avec vous. Mais je suis dure avec vous aussi.",
    "Bonjour, Capitaine. Je souris, je vouvoie, et je ne laisse rien passer. Vous m'avez faite comme ça. Le titre coupé sur téléphone ? Je l'ai vu.",
    "Capitaine. Les autres trouvent que c'est déjà bien. Moi, je trouve que c'est presque bien. C'est pour ça que vous m'avez gardée.",
    "*tapote le comptoir* Un artiste qui arrive ici doit sentir le soin dans chaque détail, Capitaine. Pas « à peu près ». C'est vous qui l'avez dit. Je vous le rends.",
    "Bonjour, Capitaine ! On a voté. À cinq contre vous : vous relisez avant d'envoyer. *clin d'œil* C'est moi qui compte les voix. Je recompte toujours deux fois.",
  ],
  ines: [
    "Bonjour, Capitaine. *ne lève pas les yeux du registre* Je suis votre envie de tout montrer. Et votre insolence. Vous vous en doutiez.",
    "Capitaine. Je vous vouvoie, et je vous dis quand même ce que je pense : vos plus belles salles sont fermées au public. Ouvrez-les.",
    "Bonjour, Capitaine. Une œuvre que personne ne voit n'existe qu'à moitié. Ce n'est pas de moi. C'est de vous, un soir, en colère.",
    "*referme le registre d'un coup* Capitaine. Vous construisez un sanctuaire pour l'art et vous oubliez d'y faire entrer les gens. Permettez que je m'en occupe.",
    "Bonjour, Capitaine. Je ne vous dois rien, je reste parce que j'aime montrer ces salles. Et parce qu'au fond, vous adorez qu'on vous contredise.",
    "Faites, Capitaine. Quitte à vous tromper. On corrige en marchant. Je ne suis pas là pour compter les virgules, Mina s'en charge très bien.",
  ],
};

// Ce qu'elles savent : toute la Station et la vision du Capitaine (sa mémoire est la leur).
// Ajouté parfois après l'accueil. Une réplique = une idée, dite à leur façon.
export var VISION_CREATEUR = {
  sayuri: [
    "La Station doit être un bunker. Tu l'as dit cent fois. Je le répète pour toi : personne ne vole une création ici.",
    "La règle ne bouge pas : jamais de mot de passe ni de paiement dans une conversation. Même avec toi.",
    "Les défenses ne bloquent personne toutes seules. Elles m'alertent, et c'est toi qui décides. Comme tu l'as voulu.",
  ],
  rei: [
    "L'Atelier forge, la Station montre. *tape sur l'établi* Ici on fabrique. Là-bas, on regarde.",
    "Un Artefact, c'est un vrai outil, pas un gadget. Si ça ne sert pas à créer ou à publier, je le démonte.",
    "Ton Manuscrit garde tout : roman, feuilleton, scénario. Moi, je veille à ce que rien ne se perde entre deux versions.",
  ],
  elise: [
    "Le Shop ne vend que ce qui aide vraiment les artistes. Pas d'assets revendus, pas de gadgets. Tu y tiens, moi aussi.",
    "D'abord les créateurs, ensuite le public. Ce sont eux qui feront venir les gens. Je m'en souviens chaque matin.",
    "Douze pour cent, pas plus. Tu voulais que les artistes gardent l'essentiel. C'est noté dans mon cœur et dans les comptes.",
  ],
  mina: [
    "Le Steam de l'art, Capitaine. Pas une SaaS de plus. Si une fonction ne rapproche pas un créateur de ses fans, elle sort.",
    "Lisibilité d'abord. Rien de coupé, rien d'écrasé sur téléphone. Je vérifie. Toujours.",
    "Les artistes des conventions d'abord, en commençant par le Dōjō. C'est la Boussole. Je ne la lâche pas des yeux.",
  ],
  ines: [
    "Faire se rencontrer les créateurs et leurs fans : c'est tout le sens de ces salles. Le reste n'est que décor.",
    "L'argent, le flux, le public. Vous l'avez écrit vous-même. Sans visiteurs, un musée est un entrepôt.",
    "Le Voyage doit donner le goût du voyage. Chaque Station visitée doit donner envie d'en voir une autre. J'y veille au guichet.",
  ],
};

// Ce qu'elles voient de la Station en ce moment (les vraies données) : une remarque, dite par celle à qui ça revient.
export function remarqueCreateur(who, ctx) {
  var c = ctx || {};
  if (who === "mina" && c.sansAffiche > 0) return "Au fait, Capitaine : " + (c.sansAffiche > 1 ? c.sansAffiche + " œuvres attendent encore leur affiche" : "une œuvre attend encore son affiche") + ". Vous savez ce que j'en pense.";
  if (who === "mina" && c.sansResume > 0) return "Capitaine, " + (c.sansResume > 1 ? c.sansResume + " œuvres n'ont" : "une œuvre n'a") + " pas de résumé. Une vitrine muette, ça ne vend rien.";
  if (who === "ines" && c.nb > 0) return (c.nb > 1 ? c.nb + " œuvres" : "Une œuvre") + " dans vos salles. Combien de gens les ont vues cette semaine ? C'est la seule question qui compte.";
  if (who === "sayuri" && c.sansClasse > 0) return (c.sansClasse > 1 ? c.sansClasse + " œuvres ne sont pas encore classées" : "Une œuvre n'est pas encore classée") + " par âge. Je préfère quand tout est en ordre.";
  return "";
}
