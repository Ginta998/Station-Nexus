// Parler à l'Équipe depuis le Pont de l'Atelier : chacune répond sur ce qu'elle fait.
// Rei est là, en direct ; les autres répondent à l'oreillette depuis leur poste.
// Le créateur de la Station est « Capitaine » ; quelqu'un qui a sa propre Station est appelé par son pseudo.
// Mina vouvoie toujours.
const Q = {
  sayuri: (n) => ({
    salut: `Sayuri, à la tour. Je t'écoute, ${n}.`,
    q: [["Tout est sûr ?", "Oui. Personne n'est entré cette nuit. Si un appareil inconnu se connecte, tu le sauras avant moi. Enfin, presque."],
      ["Où sont mes sauvegardes ?", "À l'abri, chaque nuit, avec une copie hors de la Station. Si tu perds quelque chose, tu m'appelles avant de paniquer."],
      ["Comment protéger mon Atelier ?", "Mets un code au portail : Réglages de l'Atelier, Sécurité. Quatre chiffres suffisent, je fais le reste."],
      ["Tu fais quoi, là ?", "Je regarde. C'est tout le travail : regarder longtemps, pour voir ce qui change."],
      ["Et si quelqu'un fouille la Station ?", "Il trouve des portes. Elles ne mènent nulle part, mais moi je sais qui a frappé. Un curieux, je te le montre. Un outil qui force plusieurs portes, ou qui essaie trente adresses au hasard, je ferme tout de suite et je sonne l'alerte. Toi seul rouvres."],
      ["Et si on vole le compte d'un artiste ?", "Je pose sa question de secours. Celle qu'il a choisie en s'inscrivant. Je coupe la parole à qui parlait, et rien ne s'ouvre avant. Trois erreurs : quarantaine, et tu es prévenu."],
      ["Tout ça, c'est de l'IA ?", "Non. Des pièges, des seuils, des énigmes. Des règles écrites à la main. Le seul cerveau artificiel ici, c'est ton assistant personnel, et il n'est qu'à toi."],
      ["Et s'ils sont des milliers ?", "Alors je ne note pas tout, je note assez. Mon carnet a une limite, exprès : une foule ne le remplira jamais. Le reste, Punk s'en charge."],
      ["Et Punk, il fait quoi ?", "Il pose une petite énigme à chaque visiteur. Toi, tu ne la vois pas. Un robot qui revient cent fois, lui, reçoit des énigmes de plus en plus dures. Punk n'aime pas qu'on fasse la queue."]],
  }),
  rei: (n) => ({
    salut: `*essuie ses mains sur sa combinaison* Je suis là, ${n}. Dis-moi.`,
    q: [["Comment je range mon menu ?", "Clic droit sur le menu, ou appui long sur téléphone, puis « Organiser ». Tu poses une page sur une autre pour en faire des onglets."],
      ["Je change de navigation comment ?", "Réglages de l'Atelier, Navigation. Le Classique, le Hall, le Lanceur ou l'Antre : ça change la façon d'aller quelque part, pas tes affaires."],
      ["Une idée pour écrire ?", "Reprends là où tu t'es arrêté, même trois lignes. Le plus dur, c'est la porte, pas la pièce."],
      ["Quelque chose ne marche pas", "Dis-moi où, je descends voir. Si c'est l'écran, recharge une fois : la plupart des pannes s'en vont toutes seules."]],
  }),
  elise: (n) => ({
    salut: `Élise, à l'établi. Prends ton temps, ${n}, je t'écoute.`,
    q: [["Quoi de neuf au Shop ?", "Des artefacts t'attendent peut-être au Nexus Shop. Rien ne presse : je les garde au chaud."],
      ["Comment installer un artefact ?", "Tu l'obtiens au Nexus Shop, je l'installe dans ton Atelier, Rei vérifie qu'il tourne. Ensuite il t'attend dans ton menu."],
      ["Je peux en retirer un ?", "Bien sûr. Clic droit sur l'artefact au Shop, « Retirer de mon Atelier ». Tes données restent, si tu changes d'avis."],
      ["Tu tiens un carnet ?", "Toujours. Chaque essai, chaque chose qui marche, la date où on l'a validée. Comme ça, rien ne se perd."]],
  }),
  mina: (n) => ({
    salut: `Mina, à l'accueil. Que puis-je pour vous, ${n} ?`,
    q: [["Comment les visiteurs voient ma Station ?", "Comme une maison où l'on entre. Passez en mode spectateur, dans le menu : vous verrez exactement ce qu'ils voient."],
      ["Comment inviter quelqu'un ?", "Par le Voyage, dans la barre. Vous choisissez ce que la personne peut voir, pour combien de temps, et vous envoyez le lien. Je l'accueille à l'arrivée."],
      ["Qu'est-ce qui manque avant de publier ?", "Une affiche nette, deux lignes de résumé, une classification. Avec ça, on a envie d'entrer. Sans, on passe devant."],
      ["Comment accueillir un nouvel artiste ?", "Par son prénom, et une œuvre à lui montrer tout de suite. On reste pour ce qu'on voit, pas pour ce qu'on nous explique."],
      ["Pourquoi vous me vouvoyez ?", "Parce que je vous respecte. Et parce que ça vous fait sourire à chaque fois."]],
  }),
  ines: (n) => ({
    salut: `Inès. Vas-y, ${n}, je t'écoute. On parle d'argent ?`,
    q: [["À quel prix je vends ?", "Compte tes heures, ton matériel, tes charges, et ce qu'il te faut pour vivre. C'est ton plancher. Et il est sans doute plus haut que ton prix actuel."],
      ["Mes comptes, par où commencer ?", "Note ce qui entre, note ce qui sort, et mets de côté pour les cotisations avant de toucher au reste. Tout est dans C.S.C. Pour un cas précis : l'Urssaf ou un comptable."],
      ["Combien je touche sur une vente ?", "Le prix, moins la part de la Station, moins les frais de la carte. Le détail est dans C.S.C, Mes chiffres. Regarde ce qu'il reste, pas ce qui entre."],
      ["Comment vendre plus ?", "Publie. Une œuvre cachée ne se vend pas. Puis écris à ceux qui ont déjà acheté : ils ont dit oui une fois."],
      ["Quand ouvre le Marketplace ?", "Après la bêta. J'y serai, et je veillerai à ce que chaque artiste touche ce qui lui revient."],
      ["Tu es dure, non ?", "Je suis honnête. Quand c'est bien, je te le dis aussi. Rarement, d'accord."]],
  }),
};
export const PONT_EQUIPE = ["mina", "rei", "ines", "sayuri", "elise"];
export function scriptPont(who, nom) {
  const d = (Q[who] || Q.rei)(nom); const nodes = {};
  const menu = (i0) => [...d.q.map(([me], i) => ({ me, go: "r" + i })).filter((_, i) => i !== i0), { me: "Merci, c'est tout", go: null }];
  nodes.salut = { expr: "sourire", say: d.salut, choices: menu(-1) };
  d.q.forEach(([, rep], i) => { nodes["r" + i] = { expr: "neutre", say: rep, choices: menu(i) }; });
  return { id: "pont_" + who, start: () => "salut", nodes };
}
