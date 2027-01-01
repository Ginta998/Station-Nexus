// Les types de quêtes, chacun sa couleur (comme dans les jeux) : on sait d'un coup d'œil ce qu'on accepte.
// Mina les explique (elle est à la croisée de tout) ; le journal et les cartes les affichent.
export const TYPES_QUETE = {
  histoire: { nom: "Histoire", couleur: "#e2453a", desc: "La trame : le Black Gate, les Kurogane, Lumen, l'Œuvre Grise. Elles font avancer l'histoire, et ce que tu choisis revient plus tard." },
  secondaire: { nom: "Secondaire", couleur: "#3b8fd8", desc: "Des petites histoires de l'Équipe et de la Station : une dispute, un colis, une vitrine. On les fait quand on veut." },
  artefact: { nom: "Forge", couleur: "#d9a62b", desc: "Élise fabrique un artefact dans son labo et te guide à l'oreillette ; Rei l'installe. La récompense, c'est l'artefact." },
  tutoriel: { nom: "Apprendre", couleur: "#2bb3a3", desc: "Apprendre à se servir d'un artefact, pour de vrai : chaque étape avance quand tu l'as fait." },
  temporaire: { nom: "Temporaire", couleur: "#b05ad8", desc: "Elles s'offrent quelques jours (une fête, une saison, une nuit), puis partent, et ne reviennent que bien plus tard." },
};
export const typeDe = (q) => (q && q.temp ? "temporaire" : (q && TYPES_QUETE[q.type] ? q.type : "secondaire"));
export const couleurDe = (q) => TYPES_QUETE[typeDe(q)].couleur;
