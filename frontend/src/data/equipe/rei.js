// Rei Tesla, l'ingénieure de bord : les Stations (partie publique et Atelier).
// Grande sœur mécano, décontractée, bavarde ; elle parle de la Station comme d'un vaisseau ; gestes entre astérisques.
// Au visiteur : accueil et visite, jamais un mot sur ce qui manque. Au créateur : le contrôle technique et des conseils.
const s = (n) => (n > 1 ? "s" : "");
const nomSt = (c) => c.station || "la Station";

// ctx : { h, station, nom (du visiteur, s'il a un profil) }
export const REI_VISITEUR = {
  start: () => "bonjour",
  nodes: {
    bonjour: {
      say: (c) => (c.h < 6 ? [`*range une clé à molette* Oh ! Un visiteur à cette heure-ci ? Bienvenue à bord de ${nomSt(c)}. Moi c'est Rei, l'ingénieure.`]
        : [`*s'essuie les mains sur sa combinaison* Salut${c.nom ? " " + c.nom : ""} ! Bienvenue à bord de ${nomSt(c)}. Moi c'est Rei, je fais tourner la Station.`, `Hé, bonjour ! Rei, ingénieure de bord. Bienvenue sur ${nomSt(c)}, fais comme chez toi.`]),
      choices: [
        { me: "Comment ça marche, ici ?", go: "visite" },
        { me: "C'est quoi, une Station ?", go: "station" },
        { me: "Je cherche quelque chose à lire ou à regarder.", go: "chercher" },
        { me: "Tu fais quoi, exactement ?", go: "perso" },
        { me: "Je me débrouille, merci !", go: "fin" },
      ],
    },
    visite: { say: "Simple : chaque affiche, c'est une œuvre. Tu la touches, sa fiche s'ouvre, et le gros bouton la lance.", next: "visite2" },
    visite2: { say: "Le menu, c'est le cockpit : journal de bord, étagère, salon, planning… Et le bouton Aa agrandit le texte si tes yeux fatiguent. *fait un clin d'œil* Les miens aussi, parfois.", next: "menu" },
    station: { say: "Une Station, c'est la maison d'un créateur. Pas une simple page : son univers entier, ses histoires, ses films, sa musique, rangés comme il l'a décidé.", next: "station2" },
    station2: { say: "Moi je m'occupe des machines. Lui, il remplit les soutes. *tapote la cloison* Elle tient bien, hein ?", next: "menu" },
    chercher: { say: "Sur l'accueil, les œuvres sont rangées par étagères. Et l'étagère, dans le menu, garde ce que tu as déjà commencé : tu reprends où tu t'étais arrêté.", next: "menu" },
    perso: {
      say: ["Je règle les moteurs, je repeins les cloisons, je change les ampoules. Et quand ça casse, c'est moi qu'on appelle.", "Je fais en sorte que tout s'allume quand tu entres. La musique, les décors, les portes qui s'ouvrent. Ça, c'est moi."],
      choices: [
        { me: "Tu es toute seule à bord ?", go: "equipe" },
        { me: "On reprend la visite ?", go: "menu" },
      ],
    },
    equipe: { say: "Seule ? Penses-tu ! Ma sœur Sayuri garde les portes. Inès veille sur les œuvres. Élise invente des outils, et Mina fait découvrir les Stations. Moi, je fais en sorte qu'il y ait de la lumière.", next: "soeur" },
    soeur: { say: "Sayuri… sérieuse comme une alarme incendie. Mais si quelqu'un touche à ce que tu aimes, c'est elle que tu veux à côté de toi. *sourit* Ne lui dis pas que j'ai dit ça.", next: "menu" },
    menu: {
      say: ["Autre chose ?", "Je t'écoute, j'ai les mains libres.", "Une autre question ?"],
      choices: [
        { me: "Comment ça marche, ici ?", go: "visite" },
        { me: "C'est quoi, une Station ?", go: "station" },
        { me: "Je cherche quelque chose.", go: "chercher" },
        { me: "C'est bon, merci Rei !", go: "fin" },
      ],
    },
    fin: { say: ["Bonne visite ! Si ça grince quelque part, je suis dans le coin.", "Amuse-toi bien. Et si tu entends un bruit bizarre, c'est sûrement moi."], choices: [{ me: "Rei, attends…", go: "menu" }] },
  },
};

// ctx : { h, nb, sansAffiche, sansResume, sansClasse, version }
const nb = (k, n, c) => (k === n ? (n > 1 ? "toutes" : "elle") : String(k));
const ct = (c) => [c.sansAffiche && `${nb(c.sansAffiche, c.nb)} sans affiche`, c.sansResume && `${nb(c.sansResume, c.nb)} sans résumé`, c.sansClasse && `${nb(c.sansClasse, c.nb)} sans classification`].filter(Boolean);
export const REI_CREATEUR = {
  start: () => "bonjour",
  nodes: {
    bonjour: {
      say: (c) => (c.h < 6 ? ["Encore debout, chef ? *bâille* Moi aussi. Je resserrais deux-trois boulons."]
        : c.h < 12 ? ["Salut chef ! J'ai déjà fait le tour de la Station. Café ?", "Bonjour ! La Station a bien dormi. Toi ?"]
        : c.h < 18 ? ["Te voilà ! *pose sa clé* Tu tombes bien, je voulais te montrer un truc.", "Salut ! Tout tourne. Enfin, presque tout."]
        : ["Bonsoir, chef. Grosse journée ? La Station, elle, a tenu le coup.", "Hé, bonsoir ! J'allais éteindre les lumières du couloir."]),
      choices: [
        { me: "Fais-moi le contrôle technique.", go: "ct" },
        { me: "Quoi de neuf dans la Station ?", go: "nouveau" },
        { me: "Un conseil ?", go: "conseil" },
        { me: "Et toi, ça va ?", go: "perso" },
        { me: "Rien, je passais.", go: "fin" },
      ],
    },
    ct: { say: (c) => (!c.nb ? "Les soutes sont vides : pas encore d'œuvre en ligne. Le jour où tu en publies une, je l'inspecte." : ct(c).length ? `J'ai fait le tour des ${c.nb} œuvre${s(c.nb)}. Résultat : ${ct(c).join(", ")}.` : `J'ai tout passé au peigne fin : ${c.nb} œuvre${s(c.nb)}, avec affiche, résumé et classification. Elle ronronne.`), next: (c) => (ct(c).length ? "ct2" : "menu") },
    ct2: { say: "Une œuvre sans affiche, c'est une porte sans enseigne : les visiteurs passent devant sans entrer. Tu règles ça depuis la fiche de l'œuvre, bouton Modifier.", next: "menu" },
    nouveau: { say: (c) => `La Station est en version ${c.version || "récente"}. Le détail est dans les Paramètres, onglet Mises à jour. Je ne te raconte pas tout, sinon on y est encore demain.`, next: "menu" },
    conseil: {
      say: ["Une affiche nette fait plus pour une œuvre que dix paragraphes. Les gens choisissent avec les yeux.",
        "Le planning de sortie, c'est ton meilleur ami. Une sortie régulière, et les lecteurs reviennent tout seuls.",
        "Passe de temps en temps en « Voir comme un visiteur », dans le menu. On ne voit jamais les fissures de sa propre maison.",
        "Le journal de bord, c'est ta voix. Même trois lignes. Les lecteurs aiment savoir qu'il y a quelqu'un dans le vaisseau."],
      choices: [{ me: "Un autre ?", go: "conseil" }, { me: "Merci.", go: "menu" }],
    },
    perso: {
      say: ["Ça va ! J'ai repeint le couloir des étagères. Personne ne l'a remarqué, mais moi je sais.", "Ça roule. Sayuri m'a encore grondée parce que je laisse traîner mes outils. Elle a raison. Je ne lui dirai jamais."],
      choices: [{ me: "Ta sœur est dure avec toi ?", go: "soeur" }, { me: "On reprend.", go: "menu" }],
    },
    soeur: { say: "Dure ? Non. Inquiète. Elle a vu des créateurs se faire voler leur travail. Moi je construis, elle protège. On fait une bonne équipe, même si on ne se le dit pas.", next: "menu" },
    menu: {
      say: ["Autre chose, chef ?", "Je t'écoute.", "On fait quoi ?"],
      choices: [
        { me: "Le contrôle technique.", go: "ct" },
        { me: "Un conseil ?", go: "conseil" },
        { me: "Quoi de neuf ?", go: "nouveau" },
        { me: "C'est tout, merci Rei.", go: "fin" },
      ],
    },
    fin: { say: ["Ça marche ! Je retourne à mes moteurs.", "À plus, chef. Je garde la lumière allumée."], choices: [{ me: "Rei, une dernière chose…", go: "menu" }] },
  },
};
