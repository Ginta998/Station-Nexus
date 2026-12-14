// Contenus d'exemple des essais d'Artefacts : un petit univers fictif, de quoi tester chaque outil pour de vrai.
// Rien de tout ça n'existe sur le serveur ; tout disparaît quand on ferme l'essai.
const D = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const T = new Date().toISOString();
const U1 = "ess-u1", U2 = "ess-u2";
const it = (id, kind, title, content, u = U1, extra = {}) => ({ id, kind, title, content, universe_id: u, fields: {}, tags: [], links: [], image: "", date: "", pinned: false, media: [], created_at: T, updated_at: T, ...extra });

export const SAMPLE = {
  universes: [
    { id: U1, name: "Les Veilleurs du Phare", kanji: "灯", color: "#3f86ff", cover: "", description: "Sur une île où le phare ne s'éteint jamais, trois gardiens découvrent que la lumière attire autre chose que les bateaux.", creation_ids: [], order: 0, group: "", pinned: true, created_at: T, updated_at: T },
    { id: U2, name: "Néon Mirage", kanji: "幻", color: "#d6286f", cover: "", description: "Une ville où les rêves se revendent au marché noir. Polar en cinq épisodes.", creation_ids: [], order: 1, group: "", pinned: false, created_at: T, updated_at: T },
  ],
  items: [
    it("ess-i1", "character", "Maëlle Kerbras", "Gardienne en chef, 34 ans. Ne dort que le jour. Elle tient un carnet de toutes les lumières qu'elle voit au large.", U1, { fields: { role: "Protagoniste", age: "34" }, tags: ["gardiens"], pinned: true }),
    it("ess-i2", "character", "Ilan", "Le plus jeune des gardiens. Arrivé sur l'île pour fuir une dette. Rit trop fort quand il a peur.", U1, { fields: { role: "Allié" }, tags: ["gardiens"] }),
    it("ess-i3", "place", "Le phare de Penn Du", "Quarante-deux mètres de granit. La lanterne tourne à l'envers depuis la tempête de 1974.", U1, { tags: ["île"] }),
    it("ess-i4", "scene", "Scène 1 · La lumière en trop", "Nuit. Maëlle compte les éclats du phare. Il y en a un de trop. Elle descend l'escalier en colimaçon, la lampe tempête à la main.", U1, { links: ["ess-i1", "ess-i3"] }),
    it("ess-i5", "scene", "Scène 2 · Le registre", "Ilan trouve le registre de 1974. La dernière page est écrite d'une main qu'il reconnaît : la sienne.", U1, { links: ["ess-i2"] }),
    it("ess-i6", "lore", "La règle du phare", "Le phare ne doit jamais s'éteindre. Personne sur l'île ne sait plus pourquoi.", U1),
    it("ess-i7", "note", "Idée de fin", "Et si le phare n'éclairait pas la mer, mais retenait quelque chose sur l'île ?", U1),
    it("ess-i8", "character", "Inspecteur Sato", "Ancien dealer de rêves devenu flic. Ses rêves à lui ont été vendus il y a dix ans.", U2, { fields: { role: "Protagoniste" } }),
    it("ess-i9", "place", "Le marché d'Okubo", "Sous la voie ferrée, des étals de bocaux lumineux : un rêve par bocal.", U2),
    it("ess-i10", "note", "À trier", "Une chanson entendue dans un taxi : la mettre dans l'épisode 3 ?", null),
    it("ess-i11", "inspiration", "Ambiance : bord de mer en hiver", "Gris, vent, sel. Les couleurs de Turner, la solitude de Hopper.", null),
  ],
  tasks: [
    { id: "ess-t1", title: "Finir la scène 2", universe_id: U1, item_id: "ess-i5", due: D(1), priority: "high", done: false, notes: "", status: "doing", group: "Épisode 1", order: 0, created_at: T },
    { id: "ess-t2", title: "Dessiner le plan du phare", universe_id: U1, item_id: "ess-i3", due: D(3), priority: "normal", done: false, notes: "", status: "todo", group: "Épisode 1", order: 1, created_at: T },
    { id: "ess-t3", title: "Choisir la musique du générique", universe_id: U1, due: D(6), priority: "normal", done: false, notes: "", status: "todo", group: "", order: 2, created_at: T },
    { id: "ess-t4", title: "Relire le pitch de Néon Mirage", universe_id: U2, due: D(-1), priority: "normal", done: true, notes: "", status: "done", group: "", order: 3, created_at: T },
    { id: "ess-t5", title: "Publier un carnet de recherches", universe_id: null, due: D(2), priority: "low", done: false, notes: "", status: "todo", group: "", order: 4, created_at: T },
  ],
  links: [
    { id: "ess-l1", title: "Les phares de Bretagne", url: "https://fr.wikipedia.org/wiki/Liste_des_phares_de_France", kind: "app", color: "#cf2a37", cover: "", universe_id: null, order: 0 },
    { id: "ess-l2", title: "Carte des marées", url: "https://maree.shom.fr/", kind: "app", color: "#0a7fc0", cover: "", universe_id: null, order: 1 },
  ],
  records: [
    { id: "ess-g1", rk: "goals", title: "Sortir l'épisode 1 des Veilleurs", due: D(30), progress: 40, created_at: T },
    { id: "ess-g2", rk: "goals", title: "100 abonnés à la newsletter", due: D(60), progress: 15, created_at: T },
    { id: "ess-e1", rk: "events", title: "Lecture publique à la médiathèque", date: D(12), created_at: T },
  ],
};
