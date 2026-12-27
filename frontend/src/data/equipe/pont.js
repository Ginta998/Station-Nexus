// Parler à l'Équipe depuis le Pont de l'Atelier : chacune répond sur ce qu'elle fait.
// Rei est là, en direct ; les autres répondent à l'oreillette depuis leur poste.
// Le créateur de la Station est « Capitaine » ; quelqu'un qui a sa propre Station est appelé par son pseudo.
// Mina vouvoie toujours.
import { INES_CREATEUR } from "@/data/equipe/ines";
import { sayuriPont } from "@/data/equipe/defenses";
const Q = {
  rei: (n) => ({
    salut: `*essuie ses mains sur sa combinaison* Je suis là${n ? ", " + n : ""}. Dis-moi.`,
    q: [], // « Où est… ? », « Je bloque », habiller, réparer : data/equipe/agir.js
  }),
  elise: (n) => ({
    salut: `Élise, à l'établi. Prends ton temps${n ? ", " + n : ""}, je t'écoute.`,
    q: [["Emmène-moi au Shop.", "Viens. Rien ne presse, je garde tout au chaud.", ["J'y vais.", "nav:/shop"]],
      ["Comment installer un artefact ?", "Tu l'obtiens au Nexus Shop, je l'installe dans ton Atelier, Rei vérifie qu'il tourne. Ensuite il t'attend dans ton menu."],
      ["Je peux en retirer un ?", "Bien sûr. Clic droit sur l'artefact au Shop, « Retirer de mon Atelier ». Tes données restent, si tu changes d'avis."],
      ["Tu tiens un carnet ?", "Toujours. Chaque essai, chaque chose qui marche, la date où on l'a validée. Comme ça, rien ne se perd."]],
  }),
  mina: (n) => ({
    salut: `Mina, à l'accueil. Que puis-je pour vous${n ? ", " + n : ""} ?`,
    q: [["Comment les visiteurs voient ma Station ?", "Comme une maison où l'on entre. Passez en mode spectateur, dans le menu : vous verrez exactement ce qu'ils voient."],
      ["Comment inviter quelqu'un ?", "Par le Voyage, dans la barre. Vous choisissez ce que la personne peut voir, pour combien de temps, et vous envoyez le lien. Je l'accueille à l'arrivée.", ["Emmenez-moi au Voyage.", "nav:/voyage"]],
      ["Qu'est-ce qui manque avant de publier ?", "Une affiche nette, deux lignes de résumé, une classification. Avec ça, on a envie d'entrer. Sans, on passe devant."],
      ["Comment accueillir un nouvel artiste ?", "Par son prénom, et une œuvre à lui montrer tout de suite. On reste pour ce qu'on voit, pas pour ce qu'on nous explique."],
      ["Pourquoi vous me vouvoyez ?", "Parce que je vous respecte. Et parce que ça vous fait sourire à chaque fois."]],
  }),
};
export function scriptPont(who, nom) {
  if (who === "ines") return INES_CREATEUR; // une seule Inès, dans la Station comme dans l'Atelier
  if (who === "sayuri") return sayuriPont(nom);
  const d = (Q[who] || Q.rei)(nom); const nodes = {};
  const menu = (i0) => [...d.q.map(([me], i) => ({ me, go: "r" + i })).filter((_, i) => i !== i0), { me: "Merci, c'est tout", go: null }];
  nodes.salut = { expr: "sourire", say: d.salut, choices: menu(-1) };
  d.q.forEach(([, rep, aller], i) => { nodes["r" + i] = { expr: "neutre", say: rep, choices: [...(aller ? [{ me: aller[0], act: aller[1], go: null }] : []), ...menu(i)] }; });
  return { id: "pont_" + who, start: () => "salut", nodes };
}
