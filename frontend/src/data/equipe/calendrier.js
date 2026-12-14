// Le calendrier : les fêtes et les anniversaires de l'Équipe. Une fois par an chacun (annuel), et ils passent devant les autres events ce jour-là.
// Les fêtes restent laïques (pas de symbole religieux) : le sapin, les cadeaux, les crêpes, les œufs en chocolat, les citrouilles.
// Les anniversaires (modifiables plus tard depuis la tour) : Sayuri le 12 février, Inès le 14 avril, Mina le 6 mai, Rei le 21 juin (la fête de la musique : elle chante faux), Élise le 23 septembre.
const md = () => { const d = new Date(); return String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const entre = (a, b) => () => { const x = md(); return a <= b ? x >= a && x <= b : x >= a || x <= b; };
// Pâques (calcul de Meeus/Jones/Butcher), pour les œufs en chocolat : du vendredi au lundi
function paques(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451); const mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mo - 1, da); }
const autourDePaques = () => { const n = new Date(); const p = paques(n.getFullYear()); const dj = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - p) / 864e5); return dj >= -2 && dj <= 1; };
export const ANNIVERSAIRES = { sayuri: "02-12", ines: "04-14", mina: "05-06", rei: "06-21", elise: "09-23" };

export const EVENTS_CALENDRIER = [
  // ---------------- les fêtes ----------------
  { id: "cal_noel", titre: "La veille de Noël", date: true, annuel: true, host: "ines", where: ["station"], if: entre("12-22", "12-26"), nodes: {
    a: { who: "ines", expr: "rougit", say: "*Un petit sapin est apparu sur le comptoir d'Inès. Il est de travers. Il y a une étiquette de Mina dessus : « SAPIN ». Et une deuxième, en dessous, de l'écriture de Rei : « il s'appelle Gérard ».*", next: "b" },
    b: { who: "ines", expr: "sourire", say: "Ne ⟨dis¦dites⟩ rien. C'est Rei. *un temps* Elle a mis un cadeau pour chacune sous Gérard. Le mien, c'est un livre. Je le sais parce qu'il a la forme d'un livre et qu'elle a écrit « PAS UN LIVRE » dessus.", next: "c" },
    c: { who: "mina", expr: "heureuse", say: "*L'oreillette, et une voix de Mina un peu moins droite que d'habitude.*\n« Inès. Le réveillon de l'Équipe, ce soir, au Marketplace. Tenue correcte, je vous en prie. *un temps* Et apportez votre invité·e, si l'envie lui en prend. Il y a une place. Il y a toujours une place. »", next: "@start" },
  } },
  { id: "cal_nouvel_an", titre: "Minuit, partout", date: true, annuel: true, host: "rei", where: ["atelier"], if: entre("12-31", "01-02"), nodes: {
    a: { who: "rei", expr: "heureuse", say: "*Rei a fabriqué un compte à rebours avec un vieux moteur. Il fait un bruit de tondeuse. Il fume un peu.*\nIl reste… euh. Il reste un truc. Le compteur saute des secondes. C'est pas grave, on criera quand il explose.", next: "b" },
    b: { who: "sayuri", expr: "sourire", ici: true, say: "*Sayuri est descendue de la tour. Elle tient deux tasses de café. Froid, le sien.*\nTon compteur a dix secondes d'avance, Rei. *un temps* Bonne année quand même.", next: "c" },
    c: { who: "rei", expr: "rougit", say: "*Le moteur fait BANG. Des confettis de papier plié partout. Sur chacun, un défi d'écriture.*\nBONNE ANNÉE ! *à ⟨toi¦vous⟩ :* ⟨Prends-en¦Prenez-en⟩ un. C'est ⟨ta¦votre⟩ résolution. ⟨Tu n'as¦Vous n'avez⟩ pas le droit de choisir.", next: "@start" },
  } },
  { id: "cal_chandeleur", titre: "La Chandeleur", date: true, annuel: true, host: "rei", where: ["atelier"], if: entre("02-02", "02-02"), nodes: {
    a: { who: "rei", expr: "heureuse", say: "*Une odeur de crêpes. Rei tient une poêle au-dessus d'un fer à souder. Personne n'a dit que c'était une bonne idée.*\nC'est la Chandeleur ! J'en ai fait trente. Vingt-neuf sont collées au plafond. La trentième est pour ⟨toi¦vous⟩.", next: "b" },
    b: { who: "elise", expr: "sourire", say: "*L'oreillette.* « Rei, tu fais sauter les crêpes au-dessus de mon prototype ? » *un temps* « Garde-m'en une. Avec du sucre. Beaucoup. Comme ta sœur. »", next: "@start" },
  } },
  { id: "cal_paques", titre: "La chasse aux œufs", date: true, annuel: true, host: "ines", where: ["station"], if: autourDePaques, nodes: {
    a: { who: "ines", expr: "neutre", say: "*Inès trouve un œuf en chocolat dans son registre. Puis un autre, derrière une vitrine. Puis un troisième, dans sa poche.*\nMina a caché des œufs dans toute la Station. « Pour animer la visite. » Elle a fait un plan. Avec une légende.", next: "b" },
    b: { who: "ines", expr: "sourire", say: "*Elle ⟨te¦vous⟩ tend le plan, à contrecœur.*\nIl y en a un près de chaque œuvre. Ce n'est pas bête, en fait : on regarde les œuvres en cherchant. ⟨Va¦Allez⟩ en trouver un. Je garde le mien.", next: "@start" },
  } },
  { id: "cal_vacances", titre: "Les grandes vacances", date: true, annuel: true, host: "ines", where: ["station"], if: entre("07-05", "08-25"), nodes: {
    a: { who: "ines", expr: "sourire", say: "*Inès a retroussé ses manches. Elle ne les retrousse jamais. Il fait chaud dans l'anneau des Stations : Rei a « optimisé » la ventilation.*\nL'été. Les visiteurs viennent plus longtemps, et lisent plus lentement. C'est la meilleure saison pour une œuvre.", next: "b" },
    b: { who: "sayuri", expr: "neutre", say: "*L'oreillette.* « Inès. Rei veut installer une piscine dans les Soutes. » *un temps* « Je dis non. Tu dis non. On dit non ensemble. »", next: "@start" },
  } },
  { id: "cal_rentree", titre: "La rentrée", date: true, annuel: true, host: "rei", where: ["atelier"], if: entre("09-01", "09-08"), nodes: {
    a: { who: "rei", expr: "heureuse", say: "*Rei a acheté des cahiers neufs. Beaucoup. Elle les renifle un par un.*\nLa rentrée ! J'adore la rentrée. Tout est neuf, rien n'est encore raté. ⟨Tu as¦Vous avez⟩ un projet pour cette année ?", choices: [
      { me: "Oui. Je m'y mets cette semaine.", go: "b" },
      { me: "Pas encore.", go: "c" },
    ] },
    b: { who: "rei", expr: "heureuse", say: "*Elle ⟨te¦vous⟩ tend un cahier neuf.* Alors il est à ⟨toi¦vous⟩. La première page, c'est la plus dure. Après, ça glisse.", next: "@start" },
    c: { who: "rei", expr: "sourire", say: "C'est pas grave. *Elle ⟨te¦vous⟩ tend quand même un cahier.* ⟨Garde-le¦Gardez-le⟩. Un jour ⟨tu sauras¦vous saurez⟩. Un cahier, ça attend très bien.", next: "@start" },
  } },
  { id: "cal_halloween", titre: "La nuit où ils sortent", date: true, annuel: true, host: "ines", where: ["station"], if: entre("10-29", "11-01"), nodes: {
    a: { who: "ines", expr: "serieuse", say: "*Des citrouilles sculptées dans tous les couloirs. Mina les a alignées. Rei leur a fait des têtes. L'une d'elles a un chapeau.*\nC'est Halloween. Ici, on dit que c'est la nuit où le Black Gate sort. On se déguise en eux pour leur faire peur. *un temps* Je n'ai jamais trouvé ça drôle.", next: "b" },
    b: { who: "chapeau", expr: "neutre", say: "*La citrouille au chapeau tourne la tête. Très lentement. Vers ⟨toi¦vous⟩.*\n…Joli déguisement.", next: "c" },
    c: { who: "ines", expr: "inquiete", say: "*Inès ne bouge plus. La citrouille ne bouge plus non plus. C'est juste une citrouille.*\n…Rei. Qui a mis un chapeau à celle-là ? *L'oreillette : « Pas moi. »*", next: "@start" },
  } },
  // ---------------- les anniversaires ----------------
  { id: "anniv_sayuri", titre: "L'anniversaire de Sayuri", date: true, annuel: true, host: "rei", where: ["atelier"], if: entre("02-12", "02-13"), nodes: {
    a: { who: "rei", expr: "heureuse", say: "*Rei chuchote, très fort.*\nC'est l'anniversaire de Sayuri. Elle déteste ça. On lui fait une surprise. Elle déteste les surprises. ⟨Tu m'aides¦Vous m'aidez⟩ ?", next: "b" },
    b: { who: "sayuri", expr: "rougit", say: "*L'oreillette, depuis la tour.*\n« Rei. Je t'entends. Je t'entends toujours. » *un temps* « …Pas de bougies. Les bougies, c'est un risque d'incendie. » *un temps* « Une. Une seule. »", next: "@start" },
  } },
  { id: "anniv_ines", titre: "L'anniversaire d'Inès", date: true, annuel: true, host: "ines", where: ["station"], if: entre("04-14", "04-15"), nodes: {
    a: { who: "ines", expr: "rougit", say: "*Sur le comptoir, un paquet. Pas d'étiquette, mais l'écriture d'Élise sur la ficelle : « ce sont des poèmes, et ils sont de toi ».*\nCe n'est pas mon anniversaire. *un temps* Si. Mais on ne le dit pas.", next: "b" },
    b: { who: "elise", expr: "sourire", say: "*L'oreillette.* « Bon anniversaire, Inès. Je les ai fait relier. Tous. Même ceux que tu prétendais ne pas avoir écrits. » *Inès pose la main sur le paquet. Elle ne l'ouvre pas. Pas devant ⟨toi¦vous⟩.*", next: "@start" },
  } },
  { id: "anniv_mina", titre: "L'anniversaire de Mina", date: true, annuel: true, host: "ines", where: ["station"], if: entre("05-06", "05-07"), nodes: {
    a: { who: "ines", expr: "sourire", say: "C'est l'anniversaire de Mina. Elle a organisé elle-même sa fête surprise. Il y a un plan de table. *un temps* Je suis assise à côté de Rei. C'est une punition.", next: "b" },
    b: { who: "mina", expr: "heureuse", say: "*L'oreillette.* « Ce n'est pas une punition, Inès, c'est un équilibre. » *un temps, plus doucement* « Merci d'être venue. Toutes. Ça compte. Plus que les étiquettes. »", next: "@start" },
  } },
  { id: "anniv_rei", titre: "L'anniversaire de Rei", date: true, annuel: true, host: "rei", where: ["atelier"], if: entre("06-21", "06-22"), nodes: {
    a: { who: "rei", expr: "heureuse", say: "C'est mon anniversaire ET la fête de la musique ! Donc je chante. Toute la journée. *Elle chante. Faux. Magnifiquement faux.*", next: "b" },
    b: { who: "sayuri", expr: "sourire", ici: true, say: "*Sayuri est descendue. Elle lui tend un paquet : une clé neuve, avec un ruban rouge.*\nPour ton trousseau. *un temps* Et chante moins fort. Joyeux anniversaire.", next: "@start" },
  } },
  { id: "anniv_elise", titre: "L'anniversaire d'Élise", date: true, annuel: true, host: "rei", where: ["atelier"], if: entre("09-23", "09-24"), nodes: {
    a: { who: "rei", expr: "sourire", say: "*Rei emballe quelque chose de lourd, très mal.*\nC'est l'anniversaire d'Élise. Je lui ai fabriqué une théière qui ne refroidit jamais. Comme ça elle ne boira plus jamais son thé froid. *un temps* Enfin, en théorie.", next: "b" },
    b: { who: "elise", expr: "heureuse", say: "*L'oreillette.* « Rei, tu sais que je l'aime froid, mon thé ? » *un silence* « …Je plaisante. Merci. Je la garderai sur l'établi. À côté du ciel. »", next: "@start" },
  } },
];
