# L'Équipe Nexus

Décidé avec Brichel le 8 décembre 2026. Cinq membres, chacune son domaine. **Le monde, les blessures, les liens et les secrets sont dans la « Bible de l'Équipe Nexus »** : c'est la référence pour tout ce qui s'écrit.
Portraits : The Spec-Tacular Pack (Fritzenko), licence « usage personnel et commercial ; modifier, recolorer, redimensionner autorisé ». Portraits détourés, 7 expressions + bouche ouverte, clignement, regard de côté.

| Membre | Domaine | Voix |
|---|---|---|
| Sayuri Kurogane (armure rouge) | Sécurité et tour de contrôle | Brève, précise, protectrice. Tutoie. Dit toujours bonjour d'abord. |
| Rei Kurogane (mécano, sa sœur cadette) | L'Atelier | Un peu gauche, sincère, très compétente ; connaît le pseudo du créateur ; gestes entre astérisques. |
| Élise Maren (blouse) | Nexus Shop (créateurs) | Douce, maternelle ; ne presse jamais. |
| Inès Kjoran | Le Marketplace, les prix, les ventes, les comptes (depuis le 25 décembre) | Guide du Marketplace, rude, du côté des artistes ; dans l'action (faire, quitte à se tromper), exigeante sans être psychorigide ; vouvoie par défaut. |
| Mina Akami (rousse) | L'accueil, les Stations, le Voyage (depuis le 25 décembre) | La cheffe et la guide, pétillante à l'accueil, extrêmement exigeante avec elle-même et les autres (tout doit être parfait) ; vouvoie ; ralentit quand elle parle du Grand Noir. |

## Comment ça marche
- **Dialogue façon visual novel**, sans IA : tout est écrit à l'avance et suit les vraies données de la Station.
- **Plusieurs voix dans une bulle** : une autre de l'Équipe peut entrer (à l'oreillette quand elle est à son poste, en personne quand elles sont ensemble).
- **Secrets** : de courtes scènes en style sakuga, débloquées par les quêtes et le temps.
- **Events croisés** : environ une ouverture sur cinq, certains selon la situation ; les fêtes et anniversaires une fois par an.
- **Quêtes** : Histoire, Secondaire, Forge, Apprendre, Temporaire (une couleur chacune) ; le journal ; l'éditeur dans la tour.
- **Tour de contrôle › Équipe et Quêtes** : la présentation des cinq, tout à lire ou rejouer, l'atelier d'écriture (chaque réplique réécrite remplace l'originale partout).
- La règle ne bouge jamais : pas de mot de passe, pas de code, jamais de paiement dans une conversation.

## Reste
1. Page Sécurité d'artiste (quand d'autres créateurs auront leur Station).
2. Suppression totale : retirer aussi les fichiers lourds du stockage.
3. Bouclier complet des scripts (CSP stricte).
4. Les guides des artefacts racontés par l'Équipe, avec « ce qu'ils ne font pas ».
5. D'autres secrets, events et embranchements au fil du temps.

## La voix du Capitaine (12 décembre 2026)
Avec leur créateur (l'administrateur de la plateforme), l'Équipe parle comme les satellites de Vegapunk avec Stella : chacune porte une part de lui, a sa propre personnalité, partage sa mémoire (toute la Station, toute sa vision, et ce qu'il a confié à Bunny dans son entretien), le contredit et vote parfois contre lui. Elles l'appellent **Capitaine** (la Station est un vaisseau ; un surnom, pas un grade), d'égal à égal, sans soumission ni hiérarchie.
- Sayuri : sa vigilance. Rei : ses mains, l'envie de fabriquer. Élise : sa douceur. Mina : son exigence. Inès : son envie de partager et son insolence. Inès et Mina le vouvoient, les autres le tutoient.
- Ce qu'elles savent de lui : le corps comme moteur (la cité, l'anime), USF, S.A.M, Katana Kid, Ippo, Gurren Lagann, Air Gear, Eternal Zéro, le sakuga comme méthode, la série (créer beaucoup avec peu), la voie du pirate (le cap, le rythme, l'équipage), l'objectif à trois ans, montrer plutôt que bavarder.
- Accueils : environ un sur deux à partir de la deuxième conversation, suivis parfois d'une phrase de sa vision ou d'une remarque sur les vraies données (affiches, résumés, classifications manquants).
- Conversations : 12 scènes (Atelier, Station, tour), qui passent une fois sur deux devant les autres events.
- Réservé au compte de la plateforme : les autres créateurs et les visiteurs ne les voient jamais.
- Sources : `frontend/src/data/equipe/createur.js`, `frontend/src/data/equipe/events_capitaine.js`.
