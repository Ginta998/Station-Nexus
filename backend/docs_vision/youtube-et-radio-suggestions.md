# YouTube et Radio : ne plus chercher à l'aveugle (22 décembre)

Demande de Brichel : avoir des suggestions à côté d'une vidéo (même créateur, ou d'autres), pareil pour la Radio, et retrouver ses abonnements.

## Ce qui est fait

- **Navigateur › YouTube** : un accueil avec les nouveautés des chaînes suivies et les vidéos déjà regardées. On y va en touchant « YouTube » dans le Navigateur, ou par le signet.
- **À côté d'une vidéo** : « De la même chaîne », puis « Dans le même esprit ». Sur téléphone, la vidéo reste en haut pendant qu'on parcourt la suite.
- **Suivre** une chaîne : depuis une vidéo, depuis la page de la chaîne, ou avec son lien ou son @nom dans « Mes chaînes ». Aucun compte Google nécessaire.
- **Retrouver mes abonnements YouTube** : lecture seule, mise à jour chaque jour. Débrancher efface tout ce qui vient de Google ; les chaînes suivies à la main restent.
- **Radio** : « Du même artiste » et « Dans la même ambiance » sous le titre en cours. Un titre lancé seul est suivi d'un autre (réglable, juste en dessous). Les playlists ne changent pas.

## Ce que YouTube ne permet pas

- Ses recommandations personnelles ne sont pas partagées. Les vidéos liées ne le sont plus depuis août 2023. « Dans le même esprit » est notre choix : les chaînes suivies d'abord, puis une recherche sur le sujet, puis ce qui marche en France dans la même catégorie. Jamais plus de deux vidéos d'une même personne.
- Une vidéo reste toujours visible pendant qu'elle joue.

## Ce que Brichel doit faire (une fois)

1. Sur console.cloud.google.com, dans le projet Google de la Station : activer **YouTube Data API v3**.
2. Créer une **clé d'API**, limitée à YouTube Data API v3. La mettre dans Emergent, variable **YOUTUBE_API_KEY**. Jamais dans une discussion, jamais dans GitHub.
3. Pour les abonnements : dans l'identifiant OAuth du projet (celui de l'Agenda, GOOGLE_CLIENT_ID et GOOGLE_CLIENT_SECRET), ajouter l'adresse de retour **https://stationexus.store/api/yt/callback**. Dans l'écran de consentement, ajouter le droit **youtube.readonly**, et son adresse dans les utilisateurs de test.
4. Avant d'ouvrir à tous les artistes : demander la validation de Google. En mode test, Google limite le nombre de comptes et demande de rebrancher régulièrement.

Sans la clé, la recherche garde l'ancienne méthode (lecture de la page, fragile et hors des règles de YouTube), et les suggestions sont réduites. La clé la remplace partout, dès qu'elle est là.

## Le budget

100 recherches par jour pour toute la plateforme. Par Station : 30 pour l'artiste, 8 suggestions automatiques, 8 pour ses visiteurs. Une même recherche sert trois jours. Les nouveautés passent par le flux public des chaînes, sans rien coûter. On peut demander plus à Google quand la Station grandira.

## Les fichiers

`backend/youtube_api.py` ; `nexusos/YouTube.js` et `youtube.css` ; `Navigateur.js`, `Radio.js`, `RadioNexus.js`. Contrôles : section 43 de `tools/securite/attaque.py`.
