// 26 déc. 2026 (Brichel) : « elles doivent toujours dire ce qu'elles font et comment elles peuvent aider ».
// Une seule source : la liste « À qui veux-tu parler ? » et la réponse à « Tu m'aides à quoi ? ».
// « quoi » : d'abord son rôle et sa mission (Brichel, 27 déc., 20 h), puis de vraies phrases qui commencent par « je », cinq au plus (Brichel, 27 déc. : « j'ai pas compris la première phrase »).
// Seulement pour l'artiste, chez lui. Un visiteur a Mina, qui dit déjà ce qu'elle fait.
export const AIDE = {
  mina: { qui: "Mina Akami, votre guide. J'accueille ceux qui viennent vous voir, et je veille à ce que ce soit beau quand ils entrent.",
    liste: "Ta guide, elle accueille ceux qui viennent te voir",
    quoi: "Je suis votre guide. Ma mission : accompagner les artistes, pour que personne ne se sente perdu dans sa Station.\n\n– Quand tout s'accumule, je vous dis quoi faire en premier.\n– Je regarde ce qu'il manque à vos œuvres : affiche, résumé, classification.\n– Je vous aide à écrire une bonne fiche.\n– Je vous aide à inviter quelqu'un chez vous, avec le Voyage.\n– Si vous avez un problème, je le transmets et je vous rapporte la réponse." },
  rei: { qui: "Rei Kurogane, ingénieure de bord. Nexus OS, ⟨ton¦votre⟩ Atelier, c'est moi qui le fais tourner. *Elle montre sa clé.* Si ça coince, ⟨appelle¦appelez⟩-moi.",
    liste: "L'ingénieure de Nexus OS, ton Atelier",
    quoi: "Je suis l'ingénieure de Nexus OS. Ma mission : faire tourner ⟨ton¦votre⟩ Atelier, pour que ⟨tu puisses¦vous puissiez⟩ créer sans penser à la technique.\n\n– Je ⟨te¦vous⟩ montre ce que Nexus OS sait faire.\n– Je retrouve un texte, un artefact ou un réglage.\n– Si ⟨tu bloques¦vous bloquez⟩ sur une œuvre, je ⟨t'aide¦vous aide⟩ à repartir, ou à trouver avec qui créer.\n– Je ⟨t'aide¦vous aide⟩ à publier.\n– Si quelque chose ne marche pas, je répare." },
  ines: { qui: "Inès Kjoran, directrice commerciale. ⟨Ton¦Votre⟩ image, ⟨ta¦votre⟩ stratégie, ⟨ton¦votre⟩ argent : je m'en occupe avec ⟨toi¦vous⟩. Je me bats pour que les artistes soient vus, et payés.",
    liste: "Ta directrice commerciale : image, ventes, argent",
    quoi: "Je suis ⟨ta¦votre⟩ directrice commerciale. Ma mission : aider les artistes à vivre de leur art.\n\n– Je ⟨te¦vous⟩ dis la chose la plus utile à faire aujourd'hui pour ⟨tes¦vos⟩ ventes.\n– Je travaille ⟨ton¦votre⟩ image avec ⟨toi¦vous⟩.\n– Je ⟨t'aide¦vous aide⟩ à annoncer ⟨tes¦vos⟩ créations et à faire connaître ⟨ta¦votre⟩ Station.\n– Je ⟨t'aide¦vous aide⟩ à fixer ⟨tes¦vos⟩ prix, à proposer un service et à ouvrir le soutien.\n– Je ⟨t'explique¦vous explique⟩ ⟨tes¦vos⟩ comptes." },
  sayuri: { qui: "Sayuri Kurogane. Je m'occupe de la sécurité : celle de ⟨tes¦vos⟩ œuvres, de ⟨ton¦votre⟩ compte et de ⟨tes¦vos⟩ droits d'auteur. J'en suis fière.",
    liste: "La Sentinelle, elle protège ta Station",
    quoi: "Je suis la Sentinelle de la Station. Ma mission : protéger les artistes, leurs œuvres et leurs droits.\n\n– J'arrête les robots et les pirates.\n– Je protège ⟨ton¦votre⟩ compte, même si quelqu'un trouve ⟨ton¦votre⟩ mot de passe.\n– Je marque ⟨tes¦vos⟩ textes, pour savoir qui les a copiés.\n– Je ⟨t'explique¦vous explique⟩ ⟨tes¦vos⟩ droits d'auteur.\n– Je contrôle toute la Station avant chaque mise à jour." },
  elise: { qui: "Élise Maren. Je cherche, j'invente, et je fabrique les artefacts. C'est ce que j'aime le plus au monde.",
    liste: "L'inventrice des artefacts, tes outils pour créer",
    quoi: "Je suis l'inventrice des artefacts. Ma mission : donner aux artistes les bons outils pour créer.\n\n– Je trouve l'artefact qu'il ⟨te¦vous⟩ faut, en deux questions.\n– Je ⟨t'explique¦vous explique⟩ à quoi sert chaque artefact.\n– Je ⟨t'aide¦vous aide⟩ à l'installer, ou à le retirer.\n– Je ⟨te¦vous⟩ montre ce qui est nouveau au Nexus Shop." },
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
  const autres = (L) => L.filter((c) => !/^Qui (⟨es-tu|êtes-vous)/.test(c?.me || "")); // la même question ne se pose pas deux fois
  nodes.aide_moi = { expr: "sourire", say: a.quoi, choices: typeof base.choices === "function" ? (c) => [{ me: qui, go: "qui_moi" }, ...autres(base.choices(c))] : [{ me: qui, go: "qui_moi" }, ...autres(base.choices)] };
  nodes.qui_moi = { expr: "sourire", say: a.qui, choices: base.choices };
  return { ...s, nodes };
}
