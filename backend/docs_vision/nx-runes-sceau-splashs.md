# NX : cartouche Runes, Sceau et splashs de Bunny (21 décembre, nuit)

## Ce que Brichel a choisi parmi les prototypes NX

**Cartouche : Runes.** Elle l'emporte parce que la magie touche le pourtour. Le centre reste libre pour une image personnalisée. Elle reste à affiner.

**Installation : le Sceau.** Il doit s'intégrer à l'animation d'installation qui existe déjà.

**Nexus Shop NX : abandonné.** On garde le Shop actuel.

**Splashs : il aime les trois.** Il faut les intégrer comme de vrais splashs de Bunny.

## Ce qui est fait, dans l'artefact Prototypes (carte « NX · la suite »)

**Cartouche Runes**
- C'est la vraie cartouche de la Station, avec le même fichier que le Nexus Shop et Nexus OS. L'étiquette garde ses vraies proportions ; la bande du bas s'élargit pour les runes et les contacts de laiton.
- Une frise de runes est gravée sur le pourtour (côtés et bas), avec une lumière qui en fait le tour.
- Chaque artefact a ses propres runes. Elles sont dessinées depuis son nom, sans aucun signe religieux.
- Au repos, la lumière fait un tour lent. Au survol ou au toucher, elle accélère et toutes les runes s'allument.
- Couleur des runes : celle de l'artefact par défaut, ou laiton, ou cristal.
- « Ton image » remplace l'étiquette par une image à soi.
- En petit (moins de 100 px), les runes s'effacent et seule une lueur fait le tour, pour rester lisible.

**Installation avec le Sceau**
- C'est l'installation du Nexus Shop à l'identique : la cartouche s'envole, elle est lue puis enfoncée, le verrou claque, le transfert se fait.
- Pendant la lecture et l'insertion, les runes de la cartouche s'éveillent.
- Au moment fort, un sceau de laiton frappe le lecteur. Il porte le kanji de l'artefact et, sur son pourtour, « ARTEFACT ACTIF · STATION NEXUS ». Une onde de lumière part de l'impact et toutes les runes s'allument.
- Le sceau remplace les anneaux et le tampon rouge d'aujourd'hui. On peut comparer les deux fins.

**Splashs de Bunny**
- Ce sont trois vraies scènes de la salle des splashs, dessinées image par image comme les autres. On y retrouve Bunny, le vrai lettrage Station Nexus, les couleurs du thème et un instant fixe pour le son.
  - **Allumage du Cœur** : un cristal bat, des veines de lumière courent jusqu'aux bords, Bunny naît de sa lumière.
  - **Filaments** : Bunny n'est qu'un fil qui chauffe ; le filament tendu dessous devient le nom, chauffé à blanc, puis refroidit dans la couleur du thème.
  - **Mécanisme** : des engrenages tournent, un vrai diaphragme à huit lames s'ouvre sur Bunny dans la lumière.
- Les trois sont vérifiés sur un thème sombre, un thème clair et un thème coloré, sur PC et sur téléphone. Sur thème clair, le métal et la chaleur s'adaptent pour ne pas disparaître.
- Dans la Station, elles sont dans la salle des splashs (rangée « La Station · NX ») mais pas encore dans la liste des démarrages. Elles y entreront quand Brichel les validera.

## Corrigé au passage

Dans le Nexus Shop, l'artefact s'appelait encore « Détente à plusieurs », avec une description de petits jeux. Il s'appelle maintenant Ciné Club, et sa fiche reprend ce que fait le module : regarder ensemble, réagir, voter, parler en vocal, et seulement ses propres vidéos (pas de film du commerce).

## Ce qui reste à faire

- Affiner la cartouche Runes selon les retours de Brichel, puis la mettre partout : Shop, Atelier, étagères.
- Brancher le Sceau dans la vraie installation du Shop.
- Ajouter les trois splashs à la liste des démarrages (tour de contrôle) avec leurs sons.

## Retours de Brichel (21 décembre, 23 h)

- **Validés :** le design de la cartouche Runes et celui du Sceau.
- **Splashs :** les scènes dessinées dans la salle de Bunny lui plaisent beaucoup moins que la première version ; elles sont retirées de la salle des splashs. Il ne garde qu'un splash, **Allumage du Cœur**, dans sa première version, avec Bunny, avec ses vrais assets, et plus d'élégance.

## Allumage du Cœur, nouvelle version (Prototypes)

- La base est la première version : quatre segments de laiton se referment en anneau, une ligne d'énergie part vers les bords, le nom en Michroma, les portes s'ouvrent sur la Station.
- **Cristal :** un vrai cristal Wenrexa (pack Crystal, dessiné à la main), choisi automatiquement pour être le plus proche de la couleur du thème. Il est d'abord éteint, bat deux fois, puis s'allume.
- **Éclat :** les versions grises de GlareFlare, teintées à la couleur du thème. Une étoile éclate sur le cristal, et une traînée horizontale suit la ligne d'énergie.
- **Fond :** l'horizon de planète du pack Espace, tout en bas comme un lever de soleil sous le nom. La version froide (esp-08) ou chaude (esp-06) dépend de la couleur du thème ; sur thème clair, il devient un ciel pâle.
- **Bunny :** le même Bunny que dans les splashs de la Station, aux couleurs du thème. Le cristal descend sous l'anneau comme un pendentif, Bunny apparaît dans sa lumière, endormi, puis ouvre les yeux.
- La séquence dure environ 4,5 secondes avant que les portes s'ouvrent. Un toucher la passe.
- Les assets restent hors de GitHub, seulement dans l'artefact Prototypes. Pour la vraie Station, ils iront dans les assets privés (stockage).

## Six splashs (21 décembre, 23 h 30)

Retour de Brichel sur l'Allumage du Cœur : pas assez fluide, et le cristal rend bizarre. Il demande 5 autres splashs.

- **Fluidité :** seuls le mouvement, l'échelle et la transparence sont animés. Plus aucun flou, filtre ou lueur calculés pendant l'animation : les lueurs sont des dégradés prêts à l'avance, dont seule la transparence change.
- **Cristal :** retiré du splash. Il est remplacé par un point de lumière qui bat deux fois, puis éclate.
- **Les six scènes, dans les Prototypes :**
  - **Allumage du Cœur**, corrigé.
  - **Lever d'astre** : Bunny se lève derrière l'horizon d'une planète, en silhouette, et la traînée de lumière court sur l'horizon et l'allume.
  - **Constellation** : des étoiles se relient et dessinent Bunny.
  - **Nébuleuse** : on traverse des couches de nébuleuse jusqu'à Bunny.
  - **Le Sceau** : le sceau validé frappe, l'onde part, il s'efface sur Bunny.
  - **Runes** : la frise de la cartouche se grave en cercle autour de Bunny, puis le nom se grave.
- **Assets :** les éclats GlareFlare (versions grises, teintées à la couleur du thème), les fonds Espace (horizons et nébuleuses, version froide ou chaude selon le thème) et le Bunny des splashs de la Station.
- Chaque splash dure environ 4 secondes ; un toucher le passe ; les portes s'ouvrent sur la Station.

## Choix de Brichel et trois nouveaux splashs (21 décembre, 23 h 45)

- **Gardés :** Allumage du Cœur, Constellation, Nébuleuse.
- **Retirés :** Lever d'astre, Le Sceau, Runes.
- **Trois nouveaux**, pour explorer d'autres directions avec nos assets :
  - **Pixel** : la ville de nuit en sept couches de pixels monte par paliers. Bunny se compose en mosaïque, de plus en plus net, dans un cadre de jeu aux couleurs du thème. Le nom arrive en Silkscreen, avec un curseur qui clignote.
  - **Art déco** : noir et or. Un éventail de dix-sept rayons s'ouvre, des gradins et des cercles se tracent, Bunny doré paraît dans un médaillon, et un reflet passe sur le nom (Poiret One).
  - **Beauté fantasy** : inspirée des images envoyées par Brichel, qui ne servent que d'inspiration et ne vont jamais dans le produit. Une fente de lumière s'ouvre dans le noir sur une lumière ambrée. Des fils d'or tracent un halo et des arabesques autour de Bunny, des feuilles d'or flottent, et le nom s'écrit en Cormorant Garamond italique.

## Retour de Brichel (21 décembre, 23 h 48)

- **Pixel et Art déco** : trop moches, et l'Art déco ne fait pas Station Nexus. Les deux sont retirés des Prototypes.
- **Beauté fantasy** : ça passe, même si ça ne fait pas Station Nexus. On la garde pour l'instant.
- **À retenir pour les prochains splashs** : partir du langage de la Station (voir « Direction visuelle Nexus » et la mission), plutôt que de styles extérieurs. Cela veut dire :
  - des coins coupés, des crochets d'angle, un réticule et des graduations ;
  - des données (« // », N° de série, étiquettes espacées) et le grain argentique ;
  - le noir profond et le crème, avec une seule couleur qui claque ;
  - Bunny au pinceau, et une esthétique « élégant et futuriste, 2000 ans dans le futur ».

## Trois de plus (21 décembre, minuit)

- Brichel n'aime que le **début de la Beauté fantasy** : la fente de lumière qui s'ouvre dans le noir, puis les voiles qui s'écartent. Cette ouverture ne sert qu'à **un seul** splash, pas aux trois.
- **Refusés avant d'être faits** : la mise au point avec réticule (« moche »), la fiche d'arrivée et la console.
- **Les trois nouveaux** restent dans la famille de ce qui lui plaît : de la lumière dans l'espace, épurée, avec Bunny qui naît de la lumière.
  - **Fente** : l'ouverture de la Beauté fantasy, sur l'espace de la Station (horizon, halo, éclat GlareFlare).
  - **Aurore** : des voiles d'aurore glissent lentement dans un ciel étoilé, et Bunny apparaît dans leur lumière.
  - **Éclipse** : un astre sombre passe devant une couronne de lumière. À la totalité, un éclat jaillit sur le bord, puis l'astre s'efface sur Bunny.

## L'espace suit le thème (22 décembre, 0 h 40)

Remarque de Brichel : avec une autre couleur de thème, l'espace disparaissait, surtout dans l'Allumage du Cœur. Il demande d'utiliser les autres fonds spatiaux, qui ont d'autres couleurs et d'autres formes.

- **Gardés :** Allumage du Cœur, Constellation, Nébuleuse, Fente, Éclipse.
- **Retirés :** Aurore, et Beauté fantasy (l'idée lui plaît, mais les ornements autour de Bunny ne sont pas la bonne DA).
- **Le fond selon la couleur du thème.** Chaque splash a sa famille de fonds Espace, et on prend celui dont la teinte est la plus proche de la couleur du thème. Les teintes ont été mesurées sur chaque image.
  - Horizons (Allumage du Cœur) : 12 soleil orange, 06 doré, 05 et 08 bleus.
  - Nébuleuses (Nébuleuse, en trois couches ; Éclipse) : 13 rouge, 07 orange, 01 galaxie dorée, 02 violette, 03 bleue, 14 vert-bleu.
  - Astres (Constellation, Fente) : 15 planète brune, 09 et 10 bleus, 11 galaxie turquoise.
- **Ajustement de teinte :** au plus 45°, fixe et jamais animé, pour coller exactement à la couleur du thème. Il n'y en a pas pour un thème presque gris.
- **Thème clair :** une inversion qui garde les couleurs (une version « jour » de l'espace) au lieu du gris. On garde les nébuleuses, les planètes et leurs teintes.
- **L'espace plus présent :** moins assombri, et l'horizon du Cœur remonté.
- Le sélecteur des Prototypes propose neuf thèmes pour vérifier chaque cas : Nexus rouge, Or, Sakura, Améthyste, Forêt, Océan, Nuit bleue, Clair, Papier.

## Règle (22 décembre, 1 h 20)

**Un splash reste toujours un espace sombre, même sur un thème clair.** Brichel a trouvé la version « jour » horrible : il ne faut jamais aller vers ça. Sur un thème clair, le splash garde un fond sombre et du texte crème, et ne reprend que la couleur d'accent du thème.

## Intégré dans la Station (22 décembre, nuit)

Brichel a validé les prototypes ; tout est passé dans la vraie Station.

- **Cartouche Runes, partout.** La frise vit dans le Nexus Shop (bloc `/*FRISE*/`), seule source. Le générateur `tools/build_os_cartouches.py` la recopie dans `cartouches.js`, et Nexus OS l'affiche sur ses cartouches (bureau, dock, Toutes les applis, dossiers). Runes dans la couleur de l'artefact, construites sur une grille (fût, barres, coupe à 45°, parfois un point), plus de « brindilles ». Sous 100 px de large, la frise laisse place à un simple trait lumineux qui fait le tour.
- **Le Sceau Nexus.** À la fin d'une installation dans le Shop, la plaque aux coins coupés (crochets, « // ARTEFACT ACTIF », numéro, kanji lumineux, nom, code-barres, date) frappe le lecteur ; l'onde part et les runes de la cartouche s'allument toutes. Il remplace les anneaux et le tampon rouge.
- **Les splashs.** Les cinq splashs NX, Sakura et Nuancier sont dans la salle des splashs (rangée « La Station · NX ») et dans Paramètres › Démarrage. L'espace suit la teinte du thème et reste toujours sombre. On peut **supprimer un splash pour toujours** (confirmation dans la page) : il disparaît de la grille et du tirage.
- **« Nouveau » dans l'Atelier** (demande de Brichel, 22 déc.). Dans Toutes les applis, une cartouche qu'on vient d'installer porte l'étiquette « Nouveau » (couleur de l'artefact, coins coupés), passe en tête et se **matérialise une fois** à la première ouverture du panneau : un trait de lumière la balaie, elle apparaît du blanc vers ses couleurs. L'étiquette part dès qu'on ouvre l'appli, ou au bout de 7 jours.
