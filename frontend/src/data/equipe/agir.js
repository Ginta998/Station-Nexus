// 26 déc. 2026 (Brichel) : « il faut qu'elles aident vraiment, qu'elles guident, qui mène directement là où il faut ».
// Une phrase, puis l'endroit exact. Jamais une encyclopédie. Pour l'artiste, chez lui.
//   Rei : où sont les choses, habiller, réparer · Élise : un seul artefact, avec la raison · Inès : une chose à faire aujourd'hui · Mina : « J'ai un problème »
// Actes : feuille:mode:minutes (la feuille, sur place) · os:x (NexusOS ouvre l'endroit) · app:page · fiche:module (Nexus Shop) · probleme · messages · nav:/…  (lib/agirEquipe.js)
import { aModule } from "@/lib/modulesEtat";
import { tirerDefi } from "@/data/equipe/defis";

const PB = "probleme";
const T = (x) => `« ${x} »`;

/* ---------- Rei : l'Atelier ---------- */
const REI = {
  // 26 déc. (Brichel : « le Module 3, s'entourer et créer, c'est pour Rei ») : créer, tenir, ne pas rester seul
  sans: ["defi"],
  tete: [{ me: "Où est… ?", go: "ou" }, { me: "Je bloque.", go: "bloque" }, { me: "Nexus OS, ça sait faire quoi ?", go: "nxo" }],
  fin: [{ me: "Quelque chose ne marche pas.", go: "panne" }],
  nodes: {
    ou: { expr: "sourire", say: ["⟨Dis-moi¦Dites-moi⟩ quoi, je ⟨t'y¦vous y⟩ emmène. *Elle sort son trousseau de clés.*", "Je connais chaque couloir. ⟨Tu cherches¦Vous cherchez⟩ quoi ?"],
      choices: [{ me: "Un texte, une image, une idée.", go: "ou_doc" }, { me: "Un artefact.", go: "ou_art" }, { me: "Mes œuvres.", act: "nav:/atelier?etape=publier", go: null }, { me: "Mes ventes, mes commandes.", act: "nav:/atelier?etape=comptes", go: null }, { me: "Un réglage.", go: "ou_reg" }] },
    ou_doc: { expr: "neutre", say: "⟨Tape¦Tapez⟩ trois lettres, la recherche fouille tout. Si le nom ⟨t'échappe¦vous échappe⟩, tout est rangé dans le Drive.",
      choices: [{ me: "⟨Ouvre¦Ouvrez⟩ la recherche.", act: "os:recherche", go: null }, { me: "⟨Ouvre¦Ouvrez⟩ le Drive.", act: "app:universes", go: null }, { me: "Mes images.", act: "app:@galerie", go: null }] },
    ou_art: { expr: "heureuse", say: "Ils sont tous au même endroit : Toutes les applis. Pour en garder un sous la main, un appui long dessus, et je le pose sur ⟨ton¦votre⟩ bureau.",
      choices: [{ me: "⟨Montre-moi¦Montrez-moi⟩.", act: "os:applis", go: null }, { me: "Je n'ai pas encore le bon.", act: "appel:elise", go: null }] },
    ou_reg: { expr: "neutre", say: "Lequel ?", choices: [{ me: "Les sons.", act: "os:reglage:son", go: null }, { me: "Le démarrage.", act: "os:reglage:demarrage", go: null }, { me: "La sécurité.", act: "os:reglage:securite", go: null }, { me: "Tous les réglages.", act: "app:settings", go: null }] },
    // 27 déc. (Brichel : « Rei ne parle pas assez de Nexus OS ») : une phrase par chose, et elle y emmène
    nxo: { expr: "heureuse", say: "*Elle tapote l'écran, toute fière.* C'est ⟨ton¦votre⟩ bureau, comme sur un ordinateur, mais fait pour créer. Chaque artefact est une appli. ⟨Tu veux¦Vous voulez⟩ voir quoi ?",
      choices: [{ me: "Les applis.", go: "nxo_app" }, { me: "Les widgets.", go: "nxo_wid" }, { me: "Le changer de tête.", go: "nxo_prof" }, { me: "La barre du bas.", go: "nxo_dock" }, { me: "La recherche.", go: "nxo_cher" }, { me: "Créer sans être dérangé.", go: "nxo_foc" }, { me: "Merci, Rei.", go: "menu" }] },
    nxo_app: { expr: "neutre", say: "Le Manuscrit pour écrire, le Carnet pour dessiner, le Drive pour ranger. ⟨Tu en ajoutes¦Vous en ajoutez⟩ au Nexus Shop, et celles qui ne servent pas, je les démonte.", choices: [{ me: "⟨Montre-moi¦Montrez-moi⟩ les miennes.", act: "os:applis", go: null }, { me: "Et quoi d'autre ?", go: "nxo" }] },
    nxo_wid: { expr: "heureuse", say: "Des petits morceaux d'appli posés sur le bureau. L'heure, une vidéo, ⟨tes¦vos⟩ tâches. ⟨Tu les places¦Vous les placez⟩ où ⟨tu veux¦vous voulez⟩, et je n'y touche plus.", choices: [{ me: "J'en ajoute un.", act: "os:widgets", go: null }, { me: "Je déplace les miens.", act: "os:modifier", go: null }, { me: "Et quoi d'autre ?", go: "nxo" }] },
    nxo_prof: { expr: "heureuse", say: "Le fond, les couleurs, la police, les icônes. Et quand c'est beau, ⟨garde-le¦gardez-le⟩ en profil : un profil par projet, et ⟨tu changes¦vous changez⟩ tout le bureau d'un coup.", choices: [{ me: "J'habille mon bureau.", act: "os:habiller", go: null }, { me: "Et quoi d'autre ?", go: "nxo" }] },
    nxo_dock: { expr: "neutre", say: "Six boutons qui ⟨te¦vous⟩ suivent partout : créer, publier, les applis, ⟨tes¦vos⟩ comptes, le Voyage, et nous. Un appui long sur Créer, et une feuille s'ouvre.", choices: [{ me: "⟨Ouvre¦Ouvrez⟩ une feuille.", act: "feuille:ecrire", go: null }, { me: "Je règle la barre.", act: "os:dock", go: null }, { me: "Et quoi d'autre ?", go: "nxo" }] },
    nxo_cher: { expr: "neutre", say: "Trois lettres, et elle retrouve un texte, une appli, un réglage, une œuvre. Moi, je range. Elle, elle se souvient d'où.", choices: [{ me: "J'essaie.", act: "os:recherche", go: null }, { me: "Et quoi d'autre ?", go: "nxo" }] },
    nxo_foc: { expr: "sourire", say: "*Elle baisse la voix.* Le Focus. Vingt-cinq minutes, une seule chose à l'écran. Je monte la garde devant la porte.", choices: [{ me: "⟨Ferme¦Fermez⟩ la porte.", act: "app:@focus", go: null }, { me: "Et quoi d'autre ?", go: "nxo" }] },
    bloque: { expr: "sourire", say: ["*Elle pousse un tabouret vers ⟨toi¦vous⟩.* Ça arrive à toutes les machines. Qu'est-ce qui coince ?", "On regarde ça ensemble. Ça coince où ?"],
      choices: [{ me: "Ma page est vide.", go: "b_vide" }, { me: "J'ai trop de projets.", go: "b_trop" }, { me: "Je n'ai personne avec moi.", go: "b_seul" }, { me: "Je n'avance plus.", go: "b_lent" }, { me: "Je n'arrive pas à le faire bien.", go: "b_dur" }] },
    b_vide: { expr: "heureuse", say: "Huit minutes. ⟨Écris¦Écrivez⟩ ou ⟨dessine¦dessinez⟩ n'importe quoi, sans ⟨t'arrêter¦vous arrêter⟩. L'envie vient après le premier trait, jamais avant.",
      choices: [{ me: "J'écris.", act: "feuille:ecrire:8", go: null }, { me: "Je dessine.", act: "feuille:dessiner:8", go: null }, { me: "⟨Donne-moi¦Donnez-moi⟩ une idée.", go: "b_idee" }] },
    b_idee: { expr: "heureuse", say: () => `*Elle sort un papier plié de sa poche.* « ${tirerDefi()} »`, choices: [{ me: "J'essaie.", act: "feuille:defi", go: null }, { me: "Une autre.", go: "b_idee" }, { me: "Merci, Rei.", go: "menu" }] },
    b_trop: { expr: "neutre", say: "Un grand, deux petits. Pas plus. Le grand avance chaque semaine, les petits ⟨te¦vous⟩ reposent du grand. Les autres ne sont pas morts, ils attendent dans l'Inbox.",
      choices: [{ me: "Je range ça.", act: "app:tasks", go: null }, { me: "Et si je me trompe ?", go: "b_trompe" }, { me: "Merci, Rei.", go: "menu" }] },
    b_trompe: { expr: "sourire", say: "Alors ⟨tu échangeras¦vous échangerez⟩ dans un mois. Une pièce mal montée, ça se démonte. Une pièce jamais montée, on ne saura jamais.", next: "menu" },
    b_seul: { expr: "heureuse", say: "Moi, je répare mieux quand Élise me passe les outils. ⟨Trouve¦Trouvez⟩ une personne. ⟨Proposez¦Proposez⟩ quelque chose de petit, à deux, avec une date.".replace("⟨Proposez¦Proposez⟩", "⟨Propose¦Proposez⟩"),
      choices: [{ me: "J'écris à quelqu'un.", act: "nav:/atelier?etape=publier/gens", go: null }, { me: "Je l'invite dans mon Atelier.", act: "nav:/voyage", go: null }, { me: "Plus tard.", go: "menu" }] },
    b_lent: { expr: "sourire", say: "Une phrase par jour. Ou un trait. Toujours à la même heure. Si ⟨tu rates¦vous ratez⟩ un jour, ⟨tu reprends¦vous reprenez⟩ le lendemain, et on n'en parle plus.",
      choices: [{ me: "Je fais celle d'aujourd'hui.", act: "feuille:ecrire", go: null }, { me: "⟨Ferme-moi¦Fermez-moi⟩ la porte vingt-cinq minutes.", act: "app:@focus", go: null }, { me: "Merci, Rei.", go: "menu" }] },
    b_dur: { expr: "neutre", say: "⟨Refais-le¦Refaites-le⟩ en tout petit, une seule difficulté à la fois. Puis ⟨dors¦dormez⟩ dessus. Je te jure, la nuit serre des boulons.".replace("Je te jure", "Je ⟨te¦vous⟩ jure"),
      choices: [{ me: "Je réessaie en petit.", act: "feuille:dessiner", go: null }, { me: "Merci, Rei.", go: "menu" }] },
    panne: { expr: "serieuse", say: "*Elle pose sa clé.* ⟨Écris-le¦Écrivez-le⟩ avec ⟨tes¦vos⟩ mots, même vite. Ça part à la tour, avec la page où ⟨tu es¦vous êtes⟩. La réponse arrive dans ⟨tes¦vos⟩ Messages.",
      choices: [{ me: "Je l'écris.", act: PB, go: null }, { me: "Plus tard.", go: "menu" }] },
  },
};

/* ---------- Élise : deux questions, un seul conseil ---------- */
// [réponse, module ("" : déjà dans chaque Atelier), page, nom, la raison]
const CONSEILS = {
  histoire: ["J'écris une histoire.", "Une histoire. *Elle rapproche sa chaise.* Et là, ⟨tu voudrais¦vous voudriez⟩ quoi ?", [
    ["L'écrire, enfin.", "", "manuscrit", "Le Manuscrit", "Parce que ⟨tu écris¦vous écrivez⟩ directement au vrai format, roman ou scénario. La mise en page ne ⟨t'arrête¦vous arrête⟩ plus."],
    ["Ne plus me perdre dans mon univers.", "drive", "universes", "Le Nexus Drive", "Parce que chaque personnage et chaque lieu y a sa fiche. ⟨Tu n'as¦Vous n'avez⟩ plus à tout porter dans ⟨ta¦votre⟩ tête."],
    ["La voir en images.", "calques", "storyboard", "Le Storyboard", "Parce qu'on voit ce qui cloche dans une scène dès qu'on la découpe en plans."]]],
  images: ["Je dessine.", "*Ses yeux brillent.* Et là, ⟨tu voudrais¦vous voudriez⟩ quoi ?", [
    ["Dessiner, tout simplement.", "carnet", "carnet", "Le Carnet", "Parce que ⟨tu l'ouvres¦vous l'ouvrez⟩ et la page est là. Papier, pinceaux, calques, rien d'autre."],
    ["Trouver une pose.", "mannequin", "mannequin", "Le Mannequin", "Parce que ⟨tu le plies¦vous le pliez⟩ comme ⟨tu veux¦vous voulez⟩, et ⟨tu gardes¦vous gardez⟩ la pose pour la prochaine fois."],
    ["Retrouver l'envie.", "grib", "gribouille", "Gribouille du jour", "Parce qu'il ne demande qu'un petit dessin par jour. C'est souvent assez pour repartir."],
    ["Montrer mon chemin.", "avap", "avantapres", "Avant / après", "Parce que les gens s'attachent à une œuvre quand ils voient d'où elle vient."]]],
  film: ["Je filme.", "Alors, ⟨tu en es¦vous en êtes⟩ où ?", [
    ["J'écris le scénario.", "", "manuscrit", "Le Manuscrit", "Parce qu'il écrit au format scénario tout seul. ⟨Tu penses¦Vous pensez⟩ à la scène, pas aux marges."],
    ["Je prépare le tournage.", "calques", "storyboard", "Le Storyboard", "Parce qu'un plan dessiné, même mal, évite une heure de discussion sur le plateau."],
    ["Je cherche qui y croira.", "presse", "presse", "La Présentation", "Parce qu'un projet clair en quelques pages se montre à un producteur, à une mairie, à une équipe."]]],
  son: ["Je fais de la musique.", "*Elle fredonne.* Et là, ⟨tu voudrais¦vous voudriez⟩ quoi ?", [
    ["Garder mes morceaux en cours.", "", "maquettes", "Les Maquettes", "Parce que chaque version reste, et ⟨tu peux¦vous pouvez⟩ la faire écouter à quelqu'un avant de la finir."],
    ["Parler au micro.", "podcast", "podcasts", "Les Podcasts", "Parce que ⟨ta¦votre⟩ voix crée un lien qu'une affiche ne crée pas."],
    ["De la musique pendant que je crée.", "radio", "radio", "La Radio", "Parce qu'elle continue pendant que ⟨tu travailles¦vous travaillez⟩, sans changer de fenêtre."]]],
  tenir: ["Je veux m'organiser.", "*Elle rit doucement.* Moi aussi, avant. Qu'est-ce qui ⟨te¦vous⟩ pèse le plus ?", [
    ["Je ne sais pas par quoi commencer.", "cock", "tasks", "Le Cockpit", "Parce que ⟨tu y poses¦vous y posez⟩ tout ce qui tourne dans ⟨ta¦votre⟩ tête, et il n'en reste qu'une chose à faire."],
    ["Les papiers, l'Urssaf.", "comptes", "comptes", "Échéances et Urssaf", "Parce qu'il ⟨te¦vous⟩ montre quoi déclarer, et quand."],
    ["Vendre sur un salon.", "stand", "stand", "Le Stand", "Parce que c'est ⟨ta¦votre⟩ caisse, dans ⟨ta¦votre⟩ poche, et le soir les comptes sont faits."],
    ["Trouver une résidence, un prix.", "candid", "candidatures", "Les Candidatures", "Parce qu'une date limite oubliée, c'est un an d'attente."],
    ["Écrire à ceux qui me suivent.", "news", "newsletter", "La Newsletter", "Parce que ce lien-là est à ⟨toi¦vous⟩. Aucun réseau ne peut ⟨te¦vous⟩ le prendre."]]],
};
export const MODULES_CONSEILLES = Object.values(CONSEILS).flatMap(([, , L]) => L.map(([, mod, page]) => [mod, page]));
// Les nouveautés (26 déc., Brichel : « pour Élise c'est surtout les nouveautés ou artefacts récents »). Les dates sont celles du Nexus Shop (nw) ; le reste vient avec l'Atelier.
// [module ("" : déjà là), page, date, nom, ce qu'il change pour l'artiste]
export const NEUFS = [
  ["", "maquettes", "2026-12-24", "Les Maquettes", "⟨Tes¦Vos⟩ morceaux en travail, version par version, et quelqu'un peut les écouter avant tout le monde."],
  ["presse", "presse", "2026-12-23", "La Présentation, refaite", "Des diapos, un dossier, un pitch : de quoi convaincre quelqu'un sans chercher ⟨tes¦vos⟩ mots."],
  ["livret", "livret", "2026-12-23", "Le Livret, refait", "Des pages qu'on tourne vraiment. On feuillette ⟨ton¦votre⟩ travail au lieu de le faire défiler."],
  ["mannequin", "mannequin", "2026-12-22", "Le Mannequin", "Il prend la pose aussi longtemps qu'il ⟨te¦vous⟩ faut, sous la lumière que ⟨tu choisis¦vous choisissez⟩."],
  ["", "@galerie", "2026-12-18", "Ma galerie", "Toutes ⟨tes¦vos⟩ images au même endroit, et ⟨tes¦vos⟩ murs d'inspiration."],
  ["", "@web", "2026-12-18", "Le Navigateur", "Internet dans une fenêtre, à côté de ⟨ton¦votre⟩ travail."],
];
const RECENT = 45 * 864e5;
// du plus récent au plus ancien, en commençant par ce que l'artiste n'a pas encore ; trois, pas plus
export const neufs = (t = Date.now()) => NEUFS.filter(([, , d]) => t - new Date(d) < RECENT && t >= new Date(d)).sort((a, b) => (!!a[0] && !aModule(a[0]) ? 0 : 1) - (!!b[0] && !aModule(b[0]) ? 0 : 1) || b[2].localeCompare(a[2])).slice(0, 3);
// dans « À qui veux-tu parler ? », une ligne sous son nom, tant qu'on n'est pas allé la voir
const VU = "nx-elise-vu";
export const neufElise = () => { const L = NEUFS.filter(([, , d]) => Date.now() - new Date(d) < RECENT); if (!L.length) return ""; const x = L.reduce((a, b) => (b[2] > a[2] ? b : a)); try { if ((localStorage.getItem(VU) || "") >= x[2]) return ""; } catch (_) { return ""; } return "Nouveau : " + x[3].replace(/, refaite?$/, ""); };
const vuElise = () => { try { localStorage.setItem(VU, new Date().toISOString().slice(0, 10)); } catch (_) { /* rien */ } };
const Q_NEUF = { me: "Quoi de neuf ?", go: "e_neuf_0" }, Q_QUOI = { me: "Quel artefact pour moi ?", go: "e_quoi" };
const ELISE = { tete: [Q_NEUF, Q_QUOI], fin: [], nodes: { e_quoi: { expr: "heureuse", say: "*Elle sort son carnet.* Deux questions, pas plus. ⟨Tu fais¦Vous faites⟩ quoi, en ce moment ?", choices: Object.entries(CONSEILS).map(([k, [me]]) => ({ me, go: "e_" + k })) } } };
Object.entries(CONSEILS).forEach(([k, [, q, L]]) => {
  ELISE.nodes["e_" + k] = { expr: "sourire", say: q, choices: L.map(([me], i) => ({ me, go: `e_${k}_${i}` })) };
  L.forEach(([, mod, page, nom, pourquoi], i) => {
    const la = () => !mod || aModule(mod);
    ELISE.nodes[`e_${k}_${i}`] = { expr: "heureuse", say: () => `${nom}. ${pourquoi}${la() ? "\n⟨Tu l'as¦Vous l'avez⟩ déjà." : ""}`,
      choices: [{ me: "⟨Ouvre-le-moi¦Ouvrez-le-moi⟩.", act: "app:" + page, go: null, if: la }, { me: "⟨Montre-le-moi¦Montrez-le-moi⟩.", act: "fiche:" + mod, go: null, if: () => !la() }, { me: "Ce n'est pas ça.", go: "e_quoi" }, { me: "Merci.", go: "menu" }] };
  });
});

const nouveautes = () => { const L = neufs(); const N = {}; if (!L.length) N.e_neuf_0 = { expr: "sourire", say: "Rien de neuf ce mois-ci. *Elle montre l'établi du fond.* Ça sèche encore. ⟨Tu veux¦Vous voulez⟩ que je ⟨te¦vous⟩ conseille plutôt ?", choices: [Q_QUOI, { me: "Une autre fois.", go: "menu" }] };
  L.forEach(([mod, page, , nom, dit], i) => { const la = !mod || aModule(mod); N["e_neuf_" + i] = { expr: "heureuse", say: `${nom}. ${dit}`, choices: [la ? { me: "⟨Ouvre-le-moi¦Ouvrez-le-moi⟩.", act: "app:" + page, go: null } : { me: "⟨Montre-le-moi¦Montrez-le-moi⟩.", act: "fiche:" + mod, go: null }, ...(L[i + 1] ? [{ me: "Et avant ça ?", go: "e_neuf_" + (i + 1) }] : []), { me: "Merci.", go: "menu" }] }; }); return N; };

/* ---------- Inès : une seule chose à faire aujourd'hui, d'après la vraie Station ---------- */
// ctx.elan : voir lib/elan.js. Une règle ne parle que si elle est vraie ; la première passe devant.
// quand tout est en ordre : une chose pour ton public ou tes ventes, jamais deux fois la même de suite.
// Créer et s'entourer, c'est Rei ; rassurer et finir une œuvre, c'est Mina (26 déc., Brichel).
const LIENS = [
  ["⟨Choisis¦Choisissez⟩ une personne qui ⟨te¦vous⟩ suit depuis longtemps. ⟨Dis-lui¦Dites-lui⟩ merci, par son prénom.", "⟨Écris-lui¦Écrivez-lui⟩.", "nav:/atelier?etape=publier/gens"],
  ["Une seule œuvre cette semaine. Un détail aujourd'hui sur ⟨tes¦vos⟩ réseaux, le lien vendredi.", "⟨Montre-moi¦Montrez-moi⟩ les images.", "nav:/atelier?etape=publier/tous"],
  ["Une lettre à ⟨tes¦vos⟩ abonnés, sans rien vendre. Trois lignes sur ⟨ta¦votre⟩ semaine. C'est celle-là qu'on ouvre.", "J'écris la lettre.", "app:newsletter", "news"],
  ["⟨Regarde¦Regardez⟩ ce que ⟨ton¦votre⟩ public lit vraiment. C'est souvent autre chose que ce qu'on croit.", "⟨Montre-moi¦Montrez-moi⟩.", "app:stats", "stats"],
  ["⟨Relis tes¦Relisez vos⟩ prix. S'ils n'ont pas bougé depuis un an, ⟨tu gagnes¦vous gagnez⟩ moins qu'avant.", "J'y vais.", "nav:/atelier?etape=comptes/chiffres"]];
const lien = (e) => { const L = LIENS.filter((x) => !x[3] || aModule(x[3])); return L[e.tour % L.length]; };
/* 26 déc. (Brichel : « Inès se répète ») : ce que tu as noté, ou là où tu es allé, elle n'en reparle pas avant une semaine ; quelqu'un qui attend, le lendemain.
   Si c'est réglé, la règle ne parle plus d'elle-même. Une autre œuvre dans le même cas, c'est un autre sujet. */
const MEM = "nx-ines-notes", J1 = 864e5;
const lireNotes = () => { try { return JSON.parse(localStorage.getItem(MEM) || "{}") || {}; } catch (_) { return {}; } };
const sujet = (x, e) => { const o = { bientot: e.bientot, neuf: e.neuf }[x.k]; return x.k + (o ? "." + o.id : x.k === "commandes" || x.k === "messages" ? "." + e[x.k] : ""); };
export const noterElan = (cle) => { const n = lireNotes(), t = Date.now(); Object.keys(n).forEach((k) => { if (typeof n[k] !== "number" || (k !== "tour" && t - n[k] > 30 * J1)) delete n[k]; }); if (cle === "lien") n.tour = (n.tour || 0) + 1; else n[cle] = t; try { localStorage.setItem(MEM, JSON.stringify(n)); } catch (_) { /* rien */ } };
export const elansDuJour = (e0, t = Date.now(), n = lireNotes()) => { const e = { ...e0, tour: n.tour || 0 }; return ELANS.filter((x) => x.si(e) && !(n[sujet(x, e)] && t - n[sujet(x, e)] < (x.k === "commandes" || x.k === "messages" ? J1 : 7 * J1))).slice(0, 3).map((x) => ({ x, e, cle: sujet(x, e) })); };
export const ELANS = [
  { k: "commandes", si: (e) => e.commandes > 0, dit: (e) => `${e.commandes > 1 ? `${e.commandes} personnes ⟨t'ont¦vous ont⟩ demandé` : "Quelqu'un ⟨t'a¦vous a⟩ demandé"} un travail, et ⟨attend¦attend⟩ encore. ⟨Réponds¦Répondez⟩ aujourd'hui, même pour dire quand.`.replace("⟨attend¦attend⟩", e.commandes > 1 ? "attendent" : "attend"), me: "J'y vais.", act: "nav:/atelier?etape=comptes/commandes" },
  { k: "messages", si: (e) => e.messages > 0, dit: (e) => `${e.messages > 1 ? `${e.messages} messages ⟨t'attendent¦vous attendent⟩` : "Un message ⟨t'attend¦vous attend⟩"}. Avant de chercher du monde, ⟨réponds¦répondez⟩ à ceux qui sont là.`, me: "⟨Ouvre-les¦Ouvrez-les⟩.", act: "messages" },
  { k: "bientot", si: (e) => e.bientot, dit: (e) => `La sortie de ${T(e.bientot.titre)}, c'est ${e.bientot.quand}. ⟨Préviens¦Prévenez⟩ une personne aujourd'hui. Une vraie, par son prénom. Pas une annonce.`, me: "⟨Écris¦Écrivez⟩ à quelqu'un.", act: "nav:/atelier?etape=publier/gens" },
  { k: "neuf", si: (e) => e.neuf, dit: (e) => `La sortie de ${T(e.neuf.titre)}, ${e.neuf.quand === "aujourd'hui" ? "c'est" : "c'était"} ${e.neuf.quand}. Presque tout le monde s'arrête là. ⟨Demande¦Demandez⟩ à quelqu'un ce qu'il en a pensé.`, me: "⟨Montre-moi¦Montrez-moi⟩ où.", act: "nav:/atelier?etape=publier/gens" },
  { k: "silence", si: (e) => e.silence, dit: (e) => (e.oeuvres ? "Rien n'est sorti depuis plus d'un mois. Pas besoin d'une œuvre finie. Un détail, un raté, une page du journal, montré à quelqu'un aujourd'hui." : "⟨Ta¦Votre⟩ Station attend sa première œuvre. ⟨Mets¦Mettez⟩ un fragment, même court. On corrige en marchant."), me: "Écrire dans le journal.", act: "app:journal", me0: "Créer.", act0: "nav:/atelier?etape=creer" },
  { k: "prix", si: (e) => e.sansPrix, dit: () => "Aucune de ⟨tes¦vos⟩ œuvres n'a de prix, et le soutien est fermé. Quelqu'un voudrait peut-être ⟨t'aider¦vous aider⟩, et il n'a aucune porte. ⟨Ouvre-en¦Ouvrez-en⟩ une.", me: "Ouvrir le soutien.", act: "nav:/atelier?etape=comptes/soutien" },
  { k: "service", si: (e) => e.sansService, dit: () => "⟨Tes¦Vos⟩ services sont fermés. ⟨Écris¦Écrivez⟩ une seule chose que ⟨tu sais¦vous savez⟩ faire pour quelqu'un, avec un prix de départ.", me: "J'y vais.", act: "nav:/atelier?etape=comptes/services" },
  { k: "lien", si: () => true, dit: (e) => lien(e)[0], me: (e) => lien(e)[1], act: (e) => lien(e)[2] },
];
const ines = (ctx) => {
  if (!ctx?.elan) return null; const L = elansDuJour(ctx.elan); const nodes = {};
  L.forEach(({ x, e, cle }, i) => { const zero = x.act0 && !e.oeuvres; const act = zero ? x.act0 : typeof x.act === "function" ? x.act(e) : x.act;
    nodes["i_" + i] = { expr: "serieuse", say: x.dit(e), choices: [{ me: zero ? x.me0 : typeof x.me === "function" ? x.me(e) : x.me, act: ["elan:" + cle, act], go: null }, ...(L[i + 1] ? [{ me: "Et à part ça ?", go: "i_" + (i + 1) }] : []), { me: "C'est noté.", act: "elan:" + cle, go: "menu" }] }; });
  const q = { me: "Je fais quoi aujourd'hui ?", go: "i_0" }; return { tete: [q], fin: [q], nodes };
};

/* ---------- Mina : rassurer, faire simple (26 déc., Brichel) ; et « J'ai un problème », pour tout le monde ---------- */
// Mina explique la maison à l'artiste (27 déc., Brichel : « Mina doit savoir expliquer comment gérer toute la page d'accueil »).
// Une chose à la fois, et elle y emmène. Le public, lui, a sa visite à part (mina.js : visite, station, lancer).
const H_SUITE = { me: "Et le reste ?", go: "h_accueil" }, H_FIN = { me: "Merci, Mina.", go: "menu" };
const ACCUEIL = {
  h_accueil: { expr: "heureuse", say: ["*Elle ouvre les bras.* Votre accueil, c'est l'écran d'une console de jeux : on choisit une œuvre, on touche Lancer, et on y est. Que voulez-vous régler ?", "Imaginez une étagère de jeux vidéo. Sauf que les jeux, ce sont vos œuvres. Par quoi commence-t-on ?"],
    choices: [{ me: "Ce qu'on voit en premier.", go: "h_une" }, { me: "Les étagères.", go: "h_etag" }, { me: "La page d'une œuvre.", go: "h_fiche" }, { me: "Les affiches.", go: "h_aff" }, { me: "Mes propres rubriques.", go: "h_rub" }, { me: "Le décor, les couleurs.", go: "h_theme" }, H_FIN] },
  h_une: { expr: "sourire", say: "C'est la une, tout en haut. Vous choisissez les œuvres qui s'y montrent, et comment : plein écran, encadrées, ou en éventail. Vos annonces s'y posent aussi.", choices: [{ me: "Je règle la une.", act: "une", go: null }, H_SUITE, H_FIN] },
  h_etag: { expr: "neutre", say: "Chaque œuvre publiée se range toute seule sur l'étagère de sa rubrique. Un livre a son dos, un album sa pochette. Tu choisis la vue dans Paramètres, Apparence : rails, paysage, grand écran ou carte.", choices: [{ me: "Je publie une œuvre.", act: "nav:/atelier?etape=publier", go: null }, { me: "Créer une rubrique ?", go: "h_rub" }, H_SUITE, H_FIN] },
  h_fiche: { expr: "neutre", say: "C'est ce qu'on lit avant de lancer : l'affiche, l'accroche, le résumé, la classification. Dedans, vous posez les chapitres, les épisodes ou les morceaux. C'est eux que le bouton Lancer ouvre.", choices: [{ me: "J'en crée une.", act: "nav:/atelier?etape=creer", go: null }, { me: "Comment l'écrire ?", go: "h_ecrire" }, H_SUITE, H_FIN] },
  h_ecrire: { expr: "sourire", say: "Une ligne qui attrape. Puis trois phrases : quelqu'un, son problème, ce qu'il risque. Jamais la fin. Et une affiche qui se comprend de loin.", choices: [H_SUITE, H_FIN] },
  h_aff: { expr: "heureuse", say: "Vous pouvez la faire ici, sans rien installer. Sur la fiche de votre œuvre, touchez « Composer » : un modèle, vos couleurs, votre image. Elle peut même bouger.", choices: [{ me: "Je choisis une œuvre.", act: "nav:/atelier?etape=publier", go: null }, H_SUITE, H_FIN] },
  h_rub: { expr: "neutre", say: "Musique, Atelier, Courts-métrages… Les rubriques sont à vous. Vous leur donnez un nom, vous les mettez dans l'ordre, et chacune devient une étagère. Elles s'appellent Catégories, dans vos Paramètres.", choices: [{ me: "Je crée une rubrique.", act: "param:admin", go: null }, H_SUITE, H_FIN] },
  h_theme: { expr: "sourire", say: "Un thème habille toute la Station : couleurs, écriture, fond, menu. Il y en a de tout prêts, et vous composez le vôtre dans les Paramètres. Votre Atelier, Nexus OS, s'habille à part : Rei adore ça.", choices: [{ me: "Le thème de ma Station.", act: "param:apparence", go: null }, { me: "Celui de mon Atelier.", act: "os:habiller", go: null }, H_SUITE, H_FIN] },
};
const mina = (c) => { const m = (c.manquants || [])[0], a = c.elan?.sansAffiche, p = c.elan?.pret;
  const simple = c.elan && !c.elan.oeuvres && !c.elan.pret ? { say: "Une seule chose : commencer. Un titre suffit, même provisoire. Personne ne le verra tant que vous ne l'avez pas décidé.", me: "Je commence.", act: "nav:/atelier?etape=creer" } : p ? { say: `Une seule chose : ${T(p.titre)}. Tout y est, et personne ne peut encore la voir. Relisez-la une fois, puis publiez-la.`, me: "J'y vais.", act: `oeuvre:${p.id}` } : a ? { say: `Une seule chose : l'affiche de ${T(a.titre)}. Le reste peut attendre, je vous le promets.`, me: "J'y vais.", act: `oeuvre:${a.id}:id` } : m ? { say: `Une seule chose : ${m.manque[0]} de ${T(m.titre)}. Deux minutes, et c'est derrière vous.`, me: "J'y vais.", act: `oeuvre:${m.id}` } : !c.elan ? { say: "Une seule chose : la montrer à une personne qui vous veut du bien.", me: "Je choisis quelqu'un.", act: "nav:/atelier?etape=publier/gens" } : { say: "Rien ne manque. Il ne reste qu'à la montrer à une personne qui vous veut du bien.", me: "Je choisis quelqu'un.", act: "nav:/atelier?etape=publier/gens" };
  return { tete: [{ me: "J'ai peur que ce ne soit pas assez bien.", go: "m_peur" }, { me: "C'est trop compliqué.", go: "m_simple" }], fin: [{ me: "Comment marche ma page d'accueil ?", go: "h_accueil" }, PROBLEME], nodes: { probleme: N_PROBLEME, ...ACCUEIL,
    m_peur: { expr: "sourire", say: ["Presque tous ceux que j'accueille me disent cela, juste avant qu'un visiteur s'arrête devant leur œuvre. Elle n'a pas besoin d'être parfaite. Elle a besoin d'être vue.", "C'est le signe que vous y tenez. Montrez-la à une seule personne d'abord. Pas à tout le monde. On ira doucement."], choices: [{ me: "Par quoi je commence ?", go: "m_une" }, { me: "Je la montre à quelqu'un.", act: "nav:/atelier?etape=publier/gens", go: null }, { me: "Merci, Mina.", go: "menu" }] },
    m_simple: { expr: "sourire", say: "Alors oublions tout le reste. Deux boutons suffisent : Créer, et Publier. Vous apprendrez les autres le jour où vous en aurez envie.", choices: [{ me: "Créer.", act: "nav:/atelier?etape=creer", go: null }, { me: "Publier.", act: "nav:/atelier?etape=publier", go: null }, { me: "Dites-moi une seule chose à faire.", go: "m_une" }] },
    m_une: { expr: "heureuse", say: simple.say, choices: [{ me: simple.me, act: simple.act, go: null }, { me: "Plus tard.", go: "menu" }] } } }; };
export const PROBLEME = { me: "J'ai un problème.", go: "probleme" };
export const N_PROBLEME = { expr: "inquiete", say: ["Je suis désolée. Écrivez-moi ce qui se passe, avec vos mots. Je le transmets tout de suite, et la réponse arrivera dans vos Messages.", "Dites-moi tout, même si c'est un détail. Je transmets, et on vous répond dans vos Messages."], choices: [{ me: "Je l'écris.", act: PB, go: null }, { me: "Finalement, non.", go: "menu" }] };

const mettre = (n, tete, fin, sans = []) => { if (!n?.choices) return n; const f = (L) => { const deja = new Set([...[...tete, ...fin].map((x) => x.go), ...sans]); const R = L.filter((x) => !deja.has(x.go)); return [...tete, ...R.slice(0, -1), ...fin, ...R.slice(-1)]; }; const c = n.choices; return { ...n, choices: typeof c === "function" ? (x) => f(c(x)) : f(c) }; };
export function avecAgir(who, s, ctx, artiste = false) {
  const G = who === "rei" ? REI : who === "elise" ? { ...ELISE, nodes: { ...ELISE.nodes, ...nouveautes() } } : who === "ines" ? ines(ctx) : who === "mina" ? (artiste ? mina(ctx || {}) : { tete: [], fin: [PROBLEME], nodes: { probleme: N_PROBLEME } }) : null;
  if (!G) return s; if (who === "elise") vuElise(); const nodes = { ...s.nodes, ...G.nodes };
  if (!nodes.menu) nodes.menu = { ...(nodes.salut || nodes.bonjour), say: who === "mina" ? "Autre chose ?" : ["Autre chose ?", "Je ⟨t'écoute¦vous écoute⟩."] };
  // au bonjour, ce qui aide passe devant ; au menu aussi, une fois. Chez Mina, « J'ai un problème » se trouve dès sa première phrase, quelle qu'elle soit
  const d = s.start(ctx); const accueil = d === "acc_q" ? Object.keys(nodes).filter((k) => /^acc_(?!q$)/.test(k)) : [];
  [...new Set(["bonjour", "salut", "menu", "__suite", ...accueil, ...(who === "mina" ? [d] : [])])].forEach((k) => { if (nodes[k]?.choices) nodes[k] = mettre(nodes[k], G.tete, G.fin === G.tete || who === "elise" || who === "ines" ? [] : G.fin, G.sans); });
  return { ...s, nodes };
}
