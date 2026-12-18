# Test de la Station — quatre profils (18 décembre 2026)

Quatre personnes imaginaires ont utilisé la Station pour de vrai, dans l'aperçu (téléphone 390 × 844, PC 1280 × 800).

- **Yaro, illustrateur en voyage.** Il visite la Station de Brichel pour travailler avec lui sur des projets. Il veut tout tester, aider au maximum, et gérer lui-même son visa et son passeport.
- **Lou, autiste.** Elle se laisse vite distraire et a besoin que tout soit très clair, sinon elle se noie et ne sait plus où aller.
- **Awa, illustratrice.** Toujours peu à l'aise avec l'électronique, et avec un œil encore plus exigeant : elle aime les belles choses.
- **Malik, utilisateur avancé et petit filou.** Il ne pirate pas, mais il abuse : des milliers d'éléments, d'énormes fichiers, toutes les fenêtres ouvertes, la Station qui tourne toute la journée.

Ce qui a été corrigé tout de suite est marqué **Corrigé**.

---

## Yaro — le visiteur qui veut collaborer

**Ce qui marche.**
- **Le terminal** (Voyage) est clair : « Je veux voyager » ou « Je reçois quelqu'un ».
- **Le parcours** : les départs du jour, une carte d'embarquement par Station, puis « Embarquer porte A05 ».
- **Le passeport** a son numéro et ses sceaux.
- **Le visa** se règle par niveaux (Regard, Notes, Coulisses, Ensemble) et par durée. Yaro demande plus d'accès, prolonge ou annule lui-même.
- **L'hôte** accepte, refuse, change le niveau, bloque, et masque des endroits.

Côté serveur, tout est vérifié à chaque appel : sans visa actif, rien ne sort de l'Atelier.

**Ce qui ne va pas.**
1. **La visite n'est pas dans Nexus OS.** Yaro arrive dans une page à part, avec son propre style : ce n'est pas l'Atelier qu'il connaît chez lui. Il ne se sent pas « chez son ami ».
2. **Collaborer reste très limité.**
   - « Son Atelier » ne montre que des fiches à lire.
   - « Lui écrire » dépose une note.
   - « Coulisses » permet de lire les brouillons et les manuscrits.
   - « Créer ensemble » propose de simples pages de texte. Celui qui enregistre en dernier écrase l'autre, sans historique et sans savoir qui est en train d'écrire.

   Yaro ne peut pas travailler dans un manuscrit commun, ni partager une image ou un fichier, ni voir les tâches du projet ou en prendre une, ni discuter.
3. **Il n'y a pas de place « projet commun ».** Yaro voudrait un espace créé pour lui et Brichel : un projet avec ses documents, ses tâches et un fil de discussion, que chacun voit dans son propre Atelier.
4. **Rien ne prépare l'accueil.** Pas de mot de bienvenue de l'hôte, pas de « voilà ce que je t'ouvre et pourquoi », pas de visite guidée par Inès ou Mina du côté du visiteur.
5. **Gérer ses voyages est dispersé.** Ses visas, ses prolongations et ses Stations visitées ne se retrouvent pas en un seul écran, comme un portefeuille de voyage.

**Ce que je propose.**
- Ouvrir la visite dans Nexus OS : la fenêtre « Chez Brichel », avec les applis que le visa ouvre.
- Un **projet partagé** (niveau Ensemble) : documents, tâches et discussion, avec qui est là et qui a changé quoi.
- Un **mot d'accueil de l'hôte**, posé par Mina à l'arrivée.
- Un **portefeuille de voyage** dans le passeport : visas actifs, demandes, Stations visitées.

C'est un vrai chantier, à décider avec toi.

---

## Lou — tout doit être clair, rien ne doit distraire

**Ce que j'ai mesuré.** Sur le bureau, au repos, **60 animations tournent en même temps** :
- la neige de saison (décembre) ;
- le défilement automatique d'« À la une » ;
- les deux points de l'horloge qui clignotent ;
- la loupe du dock ;
- les reflets.

Avec « Mouvement réduit », il n'en reste qu'une.

**Ce qui la perd.**
1. **« Mouvement réduit » est caché** dans Réglages › Ateliers › Confort. Lou ne le trouvera jamais seule. Il faudrait la proposer dès la première arrivée : « Tu préfères un écran calme ? ».
2. **Trop de choses parlent à la fois** :
   - Rei, qui peut parler d'elle-même ;
   - les notifications ;
   - les quêtes avec leur « ! » ;
   - les pensées qui défilent ;
   - la neige ;
   - le carrousel.

   Il manque un vrai **mode Calme**, en un seul interrupteur, qui coupe tout ça d'un coup.
3. **Le bureau d'origine compte 4 widgets** avec des kanji décoratifs, des numéros (« N° 352 · AN 4026 ») et de grands dessins. Pour Lou, c'est du bruit : elle voudrait un bureau « simple » d'origine, avec l'heure et trois applis.
4. **Les applis n'ont pas toutes le même plan.** Certaines ont des onglets en haut, d'autres un menu à gauche, d'autres des listes déroulantes. Lou doit réapprendre à chaque fois.
5. **Ce qui est bien pour elle** : « ‹ Bureau » toujours au même endroit sur téléphone, le dock fixe, et Rei qui ne bouge plus d'endroit.

**Ce que je propose.**
- **Mode Calme** : il coupe d'un coup les animations, la neige, le carrousel, Rei qui parle d'elle-même, les pensées qui défilent et les bannières de notification. Il se propose à la première arrivée et reste dans la barre du haut.
- **Un bureau « Simple »** à choisir dès le départ.
- **Le même plan pour toutes les applis** : le titre, puis une seule rangée d'actions, puis le contenu.

---

## Awa — l'œil exigeant

J'ai ouvert les 35 applis une par une et je les ai regardées avec ses yeux.

**Ce qui est beau.** Cinéma (Akira en grand), Arcade, Radio, Alexandrie, Nexus Drive, le Pont, et maintenant le Manuscrit avec ses deux vraies couvertures.

**Ce qui la gêne.**
1. **Il reste des cadres partout ailleurs** : les filtres du Réseau narratif, les compteurs de Publication, les étapes d'Avant / après, les périodes de Tes chiffres, la Newsletter, le Simulateur. C'est daté, et c'est contraire à ta règle « plus aucun cadre ». **Corrigé pour le Manuscrit et le Cockpit**, à faire pour les autres.
2. **Trois styles de titre se mélangent** :
   - le sur-titre en mono rouge (« ATELIER · VENTE ») ;
   - le mot rouge dans le titre (« Les *commandes* », « Le *calendrier* ») ;
   - le grand titre serif seul (« Inbox »).

   Il faut en choisir un.
3. **Les pages vides sont tristes** : Tes chiffres (des zéros), Inbox (« Rien en attente »), Newsletter. Une image, une phrase de Rei ou un exemple seraient plus beaux qu'un vide.
4. **Les Réglages s'ouvrent en sombre** dans un thème clair. Le contraste surprend.
5. **Le Cockpit avait 13 onglets encadrés**, et « Aujourd'hui » était blanc sur blanc. **Corrigé** : trois entrées (Aujourd'hui, Mes tâches, Carrière), sans cadres.
6. **Le Manuscrit redemandait « livre ou scénario »** après qu'on avait choisi. **Corrigé** : choisir « Un livre » ou « Un scénario » ouvre directement l'atelier. L'étagère vide montre les vraies couvertures 3D, et les cadres de l'atelier du livre sont retirés.

---

## Malik — le filou qui abuse

| Ce qu'il a essayé | Ce qui se passait | Maintenant |
|---|---|---|
| Ouvrir toutes les applis d'un coup | 21 fenêtres ouvertes, 9 000 éléments dans la page, environ 90 Mo de mémoire. Le PC tenait, un téléphone ou un vieux portable aurait ramé. | **Corrigé** : 12 fenêtres au plus. La plus ancienne se range, et Rei prévient. |
| Créer des pages de bureau sans fin | Aucune limite. | **Corrigé** : 12 pages au plus. |
| Mettre des hologrammes partout (images de 2 Mo) | Hors ligne, ces images partaient dans la configuration du serveur : une configuration de plusieurs dizaines de Mo, qui aurait fini par ne plus s'enregistrer (et Nexus OS aurait tout perdu). | **Corrigé** : les images embarquées ne partent plus jamais dans la configuration. |
| Envoyer des fichiers de 250 Mo en boucle (Drive, vidéos) | Pas de quota, pas de rythme. Chaque envoi était lu en entier en mémoire : dix envois en même temps pouvaient faire tomber le serveur, et l'espace de stockage (payant) n'avait aucune limite. | **Corrigé** : 8 Go par Station, 150 envois par 10 minutes, 4 gros fichiers lus à la fois. Un fichier trop lourd est arrêté dès que la limite est dépassée, sans tout charger. |
| Créer un milliard de manuscrits ou de notes | Aucune limite de nombre ni de rythme. | **Corrigé** : 60 000 éléments par Station, 800 créations par 10 minutes, 3 000 modifications par 10 minutes. |
| Un seul élément énorme (un texte de 100 Mo) | Aucune limite : le serveur aurait planté sur une erreur de la base (16 Mo au plus par document). | **Corrigé** : un texte de 3 millions de caractères au plus, des champs libres de 1 Mo au plus, 60 étiquettes et 400 liens au plus. |
| Laisser tourner toute la journée (Radio, YouTube, fenêtres) | Rien n'a cassé pendant le test. La mise en veille ne se déclenche pas pendant une vidéo, comme prévu. | À surveiller sur une vraie journée. |

**Ce qui reste à faire contre l'abus.**
- Un **quota pour les sons privés** et les albums : 12 Mo par fichier, mais aucune limite de nombre.
- Un **quota pour les Carnets** et les images de l'Arcade.
- Un écran « **Ton espace** » dans les Réglages : ce que tu utilises sur tes 8 Go, et ce qui prend de la place.
- Un **test sur une vraie journée**, sur le serveur, pour mesurer la mémoire du navigateur et du serveur au bout de 8 heures.

**Corrigé aussi** : la Newsletter affichait aux créateurs un message technique (« Il manque RESEND_API_KEY dans les variables du serveur (Emergent)… »). Elle dit maintenant : « L'envoi des e-mails n'est pas encore ouvert sur ta Station. »

---

## Aussi dans cette version
- **Rei vit dans le dock**, à la place du bouton Équipe : il n'y a plus de doublon en bas à droite. Elle appelle les autres selon la question (« Autre chose… »). Son « ! » de quête est sur son icône, entièrement visible.
- **La fin des splashs** ne fait plus que s'effacer en douceur. Le flou et le zoom, qui clignotaient, sont retirés. Le bureau se lève en opacité seulement, et chaque animation finit avant d'être retirée.
- **Le dock sur téléphone** tient toujours dans l'écran.
- **Les citations** : Picasso est retiré, ainsi que deux citations mal attribuées (Einstein, Mark Twain). Celles du Japon arrivent : Miyamoto Musashi, Hokusai, Bashō, deux proverbes et la tradition du thé.
- **Maître Isogushi** : je ne l'ai pas trouvé, ni dans tes documents ni en ligne. À préciser.

## Ce qu'il faut faire, dans l'ordre
1. **Mode Calme** en un interrupteur, proposé à la première arrivée, et un bureau « Simple » (Lou).
2. **Retirer les derniers cadres** et choisir un seul style de titre pour toutes les applis (Awa).
3. **Des pages vides plus belles** : une image ou une phrase de Rei (Awa).
4. **Les quotas restants** (sons, Carnets, Arcade) et l'écran « Ton espace » (Malik).
5. **La visite dans Nexus OS**, le projet partagé, le mot d'accueil de l'hôte et le portefeuille de voyage (Yaro). C'est un chantier à décider ensemble.
