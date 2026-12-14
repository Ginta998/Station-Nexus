// Les quêtes d'artefacts, façon quêtes de guilde (FF14). Deux sortes, pour chaque artefact :
//   - « forge_<id> » (type artefact) : Élise le fabrique dans son labo, Rei l'installe à l'Atelier, tu aides. La récompense : l'artefact.
//     Seulement s'il n'est pas encore installé.
//   - « tuto_<id> » (type tutoriel) : une fois installé, elles t'apprennent à t'en servir, étape par étape, pour de vrai
//     (l'étape avance quand tu l'as vraiment fait : la mémoire de l'Équipe compte tes gestes, m.art.<id>.<geste>).
// Élise est dans son labo : elle parle à l'oreillette. Rei est à l'Atelier, à côté de toi.
// RÈGLE : chaque nouvel artefact mis sur la Station reçoit ses deux quêtes ici.
import { aModule, modulesConnus } from "@/lib/modulesEtat";

const t = (m, who) => (m.talks || {})[who] || 0;
const fini = (m, id) => (m.q || {})[id] === "fin";
// ce que tu as fait avec l'artefact (lu au moment où la réplique s'affiche)
const art = (id, k) => { try { return ((((JSON.parse(localStorage.getItem("sx_eq_mem") || "{}").art || {})[id]) || {})[k]) || 0; } catch (_) { return 0; } };
const AT = ["atelier"];

export const QUETES_ARTEFACTS = [
  // ================= Le Carnet =================
  { id: "forge_carnet", type: "artefact", quand: "Si le Carnet n'est pas installé, après 3 conversations avec Rei", recompense: { type: "artefact", id: "carnet", souvenir: "Une page de pelure" },
    titre: "Le Carnet d'Élise", offre: "*Elle pose une boîte sur l'établi, avec précaution.* Élise a presque fini un Carnet. Un vrai, avec du papier qui a un poids. Il lui manque ⟨ton¦votre⟩ avis. Après, je l'installe.", rappel: "Le Carnet d'Élise attend toujours ⟨ton¦votre⟩ avis.", resume: "Élise a presque fini un Carnet : un vrai, avec du papier qui a un poids. Il lui manque ton avis. Rei l'installera.",
    need: (m) => modulesConnus() && !aModule("carnet") && t(m, "rei") >= 3,
    steps: [
      { who: "rei", where: AT, nodes: {
        a: { who: "elise", expr: "sourire", say: "*L'oreillette de Rei grésille. La voix d'Élise, depuis le labo, un peu essoufflée.*\nRei ? Tu as de la compagnie ? Parfait. Le Carnet est prêt. Enfin, presque. Il me manque une chose : le papier. Je ne sais pas quel poids lui donner.", next: "b" },
        b: { who: "rei", expr: "heureuse", say: "*Rei se penche vers ⟨toi¦vous⟩, à mi-voix.*\nElle a fait vingt prototypes. Vingt. Il y en a un qui s'envole si on éternue. Dis-lui ce que ⟨tu préfères¦vous préférez⟩, sinon elle en fait vingt de plus.", choices: [
          { me: "Un papier léger, qui vole quand on tourne la page.", act: "eq:q:forge_carnet:leger", go: "c" },
          { me: "Un papier lourd, presque du carton, qui claque.", act: "eq:q:forge_carnet:lourd", go: "c" },
          { me: "Les deux. On doit pouvoir choisir.", act: "eq:q:forge_carnet:choix", go: "c" },
        ] },
        c: { fin: true, who: "elise", expr: "heureuse", say: "*Un silence, puis un petit rire dans l'oreillette.*\nC'est exactement ce que j'espérais entendre. Je règle le grammage cette nuit. Rei, tu passes le chercher demain ? Et ne le fais pas tomber.", next: "@start" },
      } },
      { who: "rei", where: AT, nodes: {
        a: { who: "rei", expr: "heureuse", say: "*Sur l'établi, une boîte en carton, emballée avec soin. Dessus, de l'écriture d'Élise : « FRAGILE. Rei, je te vois. »*\nBon. On l'installe ensemble. Elle nous guide à l'oreillette.", next: "b" },
        b: { who: "elise", expr: "serieuse", say: "Ouvre le dos de la reliure. Il y a deux fils. Le rouge va sur la tranche, le bleu sur la couverture. Surtout pas l'inverse.", choices: [
          { me: "Le rouge sur la tranche.", go: "c" },
          { me: "Le bleu sur la tranche.", go: "x" },
        ] },
        x: { who: "rei", expr: "surprise", say: "*Une petite étincelle. Toutes les pages du prototype se tournent d'un coup, frrrt, jusqu'à la dernière.*\nWAH. *Elle tousse.* OK. L'autre. L'autre fil.", next: "b" },
        c: { who: "elise", expr: "sourire", say: "Parfait. Maintenant, tourne une page. Une seule. Écoute.", next: "d" },
        d: { fin: true, who: "rei", expr: "heureuse", say: (c, m) => ({ leger: "*La page se soulève, se courbe et flotte, presque sans bruit.* …Elle vole. Élise, elle vole !", lourd: "*La page se soulève d'un bloc, hésite à la verticale, puis tombe et claque.* Ah ! Elle a du caractère, celle-là.", choix: "*Rei essaie trois grammages. Une page vole, une autre claque.* On peut choisir pour chaque carnet. C'est génial." }[((m || {}).qc || {}).forge_carnet] || "*La page tourne.* Ça marche.") + "\n*Elle visse le dernier panneau, essuie ses mains.* C'est installé. Il est à ⟨toi¦vous⟩.", next: "@start" },
      } },
    ] },
  { id: "tuto_carnet", type: "tutoriel", quand: "Quand le Carnet est installé, après 2 conversations avec Rei", recompense: { type: "aucune", souvenir: "La première page" },
    titre: "Premier carnet", offre: "*Elle ⟨te¦vous⟩ tend le Carnet, tout neuf.* Élise veut le voir entre ⟨tes¦vos⟩ mains. Je ⟨t'accompagne¦vous accompagne⟩, elle ⟨te¦vous⟩ parle à l'oreillette. On essaie ?", rappel: "⟨Ton¦Votre⟩ premier carnet ⟨t'attend¦vous attend⟩.", resume: "Élise veut voir son Carnet en vrai, entre tes mains. Rei t'accompagne, Élise donne les conseils à l'oreillette.",
    need: (m) => modulesConnus() && aModule("carnet") && t(m, "rei") >= 2 && (fini(m, "forge_carnet") || (m.q || {}).forge_carnet == null),
    steps: [
      { who: "rei", where: AT, nodes: {
        a: { who: "elise", expr: "sourire", say: (c) => (art("carnet", "carnet") ? "*La voix d'Élise, à l'oreillette.* Tu as déjà créé un carnet ! Je l'ai vu passer sur mes capteurs. Il est beau ?" : "*La voix d'Élise, à l'oreillette.* Je voudrais voir le Carnet en vrai. Crée-en un. Choisis la couverture, le papier, et le grammage : c'est le poids, il change la façon dont la page tourne."), choices: [
          { me: "J'ouvre mes carnets.", act: "go:carnet", go: null, if: () => !art("carnet", "carnet") },
          { me: "C'est fait, il existe.", go: "b", if: () => art("carnet", "carnet") > 0 },
          { me: "Plus tard.", go: "@start" },
        ] },
        b: { fin: true, who: "rei", expr: "heureuse", say: "*Rei se penche sur ⟨ton¦votre⟩ épaule.*\nOh. Il est à ⟨toi¦vous⟩ maintenant, ça se voit. Élise, c'est fait comme personne l'aurait fait.\n*Dans l'oreillette, Élise sourit. On l'entend sourire.*", next: "@start" },
      } },
      { who: "rei", where: AT, nodes: {
        a: { who: "elise", expr: "serieuse", say: "Deuxième chose. Écris deux pages, et tourne-les. Le papier lourd se soulève d'un bloc et tombe. Le léger se courbe et vole. Dis-moi ce que ça fait, à ⟨toi¦vous⟩.", choices: [
          { me: "J'y vais.", act: "go:carnet", go: null, if: () => art("carnet", "page") < 2 },
          { me: "C'est fait : le papier lourd, je l'adore.", act: "eq:q:tuto_carnet:lourd", go: "b", if: () => art("carnet", "page") >= 2 },
          { me: "C'est fait : je préfère quand ça vole.", act: "eq:q:tuto_carnet:leger", go: "b", if: () => art("carnet", "page") >= 2 },
          { me: "Plus tard.", go: "@start" },
        ] },
        b: { fin: true, who: "elise", expr: "heureuse", say: "*Un temps.*\nC'est pour ça que j'ai mis un grammage. Personne n'écrit pareil sur du papier qui vole et sur du papier qui claque. Merci de me l'avoir dit.", next: "@start" },
      } },
      { who: "rei", where: AT, nodes: {
        a: { who: "rei", expr: "sourire", say: "Dernier truc. Un carnet, ça se montre. ⟨Publie¦Publiez⟩ une page sur ⟨ta¦votre⟩ Station, ou dans le journal. Juste une. *Elle baisse la voix.* Les Effaceurs détestent ça, en plus.", choices: [
          { me: "Je publie une page.", act: "go:carnet", go: null, if: () => !art("carnet", "publie") },
          { me: "C'est publié.", go: "b", if: () => art("carnet", "publie") > 0 },
          { me: "Plus tard.", go: "@start" },
        ] },
        b: { fin: true, who: "elise", expr: "sourire", say: "*La voix d'Élise, plus douce.*\nChaque artefact, pour moi, c'est une réparation. Avant, je fabriquais des machines qui faisaient voyager les œuvres sans leurs noms. Celui-là garde ton nom sur chaque page. *un temps* Merci de t'en servir.", next: "@start" },
      } },
    ] },

  // ================= Le Manuscrit =================
  { id: "forge_manuscrit", type: "artefact", quand: "Si le Manuscrit n'est pas installé, après 5 conversations avec Rei", recompense: { type: "artefact", id: "pen", souvenir: "La marge de cinq centimètres" },
    titre: "Le Manuscrit d'Élise", offre: "*Elle déroule des plans sur l'établi.* Un livre qui s'écrit directement à son vrai format. Élise a les plans, moi j'ai les mains. Il manque une chose : ce que ⟨tu écris, toi¦vous écrivez, vous⟩.", rappel: "Le Manuscrit attend que ⟨tu dises ce que tu écris¦vous disiez ce que vous écrivez⟩.", resume: "Un livre ou un scénario qui s'écrit directement à son vrai format. Élise a les plans, Rei a les mains, il manque une décision : ce que tu écris.",
    need: (m) => modulesConnus() && !aModule("pen") && t(m, "rei") >= 5,
    steps: [
      { who: "rei", where: AT, nodes: {
        a: { who: "elise", expr: "serieuse", say: "*À l'oreillette, Élise, avec des feuilles qui froissent derrière elle.*\nLe Manuscrit. Il met en page pendant qu'on écrit : un roman au format d'un vrai livre, un scénario au format d'un vrai scénario. Mais je dois savoir par quoi commencer.", choices: [
          { me: "Un roman.", act: "eq:q:forge_manuscrit:roman", go: "b" },
          { me: "Un scénario.", act: "eq:q:forge_manuscrit:scenario", go: "b" },
          { me: "Les deux, je fais les deux.", act: "eq:q:forge_manuscrit:deux", go: "b" },
        ] },
        b: { fin: true, who: "rei", expr: "heureuse", say: "*Rei note sur un papier plié et le glisse dans sa poche.*\nNoté. Élise règle les marges cette nuit, elle adore régler des marges. Demain, on l'installe.", next: "@start" },
      } },
      { who: "rei", where: AT, nodes: {
        a: { who: "elise", expr: "serieuse", say: "Rei, la police d'abord. Le Manuscrit en a besoin pour compter les pages comme un imprimeur. Sinon tout est décalé.", next: "b" },
        b: { who: "rei", expr: "rougit", say: "*Rei a la tête dans un panneau.*\nJ'ai deux cartouches : « Courier » et « Courier Prime ». ⟨Tu¦Vous⟩ peux me passer la bonne ?", choices: [
          { me: "Courier Prime.", go: "c" },
          { me: "Courier.", go: "c" },
        ] },
        c: { fin: true, who: "elise", expr: "heureuse", say: "*Un petit bip. Une page blanche s'allume, avec ses marges exactes.*\nIl compte. Une page, une minute de film, à peu près. C'est installé. À ⟨toi¦vous⟩ d'écrire.", next: "@start" },
      } },
    ] },
  { id: "tuto_manuscrit", type: "tutoriel", quand: "Quand le Manuscrit est installé, après 4 conversations avec Rei", recompense: { type: "aucune", souvenir: "Page une" },
    titre: "Page une", offre: "*Elle tapote le Manuscrit, tout neuf.* Il est prêt. Élise voudrait le voir écrire pour de vrai : un titre, puis quelques pages. On s'y met ?", rappel: "Le Manuscrit attend ses premières pages.", resume: "Le Manuscrit est là. Élise voudrait le voir écrire pour de vrai : un titre, puis quelques pages.",
    need: (m) => modulesConnus() && aModule("pen") && t(m, "rei") >= 4 && (fini(m, "forge_manuscrit") || (m.q || {}).forge_manuscrit == null),
    steps: [
      { who: "rei", where: AT, nodes: {
        a: { who: "elise", expr: "sourire", say: "*À l'oreillette.* Commence un manuscrit. Juste un titre, et la première ligne. La première ligne, c'est la plus difficile, alors on la fait tout de suite.", choices: [
          { me: "J'ouvre le Manuscrit.", act: "go:manuscrit", go: null, if: () => !art("pen", "cree") && !art("pen", "ecrit") },
          { me: "C'est commencé.", go: "b", if: () => art("pen", "cree") > 0 || art("pen", "ecrit") > 0 },
          { me: "Plus tard.", go: "@start" },
        ] },
        b: { fin: true, who: "rei", expr: "heureuse", say: "*Rei lit par-dessus ⟨ton¦votre⟩ épaule, et fait semblant de ne pas lire.*\nJ'ai rien vu. *un temps* C'est bien. J'ai rien vu, mais c'est bien.", next: "@start" },
      } },
      { who: "rei", where: AT, nodes: {
        a: { who: "elise", expr: "serieuse", say: "Maintenant, ⟨écris¦écrivez⟩ un peu. Trois fois, à trois moments différents. Le Manuscrit garde chaque version : ⟨tu pourras¦vous pourrez⟩ revenir en arrière si ⟨tu regrettes¦vous regrettez⟩.", choices: [
          { me: "J'y retourne.", act: "go:manuscrit", go: null, if: () => art("pen", "ecrit") < 3 },
          { me: "C'est fait.", go: "b", if: () => art("pen", "ecrit") >= 3 },
          { me: "Plus tard.", go: "@start" },
        ] },
        b: { fin: true, who: "elise", expr: "heureuse", say: "*Elle se tait un moment.*\nTu sais ce qui me rend heureuse ? Pas que ça marche. Que ce soit à toi. Ton nom est en haut de chaque page. Personne ne pourra l'enlever. Pas même eux.", next: "@start" },
      } },
    ] },
];
