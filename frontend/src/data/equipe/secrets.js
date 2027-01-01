// Les secrets de l'Équipe : de courtes confidences, qui s'ouvrent quand on a vécu une quête avec elles.
// Elles parlent à la première personne ; les gestes, courts, entre astérisques. Jamais de narration à la troisième personne.
// need(m, ctx) : m = mémoire (m.talks[who] = conversations, m.seen = secrets vus). Voir la Bible de l'Équipe Nexus.
// Style : ce qu'elles disent, et un geste qui se filme ; au présent ; le sombre est suggéré.
import { allSecretsSeen } from "@/components/equipe/memoire";
import { SECRETS_MINA } from "@/data/equipe/mina_hist";
import { SECRETS2 } from "@/data/equipe/secrets2";

const t = (m, who) => m.talks[who] || 0;
const fini = (m, id) => ((m.q || {})[id]) === "fin"; // les secrets s'ouvrent avec les quêtes

export const SECRETS = [
  // ---------------- Sayuri ----------------
  { id: "gravure", who: "sayuri", titre: "La gravure", quand: "Après la quête « Le café trop sucré »", need: (m) => fini(m, "cafe"),
    hookExpr: "neutre", hook: "*Sayuri ne lève pas les yeux de l'écran.* Tu as réconcilié deux sœurs qui ne se parlaient plus. Je te dois quelque chose. …Tu veux voir ? Rei me tuerait si elle savait.", start: "a",
    nodes: {
      a: { expr: "neutre", say: "*Il est trois heures. Elle défait la sangle de son épaulière, lentement.*\nCette armure, je ne l'enlève presque jamais. Regarde à l'intérieur. Là, au niveau du cœur.", next: "b" },
      b: { expr: "serieuse", say: "Rei l'a gravé à la pointe d'un tournevis. Elle croit que je ne l'ai jamais vu. Elle écrit de travers.\n« Tu n'es pas obligée de tenir toute seule. — R. »", next: "c" },
      c: { expr: "rougit", say: "*Elle passe le pouce sur les lettres. Une fois. Puis elle remet l'épaulière et serre la sangle d'un cran de trop.*\nNe lui dis pas que je te l'ai montré.",
        choices: [{ me: "Promis.", go: "d" }, { me: "Tu devrais lui dire merci.", go: "e" }] },
      d: { expr: "neutre", say: "*Un seul hochement de tête.* Bien. Retourne créer.", next: "@start" },
      e: { expr: "serieuse", say: "Je lui fais un café tous les matins. Trop sucré. Comme elle les aime. C'est ma façon de dire merci.", next: "@start" },
    } },
  { id: "plaque", who: "sayuri", titre: "La marque sous la plaque", quand: "Après la quête « La lumière de trois heures »", need: (m) => fini(m, "trois_heures") && m.seen.gravure,
    hookExpr: "serieuse", hook: "Tu m'as demandé, une fois, pourquoi cette armure. Je ne t'ai donné que la moitié de la réponse.", oui: "Je veux bien l'autre moitié.", start: "a",
    nodes: {
      a: { expr: "neutre", say: "*Elle pose la main à plat sur la plaque du ventre.*\nTu sens le creux, sous le métal ? Lisse. Comme si l'acier avait fondu une seconde, puis s'était repris.", next: "b" },
      b: { expr: "serieuse", say: "C'était l'armure de ma mère. Pendant le Grand Noir, elle a tenu la porte de la Station Lumen. Trois jours. Seule. Les Effaceurs ne sont pas passés.", next: "c" },
      c: { expr: "inquiete", say: "*Elle regarde ses mains, posées sur le métal de quelqu'un d'autre.*\nL'armure est revenue. Elle, non.", next: "d" },
      d: { expr: "neutre", say: "Rei l'a réparée onze fois. Elle n'a jamais touché à ce creux. *Un écran clignote ; elle se tourne vers lui.* C'est tout. Il y a une alerte.",
        choices: [{ me: "Merci de me l'avoir dit.", go: null }, { me: "Elle serait fière de toi.", go: "e" }] },
      e: { expr: "rougit", say: "*Ses doigts se serrent sur la plaque.*\n…Va. Je surveille.", next: null },
    } },
  { id: "nao", who: "sayuri", titre: "Nao", quand: "Après la quête « Le nom gratté »", need: (m) => fini(m, "nom_gratte"),
    hookExpr: "neutre", hook: "Le garçon qui signait tout, dans les Soutes. Il m'a fait penser à quelqu'un. Je vais la voir demain matin. Tu veux savoir qui c'est ?", start: "a",
    nodes: {
      a: { expr: "neutre", say: "Elle s'appelle Nao. On dessinait ensemble, sur les toits, quand on avait quinze ans. Enfin, elle dessinait. Moi, je la regardais faire.", next: "b" },
      b: { expr: "serieuse", say: "Pendant le Grand Noir, ses dessins sont partis dans le Flux. Partout. Sans son nom. Elle est devenue une Vidée. Elle me regarde sans vraiment me voir.", next: "c" },
      c: { expr: "inquiete", say: "Chaque semaine, je lui apporte un carnet de croquis neuf. Elle le pose sur la pile, avec les autres. Tous neufs. Tous fermés.", next: "d" },
      d: { expr: "neutre", say: "*Elle remonte ses lunettes du majeur.*\nLa semaine dernière, sur la couverture du premier carnet, il y avait un trait de crayon. Un seul. Il n'y était pas avant.", next: "e" },
      e: { expr: "sourire", say: "Je n'ai rien dit. Dans la coursive, j'ai marché moins vite que d'habitude.\nC'est pour elle que je garde la porte. Et pour toi.", next: null },
    } },

  // ---------------- Rei ----------------
  { id: "cle_rouge", who: "rei", titre: "La clé au ruban rouge", quand: "Après la quête « La lumière de trois heures »", need: (m) => fini(m, "trois_heures"),
    hookExpr: "rougit", hook: "*Elle joue avec son trousseau.* Pour les trois heures douze… ⟨tu¦vous⟩ ⟨as¦avez⟩ été chic. ⟨Tu¦Vous⟩ me ⟨demandes¦demandez⟩ jamais pour les clés. Tout le monde demande pour les clés.", oui: "Alors je demande.", start: "a",
    nodes: {
      a: { expr: "heureuse", say: "*Le trousseau tombe sur l'établi avec un bruit de cloche.*\nUne clé par Station que j'ai rallumée. Du laiton, du fer… Celle-là est en plastique, je sais pas comment elle a fait pour tenir.", next: "b" },
      b: { expr: "neutre", say: "*Elle sort de sa poche de poitrine une clé plus vieille que les autres, un ruban rouge noué à l'anneau. Elle ne la pose pas.*\nCelle-là, je la mets jamais sur le trousseau. C'est la première.", next: "c" },
      c: { expr: "serieuse", say: "Une Station éteinte, tout au fond des Soutes. Des dessins partout, du sol au plafond. Je l'ai rallumée. Personne n'est revenu.", next: "d" },
      d: { expr: "rougit", say: "*Elle range la clé contre son cœur et se gratte la tête.*\nBon. Au travail.",
        choices: [{ me: "À qui était cette Station ?", go: "e" }, { me: "Au travail.", go: "@start" }] },
      e: { expr: "neutre", say: "*Elle ouvre la bouche. La referme.*\nJe ⟨te¦vous⟩ dirai. Un jour. *Elle frappe deux coups sur l'établi, comme sur une porte.*", next: "@start" },
    } },
  { id: "pere", who: "rei", titre: "La Station du père", quand: "Après la quête « Le carnet noir »", createur: true, need: (m) => fini(m, "carnet") && m.seen.cle_rouge,
    hookExpr: "neutre", hook: "*Pour une fois, elle ne sourit pas.* ⟨Tu¦Vous⟩ ⟨as¦avez⟩ rendu mon carnet sans l'ouvrir. Alors je ⟨te¦vous⟩ dois la suite. La clé au ruban rouge. Je ⟨t'avais¦vous avais⟩ dit « un jour ».", oui: "Je me souviens.", start: "a",
    nodes: {
      a: { expr: "neutre", say: "Une porte ronde, rouillée, au fond des Soutes. La clé force, et puis ça cède. Les néons s'allument par à-coups, un par un. Je l'ai fait cent fois, et ça me fait toujours le même effet.", next: "b" },
      b: { expr: "serieuse", say: "Les murs sont couverts de dessins. Des Stations, des coursives, des visages. Au crayon, à l'encre, à la craie. Certains ont pâli. D'autres, on dirait qu'ils ont été faits hier.", next: "c" },
      c: { expr: "inquiete", say: "Dans un coin, près du sol, il y a une signature. Grattée. On devine encore deux lettres. *Elle pose le doigt sur l'établi, comme si elle y était.* T. E.", next: "d" },
      d: { expr: "neutre", say: "Kurogane. Mon père dessinait les Stations avant qu'elles existent. Les Effaceurs ont avalé son nom. Avec, ses couleurs, et les années qu'il avait passées à dessiner. Lui, il a fini par oublier qu'il dessinait.", next: "e" },
      e: { expr: "rougit", say: "Sayuri ne sait pas. Elle croit qu'il est parti, c'est tout. Moi, je garde sa Station allumée une heure par semaine. C'est tout ce que je peux faire.",
        choices: [{ me: "⟨Tu¦Vous⟩ ⟨devrais¦devriez⟩ le dire à Sayuri.", go: "f" }, { me: "Je garderai le secret.", go: "g" }] },
      f: { expr: "inquiete", say: "*Elle serre la clé dans son poing.*\nElle a déjà une porte à tenir. Je ne veux pas lui en donner une deuxième.", next: null },
      g: { expr: "sourire", say: "Merci. *Elle frappe deux coups sur l'établi. Comme sur la porte ronde, pour dire au revoir.*", next: null },
    } },

  // ---------------- Inès ----------------
  { id: "anonyme", who: "ines", titre: "La fiche « Anonyme »", quand: "Après la quête « La vitrine parfaite »", need: (m) => fini(m, "vitrine"),
    hookExpr: "serieuse", hook: "*Elle referme son registre, puis le rouvre.* ⟨Tu¦Vous⟩ ⟨as¦avez⟩ dit à Mina ce qu'il fallait. Alors je vais ⟨te¦vous⟩ montrer ce que je faisais, avant.", oui: "Je ⟨t'écoute.¦vous écoute.⟩", start: "a",
    nodes: {
      a: { expr: "neutre", say: "*Elle tourne les pages par le coin, jamais par le milieu, et ⟨te¦vous⟩ montre une colonne.*\n⟨Regarde¦Regardez⟩ la ligne qui revient. Encore. Et encore.", next: "b" },
      b: { expr: "serieuse", say: "« Anonyme. Nexus, vers 4011. »\n« Anonyme. Nexus, vers 4009. »\n« Anonyme. Nexus, date inconnue. »\nC'est mon écriture. Toutes.", next: "c" },
      c: { expr: "neutre", say: "Dix ans à Alexandrie. Neuf œuvres sur dix restaient sans nom. Je les cataloguais quand même. Chaque fiche anonyme, je la signais de ma main. Une défaite, à chaque fois.", next: "d" },
      d: { expr: "sourire", say: "*Elle referme le registre.*\nIci, je n'en signe aucune. Ici, chaque œuvre porte le nom de celle ou celui qui l'a faite. C'est pour ça que je suis rude. ⟨Tu¦Vous⟩ ⟨comprends¦comprenez⟩, maintenant.", next: "@start" },
    } },
  { id: "carnet", who: "ines", titre: "Le carnet relié", quand: "Après la quête « Le nom gratté »", need: (m) => fini(m, "nom_gratte") && m.seen.anonyme,
    hookExpr: "inquiete", hook: "*Ses mains reposent sur un carnet qu'elle ne montre jamais.* Après Lou, je ne peux plus garder ça pour moi. Je vais ⟨te¦vous⟩ confier quelque chose. À ⟨toi¦vous⟩ seul.", oui: "Je ne dirai rien.", start: "a",
    nodes: {
      a: { expr: "neutre", say: "Un carnet de croquis. Je l'ai recousu moi-même, des fils neufs dans une reliure ancienne. ⟨Regarde¦Regardez⟩ : des Stations dessinées avant qu'elles existent. Des coursives. Une porte ronde.", next: "b" },
      b: { expr: "serieuse", say: "Je l'ai restauré à Alexandrie. Anonyme, comme les autres. Et en recousant le dos, j'ai trouvé un nom, écrit à l'intérieur. Là où personne ne regarde.", next: "c" },
      c: { expr: "inquiete", say: "Je ne ⟨te¦vous⟩ dirai pas lequel. *Elle tourne la dernière page.* Mais ⟨regarde¦regardez⟩ ces deux petites silhouettes. L'une porte une armure trop grande. L'autre, une clé à molette.", next: "d" },
      d: { expr: "neutre", say: "Ce n'est pas à moi de le leur dire. Un jour, elles viendront le chercher. Ou je le leur apporterai. Je n'ai pas décidé. *Elle range le carnet tout en haut de l'étagère.*",
        choices: [{ me: "Elles ont le droit de savoir.", go: "e" }, { me: "⟨Tu¦Vous⟩ ⟨sauras¦saurez⟩ quand ce sera le moment.", go: "f" }] },
      e: { expr: "serieuse", say: "Oui. Et le droit de ne pas savoir, aussi. C'est ça qui me retient.", next: null },
      f: { expr: "sourire", say: "*Un temps.* ⟨Tu parles¦Vous parlez⟩ comme Élise. *Venant d'elle, c'est un compliment.*", next: null },
    } },

  // ---------------- des moments réels de ta Station ----------------
  { id: "registre", who: "ines", titre: "Ton nom dans le registre", quand: "Ta première œuvre en ligne (créateur)", createur: true, need: (m, c) => (c.nb || 0) >= 1 && t(m, "ines") >= 3,
    hookExpr: "sourire", hook: "*Elle ouvre son registre et le tourne vers ⟨toi¦vous⟩.* ⟨Ta¦Votre⟩ première œuvre est en ligne. Je vais l'inscrire. ⟨Tu veux¦Vous voulez⟩ voir ?", oui: "Je regarde.", start: "a",
    nodes: {
      a: { expr: "neutre", say: "Ici, j'inscris chaque œuvre qui entre au Nexus : la date, le titre, et qui l'a faite. *Elle écrit la date, puis le titre de ⟨ta¦votre⟩ œuvre.*", next: "b" },
      b: { expr: "serieuse", say: "À Alexandrie, on ne savait presque jamais qui avait fait les œuvres. J'écrivais « Anonyme » neuf fois sur dix. *Elle écrit ⟨ton¦votre⟩ nom, lettre par lettre, sans se presser.*", next: "c" },
      c: { expr: "sourire", say: "*Elle souffle sur l'encre.*\nVoilà. ⟨Ton¦Votre⟩ nom est à côté de ⟨ton¦votre⟩ œuvre. Ici, personne ne pourra ⟨te¦vous⟩ la prendre.", next: "@start" },
    } },
  { id: "carte", who: "sayuri", titre: "Une lumière sur la carte", quand: "Cinq œuvres en ligne", createur: true, need: (m, c) => (c.nb || 0) >= 5 && t(m, "sayuri") >= 4,
    hookExpr: "neutre", hook: "*Elle tourne un écran vers ⟨toi¦vous⟩. Pour une fois, elle ne dit pas « rapport ».* Regarde.", oui: "Je regarde.", start: "a",
    nodes: {
      a: { expr: "neutre", say: "La carte du Nexus. Des milliers de points gris. Quelques-uns allumés, comme des braises. *Elle zoome.* Celui-là, qui brille plus fort que les autres. C'est toi.", next: "b" },
      b: { expr: "serieuse", say: "Une Station qui publie souvent, ça se voit d'ici. Les Effaceurs la voient aussi. C'est pour ça que je suis là.", next: "c" },
      c: { expr: "sourire", say: "*Elle ne quitte pas le point des yeux.*\nContinue. Moi, je tiens la porte.", next: "@start" },
    } },

  // ---------------- la deuxième fournée (secrets2.js) ----------------
  ...SECRETS2, ...SECRETS_MINA,

  // ---------------- toutes ensemble ----------------
  { id: "ensemble", who: "rei", titre: "Toutes ensemble", quand: "Tous les autres secrets vus, après « Les Héritiers de la Station »", need: (m) => fini(m, "heritiers") && allSecretsSeen(m),
    hookExpr: "heureuse", hook: "*Elle passe la tête par la porte.* Hé. Ce soir, après la fermeture, on se retrouve toutes au pont d'observation. ⟨Tu viens¦Vous venez⟩ ?", oui: "J'arrive.", start: "a",
    nodes: {
      a: { ici: true, who: "rei", expr: "heureuse", say: "*Le pont d'observation. Dehors, les lumières des Stations, une à une. Rei arrive la dernière, un thermos et six gobelets dépareillés dans les bras.*\nJ'ai pris un gobelet de plus. Pour ⟨toi¦vous⟩. Il est un peu fêlé, mais c'est le meilleur.", next: "b" },
      b: { ici: true, who: "mina", expr: "heureuse", say: "*Mina, assise sur la rambarde, pour une fois. L'album ouvert sur les genoux.*\nVous êtes en retard, Rei. Regardez, la Station du coin, là. Elle s'est rallumée cette semaine. Un ticket de plus.", next: "c" },
      c: { ici: true, who: "ines", expr: "sourire", say: "*Inès, debout, ne s'appuie pas à la vitre.*\nDescends de cette rambarde, Mina. *Mina ne descend pas.* …Bon. Ce soir, je ne redemande pas.", next: "d" },
      d: { ici: true, who: "elise", expr: "sourire", say: "*Élise sert le thé. Il est trop chaud. Personne ne le dit.*\nJ'ai compté. Quarante-trois Stations allumées, ce soir. Il y en avait onze, après le Grand Noir.", next: "e" },
      e: { ici: true, who: "sayuri", expr: "neutre", say: "*Un peu à l'écart, le dos au mur, face à la porte. Comme toujours. Elle boit une gorgée. Grimace.*\nRei. Tu as encore mis trois sucres.", next: "f" },
      f: { ici: true, who: "rei", expr: "rougit", say: "Quatre. *Sayuri boit quand même. Personne ne parle pendant un long moment. Dehors, une Station de plus s'allume.*", next: "g" },
      g: { ici: true, who: "sayuri", expr: "sourire", say: "*Sans se retourner :*\nQuarante-quatre. La tienne compte.", next: null },
    } },
];
