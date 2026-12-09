# Les liens qui bougent, et les piques (10 décembre 2026)

Validé par Brichel : « Le public aussi peut être passif-agressif. Ne fais pas ça tout le temps. […] Des choses qui peuvent aussi dégrader le lien. […] J'aime bien ça dans Starfield, quand tu as une notification : un tel n'a pas aimé ça. »

## Les piques
- **De temps en temps**, une réponse un peu méchante est possible, dans une conversation, un event, un débat, côté public comme côté artiste. Exemple : Rei propose le mode économe parce que ça rame, et on peut répondre « C'est peut-être ton site qui est mal optimisé. »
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
- La Station mesure en silence, une fois par session, si les images sont lentes. Si oui, Rei (côté artiste) ou Inès (côté public) propose le mode économe : moins d'effets (curseur, particules, décor de saison, flous). Il est aussi dans Paramètres › Équipe.

## Ce qui est en place (1.10.0)
- `lib/affinite.js` : les effets d'une réponse (`lien: { qui: ±n }`), la notification, l'humeur, l'accueil froid, les retours vers la tour.
- `data/equipe/piques.js` : les premières piques (ça rame, une recommandation d'Inès, l'invention de Rei, le rapport de Sayuri, la sélection de Mina, le thé d'Élise) ; la pique au « ça va ? » de l'accueil, une fois sur trois.
- Les débats avec les Effaceurs comptent dans les liens.
- À faire : des piques dans les bulles d'Élise et de Mina (Nexus Shop, Marketplace), et dans les quêtes du Black Gate.

## Les cinématiques du public (essai)
- Première visite d'une Station ; ton premier abonnement (côté visiteur) ; visiteur fidèle (le badge de la 10e visite) ; une incursion vue du public (des traces, jamais l'Effaceur ; on aide en regardant une œuvre longtemps) ; une réponse piquante, des deux côtés.
- Les visiteurs n'ont pas de passeport : le visa, le voyage et le téléporteur sont réservés aux artistes.
