# La Radio (NX·RADIO) — décisions

Premier artefact de Nexus OS. Essai validé par étapes le 16 décembre.

## Choix de Brichel
- **Support : le disque.** La cassette et le vinyle sont écartés.
- **Rangement : le rack**, qui tient tous les albums.
- **Le chargeur sert aux favoris**, 10 disques au maximum. Il reste physique sans devenir pénible quand il y a beaucoup d'albums.
- **Catégories :** Album (un artiste), Mix (plusieurs sons mélangés), Station (les albums de la Station). Presque tout vient de YouTube.
- **Onglets :** Tout, Albums, Mix, Station, Favoris, sur une seule ligne. Pas de section avec tous les sons (retirée le 16 décembre).
- **Synchro YouTube :** un album ou un mix suit sa playlist ; si des sons y sont ajoutés, il se met à jour tout seul (étiquette YOUTUBE · SYNCHRO).
- **Pochette :** si on en pose une, elle reste toujours la même. Sans pochette, l'image suit la vidéo qui joue (sa miniature), comme c'est souvent le cas sur les mix.
- **Chercher un artwork :** liens Pinterest, SteamGridDB et images, depuis le panneau d'ajout et depuis « Changer la pochette… ». On revient avec l'image et on la pose avec « Mon image… ». Dans la Station, SteamGridDB pourra afficher ses résultats directement (la clé est déjà côté serveur).
- **Fond de la fenêtre :** la pochette de l'album, floutée, derrière une plaque de verre. Le bureau garde le fond du thème.
- **Écartés :** les trois blocs empilés (écran, relevés, baie), trop hauts : il fallait trop défiler avant d'arriver aux sons.

## L'appareil (version hologramme, 16 décembre)
- **L'objet de base, c'est le module à disque.** La baie occupe toute la largeur de l'objet et le disque la remplit presque : c'est la pièce maîtresse, pas un objet dans l'objet. La plaque givrée cache le bas du disque, avec au-dessus un voyant par piste et, sous la baie, un loquet lumineux.
- **Retirés :** le cadre vissé autour de la baie, la tête de lecture laser et le compte-tours dans les évents (incompris).
- **La ligne d'infos,** sous la baie, reste toujours visible : titre, temps restant, et une barre de voyants qu'on fait glisser du doigt pour avancer ou reculer, avec une bulle qui montre le temps visé.
- **L'écran est un hologramme** projeté depuis la fente émettrice en haut du module. On l'ouvre avec la touche ÉCRAN (anciennement HOLO, pas assez clair) ou en touchant le disque. Il se pose sur la baie et la ligne d'infos :
  - le clip, le visualiseur ou la pochette ;
  - titre, album · artiste, temps restant et écoulé, catégorie, YOUTUBE, piste ;
  - le plein écran.
- **On le ferme** et on revoit le disque. Pas de rotation 3D : Brichel l'a jugée trop lourde.
- **Pour une vidéo YouTube,** l'hologramme s'ouvre tout seul à la lecture. Le fermer met la vidéo en pause, puisque YouTube demande qu'elle reste visible pendant qu'elle joue.
- **Touches tactiles (choix de Brichel) :** un panneau de verre sombre dont les icônes s'allument au toucher. Les touches physiques ont été essayées puis écartées.
- **Les commandes :** précédent, reculer de 10 s, lecture, avancer de 10 s, suivant ; éjecter, stop, aléatoire, répétition (TOUT / ALBUM / UN), favori, ÉCRAN ; le volume.
- **Le changement de disque se fait par matérialisation :**
  - l'ancien disque se dématérialise sous un trait de lumière qui remonte ;
  - le nouveau se matérialise de haut en bas, lumineux puis net, avec un petit carillon ;
  - « LECTURE DU DISQUE », les voyants balaient, le disque prend de la vitesse.
  Le disque qui volait jusqu'à la baie a été écarté : trop bancal. Les scintillements ont été adoucis (plus de clignotement).
- **Écartés :**
  - le disque qui dépasse au-dessus : invraisemblable pour un objet posé sur un meuble ;
  - l'objet recto verso qui pivote en 3D : trop lourd.
- **Le réglage FOND ALBUM / THÈME** est en bas de la bibliothèque.
- **Chaque album, au clic droit ou par un appui long :**
  - le mettre dans le lecteur ;
  - l'ajouter au chargeur ou l'en retirer ;
  - changer la pochette, ou revenir à la pochette d'origine ;
  - le renommer ;
  - le classer en Album ou en Mix ;
  - le retirer.

## Ajouter depuis YouTube (le panneau)
- Lien de la playlist ou de la vidéo, nom et artiste (sinon ceux de YouTube), catégorie Album ou Mix.
- Pochette : Automatique (suit la vidéo) ou Mon image…, avec un aperçu du disque et les liens pour chercher un artwork.

## Le widget
- Petit (2×2) : le disque qui tourne, avec le bouton lecture.
- Moyen (4×2) : le disque, le titre, l'artiste, la progression, précédent, lecture et suivant.

## Règles YouTube (légalité)
- On ne lit jamais le son d'une vidéo en cachant le lecteur. La vidéo reste visible dans l'écran, en au moins 200 × 200 pixels.
- Rien ne doit passer par-dessus la vidéo. Les effets d'écran cathodique restent dans le cadre autour de l'écran, jamais sur la vidéo.
- Le visualiseur suit le vrai signal pour les fichiers de la Station. Pour YouTube, il est animé : le navigateur interdit de lire le son d'une vidéo YouTube.

## Essai
- Artefact « Nexus OS — essai ».
- Les albums de la Station jouent leurs vrais fichiers.
- Les éléments YouTube sont des exemples muets, avec une horloge simulée et un faux clip.
- Crédits musique : AlkaKrab, Purrple Cat, Towball.
