import { useEffect, useState } from "react";
// Les murmures : des citations sur l'art et la création, et des conseils pour prendre soin de soi, qui défilent tendrement
// dans l'écran de veille et le mode Repos du Focus. Citations choisies parmi les mieux attribuées ; conseils de santé
// sourcés (règle 20-20-20 et distance à l'écran : recommandations des ophtalmologistes et de l'Assurance maladie).
// 18 déc. (Brichel) : seulement des artistes (peintres, cinéastes, poètes, écrivains, musiciens), du Japon, du monde arabe,
// d'Afrique et d'ailleurs ; plus poétique. Plus de philosophes.
export const CITATIONS = [
  ["À cent dix ans, chaque point, chaque trait de mes dessins sera vivant.", "Katsushika Hokusai"],
  ["Depuis l'âge de six ans, j'avais la manie de dessiner la forme des choses.", "Katsushika Hokusai"],
  ["Ne cherche pas à suivre les traces des anciens ; cherche ce qu'ils cherchaient.", "Matsuo Bashō"],
  ["Être artiste, c'est ne jamais détourner les yeux.", "Akira Kurosawa"],
  ["Je voudrais dire aux enfants : c'est bien d'être en vie.", "Hayao Miyazaki"],
  ["Notre Terre n'est qu'un pois parmi un million d'étoiles.", "Yayoi Kusama"],
  ["Familiarise-toi avec tous les arts.", "Miyamoto Musashi, peintre et calligraphe"],
  ["Tombe sept fois, relève-toi huit.", "Proverbe japonais"],
  ["Ichi-go ichi-e : une rencontre, une seule fois. Chaque instant ne revient pas.", "Tradition japonaise du thé"],
  ["Le travail est l'amour rendu visible.", "Khalil Gibran, Le Prophète"],
  ["La beauté n'est pas dans le visage ; la beauté est une lumière dans le cœur.", "Khalil Gibran"],
  ["Sur cette terre, il y a ce qui mérite de vivre.", "Mahmoud Darwich"],
  ["Ce que tu cherches te cherche.", "Rûmî"],
  ["En Afrique, quand un vieillard meurt, c'est une bibliothèque qui brûle.", "Amadou Hampâté Bâ"],
  ["Tant que les lions n'auront pas leurs historiens, les histoires de chasse glorifieront le chasseur.", "Proverbe africain, cité par Chinua Achebe"],
  ["Ma bouche sera la bouche des malheurs qui n'ont point de bouche.", "Aimé Césaire"],
  ["Si tu veux aller vite, marche seul ; si tu veux aller loin, marchons ensemble.", "Proverbe africain"],
  ["On ne peut pas épuiser la créativité. Plus on s'en sert, plus on en a.", "Maya Angelou"],
  ["S'il y a un livre que tu veux lire et qu'il n'a pas encore été écrit, alors tu dois l'écrire.", "Toni Morrison"],
  ["Le devoir d'un artiste est de refléter son époque.", "Nina Simone"],
  ["Tout enfant est un artiste. Le problème, c'est de le rester en grandissant.", "Pablo Picasso"],
  ["L'exactitude n'est pas la vérité.", "Henri Matisse"],
  ["Je cherche. Je m'efforce. J'y suis de tout mon cœur.", "Vincent van Gogh"],
  ["Le travail de l'artiste est toujours d'approfondir le mystère.", "Francis Bacon, peintre"],
  ["Le cinéma, c'est l'écriture moderne dont l'encre est la lumière.", "Jean Cocteau"],
  ["On ne voit bien qu'avec le cœur.", "Antoine de Saint-Exupéry"],
  ["Le génie n'est que l'enfance retrouvée à volonté.", "Charles Baudelaire"],
  ["L'artiste n'est rien sans le don, mais le don n'est rien sans le travail.", "Émile Zola"],
  ["La créativité est une habitude.", "Twyla Tharp, chorégraphe"],
];
export const CONSEILS = [
  "Toutes les 20 minutes, regarde au loin, à six mètres, pendant 20 secondes. Tes yeux se reposent.",
  "Un verre d'eau, maintenant. Ton esprit aussi a soif.",
  "Relâche les épaules. Desserre la mâchoire. Laisse tomber les mains.",
  "Lève-toi, marche deux minutes. Les idées aiment le mouvement.",
  "Inspire quatre secondes, expire six. Trois fois. Rien d'autre.",
  "Ton écran à la longueur d'un bras, au moins 50 cm de tes yeux.",
  "Le soir, baisse la lumière de l'écran : ton sommeil te remerciera.",
  "Va chercher un peu de lumière du jour. Ton corps garde ainsi son rythme.",
  "Un peu chaque jour vaut mieux que beaucoup une fois par mois.",
  "Le premier jet a le droit d'être imparfait. Il a juste le devoir d'exister.",
  "Une idée qui passe ? Note-la avant qu'elle s'envole.",
  "Montre ce que tu fais. Quelque part, quelqu'un attend exactement ça.",
  "Regarde une œuvre que tu aimes, sans rien faire d'autre, une minute.",
  "Tu as le droit de te reposer sans l'avoir mérité.",
];
const melange = () => { const L = [...CITATIONS.map(([t, a]) => ({ t, a })), ...CONSEILS.map((t) => ({ t }))]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
export const murmuresOn = () => { try { return localStorage.getItem("nx-murmures") !== "0"; } catch (_) { return true; } };
// un murmure à la fois : il apparaît, reste, puis s'efface avant le suivant
export function Murmures({ className = "", every = 14000 }) {
  const [L] = useState(melange); const [i, setI] = useState(0); const [vu, setVu] = useState(true);
  useEffect(() => { let t2 = 0; const t = setInterval(() => { setVu(false); t2 = setTimeout(() => { setI((x) => (x + 1) % L.length); setVu(true); }, 1400); }, every); return () => { clearInterval(t); clearTimeout(t2); }; }, [L.length, every]);
  const m = L[i];
  return <p className={"nx-murmure " + className + (vu ? " vu" : "")} aria-live="polite">{m.a ? <>« {m.t} »<small>{m.a}</small></> : <>{m.t}</>}</p>;
}
