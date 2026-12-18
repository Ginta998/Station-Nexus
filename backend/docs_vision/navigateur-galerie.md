# Nexus Navigateur et Ma galerie (18 décembre)

## Nexus Navigateur (appli « @web » de Nexus OS)
- Des onglets, une barre d'adresse (adresse ou recherche), retour, avancer, recharger, accueil, signets (étoile), « ouvrir dans un onglet ».
- **Moteurs** : Google et Images (version intégrable `igu=1`), YouTube (résultats dans la fenêtre, lecture dans le lecteur intégrable sans cookies, toujours visible), Wikipédia, Pinterest, Canva, ArtStation, Letterboxd, SteamGridDB (résultats dans la fenêtre, « + Ma galerie »).
- **Avant d'afficher un site**, la Station lit ses en-têtes (`/atelier/embed-check` : X-Frame-Options, frame-ancestors). S'il accepte, il s'ouvre dans la fenêtre ; sinon une carte (titre, image, description) propose :
  - **le mode lecture** (`/atelier/lire`) : le serveur récupère le texte et les images, sans scripts ni styles, présentés aux couleurs du thème ;
  - **l'ouverture dans un onglet**.
- Les grands sites (Google normal, Instagram, Canva, Pinterest, banques…) refusent volontairement l'intégration : aucun navigateur fait en page web ne peut passer outre honnêtement. Plus tard : un navigateur dans le cloud (Hyperbeam, payant) ou l'appli de bureau (Tauri/Electron) pour tout ouvrir.
- Sécurité : `/atelier/lire` passe par `_get_public` (jamais d'adresse interne, même après redirection), 2 Mo lus au plus, 400 blocs au plus.

## Ma galerie (appli « @galerie »)
- Toutes les images de l'artiste, rangées en **collections** (étiquettes). Gardées dans l'état de Nexus OS (`S.galerie` : adresse, taille, collections), les fichiers sur le stockage (serveur ou R2).
- **Ajouter par lot** : fichiers (plusieurs d'un coup, glisser-déposer), **archive .zip** (ses images ; `galerie.json` pour les collections ; `profils.json` pour des profils tout faits), **SteamGridDB** (bannières ou affiches, plusieurs d'un coup).
- **Choisir** (ou appui long) puis : fond de l'ordinateur (une image, ou plusieurs qui tournent), fond du téléphone, un widget Photo (diaporama si plusieurs), un mur d'inspiration, ranger dans une collection, retirer.
- Toucher une image l'ouvre en grand, avec « Fond de l'ordinateur » / « Fond du téléphone ».
- Le widget Photo (« Ta galerie »), l'hologramme (« Prendre dans ta galerie ») et Habiller › Fond (« Ta galerie », ordinateur et téléphone) piochent dans la galerie.

## Les profils de Brichel (faits avec sa collection de 275 images, 268 sans doublons)
Toriyama (Dragon Ball, Grandes vacances), Néo-Tokyo (Akira, Ghost, Ergo Proxy), Dernière séance (Kitano, Wong Kar-wai), Brumes (NieR), Bebop & Champloo, Grand ciel (Ghibli). Ils s'ajoutent à Habiller › Profils quand l'archive `Galerie_Nexus_Station.zip` est importée dans Ma galerie. Les images ne vont jamais dans le dépôt.
