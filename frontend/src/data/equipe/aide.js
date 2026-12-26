// 26 déc. 2026 (Brichel) : « elles doivent toujours dire ce qu'elles font et comment elles peuvent aider ».
// Une seule source : la liste « À qui veux-tu parler ? », la phrase dite à chaque bonjour, et le détail (« Tu m'aides à quoi ? »).
// Seulement pour l'artiste, chez lui. Un visiteur a Mina, qui dit déjà ce qu'elle fait.
export const AIDE = {
  mina: { liste: "Accueillir tes visiteurs, soigner tes œuvres", dit: "Je vous aide à accueillir vos visiteurs et à bien présenter vos œuvres.",
    quoi: "Voici ce que je fais pour vous.\nVous dire ce qu'il manque à vos œuvres : affiche, résumé, classification.\nVous aider à écrire une bonne fiche.\nInviter quelqu'un, par le Voyage.\nVous montrer votre Station comme la voit un visiteur." },
  rei: { liste: "Créer, ranger, publier", dit: "Je ⟨t'aide¦vous aide⟩ à créer, à ranger et à publier.",
    quoi: "Voilà ce que je sais faire.\nTrouver où aller dans l'Atelier.\nDémarrer, ou ⟨te¦vous⟩ débloquer avec une idée.\nRanger ⟨tes¦vos⟩ fichiers et ⟨tes¦vos⟩ idées.\nPublier une œuvre.\nRéparer, quand quelque chose ne marche pas." },
  ines: { liste: "Te faire connaître, vendre, tes comptes", dit: "Je ⟨t'aide¦vous aide⟩ à faire connaître ⟨ta¦votre⟩ Station, à vendre, et à tenir ⟨tes¦vos⟩ comptes.",
    quoi: "Le marketing et l'argent. En clair :\nFaire connaître ⟨ta¦votre⟩ Station.\nAnnoncer une création, avant et après la sortie.\nFixer ⟨tes¦vos⟩ prix et vendre plus.\nProposer un service, ouvrir le soutien.\nComprendre ⟨tes¦vos⟩ comptes." },
  sayuri: { liste: "Protéger ta Station et tes œuvres", dit: "Je ⟨t'aide¦vous aide⟩ à protéger ⟨ta¦votre⟩ Station, ⟨ton¦votre⟩ compte et ⟨tes¦vos⟩ œuvres.",
    quoi: "Quatre choses.\nMettre un code à ⟨ton¦votre⟩ Atelier.\nProtéger ⟨ton¦votre⟩ compte.\nRetrouver une sauvegarde.\nSavoir qui essaie d'entrer." },
  elise: { liste: "Choisir et installer tes artefacts", dit: "Je ⟨t'aide¦vous aide⟩ à choisir et à installer ⟨tes¦vos⟩ artefacts.",
    quoi: "Les artefacts, ce sont mes outils. Je peux :\n⟨T'expliquer¦Vous expliquer⟩ à quoi ils servent.\n⟨T'aider¦Vous aider⟩ à les installer, ou à les retirer.\n⟨Te¦Vous⟩ montrer ce qui est nouveau au Nexus Shop." },
};
const ajoute = (say, mot) => { const f = (t) => (typeof t === "string" ? t + "\n" + mot : t); return (c) => { const v = typeof say === "function" ? say(c) : say; return Array.isArray(v) ? v.map(f) : f(v); }; };
// à chaque ouverture : son bonjour finit par ce qu'elle fait, et la première réponse demande le détail
export function avecAide(who, s, ctx) {
  const a = AIDE[who]; if (!a) return s; const d = s.start(ctx); const nodes = { ...s.nodes };
  const q = { me: who === "mina" ? "Vous m'aidez à quoi, exactement ?" : "⟨Tu m'aides¦Vous m'aidez⟩ à quoi, exactement ?", go: "aide_moi" };
  const base = nodes.bonjour || nodes.salut; if (!base?.choices) return s; const reponses = base.choices;
  const avec = (n) => (typeof n.choices === "function" ? { ...n, choices: (c) => [q, ...n.choices(c)] } : { ...n, choices: [q, ...n.choices] });
  // « Ça va ? » d'abord : elle dit ce qu'elle fait après ta réponse, pour ne pas couvrir sa question
  const ou = d === "acc_q" ? Object.keys(nodes).filter((k) => /^acc_(?!q$)/.test(k)) : ["bonjour", "salut"].includes(d) ? [d] : [];
  ou.forEach((k) => { nodes[k] = avec({ ...nodes[k], say: ajoute(nodes[k].say, a.dit) }); });
  if (nodes.__suite?.choices) nodes.__suite = avec({ ...nodes.__suite, say: ajoute(nodes.__suite.say, a.dit) }); // après une scène aussi
  nodes.aide_moi = { expr: "sourire", say: a.quoi, choices: reponses };
  return { ...s, nodes };
}
