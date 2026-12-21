# Gestes fluides au téléphone — les règles (20 décembre)

Brichel : « on va faire en sorte que ce soit le plus fluide possible sur tous les gestes sur téléphone ».
Chaque geste a été mesuré, processeur ralenti quatre fois (téléphone moyen). Voici ce qui freinait, et les règles à garder.

## Ce qui a été corrigé

| Geste | Avant | Après | Cause |
|---|---|---|---|
| Tiroir des applis (monter) | 25 images lentes, 740 éléments recalculés par image | 2 à 4 images lentes, 86 éléments | règles CSS qui lisent l'attribut `style` ; variables posées sur le conteneur |
| Retour par le bord gauche | 11 images lentes, 1 622 éléments par image | 1 image lente | variable `--nx-retour` posée sur `<html>` |
| Cadran du Focus | 675 ms de recalcul | 103 ms | règles `:has()` sur `html`/`body` |
| Rayon d'Alexandrie | pire image 750 ms | 17 à 33 ms | reflet doré posé sur `<html>`, au gyroscope en continu |
| Rayon du Cinéma | 417 ms | 17 ms | idem |
| Drive | 350 ms | 17 ms | idem |
| Bureau au repos | tout Nexus OS redessiné chaque seconde | un rendu en 6 s | l'heure de la barre du haut |

Nouveau aussi : l'appli ouverte suit le doigt (retour par le bord, remontée vers le bureau) et revient si on lâche trop tôt ;
un glissé sur un rayon n'ouvre plus le menu de l'appui long.

## Les règles à garder

1. **Ne jamais écrire de variable CSS ou de style sur `<html>` ou `<body>` pendant un geste ou une animation.**
   Ça recalcule toute la page. Écrire sur l'élément qui bouge (transform en ligne, une fois par image avec requestAnimationFrame).
2. **Pas de sélecteur qui lit l'attribut `style`** (`[style]`, `[style*="…"]`, `:not([style*="url"])`).
   Chaque style en ligne modifié, n'importe où, fait revérifier la page. Poser une classe dans le code (ex. `sans-img`).
   Les panneaux de la Station (`[style*="background: var(--bg-secondary)"]`) vivent dans `components/nexus/panneauxStyle.js`,
   ajoutés seulement hors de l'Atelier par `ThemeRuntime.js`.
3. **Pas de `[class*="…"]` avant un espace** (`.a[class*="x-"] .b`) : chaque changement de classe revérifie tous les boutons et images dessous.
4. **Pas de `html:has(…)` / `body:has(…)` suivi d'un sélecteur large** (`*`, `button`, `img`) : poser une classe sur `<html>`
   depuis le composant (`nxos-actif`, `ax-reading`, `msx-livre-ouvert`).
5. **Un minuteur ne doit pas redessiner un gros composant.** Ce qui bat (horloge, compte à rebours) vit dans son propre petit composant (`Montre`).
6. **`touchmove` non passif seulement là où un geste le demande** (bureau, tiroir, dock), jamais sur `window` : sinon tout défilement attend le JavaScript.
7. **Lire toutes les positions, puis écrire** (jamais `getBoundingClientRect` entre deux écritures de style).
8. **L'appui long s'annule si l'élément a bougé à l'écran** (la liste défile sous le doigt), pas seulement si le doigt bouge.
9. Les longues listes au téléphone : `content-visibility:auto` sur les rangées (Alexandrie, Vidéothèque, sections du Nexus Shop).
10. **Les animations décoratives en boucle se mettent en pause pendant le défilement** (index.html, Shop, Marketplace) : `document.getAnimations()`,
    `pause()` puis `play()` 0,24 s après l'arrêt du doigt. Pas de classe sur la page (une classe sur `<html>` recalculerait tout).
11. **Rien de lourd pendant un fondu** : ce qui attend la fin d'un splash (étiquettes dessinées, alertes) se fait quand le navigateur est libre,
    et le gros recalcul de la page se fait sous un écran encore opaque.
12. **Un minuteur lit l'état du moment** (une référence), jamais une valeur figée au montage.

## Comment mesurer
Les scripts de test simulent des gestes au doigt (CDP `Input.dispatchTouchEvent`), processeur ralenti ×4, et comptent les images de plus de 25 ms ;
le traçage (`devtools.timeline` + `invalidationTracking`) montre combien d'éléments sont recalculés et pourquoi.
