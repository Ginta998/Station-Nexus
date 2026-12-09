// Les piques : de temps en temps, une réponse un peu méchante est possible, parce que le public (et les artistes) peuvent l'être.
// Elles sont rares, jamais dans l'accueil des premiers jours, jamais vulgaires : du passif-agressif, de l'ironie.
// Chaque fille réagit à sa façon (Inès aime la franchise ; Rei se vexe puis en rit ; Mina devient glaciale ; Sayuri se tait ;
// Élise encaisse et peut te donner raison). Une réponse peut porter :
//   lien: { qui: ±n } → « X n'a pas aimé ça. » / « X a apprécié. » (lib/affinite.js)
//   retour: "site.lent" → la remarque vise le site : elle remonte, anonyme, dans la tour (Vision › Ce qu'on nous dit)
const fini = (m, id) => (m.q || {})[id] === "fin";
const lent = (c) => !!c.lent && !c.eco;

export const EVENTS_PIQUES = [
  // ça rame chez toi ? (la Station a mesuré des images lentes) — côté artiste, Rei
  { id: "p_lent_rei", titre: "Ça rame un peu", host: "rei", where: ["atelier"], createur: true, if: lent, nodes: {
    a: { who: "rei", expr: "inquiete", say: "*Rei tapote l'écran de l'établi, qui saccade.*\nJ'ai l'impression que ça rame un peu chez toi. Ton appareil est peut-être fatigué ? Je peux passer la Station en mode économe : moins d'effets, plus de fluidité.", choices: [
      { me: "Oui, vas-y.", act: "eco:on", go: "b" },
      { me: "Non, ça va.", go: "c" },
      { me: "C'est peut-être ton site qui est mal optimisé.", lien: { rei: -1 }, retour: "site.lent", go: "d" },
    ] },
    b: { who: "rei", expr: "heureuse", say: "*Elle actionne un levier imaginaire.* Hop. Mode économe. Si ça te manque, c'est dans Paramètres › Équipe.", next: "@start" },
    c: { who: "rei", expr: "sourire", say: "Ok ! Si ça saccade trop, dis-le-moi.", next: "@start" },
    d: { who: "rei", expr: "serieuse", say: "*Elle se fige, la clé à la main.* …Aïe. Ok. Peut-être. *Elle le note pour de vrai, sur sa manche.* Je le dis à l'équipe. Mais tu pouvais le dire plus gentiment.", next: "@start" },
  } },
  // la même chose côté public, avec Inès (qui aime la franchise)
  { id: "p_lent_ines", titre: "La Station rame", host: "ines", where: ["station"], visiteur: true, if: lent, nodes: {
    a: { who: "ines", expr: "serieuse", say: "*Inès regarde la salle, qui hoquette.*\nLa Station rame chez ⟨toi¦vous⟩, on dirait. ⟨Ton¦Votre⟩ appareil n'est peut-être pas très puissant. ⟨Veux-tu¦Voulez-vous⟩ le mode économe ?", choices: [
      { me: "Oui, merci.", act: "eco:on", go: "b" },
      { me: "Non, ça ira.", go: "@start" },
      { me: "Ou alors c'est votre site qui rame.", lien: { ines: 1 }, retour: "site.lent", go: "c" },
    ] },
    b: { who: "ines", expr: "neutre", say: "C'est fait. Les œuvres n'en souffrent pas : seulement les décorations.", next: "@start" },
    c: { who: "ines", expr: "sourire", say: "*Elle lève un sourcil.* Possible. Je transmets. *Elle l'écrit, vraiment.* ⟨Tu es¦Vous êtes⟩ toujours aussi aimable ? J'aime bien.", next: "@start" },
  } },
  // une recommandation d'Inès, côté public
  { id: "p_ines_conseil", titre: "« Vous devriez lire ça »", host: "ines", where: ["station"], visiteur: true, if: (c) => !!c.pick, nodes: {
    a: { who: "ines", expr: "sourire", say: (c) => `*Elle pose un doigt sur une fiche.*\n« ${c.pick.titre} ». ⟨Tu devrais¦Vous devriez⟩ commencer par là. Personne ne le regrette.`, choices: [
      { me: (c) => `Je vais voir « ${c.pick.titre} ».`, act: (c) => `nav:/oeuvre/${c.pick.id}`, lien: { ines: 1 }, go: null },
      { me: "Vous dites ça à tout le monde.", lien: { ines: -1 }, go: "b" },
    ] },
    b: { who: "ines", expr: "serieuse", say: "Non. Seulement à ceux qui ont l'air de savoir lire. *Elle range la fiche.* Je me suis trompée, visiblement.", next: "@start" },
  } },
  // Rei montre une invention, côté artiste
  { id: "p_rei_invention", titre: "La dernière invention de Rei", host: "rei", where: ["atelier"], createur: true, nodes: {
    a: { who: "rei", expr: "heureuse", say: "*Rei pose sur l'établi une boîte qui clignote.*\nRegarde ! Ça trie tes brouillons tout seul, par couleur. Enfin, ça devrait.", choices: [
      { me: "C'est génial.", lien: { rei: 1 }, go: "b" },
      { me: "Encore un truc qui va exploser ?", lien: { rei: -1 }, go: "c" },
    ] },
    b: { who: "rei", expr: "rougit", say: "*Elle cache son sourire derrière sa clé.* Ouais, bon. C'est pas encore fini. Mais merci.", next: "@start" },
    c: { who: "rei", expr: "serieuse", say: "*La boîte fait « pof ». Un peu de fumée.* …Elle explose pas. Elle fume. C'est différent. *Elle la range sans te regarder.*", next: "@start" },
  } },
  // la ronde de Sayuri, côté artiste
  { id: "p_sayuri_rapport", titre: "Le rapport de Sayuri", host: "sayuri", where: ["securite"], createur: true, nodes: {
    a: { who: "sayuri", expr: "neutre", say: "Rapport de la nuit. Rien à signaler. Tout a tenu.", choices: [
      { me: "Merci, Sayuri.", lien: { sayuri: 1 }, go: "b" },
      { me: "Tu dis toujours ça. Tu sers à quoi, au juste ?", lien: { sayuri: -2 }, go: "c" },
    ] },
    b: { who: "sayuri", expr: "neutre", say: "*Un hochement de tête. C'est beaucoup, chez elle.*", next: "@start" },
    c: { who: "sayuri", expr: "serieuse", say: "*Elle ne répond pas. Elle referme son registre, et sort faire une ronde de plus.*", next: "@start" },
  } },
  // Mina, à l'oreillette, propose une visite
  { id: "p_mina_visite", titre: "Mina et sa sélection", host: "ines", where: ["station"], nodes: {
    a: { who: "mina", expr: "sourire", say: "*L'oreillette d'Inès.* « Bonjour ! J'ai sélectionné trois Stations pour vous ce soir. La deuxième va vous plaire, j'en suis sûre. »", choices: [
      { me: "Avec plaisir, Mina.", lien: { mina: 1 }, act: "nav:/marketplace", go: null },
      { me: "Vous êtes payée à la commission ?", lien: { mina: -1 }, go: "b" },
    ] },
    b: { who: "mina", expr: "serieuse", say: "« Je ne suis pas payée du tout. *un temps* Bonne visite. » *Elle coupe.*", next: "c" },
    c: { who: "ines", expr: "sourire", say: "*Inès, très bas :* Elle va reclasser ses étiquettes toute la nuit. Bien joué.", next: "@start" },
  } },
  // Élise propose une pause ; Vesper écoute, quand on la connaît déjà
  { id: "p_elise_pause", titre: "Le thé d'Élise", host: "rei", where: ["atelier"], createur: true, nodes: {
    a: { who: "elise", expr: "sourire", say: "*L'oreillette de Rei.* « Tu travailles depuis longtemps. Viens prendre un thé au labo, dix minutes. Ça fait du bien de s'arrêter. »", choices: [
      { me: "Avec plaisir.", lien: { elise: 1 }, go: "b" },
      { me: "On n'a pas le temps pour ton thé.", lien: (c) => (c.vesper ? { elise: -1, collectionneuse: 1 } : { elise: -1 }), go: "c" },
    ] },
    b: { who: "elise", expr: "heureuse", say: "« Jasmin. Je mets l'eau. »", next: "@start" },
    c: { who: "elise", expr: "neutre", say: "« *Un silence poli.* Bien sûr. » *Quelque part, très loin, une horloge s'arrête une seconde, puis repart.*", next: "@start" },
  } },
];
// les débats avec les Effaceurs comptent aussi : céder leur plaît (et déplaît à celle qui les connaît le mieux) ; tenir, l'inverse
export const MIROIR = { collectionneuse: "mina", archiviste: "elise", chapeau: "sayuri", relieur: "ines", sans_signature: "rei", sans_couleur: "rei" };
export function avecLiens(events) {
  return events.map((e) => { if (!e.nodes) return e; const nodes = {};
    Object.entries(e.nodes).forEach(([k, n]) => { nodes[k] = !n.choices ? n : { ...n, choices: n.choices.map((c) => { const a = typeof c.act === "string" ? c.act : ""; const x = a.match(/^eq:deb:([a-z_]+):(cede|tient)$/); if (!x || c.lien) return c;
      const [, eff, sens] = x; const fille = MIROIR[eff]; return { ...c, lien: sens === "cede" ? { [eff]: 1, [fille]: -1 } : { [eff]: -1, [fille]: 1 } }; }) }; });
    return { ...e, nodes }; });
}
export { fini };
