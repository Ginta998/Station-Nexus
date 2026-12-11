// Rei dans la page d'une œuvre : elle t'emmène tout de suite au bon réglage (comme dans l'Atelier). Pas d'IA, une conversation écrite.
// ctx : { t (titre), texte (œuvre écrite : le Manuscrit), brouillon }
const tt = (c) => (c.t ? `« ${c.t} »` : "cette œuvre");
export const REI_OEUVRE = {
  id: "rei_oeuvre",
  start: () => "bonjour",
  nodes: {
    bonjour: { expr: "heureuse",
      say: (c) => [`On touche à quoi sur ${tt(c)} ? *Elle fait tourner sa clé.*`, `*frappe deux coups sur le cadre* ${tt(c)}. Dis-moi ce qu'on règle, je t'y emmène.`, `Je connais chaque vis de ${tt(c)}. Par où on passe ?`],
      choices: [
        { me: (c) => (c.texte ? "Le texte, les chapitres." : "Le contenu."), act: (c) => (c.texte ? "manuscrit" : "sub:content"), go: "hop" },
        { me: "La sortie : date, prix, qui peut l'ouvrir.", act: "sub:publish", go: "hop" },
        { me: "L'objet.", act: (c) => (c.texte ? "manuscrit" : "sub:objet"), go: "hop" },
        { me: "La vitrine : l'affiche, le monde, la classification…", go: "vitrine" },
        { me: "Autre chose…", go: "plus" },
      ] },
    vitrine: { expr: "sourire", say: "La vitrine, c'est ce que voit le visiteur. Quoi exactement ?",
      choices: [
        { me: "L'affiche, le titre, l'accroche.", act: "sub:id", go: "hop" },
        { me: "Le monde de la fiche.", act: "sub:world", go: "hop" },
        { me: "La classification (l'âge).", act: "sub:credits#rl-classif", go: "hop" },
        { me: "La musique d'ambiance.", act: "sub:sound", go: "hop" },
        { me: "Les crédits.", act: "sub:credits", go: "hop" },
      ] },
    plus: { expr: "neutre", say: "Je t'écoute.",
      choices: [
        { me: "La mettre en ligne.", act: "etat:ligne", go: "ligne", if: (c) => c.brouillon },
        { me: "La repasser en brouillon.", act: "etat:brouillon", go: "brouillon", if: (c) => !c.brouillon },
        { me: "Le journal de bord.", act: "sub:journal", go: "hop" },
        { me: "Les images et les vidéos.", act: "sub:media", go: "hop" },
        { me: "Explique-moi cette page.", go: "guide" },
      ] },
    hop: { expr: "heureuse", say: ["Hop. C'est là.", "Voilà. Je reste à côté.", "*ouvre le panneau* À toi."], next: null },
    ligne: { expr: "heureuse", say: "Elle est sur ta Station. *Elle lève le pouce.*", next: null },
    brouillon: { expr: "neutre", say: "Rangée en brouillon. Plus personne ne la voit, sauf toi.", next: null },
    guide: { expr: "sourire", say: "En haut, sa carte : l'affiche, le titre, et l'interrupteur Brouillon / Sur ma Station. Dessous, quatre tuiles dans l'ordre du chemin : le contenu, la sortie, l'objet, la vitrine. Chaque tuile ouvre un seul écran.", next: "guide2" },
    guide2: { expr: "neutre", say: (c) => (c.texte ? "Ton œuvre est écrite : son texte et sa reliure vivent dans le Manuscrit. Ici, tu règles le reste. Et tout s'enregistre tout seul, sauf si tu préfères le bouton (le « … » en haut)." : "Tout s'enregistre tout seul, sauf si tu préfères le bouton (le « … » en haut). Et si tu cherches un réglage, appelle-moi."), next: null },
  },
};
