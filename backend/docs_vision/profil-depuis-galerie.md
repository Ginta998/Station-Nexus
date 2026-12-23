# En faire un profil (23 décembre)

Demande de Brichel : pouvoir créer un profil sans importer d'archive.

## Le parcours
- **Ma galerie** : ouvrir une collection, toucher « En faire un profil ». Ou choisir des images, puis « Un profil ».
- La Station lit les images et propose quatre fonds larges, un fond de téléphone et huit thèmes proches de la couleur dominante.
- Toucher un fond l'ouvre à part : mise en page, couleur, kanji, tourner l'image, retirer.
- « Créer le profil » : il arrive dans Habiller › Profils, avec un mur d'inspiration du même nom.

## Les trois mises en page
- **Découpé** : un personnage sur fond uni est découpé et posé sur un aplat, avec un grand kanji.
- **En volet** : l'image nette à droite, sa couleur en aplat à gauche.
- **Image seule** : pour les images déjà larges.

Couleur et kanji ne se répètent pas d'un fond à l'autre. Le kanji suit la couleur (rouge : flamme, bleu : ciel, vert : forêt…).

## Les règles
- Le dessin n'est jamais retouché : on découpe, on place, on tourne.
- Rien n'est mis en double dans la galerie : seuls les fonds composés sont envoyés sur le stockage.
- Un profil reste un habillage : l'appliquer ne déplace pas les widgets.

## Les profils de décembre
Dragon Ball Z, Naruto · Akatsuki, Naruto (revu), One Piece, Bleach, No Rules Just Punk, Héros. Aucune image en commun entre les profils. Livrés en archive privée, jamais dans GitHub. Une archive marque « hors » les images déjà données : elles servent au profil sans revenir dans la galerie.

## Où c'est
`frontend/src/lib/fondProfil.js` (lecture des couleurs, découpe, composition) et `frontend/src/components/atelier/nexusos/profilFabrique.js` (l'écran).

## Choisir en accordéon (23 décembre, 20 h)
Demande de Brichel : un choix plus stylé, où l'on voit bien les images. Dans Habiller, les profils et les thèmes sont des lames posées les unes sur les autres. À la souris, une lame s'ouvre en passant dessus ; au téléphone, en la touchant. Un deuxième toucher l'applique. Le même accordéon sert à choisir le thème dans « En faire un profil ». Une seule chose bouge : la place des lames (`nexusos/Accordeon.js`).

## Les fonds qui bougent (23 décembre, 22 h)
Demande de Brichel : ses affiches animées en image de profil, sans l'entrée. Une vidéo ajoutée à Ma galerie y entre avec son image fixe : c'est elle qu'on voit dans les vignettes, l'accordéon et les profils. En fond (ordinateur ou téléphone), la vidéo tourne par-dessus, sans son. Elle s'arrête en mode Calme, si l'appareil demande moins de mouvement, ou quand l'Atelier n'est plus visible. 20 Mo au plus. « En faire un profil » compose des images fixes : pour garder le mouvement, on pose la vidéo en fond, puis on enregistre le profil dans Habiller.
