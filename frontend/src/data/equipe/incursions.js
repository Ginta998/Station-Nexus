// Les incursions des Effaceurs : une visite en solo, à une heure donnée, dans la Station de l'artiste.
// Chacun a un désir, une peur profonde et une faille (docs_vision/effaceurs-refonte.md) : il croit te protéger, à sa manière.
// La menace se voit : pendant qu'il est là, il prend quelque chose de réel, avec un compteur (prend) qui ne montre que du réel :
// tes vraies œuvres, l'heure réelle qui s'emballe, tes six outils, les cinq voix de l'Équipe, ta signature, ta couleur. Jamais de chiffre inventé. Ils savent des choses sur toi ({nom} = ton nom). Ils ne se présentent jamais.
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

// Toute création compte, contre tous : chacun choisit son art (écrire, dessiner, envoyer une image, publier, une lettre…).
// L'Effaceur impose une condition (imparfait, lentement, sans attendre, pour lui, qui dit qui tu es, qui ne ressemble qu'à toi), jamais un art.
const TOUT = ["brouillon", "nom", "oeuvre", "image", "porte"];

// le palier : 0 = première incursion, 1 = deuxième, 2 = troisième et suivantes
export const palier = (m, id) => Math.min(2, ((m && m.incN) || {})[id] || 0);
export const auPalier = (v, p) => (Array.isArray(v) ? v[Math.min(p, v.length - 1)] : v);

export const INCURSIONS = [
  // Vesper : le temps. Elle te « rend » ton temps : tu n'as pas le temps de créer, confie-le-lui ; prendre le temps, c'est laisser venir
  // les peurs, alors avance. On la bat en prenant le temps de créer, vraiment (sans chrono : un vrai geste de création).
  { id: "collectionneuse", ennemi: "collectionneuse", miroir: "mina", elle: true, lieu: "Marketplace",
    quand: { jours: [6, 0], h: [10, 19] }, horaire: "le week-end, de 10 h à 19 h, quand la Station reçoit",
    besoin: (m) => fini(m, "collectionneuse"),
    prend: { lab: "Il est", heure: true, de: 1 }, // l'heure réelle, qui s'emballe
    craint: TOUT, faiblesse: "Créer en prenant ton temps, rien que pour toi. Ton art, au choix.",
    arrive: [{ who: "mina", say: "Elle te fait courir pour que tu ne crées plus. Ralentis. Prends le temps de créer quelque chose. Rien que pour toi." },
      { who: "mina", say: "Elle te noie sous les rappels. Pose tout. Prends le temps de créer une chose. Une seule." },
      { who: "mina", say: "*Très bas.* Pas maintenant, les questions. Prends ton temps. Crée." }],
    parle: ["Vous n'avez pas le temps de créer, {nom}. Ce n'est pas grave. Confiez-moi votre temps : je le garde pour vous, vous n'aurez plus à y penser.", "Créer, ça prend du temps. Et le temps laisse venir les angoisses. Avancez. Ne vous arrêtez pas.", "Chez moi, rien ne se perd. Ni le temps, ni les gens. Rien. Ni personne."],
    pique: "*Elle regarde ce que tu fais, lentement.* Vous vous arrêtez… et rien de grave n'arrive ? Je ne comprends pas.",
    repousse: [{ who: "mina", say: "Les horloges ont ralenti. Tes heures sont là. Prends-les." },
      { who: "mina", say: "Les rappels sont tombés. *Elle ramasse une étiquette marquée « Opale ». Elle ne dit rien.*" },
      { who: "mina", say: "Partie. *un long silence* Merci d'avoir pris ton temps. Ne ⟨me demande¦me demandez⟩ pas pour l'étiquette. Pas encore." }] },
  // Nemor : la perfection, et la perfection, c'est le vide. Ce qui est raté, raturé, pas fini, il l'efface (ou le fige dans le marbre).
  // On le bat en montrant quelque chose d'imparfait, exprès. (Son passé est révélé dans la quête « L'Archiviste ».)
  { id: "archiviste", ennemi: "archiviste", miroir: "elise", lieu: "Atelier",
    quand: { jours: [1, 3], h: [20, 24] }, horaire: "le lundi et le mercredi, de 20 h à minuit, l'heure des registres",
    besoin: (m) => fini(m, "archiviste"),
    prend: { lab: "Tes œuvres visibles", reel: "oeuvres", de: 8, zero: "effacées" }, // le vrai nombre de tes œuvres
    craint: TOUT, faiblesse: "Quelque chose d'imparfait, montré exprès. Ton art, au choix : il ne sait pas effacer ce qu'on assume.",
    arrive: [{ who: "elise", say: "Il efface tout ce qui n'est pas parfait. Montre-lui quelque chose de raté. Exprès, et sans t'excuser." },
      { who: "elise", say: "Il fige tout pour que rien ne soit raté. Crée quelque chose qui bouge encore. Avec tes ratures." },
      { who: "elise", say: "Il veut le vide parfait. *Elle ne dit pas son nom.* Crée. Même faux. Surtout faux." }],
    parle: ["Article 1. Born X Burn, chapitre trois. Une rature. Imparfait. Effacé. Ce qui n'est pas parfait ne devrait pas exister.", "La perfection, c'est ce qui ne change plus. Et rien ne change moins que le vide.", "Élise. *un temps* Imparfaite. Elle aussi."],
    pique: "*Il lit. Il ne trouve rien à corriger : c'est raté exprès.* Non conforme. Non conforme.",
    repousse: [{ who: "elise", say: "Tes œuvres sont revenues. Même les brouillons. Surtout les brouillons." },
      { who: "elise", say: "Parti. *Elle referme un vieux registre qu'elle relisait.* Il était méticuleux. Pas comme ça." },
      { who: "elise", say: "Il a dit mon prénom. *un temps* Il ne le disait jamais, avant. Tes œuvres sont là. Toutes." }] },
  // Lazare : la légitimité. Le plus ambigu : on ne sait pas s'il veut t'aider ou te briser. Il ferme tes outils et te teste
  // (« Es-tu légitime ? assez bon ? assez digne ? »). On le bat en lui répondant (dans la bulle, à deux il faut s'accorder),
  // ou en créant sans attendre sa permission.
  { id: "chapeau", ennemi: "chapeau", miroir: "sayuri", lieu: "Toute la Station",
    quand: { h: [23, 3] }, horaire: "la nuit, de 23 h à 3 h, quand on doute le plus",
    besoin: (m) => fini(m, "nom_gratte"),
    prend: { lab: "Outils libres", de: 6, f: (x) => x + " / 6", zero: "fermés" },
    craint: TOUT, faiblesse: "Créer sans attendre sa permission, maintenant, sans préparer (ton art, au choix). Ou lui répondre, dans la bulle de Sayuri.",
    arrive: [{ who: "sayuri", say: "Il ferme tes outils. Il veut savoir si tu es « légitime ». Réponds-lui, ou crée. N'attends pas sa permission." },
      { who: "sayuri", say: "*Elle regarde la plaque rayée, sous son manteau. Elle ne dit rien.* Réponds-lui. Ou crée." },
      { who: "sayuri", say: "Ne me demande rien. Crée. Pour toi, pas pour lui." }],
    parle: ["Bonsoir, {nom}. N'aie pas peur. Je ne viens rien te prendre. Je viens te demander : es-tu légitime pour créer ?", "Une œuvre, ça se mérite. Tant que je n'ai pas mes réponses, tes outils restent fermés.", "Une autre aussi croyait n'avoir rien à prouver. Ça ne l'a pas sauvée."],
    pique: "*Il regarde ce que tu as fait sans attendre. Longtemps.* Tu n'as pas demandé la permission. … Bien.",
    repousse: [{ who: "sayuri", say: "Je ne sais jamais s'il veut nous aider ou nous briser. … Ne me demande pas qui c'était." },
      { who: "sayuri", say: "Rouvert. *Elle pose la main sur sa plaque.* Pas maintenant." },
      { who: "sayuri", say: "Un jour, je te dirai qui il était. Pas ce soir." }] },
  // Petit-Gris : un enfant qui a peur d'être jugé. Il éteint tout et prend la couleur : dans le noir, personne ne se moque.
  // La Station devient grise, puis le noir vivant monte (les fils noirs). On ne le chasse pas : on le voit (un dessin, un mot, une chanson).
  { id: "petit_gris", ennemi: "sans_couleur", miroir: "rei", lieu: "L'Atelier",
    quand: { jours: [3, 6], h: [15, 19] }, horaire: "le mercredi et le samedi après-midi, à l'heure des enfants",
    besoin: (m) => fini(m, "sans_couleur"),
    prend: { lab: "Couleur", de: 100, f: (x) => x + " %", zero: "invisible" },
    craint: TOUT, faiblesse: "Le voir : créer quelque chose pour lui, ton art au choix. Dans la lumière, personne ne se moque de lui.",
    arrive: [{ who: "rei", say: "Il a peur qu'on le juge. Il éteint tout. Fais quelque chose pour lui. Qu'il voie qu'on le voit." },
      { who: "rei", say: "Il joue à cache-cache dans le noir. Fais-lui quelque chose. Qu'il sache qu'on l'a trouvé." },
      { who: "rei", say: "Il a peur de quelqu'un. Il dit qu'« elle » range ceux qui ne sont pas assez bien. Crée-lui quelque chose. Vite." }],
    parle: ["Chut. Si tout est noir, personne ne peut se moquer. Ni de toi. Ni de moi.", "Si on ne te voit pas, on ne peut pas te dire que c'est raté. C'est malin, hein ?", "Elle est où ? Tu l'as vue ? Elle range tout le monde… Elle va me ranger."],
    pique: "*Il regarde ce que tu as fait. Il ne le mange pas.* C'est… pour moi ?",
    repousse: [{ who: "rei", say: "Il est reparti avec un peu de ⟨ta¦votre⟩ couleur. Et il a rallumé en partant." },
      { who: "rei", say: "Toutes les lumières sont revenues. Il a gardé ⟨ton¦votre⟩ mot." },
      { who: "rei", say: "Il a demandé où « elle » était. … Je sais pas de qui il parle. Pas encore." }] },
  // Silence : la peur de la douleur. Parler fait mal, alors il coud les voix : plus personne ne dit qui il est. Il ne parle pas.
  { id: "relieur", ennemi: "relieur", miroir: "ines", lieu: "Alexandrie",
    quand: { jours: [4], h: [16, 20] }, horaire: "le jeudi, de 16 h à 20 h, pendant le thé de l'Équipe",
    besoin: (m) => fini(m, "carnet"),
    prend: { lab: "Voix", de: 5, zero: "cousues" },
    craint: TOUT, faiblesse: "Créer ce qui dit qui tu es, malgré la peine. Ton art, au choix.",
    arrive: [{ who: "ines", say: "*Le fil passe entre ses lèvres. Elle arrache le point.* Il coud les voix pour qu'on n'ait plus mal. ⟨Dis qui tu es¦Dites qui vous êtes⟩. Comme ⟨tu veux¦vous voulez⟩, mais ⟨dis-le¦dites-le⟩." },
      { who: "ines", say: "*Elle regarde le point de couture longtemps.* … Crée. Vite." },
      { who: "ines", say: "Ce point-là… on me l'a appris. *Elle se tait.* ⟨Dis qui tu es¦Dites qui vous êtes⟩." }],
    parle: ["*Il ne dit rien. Il coud. Un fil gris passe d'une bouche à l'autre : plus de mots, plus de mal.*", "*Il pose une aiguille sur ⟨ta¦votre⟩ table. Puis il attend.*", "*Il tourne la page par le coin. Comme quelqu'un que tu connais.*"],
    pique: "*Il lâche son aiguille. Le fil se tend, puis casse.*",
    repousse: [{ who: "ines", say: "*Il t'a regardé longtemps, puis il est parti.* … J'ai cru que je ne parlerais plus jamais." },
      { who: "ines", say: "Il est reparti avec son aiguille. Le thé est froid. Je m'en fiche." },
      { who: "ines", say: "Il a tourné la page par le coin. *un temps* Pas maintenant." }] },
  // Blanc-Seing : pour elle, un nom est une condamnation. Ce qui dépasse finit visé : les rivalités, puis la ruine (elle a vu le Grand Noir).
  // Elle croit à l'uniformité, pas à l'identité : elle rend tout pareil pour protéger. La plus douce, la pire. Elle ne part jamais vaincue : « À bientôt. »
  // Sa faille : deux façons différentes, côte à côte, sans guerre. Rei ne sait pas que c'est sa mère, mais sa voix la trouble.
  { id: "sans_signature", ennemi: "sans_signature", miroir: "rei", elle: true, lieu: "Toute la Station",
    quand: { jourDuMois: [1], dates: ["12-31"] }, horaire: "le premier de chaque mois et le 31 décembre, toute la journée",
    besoin: (m) => fini(m, "sans_couleur"),
    prend: { lab: "Tes œuvres différentes", reel: "oeuvres", de: 8, zero: "toutes pareilles" },
    craint: TOUT, faiblesse: "Créer quelque chose qui ne ressemble qu'à toi. Ton art, au choix : elle ne sait pas quoi faire d'une différence qui ne fait la guerre à personne.",
    arrive: [{ who: "rei", say: "*La voix de Rei tremble.* Elle rend tout pareil. ⟨Crée¦Créez⟩. Comme ⟨tu veux¦vous voulez⟩. Mais quelque chose qui ne ressemble qu'à ⟨toi¦vous⟩." },
      { who: "rei", say: "Elle fredonne. Je connais cet air… Non. ⟨Crée, toi¦Créez, vous⟩. Un truc que personne d'autre aurait fait." },
      { who: "rei", say: "Elle a dit « Rei ». Et sa voix… *Elle se tait.* ⟨Crée¦Créez⟩. À ⟨ta¦votre⟩ façon." }],
    parle: ["Bonsoir, {nom}. Tes œuvres ne ressemblent à aucune autre. On les remarque. Un jour, quelqu'un te le reprochera. Je les rends pareilles : personne ne fait la guerre à ce qui ressemble à tout le monde.",
      "Tu sais d'où viennent les guerres ? De ceux qui veulent être quelqu'un. Un nom, c'est une cible. *Elle fredonne.* Viens avec nous. Plus jamais seul, plus jamais visé.",
      "Rei. *Elle le dit tout doucement, comme un mot qu'on goûte.* Rei bricole encore, la nuit ? Ses machines ne ressemblent à aucune autre. C'est dangereux, ma petite."],
    pique: "*Elle regarde ⟨ta¦votre⟩ création longtemps.* Deux façons… côte à côte… et personne ne se bat ?",
    repousse: [{ who: "rei", say: "Elle n'est pas partie. Elle attend. *Elle renifle.* Je fais du café. Reste un peu, d'accord ?" },
      { who: "rei", say: "Elle a dit « à bientôt ». Elle le dit toujours. *un temps* Et elle fredonnait. Ça me serre, là. Reste un peu." },
      { who: "rei", say: "*un long silence* Sa voix… ça m'a fait comme quand on rentre à la maison. C'est bête. ⟨Reste, s'il te plaît¦Restez, s'il vous plaît⟩." }] },
];
// ses derniers mots, quand on l'a repoussé (dans la bulle de l'Effaceur, avant la fille)
export const DERNIER = {
  collectionneuse: "Vous vous êtes arrêté·e… et rien de grave n'est arrivé ? … Je repasserai.",
  archiviste: "Non conforme. … Je reviendrai quand ce sera parfait. Ce ne le sera jamais.",
  chapeau: "Ce n'est pas une preuve. C'est un début. Je reviendrai te demander.",
  petit_gris: "C'est… pour moi ? … Alors je rallume.",
  relieur: "*Il ⟨te¦vous⟩ regarde. Longtemps. Puis il s'en va.*",
  sans_signature: "Encore une différence… Tu vas souffrir, tu sais. … À bientôt, {nom}.",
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
