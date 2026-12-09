// Les incursions des Effaceurs : une visite en solo, à une heure donnée, dans la Station de l'artiste.
// Chacun a un désir, une peur profonde et une faille (docs_vision/effaceurs-refonte.md) : il croit te protéger, à sa manière.
// La menace se voit : pendant qu'il est là, il prend quelque chose de réel, avec un compteur (prend) : tes visiteurs, tes heures,
// tes crédits, ta signature. Ils savent des choses sur toi ({nom} = ton nom). Ils ne se présentent jamais.
// Le mystère se dévoile par paliers : arrive, parle, pique et repousse sont des listes [1re incursion, 2e, 3e et suivantes]
// (m.incN = combien de fois on l'a déjà repoussé). Les incursions ne révèlent jamais le passé : seulement ce qu'ils font, puis des indices.
// Les vraies révélations sont dans les quêtes. Une incursion ne dit que ce que ses quêtes préalables ont déjà révélé.
// Elles, dans l'urgence, parlent court et avec émotion ; c'est le panneau qui montre quoi faire.
// Seul l'artiste (et, plus tard, ceux qui font la chasse avec lui) voit l'incursion : un visiteur voit la Station normale, toujours.
// Une incursion ne vient qu'après la quête où on a rencontré l'Effaceur, une fois par jour au plus, et une seule par jour en tout.
// Leurs noms d'Effaceurs (Vesper, Nemor, Lazare, Silence, Blanc-Seing) sont dans data/equipe/index.js ; l'Ordre et le but dans rature.js.
//
// quand : jours (0 = dimanche … 6 = samedi), h: [début, fin[ (fin < début = passe minuit), dates: ["MM-JJ"], jourDuMois: [1]
// gestes (lib/api.js les envoie quand l'enregistrement réussit) :
//   brouillon = une fiche, une note, un brouillon de l'Atelier créé ou modifié
//   nom       = un personnage, un lieu, un univers : un nom écrit à la main
//   oeuvre    = une œuvre publiée ou modifiée dans la Station (avec son crédit)
//   image     = une image envoyée (un dessin, une planche)
//   porte     = une lettre, une annonce, une page du journal : se montrer aux autres, exprès (la clé garde son ancien nom)
const fini = (m, id) => (m.q || {})[id] === "fin";

export const GESTES = {
  brouillon: "un brouillon dans l'Atelier",
  nom: "un nom écrit (personnage, lieu, univers)",
  oeuvre: "une œuvre enregistrée, signée",
  image: "un dessin envoyé",
  porte: "une lettre, une annonce, une page de journal",
};

// le palier : 0 = première incursion, 1 = deuxième, 2 = troisième et suivantes
export const palier = (m, id) => Math.min(2, ((m && m.incN) || {})[id] || 0);
export const auPalier = (v, p) => (Array.isArray(v) ? v[Math.min(p, v.length - 1)] : v);

export const INCURSIONS = [
  // Vesper : la peur de l'oubli. Elle veut que rien ne se perde, alors elle met tes heures sous cloche.
  { id: "collectionneuse", ennemi: "collectionneuse", miroir: "mina", elle: true, lieu: "Marketplace",
    quand: { jours: [6, 0], h: [10, 19] }, horaire: "le week-end, de 10 h à 19 h, quand la Station reçoit",
    besoin: (m) => fini(m, "collectionneuse"),
    prend: { lab: "Heures de création", de: 14, f: (x) => x + " h", zero: "figées" },
    craint: ["brouillon"], faiblesse: "Du temps donné pour rien : un brouillon, une esquisse, une note pas finie. Elle ne sait pas quoi en faire.",
    arrive: [{ who: "mina", say: "Elle prend tout ce qui n'est pas fini. ⟨Crée¦Créez⟩ quelque chose, même pas fini. Et ⟨garde-le¦gardez-le⟩." },
      { who: "mina", say: "Elle est revenue. Elle a mis une étiquette sur la cloche. *Un temps.* Un brouillon, vite." },
      { who: "mina", say: "*Très bas.* Pas maintenant, les questions. Un brouillon. Vite." }],
    parle: ["Mardi, 23 h 12. Vous avez ouvert ce chapitre, et refermé sans écrire. Vous ne le finirez jamais. Alors je le prends, et je le garde : il ne se perdra plus, il ne bougera plus jamais.", "Quatorze heures contre votre tranquillité. C'est un bon prix. Je repasse toujours, vous savez.", "Vous rangez si mal, {nom}. Je range si bien. *Elle tapote une étiquette jaunie.* Elle aussi rangeait mal."],
    pique: "*Elle tend la main vers le brouillon. Ses doigts se referment sur rien.* Pas fini… Pourquoi le garder, s'il n'est pas fini ?",
    repousse: [{ who: "mina", say: "Les horloges repartent. Tes heures sont là. *Elle souffle.* ⟨Tu as¦Vous avez⟩ laissé du désordre partout. C'était exactement ce qu'il fallait." },
      { who: "mina", say: "Partie. *Elle regarde l'endroit où était la cloche.* L'étiquette est restée. Je la range. Non. Je la laisse." },
      { who: "mina", say: "Partie. *un long silence* Merci. Ne ⟨me demande¦me demandez⟩ pas pour l'étiquette. Pas encore." }] },
  // Nemor : la peur du chaos. Il archive tout « sans auteur » ; il récite, rien ne l'interrompt. (Son passé est révélé dans la quête « L'Archiviste ».)
  { id: "archiviste", ennemi: "archiviste", miroir: "elise", lieu: "Atelier",
    quand: { jours: [1, 3], h: [20, 24] }, horaire: "le lundi et le mercredi, de 20 h à minuit, l'heure des registres",
    besoin: (m) => fini(m, "archiviste"),
    prend: { lab: "Crédits", de: 8, zero: "archivés" },
    craint: ["oeuvre", "nom"], faiblesse: "Les noms écrits en entier : une œuvre enregistrée avec son crédit, un nom écrit. Il ne classe pas un nom signé.",
    arrive: [{ who: "elise", say: "Il efface ton nom pour tout ranger. Écris, et signe en entier : ça, il ne sait pas le classer." },
      { who: "elise", say: "Il est revenu avec un registre neuf. ⟨Signe¦Signez⟩. En entier." },
      { who: "elise", say: "*Elle ne dit pas son nom. Elle ne le dit jamais.* ⟨Signe¦Signez⟩, s'il ⟨te¦vous⟩ plaît." }],
    parle: ["Article 1. Un nom, c'est du désordre. Sans nom, tout se range. {nom} : en cours d'effacement.", "Article 7. Une interruption. Notée. Article 8. Procédons.", "Article 12. Élise. *un temps* Statut : inchangé. Procédons."],
    pique: "*Il lit le nom. Il le relit. Il ne trouve pas de case.* Non conforme. Non conforme.",
    repousse: [{ who: "elise", say: "Plus aucune perte dans mes relevés. Tes noms sont restés. Il reviendra avec un autre registre." },
      { who: "elise", say: "Parti. *Elle referme un vieux registre qu'elle relisait.* Rien. Une vieille habitude." },
      { who: "elise", say: "Il a dit mon prénom. *un temps* Il ne le disait jamais, avant. Tes noms sont restés." }] },
  // Lazare : la peur du jugement. Il te protège en te rendant invisible : tes visiteurs tombent à zéro, ta Station se ferme,
  // tout devient gris, puis des fils noirs montent, de plus en plus épais. On le chasse en se montrant, exprès.
  { id: "chapeau", ennemi: "chapeau", miroir: "sayuri", lieu: "La vitrine",
    quand: { h: [23, 3] }, horaire: "la nuit, de 23 h à 3 h, quand personne ne regarde",
    besoin: (m) => fini(m, "nom_gratte"),
    prend: { lab: "Visiteurs", de: 12, zero: "fermée" },
    craint: ["porte", "oeuvre"], faiblesse: "Un regard donné exprès : partage une œuvre, envoie une lettre, écris une page du journal. Montre-toi.",
    arrive: [{ who: "sayuri", say: "Il te cache pour que personne ne te juge. Fais l'inverse : montre-toi. Maintenant." },
      { who: "sayuri", say: "*Elle regarde la plaque rayée sur son manteau. Elle ne dit rien.* Montre-toi. Vite." },
      { who: "sayuri", say: "Le noir monte. Ne me demande rien. Montre-toi." }],
    parle: ["Douze personnes ont vu ta page aujourd'hui, {nom}. Douze personnes qui te jugent. Je te cache. Plus personne ne te jugera.", "Quelqu'un a regardé ta page trois secondes. Sans rien dire. Tu sais ce que ça veut dire.", "Une autre aussi voulait qu'on la voie. Ça ne l'a pas sauvée."],
    pique: "*Il recule d'un pas, sous le chapeau. Il ne regarde pas l'œuvre. Il ne peut pas.* Pourquoi tu te montres… exprès ?",
    repousse: [{ who: "sayuri", say: "Ta Station est rouverte. … Ne me demande pas qui c'était. Pas maintenant." },
      { who: "sayuri", say: "Rouverte. *Elle pose la main sur la plaque de son manteau.* Pas maintenant." },
      { who: "sayuri", say: "Rouverte. *un long silence* Un jour, je te raconterai. Pas ce soir." }] },
  // Silence : la peur de la douleur. Il coud les voix pour que plus rien ne fasse mal. Il ne parle pas.
  { id: "relieur", ennemi: "relieur", miroir: "ines", lieu: "Alexandrie",
    quand: { jours: [4], h: [16, 20] }, horaire: "le jeudi, de 16 h à 20 h, pendant le thé de l'Équipe",
    besoin: (m) => fini(m, "carnet"),
    prend: { lab: "Voix", de: 5, zero: "cousues" },
    craint: ["nom"], faiblesse: "Un nom écrit à la main : un personnage, un lieu, un univers. Une voix qui parle malgré la peine.",
    arrive: [{ who: "ines", say: "*Le fil passe entre ses lèvres. Elle arrache le point.* Il coud les voix pour qu'on n'ait plus mal. Parle. Dis qui tu es. Écris un nom." },
      { who: "ines", say: "*Elle regarde le point de couture longtemps.* … Écris. Vite." },
      { who: "ines", say: "Ce point-là… on me l'a appris. *Elle se tait.* Écris." }],
    parle: ["*Il ne dit rien. Il coud. Un fil gris passe d'une bouche à l'autre : plus de mots, plus de mal.*", "*Il pose une aiguille sur ta table. Puis il attend.*", "*Il tourne la page par le coin. Comme quelqu'un que tu connais.*"],
    pique: "*Il lâche son aiguille. Le fil se tend, puis casse.*",
    repousse: [{ who: "ines", say: "… J'ai cru que je ne parlerais plus jamais. *Elle pose sa tasse.* ⟨Tu as¦Vous avez⟩ bien fait." },
      { who: "ines", say: "Il est reparti avec son aiguille. Le thé est froid. Je m'en fiche." },
      { who: "ines", say: "Il a tourné la page par le coin. *un temps* Pas maintenant." }] },
  // Blanc-Seing : la peur de n'être personne. La plus douce, la plus effrayante. Elle t'appelle par ton nom, prend ta signature,
  // et ne part jamais vaincue : « À bientôt. »
  { id: "sans_signature", ennemi: "sans_signature", miroir: "rei", elle: true, lieu: "Toute la Station",
    quand: { jourDuMois: [1], dates: ["12-31"] }, horaire: "le premier de chaque mois et le 31 décembre, toute la journée",
    besoin: (m) => fini(m, "sans_couleur"),
    prend: { lab: "Ta signature", de: 100, f: (x) => x + " %" },
    craint: ["image", "oeuvre"], faiblesse: "Un dessin signé, une œuvre enregistrée : un nom signé lui rend un souvenir au lieu de lui en prendre un.",
    arrive: [{ who: "rei", say: "*La voix de Rei tremble.* Elle efface ton nom. Crée ce que tu veux, et signe. S'il te plaît." },
      { who: "rei", say: "Elle fredonne. Pourquoi elle fredonne ? Signe. Vite." },
      { who: "rei", say: "Elle a dit « Rei ». Comme si… *Elle se tait.* Signe." }],
    parle: ["Bonsoir, {nom}. Si ton nom n'est plus sur ce que tu fais, personne ne pourra rien te reprocher. Personne ne saura que c'est toi. Viens avec nous.", "Tu as fini quelque chose, dimanche. C'est beau. Personne ne saura que c'est toi. *Elle fredonne.*", "Rei. *Elle le dit tout doucement, comme un mot qu'on goûte.* Rei dessine encore, la nuit ?"],
    pique: "*Elle s'approche du dessin. Elle le regarde comme on regarde une photo.* Un nom… J'en avais un, moi aussi.",
    repousse: [{ who: "rei", say: "Elle n'est pas partie. Elle attend. *Elle renifle.* Je fais du café. Reste un peu, d'accord ?" },
      { who: "rei", say: "Elle a dit « à bientôt ». Elle le dit toujours. *un temps* Reste un peu." },
      { who: "rei", say: "*un long silence* Elle a souri, sous le voile. Je crois. Reste, s'il te plaît." }] },
];
// ses derniers mots, quand on l'a repoussé (dans la bulle de l'Effaceur, avant la fille)
export const DERNIER = {
  collectionneuse: "Je repasserai. Le temps travaille pour moi.",
  archiviste: "Inventaire suspendu.",
  chapeau: "Ils regarderont. Ils jugeront. Et moi, je serai là.",
  relieur: "*Il range son aiguille. Il te regarde longtemps. Puis il s'en va.*",
  sans_signature: "À bientôt, {nom}.",
};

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
