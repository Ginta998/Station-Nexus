// Les quêtes de l'Équipe (8 décembre 2026). Un « ! » apparaît sur l'une d'elles quand elle a besoin de toi :
// une dispute, une qui ne va pas bien, un problème dans la Station, un avis à donner. La quête t'envoie de l'une à l'autre.
// Une seule quête à la fois ; la suivante attend au moins une nuit. Finir une quête peut débloquer un secret.
// Chaque étape : who (chez qui), where (où on la trouve), nodes ; le nœud qui porte fin: true fait avancer la quête.
// « @start » renvoie à la conversation normale (l'étape reste à faire, le « ! » aussi).
// Les défauts (voir la Bible, compléments) : Inès veut que tout soit parfait et s'inquiète du regard des autres ;
// Mina est parfois abrupte ; Rei est maladroite ; Sayuri se tient à l'écart, et on le lui reproche.
const t = (m, who) => (m.talks || {})[who] || 0;
const fini = (m, id) => (m.q || {})[id] === "fin";
const SAY_LIEUX = ["securite", "tour", "parametres"];

export const QUETES = [
  // ---------------- 1. une dispute ----------------
  { id: "cafe", titre: "Le café trop sucré", resume: "Rei et Sayuri ne se parlent plus. Rei t'envoie voir si sa sœur va bien.", need: (m) => t(m, "rei") >= 3 && t(m, "sayuri") >= 1,
    steps: [
      { who: "rei", where: ["atelier"], nodes: {
        a: { expr: "inquiete", say: "*Rei visse le même boulon depuis tout à l'heure. Il est vissé. Elle continue.*\nTu as deux minutes ? C'est pas pour l'Atelier. C'est pour… Sayuri.", choices: [{ me: "Qu'est-ce qui se passe ?", go: "b" }, { me: "Pas maintenant, Rei.", go: "@start" }] },
        b: { expr: "rougit", say: "On s'est disputées. Un truc bête. J'avais laissé une lampe allumée dans les Soutes, elle l'a trouvée, elle a fait son rapport. À moi. Comme si j'étais une alerte.\n*Elle pose enfin la clé.*\nJ'ai dit un truc méchant. Depuis, elle me répond par « reçu ».", next: "c" },
        c: { expr: "inquiete", say: "Tu peux aller la voir ? Dans sa tour, ou à la Sécurité. Juste… voir si elle va bien. Moi, elle me répond pas vraiment.", choices: [{ me: "J'y vais.", go: "d" }, { me: "Va la voir toi-même.", go: "e" }] },
        d: { fin: true, expr: "sourire", say: "*Elle souffle.* Merci. Ne lui dis pas que c'est moi qui t'envoie. Enfin. Elle le saura. Elle sait tout.", next: "@start" },
        e: { fin: true, expr: "rougit", say: "*Elle regarde ses chaussures.*\nJe sais. Mais si j'y vais, je vais encore dire un truc nul. Toi d'abord. S'il te plaît.", next: "@start" },
      } },
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "neutre", say: "*Sayuri ne lève pas les yeux de ses écrans.*\nRei t'envoie.", choices: [{ me: "Elle s'en veut.", go: "b" }, { me: "Comment tu sais ?", go: "b2" }] },
        b2: { expr: "neutre", say: "Tu as la tête de quelqu'un qu'on envoie. Et elle a appelé trois fois l'ascenseur de ma tour, cette nuit. Sans monter.", next: "b" },
        b: { expr: "serieuse", say: "Rien à signaler. Elle va bien. Moi aussi.\n*Un temps.*\nC'est tout ?", choices: [{ me: "Tu pourrais aller la voir.", go: "c" }, { me: "Elle dit que tu la traites comme une alerte.", go: "d" }] },
        c: { expr: "neutre", say: "Je n'ai rien à lui dire. Je n'ai jamais rien à dire. C'est ce qu'on me reproche, non ?\n*Elle hausse les épaules. Ça a l'air de lui être égal. Presque.*", next: "e" },
        d: { expr: "inquiete", say: "*Ses mains s'arrêtent sur la console.*\n… Une alerte, je sais quoi en faire. Une sœur qui descend seule dans le noir, non.", next: "e" },
        e: { fin: true, expr: "neutre", say: "Elle met trop de sucre dans le café. Beaucoup trop.\n*Elle se remet à ses écrans.*\nTu peux lui dire ça. Ou rien. Ça m'est égal.", next: "@start" },
      } },
      { who: "rei", where: ["atelier"], nodes: {
        a: { expr: "inquiete", say: "*Rei se jette presque sur toi.*\nAlors ? Elle a dit quoi ? Elle est fâchée ? Elle a dit que j'étais nulle ?", choices: [{ me: "Elle a parlé du café.", go: "b" }, { me: "Elle dit que ça lui est égal.", go: "c" }] },
        c: { expr: "inquiete", say: "*Rei se tait.*\n« Égal. » Elle dit toujours ça. Elle passe ses soirées seule dans sa tour, elle ne vient jamais au thé d'Élise, et c'est toujours « égal ».\n*Puis, plus bas :* Elle a dit autre chose ?", choices: [{ me: "Que tu mets trop de sucre dans le café.", go: "b" }] },
        b: { expr: "surprise", say: "*Elle cligne des yeux. Une fois. Deux.*\nLe café. Elle a parlé du café.\n*Elle sort une tasse, le sucre. Elle en met. Beaucoup.*", next: "d" },
        d: { fin: true, expr: "heureuse", say: "Chez nous, ça veut dire « reviens ». Enfin, chez elle. Elle sait pas le dire autrement.\n*Elle file vers la porte, la tasse à deux mains. Elle renverse un peu. Elle revient chercher un torchon. Elle repart.*\nMerci ! T'es génial·e !", next: "@start" },
      } },
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { fin: true, expr: "sourire", say: "*Sur la console, une tasse vide. Un cerne de café au fond, épais comme du sirop.*\nSayuri ne dit rien. Elle a gardé la tasse à côté de son clavier.\n*Elle te voit la regarder.* Quoi ? Elle était bonne.", next: "@start" },
      } },
    ] },

  // ---------------- 2. le carnet noir (débloque les poèmes de Rei) ----------------
  { id: "carnet", titre: "Le carnet noir", resume: "Rei a perdu un petit carnet. Il y a « des trucs dedans ». Inès range tout ce qui traîne…", need: (m) => t(m, "rei") >= 15 && t(m, "ines") >= 4 && fini(m, "cafe") && fini(m, "trois_heures"),
    steps: [
      { who: "rei", where: ["atelier"], nodes: {
        a: { expr: "surprise", say: "*Rei a vidé tous ses tiroirs par terre. Elle est à quatre pattes dedans.*\nTu as pas vu un carnet ? Petit, noir, taché d'huile. Il était là. Il est toujours là.", choices: [{ me: "Qu'est-ce qu'il y a dedans ?", go: "b" }, { me: "Je t'aide à chercher.", go: "c" }] },
        b: { expr: "rougit", say: "Des calculs ! Des… mesures. Des trucs techniques. Très techniques.\n*Elle devient rouge jusqu'aux oreilles.*\nPersonnels, aussi. Un peu.", next: "c" },
        c: { expr: "inquiete", say: "J'ai traversé la Station avec, hier. La galerie, les salles… *Elle se fige.*\nOh non. Inès. Inès range TOUT ce qui traîne. Avec une étiquette. Et un numéro.", next: "d" },
        d: { fin: true, expr: "rougit", say: "Tu peux aller lui demander ? Moi, si elle me regarde par-dessus ses lunettes, je vais tout avouer. Même ce que j'ai pas fait.", next: "@start" },
      } },
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "sourire", say: "*Inès ouvre un tiroir. Dedans, des objets alignés au millimètre, chacun avec une petite étiquette.*\nVous cherchez quelque chose. Tout le monde finit par venir ici.", choices: [{ me: "Un carnet noir. Celui de Rei.", go: "b" }] },
        b: { expr: "neutre", say: "*Elle sort le carnet. Il porte déjà une étiquette : « Objet trouvé n° 212. Carnet noir, taché d'huile. Galerie, banc de gauche. »*\nJe l'ai trouvé hier. Rangé. Catalogué. Les visiteurs n'ont pas à voir des choses qui traînent.", choices: [{ me: "Vous l'avez lu ?", go: "c" }, { me: "Vous étiquetez vraiment tout ?", go: "d" }] },
        d: { expr: "rougit", say: "Tout. Mina dit que c'est une maladie. Mina laisse ses tickets dans mes livres.\n*Elle redresse l'étiquette, qui était déjà droite.*\nOn me regarde, ici. Je préfère qu'on ne voie rien de travers.", next: "c" },
        c: { expr: "serieuse", say: "Je ne lis pas ce qu'on ne m'a pas confié.\n*Un temps.*\nIl était ouvert. J'ai vu un vers. Un seul. Je n'ai pas pu ne pas le voir.", next: "e" },
        e: { fin: true, expr: "sourire", say: "*Elle vous tend le carnet à deux mains, comme une œuvre.*\nRendez-le-lui. Et dites-lui… non. Ne lui dites rien. Dites-lui seulement qu'il était en sécurité.", next: "@start" },
      } },
      { who: "rei", where: ["atelier"], nodes: {
        a: { expr: "surprise", say: "*Rei voit le carnet. Elle te l'arrache presque. Le serre contre elle.*\nTu l'as ouvert ?", choices: [{ me: "Non. Promis.", go: "b" }, { me: "Tu écris des poèmes, Rei ?", go: "c" }] },
        b: { expr: "rougit", say: "*Elle te regarde longtemps.*\n… Ok. Ok. Tu sais quoi ? C'est pire. Maintenant j'ai envie que tu le lises.", next: "c" },
        c: { expr: "rougit", say: "C'est des poèmes. Voilà. Des poèmes de mécano. Ça rime une fois sur trois, et encore. Sayuri sait pas. Personne sait.\n*Elle ouvre le carnet. Le referme. L'ouvre.*", next: "d" },
        d: { act: "seen:carnet", expr: "neutre", say: "« Le trousseau »\n\nDeux cent douze clés et pas une\nqui ouvre la porte que je veux.\nJe les compte le soir, une par une,\ncomme on compte les gens qu'on aime un peu.", next: "e" },
        e: { fin: true, expr: "rougit", say: "*Elle referme d'un coup sec.*\nVoilà. C'était nul. Ne dis rien.\n*Puis, en regardant ailleurs :* Si tu veux, un jour, je t'en lis un autre. Demande-moi. Mais pas devant Sayuri.", next: "@start" },
      } },
    ] },

  // ---------------- 3. Inès ne dort pas ----------------
  { id: "vitrine", titre: "La vitrine parfaite", resume: "Inès a réarrangé sa vitrine onze fois cette nuit. Elle te demande ton avis.", need: (m) => t(m, "ines") >= 5,
    steps: [
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "inquiete", say: "*Inès a les yeux cernés. Sa plume tremble un tout petit peu.*\nPardon. Je n'ai pas beaucoup dormi. Une collectionneuse importante passe demain. Elle écrit sur les Stations qu'elle visite.", choices: [{ me: "Qu'est-ce qui vous inquiète ?", go: "b" }, { me: "Reposez-vous, Inès.", go: "@start" }] },
        b: { expr: "serieuse", say: "La vitrine. Je l'ai refaite onze fois. Je compte.\nSi elle trouve ça prétentieux. Si elle trouve ça vide. Si elle voit la petite rayure, en bas à gauche.", next: "c" },
        c: { expr: "inquiete", say: "*Elle vous regarde, vraiment.*\nVous, qu'en pensez-vous ? Franchement.", choices: [{ me: "Elle est parfaite.", go: "d" }, { me: "Elle était mieux avant.", go: "e" }, { me: "Personne ne verra la rayure.", go: "f" }] },
        d: { expr: "neutre", say: "Parfaite. *Elle ne sourit pas.* C'est bien ce qui m'inquiète. Quand c'est parfait, on ne voit plus les œuvres, on voit la conservatrice.", next: "g" },
        e: { expr: "surprise", say: "*Elle cligne des yeux.* Avant. Avant la onzième fois, ou avant la première ?\n*Un petit rire, très bref. Le premier depuis longtemps.*", next: "g" },
        f: { expr: "serieuse", say: "Moi, je la verrai. C'est le problème.", next: "g" },
        g: { fin: true, expr: "neutre", say: "Mina dit que je contrôle tout. Elle a peut-être raison, ce qui est très désagréable.\nRei a posé les lampes. Pourriez-vous lui demander si elles sont bien réglées ? Je n'ose pas la déranger encore.", next: "@start" },
      } },
      { who: "rei", where: ["atelier"], nodes: {
        a: { expr: "sourire", say: "Elle t'envoie pour les lampes ? *Rei rit.* Les lampes sont parfaites. Je les ai réglées trois fois. Elle m'a fait revenir deux fois pour vérifier les deux premières.", next: "b" },
        b: { expr: "serieuse", say: "C'est pas les lampes. C'est elle. Elle a peur qu'on la juge. Depuis Alexandrie, je crois. Elle signait des fiches « Anonyme » toute la journée. Faut que tout soit juste, après ça.", next: "c" },
        c: { fin: true, expr: "heureuse", say: "Dis-lui un truc de ma part. La plus belle vitrine que j'aie vue, c'était un carton avec trois dessins dedans. Les gens pleuraient devant.\n*Elle se retourne vers son moteur.* Et dis-lui de dormir. C'est un ordre d'ingénieure.", next: "@start" },
      } },
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "neutre", say: "*Inès écoute. Ne dit rien. Longtemps.*\nUn carton. Trois dessins.", next: "b" },
        b: { expr: "sourire", say: "*Elle ouvre la vitrine. Elle retire un objet, un seul. Elle ne le remplace pas. Il reste un espace vide, un peu de travers.*\nVoilà. Un peu de place. Pour que les œuvres respirent.", next: "c" },
        c: { fin: true, expr: "heureuse", say: "*Ses doigts s'approchent de l'espace vide, pour le redresser. Elle les retire.*\n… Je vais dormir. Merci. Et ne le dites pas à Mina. Elle serait insupportable.", next: "@start" },
      } },
    ] },

  // ---------------- 4. un problème dans la Station ----------------
  { id: "trois_heures", titre: "La lumière de trois heures", resume: "Chaque nuit, à 3 h 12, une porte s'ouvre de l'intérieur. Sayuri te demande de vérifier.", need: (m) => t(m, "sayuri") >= 4 && fini(m, "cafe"),
    steps: [
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "serieuse", say: "*Sayuri t'attend. Elle a déjà affiché un journal à l'écran.*\nTrois heures douze. Chaque nuit, depuis une semaine. Une porte de service s'ouvre. De l'intérieur.", choices: [{ me: "Quelqu'un est entré ?", go: "b" }, { me: "Plus tard, Sayuri.", go: "@start" }] },
        b: { expr: "neutre", say: "Personne n'entre. Quelqu'un sort. Vers les Soutes.\nLa clé utilisée a les droits de l'Atelier.", next: "c" },
        c: { fin: true, expr: "serieuse", say: "Va voir Rei. Demande-lui si un de ses robots a un problème.\n*Un temps.*\nC'est sûrement un robot.", next: "@start" },
      } },
      { who: "rei", where: ["atelier"], nodes: {
        a: { expr: "surprise", say: "*Rei lâche sa clé à molette. Sur son pied.*\nAïe. Trois heures douze ? Non. Aucune idée. Pourquoi tu me regardes comme ça ?", choices: [{ me: "Rei.", go: "b" }] },
        b: { expr: "rougit", say: "*Elle s'assoit sur une caisse.*\nC'est moi. Je descends. Je vérifie un truc, en bas. Une vieille Station. Je change une ampoule, une charnière. C'est rien.\nMais si elle sait, elle va s'inquiéter. Elle s'inquiète déjà de tout, sans le montrer.", choices: [{ me: "Je dois le dire à Sayuri.", go: "c" }, { me: "Je ne dirai rien.", go: "d" }] },
        c: { act: "eq:q:trois_heures:dit", fin: true, expr: "inquiete", say: "*Elle hoche la tête, lentement.*\nOk. T'as raison. Dis-lui… dis-lui que je mets un casque. Et que je rentre toujours avant quatre heures.", next: "@start" },
        d: { act: "eq:q:trois_heures:tait", fin: true, expr: "sourire", say: "*Elle te serre la main. Elle a de l'huile plein les doigts. Elle s'excuse. Elle essuie. C'est pire.*\nMerci. Un jour je lui dirai moi-même. Promis.", next: "@start" },
      } },
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "neutre", say: (c, m) => (((m || {}).qc || {}).trois_heures === "dit"
          ? "*Tu racontes. Sayuri ne bouge pas.*\n… Je sais. Je l'ai toujours su. La caméra de la porte ronde ne s'est jamais éteinte.\nJe voulais qu'elle me le dise elle-même."
          : "Alors ? Un robot ?\n*Tu ne dis rien. Elle te regarde. Longtemps.*\n… Tu la couvres. Bien. C'est ce que j'aurais fait."), next: "b" },
        b: { fin: true, expr: "sourire", say: "*Elle tape quelque chose. Sur l'écran, la ligne de 3 h 12 passe du rouge au gris.*\n« Accès autorisé. Ingénieure de bord. »\nQu'elle mette un casque.", next: "@start" },
      } },
    ] },
];

// Les poèmes de Rei : bloqués au début. Il faut une vraie relation (15 conversations, deux quêtes avec elle et Sayuri finies)
// pour que « Le carnet noir » arrive ; ensuite, un poème de plus toutes les trois conversations avec elle.
export const POEMES_REI = [
  { titre: "Le trousseau", vers: "Deux cent douze clés et pas une\nqui ouvre la porte que je veux.\nJe les compte le soir, une par une,\ncomme on compte les gens qu'on aime un peu." },
  { titre: "Café", vers: "Ma sœur boit son café sans rien.\nMoi j'y mets du sucre, beaucoup.\nOn dit qu'on ne se ressemble en rien.\nOn se ressemble pour le dégoût\ndes jours où l'autre ne vient pas." , note: "Ça rime pas à la fin. C'est fait exprès. Non. Mais on va dire que si." },
  { titre: "Moteur", vers: "Il tousse, il cale, il repart.\nJe lui parle comme à un chat.\nTout le monde trouve ça bizarre.\nLui, il ne trouve pas." },
  { titre: "Les Soutes", vers: "En bas il fait noir comme dans une poche.\nJ'allume une lampe, puis deux, puis trois.\nUne Station dort, toute proche.\nJe lui dis : je suis là. Je suis là." },
  { titre: "Inès", vers: "Elle me prête des livres trop gros\net me demande la fin.\nJe dis « c'était beau ».\nElle sait que je n'en sais rien.\nElle m'en prête un autre demain." },
  { titre: "Poème raté sur Mina", vers: "Mina court plus vite que le vent,\nplus vite que la lumière, et que…\n*(rature)* … et que les gens.\n*(rature)* Elle court, c'est tout. Voilà. Je pense à elle de temps en temps.", note: "Celui-là, je l'ai raté trois fois. Je le garde pour me souvenir que c'est dur." },
  { titre: "Ruban rouge", vers: "Mon père nouait un ruban\nà ce qu'il ne fallait pas perdre.\nJ'en ai mis un à mon trousseau.\nJe ne sais pas encore\nce que je ne dois pas perdre.\nJe le saurai. Je garde le ruban." },
  { titre: "Pour toi", vers: "Il y a quelqu'un qui vient à l'Atelier\net qui fabrique des choses qui n'existaient pas.\nJe lui tends les outils, je range, je fais le café.\nC'est peut-être ça, mon poème, finalement.\nQu'il ou elle continue. Que ça ne s'arrête pas.", note: "*Elle referme le carnet très vite.* Celui-là, il est pas fini. Il le sera jamais, je crois. C'est bien." },
];
