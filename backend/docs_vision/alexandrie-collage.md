# Alexandrie : guide du collage

Ce guide sert à créer un livre, une VHS ou un vinyle sans passer par le code. On colle un bloc de texte dans Alexandrie, et le volume apparaît sur les rayons.

## Les deux méthodes

- **Écrire un livre** : ouvre l'éditeur de documents. Chaque titre devient un chapitre. Pour écrire à la main, chapitre par chapitre.
- **Coller un livre** : un bloc complet (réglages, thème, chapitres, artworks, vidéos, liens). Le volume est prêt en quelques secondes. Bouton « Coller des livres ou des lots » sur le plan des salles, ou « Coller » dans une salle (le livre reste alors dans cette salle si le bloc n'a pas de ligne SALLE).

Dans la fenêtre de collage :
- plusieurs livres d'un coup : sépare-les par une ligne `=====` ;
- « Fichier » charge un fichier texte (un lot, un export) ;
- à droite, l'aperçu : couverture, salle, chapitres, mots, erreurs à corriger ;
- le menu Thème change la ligne THÈME en direct, et « Lire l'aperçu » ouvre le livre avant de l'enregistrer.

Pour modifier un livre existant, clic droit puis « Modifier (copier-coller) » : son texte complet s'ouvre dans la même fenêtre. « Copier le texte du livre » le met dans le presse-papiers. Le bouton ⤓ du plan exporte tous tes livres collés et modifiés dans un fichier qui se recolle tel quel.

## Les lots : mettre à jour plusieurs livres d'un coup

Un lot modifie un livre qui existe déjà, sans recoller tout son texte. On colle autant de lots qu'on veut, dans la même fenêtre : la station reconnaît les lignes `LOT :` toute seule, montre pour chaque lot le livre visé, ce qui change et le nombre de mots avant et après, puis applique tout en un clic.

| Ligne | Ce qu'elle fait |
|---|---|
| `LOT : lumumba` | Ouvre un lot. Après les deux-points : l'identifiant du livre, son titre exact, ou un mot de son titre s'il n'y en a qu'un. |
| En-tête (À PROPOS, SOUS-TITRE, LIEN…) | Avant la ligne `---` : remplace la ligne du livre. `LIEN` s'ajoute aux autres. |
| `MODE : remplacer` | Remplace tout le texte du livre par celui du lot. |
| `# Titre` | Si le livre a déjà un chapitre de ce titre, il est remplacé. Sinon, le chapitre est ajouté à la fin. |
| `>> APRÈS LE CHAPITRE : Titre` | Les nouveaux chapitres qui suivent se placent après ce chapitre. |
| `>> À LA FIN DU CHAPITRE : Titre` | Les paragraphes qui suivent s'ajoutent à la fin de ce chapitre. |
| `>> APRÈS LE PARAGRAPHE : quelques mots` | Les paragraphes qui suivent s'insèrent juste après le paragraphe qui contient ces mots (une seule fois dans le livre). |
| `>> SUPPRIMER LE CHAPITRE : Titre` | Retire ce chapitre. |

- Un lot qui vise un titre « à paraître », ou qui contient une ligne `TITRE`, crée le livre ; le titre à paraître quitte alors les rayons des annonces.
- Plusieurs lots peuvent viser le même livre : ils s'appliquent dans l'ordre.
- Les titres de chapitres se comparent sans tenir compte des majuscules ni des accents.
- Un livre de 2 000 mots ou moins porte un badge orange « À COMPLÉTER » ; il disparaît dès qu'un lot fait dépasser ce seuil.

## L'en-tête, ligne par ligne

Chaque ligne s'écrit `NOM : valeur`. Majuscules et accents sont libres. Les lignes qui commencent par `//` sont ignorées.

| Ligne | Ce qu'elle fait |
|---|---|
| TITRE | Obligatoire. |
| SOUS-TITRE | Sous le titre, sur la couverture et la page de titre. |
| SALLE | philo, histoire, cinema, musique, art, lettres, japon, sciences, lore, atelier (Mes livres). |
| GENRE | récit, pensée, apprentissage. |
| FORMAT | livre, vhs, vinyle. Sans cette ligne : VHS dans le Lore, vinyle en Musique, livre ailleurs. |
| COTE | Facultative : sinon la suivante de la salle (HI-016, LO-055…). |
| EMBLÈME | Le signe au centre de la couverture. |
| COULEUR | Une teinte de 0 à 360, ou une couleur #rrggbb. |
| STEAMGRID | Le jeu (ou le film) cherché sur SteamGridDB pour les lignes @art. Sans elle : le titre du livre. |
| ILLUSTRATIONS | D'autres sources d'images, séparées par des virgules : `sgdb:Nom du jeu`, `anime:Titre`, `manga:Titre` (MyAnimeList), `ol:Titre auteur` (Open Library), `commons:mots-clés` (Wikimedia Commons). |
| THÈME | Une ambiance (liste plus bas), ou `comme bloodborne` pour reprendre le look exact d'un livre. |
| POLICE, POLICE TEXTE | Police des titres et de lecture (n'importe quelle police Google Fonts). |
| PAPIER, TRANCHE, OMBRE, ENCRE, ENCRE 2, ACCENT | Couleurs #rrggbb, par-dessus le thème. |
| ORNEMENT | Le petit signe des séparateurs. |
| TEXTURE | plain, grain, laid, fiber, canvas, washi, frost, sand, fog, news, scan, screen, film, stars, vignette, rig, candle, deco, nebula, watercolor, circle. |
| À PROPOS | Le résumé. Les créateurs y sont nommés. Peut tenir sur plusieurs lignes. |
| LIEN | `Libellé \| https://adresse \| note`, ou `Libellé \| note` (une recherche est alors proposée). |
| STATUT | lu, à lire, coup de cœur. |
| COUVERTURE | L'adresse d'une image pour l'artwork. |

Une ligne `---`, ou le premier `#`, termine l'en-tête.

## Le corps

- `# Titre` ouvre un chapitre ; `## Intertitre` à l'intérieur d'un chapitre.
- Une ligne vide sépare les paragraphes. `*italique*`, `**gras**`.
- `> Citation | Auteur, source` : seulement des citations réelles.
- `!! LIBELLÉ :: texte` : un encadré (À RETENIR, À ÉCOUTER, À REGARDER…).
- `@art 2 | légende` : la 2e grande bannière SteamGridDB ; `@art g 1 | légende` : la 1re image verticale.
- **Illustrer** (barre de lecture, ou clic droit sur un livre) : la station cherche des images, en place une après le premier paragraphe de chaque chapitre qui n'en a pas, sans jamais reprendre une image déjà présente ni la couverture. Rien n'est enregistré avant « Enregistrer ».
- Jamais deux fois la même image dans un livre : la lecture prend la suivante libre ; s'il n'en reste plus, l'emplacement disparaît.
- `@yt IDYOUTUBE | légende` : une vidéo (l'identifiant de 11 caractères).
- `@img https://adresse | légende | crédit` : une image.

## Les règles de la maison

- Citer dès le début les créateurs : studio, auteurs, réalisateurs, dessinateurs, compositeurs.
- Des chapitres longs, qui plongent dans le sujet ; ne pas oublier les éléments majeurs d'un lore.
- Une figure historique à la première personne ; un sujet général en récit.
- Aucune citation inventée présentée comme réelle. Les journaux imaginés le disent dès la première page.
- La violence racontée sobrement.
- Des identifiants YouTube vérifiés ; sinon, pas de vidéo.
- Les Lore s'illustrent avec des lignes @art : une par chapitre, avec des numéros tous différents. Légende seulement si on sait ce que montre l'image.
- Les dialogues d'un journal imaginé sont imaginés aussi, et le livre le dit ; les rencontres, elles, doivent avoir eu lieu.

## Les thèmes

| Thème | Ambiance | Titres · Lecture | Papier · Encre · Accent | Ornement · Texture | Déjà porté par |
|---|---|---|---|---|---|
| gothique | Cathédrales, sang, nuit victorienne | IM Fell English · Spectral | #16110f · #e9dccb · #b3262e | ✠ · vignette | bloodborne, hellraiser, pathologic, berserk, planescape-torment, fear-hunger, warhammer-40-000, le-livre-du-nouveau-soleil |
| cendre | Royaumes en ruine, or terni | Cinzel · Spectral | #15120c · #ebe0c4 · #c9a24a | ✦ · vignette | dark-souls, elden-ring |
| givre | Nord, neige, sagas | Cinzel · Spectral | #e7e4dc · #20262c · #46667c | ◆ · frost | skyrim, xenoblade-chronicles, final-fantasy-xiii, shadow-of-the-colossus, la-horde-du-contrevent |
| washi | Japon, encre, papier de mûrier | Shippori Mincho · Spectral | #efe8d8 · #1d1a17 · #b3261e | 〇 · washi | sekiro, nausicaa, musashi, bushido, hokusai, kitano |
| terminal | Science-fiction, écrans, machines | Chakra Petch · Space Grotesk | #0c1013 · #d7e3e8 · #2fd3c4 | ▮ · scan | psycho-pass, deus-ex, signalis, soma, serial-experiments-lain, blame, rain-world, ergo-proxy, alien |
| presse | Journal ancien, enquête | Old Standard TT · Libre Baskerville | #ece5d3 · #171615 · #7a1d1d | ❦ · news | affaire-dreyfus, commune-de-paris, stavisky, boulanger, rumba-congolaise, lumumba |
| revolution | XVIIIe siècle, pamphlets | IM Fell English · Spectral | #efe5cc · #2b2116 · #1f3f8f | ✶ · laid | robespierre, saint-just, danton, toussaint-louverture, quatrevingt-treize |
| papyrus | Antiquité, Égypte, Afrique ancienne | Marcellus · Spectral | #e7d6a8 · #3a2a12 · #1d6f8a | ☥ · fiber | made-in-abyss, meroe, soundiata-keita, kimpa-vita, royaume-du-kongo, cleopatre |
| fraktur | Allemagne, philosophie, gravure | UnifrakturMaguntia · Spectral | #f1ece1 · #1c1b19 · #5b1f1f | ⁂ · laid | nietzsche, hegel |
| didone | Classique, élégant, savant | Bodoni Moda · Spectral | #f5f2ea · #141311 · #7a1a1a | ◇ · plain | gormenghast, ramanujan, spinoza, infini, tarkovski, bresson, mozart, debussy |
| sable | Désert, épopée, poussière | Michroma · Spectral | #dcc08a · #2a1b0c · #8a3f10 | ◈ · sand | final-fantasy-xii, dune, mad-max |
| western | Ouest américain, frontière | Old Standard TT · Libre Baskerville | #e8d6b0 · #2a1c10 · #8b2f14 | ✶ · sand | meridien-de-sang |
| machine | Industriel, brut | Space Grotesk · Spectral | #d8d1bc · #4a463c · #4a463c | ▲ · plain | nier |
| brume | Horreur, brouillard, dossiers | Special Elite · Spectral | #cfd0cb · #22231f · #7a1f1f | ✕ · fog | silent-hill-2, stalker, annihilation |
| ombre | Noir et blanc, silence, crime | Cormorant Garamond · Spectral | #141414 · #dcdcdc · #f2f2f2 | ● · grain | hollow-knight, limbo, inside, kentucky-route-zero, darkwood, texhnolyze, twin-peaks |
| cosmos | Espace, étoiles, voyage | Sora · Spectral | #0e1828 · #e9e3d4 · #e8823a | ✦ · stars | outer-wilds, hyperion, fondation |
| peinture | Atelier, toile, couleurs | Playfair Display · Libre Baskerville | #e6dbc4 · #1c1915 · #b8462c | ◉ · canvas | disco-elysium, moebius, rodriguez |
| manga | Trame, encre, énergie | Anton · Spectral | #f2efe8 · #141414 · #e3202b | ■ · screen | dorohedoro, akira, wu-tang, nwa |
| ishimura | Vaisseau minier, horreur spatiale | Saira Condensed · Space Grotesk | #0d0f10 · #d5dad6 · #ff6a2b | ⟁ · rig | dead-space |
| emprise | Dossier noir, machine à écrire, bougie | Special Elite · Courier Prime | #110f0e · #dcd3c4 · #a41d1d | ⊙ · candle | guru |
| pegre | Art déco, or et nuit | Limelight · Libre Baskerville | #0f0d0b · #ebe2cd · #c9a24a | ♠ · deco | rois-des-ombres |
| grappler | Space opera des années 90 | Audiowide · Space Grotesk | #0f1a2d · #f1e7d3 · #e8823a | ★ · nebula | outlaw-star |
| aquarelle | Papier clair, aquarelle, partition | Cormorant Garamond · Spectral | #f5f1e7 · #1f2a33 · #2f6a8f | 久 · watercolor | joe-hisaishi |
| alchimie | Parchemin, cercle de transmutation | Cinzel Decorative · Spectral | #e8dbbf · #2a1b11 · #a3241c | ☿ · circle | fullmetal-alchemist |
| neon | Nuit urbaine, néons, cyberpunk | Bebas Neue · Space Grotesk | #111015 · #ecebf2 · #3fd0ff | ◢ · scan | air-gear, hyper-light-drifter, evangelion, blade-runner, michael-jackson |

Pour reprendre le look exact d'un livre : `THÈME : comme` suivi de son identifiant (tous les livres de la colonne « Déjà porté par » ont un look).

## Le modèle de livre

```
TITRE : Titre du livre
SOUS-TITRE : Le sous-titre
SALLE : histoire
GENRE : récit
FORMAT : livre
THÈME : papyrus
À PROPOS : Deux ou trois phrases qui donnent envie d'ouvrir le volume. Les créateurs y sont nommés.
LIEN : Un livre, un film, une vidéo pour aller plus loin | https://… | Pourquoi ça vaut le détour.
---

# Premier chapitre

Un paragraphe. Une ligne vide sépare les paragraphes.

> Une citation réelle, jamais inventée. | Son auteur, sa source

!! À RETENIR :: Un encadré pour l'essentiel.

@yt IDYOUTUBE | Ce que montre la vidéo
```

Pour une VHS : `SALLE : lore`, `FORMAT : vhs`, une ligne `STEAMGRID`, et une ligne `@art` par chapitre. Pour un vinyle : `SALLE : musique`, `FORMAT : vinyle`, des chapitres « Face A », « Face B ».

## Installer des images d'un seul fichier (29 décembre 2026)
Alexandrie › « … » › **Installer des images**. Le fichier (`.json`) porte les images et leur place : `{ nexus: "alexandrie-images", images: { nom: "data:image/…" }, livres: { id: { couverture, images: [{ ch, i, mode, cap, credit }] } } }`.
- Les images partent dans la Station de l'artiste, jamais dans le code : elles appartiennent à leurs auteurs. Le fichier ne va pas sur GitHub.
- Chaque image prend la place d'une image du chapitre ; une pleine page va à la fin du chapitre. Le texte ne bouge pas. Réinstaller ne fait pas de doublon.
- Code : `components/atelier/imagesLivres.js`. Tests : `tools/ensemble/images_alex.py`, `images_pages.py` (avec un fichier en argument).
