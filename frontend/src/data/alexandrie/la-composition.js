const book = {
  id: "la-composition", title: "La composition", sub: "Où va l'œil", room: "art", type: "apprentissage", cote: "AR-013", color: 15, emblem: "◫",
  about: "Pourquoi certaines images te saisissent en une seconde, et d'autres te laissent indifférent alors qu'elles sont bien dessinées ? Souvent, c'est la composition : la manière dont les formes, les lumières et les lignes sont rangées dans le cadre pour guider ton regard. Ce livre t'apprend à voir où va l'œil, et à le conduire, que tu dessines, que tu photographies, que tu filmes ou que tu montes une page.",
  links: [
    { label: "La Grande Vague de Kanagawa, de Hokusai", note: "Une leçon de composition en une seule estampe." },
    { label: "La Vocation de saint Matthieu, du Caravage", note: "La lumière comme flèche." },
    { label: "Les films d'Ozu et de Kubrick (dans cette bibliothèque)", note: "Deux manières opposées de composer un plan." },
    { label: "Framed Ink, de Marcos Mateu-Mestre", note: "Un manuel de composition pour la bande dessinée et le storyboard." },
  ],
  pics: ["commons:The Great Wave off Kanagawa", "commons:Caravaggio The Calling of Saint Matthew", "commons:Hiroshige Sudden Shower over Shin-Ohashi", "commons:Rule of thirds", "commons:Vermeer The Milkmaid", "commons:Hokusai Fuji Kajikazawa"],
  text: String.raw`
# Une seconde

Fais une expérience. La prochaine fois que tu vois une image qui te frappe, une affiche, une photo, une page de manga, un plan de film, ferme les yeux juste après l'avoir regardée. Puis demande-toi : qu'est-ce que j'ai vu en premier ? Et ensuite ? Et après ?

@art 1

Ton œil n'a pas regardé l'image au hasard. Il a été conduit. Il s'est posé d'abord à un endroit précis, souvent un visage ou une tache de lumière. Puis il a suivi un chemin, d'un élément à l'autre, presque sans que tu t'en rendes compte. Ce chemin, quelqu'un l'a tracé pour toi. C'est cela, la composition : l'art de ranger les éléments d'une image pour décider où va l'œil, dans quel ordre, et ce qu'il ressent en chemin.

Ce livre va t'apprendre les outils principaux. Pas des règles à suivre aveuglément : des outils qu'on peut utiliser, combiner, et même casser exprès.

# Le point focal

Toute image forte a un endroit où l'œil se pose en premier. On l'appelle le point focal. Ce n'est pas forcément au centre. Mais il y en a presque toujours un, et quand il n'y en a pas, l'image semble confuse, molle, sans direction.

@art g 2

Comment l'œil choisit-il ce point ? Il est attiré, dans l'ordre, par plusieurs choses. Le contraste, d'abord : l'endroit où le plus clair touche le plus sombre. Puis les visages, et surtout les yeux : nous sommes programmés pour chercher des visages. Puis la couleur la plus vive, la plus saturée, ou celle qui diffère des autres. Puis la netteté : un élément net au milieu du flou. Puis ce qui est isolé : une forme seule dans un espace vide. Puis ce qui est différent : un personnage debout parmi des gens assis, un objet rouge parmi des objets gris.

!! À RETENIR :: Pour créer un point focal, place à cet endroit le contraste le plus fort de l'image. Ailleurs, adoucis.

Le Caravage l'avait compris mieux que personne. Dans ses tableaux, presque tout est noir. La lumière tombe sur un visage, une main, et ton œil y va immédiatement. Il n'a pas le choix.

# Les valeurs

Avant même la couleur, une image est faite de valeurs : des clairs, des gris, des sombres. Si tu transformes une image en noir et blanc, puis que tu plisses les yeux jusqu'à ne plus voir les détails, il reste des grandes taches claires et sombres. C'est le squelette de l'image.

@art g 5

Une bonne composition a souvent une structure de valeurs simple : trois ou quatre grandes masses, pas plus. Par exemple, un fond sombre, un personnage moyen, une tache de lumière sur le visage. Ou l'inverse : un fond clair, une silhouette noire. Les Japonais ont un mot pour cette étude des masses claires et sombres : notan. Les grands illustrateurs commencent souvent par de petites esquisses de la taille d'un timbre, en deux ou trois valeurs, pour trouver la composition avant de dessiner le moindre détail.

Si ton image ne fonctionne pas, regarde-la en noir et blanc, en plissant les yeux. Souvent, le problème est là : trop de petites taches, pas de grande masse, pas de contraste à l'endroit important.

# Les tiers

Tu as peut-être entendu parler de la règle des tiers. Divise ton cadre en trois parts égales, horizontalement et verticalement, avec deux lignes de chaque côté. Tu obtiens une grille de neuf cases, et quatre points d'intersection. Placer l'élément important sur l'une de ces lignes, ou près de l'un de ces points, donne souvent une image plus vivante que de le placer au centre.

@art g 4

Pourquoi ? Parce qu'un élément au centre parfait est stable, immobile, figé. Un élément décentré crée une tension, un déséquilibre qui fait bouger l'œil. L'horizon placé au tiers inférieur donne de l'importance au ciel. Placé au tiers supérieur, il donne de l'importance à la terre.

Mais attention : ce n'est pas une loi. C'est une aide pour débuter. Beaucoup d'images magnifiques placent leur sujet au centre exact, quand on veut de la solennité, de la symétrie, de l'étrangeté. Kubrick adorait les plans parfaitement symétriques, avec un point de fuite au centre : des couloirs, des salles, des routes qui filent droit vers le fond. Cela donne une impression de contrôle, d'ordre, parfois d'angoisse.

Quant au fameux nombre d'or, souvent présenté comme le secret de toutes les belles compositions, il est beaucoup moins présent dans l'histoire de l'art qu'on ne le dit. Un autre livre de cette bibliothèque en parle.

# Les lignes

Ton œil suit les lignes. Toutes les lignes : une route, une rivière, un bras tendu, une épée, un regard, le bord d'un toit, une rangée d'arbres, un rayon de lumière. On les appelle des lignes directrices. Bien placées, elles conduisent l'œil vers le point focal.

@art g 3

Regarde le pont sous la pluie de Hiroshige : le pont traverse l'image en diagonale, et les centaines de traits de pluie, tous obliques, poussent l'œil dans le même sens. Regarde le Caravage : le bras tendu, le rayon de lumière, tout pointe vers le personnage appelé.

Les lignes ont aussi un caractère. Les horizontales donnent le calme, le repos, la stabilité : un paysage, un horizon, un corps allongé. Les verticales donnent la force, l'élévation, la dignité, parfois la rigidité : des arbres, des tours, un personnage debout. Les diagonales donnent le mouvement, l'action, l'instabilité : quelque chose qui tombe, qui monte, qui court. Les courbes donnent la douceur, la fluidité, la sensualité, ou le tourbillon.

!! EXERCICE :: Prends une image que tu aimes et trace dessus, avec un calque ou un logiciel, toutes les lignes principales. Tu verras où elles convergent.

# La Grande Vague

Arrêtons-nous sur une image, pour voir tous ces outils ensemble : La Grande Vague de Kanagawa, de Hokusai, vers 1831.

@art 1

D'abord, la grande masse : la vague, immense, qui occupe toute la gauche et le haut de l'image, sombre et blanche, avec sa crête qui se recourbe en griffes d'écume. Elle forme une courbe énorme, comme une main qui va se refermer. Ensuite, le point focal, inattendu : tout petit, au centre bas de l'image, le mont Fuji, pointu, immobile, blanc et bleu. La courbe de la vague l'encadre, et un petit morceau de vague, au premier plan, reprend exactement sa forme triangulaire, comme un écho.

Puis il y a les barques, trois longues barques allongées, avec des pêcheurs couchés, qui forment des diagonales prises dans le mouvement. Leurs courbes répètent la courbe de la vague. Et il y a le vide : le ciel jaune pâle, à droite, qui laisse respirer l'image et équilibre la masse énorme de l'eau.

Il y a aussi une chose que les lecteurs japonais ressentent et que nous oublions : au Japon, on lit de droite à gauche. L'œil japonais entre dans l'image par le ciel calme, à droite, puis rencontre la vague qui arrive vers lui. L'œil occidental, qui lit de gauche à droite, entre directement dans la vague. La même image ne raconte pas tout à fait la même chose selon la direction de lecture.

# Le vide

Les débutants veulent souvent remplir. Chaque coin de l'image, chaque centimètre de la page. Mais le vide est un outil aussi important que le plein. On l'appelle l'espace négatif : la zone sans rien, autour du sujet.

@art g 6

Le vide fait respirer. Il isole le sujet et le rend plus fort. Il crée une émotion : la solitude d'un personnage minuscule dans un paysage immense, le calme d'un intérieur presque nu, l'attente d'une route déserte. Dans la peinture chinoise et japonaise, le vide est souvent la moitié de l'image. Un arbre, une montagne, un oiseau, et du papier blanc. L'imagination du spectateur remplit le reste.

Le vide a aussi une direction. Un personnage qui regarde vers la droite a besoin d'espace devant lui, à droite, pour respirer. S'il est collé au bord droit du cadre, il semble coincé, bloqué, mal à l'aise. Parfois, c'est exactement l'effet voulu.

# L'équilibre

Une image a un poids. Une grande masse sombre pèse lourd. Une petite tache vive aussi, parce qu'elle attire l'œil. Une composition équilibrée répartit ces poids de façon à ce que l'image ne semble pas basculer. Pas forcément de façon symétrique : une grande masse d'un côté peut être équilibrée par une petite tache très contrastée de l'autre, comme sur une balance où un petit poids loin du centre équilibre un gros poids près du centre.

@art g 5

Vermeer était un maître de cet équilibre silencieux. Dans La Laitière, une femme verse du lait près d'une fenêtre. La lumière vient de la gauche. Le pain, la cruche, le panier, la nappe bleue, le mur blanc, la tache jaune du vêtement : tout est placé avec une justesse qui donne une impression de calme absolu. Rien ne bouge, sauf le filet de lait.

Parfois, on cherche au contraire le déséquilibre : pour l'angoisse, l'action, la chute. Un cadre penché, une masse trop lourde d'un côté, un personnage au bord du cadre. Les cinéastes l'utilisent dans les scènes de tension. L'important est que ce soit un choix.

# La profondeur

Une image est plate. Pour y créer de la profondeur, on utilise plusieurs plans : un premier plan, un plan moyen, un arrière-plan.

@art g 6

Un élément au premier plan, souvent sombre, souvent coupé par le bord du cadre, une branche, un mur, une épaule, donne l'impression qu'on regarde à travers, qu'on est dans la scène. Hiroshige adorait cela : une branche de prunier énorme devant un jardin minuscule. Le plan moyen accueille souvent le sujet. L'arrière-plan, plus pâle et moins contrasté, comme noyé dans l'air, donne la distance. C'est ce qu'on appelle la perspective atmosphérique : plus c'est loin, plus c'est clair et bleuté.

Les recouvrements aussi créent la profondeur : une forme devant une autre, une montagne devant une autre montagne. Et la taille : ce qui est petit semble loin.

# La page et le plan

Tout ce qu'on vient de voir vaut pour une image seule. Mais si tu fais de la bande dessinée, du storyboard, du cinéma, tu composes aussi dans le temps : une case après l'autre, un plan après l'autre.

@art g 3

En bande dessinée, la page entière est une composition. L'œil la parcourt dans un sens, de haut en bas et dans le sens de la lecture. Une case plus grande attire l'attention, ralentit le temps. Une série de petites cases accélère. Une case sans bordure ouvre l'espace. Une case qui déborde sur les autres crée un choc. Et dans chaque case, tu peux placer le regard du personnage, la direction d'un mouvement, une ligne, pour pousser l'œil vers la case suivante.

Au cinéma, Ozu posait sa caméra bas, fixe, et composait chaque plan comme une estampe, avec des verticales de portes et des horizontales de tatamis. Kubrick construisait des symétries parfaites. Wong Kar-wai cadrait ses personnages coincés dans les bords, à travers des portes, des vitres, des couloirs, pour montrer leur solitude. Trois manières de composer, trois émotions différentes.

# Exercices

Voici une série d'exercices pour entraîner ton œil.

@art g 4

Premier exercice : les vignettes. Avant ta prochaine image, fais six petites esquisses de la taille d'un timbre, en trois valeurs seulement : blanc, gris, noir. Essaie six compositions différentes du même sujet. Choisis la plus forte. Ne dessine les détails qu'ensuite.

Deuxième exercice : l'analyse. Prends cinq images que tu admires, d'artistes différents. Pour chacune, réponds à quatre questions : où est le point focal ? Quelles sont les lignes principales ? Où est le vide ? Quelles sont les grandes masses de valeurs ?

Troisième exercice : le recadrage. Prends une de tes photos ou un de tes dessins, et recadre-le de dix façons différentes. Plus serré, plus large, décentré, penché, vertical, horizontal. Observe comment l'émotion change à chaque fois.

Quatrième exercice : casse une règle exprès. Fais une image avec le sujet au centre parfait. Puis une avec un personnage collé au bord, le regard vers l'extérieur du cadre. Puis une avec presque tout le cadre vide. Demande-toi ce que chacune raconte.

Dernier exercice, le plus important : regarde. Les affiches dans la rue, les plans des films, les pages des mangas, les tableaux des musées. Chaque fois, ferme les yeux une seconde et demande-toi où ton œil est allé, et pourquoi. Au bout de quelques semaines, tu ne verras plus jamais les images de la même façon.
`,
};
export default book;
