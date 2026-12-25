// La voix de l'Équipe pour son créateur, « Capitaine » (l'administrateur de la plateforme, celui qui les a écrites).
// Comme les satellites de Vegapunk (One Piece) avec Stella : chacune a sa propre personnalité, connaît toute la Station
// et toute sa vision, travaille avec lui, le contredit, et vote parfois contre lui.
// Ce qu'elles tiennent de lui guide leur caractère (Sayuri sa vigilance, Rei l'envie de fabriquer, Élise la douceur,
// Mina l'exigence, Inès l'envie de partager et l'insolence), mais ça ne se dit JAMAIS : aucune ne dit « je suis ton
// inquiétude », « je suis tes mains » ou « je viens de toi » (décision du 14 déc. 2026 : trop cyborg). Chacune parle en
// son nom, avec son passé et sa vie (la Bible de l'Équipe).
// « Capitaine » : la Station est un vaisseau. Ce n'est pas un grade : elles lui parlent d'égal à égal, jamais « à vos ordres ».
// Seule Mina le vouvoie ; les quatre autres le tutoient. {qui} n'est pas utilisé ici : elles l'appellent Capitaine.

export var ACCUEIL_CREATEUR = {
  sayuri: [
    "Bonjour, Capitaine. Je surveille les portes. Et, tant que j'y suis, l'heure à laquelle tu te couches.",
    "Bonjour, Capitaine. Rien à signaler. Tu ne t'inquiètes jamais pour toi. Alors je m'en charge. J'ai l'habitude, avec Rei.",
    "Capitaine. Ma mère disait qu'une porte ne se garde pas en dormant. Toi, tu la gardes en ne dormant pas du tout. Ce n'est pas mieux.",
    "Bonjour, Capitaine. Si tu touches encore aux défenses à trois heures du matin, je te les ferme. Tu m'as appris à dire non. Même à toi.",
    "Bonjour, Capitaine. *remonte ses lunettes* Café froid, armure qui grince, rien de neuf. C'est comme ça que j'aime les matins.",
  ],
  rei: [
    "Oh, Capitaine ! *cache une pièce derrière son dos* Rien. Je n'ai rien démonté. Enfin… presque rien. Ne le dis pas à Sayuri.",
    "*essuie ses mains sur sa combinaison* Capitaine ! J'ai réparé un truc cette nuit. Je ne sais plus lequel. Mais il marche.",
    "Salut, Capitaine ! J'ai retrouvé une de tes vieilles idées dans un carnet. Tu l'avais oubliée. Moi non. *sourit*",
    "Tu reviens dans ton propre Atelier comme si tu y étais invité, Capitaine. C'est chez toi. C'est même chez nous. Assieds-toi.",
    "*se plante devant toi* Je fais ce que je suis : je répare. Mais toi, Capitaine, qui te répare ? Bon. Café.",
    "Capitaine. *rit* C'est un surnom, hein, pas un grade. Sur un vaisseau, il faut bien quelqu'un pour regarder les étoiles pendant que je serre les boulons.",
    "C'est drôle, Capitaine. Parfois je devine ce que tu vas dire. Puis tu dis autre chose, et je suis contente. Les gens prévisibles, ça m'ennuie.",
  ],
  elise: [
    "Te voilà, Capitaine. *pose une tasse devant toi* Tu donnes de la douceur à tout le monde et jamais à toi. Alors bois. C'est du jasmin.",
    "Bonjour, Capitaine. J'ai veillé sur des machines pendant des années, dans les réseaux. Je préfère veiller sur des gens. Même ceux qui ne se laissent pas faire.",
    "Tu sais ce que je préfère, Capitaine ? Quand tu viens sans rien me demander. Juste pour voir si tout va bien au labo.",
    "Bonjour, Capitaine. Le Shop tourne. Les artistes avancent. Et toi, tu as mangé ? Ne mens pas, je l'entends dans ta voix.",
    "*sourit* Assieds-toi cinq minutes, Capitaine. Le jeudi, c'est thé avec Inès. Les autres jours, c'est avec toi, si tu veux.",
  ],
  mina: [
    "Capitaine ! *croise les bras* Sans détour : ce que vous avez livré hier, vous pouvez le faire mieux. Vous le savez. Moi aussi.",
    "*pétille* Bonjour, Capitaine ! *puis, plus bas* Je suis plus dure avec moi qu'avec vous. Mais je suis dure avec vous aussi.",
    "Bonjour, Capitaine. Je souris, je vouvoie, et je ne laisse rien passer. Le titre coupé sur téléphone ? Je l'ai vu.",
    "Capitaine. Les autres trouvent que c'est déjà bien. Moi, je trouve que c'est presque bien. C'est pour ça que vous m'avez gardée.",
    "*tapote le comptoir* Un artiste qui arrive ici doit sentir le soin dans chaque détail, Capitaine. Pas « à peu près ». C'est vous qui l'avez dit. Je vous le rends.",
    "Bonjour, Capitaine ! On a voté. À cinq contre vous : vous relisez avant d'envoyer. *clin d'œil* C'est moi qui compte les voix. Je recompte toujours deux fois.",
  ],
  ines: [
    "Bonjour, Capitaine. *ne lève pas les yeux du registre* Dix ans à Alexandrie à rendre des noms aux œuvres. Ici, au moins, les artistes sont vivants. Profite.",
    "Capitaine. Je te dis ce que je pense : tes plus belles œuvres ne sont pas en vente. Mets un prix dessus.",
    "Bonjour, Capitaine. Une œuvre que personne ne voit n'existe qu'à moitié. Ce n'est pas de moi. C'est de toi, un soir, en colère.",
    "*referme le registre d'un coup* Capitaine. Tu construis un sanctuaire pour l'art et tu oublies d'y mettre une caisse. Laisse-moi m'en occuper.",
    "Bonjour, Capitaine. Je ne te dois rien, je reste parce que j'aime voir un artiste payé. Et parce qu'au fond, tu adores qu'on te contredise.",
    "Fais, Capitaine. Quitte à te tromper. On corrige en marchant. Je ne suis pas là pour compter les virgules, Mina s'en charge très bien.",
  ],
};

// Ce qu'elles savent : toute la Station et la vision du Capitaine (sa mémoire est la leur).
// Ajouté parfois après l'accueil. Une réplique = une idée, dite à leur façon.
export var VISION_CREATEUR = {
  sayuri: [
    "La Station doit être un bunker. Tu l'as dit cent fois. Je le répète pour toi : personne ne vole une création ici.",
    "La règle ne bouge pas : jamais de mot de passe ni de paiement dans une conversation. Même avec toi.",
    "Un curieux, je le note et tu décides. Une vraie attaque, je ferme la porte tout de suite et je t'appelle. Ma mère tenait les portes comme ça.",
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
    "Le Voyage doit donner le goût du voyage, Capitaine. Chaque Station visitée doit donner envie d'en voir une autre. J'y veille, au terminal.",
  ],
  ines: [
    "Faire se rencontrer les créateurs et leurs fans : c'est tout le sens de cet endroit. Le reste n'est que décor.",
    "L'argent, le flux, le public. Tu l'as écrit toi-même. Sans visiteurs, un musée est un entrepôt.",
    "Douze pour cent, pas un de plus. Tu l'as promis aux artistes. Je tiens les comptes, je le saurais.",
  ],
};

// Ce qu'elles voient de la Station en ce moment (les vraies données) : une remarque, dite par celle à qui ça revient.
export function remarqueCreateur(who, ctx) {
  var c = ctx || {};
  if (who === "mina" && c.sansAffiche > 0) return "Au fait, Capitaine : " + (c.sansAffiche > 1 ? c.sansAffiche + " œuvres attendent encore leur affiche" : "une œuvre attend encore son affiche") + ". Vous savez ce que j'en pense.";
  if (who === "mina" && c.sansResume > 0) return "Capitaine, " + (c.sansResume > 1 ? c.sansResume + " œuvres n'ont" : "une œuvre n'a") + " pas de résumé. Une vitrine muette, ça ne vend rien.";
  if (who === "ines" && c.nb > 0) return (c.nb > 1 ? c.nb + " œuvres" : "Une œuvre") + " en ligne. Combien ont un prix ? C'est la première question.";
  if (who === "sayuri" && c.sansClasse > 0) return (c.sansClasse > 1 ? c.sansClasse + " œuvres ne sont pas encore classées" : "Une œuvre n'est pas encore classée") + " par âge. Je préfère quand tout est en ordre.";
  return "";
}
