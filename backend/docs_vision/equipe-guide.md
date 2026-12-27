# L'Équipe guide pour de vrai (26 décembre, soir)

Demandes de Brichel, 18 h 08 et 18 h 14 : « il faut qu'elles aident vraiment, qu'elles guident, comme Rei qui mène directement là où il faut ». Jamais des encyclopédies, on reste court. Rien promis qui n'existe pas encore.

## Qui fait quoi, chez l'artiste
| | Ce qu'elle fait |
|---|---|
| **Mina** | « J'ai un problème » : la personne écrit avec ses mots, une capture si elle veut. Ouvert aussi au public. |
| **Rei** | « Où est… ? » (un texte, un artefact, mes œuvres, mes ventes, un réglage) et « Aide-moi à habiller mon Atelier » (thème et fond, widgets, déplacer, barre du bas). Elle ouvre l'endroit exact. |
| **Élise** | « Quoi de neuf ? » : les artefacts récents (45 jours), en commençant par ceux que l'artiste n'a pas ; trois au plus. Puis « Quel artefact pour moi ? » : deux questions, un seul artefact, avec la raison. S'il est installé, elle l'ouvre ; sinon, sa fiche au Nexus Shop. |
| **Inès** | « Je fais quoi aujourd'hui ? » : une seule action, d'après la vraie Station. Trois au plus, l'une après l'autre. |

## Ce qu'Inès regarde, dans l'ordre
Une demande de travail sans réponse · un message non lu · une sortie dans la semaine · une sortie de la semaine passée · une œuvre prête mais cachée · rien sorti depuis un mois · une œuvre sans affiche · aucun prix et soutien fermé · services fermés · sinon, aller vers quelqu'un. Une règle ne parle que si elle est vraie.

Idées reprises des documents de Brichel (agir avant l'inspiration, montrer un premier fragment, une date pour un duo, donner et connecter avant de vendre). Écarté : fausse urgence, dette morale, chiffres inventés.

## « J'ai un problème »
- Partent avec le message, et c'est écrit avant l'envoi : la page, la version, l'appareil. Jamais l'adresse IP.
- La tour : Communauté, **Problèmes** (Nouveau, En cours, Réglé), et un rappel sur son accueil. Répondre fait passer en « En cours ».
- La réponse arrive dans les **Messages** de la personne, avec un mail si elle en a donné un. Elle marche aussi pour un artiste dans sa propre Station.
- Un message réglé s'efface au bout de 180 jours. Il suit le compte : dans l'export des données, et supprimé avec lui.

## La bulle
- Celle du lieu passe devant : Inès dans C.S.C, Partager et ses applis, Mina dans Voyage, Sayuri dans Sécurité, Rei ailleurs. Aucun dialogue ne se lance tout seul.
- Le « ! » se voit au-dessus de celle qui a une quête, dans la liste et dans la rangée.
- Onglets, visages et bulle : un seul bloc.
- Messages : cinq visages au plus, puis « Tous ». Le portrait choisi par chacun, sa lettre sinon.

## La barre, et Publier avec Partager (20 h 17)
- Six boutons au lieu de sept, tous de la même taille. Créer ne dépasse plus et garde sa couleur.
- Publier et Promouvoir ne font plus qu'une page : « Publier » et « Partager », deux mots en haut. Proposé par Brichel : on fait la promotion de ce qu'on a publié. P.P n'existe plus ; les anciens liens mènent à Partager.
- Une nouveauté d'artefact s'ajoute dans `NEUFS` (agir.js), avec la date du Nexus Shop.
- Le public passe par Mina, qui peut appeler Inès ou les autres. On ne change rien.

## Corrigé au passage
Quand une fille emmenait dans l'Atelier, la dernière appli ouverte se remettait par-dessus.

## Plus tard
Vidéos d'explication d'Élise.

## Technique
`data/equipe/agir.js` (tout ce qu'elles proposent), `lib/agirEquipe.js` (ouvrir l'endroit), `lib/elan.js` (ce qu'Inès lit), `components/atelier/pagesNoms.js` (qui est devant), `components/compagnie/Probleme.js`, `pages/TourProblemes.js`, `backend/problemes.py`. Niveau du serveur : **11**, donc mise à jour Emergent avant la version. Essais : `tools/ensemble/acte28.py`, `acte29.py`, `acte30.py`.

## Corrigé après l'autocritique (21 h 38)
- Les problèmes ne vont plus dans les Messages de Brichel : seulement dans la tour. La discussion y arrive si la personne écrit de nouveau.
- La recherche de l'Atelier trouve tout sans signe à taper : artefacts (même pas installés), réglages, œuvres de la Station, textes, univers, livres. Elle s'appelle « Rechercher ».
- Inès ouvre l'œuvre elle-même (sur son affiche si elle manque), plus la page Publier.
- Inès ne se répète pas : un sujet noté ou ouvert attend une semaine (un jour si quelqu'un attend une réponse). Gardé sur l'appareil.
- Pas retenu pour l'instant par Brichel : la taille du texte de la bulle, le nom C.S.C, les nouveautés d'Élise selon l'art. À décider : le nom de « Partager à tous ».
- Essai : `tools/ensemble/acte31.py`.
- L'affiche se télécharge là où on la compose : « Télécharger » est écrit en toutes lettres (debout, 16/9, fond de téléphone, fond animé, fichier modifiable). Essai : `affiche_telecharger.py`.

## Qui porte quoi (22 h 45, Brichel)
- **Rei** : créer, et s'entourer (Module 3). « Je bloque » : page vide (huit minutes), trop de projets (un grand, deux petits), personne avec moi (à deux, petit, une date), je n'avance plus (une phrase par jour), je n'y arrive pas (en tout petit, puis dormir dessus, Module 4).
- **Mina** : rassurer et faire simple. « J'ai peur que ce ne soit pas assez bien », « C'est trop compliqué », et une seule chose à faire.
- **Inès** : les gens qui attendent, les sorties, les prix.
- « Partager à tous » s'appelle « Sur tes réseaux ».
- Essai : `tools/ensemble/acte32.py`.

## Fusion et feuille (23 h 13, Brichel)
- **La feuille** (`components/compagnie/Feuille.js`) : écrire ou dessiner tout de suite, sur place. Une idée tirée des papiers de Rei, un trait discret de huit minutes, dictée, photo. Gardé dans l'Inbox, en privé ; fermée par erreur, elle se rouvre pareille. Elle remplace la « capture express » (appui long sur Créer). Pendant une incursion, « Créer, ici » l'ouvre et le geste compte : c'est l'outil prévu dans « Incursions, la suite », jamais construit jusque-là.
- **Rei** : un seul « Je bloque », un seul « Où est… ? ». Démarrer, le guide de l'Atelier et les anciennes questions sont retirés.
- **Inès** : le public et les ventes seulement. L'affiche manquante et l'œuvre prête mais cachée passent chez **Mina** (« une seule chose à faire »).
- La taille du texte de la bulle reste réglable (A+), Brichel ne veut pas la changer.
- Essai : `tools/ensemble/acte33.py`.

## Leur rôle, dit clairement (27 décembre, Brichel)
- **La liste « À qui veux-tu parler ? » dit le rôle, pas une liste de tâches.** Mina, ta guide. Rei, l'ingénieure de Nexus OS. Inès, ta directrice commerciale : image, ventes, argent (choisi par Brichel ; « agente », « conseillère » et « manageuse » écartés). Sayuri, la Sentinelle. Élise, l'inventrice des artefacts. La nouveauté d'Élise est un « ! » sur son portrait.
- **Sayuri** (`data/equipe/defenses.js`) : « Oui, une vingtaine de défenses », quatre exemples, et la liste complète sur sa page ; ses contrôles (environ 700 fausses attaques avant chaque mise à jour) ; elle dit « Bonjour » ou rien, jamais « Salut » (c'est Rei) ; le relevé du jour ne sert qu'à dire si quelque chose attend sa décision. IA : « Non, c'est du code. Rien dans la Station ne tourne à l'IA », sauf l'assistant personnel de Brichel, dit seulement chez lui. Punk : le même principe que les CAPTCHA invisibles (une preuve de travail, chez nous). Sa mission : l'art est précieux. **Elle parle clairement, jamais mystique** (Brichel, 13 h 49) : quoi, comment, et la limite. Sa fierté tient en une phrase. Le droit d'auteur : l'œuvre est à toi dès la création, la preuve par la date (e-Soleau, INPI), que faire si on te copie. L'IA : une vingtaine de robots refusés par leur nom, sans promettre zéro copie. Seuls les Effaceurs gardent le ton de l'histoire. Elle dit ce qui protège, jamais où ni à partir de combien. Les Effaceurs : elle prévient, elle ne raconte pas la suite de l'histoire.
- **Corrigé :** elle disait qu'une sauvegarde se faisait chaque nuit. C'est faux : elle se télécharge à la main, depuis sa page.
- **Punk** se montre quand on parle de lui, et attend qu'on lui réponde.
- **Rei** fait visiter Nexus OS : applis, widgets, profils, barre, recherche, Focus. Une phrase, puis elle y emmène.
- **Mina** explique la page d'accueil à l'artiste (comme une console de jeux) : la une, les étagères, la fiche, l'affiche, les rubriques, le décor. Au public, sa visite ne change pas.
- Essai : `tools/ensemble/acte35.py`.
