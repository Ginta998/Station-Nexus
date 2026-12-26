// Des idées pour écrire ou dessiner, quand la page reste blanche (écrites à la main, pas d'IA)
export const DEFIS = [
  "⟨Écris¦Écrivez⟩ la scène juste avant le début de ⟨ton¦votre⟩ histoire. Celle que personne ne lira.",
  "Un personnage ouvre une porte qu'il s'était juré de ne jamais ouvrir. Qu'y a-t-il derrière ?",
  "⟨Raconte¦Racontez⟩ un souvenir de ⟨ton¦votre⟩ héros à travers une odeur. Une seule.",
  "Deux personnages se disputent, mais aucun ne dit vraiment ce qu'il pense. ⟨Écris¦Écrivez⟩ leurs phrases, puis ce qu'ils taisent.",
  "⟨Décris¦Décrivez⟩ ⟨ta¦votre⟩ ville préférée sans jamais la nommer.",
  "⟨Ton¦Votre⟩ méchant a un rituel du matin. Lequel ?",
  "⟨Écris¦Écrivez⟩ une lettre qu'un personnage n'enverra jamais.",
  "Une scène entière sous la pluie. Que la pluie change quelque chose.",
  "⟨Dessine¦Dessinez⟩ (ou ⟨décris¦décrivez⟩) l'objet que ⟨ton¦votre⟩ héros garde toujours dans sa poche.",
  "Un dialogue de six répliques, sans aucune description. Que tout passe par les mots.",
  "La première fois que ⟨ton¦votre⟩ héros a eu peur. Il avait quel âge ?",
  "Un lieu de ⟨ton¦votre⟩ univers, la nuit, quand plus personne n'y est.",
  "⟨Ton¦Votre⟩ personnage reçoit une très bonne nouvelle au pire moment. ⟨Écris¦Écrivez⟩ la seconde qui suit.",
  "⟨Raconte¦Racontez⟩ la même scène du point de vue de quelqu'un qui passait par là.",
  "Une chanson passe à la radio. Pourquoi ⟨ton¦votre⟩ personnage s'arrête-t-il net ?",
  "⟨Écris¦Écrivez⟩ la fin. Juste la dernière page. ⟨Tu¦Vous⟩ ⟨verras,¦verrez,⟩ le reste viendra.",
  "Un repas de famille dans ⟨ton¦votre⟩ univers. Qui ne parle à personne ?",
  "Un objet banal devient le centre d'une scène : une clé, un ticket, une chaussure.",
  "Le plus beau mensonge de ⟨ton¦votre⟩ héros. À qui l'a-t-il dit ?",
  "Une scène en cinq phrases. Pas une de plus.",
  "⟨Ton¦Votre⟩ personnage revient dans un endroit de son enfance. Qu'est-ce qui a changé ? Qu'est-ce qui n'a pas changé ?",
  "⟨Écris¦Écrivez⟩ une rencontre où les deux personnages se reconnaissent sans s'être jamais vus.",
  "Le silence après une catastrophe. Avant que quelqu'un parle.",
  "⟨Dessine¦Dessinez⟩ une case de BD avec une seule bulle. Que dit-elle ?",
];

// le papier que Rei vient de lire : la feuille s'ouvre avec lui
let papier = ""; export const dernierDefi = () => papier;
export const tirerDefi = () => { const L = DEFIS.filter((d) => d !== papier); papier = L[Math.floor(Math.random() * L.length)] || DEFIS[0]; return papier; };
