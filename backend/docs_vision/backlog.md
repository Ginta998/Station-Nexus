# Station Nexus — Backlog & idées

Document vivant. Mis à jour le 8 décembre 2026 (version 1.5.1, poussée sur la branche `manuscrit-livre`).

## 🧭 Cap : Nexus OS
Nexus OS n'est pas un éditeur de thème : c'est la technologie qui permettra à **n'importe quel créateur de monter sa propre Station**, de façon ultra simple et intuitive — avec un tuto, un guide, des modèles, des templates. L'admin d'abord, puis tous les créateurs. La Station, c'est le « Steam de l'art », pas une SaaS de plus.

## 🧭 Règles de travail
- Claude propose de lui-même des pistes d'amélioration. Résumé court avant chaque chantier.
- Depuis décembre : on pousse dès qu'une tâche est finie (branche `manuscrit-livre`). Claude peut créer et mettre à jour des artefacts sans demander.
- On reste sur Emergent pour l'instant. Emergent réécrit parfois l'historique de main : toujours repartir de github/main avant de pousser. **Emergent lit `memory/SECURITE.md` avant de toucher au backend.**
- Assets : utilisables commercialement (pas de « NC »), crédités. **Aucun asset fait par IA**.
- Arcade : pas de téléchargement de jeux du commerce ; consoles dessinées de façon originale.
- Alexandrie : un livre sous 2 000 mots est incomplet.
- Toujours de la texture et de la physicalité ; éviter les symboles religieux ; pas de kanji dans l'interface.
- Les pages de l'Atelier restent aux couleurs du thème de la Station : pas de décor imposé.
- Chaque nouvelle icône existe dans les 12 packs. **Jamais deux fois la même icône.**
- Police Kusanagi (logo) : jamais le fichier de police dans le dépôt public. Jamais de musique ni d'images de décors privés dans GitHub.
- Chaque modèle de thème Nexus OS a son album associé.
- **Artefacts** : chaque Artefact s'essaie pour de vrai ; chaque nouvelle appli a d'abord son propre artefact d'essai à valider.
- **Lisibilité d'abord** : contrastes solides, jamais de texte sur du flou, vérifié sur téléphone.
- Partout où l'on feuillette : un bouton « Revenir au début ».
- **Sécurité : la Station doit être un bunker.** Passe d'attaque à chaque version.

## ⏳ Reste à faire côté Brichel (bloquant)
- **Redéployer sur Emergent** (backend + frontend).
- **Activer la double clé** (Sécurité › 04, ou tour de contrôle › Sentinelle) avec ton téléphone ; garder les codes de secours.
- **Passer le dépôt GitHub en privé**, en gardant l'accès d'Emergent.
- **Valider les essais** : Kit de promotion, Gribouille du jour (artefacts à part).
- **Lire la Bible de l'Équipe Nexus** et réécrire ce qui ne te plaît pas (tour de contrôle › Équipe › atelier d'écriture).
- Musique : les clés R2 dans l'environnement Emergent.
- Champs légaux « À COMPLÉTER ».

## Prochains chantiers
- Intégrer Kit de promotion et Gribouille du jour après validation.
- Manuscrit lot 3 (fiches à portée, versions de scène, export EPUB/Word).
- Codex : formats pour l'artefact Carnet (lot 4). La Toile comme salle du Cinéma.
- Page Sécurité d'artiste (quand d'autres créateurs auront leur Station).

## Sécurité — fait / reste
- Fait : Sentinelle (pièges à niveaux, blocage sur décision), signature, sources cachées, 18+ et mineurs, limites anti-abus, portraits de l'Équipe protégés, double clé, journal, filigrane (invisible + visible), anti-aspiration, liens éphémères, bouclier du navigateur (en-têtes), tour de contrôle, suppression totale avec délai de grâce, garde anti-robot, registre des licences.
- Reste : bouclier complet des scripts (CSP stricte, d'abord en « Report-Only » une semaine) ; suppression totale : retirer aussi les fichiers lourds du stockage.

## 🌱 Idées pour plus tard
- **Pont avec le Tengoku Dōjō** : formation, ressources et bibliothèque côté Dōjō ; la Station pour créer et montrer.
- **Révéler les secrets de l'Équipe à des moments réels** : première œuvre publiée, centième lecteur, un an de Station.
- **Détente : podcasts.** **Paiement réel** des Artefacts (panier et codes promo prêts pour Stripe).
- **Carnet : timelapse du dessin en vidéo.** Artefact Éditeur immersif.
- Codex : narration à voix haute ; un son de page propre au verre.

### Encore ouvert
- **Collectors** : encore trop lisses. **Atelier** : changer de décor ; d'autres sons de clavier.
- **Nexus OS en packs / thèmes en kits** à choisir à la création d'une Station.
- **Orbitals** : monde façon sentai 80s.
- **Alexandrie** : livres sous 2 000 mots à compléter ; titres à paraître.
- **Arcade** : catalogue de jeux libres.
- **Plus tard** : sortir d'Emergent (Vercel/Netlify + Render/Railway + MongoDB Atlas + Cloudflare R2).

## ✅ Fait (récent)
- 08/12 · 1.5.2 → 1.6.4 : les quêtes (journal, récompenses, types en couleur, temporaires, éditeur dans la tour), les Effaceurs du Black Gate (incursions, débats, events, calendrier), la tour aux couleurs du Shop, la page Dev et la Vision dans la tour, la une du Nexus, la page Vision du Marketplace.
- 08/12 nuit · 1.5.1 : monde de l'Effacement (Bible), répliques sakuga, secrets, events croisés, voix multiples dans la bulle, tour › Équipe.
- 08/12 · 1.5.0 : tour de contrôle, double clé, journal, filigrane, anti-aspiration, liens éphémères, bouclier.
- 08/12 · 1.4.23 → 1.4.38 : publication unifiée, Manuscrit ↔ Drive, défenses (Sentinelle…), l'Équipe Nexus remplace Bunny.
- 07/12 · 1.4.0 → 1.4.6 : Manuscrit (lot 1), Codex, Cockpit, Carnets.
- Avant : Nexus Arcade, Nexus OS, Alexandrie, jaquettes, portraits, packs d'icônes…


## Décidé le 8 décembre 2026 (soir)
- **Une plateforme qui héberge toutes les Stations** (comme Steam), avec un compte unique qui sert de passeport : le voyage d'une Station à l'autre en un clic, les visas reconnus partout.
- **Stockage local au choix** : un réglage « Mon Atelier reste sur cet appareil » pour le travail en cours (brouillons, carnets, manuscrits), avec une sauvegarde en fichier ; ce qui est publié reste en ligne.
- **Chiffrement de bout en bout**, à régler dans Sécurité : les données en ligne chiffrées avec une clé que seul l'artiste possède.
- **Le Marketplace comme une bibliothèque Steam** : les artistes qu'on suit, leurs nouveautés bien visibles ; on entre dans leur Station en visiteur.
