# Les liens qui bougent, et les piques (10 décembre 2026, v2)

Validé par Brichel : « Le public aussi peut être passif-agressif. Ne fais pas ça tout le temps. […] Des choses qui peuvent aussi dégrader le lien. […] J'aime bien ça dans Starfield, quand tu as une notification : un tel n'a pas aimé ça. »

## Les piques
- **Dans les conversations normales** (pas dans une cinématique) : de temps en temps, une réponse un peu méchante est possible, dans une conversation, un event, un débat, côté public comme côté artiste. Exemple : Rei propose le mode économe parce que ça rame, et on peut répondre « C'est peut-être ton site qui est mal optimisé. »
- **Rares** : une option piquante toutes les cinq ou six conversations, jamais dans les premiers jours. Jamais vulgaire, jamais une insulte : du passif-agressif, de l'ironie.
- **Chaque fille réagit à sa façon** :
  - Inès aime la franchise (une pique bien envoyée peut lui plaire) ;
  - Rei se vexe, puis en rit ;
  - Mina devient polie et glaciale ;
  - Sayuri se tait (et note) ;
  - Élise encaisse, et peut te donner raison.
- **Une pique peut avoir raison.** Quand elle vise le site (« ton site rame »), elle remonte dans la tour, anonyme : Vision › Ce qu'on nous dit. Rien de libre, une liste fermée, comptée par jour.

## Les liens qui bougent (façon Starfield)
- Une réponse peut plaire ou déplaire. Une petite notification avec son visage le dit : « Inès n'a pas aimé ça. », « Vesper a apprécié. »
- **Pas de jauge chiffrée** (on n'est pas dans un jeu de drague). Le niveau du lien (Inconnu → Famille) ne redescend jamais : c'est l'histoire. L'**humeur**, elle, bouge : **distante** quelques jours après une pique, **méfiante** si ça se répète, **complice** si on lui plaît souvent. Le mot s'affiche dans l'en-tête de la bulle et dans le journal.
- **Effets** : l'accueil change (plus court, plus froid quand elle est distante), les secrets arrivent plus tôt ou plus tard, la façon dont elles t'aident change.
- **Toujours réparable** : deux jours sans rancune, ou une réponse qui lui plaît, et c'est oublié. On ne perd jamais un contenu pour toujours.
- **Les Effaceurs aussi** : dans les débats, céder plaît à l'Effaceur et déplaît à celle qui le connaît le mieux (Vesper → Mina, Nemor → Élise, Lazare → Sayuri, Silence → Inès, Blanc-Seing et Petit-Gris → Rei) ; tenir, l'inverse. Les grands choix du Black Gate jouent sur plusieurs liens à la fois.
- **Le public aussi** : le même système, sur le compte du visiteur (ou son appareil).

## Le mode économe
- La Station mesure en silence, une fois par session, si les images sont lentes. Si oui, Rei (côté artiste) ou Inès (côté public) propose le mode économe : moins d'effets (curseur, particules, décor de saison, flous). Le réglage est dans **Paramètres › Accessibilité**, à côté de « Réduire les animations » (pas dans les réglages de l'Équipe : c'est la Station, pas les filles).

## Ce qui est en place (1.10.0)
- `lib/affinite.js` : les effets d'une réponse (`lien: { qui: ±n }`), la notification, l'humeur, l'accueil froid, les retours vers la tour.
- `data/equipe/piques.js` : les premières piques (ça rame, une recommandation d'Inès, l'invention de Rei, le rapport de Sayuri, la sélection de Mina, le thé d'Élise) ; la pique au « ça va ? » de l'accueil, une fois sur trois.
- Les débats avec les Effaceurs comptent dans les liens.

## Ce qui s'ajoute (1.11.0)
- **Les piques dans les conversations** :
  - Rei : « Tes défis, c'est pour les débutants. » ; « Tu peux me laisser bosser deux minutes ? » ;
  - Sayuri : « L'armure, c'est pour impressionner ? » ; « Tu en fais trop… » ;
  - Inès (visiteur) : « Vous dites ça à tout le monde. » ; « Une conservatrice, sur un site ? C'est un peu prétentieux, non ? » (elle aime ça) ;
  - Élise (Nexus Shop) : « Tu vends quoi, au juste ? Du vent ? » ; « C'est cher, non ? » (remonte « trop cher » à la tour) ;
  - Mina (Marketplace) : l'enthousiasme moqué ; « Encore de la pub ? » et « On s'y perd, ici » (remontent à la tour).
  - Chaque pique a sa réponse pour réparer, dans la même conversation.
- **Les grands choix des quêtes** (Black Gate, Rallumer, Les masques, Les héritiers…) jouent maintenant sur les liens, avec la notification.
- **Ce qui remonte à la tour** : « ça rame », « trop cher », « trop de pub », « on s'y perd ». Anonyme, liste fermée.
- **Les compteurs des incursions** ne montrent que du vrai (l'heure, tes œuvres visibles).

## Les cinématiques du public (essai)
- Première visite d'une Station ; ton premier abonnement (côté visiteur) ; visiteur fidèle (le badge de la 10e visite) ; une incursion vue du public (le givre, une silhouette, l'œuvre qui grise ; on aide en la regardant longtemps). Refaites (v4) : **l'abonnement, en trois variantes** (1re, 2e, 3e Station) : les cinq disent merci, puis la carte sort de la machine. **Chaque carte est faite à partir de sa Station** (Brichel : un billet de cinéma à encoches, pellicule, tampon ADMIS·E ; Okonkwo : une plaque de métal en hexagone, constellation gravée ; Sakura : du papier washi, un soleil rose, un sceau rouge). **Le public retrouve ses cartes dans Mon compte › Mes cartes** (en pile, en éventail, une carte se retourne : depuis quand, et le chemin vers sa Station). **Le public voit les Effaceurs** : Vesper dans la salle (on reste, on regarde longtemps), Silence et le livre d'or (on écrit quand même, chaque lettre coupe un point), Blanc-Seing devant les affiches (on montre celle qu'on préfère). La première visite et le badge de la 10e visite sont retirés.
- Les visiteurs n'ont pas de passeport : le visa, le voyage et le téléporteur sont réservés aux artistes.
