// Les quêtes temporaires (lib/tempQuetes.js) : elles s'offrent quelques jours, puis partent, et ne reviennent que bien plus tard.
// Elles portent des récompenses qu'on ne trouve pas ailleurs à ce moment-là. Une fois acceptée, la quête reste à toi.
const t = (m, who) => (m.talks || {})[who] || 0;
const aCreeAujourdhui = () => { try { const d = new Date().toLocaleDateString("sv-SE"); return ((JSON.parse(localStorage.getItem("sx_eq_mem") || "{}").gx) || []).includes(d); } catch (_) { return false; } };
const AT = ["atelier"]; const SAY = ["securite", "tour", "parametres"];

export const QUETES_TEMP = [
  { id: "lanternes", type: "secondaire", temp: { periode: 40, dure: 4, decal: 0 }, quand: "Quatre nuits tous les quarante jours", recompense: { type: "fond", id: "anim-sakura-nuit", souvenir: "Une lanterne de papier" },
    titre: "La nuit des lanternes", offre: "*Elle sort une lanterne de papier, un peu froissée.* Ce soir, tout le Nexus allume des lanternes aux hublots. J'ai raté les trois dernières. Pas cette fois. ⟨Tu m'aides¦Vous m'aidez⟩ à préparer ?", rappel: "Les lanternes ne sont pas encore allumées.", resume: "Une fois de temps en temps, tout le Nexus allume des lanternes de papier aux hublots. Rei a raté les trois dernières. Pas cette fois.",
    need: (m) => t(m, "rei") >= 3,
    steps: [
      { who: "rei", where: AT, nodes: {
        a: { expr: "heureuse", say: "*Rei a des lanternes de papier plein les bras. Elle en fait tomber une. Puis deux.*\nC'est la nuit des lanternes ! Tout le Nexus en allume une à chaque hublot. Et la tradition, c'est qu'on écrit dedans quelque chose qu'on a fait aujourd'hui. Pas qu'on veut faire. Qu'on a FAIT.", next: "b" },
        b: { fin: true, expr: "sourire", say: "Alors ⟨fais¦faites⟩ quelque chose. N'importe quoi : une note, une page, un croquis. Et reviens. Moi je vais chercher Sayuri, elle va dire non, et elle va venir quand même.", next: "@start" },
      } },
      { who: "rei", where: AT, nodes: {
        a: { expr: "neutre", say: (c) => (aCreeAujourdhui() ? "*Rei ⟨te¦vous⟩ tend une lanterne et un crayon.*\nÉcris ce que ⟨tu as¦vous avez⟩ fait aujourd'hui. Juste ça." : "*Rei tient la lanterne vide.*\nElle attend encore. ⟨Fais¦Faites⟩ quelque chose aujourd'hui, même tout petit, et reviens."), choices: [
          { me: "J'écris ce que j'ai fait, et je la suspends.", go: "b", if: () => aCreeAujourdhui() },
          { me: "J'y vais.", go: "@start", if: () => !aCreeAujourdhui() },
        ] },
        b: { fin: true, who: "sayuri", expr: "sourire", ici: true, say: "*Sayuri est là, finalement, adossée au hublot. Elle a allumé sa lanterne sans rien écrire dedans. Elle regarde la tienne.*\nC'est joli. *un temps* L'année prochaine, j'écrirai quelque chose. Peut-être.\n*Dehors, des centaines de lanternes. Quelque part, très loin, une Station éteinte se rallume, juste pour la nuit.*", next: "@start" },
      } },
    ] },
  { id: "marche_minuit", type: "secondaire", temp: { periode: 30, dure: 3, decal: 15 }, quand: "Trois jours tous les trente jours", recompense: { type: "album", id: "indigo", souvenir: "Un ticket du marché de minuit" },
    titre: "Le marché de minuit", offre: "*Elle ajuste ses lunettes, déjà fatiguée.* Le marché de minuit, c'est ce soir. Mina veut que tout soit parfait. Moi, je veux qu'on y voie les œuvres. ⟨Viens¦Venez⟩ nous départager.", rappel: "Le marché de minuit se prépare toujours.", resume: "Une fois par mois, le Marketplace ouvre la nuit : des artistes de passage, des œuvres qu'on ne revoit jamais. Mina veut que tout soit parfait. Inès veut que les artistes soient payés.",
    need: (m) => t(m, "ines") >= 4,
    steps: [
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "serieuse", say: "*Inès range son registre dans une sacoche. Elle met un manteau. Inès ne met jamais de manteau.*\nLe marché de minuit ouvre ce soir. Trois nuits, pas une de plus. Mina m'a demandé de venir « pour la tenue ». Je viens pour les artistes.", next: "b" },
        b: { who: "mina", expr: "heureuse", say: "*L'oreillette. Mina, ravie, un peu essoufflée.*\n« Les lanternes sont alignées, les allées numérotées, et j'ai étiqueté les étiquettes. Venez. Et, je vous en prie, recommandez au moins une Station à quelqu'un ce soir. Un marché sans bouche-à-oreille, c'est une vitrine vide. »", next: "c" },
        c: { fin: true, expr: "neutre", say: "Elle a raison, pour une fois. *Elle ⟨te¦vous⟩ regarde.* ⟨Parle¦Parlez⟩ d'un artiste à quelqu'un. Un vrai, ⟨que tu aimes¦que vous aimez⟩. Ici ou ailleurs. C'est comme ça qu'on éteint leur pouvoir, aux autres. Et ⟨reviens¦revenez⟩ me dire qui.", next: "@start" },
      } },
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "sourire", say: "Alors ? De qui ⟨as-tu¦avez-vous⟩ parlé ?", choices: [
          { me: "D'un artiste de ma Station préférée.", go: "b" },
          { me: "De moi, un peu. Ça compte ?", go: "c" },
        ] },
        b: { fin: true, expr: "heureuse", say: "*Inès écrit le nom dans son registre, sur une page à part : « Recommandés ». Elle souligne.*\nÇa, ça compte plus que tout ce que Mina a étiqueté. *L'oreillette : « J'ai entendu, Inès. » Inès sourit quand même.*", next: "@start" },
        c: { fin: true, expr: "sourire", say: "*Elle relève les yeux, surprise.*\nÇa compte. C'est même ce qui est le plus dur. *Elle écrit ⟨ton¦votre⟩ nom en haut de la page « Recommandés ».* Voilà. ⟨Tu es¦Vous êtes⟩ en bonne compagnie.", next: "@start" },
      } },
    ] },
  { id: "grand_froid", type: "secondaire", temp: { du: "12-01", au: "12-31" }, quand: "Chaque année, en décembre", recompense: { type: "fond", id: "hiver-nuit", souvenir: "Une écharpe tricotée par Rei" },
    titre: "Le grand froid", offre: "*Elle souffle dans ses mains.* Le Black Gate fait baisser la température des Stations les moins vivantes. Élise a une idée de chauffage. J'ai des doutes. ⟨Toi, t'en penses quoi¦Vous, vous en pensez quoi⟩ ?", rappel: "Le froid du Black Gate est toujours là.", resume: "En décembre, le Black Gate fait tomber la température des Stations les moins vivantes. Élise a une idée de chauffage. Rei a des doutes. Toi, tu as des mains.",
    need: (m) => t(m, "rei") >= 2,
    steps: [
      { who: "rei", where: AT, nodes: {
        a: { expr: "inquiete", say: "*Rei a trois pulls, une écharpe et des mitaines. Son souffle fait de la buée.*\nIl fait moins quatre dans l'Atelier. Moins QUATRE. Sayuri dit que c'est eux : chaque décembre, le Black Gate refroidit les Stations où il ne se passe rien.", next: "b" },
        b: { who: "elise", expr: "serieuse", say: "*L'oreillette, la voix d'Élise un peu tremblante de froid, elle aussi.*\n« J'ai mesuré. La chaleur d'une Station, c'est ce qui s'y crée. Pas le chauffage. Une Station où l'on crée trois jours de suite ne gèle pas. Je ne l'ai pas inventé. Je l'ai seulement mesuré. »", next: "c" },
        c: { fin: true, expr: "sourire", say: "*Rei ⟨te¦vous⟩ tend une paire de mitaines, beaucoup trop grandes.*\nTrois jours. ⟨Crée¦Créez⟩ quelque chose trois jours différents. Moi je tricote. Je tricote très mal. C'est pas grave.", next: "@start" },
      } },
      { who: "rei", where: AT, nodes: {
        a: { expr: "neutre", say: (c, m) => { const n = new Set(((m || {}).gx || []).filter((x) => Date.now() - new Date(x) < 14 * 864e5)).size; return n >= 3 ? "*Rei a enlevé un pull. Puis deux.*\n⟨Tu sens¦Vous sentez⟩ ? Il fait chaud. Élise avait raison. Elle a toujours raison, c'est énervant." : `*Rei souffle sur ses doigts.*\nOn en est à ${n} jour${n > 1 ? "s" : ""} sur trois. Il fait encore froid. ⟨Continue¦Continuez⟩.`; }, choices: [
          { me: "La Station est chaude.", go: "b", if: () => { try { const g = (JSON.parse(localStorage.getItem("sx_eq_mem") || "{}").gx) || []; return new Set(g.filter((x) => Date.now() - new Date(x) < 14 * 864e5)).size >= 3; } catch (_) { return false; } } },
          { me: "Je continue.", go: "@start" },
        ] },
        b: { fin: true, expr: "rougit", say: "*Rei ⟨te¦vous⟩ tend une écharpe. Elle a des trous. Elle est un peu de travers. Elle est chaude.*\nC'est pour ⟨toi¦vous⟩. Je l'ai tricotée pendant que ⟨tu créais¦vous créiez⟩. Ne dis rien sur les trous.", next: "@start" },
      } },
    ] },
];
