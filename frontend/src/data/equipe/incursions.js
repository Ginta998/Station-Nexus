// Les incursions des Effaceurs : une visite en solo, à une heure donnée, dans la Station de l'artiste.
// Ils ont faim. Ils aspirent les noms, la couleur et le temps (les heures passées à créer). Ce qu'ils avalent ne reste pas :
// sans manger, ils s'effaceraient eux-mêmes. Si on tend l'oreille, on les entend rire et pleurer en même temps.
// Pendant l'incursion, la couleur s'en va petit à petit. Seuls l'artiste (et, plus tard, ceux qui font la chasse avec lui)
// voient la décoloration : un visiteur voit la Station normale, toujours.
// On chasse un Effaceur en créant, et chacun ne craint qu'une sorte de geste (sa faiblesse, dans le lore).
// Une incursion ne vient qu'après la quête où on a rencontré l'Effaceur, une fois par jour au plus, et une seule par jour en tout.
// Leurs noms d'Effaceurs (Vesper, Nemor, Lazare, Silence, Blanc-Seing) sont dans data/equipe/index.js ; l'Ordre et le but dans rature.js.
//
// quand : jours (0 = dimanche … 6 = samedi), h: [début, fin[ (fin < début = passe minuit), dates: ["MM-JJ"], jourDuMois: [1]
// gestes (lib/api.js les envoie quand l'enregistrement réussit) :
//   brouillon = une fiche, une note, un brouillon de l'Atelier créé ou modifié
//   nom       = un personnage, un lieu, un univers : un nom écrit à la main
//   oeuvre    = une œuvre publiée ou modifiée dans la Station (avec son crédit)
//   image     = une image envoyée (un dessin, une planche)
//   porte     = une lettre, une annonce, une page du journal : une porte ouverte vers les autres
const fini = (m, id) => (m.q || {})[id] === "fin";

export const GESTES = {
  brouillon: "un brouillon dans l'Atelier",
  nom: "un nom écrit (personnage, lieu, univers)",
  oeuvre: "une œuvre enregistrée, signée",
  image: "un dessin envoyé",
  porte: "une lettre, une annonce, une page de journal",
};

export const INCURSIONS = [
  { id: "collectionneuse", ennemi: "collectionneuse", miroir: "mina", elle: true, lieu: "Marketplace",
    quand: { jours: [6, 0], h: [10, 19] }, horaire: "le week-end, de 10 h à 19 h, quand la Station reçoit",
    besoin: (m) => fini(m, "collectionneuse"),
    craint: ["brouillon"], faiblesse: "Le temps donné pour rien. Elle mange les heures qu'on abandonne : ouvre un brouillon, une esquisse, une note pas finie. Une heure passée à créer sans compter, elle ne peut pas l'avaler.",
    arrive: { who: "mina", say: "*La voix de Mina, très basse.* Ne ⟨l'écoute¦l'écoutez⟩ pas. Vesper. La Collectionneuse. Elle va ⟨te¦vous⟩ dire que ⟨tu n'as¦vous n'avez⟩ pas le temps, qu'il faut finir, ranger, arrêter ce qui traîne. Chaque heure qu'on lui laisse, elle la met dans une vitrine. Et elle la mange. *un temps* Je connais ce geste. C'est le mien, en pire." },
    parle: "Tu n'as pas le temps pour ce brouillon. Donne-le-moi. Je te le garde. *Elle inspire, longuement, et l'horloge de la Station retarde d'une heure.*",
    pique: "*Elle tend la main vers le brouillon. Ses doigts se referment sur rien.* Pas fini… pas fini… *Un rire. Ou un sanglot. Les deux.*",
    repousse: { who: "mina", say: "Elle est partie. *un silence sur la ligne* ⟨Tu as¦Vous avez⟩ laissé du désordre partout. C'était exactement ce qu'il fallait. Ne ⟨le répète¦le répétez⟩ pas à Inès." } },
  { id: "archiviste", ennemi: "archiviste", miroir: "elise", lieu: "Atelier",
    quand: { jours: [1, 3], h: [20, 24] }, horaire: "le lundi et le mercredi, de 20 h à minuit, l'heure des registres",
    besoin: (m) => fini(m, "archiviste"),
    craint: ["oeuvre", "nom"], faiblesse: "Les noms écrits en entier. Il les classe, puis il les avale. Enregistre une œuvre avec son crédit, écris un nom : un nom signé ne passe pas dans sa gorge.",
    arrive: { who: "elise", say: "Mes capteurs perdent les noms, un par un. On dirait une respiration. C'est Nemor, mon ancien directeur : il lit chaque nom à voix haute, puis il l'inspire. ⟨Signe¦Signez⟩ quelque chose. Vite, et en entier. Un nom qu'il a avalé, personne ne l'a jamais revu." },
    parle: "Un nom, c'est une cible. Donnez-le-moi. *Sa bouche s'ouvre comme une fente de registre.* Vous verrez. Après, plus rien ne fait mal. Plus rien du tout.",
    pique: "*Il aspire. Le nom ne vient pas. Il tousse, longtemps, et dans sa toux on entend rire quelqu'un qui pleure.* Celui-là tient. Pourquoi est-ce qu'il tient ?",
    repousse: { who: "elise", say: "Plus aucune perte dans mes relevés. *Elle souffle.* Il était mon directeur. Il avait un nom, avant. Je ne m'en souviens plus. C'est ça qu'ils font : même nous, on oublie qui ils étaient. Ce soir, ⟨tes¦vos⟩ noms sont restés." } },
  { id: "chapeau", ennemi: "chapeau", miroir: "sayuri", lieu: "Les portes",
    quand: { h: [23, 3] }, horaire: "la nuit, de 23 h à 3 h, quand les portes dorment",
    besoin: (m) => fini(m, "nom_gratte"),
    craint: ["porte", "oeuvre"], faiblesse: "Les portes ouvertes. Il mange les regards : ce que les visiteurs ressentent devant une œuvre. Partage, envoie une lettre, écris une page du journal : un regard qu'on donne exprès, il ne peut pas le prendre.",
    arrive: { who: "sayuri", say: "Quelqu'un teste les serrures. Une par une, sans bruit. Lazare. Il a été Sentinelle, avant. Là où il passe, les visiteurs regardent ⟨tes¦vos⟩ œuvres et ne ressentent plus rien. Il boit leurs regards. *Elle allume tous les écrans.* Il ne force pas une porte ouverte. Ouvre-les, toi." },
    parle: "*Sous le bord du chapeau, pas de visage. Juste un souffle qui tire.* Toutes les portes cèdent. Même celles qu’on tient trois jours, seule. À la fin.",
    pique: "*Il s'arrête devant la porte grande ouverte. Il ne comprend pas. Un rire mouillé, sous le chapeau. Puis plus rien.*",
    repousse: { who: "sayuri", say: "Parti. Il a regardé la porte ouverte longtemps, puis il est reparti par où il était venu. *un temps* Il voulait qu'une porte tienne. Ce soir, elle a tenu." } },
  { id: "relieur", ennemi: "relieur", miroir: "ines", lieu: "Alexandrie",
    quand: { jours: [4], h: [16, 20] }, horaire: "le jeudi, de 16 h à 20 h, pendant le thé de l'Équipe",
    besoin: (m) => fini(m, "carnet"),
    craint: ["nom"], faiblesse: "Les noms écrits à la main. Il mange ce qu'on ressent en créant, la peine et la joie ensemble. Une fiche de personnage, un lieu, un univers, un crédit : un nom qu'on écrit soi-même lui brûle la bouche.",
    arrive: { who: "ines", say: "Il est venu pendant le thé. Évidemment. Silence. Mon maître, avant. Ses lèvres sont cousues au fil de reliure, et il inspire à travers les points. Il prend ⟨ton¦votre⟩ nom au dos de chaque page, et tout ce que ⟨tu as¦vous avez⟩ ressenti en l'écrivant. ⟨Écris¦Écrivez⟩ des noms. Partout. À la main." },
    parle: "*La voix passe entre les points de couture.* Je te soulage. Je prends la peine. *un temps* La joie vient avec. Je n'y peux rien. Elle vient toujours avec.",
    pique: "*Il lâche son aiguille. Il pleure, et il rit, et le fil de sa bouche se tend.* Encore un nom… écrit à la main. Ça ne s'avale pas, ça.",
    repousse: { who: "ines", say: "Il est reparti avec son aiguille. *Elle pose sa tasse.* Il croyait aider. Moi aussi, j'y ai cru, une fois. Le thé est froid. Je m'en fiche. ⟨Tu as¦Vous avez⟩ bien fait." } },
  { id: "sans_signature", ennemi: "sans_signature", miroir: "rei", elle: true, lieu: "Toute la Station",
    quand: { jourDuMois: [1], dates: ["12-31"] }, horaire: "le premier de chaque mois et le 31 décembre, toute la journée",
    besoin: (m) => fini(m, "sans_couleur"),
    craint: ["image", "oeuvre"], faiblesse: "Les dessins signés. Elle avale les noms des autres en espérant trouver le sien. Envoie un dessin, enregistre une œuvre : un dessin signé lui rend un souvenir au lieu de lui en prendre un.",
    arrive: { who: "rei", say: "*La voix de Rei tremble dans l'oreillette.* Elle est là. Blanc-Seing. La première. Elle avale tous les noms qu'elle trouve, un par un, et chaque fois elle s'arrête, comme si elle goûtait. Elle cherche le sien. ⟨Dessine¦Dessinez⟩. S'il ⟨te¦vous⟩ plaît. Dessine." },
    parle: "Je cherche un nom. Le mien. *Elle inspire, sous le voile, et tous les noms de la page pâlissent d'un coup.* Pas celui-là. Pas celui-là. Pas celui-là.",
    pique: "*Elle s'approche du dessin. Elle le regarde comme on regarde une photo de famille.* …Je connais ce trait.",
    repousse: { who: "rei", say: "*un long silence* Elle est partie. Elle a souri, je crois. Sous le voile. Une seconde. *Elle renifle.* Je vais faire du café. Beaucoup de sucre. Reste un peu, d'accord ?" } },
];

// l'heure dans la fenêtre ? (h: [a, b[ ; si b < a, la fenêtre passe minuit)
const dansHeures = (h, [a, b]) => (a <= b ? h >= a && h < b : h >= a || h < b);
export function dansFenetre(q, d = new Date()) {
  const md = String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const jour = (q.dates && q.dates.includes(md)) || (q.jourDuMois && q.jourDuMois.includes(d.getDate())) || (q.jours && q.jours.includes(d.getDay())) || (!q.jours && !q.dates && !q.jourDuMois);
  // la nuit d'après minuit appartient encore au jour d'avant (23 h → 3 h)
  if (!jour && q.h && q.h[1] < q.h[0] && d.getHours() < q.h[1] && q.jours) { const v = new Date(d.getTime() - 864e5); return q.jours.includes(v.getDay()); }
  return !!jour && (!q.h || dansHeures(d.getHours(), q.h));
}
export const BESOIN = 3; // trois gestes pour chasser un Effaceur
