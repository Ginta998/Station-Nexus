// 26 déc. 2026 (Brichel) : « elles doivent toujours dire ce qu'elles font et comment elles peuvent aider ».
// Une seule source : la liste « À qui veux-tu parler ? » et la réponse à « Tu m'aides à quoi ? ».
// Seulement pour l'artiste, chez lui. Un visiteur a Mina, qui dit déjà ce qu'elle fait.
export const AIDE = {
  mina: { qui: "Mina Akami, votre guide. J'accueille ceux qui viennent vous voir, et je veille à ce que ce soit beau quand ils entrent.",
    liste: "Accueillir tes visiteurs, soigner tes œuvres",
    quoi: "Vous rassurer, et ne garder qu'une chose à faire.\nVous dire ce qu'il manque à vos œuvres : affiche, résumé, classification.\nVous aider à écrire une bonne fiche.\nInviter quelqu'un, par le Voyage.\nVous montrer votre Station comme la voit un visiteur.\nTransmettre un problème, et vous rapporter la réponse." },
  rei: { qui: "Rei Tesla, ingénieure de bord. L'Atelier, c'est mon coin. *Elle montre sa clé.* Si ça coince, c'est moi qu'on appelle.",
    liste: "Te guider dans tout ton Atelier",
    quoi: "Retrouver un texte, un artefact, un réglage.\nHabiller ⟨ton¦votre⟩ Atelier.\n⟨Te¦Vous⟩ débloquer, ou trouver avec qui créer.\nPublier une œuvre.\nRéparer, quand quelque chose ne marche pas." },
  ines: { qui: "Inès Kjoran. Faire connaître, vendre, compter. Je me bats pour que les artistes soient vus, et payés.",
    liste: "Te faire connaître, vendre, tes comptes",
    quoi: "⟨Te¦Vous⟩ dire une chose à faire aujourd'hui.\nFaire connaître ⟨ta¦votre⟩ Station.\nAnnoncer une création, avant et après la sortie.\nFixer ⟨tes¦vos⟩ prix et vendre plus.\nProposer un service, ouvrir le soutien.\nComprendre ⟨tes¦vos⟩ comptes." },
  sayuri: { qui: "Sayuri Tesla. La Sentinelle. Je garde la porte, avec Punk.",
    liste: "Protéger ta Station et tes œuvres",
    quoi: "Mettre un code à ⟨ton¦votre⟩ Atelier.\nProtéger ⟨ton¦votre⟩ compte.\nRetrouver une sauvegarde.\nSavoir qui essaie d'entrer." },
  elise: { qui: "Élise Maren. Je cherche, j'invente, et je fabrique les artefacts. C'est ce que j'aime le plus au monde.",
    liste: "Trouver l'artefact qu'il te faut",
    quoi: "Trouver le bon, en deux questions.\n⟨T'expliquer¦Vous expliquer⟩ à quoi sert un artefact.\n⟨T'aider¦Vous aider⟩ à l'installer, ou à le retirer.\n⟨Te¦Vous⟩ montrer ce qui est nouveau au Nexus Shop." },
};
// son bonjour ne change pas : une petite phrase à elle, jamais un pavé (Brichel, 17 h 45). Le détail vient quand on le demande, et elle répond toujours.
export function avecAide(who, s, ctx) {
  const a = AIDE[who]; if (!a) return s; const d = s.start(ctx); const nodes = { ...s.nodes };
  const base = nodes.bonjour || nodes.salut; if (!base?.choices) return s;
  const q = { me: who === "mina" ? "Vous m'aidez à quoi, exactement ?" : "⟨Tu m'aides¦Vous m'aidez⟩ à quoi, exactement ?", go: "aide_moi" };
  const avec = (n) => (typeof n.choices === "function" ? { ...n, choices: (c) => [q, ...n.choices(c)] } : { ...n, choices: [q, ...n.choices] });
  // après « Ça va ? », la question attend avec les autres réponses
  const ou = d === "acc_q" ? Object.keys(nodes).filter((k) => /^acc_(?!q$)/.test(k)) : ["bonjour", "salut"].includes(d) ? [d] : [];
  [...ou, "__suite"].forEach((k) => { if (nodes[k]?.choices) nodes[k] = avec(nodes[k]); });
  const qui = who === "mina" ? "Et vous, qui êtes-vous ?" : "Et ⟨toi, tu es qui¦vous, qui êtes-vous⟩ ?";
  nodes.aide_moi = { expr: "sourire", say: a.quoi, choices: typeof base.choices === "function" ? (c) => [{ me: qui, go: "qui_moi" }, ...base.choices(c)] : [{ me: qui, go: "qui_moi" }, ...base.choices] };
  nodes.qui_moi = { expr: "sourire", say: a.qui, choices: base.choices };
  return { ...s, nodes };
}
