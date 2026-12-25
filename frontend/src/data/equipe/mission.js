// La mission de la Station (17 déc. 2026, dite par Brichel) : chaque fille de l'Équipe peut la donner quand on la lui demande,
// avec sa voix à elle. La question s'ajoute d'elle-même au premier menu de chaque conversation (sans IA, des répliques écrites).
// Le fond, à ne pas trahir : un lieu inspirant (images, musique, Radio, YouTube, Alexandrie…), où l'artiste se sent chez lui
// et a envie de créer puis de publier, et où son public vient le rejoindre ; Nexus OS = l'Atelier, un bureau à soi, beau, simple, solide.
export const MISSION = {
  rei: {
    mission: ["*Elle pose sa clé sur l'établi, pour une fois.* La mission ? Que ⟨tu te sentes¦vous vous sentiez⟩ chez ⟨toi¦vous⟩ ici. Qu'on y trouve de quoi s'inspirer, des images, de la musique, la Radio, et que ça donne envie de créer. Puis de publier. Tout le reste, c'est de la mécanique au service de ça.",
      "Simple : un endroit qui inspire, où un artiste crée sans que rien ne le freine, et où son public finit par le rejoindre. Moi, je m'occupe que rien ne grince."],
    nxos: ["Nexus OS ? *elle tapote le dock* C'est ⟨ton¦votre⟩ bureau. Chaque artefact y devient une appli, ⟨tu installes¦vous installez⟩ ce dont ⟨tu as¦vous avez⟩ besoin, ⟨tu ranges¦vous rangez⟩ comme ⟨tu veux¦vous voulez⟩. Sa mission : donner envie de créer. Beau, simple, solide. C'est ma partie."],
  },
  sayuri: {
    mission: ["*Elle croise les bras, le regard sur les écrans.* Un sanctuaire. Un lieu inspirant où chaque artiste crée en paix, se sent chez lui, et où son public vient le rejoindre. Moi, je garde les portes pour que ça reste vrai.",
      "La Station existe pour que l'art reprenne vie. Qu'on s'y inspire, qu'on y crée, qu'on y montre. Ma mission dans la mission : que personne ne vienne l'abîmer."],
    nxos: ["Nexus OS, c'est l'Atelier : le bureau de chaque créateur, ses applis, son calme. Je veille à ce qu'il reste à lui, et à lui seul."],
  },
  ines: {
    mission: ["*Elle pose sa plume.* Faire de chaque Station un monde où l'on entre comme on part en voyage. Un lieu qui inspire, des images, des musiques, où l'artiste se sent chez lui, et où son public vient le rencontrer. Le Capitaine dit « le Steam de l'art ». Moi, je dis : un endroit où l'on a envie de revenir.",
      "Que l'art prenne vie. Qu'un artiste y trouve l'inspiration et l'envie de créer, puis de montrer ; et que ceux qui l'aiment sachent où le trouver."],
    nxos: ["Nexus OS ? C'est l'envers du décor : l'Atelier de chaque créateur, son bureau à lui. Ce qu'il y forge, je veille à ce qu'il en soit payé."],
  },
  elise: {
    mission: ["*Elle sourit, doucement.* La mission, c'est que ⟨tu trouves¦vous trouviez⟩ ici de quoi ⟨t'inspirer¦vous inspirer⟩, de quoi créer, sans jamais ⟨te sentir¦vous sentir⟩ seul face à la page blanche. Un lieu beau, calme, à ⟨toi¦vous⟩. Mes artefacts ne servent qu'à ça.",
      "Un endroit qui inspire et qui donne envie de créer. Puis de partager ce qu'on a fait avec ceux qui l'attendent. Tout part de là, et tout y revient."],
    nxos: ["Nexus OS, c'est la maison de mes artefacts : ⟨ton¦votre⟩ bureau, où chacun devient une appli. Un endroit où ⟨tu te sens¦vous vous sentez⟩ chez ⟨toi¦vous⟩, et où créer devient facile."],
  },
  mina: {
    mission: ["Réunir les artistes et ceux qui les aiment ! D'abord un lieu inspirant, des images, de la musique, la Radio, YouTube, où l'artiste se sent chez lui et crée. Ensuite, ses œuvres qui trouvent leur public. Le Steam de l'art, version chaleureuse.",
      "Que chaque artiste ait un lieu qui l'inspire et qui lui ressemble, et que son public puisse l'y rejoindre. Moi, j'ouvre la porte aux visiteurs."],
    nxos: ["Nexus OS, c'est le bureau des créateurs, l'Atelier. Moi, je suis à l'accueil ; mais je sais que c'est là que tout commence."],
  },
};
const Q = "C'est quoi, la mission de la Station ?";
// ajoute la question au premier menu d'une conversation (sans toucher au script d'origine)
export function avecMission(who, script, ctx) {
  const M = MISSION[who]; if (!M || !script?.nodes || typeof script.start !== "function") return script;
  let s0; try { s0 = script.start(ctx); } catch (_) { return script; }
  const N = script.nodes[s0]; if (!N || !Array.isArray(N.choices) || N.choices.some((c) => c.go === "__mission")) return script;
  const retour = { me: "Merci. On continue.", go: s0 };
  const choix = [...N.choices]; choix.splice(Math.max(0, choix.length - 1), 0, { me: Q, go: "__mission" });
  return { ...script, nodes: { ...script.nodes, [s0]: { ...N, choices: choix },
    __mission: { expr: "sourire", say: M.mission, _k: `mission.${who}`, choices: [{ me: "Et Nexus OS, c'est quoi ?", go: "__nxos" }, retour] },
    __nxos: { expr: "neutre", say: M.nxos, _k: `mission.${who}.nxos`, choices: [retour] } } };
}

// Rei peut appeler les autres (18 déc.) : « J'aimerais parler à quelqu'un d'autre », puis on choisit qui.
// L'autre répond à l'oreillette, avec ses questions habituelles (le même script que partout).
const APPELS = [["sayuri", "Sayuri, pour la sécurité"], ["elise", "Élise, pour les artefacts et le labo"], ["mina", "Mina, pour l'accueil, les Stations et le Voyage"], ["ines", "Inès, pour les comptes, les prix et les ventes"]];
export function avecAppel(who, script, ctx) {
  if (who !== "rei" || !script?.nodes || typeof script.start !== "function") return script;
  let s0; try { s0 = script.start(ctx); } catch (_) { return script; }
  const N = script.nodes[s0]; if (!N || !Array.isArray(N.choices) || N.choices.some((c) => c.go === "__appel")) return script;
  // en troisième position : toujours visible, avant « Autre chose… »
  const choix = [...N.choices]; choix.splice(Math.min(2, choix.length), 0, { me: "J'aimerais parler à quelqu'un d'autre", go: "__appel" });
  return { ...script, nodes: { ...script.nodes, [s0]: { ...N, choices: choix },
    __appel: { expr: "sourire", say: ["*Elle attrape son oreillette, la met à l'endroit du premier coup, pour une fois.* Je ⟨t'en¦vous en⟩ appelle une. Laquelle ?", "Pas de souci, je passe l'appel. *elle tapote l'oreillette* Qui ⟨tu veux¦vous voulez⟩ ?"], _k: "appel.rei",
      choices: [...APPELS.map(([w, l]) => ({ me: l, go: null, act: "appel:" + w })), { me: "Non, finalement c'est bon", go: s0 }] } } };
}
