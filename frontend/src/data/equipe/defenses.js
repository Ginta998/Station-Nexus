// Sayuri dans la bulle de l'artiste (27 déc. 2026, Brichel : « il faut être précis, il faut rassurer »).
// Tout ce qu'elle dit ici est vrai dans le code : backend/garde.py (Punk), sentinelle.py (pièges, quarantaine), remparts.py (question de secours,
// filigrane, liens, double clé). Un chiffre qui change là-bas se change ici. Elle rassure sans donner le plan
// (Brichel : « elle ne va pas trop en révéler ») : ce qui protège, jamais où, ni à partir de combien.
import { getDefense } from "@/lib/api";
import { estPlateforme } from "@/lib/plateforme";

// le relevé du jour, demandé dès qu'on ouvre la liste de l'Équipe : elle répond avec de vrais chiffres, ou elle dit qu'elle ne les a pas
let R = null, quand = 0;
export const relever = () => { if (Date.now() - quand < 60e3) return; quand = Date.now(); getDefense().then((d) => { R = d; }).catch(() => { R = null; quand = 0; }); };
const s = (n) => (n > 1 ? "s" : "");
export function etat(d = R) {
  if (!d) return { k: "rien", say: "Mes relevés ne sont pas encore arrivés, et je ne réponds pas au hasard. Ouvre ma page : tout y est, visite par visite." };
  const L = (d.suspects || []).filter((x) => !x.mine), libres = L.filter((x) => x.level >= 3 && !x.blocked).length, b = (d.blocks || []).length + (d.comptes || []).length;
  if (libres) return { k: "voir", say: `Je préfère que tu regardes. ${libres} adresse${s(libres)} ${libres > 1 ? "ont" : "a"} forcé plusieurs portes, et ${libres > 1 ? "elles ne sont pas" : "elle n'est pas"} encore bloquée${s(libres)}.` };
  if (L.length) return { k: "vu", say: `Oui. ${L.length} adresse${s(L.length)} ${L.length > 1 ? "ont" : "a"} cherché où il ne faut pas, et n'${L.length > 1 ? "ont" : "a"} trouvé que mes portes vides.${b ? ` ${b} en quarantaine.` : ""}` };
  return { k: "calme", say: `Oui. Je viens de relire mes relevés : aucune visite suspecte.${b ? ` ${b} en quarantaine, et ça y reste.` : " Personne en quarantaine."}` };
}
const D = [["Contre les robots ?", "robots"], ["Contre les pirates ?", "pirates"], ["Si on vole mon compte ?", "compte"], ["Si on copie mes œuvres ?", "copie"], ["Et l'argent ?", "argent"]];
const autres = (k) => D.filter(([, x]) => x !== k).map(([me, go]) => ({ me, go })), PAGE = { me: "Ouvre-moi ta page.", act: "securite", go: null };
const suite = (k, me, go) => [{ me, go }, { me: "Et le reste ?", go: "def_" + k }, { me: "Merci, Sayuri.", go: "menu" }];
const TETE = [{ me: "Ma Station est protégée ?", go: "sure" }, { me: "Montre-moi tes défenses.", go: "defenses" }, { me: "Tout ça, c'est de l'IA ?", go: "ia" }, { me: "Punk, il fait quoi ?", go: "robots" }, { me: "Pourquoi autant de défenses ?", go: "pourquoi" }, { me: "Et les Effaceurs ?", go: "effaceurs" }, { me: "Et moi, je peux faire quoi ?", go: "moi" }, { me: "Merci, c'est tout.", go: null }];

export const sayuriPont = (n) => ({
  id: "pont_sayuri", start: () => "salut",
  nodes: {
    salut: { expr: "sourire", say: `Sayuri, à la tour. Je t'écoute${n ? ", " + n : ""}.`, choices: TETE },
    menu: { expr: "neutre", say: ["Autre chose ?", "Je t'écoute."], choices: TETE },
    sure: { expr: "serieuse", say: () => etat().say, choices: [PAGE, { me: "Comment tu fais ?", go: "defenses" }, { me: "Merci, Sayuri.", go: "menu" }] },
    defenses: { expr: "neutre", say: "Chaque menace a sa défense. De quoi tu as peur ?", choices: [...D.map(([me, go]) => ({ me, go })), { me: "De rien, merci.", go: "menu" }] },
    ...Object.fromEntries(D.map(([, k]) => ["def_" + k, { expr: "neutre", say: ["Lequel ?", "Vas-y."], choices: [...autres(k), { me: "C'est bon, merci.", go: "menu" }] }])),

    // sa mission, et pourquoi elle ne dit pas tout
    pourquoi: { expr: "serieuse", say: "Parce que l'art est précieux. Une œuvre, c'est des mois de ta vie. Personne ne la vole, personne n'entre dans ton compte à ta place, personne n'efface ton nom. C'est tout mon travail.", choices: [{ me: "Tu me dis tout ?", go: "secret" }, { me: "Montre-moi tes défenses.", go: "defenses" }, { me: "Merci, Sayuri.", go: "menu" }] },
    secret: { expr: "neutre", say: "Non. Je te dis ce qui te protège, pas où c'est caché. Quelqu'un de mal intentionné pourrait nous écouter. Un Effaceur aussi.", choices: [{ me: "Un Effaceur ?", go: "effaceurs" }, { me: "Je comprends.", go: "menu" }] },
    // les Effaceurs : elle prévient, elle ne raconte pas la suite de l'histoire
    effaceurs: { expr: "inquiete", say: "*Elle baisse la voix.* Ils prennent les noms d'abord, puis la couleur, puis le temps. Une œuvre sans nom, plus personne ne la défend. C'est pour ça que je tiens les portes.", choices: [{ me: "Comment je les reconnais ?", go: "effaceurs2" }, { me: "Comment je m'en protège ?", go: "effaceurs3" }, { me: "Merci, Sayuri.", go: "menu" }] },
    effaceurs2: { expr: "serieuse", say: "Il fait froid, les sons s'étouffent, et Punk se met à bafouiller. Si ça arrive, ne leur donne rien. Surtout pas ton nom. Et appelle-moi.", choices: [{ me: "Comment je m'en protège ?", go: "effaceurs3" }, { me: "D'accord.", go: "menu" }] },
    effaceurs3: { expr: "sourire", say: "Signe ce que tu fais. Crée, même un peu. Et laisse entrer des gens : ils n'ont jamais pris une Station vivante.", choices: [{ me: "Je crée quelque chose.", act: "feuille:dessiner", go: null }, { me: "Merci, Sayuri.", go: "menu" }] },

    // Punk : une preuve de travail, comme les CAPTCHA invisibles
    robots: { who: "punk", expr: "neutre", say: "*Punk roule jusqu'à toi, s'arrête net, et clignote deux fois.*\n« Bip. Bip-bip. »", choices: [{ me: "Salut, Punk. Il dit quoi ?", go: "robots1" }] },
    robots1: { expr: "sourire", say: "Il dit bonjour. Punk, c'est notre CAPTCHA, mais tu ne coches rien. Avant une inscription, une connexion ou un commentaire, il fait résoudre un petit calcul à l'appareil, en silence.", choices: suite("robots", "En quoi ça arrête un robot ?", "robots2") },
    robots2: { expr: "serieuse", say: "Pour toi, c'est une fraction de seconde. Pour un robot qui envoie mille messages, c'est mille calculs, et Punk les durcit à mesure. Il a un autre tour dans sa coque. Celui-là, je le garde pour moi.", choices: suite("robots", "Et ça passe par Google ?", "robots3") },
    robots3: { expr: "neutre", say: "Non. Punk tourne chez nous. Personne d'autre ne sait que tu es passé.", next: "robots4" },
    robots4: { who: "punk", expr: "neutre", say: "*Trois bips, très fiers. Il fait demi-tour et repart vérifier la porte.*", choices: [{ me: "Bravo, Punk.", go: "def_robots" }] },

    pirates: { expr: "serieuse", say: "J'ai posé de fausses portes. Un visiteur ne tombe jamais dessus. Un pirate, si. Dès que je vois qu'il force, son adresse part en quarantaine, et tu reçois l'alerte rouge.", choices: suite("pirates", "Et si tu te trompes de personne ?", "pirates2") },
    pirates2: { expr: "neutre", say: "Elle peut t'écrire, même bloquée, et toi seul rouvres. Un simple curieux, je ne le bloque pas : je le note, et tu décides.", next: "def_pirates" },

    compte: { expr: "serieuse", say: "Un appareil inconnu, ou trois mots de passe ratés, et je pose la question de secours. Rien ne s'ouvre avant la bonne réponse. Trois erreurs : le compte est en quarantaine.", choices: suite("compte", "Et mon mot de passe, tu le vois ?", "compte2") },
    compte2: { expr: "neutre", say: "Non. Il est transformé avant d'être rangé, et ça ne se fait que dans un sens. Même en ouvrant le coffre, on ne peut pas le lire.", next: "def_compte" },

    copie: { expr: "neutre", say: "Chaque texte que je sers porte une marque invisible, propre à son lecteur. Collé ailleurs, il me dit à qui je l'avais donné. Et tes films passent par un lien qui meurt au bout de trois heures.", choices: suite("copie", "Et une capture d'écran ?", "copie2") },
    copie2: { expr: "serieuse", say: "Ça, personne ne sait l'empêcher. Je préfère te le dire. Mais sur une œuvre payante, coche « Filigrane visible » : le pseudo du lecteur reste écrit dessus.", next: "def_copie" },

    argent: { expr: "neutre", say: "Les cartes passent par Stripe, jamais par la Station. Je n'en garde aucun numéro. On ne peut pas voler ce qui n'est pas là.", next: "def_argent" },

    // « Non, c'est du code » (Brichel)
    ia: { expr: "serieuse", say: "Non, c'est du code. Des règles écrites à la main. Quelqu'un force une porte, je ferme. Rien ne devine, rien n'apprend tout seul : chaque décision a une raison, et je peux te la montrer.", choices: [{ me: "Une IA lit mes œuvres ?", go: "ia2" }, { me: "Et l'Équipe, vous êtes des IA ?", go: "ia3" }, { me: "Merci, Sayuri.", go: "menu" }] },
    ia2: { expr: "serieuse", say: () => "Aucune défense ne lit tes œuvres ni tes messages. Et les robots d'IA qui viennent se servir sont refusés à l'entrée. Certains trichent. C'est pour eux que Punk et les fausses portes existent." + (estPlateforme() ? " La seule IA ici, c'est ton assistant personnel, et c'est toi qui l'allumes." : ""), next: "menu" },
    ia3: { expr: "sourire", say: "Non plus. Nos mots sont écrits à l'avance, un par un. C'est pour ça que Rei bafouille toujours au même endroit.", next: "menu" },

    moi: { expr: "neutre", say: "Trois choses. La double clé : un code sur ton téléphone, en plus du mot de passe. Une question de secours. Et une sauvegarde par mois.", choices: [{ me: "On règle ça.", act: "securite", go: null }, { me: "La sauvegarde n'est pas automatique ?", go: "sauv" }, { me: "Et fermer mon Atelier ?", go: "portail" }, { me: "Plus tard.", go: "menu" }] },
    sauv: { expr: "serieuse", say: "Non. Tu la télécharges depuis ma page, en un seul fichier, et tu la gardes chez toi. Pour une œuvre abîmée, pas besoin : elle a son historique, et tu reviens à la version d'avant.", choices: [PAGE, { me: "D'accord.", go: "menu" }] },
    portail: { expr: "neutre", say: "Un code à quatre chiffres au portail. Quelqu'un prend ton téléphone ? Il reste dehors.", choices: [{ me: "Je mets un code.", act: "os:reglage:securite", go: null }, { me: "Plus tard.", go: "menu" }] },
  },
});
