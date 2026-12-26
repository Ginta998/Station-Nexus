// 26 déc. 2026 (Brichel) : « il faut qu'elles aident vraiment, qu'elles guident, qui mène directement là où il faut ».
// Une phrase, puis l'endroit exact. Jamais une encyclopédie. Pour l'artiste, chez lui.
//   Rei : où sont les choses, habiller, réparer · Élise : un seul artefact, avec la raison · Inès : une chose à faire aujourd'hui · Mina : « J'ai un problème »
// Actes : os:x (NexusOS ouvre l'endroit) · app:page · fiche:module (Nexus Shop) · probleme · messages · nav:/…  (lib/agirEquipe.js)
import { aModule } from "@/lib/modulesEtat";

const PB = "probleme";

/* ---------- Rei : l'Atelier ---------- */
const REI = {
  tete: [{ me: "Où est… ?", go: "ou" }, { me: "⟨Aide-moi¦Aidez-moi⟩ à habiller mon Atelier.", go: "habiller" }],
  fin: [{ me: "Quelque chose ne marche pas.", go: "panne" }],
  nodes: {
    ou: { expr: "sourire", say: ["⟨Dis-moi¦Dites-moi⟩ quoi, je ⟨t'y¦vous y⟩ emmène. *Elle sort son trousseau de clés.*", "Je connais chaque couloir. ⟨Tu cherches¦Vous cherchez⟩ quoi ?"],
      choices: [{ me: "Un texte, une image, une idée.", go: "ou_doc" }, { me: "Un artefact.", go: "ou_art" }, { me: "Mes œuvres.", act: "nav:/atelier?etape=publier", go: null }, { me: "Mes ventes, mes commandes.", act: "nav:/atelier?etape=comptes", go: null }, { me: "Un réglage.", go: "ou_reg" }] },
    ou_doc: { expr: "neutre", say: "⟨Tape¦Tapez⟩ trois lettres, la recherche fouille tout. Si le nom ⟨t'échappe¦vous échappe⟩, tout est rangé dans le Drive.",
      choices: [{ me: "⟨Ouvre¦Ouvrez⟩ la recherche.", act: "os:recherche", go: null }, { me: "⟨Ouvre¦Ouvrez⟩ le Drive.", act: "app:universes", go: null }, { me: "Mes images.", act: "app:@galerie", go: null }] },
    ou_art: { expr: "heureuse", say: "Ils sont tous au même endroit : Toutes les applis. Pour en garder un sous la main, un appui long dessus, et je le pose sur ⟨ton¦votre⟩ bureau.",
      choices: [{ me: "⟨Montre-moi¦Montrez-moi⟩.", act: "os:applis", go: null }, { me: "Je n'ai pas encore le bon.", act: "appel:elise", go: null }] },
    ou_reg: { expr: "neutre", say: "Lequel ?", choices: [{ me: "Les sons.", act: "os:reglage:son", go: null }, { me: "Le démarrage.", act: "os:reglage:demarrage", go: null }, { me: "La sécurité.", act: "os:reglage:securite", go: null }, { me: "Tous les réglages.", act: "app:settings", go: null }] },
    habiller: { expr: "heureuse", say: "Bonne idée. Un Atelier qui ⟨te¦vous⟩ ressemble, on y revient. On touche à quoi ?",
      choices: [{ me: "Le thème, le fond, les couleurs.", act: "os:habiller", go: null }, { me: "Ajouter un widget.", act: "os:widgets", go: null }, { me: "Déplacer ce qu'il y a dessus.", act: "os:modifier", go: null }, { me: "La barre du bas.", act: "os:dock", go: null }] },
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
const T = (x) => `« ${x} »`;
// quand tout est en ordre : aller vers quelqu'un, et jamais deux fois la même idée de suite
const LIENS = ["Tout est en ordre ici. Alors ⟨sors¦sortez⟩. ⟨Écris¦Écrivez⟩ à un artiste que ⟨tu admires¦vous admirez⟩, sans rien demander.", "⟨Choisis¦Choisissez⟩ une personne qui ⟨te¦vous⟩ suit depuis longtemps. ⟨Dis-lui¦Dites-lui⟩ merci, aujourd'hui.", "⟨Propose¦Proposez⟩ à un artiste de créer quelque chose à deux. Petit, avec une date. C'est la date qui fait tout.", "⟨Montre¦Montrez⟩ un travail pas fini à une seule personne. ⟨Demande-lui¦Demandez-lui⟩ où elle s'est arrêtée.", "Quelqu'un ⟨t'a¦vous a⟩ aidé cette année. ⟨Envoie-lui¦Envoyez-lui⟩ ce que ⟨tu as¦vous avez⟩ fait depuis.", "⟨Parle¦Parlez⟩ du travail d'un autre artiste aujourd'hui. Pas du ⟨tien¦vôtre⟩. On se souvient de ceux qui font ça."];
/* 26 déc. (Brichel : « Inès se répète ») : ce que tu as noté, ou là où tu es allé, elle n'en reparle pas avant une semaine ; quelqu'un qui attend, le lendemain.
   Si c'est réglé, la règle ne parle plus d'elle-même. Une autre œuvre dans le même cas, c'est un autre sujet. */
const MEM = "nx-ines-notes", J1 = 864e5;
const lireNotes = () => { try { return JSON.parse(localStorage.getItem(MEM) || "{}") || {}; } catch (_) { return {}; } };
const sujet = (x, e) => { const o = { bientot: e.bientot, neuf: e.neuf, pret: e.pret, affiche: e.sansAffiche }[x.k]; return x.k + (o ? "." + o.id : x.k === "commandes" || x.k === "messages" ? "." + e[x.k] : ""); };
export const noterElan = (cle) => { const n = lireNotes(), t = Date.now(); Object.keys(n).forEach((k) => { if (typeof n[k] !== "number" || (k !== "tour" && t - n[k] > 30 * J1)) delete n[k]; }); if (cle === "lien") n.tour = (n.tour || 0) + 1; else n[cle] = t; try { localStorage.setItem(MEM, JSON.stringify(n)); } catch (_) { /* rien */ } };
export const elansDuJour = (e0, t = Date.now(), n = lireNotes()) => { const e = { ...e0, tour: n.tour || 0 }; return ELANS.filter((x) => x.si(e) && !(n[sujet(x, e)] && t - n[sujet(x, e)] < (x.k === "commandes" || x.k === "messages" ? J1 : 7 * J1))).slice(0, 3).map((x) => ({ x, e, cle: sujet(x, e) })); };
export const ELANS = [
  { k: "commandes", si: (e) => e.commandes > 0, dit: (e) => `${e.commandes > 1 ? `${e.commandes} personnes ⟨t'ont¦vous ont⟩ demandé` : "Quelqu'un ⟨t'a¦vous a⟩ demandé"} un travail, et ⟨attend¦attend⟩ encore. ⟨Réponds¦Répondez⟩ aujourd'hui, même pour dire quand.`.replace("⟨attend¦attend⟩", e.commandes > 1 ? "attendent" : "attend"), me: "J'y vais.", act: "nav:/atelier?etape=comptes/commandes" },
  { k: "messages", si: (e) => e.messages > 0, dit: (e) => `${e.messages > 1 ? `${e.messages} messages ⟨t'attendent¦vous attendent⟩` : "Un message ⟨t'attend¦vous attend⟩"}. Avant de chercher du monde, ⟨réponds¦répondez⟩ à ceux qui sont là.`, me: "⟨Ouvre-les¦Ouvrez-les⟩.", act: "messages" },
  { k: "bientot", si: (e) => e.bientot, dit: (e) => `La sortie de ${T(e.bientot.titre)}, c'est ${e.bientot.quand}. ⟨Préviens¦Prévenez⟩ une personne aujourd'hui. Une vraie, par son prénom. Pas une annonce.`, me: "⟨Écris¦Écrivez⟩ à quelqu'un.", act: "nav:/atelier?etape=publier/gens" },
  { k: "neuf", si: (e) => e.neuf, dit: (e) => `La sortie de ${T(e.neuf.titre)}, ${e.neuf.quand === "aujourd'hui" ? "c'est" : "c'était"} ${e.neuf.quand}. Presque tout le monde s'arrête là. ⟨Demande¦Demandez⟩ à quelqu'un ce qu'il en a pensé.`, me: "⟨Montre-moi¦Montrez-moi⟩ où.", act: "nav:/atelier?etape=publier/gens" },
  { k: "pret", si: (e) => e.pret, dit: (e) => `${T(e.pret.titre)} a son affiche, et personne ne peut la voir. ⟨Relis¦Relisez⟩ une fois, puis ⟨publie¦publiez⟩.`, me: "J'y vais.", act: (e) => `oeuvre:${e.pret.id}` },
  { k: "silence", si: (e) => e.silence, dit: (e) => (e.oeuvres ? "Rien n'est sorti depuis plus d'un mois. Pas besoin d'une œuvre finie. Un détail, un raté, une page du journal, montré à quelqu'un aujourd'hui." : "⟨Ta¦Votre⟩ Station attend sa première œuvre. ⟨Mets¦Mettez⟩ un fragment, même court. On corrige en marchant."), me: "Écrire dans le journal.", act: "app:journal", me0: "Créer.", act0: "nav:/atelier?etape=creer" },
  { k: "affiche", si: (e) => e.sansAffiche, dit: (e) => `${T(e.sansAffiche.titre)} n'a pas d'affiche. C'est la première chose qu'on regarde. Ça se règle aujourd'hui.`, me: "J'y vais.", act: (e) => `oeuvre:${e.sansAffiche.id}:id` },
  { k: "prix", si: (e) => e.sansPrix, dit: () => "Aucune de ⟨tes¦vos⟩ œuvres n'a de prix, et le soutien est fermé. Quelqu'un voudrait peut-être ⟨t'aider¦vous aider⟩, et il n'a aucune porte. ⟨Ouvre-en¦Ouvrez-en⟩ une.", me: "Ouvrir le soutien.", act: "nav:/atelier?etape=comptes/soutien" },
  { k: "service", si: (e) => e.sansService, dit: () => "⟨Tes¦Vos⟩ services sont fermés. ⟨Écris¦Écrivez⟩ une seule chose que ⟨tu sais¦vous savez⟩ faire pour quelqu'un, avec un prix de départ.", me: "J'y vais.", act: "nav:/atelier?etape=comptes/services" },
  { k: "lien", si: () => true, dit: (e) => LIENS[e.tour % LIENS.length], me: "⟨Écris¦Écrivez⟩ à quelqu'un.", act: "nav:/atelier?etape=publier/gens" },
];
const ines = (ctx) => {
  if (!ctx?.elan) return null; const L = elansDuJour(ctx.elan); const nodes = {};
  L.forEach(({ x, e, cle }, i) => { const zero = x.act0 && !e.oeuvres; const act = zero ? x.act0 : typeof x.act === "function" ? x.act(e) : x.act;
    nodes["i_" + i] = { expr: "serieuse", say: x.dit(e), choices: [{ me: zero ? x.me0 : x.me, act: ["elan:" + cle, act], go: null }, ...(L[i + 1] ? [{ me: "Et à part ça ?", go: "i_" + (i + 1) }] : []), { me: "C'est noté.", act: "elan:" + cle, go: "menu" }] }; });
  const q = { me: "Je fais quoi aujourd'hui ?", go: "i_0" }; return { tete: [q], fin: [q], nodes };
};

/* ---------- Mina : « J'ai un problème », pour tout le monde ---------- */
export const PROBLEME = { me: "J'ai un problème.", go: "probleme" };
export const N_PROBLEME = { expr: "inquiete", say: ["Je suis désolée. Écrivez-moi ce qui se passe, avec vos mots. Je le transmets tout de suite, et la réponse arrivera dans vos Messages.", "Dites-moi tout, même si c'est un détail. Je transmets, et on vous répond dans vos Messages."], choices: [{ me: "Je l'écris.", act: PB, go: null }, { me: "Finalement, non.", go: "menu" }] };

const mettre = (n, tete, fin) => { if (!n?.choices) return n; const f = (L) => { const deja = new Set([...tete, ...fin].map((x) => x.go)); const R = L.filter((x) => !deja.has(x.go)); return [...tete, ...R.slice(0, -1), ...fin, ...R.slice(-1)]; }; const c = n.choices; return { ...n, choices: typeof c === "function" ? (x) => f(c(x)) : f(c) }; };
export function avecAgir(who, s, ctx) {
  const G = who === "rei" ? REI : who === "elise" ? { ...ELISE, nodes: { ...ELISE.nodes, ...nouveautes() } } : who === "ines" ? ines(ctx) : who === "mina" ? { tete: [], fin: [PROBLEME], nodes: { probleme: N_PROBLEME } } : null;
  if (!G) return s; if (who === "elise") vuElise(); const nodes = { ...s.nodes, ...G.nodes };
  if (!nodes.menu) nodes.menu = { ...(nodes.salut || nodes.bonjour), say: who === "mina" ? "Autre chose ?" : ["Autre chose ?", "Je ⟨t'écoute¦vous écoute⟩."] };
  // au bonjour, ce qui aide passe devant ; au menu aussi, une fois. Chez Mina, « J'ai un problème » se trouve dès sa première phrase, quelle qu'elle soit
  const d = s.start(ctx); const accueil = d === "acc_q" ? Object.keys(nodes).filter((k) => /^acc_(?!q$)/.test(k)) : [];
  [...new Set(["bonjour", "salut", "menu", "__suite", ...accueil, ...(who === "mina" ? [d] : [])])].forEach((k) => { if (nodes[k]?.choices) nodes[k] = mettre(nodes[k], G.tete, G.fin === G.tete || who === "elise" || who === "ines" ? [] : G.fin); });
  return { ...s, nodes };
}
