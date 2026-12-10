import { QUETES_ARTEFACTS } from "@/data/equipe/quetes_artefacts";
import { QUETES_TEMP } from "@/data/equipe/quetes_temp";
// Les quêtes de l'Équipe (8 décembre 2026). Un « ! » apparaît sur celle qui a besoin de toi.
// Une seule quête à la fois ; la suivante attend au moins une nuit. Chaque étape se joue chez une autre (où on la trouve : where).
// Les premières sont courtes (une dispute, une vitrine, un carnet). Les suivantes, plus longues, s'écrivent comme une quête
// de The Witcher ou de Cyberpunk : une enquête, des choix sans bonne réponse évidente, des conséquences qui reviennent plus tard.
//
// Règles d'écriture :
// - le nœud qui porte fin: true fait avancer la quête ; « @start » rend la conversation normale (l'étape reste à faire) ;
// - act "eq:q:<quête>:<choix>" retient un choix ; act "eq:qfin:<quête>" termine la quête plus tôt (une branche qui s'arrête là) ;
// - say, next et les if des réponses peuvent lire la mémoire : (c, m) => … (m.qc[<quête>] = le choix retenu) ;
// - ⟨tu¦vous⟩ : Rei et Inès te parlent comme tu l'as choisi ; Mina vouvoie toujours ; Sayuri et Élise tutoient ;
//   entre elles, elles se tutoient (Mina vouvoie ses collègues devant un invité, pour la tenue).
// Récompense (une seule, FF14) : { type: artefact|theme|fond|album, id, souvenir } ; l'admin la change dans la tour (lib/recompenses.js).
// Les défauts (Bible, compléments 2) : Mina veut que tout soit parfait et contrôle ; Inès est rude mais vit pour les artistes ;
// Rei est maladroite ; Sayuri se tient à l'écart.
const t = (m, who) => (m.talks || {})[who] || 0;
const fini = (m, id) => (m.q || {})[id] === "fin";
const qc = (m, id) => ((m || {}).qc || {})[id];
const SAY_LIEUX = ["securite", "tour", "parametres"];

export const QUETES = [
  // ================= 1. une dispute =================
  { id: "cafe", type: "secondaire", quand: "3 conversations avec Rei, 1 avec Sayuri", recompense: { type: "album", id: "dunes", souvenir: "Une tasse, quatre sucres" }, titre: "Le café trop sucré", offre: "*Elle tourne sa clé entre ses doigts, sans ⟨te¦vous⟩ regarder.* Sayuri et moi, on ne se parle plus depuis trois jours. ⟨Tu pourrais¦Vous pourriez⟩ passer la voir ? Juste… voir si elle va bien.", rappel: "Sayuri et moi, on ne se parle toujours pas.", resume: "Rei et Sayuri ne se parlent plus. Rei t'envoie voir si sa sœur va bien.", need: (m) => t(m, "rei") >= 3 && t(m, "sayuri") >= 1,
    steps: [
      { who: "rei", where: ["atelier"], nodes: {
        a: { expr: "inquiete", say: "*Rei visse le même boulon depuis tout à l'heure. Il est vissé. Elle continue.*\n⟨Tu as¦Vous avez⟩ deux minutes ? C'est pas pour l'Atelier. C'est pour… Sayuri.", choices: [{ me: "Qu'est-ce qui se passe ?", go: "b" }, { me: "Pas maintenant, Rei.", go: "@start" }] },
        b: { expr: "rougit", say: "On s'est disputées. Un truc bête. J'avais laissé une lampe allumée dans les Soutes, elle l'a trouvée, elle a fait son rapport. À moi. Comme si j'étais une alerte.\n*Elle pose enfin la clé.*\nJ'ai dit un truc méchant. Depuis, elle me répond par « reçu ».", next: "c" },
        c: { expr: "inquiete", say: "⟨Tu peux¦Vous pouvez⟩ aller la voir ? Dans sa tour, ou à la Sécurité. Juste… voir si elle va bien. Moi, elle me répond pas vraiment.", choices: [{ me: "J'y vais.", go: "d" }, { me: "⟨Va¦Allez⟩ la voir ⟨toi-même¦vous-même⟩.", go: "e" }] },
        d: { fin: true, expr: "sourire", say: "*Elle souffle.* Merci. Ne lui ⟨dis¦dites⟩ pas que c'est moi qui ⟨t'envoie¦vous envoie⟩. Enfin. Elle le saura. Elle sait tout.", next: "@start" },
        e: { fin: true, expr: "rougit", say: "*Elle regarde ses chaussures.*\nJe sais. Mais si j'y vais, je vais encore dire un truc nul. ⟨Toi¦Vous⟩ d'abord. S'il ⟨te¦vous⟩ plaît.", next: "@start" },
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
        a: { expr: "inquiete", say: "*Rei se jette presque sur ⟨toi¦vous⟩.*\nAlors ? Elle a dit quoi ? Elle est fâchée ? Elle a dit que j'étais nulle ?", choices: [{ me: "Elle a parlé du café.", go: "b" }, { me: "Elle dit que ça lui est égal.", go: "c" }] },
        c: { expr: "inquiete", say: "*Rei se tait.*\n« Égal. » Elle dit toujours ça. Elle passe ses soirées seule dans sa tour, elle ne vient jamais au thé d'Élise, et c'est toujours « égal ».\n*Puis, plus bas :* Elle a dit autre chose ?", choices: [{ me: "Que ⟨tu mets¦vous mettez⟩ trop de sucre dans le café.", go: "b" }] },
        b: { expr: "surprise", say: "*Elle cligne des yeux. Une fois. Deux.*\nLe café. Elle a parlé du café.\n*Elle sort une tasse, le sucre. Elle en met. Beaucoup.*", next: "d" },
        d: { fin: true, expr: "heureuse", say: "Chez nous, ça veut dire « reviens ». Enfin, chez elle. Elle sait pas le dire autrement.\n*Elle file vers la porte, la tasse à deux mains. Elle renverse un peu. Elle revient chercher un torchon. Elle repart.*\nMerci !", next: "@start" },
      } },
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { fin: true, expr: "sourire", say: "*Sur la console, une tasse vide. Un cerne de café au fond, épais comme du sirop.*\nSayuri ne dit rien. Elle a gardé la tasse à côté de son clavier.\n*Elle ⟨te¦vous⟩ voit la regarder.* Quoi ? Elle était bonne.", next: "@start" },
      } },
    ] },

  // ================= 2. un problème dans la Station =================
  { id: "trois_heures", type: "histoire", quand: "4 conversations avec Sayuri, après « Le café trop sucré »", recompense: { type: "fond", id: "anim-tour-nuit", souvenir: "La porte de 3 h 12" }, titre: "La lumière de trois heures", offre: "*Elle tourne un écran vers ⟨toi¦vous⟩ : un journal, la même ligne chaque nuit.* 3 h 12. Une porte s'ouvre de l'intérieur. Je veux un deuxième regard. Le tien.", rappel: "La porte qui s'ouvre à 3 h 12 n'a toujours pas d'explication.", resume: "Chaque nuit, à 3 h 12, une porte s'ouvre de l'intérieur. Sayuri te demande de vérifier.", need: (m) => t(m, "sayuri") >= 4 && fini(m, "cafe"),
    steps: [
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "serieuse", say: "*Sayuri t'attend. Elle a déjà affiché un journal à l'écran.*\nTrois heures douze. Chaque nuit, depuis une semaine. Une porte de service s'ouvre. De l'intérieur.", choices: [{ me: "Quelqu'un est entré ?", go: "b" }, { me: "Plus tard, Sayuri.", go: "@start" }] },
        b: { expr: "neutre", say: "Personne n'entre. Quelqu'un sort. Vers les Soutes.\nLa clé utilisée a les droits de l'Atelier.", next: "c" },
        c: { fin: true, expr: "serieuse", say: "Va voir Rei. Demande-lui si un de ses robots a un problème.\n*Un temps.*\nC'est sûrement un robot.", next: "@start" },
      } },
      { who: "rei", where: ["atelier"], nodes: {
        a: { expr: "surprise", say: "*Rei lâche sa clé à molette. Sur son pied.*\nAïe. Trois heures douze ? Non. Aucune idée. Pourquoi ⟨tu me regardes¦vous me regardez⟩ comme ça ?", choices: [{ me: "Rei.", go: "b" }] },
        b: { expr: "rougit", say: "*Elle s'assoit sur une caisse.*\nC'est moi. Je descends. Je vérifie un truc, en bas. Une vieille Station. Je change une ampoule, une charnière. C'est rien.\nMais si elle sait, elle va s'inquiéter. Elle s'inquiète déjà de tout, sans le montrer.", choices: [{ me: "Je dois le dire à Sayuri.", go: "c" }, { me: "Je ne dirai rien.", go: "d" }] },
        c: { act: "eq:q:trois_heures:dit", fin: true, expr: "inquiete", say: "*Elle hoche la tête, lentement.*\nOk. ⟨T'as¦Vous avez⟩ raison. ⟨Dis-lui¦Dites-lui⟩… que je mets un casque. Et que je rentre toujours avant quatre heures.", next: "@start" },
        d: { act: "eq:q:trois_heures:tait", fin: true, expr: "sourire", say: "*Elle ⟨te¦vous⟩ serre la main. Elle a de l'huile plein les doigts. Elle s'excuse. Elle essuie. C'est pire.*\nMerci. Un jour je lui dirai moi-même. Promis.", next: "@start" },
      } },
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "neutre", say: (c, m) => (qc(m, "trois_heures") === "dit"
          ? "*Tu racontes. Sayuri ne bouge pas.*\n… Je sais. Je l'ai toujours su. La caméra de la porte ronde ne s'est jamais éteinte.\nJe voulais qu'elle me le dise elle-même."
          : "Alors ? Un robot ?\n*Tu ne dis rien. Elle ⟨te¦vous⟩ regarde. Longtemps.*\n… Tu la couvres. Bien. C'est ce que j'aurais fait."), next: "b" },
        b: { fin: true, expr: "sourire", say: "*Elle tape quelque chose. Sur l'écran, la ligne de 3 h 12 passe du rouge au gris.*\n« Accès autorisé. Ingénieure de bord. »\nQu'elle mette un casque.", next: "@start" },
      } },
    ] },

  // ================= 3. la vitrine parfaite (Mina, et Inès qui ne supporte plus) =================
  { id: "vitrine", type: "secondaire", quand: "5 conversations avec Inès", recompense: { type: "theme", id: "glacier", souvenir: "Le vide de travers" }, titre: "La vitrine parfaite", offre: "*Elle pose son registre, à bout.* Onze vitrines en une semaine. Mina les fait refaire à Punk, encore et encore. ⟨Viens¦Venez⟩ me dire laquelle est la bonne, avant que je ne démonte tout moi-même.", rappel: "Mina attend toujours ⟨ton¦votre⟩ avis sur les vitrines.", resume: "Depuis le Marketplace, Mina a fait refaire la vitrine d'Inès onze fois à Punk. Inès n'en peut plus, et Mina voudrait ton avis.", need: (m) => t(m, "ines") >= 5,
    steps: [
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "serieuse", say: "*Inès a les bras croisés. Devant la vitrine, Punk déplace trois livres d'un centimètre, recule, attend. Son oreillette à elle grésille sans arrêt : la voix de Mina, depuis le Marketplace, qui suit tout sur la caméra.*\nOnze fois. Elle la lui a fait refaire onze fois depuis hier soir. Je compte.", choices: [{ me: "Pourquoi ?", go: "b" }, { me: "⟨Laisse¦Laissez⟩-la faire, Inès.", go: "b" }] },
        b: { expr: "neutre", say: "Une collectionneuse importante passe demain. Elle écrit sur les Stations qu'elle visite. Mina a peur de ce qu'elle écrira.\n*plus bas* Moi, j'ai peur que les œuvres ne respirent plus, à force d'être alignées. Et que Punk fasse une crise de nerfs. *Elle ⟨te¦vous⟩ tend son oreillette.* ⟨Parle-lui¦Parlez-lui⟩, ⟨toi¦vous⟩. Moi, je vais dire un truc que je regretterai.", next: "c" },
        c: { who: "mina", expr: "inquiete", say: "*La voix de Mina, un peu trop nette. Elle n'a pas dormi.*\nPardonnez-moi, je ne savais pas que vous étiez là. Vous qui venez souvent : franchement, qu'en pensez-vous ?", choices: [{ me: "Elle est parfaite.", go: "d" }, { me: "Elle était mieux avant.", go: "e" }, { me: "Personne ne verra la différence.", go: "f" }] },
        d: { who: "mina", expr: "neutre", say: "Parfaite. *un temps* C'est bien ce qui m'inquiète. Quand c'est parfait, on ne voit plus les œuvres. On voit l'hôtesse.", next: "g" },
        e: { who: "mina", expr: "surprise", say: "Avant. Avant la onzième fois, ou avant la première ?\n*Un petit rire, très bref. Le premier de la nuit.*", next: "g" },
        f: { who: "mina", expr: "serieuse", say: "Moi, je la verrai. C'est tout le problème.", next: "g" },
        g: { fin: true, who: "mina", expr: "neutre", say: "Inès dit que je contrôle tout. Elle a peut-être raison, ce qui est très désagréable.\nRei a posé les lampes de cette vitrine. Pourriez-vous lui demander si elles sont bien réglées ? Je n'ose pas la déranger une troisième fois.", next: "@start" },
      } },
      { who: "rei", where: ["atelier"], nodes: {
        a: { expr: "sourire", say: "Elle ⟨t'envoie¦vous envoie⟩ pour les lampes ? *Rei rit.* Les lampes sont parfaites. Je les ai réglées trois fois. Elle m'a appelée deux fois pour vérifier les deux premières.", next: "b" },
        b: { expr: "serieuse", say: "C'est pas les lampes. C'est elle. Elle a peur d'arriver trop tard pour quelqu'un. Depuis le Grand Noir, je crois. Faut que tout soit prêt, toujours, au cas où.", next: "c" },
        c: { fin: true, expr: "heureuse", say: "⟨Dis-lui¦Dites-lui⟩ un truc de ma part. La plus belle vitrine que j'aie vue, c'était un carton avec trois dessins dedans. Les gens pleuraient devant.\n*Elle se retourne vers son moteur.* Et ⟨dis-lui¦dites-lui⟩ de dormir. C'est un ordre d'ingénieure.", next: "@start" },
      } },
      { who: "ines", where: ["station"], nodes: {
        a: { who: "mina", expr: "neutre", say: "*Dans l'oreillette, Mina écoute. Ne dit rien. Longtemps.*\nUn carton. Trois dessins.", next: "b" },
        b: { who: "mina", expr: "sourire", say: "Punk. Retire le livre du milieu. Un seul. Ne le remplace pas.\n*Le robot obéit. Il reste un espace vide, un peu de travers.* Voilà. Un peu de place. Pour que les œuvres respirent.", next: "c" },
        c: { who: "ines", expr: "sourire", say: "*Inès s'approche. Regarde l'espace vide. Ne dit rien de méchant, ce qui est, chez elle, un compliment.*\n« C'est mieux. »", next: "d" },
        d: { fin: true, who: "mina", expr: "heureuse", say: "*On l'entend presque redemander à Punk de redresser l'espace vide. Elle se retient.*\nJe vais dormir. Merci. Et ne le dites pas à Inès… *Inès a l'oreillette juste à côté de vous.* …Bon.", next: "@start" },
      } },
    ] },

  // ================= 4. le carnet noir (ouvre les poèmes de Rei) =================
  { id: "carnet", type: "secondaire", quand: "15 conversations avec Rei, 4 avec Inès, après les deux premières quêtes", recompense: { type: "fond", id: "anim-pluie", souvenir: "Objet trouvé n° 212" }, titre: "Le carnet noir", offre: "*Elle fouille ses poches, puis la caisse à outils, puis encore ses poches.* J'ai perdu un petit carnet noir. Il y a des trucs dedans. Des trucs à moi. ⟨Tu m'aides¦Vous m'aidez⟩ à le retrouver avant que Mina le range quelque part ?", rappel: "Mon carnet noir n'a toujours pas été retrouvé.", resume: "Rei a perdu un petit carnet. Il y a « des trucs dedans ». Et Mina range tout ce qui traîne…", need: (m) => t(m, "rei") >= 15 && t(m, "ines") >= 4 && fini(m, "cafe") && fini(m, "trois_heures"),
    steps: [
      { who: "rei", where: ["atelier"], nodes: {
        a: { expr: "surprise", say: "*Rei a vidé tous ses tiroirs par terre. Elle est à quatre pattes dedans.*\n⟨T'as¦Vous avez⟩ pas vu un carnet ? Petit, noir, taché d'huile. Il était là. Il est toujours là.", choices: [{ me: "Qu'est-ce qu'il y a dedans ?", go: "b" }, { me: "Je ⟨t'aide¦vous aide⟩ à chercher.", go: "c" }] },
        b: { expr: "rougit", say: "Des calculs ! Des… mesures. Des trucs techniques. Très techniques.\n*Elle devient rouge jusqu'aux oreilles.*\nPersonnels, aussi. Un peu.", next: "c" },
        c: { expr: "inquiete", say: "J'ai traversé le hall du Marketplace avec, hier. Pour une livraison. *Elle se fige.*\nOh non. Mina. Mina range TOUT ce qui traîne dans son hall. Avec une étiquette. Et un numéro.", next: "d" },
        d: { fin: true, expr: "rougit", say: "⟨Tu peux¦Vous pouvez⟩ demander à Inès ? Elle, Mina lui répond toujours. Moi, si Mina m'entend dans l'oreillette avec sa voix d'hôtesse, je vais tout avouer. Même ce que j'ai pas fait.", next: "@start" },
      } },
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "neutre", say: "Le carnet de Rei ? *Inès soupire, très longuement, et touche son oreillette.* Mina. Le carnet noir. *un temps* Il est aux objets trouvés du Marketplace. Il a une étiquette. Évidemment.", next: "b" },
        b: { who: "mina", expr: "sourire", say: "*Dans l'oreillette, la voix de Mina :* « Objet trouvé n° 212. Carnet noir, taché d'huile. Hall, banc de gauche. Je vous l'envoie par Punk. Les visiteurs n'ont pas à voir des choses qui traînent. »", choices: [{ me: "Vous l'avez lu ?", go: "c" }, { me: "Vous étiquetez vraiment tout ?", go: "d" }] },
        d: { who: "mina", expr: "rougit", say: "Tout. Inès dit que c'est une maladie. *On l'entend redresser quelque chose sur son bureau.*\nOn nous regarde, ici. Je préfère qu'on ne voie rien de travers.", next: "c" },
        c: { who: "ines", expr: "serieuse", say: "« Elle ne l'a pas lu. Elle étiquette, elle ne lit pas. On ne lit pas ce qu'on ne nous a pas confié. »\n*Punk arrive et dépose le carnet sur le comptoir, dans sa pochette transparente. Inès retire l'étiquette d'un geste.*\n« Il est tombé ouvert, une fois, sur mon comptoir. J'ai vu un vers. Un seul. Il était… pas mal. Pour une mécano. »", next: "e" },
        e: { fin: true, who: "mina", expr: "sourire", say: "*Dans l'oreillette, plus doucement :* Rendez-le-lui en main propre. Pas par Punk. Et dites-lui seulement qu'il était en sécurité.", next: "@start" },
      } },
      { who: "rei", where: ["atelier"], nodes: {
        a: { expr: "surprise", say: "*Rei voit le carnet. Elle ⟨te¦vous⟩ l'arrache presque. Le serre contre elle.*\n⟨Tu l'as¦Vous l'avez⟩ ouvert ?", choices: [{ me: "Non. Promis.", go: "b" }, { me: "⟨Tu écris¦Vous écrivez⟩ des poèmes, Rei ?", go: "c" }] },
        b: { expr: "rougit", say: "*Elle ⟨te¦vous⟩ regarde longtemps.*\n… Ok. Ok. ⟨Tu sais¦Vous savez⟩ quoi ? C'est pire. Maintenant j'ai envie que ⟨tu le lises¦vous le lisiez⟩.", next: "c" },
        c: { expr: "rougit", say: "C'est des poèmes. Voilà. Des poèmes de mécano. Ça rime une fois sur trois, et encore. Sayuri sait pas. Personne sait.\n*Elle ouvre le carnet. Le referme. L'ouvre.*", next: "d" },
        d: { act: "seen:carnet", expr: "neutre", say: "« Le trousseau »\n\nDeux cent douze clés et pas une\nqui ouvre la porte que je veux.\nJe les compte le soir, une par une,\ncomme on compte les gens qu'on aime un peu.", next: "e" },
        e: { fin: true, expr: "rougit", say: "*Elle referme d'un coup sec.*\nVoilà. C'était nul. ⟨Dis¦Dites⟩ rien.\n*Puis, en regardant ailleurs :* Si ⟨tu veux¦vous voulez⟩, un jour, je ⟨t'en¦vous en⟩ lis un autre. ⟨Demande-moi¦Demandez-moi⟩. Mais pas devant Sayuri.", next: "@start" },
      } },
    ] },

  // ================= 5. Le nom gratté (une enquête) =================
  { id: "nom_gratte", type: "histoire", quand: "8 conversations avec Inès, 6 avec Sayuri, après « La lumière de trois heures »", recompense: { type: "aucune", souvenir: "Un nom rendu" }, titre: "Le nom gratté", offre: "*Elle pose une fiche devant ⟨toi¦vous⟩. Le nom de l'auteur a été gratté.* Une œuvre de Lou circule ailleurs, sous un autre nom. Je veux savoir qui a fait ça. ⟨M'aides-tu¦M'aidez-vous⟩ ?", rappel: "Quelqu'un a toujours le nom de Lou sur la conscience.", resume: "Une œuvre de Lou circule ailleurs, signée d'un autre nom. Inès veut savoir qui. L'enquête mène aux Soutes, et à un choix.", need: (m) => t(m, "ines") >= 8 && t(m, "sayuri") >= 6 && fini(m, "trois_heures"),
    steps: [
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "serieuse", say: "*Inès a posé deux images côte à côte sur le comptoir. La même illustration : une femme sous un parapluie de papier. Sur la première, en bas à droite, « Lou ». Sur la seconde, le coin est propre. Trop propre.*\nOn a gratté son nom. Et on a signé à sa place.", choices: [{ me: "Qui a fait ça ?", go: "b" }, { me: "Lou le sait ?", go: "b2" }] },
        b2: { expr: "neutre", say: "Pas encore. Je ne vais pas lui annoncer ça sans savoir qui. Elle dessine depuis vingt ans. Elle a déjà perdu des œuvres, avant les Stations. Je ne la laisserai pas en perdre une ici.", next: "b" },
        b: { expr: "serieuse", say: "Si je savais, je ne ⟨te¦vous⟩ parlerais pas, j'y serais déjà.\n*Elle retourne la seconde image. Au dos, un tampon à moitié effacé : le numéro d'un terminal du Nexus.*\nSayuri peut remonter ça. Elle ne me répond plus quand je dis « tout de suite ». ⟨Toi¦Vous⟩, elle ⟨t'écoutera¦vous écoutera⟩.", next: "c" },
        c: { fin: true, expr: "neutre", say: "Et ⟨fais¦faites⟩ vite. Une copie sans nom, ça nourrit le Flux. Chaque heure compte.", next: "@start" },
      } },
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "serieuse", say: "*Sayuri lit le numéro du terminal. Tape. Les lignes défilent. Puis elles s'arrêtent.*\nLa copie ne vient pas de dehors. Elle vient de l'intérieur du Nexus. D'un terminal qui n'existe plus sur mes plans.", next: "b" },
        b: { expr: "neutre", say: "*Elle zoome. Un nom d'utilisateur : « Kaito ». Créé il y a trois semaines. Quarante-deux œuvres publiées. Toutes copiées. Toutes signées « Kaito ».*\nPas un pilleur. Un pilleur garde l'anonymat. Lui, il signe. Partout.", choices: [{ me: "Pourquoi signer des œuvres volées ?", go: "c" }, { me: "C'est un Effaceur ?", go: "c" }] },
        c: { expr: "inquiete", say: "*Elle se tait un moment. Sa main remonte vers ses lunettes, s'arrête.*\nLes Effaceurs ne signent pas. Ceux qui signent tout, partout, ce sont les Vidés qui commencent à se souvenir qu'ils ont eu un nom. Ils en cherchent un. N'importe lequel.", next: "d" },
        d: { fin: true, expr: "serieuse", say: "Le terminal est dans les Soutes. Secteur sept. Une Station éteinte.\nVa voir Rei. Elle connaît le chemin. *un temps* Dis-lui de ne pas y aller seule. Elle t'écoutera, toi.", next: "@start" },
      } },
      { who: "rei", where: ["atelier"], nodes: {
        a: { expr: "serieuse", say: "Secteur sept ? *Rei pose sa clé, pour de vrai.* C'est une Station où il pleuvait à l'intérieur. Avant. Les tuyaux.\nJ'y vais. ⟨Tu viens¦Vous venez⟩ ?", choices: [{ me: "Je viens avec ⟨toi¦vous⟩.", act: "eq:q:nom_gratte_rei:ensemble", go: "b" }, { me: "⟨Préviens¦Prévenez⟩ Sayuri d'abord.", act: "eq:q:nom_gratte_rei:sayuri", go: "b2" }] },
        b2: { expr: "rougit", say: "*Elle grimace. Puis elle tape sur son oreillette.* « Sayuri. Secteur sept. Avec quelqu'un. Casque. Je rentre avant quatre heures. » *Une réponse arrive, un seul mot.* Elle a dit « reçu ». *Rei sourit.* C'est un bon « reçu ».", next: "b" },
        b: { expr: "neutre", say: "*Les Soutes. L'odeur de rouille et d'eau dormante. La lampe frontale de Rei découpe des couloirs entiers de portes éteintes.*\nSecteur sept. Une porte entrouverte. De la lumière dedans. Une seule lampe, posée par terre.", next: "c" },
        c: { expr: "inquiete", say: "*Dans la Station éteinte, un garçon d'une vingtaine d'années, assis devant un vieux terminal. Autour de lui, des dizaines d'impressions accrochées aux murs : des œuvres. Toutes signées, au feutre, « Kaito ».*\nIl ne sursaute pas en vous voyant. Sa voix est plate. Un ton en dessous.", next: "d" },
        d: { expr: "serieuse", say: "« Je ne sais pas comment je m'appelle. Je me suis réveillé ici. Kaito, c'était écrit sur une caisse. »\n*Il montre les murs.*\n« Je voulais juste qu'un nom reste quelque part. N'importe où. Que quelque chose dise que j'existe. »", next: "e" },
        e: { fin: true, expr: "inquiete", say: "*Rei se tourne vers ⟨toi¦vous⟩, très bas :*\nIl est pas méchant. Il est vide. Mais Lou… Lou, c'est son œuvre à elle, sur ce mur.\nIl faut le dire à Inès. Elle va vouloir décider. Ou ⟨te¦vous⟩ laisser décider. Je sais pas ce qui est pire.", next: "@start" },
      } },
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "neutre", say: "*Tu racontes. Inès écoute sans bouger. Quand tu dis « Vidé », sa plume s'arrête.*\nUn Vidé qui signe. *Elle ferme les yeux.* À Alexandrie, on en voyait. Ils signaient les livres de la réserve. On les mettait dehors.", next: "b" },
        b: { who: "mina", expr: "serieuse", say: "*L'oreillette d'Inès grésille : Mina écoutait sur le canal de l'Équipe.*\nSi cela se sait, plus personne ne fera confiance aux signatures du Nexus. Il faut régler cela discrètement. Pour toutes les Stations.", next: "c" },
        c: { expr: "serieuse", say: "« Discrètement ? Lou s'est fait gratter son nom, Mina. »\n*Un silence sur la ligne. Inès ⟨te¦vous⟩ regarde. Mina attend aussi, à l'autre bout du vaisseau.*\n« ⟨Tu étais¦Vous étiez⟩ en bas. ⟨Tu l'as¦Vous l'avez⟩ vu. Qu'est-ce qu'on fait ? »",
          choices: [
            { me: "On dit tout. Publiquement. Lou mérite que tout le monde sache.", act: "eq:q:nom_gratte:public", go: "public" },
            { me: "On rend son nom à Lou, en silence. Et on aide ce garçon.", act: "eq:q:nom_gratte:silence", go: "silence" },
            { me: "C'est à Lou de décider. C'est son œuvre.", act: "eq:q:nom_gratte:lou", go: "lou" },
          ] },
        public: { expr: "neutre", say: "*Inès hoche la tête, une fois.*\nUn avis public, sur toutes les Stations concernées. Les quarante-deux œuvres rendues à leurs noms. Et le sien, à côté. Pour que ça ne recommence pas.\n*Mina ferme les yeux. Elle ne dit rien. Elle ira rédiger l'avis elle-même, parfaitement.*", next: "fin" },
        silence: { expr: "inquiete", say: "*Inès pince les lèvres. Longtemps.*\nLes quarante-deux noms rendus. Aucun avis. Et lui… *elle soupire* Alexandrie manque de bras pour la réserve. Il saura reconnaître une signature grattée, maintenant.\n*Mina sourit, soulagée. Inès ne la regarde pas.*", next: "fin" },
        lou: { expr: "sourire", say: "*Pour la première fois, Inès sourit vraiment.*\nC'est la seule bonne réponse, et je n'y avais pas pensé. Je vais la voir ce soir. Elle choisira.\n*Mina note quelque chose dans son carnet. Puis elle le referme sans finir la phrase.*", next: "fin" },
        fin: { fin: true, expr: "neutre", say: "⟨Reviens¦Revenez⟩ dans quelques jours. On saura ce que ça a donné. Ce genre de choses, ça ne se voit jamais tout de suite.", next: "@start" },
      } },
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "neutre", say: (c, m) => ({
          public: "*Sayuri affiche une carte. Un point clignote, puis s'éteint.*\nL'avis a fait son travail. Plus aucune copie. Le terminal du secteur sept est froid.\nIl est parti. Personne ne sait où. *un temps* Il a laissé les impressions au mur. Il a rayé tous les « Kaito ».",
          silence: "*Sayuri tourne un écran vers ⟨toi¦vous⟩ : une fiche d'Alexandrie, écrite d'une main maladroite.*\n« Anonyme, Nexus. Signature grattée, restaurée. Rendue à : Lou. »\nEn bas, en tout petit : « Vérifié par K. »\nIl n'a plus signé une seule œuvre. Il signe les fiches, maintenant. Avec une initiale.",
          lou: "*Sayuri ⟨te¦vous⟩ montre une image. Un portrait au crayon, d'un garçon aux yeux un peu vides, mais qui sourit.*\nLou est descendue le voir. Elle a dessiné son portrait. En dessous, elle a écrit : « Kaito, qui cherchait son nom. »\nC'est la première œuvre qu'il a le droit de garder.",
        }[qc(m, "nom_gratte")] || "C'est réglé."), next: "b" },
        b: { fin: true, expr: "sourire", say: (c, m) => (qc(m, "nom_gratte_rei") === "sayuri"
          ? "Et Rei m'a prévenue, avant de descendre. Pour la première fois. *Elle détourne les yeux.* C'était toi, ça. Merci."
          : "Rei est descendue sans me prévenir. Avec toi. *Un temps.* Au moins, elle n'était pas seule."), next: "@start" },
      } },
    ] },

  // ================= 6. L'inspection (Mina contre Inès, et toi au milieu) =================
  { id: "inspection", type: "secondaire", quand: "10 conversations avec Inès, après « La vitrine parfaite »", recompense: { type: "aucune", souvenir: "Le rapport du Conseil" }, titre: "L'inspection", offre: "*Elle ferme son registre un peu trop fort.* Le Conseil inspecte la Station demain. Mina veut décrocher les esquisses, je refuse. Il faut quelqu'un pour trancher. ⟨Toi¦Vous⟩.", rappel: "L'inspection approche, et les esquisses sont toujours au mur.", resume: "Le Conseil du Nexus inspecte la Station demain. Mina veut retirer des esquisses « qui font désordre ». Inès refuse. Elles te demandent d'arbitrer.", need: (m) => t(m, "ines") >= 10 && fini(m, "vitrine"),
    steps: [
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "serieuse", say: "*Inès est plantée devant une vitrine pleine d'esquisses : des pages raturées, des mains redessinées six fois, une tache de café.*\nMina veut retirer ça avant l'inspection de demain. « Ça fait désordre. » C'est le travail d'un artiste, pas du désordre.", choices: [{ me: "Quelle inspection ?", go: "b" }, { me: "Je vais lui parler.", go: "c" }] },
        b: { expr: "neutre", say: "Le Conseil du Nexus passe une fois par an. Il décide quelles Stations ont une place à l'entrée du Marketplace. Mina y tient. Pour tous les artistes de la Station, pas pour elle.\n*à contrecœur* Elle n'a pas tort de s'inquiéter. Elle a tort sur les esquisses.", next: "c" },
        c: { fin: true, expr: "neutre", say: "Elle est à son bureau, au Marketplace. Elle trie des étiquettes par taille, je l'entends d'ici. *Elle ⟨te¦vous⟩ tend son oreillette.* ⟨Parle-lui¦Parlez-lui⟩, ⟨toi¦vous⟩. Si c'est moi, on va se dire des choses.", next: "@start" },
      } },
      { who: "ines", where: ["station"], nodes: {
        a: { who: "mina", expr: "inquiete", say: "*Dans l'oreillette, la voix de Mina. On entend des étiquettes qu'on aligne.*\nInès vous a passé l'oreillette. Évidemment.", next: "b" },
        b: { who: "mina", expr: "serieuse", say: "Écoutez-moi, s'il vous plaît. Si le Conseil juge la Station négligée, elle perd sa place à l'entrée. Ce sont des centaines de visiteurs en moins. Pour tous ceux qui exposent ici. Lou, Sacha, l'artiste des esquisses lui-même.\n*Elle pose les mains à plat.* Je ne retire pas ses esquisses par vanité. Je les retire pour qu'on le trouve.", choices: [
          { me: "Vous avez raison. On les retire pour demain.", act: "eq:q:inspection:mina", go: "mina" },
          { me: "Inès a raison. On laisse tout comme c'est.", act: "eq:q:inspection:ines", go: "ines" },
          { me: "Et si on leur donnait une salle à elles ? « Le carnet de travail ».", act: "eq:q:inspection:salle", go: "salle" },
        ] },
        mina: { who: "mina", expr: "neutre", say: "*Elle hoche la tête. Ne sourit pas.*\nMerci. Je les rangerai moi-même, avec soin. Et je les remettrai après-demain. Promis. Inès ne me le pardonnera pas tout de suite.", next: "fin" },
        ines: { who: "mina", expr: "inquiete", say: "*Un long silence. Elle range une étiquette dans la pile. Puis une autre.*\nTrès bien. Alors elles resteront. *Elle relève la tête.* Si nous perdons notre place, je ne dirai jamais que c'était votre faute. Je le penserai juste très fort.", next: "fin" },
        salle: { who: "mina", expr: "surprise", say: "*Elle s'arrête net.*\nUne salle à part. Éclairée. Avec un cartel qui explique ce qu'on regarde. *Elle prend son carnet. Elle écrit déjà.* Ce n'est plus du désordre, c'est une exposition. Pourquoi est-ce que je n'y ai pas pensé ?", next: "fin" },
        fin: { fin: true, who: "mina", expr: "neutre", say: "Il faudra Rei, pour les lampes. Pourriez-vous la prévenir ? Moi, je l'ai déjà dérangée deux fois cette semaine. Elle a commencé à se cacher.", next: "@start" },
      } },
      { who: "rei", where: ["atelier"], nodes: {
        a: { expr: "neutre", say: (c, m) => ({
          mina: "*Rei regarde la caisse d'esquisses que Mina a fait porter à l'Atelier par Punk, chacune dans une pochette.*\nElle me les a confiées. « Pour deux jours. » *Elle effleure une page raturée.* Elle a mis du papier de soie entre chaque feuille. Elle est folle. C'est gentil.",
          ines: "*Rei hausse les épaules.*\nRien à faire, alors. J'ai juste resserré la vitrine des esquisses. Elle penchait. *un temps* Ne le ⟨dis¦dites⟩ pas à Mina. Elle aurait raison.",
          salle: "*Rei est déjà sur son escabeau, au milieu d'une petite salle vide.*\nUne salle pour les esquisses ! J'ai trouvé trois lampes d'atelier, des vraies, avec un bras. Ça fait comme si l'artiste venait juste de partir prendre un café.",
        }[qc(m, "inspection")] || "C'est prêt."), next: "b" },
        b: { fin: true, expr: "sourire", say: "Demain, c'est l'inspection. Je serai dans le coin, avec ma boîte à outils. Au cas où un truc tombe. *un temps* Un truc va tomber. Il tombe toujours un truc.", next: "@start" },
      } },
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "neutre", say: (c, m) => ({
          mina: "*Inès range son registre, sèchement.*\nLe Conseil a été ravi. Une Station « impeccable ». La place à l'entrée est gardée.\n*un temps* L'artiste des esquisses est passé hier. Il a cherché sa vitrine. Il n'a rien dit. Il est reparti.",
          ines: "*Inès a l'air de quelqu'un qui a gagné et qui n'en est pas sûr.*\nLe Conseil a écrit : « Désordonnée. » Puis, en dessous, d'une autre main : « Vivante. »\nOn garde la place. De justesse. Mina a relu le rapport neuf fois.",
          salle: "*Inès sourit, ce qui est rare, et le cache, ce qui l'est moins.*\nLe Conseil a passé quarante minutes dans la salle des esquisses. Quarante. Ils ont regardé le reste de la Station en dix.\nMina dit que c'était son idée. J'ai dit que c'était la ⟨tienne¦vôtre⟩. On se dispute sur à qui revient le mérite. C'est nouveau.",
        }[qc(m, "inspection")] || "C'est passé."), next: "b" },
        b: { fin: true, who: "mina", expr: "sourire", say: (c, m) => (qc(m, "inspection") === "mina"
          ? "*Dans l'oreillette, Mina :* Punk remet les esquisses dans leur vitrine. Une par une. Sans étiquette, j'ai donné la consigne.\nJe lui ai écrit. À l'artiste. Une lettre, à la main. Je ne sais pas si c'est suffisant."
          : "*Dans l'oreillette, Mina, la voix impeccable :*\nMerci pour votre arbitrage. *plus bas* Même quand il ne m'arrangeait pas."), next: "@start" },
      } },
    ] },

  // ================= 7. La Station Opale (Mina, et ce qu'il reste de son ticket noir) =================
  { id: "opale", type: "histoire", quand: "18 conversations avec Rei, après « Le nom gratté » et le secret de Mina « Le ticket noir »", recompense: { type: "fond", id: "ville-nuit", souvenir: "OPALE — pas trop tard" }, titre: "La Station Opale", offre: "*Elle baisse la voix.* Dans les Soutes, j'ai trouvé une porte. Il y a écrit « Opale » dessus. C'est la Station que Mina n'a pas atteinte à temps. Je sais pas si je dois lui dire. ⟨Tu viens¦Vous venez⟩ voir ?", rappel: "La porte « Opale » attend toujours, dans les Soutes.", resume: "Dans les Soutes, Rei a trouvé une porte marquée « Opale ». La Station que Mina n'a pas atteinte à temps. Faut-il le lui dire ?", need: (m) => t(m, "rei") >= 18 && fini(m, "nom_gratte") && !!(m.seen || {}).ticket_noir,
    steps: [
      { who: "rei", where: ["atelier"], nodes: {
        a: { expr: "inquiete", say: "*Rei tient une plaque de métal tordue. Gravé dessus, à moitié effacé : « OPALE ».*\nJe l'ai trouvée en bas, secteur onze. Sur une porte. ⟨Tu sais¦Vous savez⟩ ce que c'est ?", choices: [{ me: "La Station que Mina n'a pas atteinte à temps.", go: "b" }, { me: "Non. ⟨Raconte¦Racontez⟩.", go: "b" }] },
        b: { expr: "serieuse", say: "*Elle pose la plaque sur l'établi, très doucement, comme une œuvre.*\nLe ticket noir de Mina. Elle en a jamais parlé à personne. Moi je le sais parce que je l'ai vue pleurer devant, une fois, tard, dans la réserve. Elle m'a fait jurer de rien dire.\n*un temps* Il y a de la lumière derrière cette porte.", choices: [
          { me: "Il faut le lui dire.", act: "eq:q:opale:dire", go: "dire" },
          { me: "Ne lui ⟨dis¦dites⟩ rien. Ça la détruirait.", act: "eq:q:opale:taire", go: "taire" },
        ] },
        dire: { fin: true, expr: "inquiete", say: "*Elle hoche la tête.*\nOk. Mais pas moi. Elle me croirait pas, ou elle me gronderait d'être descendue. ⟨Toi¦Vous⟩, elle ⟨t'écoutera¦vous écoutera⟩. Elle est à la Station en ce moment, elle prépare les étiquettes de la semaine.", next: "@start" },
        taire: { act: "eq:qfin:opale", expr: "neutre", say: "*Rei range la plaque dans un tiroir. Pas le tiroir du bazar : celui qui ferme à clé.*\nD'accord. Je garde ça pour moi. *un temps* Mais je vais y retourner. Pour voir qui laisse une lampe allumée, là-dedans, depuis tout ce temps.\n*Elle le dira peut-être un jour. Pas aujourd'hui.*", next: "@start" },
      } },
      { who: "ines", where: ["station"], nodes: {
        a: { who: "mina", expr: "sourire", say: "*Inès appelle Mina sur un canal privé, et ⟨te¦vous⟩ tend l'oreillette. Inès a demandé à Punk de porter la plaque jusqu'au Marketplace, avec une photo.*\nBonjour ! Vous tombez bien, je… *Un silence.* Punk vient d'arriver. Avec une plaque.", next: "b" },
        b: { who: "mina", expr: "inquiete", say: "*Sa voix se casse, une seconde. Puis elle se reprend.*\nOù ?\n*Tu dis secteur onze. Tu dis la lumière. À l'autre bout du vaisseau, on entend quelque chose tomber. Elle ne le ramasse pas.*", next: "c" },
        c: { who: "ines", expr: "neutre", say: "*Inès reprend l'oreillette. Elle ferme son registre.*\n« Je viens avec toi. Ce soir, après la fermeture. »\n*Un silence, à l'autre bout.*\n« Vous détestez les Soutes. »\n« Je déteste encore plus l'idée que tu y descendes seule. »", next: "d" },
        d: { fin: true, who: "mina", expr: "serieuse", say: "*On l'entend ouvrir son carnet. Écrire : lampe, eau, couverture, trousse de secours.*\nIl faut Sayuri. Elle connaît les accès. Pourriez-vous la prévenir ? Moi, je ne sais pas si ma voix tiendra.", next: "@start" },
      } },
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "serieuse", say: "*Sayuri a déjà sorti un plan des Soutes avant que tu aies fini.*\nSecteur onze. Accès par la coursive douze, la marche quatre est cassée. Mina connaît ce chemin. Elle l'a pris, il y a longtemps. Deux jours trop tard.", next: "b" },
        b: { expr: "neutre", say: "Je viens. Rei aussi, elle ne nous laissera pas y aller sans elle. *un temps*\nToi, tu viens ?", choices: [{ me: "Oui.", act: "eq:q:opale_toi:oui", go: "c" }, { me: "C'est un moment pour elles. Je reste.", act: "eq:q:opale_toi:non", go: "c" }] },
        c: { fin: true, expr: "neutre", say: "Rendez-vous à l'Atelier. Rei descendra la première. Elle connaît le noir mieux que nous.", next: "@start" },
      } },
      { ensemble: true, who: "rei", where: ["atelier"], nodes: {
        a: { expr: "serieuse", say: (c, m) => (qc(m, "opale_toi") === "oui"
          ? "*Les Soutes. Cinq lampes frontales. Rei devant, Sayuri derrière, Inès qui ne lâche pas le bras de Mina, et ⟨toi¦vous⟩.*\nSecteur onze. La porte. La lumière dessous. Mina pose la main à plat sur le métal. Elle compte. Jusqu'à trois. Elle pousse."
          : "*Tu attends à l'Atelier. Longtemps. Quand Rei revient, elle a de la poussière jusqu'aux genoux et les yeux rouges.*\n« ⟨Assieds-toi¦Asseyez-vous⟩. Je ⟨te¦vous⟩ raconte. »\nLa porte. La lumière dessous. Mina qui pose la main à plat sur le métal, qui compte jusqu'à trois, qui pousse."), next: "b" },
        b: { expr: "neutre", say: "*Une Station minuscule. Une lampe à huile sur une table, entretenue. Des étagères vides. Et sur le mur, punaisée, une feuille jaunie, écrite à la main :*\n« À la coursière. Nous sommes partis vers la Station Neuf. Tout le monde est vivant. Nous laissons la lampe pour que tu saches que ce n'était pas trop tard. »", next: "c" },
        c: { expr: "inquiete", say: "*Mina lit. Une fois. Deux fois. Elle ne dit rien. Puis elle s'assoit par terre, dans la poussière, avec sa veste parfaite, et elle pleure comme on pleure quand on a retenu quelque chose pendant des années.*\nInès s'assoit à côté d'elle. Ne dit rien non plus. Lui tend un mouchoir. Pas repassé.", next: "d" },
        d: { expr: "sourire", say: "*Sur le chemin du retour, Mina sort son album. Elle retire le ticket noir. À sa place, elle colle un ticket neuf, qu'elle a écrit à la main, de travers :*\n« OPALE — PAS TROP TARD ».\nElle ne l'a pas redressé. Inès l'a remarqué. Elle n'a rien dit. C'est la plus belle chose qu'elle ait jamais tue.", next: "e" },
        e: { fin: true, expr: "heureuse", say: "*Rei s'essuie le nez avec sa manche.*\nLa Station Neuf. ⟨Tu te rends compte¦Vous vous rendez compte⟩ ? C'est celle de sa première course. Ils l'ont attendue là-bas, tout ce temps.\nElle a sauvé les mêmes gens deux fois. Elle le savait pas.", next: "@start" },
      } },
    ] },

  // ================= 8. Rallumer la Station du père (Rei et Sayuri) =================
  { id: "rallumer", type: "histoire", quand: "22 conversations avec Rei, après « Le carnet noir » et le secret « La Station du père »", recompense: { type: "theme", id: "singularite", souvenir: "La porte ronde, ouverte" }, titre: "Rallumer la Station du père", offre: "*Elle pose une clé sur l'établi, une clé qu'elle ne prête jamais.* La Station de notre père. Je veux la rallumer, pour de bon. Il me faut une pièce, un artefact d'Élise, et que Sayuri le sache. ⟨Tu m'aides¦Vous m'aidez⟩ ?", rappel: "La Station de notre père est toujours éteinte.", resume: "Rei veut rallumer, pour de bon, la Station de leur père. Il faut une pièce, un artefact d'Élise, et que Sayuri sache.", need: (m) => t(m, "rei") >= 22 && fini(m, "trois_heures") && fini(m, "carnet") && !!(m.seen || {}).pere,
    steps: [
      { who: "rei", where: ["atelier"], nodes: {
        a: { expr: "serieuse", say: "*Rei a étalé sur l'établi un plan dessiné à la main. Pas le sien : l'écriture est plus ancienne, plus fine. Celle de son père.*\nJe veux la rallumer. Pas une ampoule par-ci par-là. Pour de vrai. Toutes les lumières. Les dessins aux murs, éclairés comme il les avait prévus.", next: "b" },
        b: { expr: "neutre", say: "Il me manque trois choses. Un régulateur de ligne : il n'en existe plus, sauf peut-être chez quelqu'un que Mina connaît. Un artefact d'Élise, pour rendre leur nom aux dessins effacés. Et…\n*elle s'arrête*", choices: [{ me: "Et Sayuri.", go: "c" }] },
        c: { fin: true, expr: "inquiete", say: (c, m) => (qc(m, "trois_heures") === "dit"
          ? "Et Sayuri. Elle sait que je descends, grâce à ⟨toi¦vous⟩. Mais elle ne sait pas ce que je fais en bas. Ni à qui elle est, cette Station.\n⟨Commence¦Commencez⟩ par Mina, ⟨tu veux¦vous voulez⟩ ? Pour Sayuri, je… on verra."
          : "Et Sayuri. Elle ne sait rien. ⟨Tu as¦Vous avez⟩ tenu ⟨ta¦votre⟩ promesse. Mais là, je peux plus faire ça dans son dos.\n⟨Commence¦Commencez⟩ par Mina, ⟨tu veux¦vous voulez⟩ ? Pour Sayuri, je… on verra."), next: "@start" },
      } },
      { who: "ines", where: ["station"], nodes: {
        a: { who: "mina", expr: "serieuse", say: "*Inès met l'oreillette sur haut-parleur. Mina, depuis le Marketplace, ouvre son carnet à la lettre R. Régulateurs.*\nJ'ai un contact. Un ferrailleur du secteur trois, qui ne vend qu'à ceux qu'il connaît. Il me connaît. Je peux l'avoir pour après-demain, avec une procédure de vérification complète et une inspection de sécurité de la Station avant le rallumage.", next: "b" },
        b: { who: "ines", expr: "neutre", say: "« Une inspection. Dans une Station morte depuis des années. Pour allumer des lampes. »\n« Pour qu'il n'arrive rien à Rei, Inès. »\n*Inès ⟨te¦vous⟩ regarde. Mina attend, à l'autre bout de la ligne.*", choices: [
          { me: "On suit la procédure de Mina. Rei d'abord.", act: "eq:q:rallumer:procedure", go: "procedure" },
          { me: "Pas d'inspection. C'est leur père, pas un chantier.", act: "eq:q:rallumer:vite", go: "vite" },
        ] },
        procedure: { who: "mina", expr: "sourire", say: "*Mina écrit une date, la souligne deux fois.*\nAprès-demain, dix heures. J'apporterai le régulateur, et une liste. Rei la perdra. J'en apporterai deux.", next: "fin" },
        vite: { who: "ines", expr: "sourire", say: "*Inès hoche la tête.*\n« Ce soir, alors. »\n*Mina ferme son carnet. Le rouvre. Le ferme.* « Je viendrai quand même. Avec une trousse de secours. Ne discutez pas. »", next: "fin" },
        fin: { fin: true, who: "ines", expr: "neutre", say: "Reste Élise, pour les noms sur les dessins. Elle a déjà compris : Punk est passé ce matin avec un boîtier de son labo, pour Rei. Et Sayuri, maintenant. C'est ⟨toi¦vous⟩ qui lui ⟨dis¦dites⟩.", next: "@start" },
      } },
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "neutre", say: (c, m) => (qc(m, "trois_heures") === "dit"
          ? "*Sayuri t'écoute jusqu'au bout. Elle ne ⟨te¦vous⟩ coupe pas une seule fois.*\nLa Station de papa.\n*Elle enlève ses lunettes. Elle ne les remet pas.*"
          : "*Sayuri t'écoute. Quand tu dis « Rei descend depuis des mois », sa mâchoire se serre.*\nTu savais. Depuis les trois heures douze. Tu savais, et tu m'as laissée croire à un robot."), next: (c, m) => (qc(m, "trois_heures") === "dit" ? "c" : "b") },
        b: { expr: "serieuse", say: "*Un long silence. Les écrans clignotent dans le noir de la tour.*", choices: [{ me: "Je lui avais promis. Pardon.", act: "eq:q:rallumer_say:pardon", go: "b1" }, { me: "Elle avait le droit de te le dire elle-même.", act: "eq:q:rallumer_say:droit", go: "b2" }] },
        b1: { expr: "neutre", say: "*Elle remet ses lunettes.*\nTu as tenu une promesse faite à ma sœur. Je ne vais pas te reprocher d'être quelqu'un de fiable.\n*un temps* Je vais te le reprocher un peu. Quelques jours.", next: "c" },
        b2: { expr: "inquiete", say: "*Elle ⟨te¦vous⟩ regarde longtemps.*\n… Oui. Elle avait le droit. Et moi, je ne lui ai jamais laissé la place de le faire.\nC'est moi, le problème. Pas toi.", next: "c" },
        c: { expr: "inquiete", say: "Rei croit que je ne sais pas, pour papa. Pour la Station. Pour le nom gratté dans le coin des dessins.\nJe sais depuis le premier jour. J'attendais qu'elle soit prête. Elle attendait que je sois prête. On a attendu toutes les deux, comme des idiotes.", next: "d" },
        d: { fin: true, expr: "neutre", say: "Dis-lui que je viens. Et que je veux tenir la lampe. *un temps* Non. Ne lui dis rien. Je descendrai. Elle me verra.", next: "@start" },
      } },
      { ensemble: true, who: "rei", where: ["atelier"], nodes: {
        a: { expr: "neutre", say: "*Les Soutes. La porte ronde. Rei a branché le régulateur de Mina, et posé sur le tableau électrique un petit boîtier d'Élise, avec un mot : « Pour les noms. »*\nTout est prêt. Il ne manque qu'à appuyer.", next: "b" },
        b: { expr: "surprise", say: "*Des pas dans la coursive. Rei se retourne.*\nSayuri, dans l'embrasure, sans un mot, tend la main vers la lampe que tient Rei.\n*Rei la lui donne. Ses mains tremblent. Pas celles de Sayuri.*", next: "c" },
        c: { expr: "inquiete", say: "*Rei ⟨te¦vous⟩ regarde, la main au-dessus du levier.*\nQui appuie ?", choices: [
          { me: "⟨Toi¦Vous⟩, Rei. C'est ⟨toi¦vous⟩ qui l'⟨as¦avez⟩ gardée allumée.", act: "eq:q:rallumer_main:rei", go: "d" },
          { me: "Sayuri. Elle a attendu assez longtemps.", act: "eq:q:rallumer_main:sayuri", go: "d" },
          { me: "Ensemble. Toutes les deux.", act: "eq:q:rallumer_main:ensemble", go: "d" },
        ] },
        d: { expr: "neutre", say: (c, m) => ({
          rei: "*Rei appuie. Les lumières montent, une salle après l'autre, comme une marée.*",
          sayuri: "*Sayuri pose la lampe. Elle appuie, d'un seul geste, comme on ouvre une porte qu'on a gardée fermée trop longtemps. Les lumières montent, une salle après l'autre.*",
          ensemble: "*Deux mains sur le même levier. Une main tachée d'huile, une main gantée. Elles appuient. Les lumières montent, une salle après l'autre.*",
        }[qc(m, "rallumer_main")] || "*Les lumières montent.*"), next: "e" },
        e: { expr: "sourire", say: "*Sur tous les murs, du sol au plafond, des Stations dessinées. Des centaines. Dans chaque coin, le boîtier d'Élise fait réapparaître, trait par trait, ce que quelqu'un avait gratté :*\nun nom. Le même partout. Tesla. Leur père.", next: "f" },
        f: { expr: "heureuse", say: "*Sayuri rit. Pas dans son poing. Fort. Si fort que l'écho fait le tour des salles.*\nRei la regarde comme on regarde une Station se rallumer.\n*Rei, à ⟨toi¦vous⟩, sans quitter sa sœur des yeux :* « Elle riait comme ça. Avant. »", next: "g" },
        g: { fin: true, expr: "rougit", say: "*Rei sort de sa poche de poitrine la clé au ruban rouge, celle qu'elle ne met jamais sur le trousseau. Elle la pose dans la serrure de la porte ronde, et elle la laisse là.*\nElle a plus besoin d'être dans ma poche. La porte reste ouverte, maintenant.", next: "@start" },
      } },
    ] },
  // ================= 9. Le colis sans adresse (quête secondaire, à la façon des livraisons de FF14 : on passe de main en main) =================
  { id: "colis", type: "secondaire", quand: "6 conversations avec Inès, après « Le café trop sucré »", recompense: { type: "fond", id: "feony-galaxie", souvenir: "Une boîte de thé au jasmin" },
    titre: "Le colis sans adresse", offre: "*Elle désigne un colis, posé sur le comptoir. L'étiquette de Mina est déjà dessus.* « Pour celle qui en a le plus besoin. » Pas d'adresse. Personne n'ose l'ouvrir. ⟨Tu veux¦Vous voulez⟩ bien décider avec nous ?", rappel: "Le colis sans adresse est toujours fermé.", resume: "Un colis est arrivé sans adresse : « Pour celle qui en a le plus besoin. » Mina l'a déjà étiqueté. Personne n'ose l'ouvrir.", need: (m) => t(m, "ines") >= 6 && fini(m, "cafe"),
    steps: [
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "neutre", say: "*Sur le comptoir, un petit colis ficelé. Une étiquette impeccable par-dessus : « Colis n° 0. Destinataire inconnu. Ne pas ouvrir sans procédure. M. A. »*\nIl est arrivé cette nuit. Pas d'adresse. Juste ça, écrit à la main : « Pour celle qui en a le plus besoin. »", choices: [{ me: "Mina a une procédure ?", go: "b" }, { me: "On l'ouvre ?", go: "c" }] },
        b: { who: "mina", expr: "serieuse", say: "*Dans l'oreillette d'Inès, Mina, sans même dire bonjour :*\nÉvidemment. Pesée, écoute, avis de Sayuri, puis ouverture devant témoin. Je ne laisse rien entrer dans la Station sans savoir ce que c'est.", next: "c" },
        c: { expr: "serieuse", say: "« Elle en a le plus besoin. » Ça pourrait être n'importe laquelle d'entre nous. *elle pousse le colis vers ⟨toi¦vous⟩* Moi, je ne l'ouvre pas. Ce n'est pas à moi de décider qui a besoin de quoi.\n⟨Commence¦Commencez⟩ par Rei. Il fait tic-tac. C'est son domaine.", next: "d" },
        d: { fin: true, who: "mina", expr: "inquiete", say: "Tic-tac ? Personne ne secoue ce colis. Je note : « transféré à l'Atelier, 10 h 14 ». *On l'entend noter vraiment.*", next: "@start" },
      } },
      { who: "rei", where: ["atelier"], nodes: {
        a: { expr: "surprise", say: "*Rei a déjà le colis contre l'oreille. Elle le secoue.*\nIl fait tic-tac ! Bon. Bon bon bon. C'est soit une horloge, soit… non, c'est une horloge. Sûrement.\n*Elle le repose très, très doucement.*", choices: [{ me: "On le démonte ?", go: "b" }, { me: "On demande à Sayuri.", go: "c" }] },
        b: { expr: "rougit", say: "*Elle sort un tournevis. Puis un deuxième. Puis elle les range.*\nSi je démonte un truc qui n'est pas à moi et que c'était un cadeau, je vais pleurer. Et Sayuri va me faire un rapport. Les deux.", next: "c" },
        c: { fin: true, expr: "neutre", say: "⟨Apporte-le¦Apportez-le⟩ à Sayuri. Elle a une machine qui voit à travers les boîtes. Elle dit qu'elle ne s'en sert « que pour la sécurité ». Elle s'en sert pour deviner ses cadeaux d'anniversaire.", next: "@start" },
      } },
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "neutre", say: "*Sayuri passe le colis sous un scanner. Un écran gris. Des formes.*\nUne boîte de thé. Un minuteur de cuisine, c'est le tic-tac. Une lettre.", next: "b" },
        b: { expr: "serieuse", say: "*Elle zoome sur la lettre. Elle lit à l'envers, sans effort.*\n« Pour Élise. Le jasmin, comme à l'atelier. Le minuteur, pour vos pauses : vous n'en preniez jamais. Vous pouvez recommencer à peindre. — Une ancienne élève. »\n*Elle repose le colis.* C'est pour Élise.", choices: [{ me: "Tu le lui apportes ?", go: "c" }, { me: "Je m'en occupe.", act: "eq:q:colis:moi", go: "d" }] },
        c: { expr: "neutre", say: "*Un temps.*\nJe ne vais pas au Shop. *Un autre temps, plus long.* Élise et moi, on a des choses qu'on ne s'est pas dites.", choices: [{ me: "Raison de plus.", act: "eq:q:colis:sayuri", go: "e" }, { me: "D'accord, je m'en occupe.", act: "eq:q:colis:moi", go: "d" }] },
        d: { fin: true, expr: "neutre", say: "Bien. Elle passe à l'Atelier ce soir, après la fermeture : elle doit voir Rei pour un artefact. Donne-le-lui là-bas. *Elle se remet à ses écrans.* Dis-lui… rien. Donne-le-lui.", next: "@start" },
        e: { fin: true, expr: "inquiete", say: "*Sayuri regarde le colis longtemps. Puis elle le prend sous le bras, comme une pièce d'armure.*\nElle passe à l'Atelier ce soir, après la fermeture. J'y serai. *Elle se lève.* Ne dis rien à Rei. Elle ferait une fête.", next: "@start" },
      } },
      { ensemble: true, who: "rei", where: ["atelier"], nodes: {
        a: { who: "elise", expr: "sourire", say: (c, m) => (qc(m, "colis") === "sayuri"
          ? "*Le soir, après la fermeture. Élise, à genoux devant un artefact à moitié branché. Une ombre rouge entre dans l'Atelier. Sayuri pose le colis à côté d'elle, sans un mot.*\nÉlise lève les yeux. « Tu es venue. »\nSayuri : « C'est pour toi. Je l'ai scanné. Pardon. »"
          : "*Le soir, après la fermeture. Élise, à genoux devant un artefact à moitié branché, lève les yeux quand tu poses le colis à côté d'elle.*\nPour moi ? *Elle essuie ses mains sur sa blouse.* Personne ne m'envoie rien. À part des factures de pièces détachées."), next: "b" },
        b: { who: "elise", expr: "inquiete", say: "*Elle ouvre. La boîte de jasmin. Le minuteur. Elle lit la lettre. Elle la relit.*\nJ'avais une élève qui renversait toujours l'eau des pinceaux. Elle disait que mes ciels étaient trop sages.\n*Elle remonte ses lunettes. Elles n'avaient pas glissé.*", next: "c" },
        c: { who: "rei", expr: "heureuse", say: "*Rei, qui n'était pas censée savoir, arrive avec une bouilloire déjà chaude. Elle en renverse la moitié.*\nJ'ai rien entendu. J'ai juste fait du thé. Par hasard. Au jasmin. Par hasard.", next: "d" },
        d: { fin: true, who: "elise", expr: "heureuse", say: (c, m) => (qc(m, "colis") === "sayuri"
          ? "*Élise remonte le minuteur. Vingt minutes. Elle le pose entre elle et Sayuri.*\n« Une pause. Tu restes ? »\n*Sayuri ne répond pas. Elle s'assoit. Elle reste les vingt minutes. Personne ne dit rien. C'est la plus longue conversation qu'elles aient eue depuis des années.*"
          : "*Élise remonte le minuteur. Vingt minutes. Elle le pose à côté de ⟨toi¦vous⟩.*\nUne pause. Tu restes ? *Elle sourit.* Ce soir, je soulève peut-être la bâche. Juste pour regarder. Ne le dis à personne."), next: "@start" },
      } },
    ] },

  // ================= 10. Les masques blancs (à la façon des Ascians de FF14 : un ennemi ancien, et le passé d'Élise) =================
  { id: "masques", type: "histoire", quand: "10 conversations avec Sayuri, après « Le nom gratté »", recompense: { type: "aucune", souvenir: "Un masque fêlé" },
    titre: "Les masques blancs", offre: "*Elle pose une photo sur la table : un masque blanc, sans visage, devant une œuvre effacée.* Quelqu'un en laisse partout. Le dessin, je le connais. C'est celui d'Élise. Je veux comprendre avant de lui en parler.", rappel: "Les masques blancs continuent d'apparaître.", resume: "Devant des œuvres effacées, quelqu'un laisse des masques blancs sans visage. Sayuri a reconnu le dessin. C'est celui d'Élise.", need: (m) => t(m, "sayuri") >= 10 && fini(m, "nom_gratte"),
    steps: [
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "serieuse", say: "*Sur l'écran, cinq photos. Cinq Stations différentes. Chaque fois, devant une œuvre dont le nom a disparu : un masque blanc, lisse, posé par terre. Sans yeux.*\nCinq en une semaine. Celui qui les pose veut qu'on les voie.", choices: [{ me: "Un Effaceur ?", go: "b" }, { me: "Qu'est-ce que ça veut dire ?", go: "b" }] },
        b: { expr: "neutre", say: "Les Effaceurs ne signent pas. Lui, il signe avec un masque. C'est pire : il est fier.\n*Elle agrandit une photo. À l'intérieur du masque, gravé très fin, un schéma de circuit.*", next: "c" },
        c: { expr: "inquiete", say: "*Sa voix baisse d'un ton.*\nJe connais ce schéma. Je l'ai vu une fois, il y a longtemps, dans un dossier des anciens réseaux. Signé E. M.\nÉlise Maren.", choices: [{ me: "Élise ne ferait jamais ça.", go: "d" }, { me: "Tu la soupçonnes ?", go: "d" }] },
        d: { fin: true, expr: "serieuse", say: "Je ne soupçonne personne. Je constate. *Elle éteint l'écran.* Elle passe à la Station tout à l'heure, voir Inès. Va lui parler. Si c'est moi qui y vais, ça finira mal. Ça finit toujours mal, entre elle et moi, quand il s'agit d'avant.", next: "@start" },
      } },
      { ensemble: true, who: "ines", where: ["station"], nodes: {
        a: { who: "elise", expr: "inquiete", say: "*Le soir, après la fermeture. Élise est venue jusqu'à la réserve d'Inès, ce qui n'arrive jamais. Une tasse froide entre les mains. Elle a vu les photos. Elle ne demande pas comment.*\nOui. C'est mon dessin.", next: "b" },
        b: { who: "elise", expr: "neutre", say: "Avant, aux réseaux, on appelait ça des anonymiseurs. On faisait passer une œuvre à travers, elle ressortait propre. Plus d'auteur, plus de droits, plus de frontières. On trouvait ça… élégant.\n*Elle pose la tasse.* J'en ai dessiné le premier. Quelqu'un les a rallumés. Et il les porte comme des trophées.", next: "c" },
        c: { who: "ines", expr: "serieuse", say: "*Inès ferme son registre. Pour une fois, elle choisit ses mots.*\n« Élise. Je t'aime beaucoup. Mais c'est à ⟨toi¦vous⟩ de décider, pas à moi. » *Elle ⟨te¦vous⟩ regarde.* ⟨Tu lui fais¦Vous lui faites⟩ confiance ?",
          choices: [
            { me: "Oui. C'est elle qui va nous aider à les arrêter.", act: "eq:q:masques:confiance", go: "d" },
            { me: "Pas encore. Qu'elle reste à l'écart, le temps de comprendre.", act: "eq:q:masques:ecart", go: "e" },
          ] },
        d: { fin: true, who: "elise", expr: "heureuse", say: "*Élise ferme les yeux une seconde.*\nMerci. *Elle se lève, et pour la première fois depuis longtemps, elle a l'air de quelqu'un qui sait exactement quoi faire.* Le filigrane de Sayuri. On peut le rendre plus fort. Une signature que leurs masques ne savent pas lire. Il me faut Rei.", next: "@start" },
        e: { fin: true, who: "elise", expr: "inquiete", say: "*Élise hoche la tête. Elle ne proteste pas. C'est presque pire.*\nC'est juste. *Elle pose sur la table un carnet couvert de schémas.* Tout ce dont je me souviens. Donnez-le à Rei. Elle saura quoi en faire sans moi.", next: "@start" },
      } },
      { ensemble: true, who: "rei", where: ["atelier"], nodes: {
        a: { expr: "serieuse", say: (c, m) => (qc(m, "masques") === "confiance"
          ? "*Rei et Élise, penchées sur le même établi, comme avant. Élise dessine, Rei soude, elles se disputent sur un ressort.*\nLe filigrane, en mieux. Une signature cousue dans l'œuvre elle-même, invisible. Les masques la voient passer et ne peuvent pas l'enlever."
          : "*Rei a ouvert le carnet d'Élise sur l'établi. Elle travaille seule, la langue entre les dents.*\nElle écrit trop petit. Et elle a raison partout. *Elle soude.* Le filigrane, en mieux. Une signature cousue dans l'œuvre. Les masques ne pourront pas l'enlever."), next: "b" },
        b: { expr: "inquiete", say: "*Le boîtier s'allume. Une lumière douce, couleur jasmin.*\nIl faut que quelqu'un garde la clé. Celle qui l'a, elle peut tout désactiver. Ou tout réparer.", choices: [
          { me: "Élise. C'est son œuvre.", act: "eq:q:masques_cle:elise", go: "c" },
          { me: "Sayuri. C'est son métier.", act: "eq:q:masques_cle:sayuri", go: "c" },
          { me: "Moi. C'est ma Station.", act: "eq:q:masques_cle:moi", go: "c" },
        ] },
        c: { fin: true, expr: "neutre", say: "*Rei pose la clé dans la main désignée. Elle ne commente pas. Elle commente toujours. Pas cette fois.*\nC'est branché. Si les masques reviennent sur ⟨ta¦votre⟩ Station, ils repartiront les mains vides.", next: "@start" },
      } },
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "neutre", say: "*Une semaine plus tard. Sayuri ⟨te¦vous⟩ montre une dernière photo : un masque blanc, devant une œuvre de ⟨ta¦votre⟩ Station. Le nom est toujours là. Le masque est fêlé, de haut en bas.*\nIl a essayé. Il n'a pas pu.", next: "b" },
        b: { expr: "serieuse", say: "*Dans le masque, une carte. Une seule phrase, d'une écriture très belle :*\n« Nous reviendrons quand vous aurez oublié. »\n*Sayuri range la carte dans un tiroir qui ferme à clé.* Alors on n'oubliera pas.", next: "c" },
        c: { fin: true, expr: "sourire", say: (c, m) => ({
          elise: "Élise a la clé. *Un temps.* Je lui ai dit merci. Elle a renversé son thé. On est quittes.",
          sayuri: "J'ai la clé. *Elle la touche, à sa ceinture.* Élise m'a dit : « Je savais que tu la garderais mieux que moi. » Je ne sais pas si c'était un compliment. Je crois que oui.",
          moi: "Tu as la clé. *Elle ⟨te¦vous⟩ regarde.* Bien. Tu es la seule à qui personne ne peut rien reprocher. Garde-la.",
        }[qc(m, "masques_cle")] || "La clé est en sécurité."), next: "@start" },
      } },
    ] },

  // ================= 11. Les Héritiers de la Station (à la façon des Héritiers de l'Aube de FF14 : l'Équipe te reconnaît) =================
  { id: "heritiers", type: "histoire", quand: "après « Rallumer la Station du père », « La Station Opale » et « Les masques blancs »", recompense: { type: "aucune", souvenir: "La table des cartes" },
    titre: "Les Héritiers de la Station", offre: "*Elle ⟨te¦vous⟩ tend une carte d'invitation, écrite à la main par Mina.* « Salle des cartes. Tenue correcte. » Elle nous convoque toutes. Et ⟨toi¦vous⟩ aussi.", rappel: "Mina attend tout le monde dans la salle des cartes.", resume: "Mina vous convoque, toi et les quatre autres, dans la salle des cartes. « Tenue correcte. Pour une fois, je plaisante. »", need: (m) => fini(m, "rallumer") && fini(m, "opale") && fini(m, "masques"),
    steps: [
      { who: "ines", where: ["station"], nodes: {
        a: { who: "mina", expr: "sourire", say: "*Punk ⟨te¦vous⟩ apporte une carte d'invitation. Papier épais, écriture à la main, et, pour la première fois, aucune étiquette. Dans l'oreillette d'Inès, la voix de Mina :*\nCe soir, après la fermeture, dans la salle des cartes. Toute l'Équipe sera là. Vous aussi, je l'espère.", next: "b" },
        b: { who: "ines", expr: "neutre", say: "« Elle a réécrit l'invitation onze fois. »\n« Neuf, Inès. Et coupez le haut-parleur. »\n« Neuf. » *Inès ⟨te¦vous⟩ regarde.* ⟨Viens¦Venez⟩. Pour une fois, elle n'a rien prévu d'autre que nous.", next: "c" },
        c: { fin: true, who: "mina", expr: "heureuse", say: "Rei a la clé de la salle. Elle vous attend à l'Atelier. *Un temps.* Et si elle fait tomber quelque chose ce soir, personne ne le note. C'est un ordre.", next: "@start" },
      } },
      { ensemble: true, who: "rei", where: ["atelier"], nodes: {
        a: { expr: "neutre", say: "*La salle des cartes. Une grande table ronde, couverte d'une carte du Nexus dessinée à la main. Celle de Tesla. Cinq chaises, et une sixième, ajoutée ce soir.*\nChacune pose quelque chose sur la carte. Sans discours. Rei a dit « sans discours » trois fois.", next: "b" },
        b: { expr: "inquiete", say: "*Sayuri pose ses lunettes. Rei, la clé au ruban rouge. Élise, un pinceau sec, qui ne l'est plus tout à fait. Inès, une fiche « Anonyme », barrée, avec un nom écrit dessus. Mina, son nouveau ticket, de travers.*\nElles ⟨te¦vous⟩ regardent.", choices: [
          { me: "Je pose ma première œuvre.", act: "eq:q:heritiers:oeuvre", go: "c" },
          { me: "Je pose mon nom, écrit à la main.", act: "eq:q:heritiers:nom", go: "c" },
          { me: "Je ne pose rien. Je reste.", act: "eq:q:heritiers:reste", go: "c" },
        ] },
        c: { expr: "sourire", say: (c, m) => ({
          oeuvre: "*Tu poses ⟨ta¦votre⟩ première œuvre au milieu de la carte. Inès se penche, lit le titre, et le note dans son registre. À la main. À la première page.*",
          nom: "*Tu écris ⟨ton¦votre⟩ nom sur un bout de papier et tu le poses au centre. Mina le regarde. Elle ne le redresse pas. Elle le laisse exactement où tu l'as mis.*",
          reste: "*Tu ne poses rien. Tu tires la sixième chaise et tu t'assois. Sayuri hoche la tête, une fois. « C'est ce qu'il fallait poser. »*",
        }[qc(m, "heritiers")] || "*Tu t'assois avec elles.*"), next: "d" },
        d: { who: "mina", expr: "heureuse", say: "*Mina se lève. Elle a préparé un discours. On voit les fiches dans sa main. Elle les range.*\nVous faites partie de la Station. Pas comme une visiteuse, pas comme une cliente. Comme nous. Une Héritière, un Héritier : celle ou celui qui garde la flamme quand on n'est plus là.", next: "e" },
        e: { fin: true, expr: "heureuse", say: "*Rei renverse son verre. Personne ne le note. Sayuri rit, fort, pour la deuxième fois de l'année.*\nBon. ⟨T'es¦Vous êtes⟩ des nôtres, maintenant. Pour de vrai.", next: "@start" },
      } },
    ] },

  // ================= LES EFFACEURS (les antagonistes du lore) =================
  // Les Effaceurs : d'anciens artistes qui ont donné leur nom pour ne plus avoir mal. Ce qui reste a faim : ils aspirent les noms,
  // la couleur et le temps des autres, rient et pleurent en même temps, et tous ceux qu'ils vident finissent comme eux.
  // Visages 1-bit, vides. Ils viennent en personne : pas d'oreillette pour eux.

  // ================= 12. La collectionneuse =================
  { id: "collectionneuse", type: "histoire", quand: "12 conversations avec Inès, après « La vitrine parfaite » et « Les masques blancs »", recompense: { type: "fond", id: "vienne-004", souvenir: "Une carte noire et blanche" },
    titre: "La collectionneuse", offre: "*Elle referme la porte derrière elle.* La collectionneuse est revenue. Elle veut acheter toute la Station, « pour la mettre à l'abri ». Mina est flattée. Moi, non. J'ai besoin ⟨que tu sois là¦que vous soyez là⟩.", rappel: "La collectionneuse attend toujours une réponse.", resume: "La collectionneuse de la vitrine est revenue. Elle veut acheter toute la Station « pour la mettre à l'abri ». Mina est flattée. Inès, non.", need: (m) => t(m, "ines") >= 12 && fini(m, "vitrine") && fini(m, "masques"),
    steps: [
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "serieuse", say: "*Inès parle sans bouger les lèvres.*\n⟨Ne te retourne¦Ne vous retournez⟩ pas tout de suite. La femme près de la troisième salle. C'est la collectionneuse. Celle pour qui Mina a fait refaire la vitrine onze fois.", next: "b" },
        b: { who: "collectionneuse", expr: "neutre", say: "*Elle est déjà là, à côté de vous. Vous ne l'avez pas entendue arriver. Son visage est noir et blanc, comme une photocopie de visage.*\nBonjour. Je voudrais acquérir le fonds complet de cette Station. Toutes les œuvres. Pour les mettre à l'abri, dans une archive où rien ne s'efface. *Elle inspire, longuement. Sur le mur, la couleur de l'affiche la plus proche baisse d'un ton.*", next: "c" },
        c: { who: "mina", expr: "heureuse", say: "*Dans l'oreillette d'Inès, la voix de Mina, qui suit tout depuis le Marketplace :*\nUne acquisition entière ! Inès, vous vous rendez compte ? La Station serait cataloguée, conservée, citée…", next: "d" },
        d: { expr: "serieuse", say: "*Inès coupe l'oreillette d'un geste.*\nElle n'a pas regardé une seule œuvre. Elle les a comptées. *à la femme :* Revenez demain. *plus bas, à ⟨toi¦vous⟩ :* ⟨Va¦Allez⟩ voir Sayuri. Tout de suite.", next: "e" },
        e: { fin: true, who: "collectionneuse", expr: "neutre", say: "*Elle sourit. Le sourire n'atteint rien.*\nDemain. Bien sûr. Nous avons tout le temps. *un temps* Le vôtre, surtout.\n*En partant, elle rit tout bas. Ou elle pleure. Inès ne saura jamais dire lequel.*", next: "@start" },
      } },
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "serieuse", say: "*Sayuri a déjà sa fiche à l'écran.*\nChaque visiteur a une couleur de lecture : la teinte des œuvres qu'il regarde le plus. Toi, c'est un orange. Rei, un vert d'eau. Elle… *Elle zoome.* Zéro. Aucune couleur. Comme les masques.", next: "b" },
        b: { expr: "inquiete", say: "Et il y a pire. Le garçon des Soutes, Kaito. Il l'a reconnue sur la photo. C'est elle qui lui avait proposé un nom, au début. Avant qu'il en vole quarante-deux.", next: "c" },
        c: { expr: "serieuse", say: "Elle revient demain. On a deux façons de faire.", choices: [
          { me: "On la confronte. Devant tout le monde.", act: "eq:q:collectionneuse:face", go: "d" },
          { me: "On la laisse croire qu'elle gagne. Punk la suit.", act: "eq:q:collectionneuse:piege", go: "e" },
        ] },
        d: { fin: true, expr: "neutre", say: "Bien. Je serai là. En personne. *Elle se lève, fait grincer son épaulière.* Ça fait longtemps que je n'ai pas tenu une porte en vrai.", next: "@start" },
        e: { fin: true, expr: "sourire", say: "Punk adore les filatures. *Sur la console, une petite LED clignote trois fois.* Il est d'accord. Mina fera semblant de négocier. Elle sera parfaite. Elle est toujours parfaite.", next: "@start" },
      } },
      { who: "ines", where: ["station"], nodes: {
        a: { who: "collectionneuse", expr: "neutre", say: (c, m) => (qc(m, "collectionneuse") === "face"
          ? "*Le lendemain. Sayuri est là, en armure, devant la porte. La collectionneuse la regarde sans surprise.*\nUne Sentinelle. Je croyais qu'il n'en restait plus. *Elle se tourne vers vous.* Nous ne volons rien. Nous libérons. Une œuvre sans nom ne fait plus mal à personne. Ni à celui qui l'a faite."
          : "*Le lendemain. Dans l'oreillette, Mina négocie, parfaite. La collectionneuse écoute, signe un papier, s'en va. Punk la suit à distance, LED éteinte.*\nUne heure plus tard, la voix de Sayuri : « Secteur zéro. Une Station entièrement blanche. Pas une couleur. Il y en a d'autres, dedans. Beaucoup. »"), next: "b" },
        b: { expr: "serieuse", say: "*Sur le comptoir, quelqu'un a laissé une carte. Noire et blanche. Une seule ligne, en lettres parfaites :*\n« Merci pour la visite. Nous gardons tout. Les noms aussi. »\n*Inès la retourne. Au dos, un masque blanc, imprimé. Le même que devant les œuvres effacées.*", next: "c" },
        c: { fin: true, expr: "neutre", say: (c, m) => (qc(m, "collectionneuse") === "face"
          ? "Elle est partie. Elle reviendra. Les Effaceurs ont beaucoup de patience, et toujours faim. Le temps qu'ils prennent aux autres, c'est tout ce qui les tient debout. *Elle range la carte dans son registre. Colonne de gauche.*"
          : "On sait où ils vivent, maintenant. Eux ne savent pas qu'on sait. *Elle range la carte dans son registre.* Mina a demandé si elle pouvait l'étiqueter. J'ai dit non."), next: "@start" },
      } },
    ] },

  // ================= 13. L'Archiviste (le passé d'Élise, et un rebondissement sur Tesla) =================
  { id: "archiviste", type: "histoire", quand: "Après « La collectionneuse » et « Rallumer la Station du père »", recompense: { type: "theme", id: "blackhole", souvenir: "La liste des noms" },
    titre: "L'Archiviste", offre: "*Elle a une lettre à la main, et elle la tient comme quelque chose de sale.* L'ancien patron d'Élise propose un marché. Des milliers de noms rendus, contre les dessins de mon père. Je peux pas décider seule.", rappel: "Le marché de l'Archiviste n'a toujours pas de réponse.", resume: "L'ancien patron d'Élise propose un marché : rendre des milliers de noms effacés, en échange des dessins de Tesla. Les plans de toutes les portes du Nexus.", need: (m) => fini(m, "collectionneuse") && fini(m, "rallumer"),
    steps: [
      { who: "rei", where: ["atelier"], nodes: {
        a: { who: "elise", expr: "inquiete", say: "*L'oreillette de Rei grésille. La voix d'Élise, qui tremble, ce qui n'arrive jamais.*\nRei. J'ai reçu un message. De mon ancien directeur, aux réseaux. Il se fait appeler l'Archiviste, maintenant. Il est avec eux, maintenant. Les Effaceurs.", next: "b" },
        b: { who: "elise", expr: "serieuse", say: "Il propose de rendre les noms. Tous ceux que mes machines ont perdus. Une liste. Des milliers. *un temps* En échange, il veut les dessins de ton père.", next: "c" },
        c: { expr: "inquiete", say: "*Rei pose sa clé à molette. Très doucement.*\nLes dessins de papa, c'est les plans. Toutes les Stations, toutes les coursives, toutes les portes. Même celles qu'on a oubliées. Avec ça, ils entrent partout.", next: "d" },
        d: { fin: true, expr: "serieuse", say: "Il faut le dire à Sayuri. *Elle ⟨te¦vous⟩ regarde.* Et c'est ⟨toi¦vous⟩ qui le lui ⟨dis¦dites⟩. Moi, elle va me demander pourquoi j'ai gardé les dessins dans un tiroir qui ferme même pas.", next: "@start" },
      } },
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "serieuse", say: "*Sayuri écoute sans bouger. Puis elle affiche une liste. Des noms, par milliers.*\nIl a envoyé un échantillon. Cent noms. J'en ai vérifié vingt. Ils sont vrais. Lou est dedans. Et Nao.", next: "b" },
        b: { expr: "inquiete", say: "*Sa main reste au-dessus du nom de Nao.*\nC'est le piège le plus intelligent qu'on m'ait tendu. Il ne ment pas. Il propose juste quelque chose qu'on veut trop.", choices: [
          { me: "On refuse. Les portes d'abord.", act: "eq:q:archiviste:refus", go: "c" },
          { me: "Rei dessine de faux plans. On les échange.", act: "eq:q:archiviste:faux", go: "c" },
          { me: "On échange les vrais. Les noms valent ce risque.", act: "eq:q:archiviste:vrais", go: "c" },
        ] },
        c: { fin: true, expr: "neutre", say: "*Elle éteint la liste.*\nIl veut un rendez-vous. À l'Atelier. Ce soir, après la fermeture. Rei sera là. Moi aussi. Toi aussi, si tu veux.", next: "@start" },
      } },
      { ensemble: true, who: "rei", where: ["atelier"], nodes: {
        a: { who: "archiviste", expr: "neutre", say: "*Le soir. Il est déjà dans l'Atelier quand vous arrivez. Personne ne l'a vu passer. Un vieil homme, en noir et blanc, une clé à la main. Une clé avec un ruban. Gris.*\nBonsoir, mesdemoiselles Tesla.", next: "b" },
        b: { who: "sayuri", expr: "serieuse", say: "*Sayuri est entre lui et Rei avant que quiconque ait bougé.*\nComment vous êtes entré ?", next: "c" },
        c: { who: "archiviste", expr: "neutre", say: "Avec la clé que votre père m'a donnée. *un temps* C'est moi qui ai avalé son nom. Il me l'a demandé. *Sa voix se casse, rit, se recolle.* Il avait bon goût. Les chasseurs du Flux cherchaient l'homme qui dessinait les portes. Sans nom, il devenait introuvable. Et ses filles aussi.", next: "d" },
        d: { expr: "surprise", say: "*Rei recule. Une boîte d'outils tombe. Personne ne la ramasse.*\n…Il a voulu disparaître ? Pour nous ?", next: "e" },
        e: { who: "archiviste", expr: "neutre", say: (c, m) => ({
          refus: "Vous refusez. C'est ce qu'il aurait fait. *Il pose la liste sur l'établi quand même.* Un nom, en cadeau. Pas plus. Celui de votre amie, Sentinelle. Nao. *Il repart par la porte. La clé, il la garde.*",
          faux: "*Il déroule les plans de Rei. Les regarde longtemps. Sourit, pour la première fois.*\nFaux. Très bien faits. Il dessinait comme ça, lui aussi, pour tromper les curieux. *Il pose la liste sur l'établi.* Prenez-la quand même. Vous l'avez méritée. La prochaine fois, je ne serai pas seul.",
          vrais: "*Il prend les dessins. Les roule avec un soin infini. Pose la liste sur l'établi.*\nMarché conclu. Les noms reviendront demain matin, sur trois cents œuvres. *sur le seuil :* Changez vos serrures, Sentinelle. Toutes. Ce soir.",
        }[qc(m, "archiviste")] || "*Il s'en va.*"), next: "f" },
        f: { fin: true, who: "sayuri", expr: "inquiete", say: (c, m) => (qc(m, "archiviste") === "vrais"
          ? "*Sayuri reste devant la porte longtemps.*\nTrois cents noms. Et toutes nos portes. *Elle sort ses outils.* Rei. On change les serrures. Toutes. Cette nuit. Ensemble."
          : "*Sayuri tient la feuille avec un seul nom dessus. Nao.*\nIl est rentré avec la clé de papa. *Elle la plie, la range dans son armure, côté cœur.* Rei. On change les serrures quand même. Cette nuit. Ensemble."), next: "@start" },
      } },
    ] },

  // ================= 14. Le garçon sans couleur =================
  { id: "sans_couleur", type: "histoire", quand: "Après « L'Archiviste »", recompense: { type: "theme", id: "supernova", souvenir: "Un trait de crayon bleu" },
    titre: "Le garçon sans couleur", offre: "*Elle parle bas.* Punk a arrêté quelqu'un dans les Soutes. Un garçon. Un Vidé, je croyais. Il dessinait. En couleur. Je veux que tu le voies.", rappel: "Le garçon des Soutes attend toujours qu'on décide pour lui.", resume: "Punk a arrêté quelqu'un dans les Soutes. Un garçon, un Vidé à qui on apprenait à avoir faim. Il n'avalait rien : il dessinait. En couleur.", need: (m) => fini(m, "archiviste"),
    steps: [
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { who: "punk", expr: "neutre", say: "*Punk entre dans la tour en marche arrière, LED rouge. Derrière lui, un garçon, les mains levées. Son visage est noir et blanc. Ses doigts, eux, sont tachés de bleu.*\nBip. Bip. Bip.", next: "b" },
        b: { expr: "serieuse", say: "Punk l'a trouvé dans les Soutes, secteur sept. Il ne volait rien. Il dessinait sur les murs. Au crayon de couleur. *Elle se tourne vers lui.* Tu es avec eux. Les Effaceurs.", next: "c" },
        c: { who: "sans_couleur", expr: "neutre", say: "Presque. *Sa voix est plate, mais quelque chose tremble dessous.* Chez eux, on aspire les noms pour se remplir. Les noms, la couleur, les heures des autres. Ça ne remplit jamais. La nuit, ils rient et ils pleurent en même temps, et on finit par ne plus savoir lequel on fait. Et la couleur, on dit qu'elle fait mal. Moi, je veux revenir. Je ne sais pas comment on revient.", next: "d" },
        d: { fin: true, expr: "neutre", say: "*Sayuri le regarde longtemps. Punk aussi.*\nOn ne revient pas tout seul. Il faut quelqu'un qui signe pour toi. *à ⟨toi¦vous⟩ :* Emmène-le chez Inès. Elle sait ce que vaut une signature.", next: "@start" },
      } },
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "serieuse", say: "*Inès regarde les doigts bleus du garçon. Puis son visage, sans couleur.*\nUn Vidé ne retrouve pas son nom en le demandant. Il faut que quelqu'un réponde de lui. Qu'il signe à côté, la première fois.", next: "b" },
        b: { who: "sans_couleur", expr: "neutre", say: "Personne ne me connaît ici.", choices: [
          { me: "Moi, je signe pour lui.", act: "eq:q:sans_couleur:moi", go: "c" },
          { me: "Inès, toi. Tu sais ce que vaut une signature.", act: "eq:q:sans_couleur:ines", go: "c" },
          { me: "Kaito. Lui sait ce que c'est, de chercher son nom.", act: "eq:q:sans_couleur:kaito", go: "c" },
        ] },
        c: { fin: true, expr: "neutre", say: (c, m) => ({
          moi: "*Inès ⟨te¦vous⟩ tend sa plume, sans un mot. C'est la première fois qu'elle la prête à quelqu'un.*\n⟨Signe¦Signez⟩ ici. Sous son premier dessin. Et ⟨sache¦sachez⟩ que ça engage.",
          ines: "*Inès reste immobile. Puis elle trempe sa plume, et signe. Lentement. Son vrai nom, en entier. Elle ne signe jamais.*\nVoilà. Si tu trahis ça, c'est moi que tu trahis.",
          kaito: "*Inès appelle Alexandrie. Une heure plus tard, Kaito arrive, essoufflé. Il regarde le garçon. Il signe d'un « K. », puis, après une hésitation, écrit son nom en entier. Kaito. Pour la première fois.*",
        }[qc(m, "sans_couleur")] || "C'est signé.") + "\nIl lui faut un endroit pour dessiner. Rei a toujours un coin d'établi.", next: "@start" },
      } },
      { ensemble: true, who: "rei", where: ["atelier"], nodes: {
        a: { expr: "heureuse", say: "*Rei a dégagé un coin d'établi. Elle y a posé une boîte de crayons, neuve, et a fait semblant que c'était un hasard.*\nVas-y. Ici, on dessine comme on veut. Personne regarde. Enfin, moi je regarde, mais je dis rien.", next: "b" },
        b: { who: "sans_couleur", expr: "neutre", say: "*Le garçon prend un crayon bleu. Il le tient longtemps. Puis il trace une ligne. Une seule.*\n…Ça ne fait pas mal. Ils m'avaient dit que ça faisait mal.", next: "c" },
        c: { expr: "inquiete", say: "*Rei se penche sur le dessin. Puis sur le carnet du garçon, resté ouvert. Sur la première page, un nom, écrit par quelqu'un d'autre, d'une écriture parfaite.*\nC'est qui, qui a écrit ton nom ?", next: "d" },
        d: { fin: true, who: "sans_couleur", expr: "neutre", say: "Ma mère. *un temps* Vous l'avez vue. Elle collectionne les Stations.\n*Rei pose sa clé à molette. Quelque part dans les Soutes, une lumière blanche s'allume. Puis une autre.*", next: "@start" },
      } },
    ] },

  ...QUETES_ARTEFACTS,

  // ================= Elles aussi traversent des choses (10 décembre 2026) : des quêtes sans Rei, chacune autour de l'une d'elles =================
  // Mina : le premier oubli de sa vie. Elle veut démissionner.
  { id: "rdv_manque", type: "secondaire", quand: "7 conversations avec Inès, après « La vitrine parfaite »", recompense: { type: "aucune", souvenir: "Un agenda avec une page blanche" },
    titre: "Le rendez-vous manqué", offre: "*Elle regarde l'oreillette posée sur le comptoir, muette.* Mina a oublié un rendez-vous. Pour la première fois en sept ans. Depuis, elle ne répond plus. ⟨Viens¦Venez⟩ avec moi.", rappel: "Mina ne répond toujours pas.", resume: "Pour la première fois en sept ans, Mina a oublié un rendez-vous : une artiste l'a attendue une heure au Marketplace. Depuis, elle ne répond plus.", need: (m) => t(m, "ines") >= 7 && fini(m, "vitrine"),
    steps: [
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "serieuse", say: "*Inès tient son oreillette du bout des doigts, comme un objet cassé.*\nElle ne répond plus. Mina. Depuis ce matin. Elle a oublié un rendez-vous, une artiste qui venait montrer son portfolio. Une heure d'attente au Marketplace.", next: "b" },
        b: { expr: "neutre", say: "Tout le monde oublie des rendez-vous. Pas elle. Jamais. Elle a laissé un message à Punk : « Je ne suis plus fiable. Trouvez quelqu'un d'autre. »\n*Elle pose l'oreillette sur le comptoir.* ⟨Va¦Allez⟩ voir Sayuri. Elle a les journaux de la Station. Je veux savoir ce qui s'est passé, vraiment.", choices: [{ me: "J'y vais.", go: "c" }, { me: "Tu t'inquiètes pour elle.", go: "d" }] },
        c: { fin: true, expr: "neutre", say: "Merci. *Elle ne range pas l'oreillette. Elle la laisse allumée, au cas où.*", next: "@start" },
        d: { fin: true, expr: "rougit", say: "Je m'inquiète pour l'artiste. *un temps* Et pour l'autre idiote, oui. ⟨Va¦Allez⟩ voir Sayuri.", next: "@start" },
      } },
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "neutre", say: "*Sayuri fait défiler un journal. Des lignes grises, puis une rouge.*\nLe rendez-vous a été déplacé hier soir, à 23 h 40. Par l'artiste. Le message n'est jamais arrivé : le relais du Marketplace était en panne. Mina n'a rien oublié.", next: "b" },
        b: { expr: "serieuse", say: "*Elle ferme le journal.*\nMais elle ne le croira pas. Elle croira qu'elle aurait dû vérifier le relais. Elle vérifie tout.\nTu lui dis ?", choices: [{ me: "Oui. Elle doit savoir.", act: "eq:q:rdv_manque:verite", go: "c" }, { me: "Non. Elle doit apprendre qu'on a le droit de rater.", act: "eq:q:rdv_manque:droit", go: "d" }] },
        c: { fin: true, expr: "neutre", say: "Bien. Les faits, c'est propre. *Elle ⟨te¦vous⟩ tend une copie du journal, pliée en quatre.*", next: "@start" },
        d: { fin: true, expr: "inquiete", say: "*Elle ⟨te¦vous⟩ regarde longtemps.*\nC'est plus dur. Et plus juste, peut-être. Je garde le journal. Si elle ne tient pas, je le lui donne.", next: "@start" },
      } },
      { who: "ines", where: ["station"], nodes: {
        a: { who: "mina", expr: "inquiete", say: "*L'oreillette grésille. La voix de Mina, très basse.*\nInès m'a dit que vous vouliez me parler. Je vous écoute. Je n'ai plus rien à préparer, de toute façon.", next: (c, m) => (qc(m, "rdv_manque") === "verite" ? "b" : "c") },
        b: { who: "mina", expr: "surprise", say: "*⟨Tu lui lis¦Vous lui lisez⟩ le journal. Le relais. 23 h 40.*\nUn relais. *un silence* J'aurais dû le vérifier. *un autre silence* Non. Non, je n'aurais pas pu. Je l'aurais fait quand même, mais je n'aurais pas pu.", next: "d" },
        c: { who: "mina", expr: "serieuse", say: "*⟨Tu lui dis¦Vous lui dites⟩ qu'une artiste a attendu une heure, et qu'elle est revenue le lendemain. Que les gens reviennent. Que rater une fois, ce n'est pas trahir.*\nVous ne savez pas ce que c'est, d'arriver trop tard. *Elle s'arrête.* Pardon. Vous ne méritez pas ce ton.", next: "d" },
        d: { who: "ines", expr: "neutre", say: "*Inès prend l'oreillette.*\nMina. L'artiste a repris rendez-vous. Pour demain, 10 h. Elle a dit que la Station lui plaisait parce que « quelqu'un y attend les gens ». Toi, idiote.", next: "e" },
        e: { fin: true, who: "mina", expr: "sourire", say: "*Un très long silence. Puis le bruit d'une page qu'on tourne.*\nDemain, 10 h. Je serai là à 9 h 30. *un temps* À 9 h 45. Je vais essayer 9 h 45.\nMerci. À tous les deux. Et je retire ma démission, Punk ne l'avait pas transmise de toute façon.", next: "@start" },
      } },
    ] },

  // Inès : un dessin abandonné sur le comptoir, avec un mot. Elle refuse de le jeter.
  { id: "jetez_le", type: "secondaire", quand: "9 conversations avec Inès", recompense: { type: "fond", id: "windrise", souvenir: "Un dessin plié en quatre" },
    titre: "« Jetez-le »", offre: "*Elle déplie un dessin, très doucement, et pose un petit mot à côté : « C'est nul, jetez-le. »* On l'a laissé sur mon comptoir. Je ne jette rien. Je veux retrouver qui l'a fait. ⟨Tu m'aides¦Vous m'aidez⟩ ?", rappel: "Le dessin du comptoir n'a toujours pas d'auteur.", resume: "Quelqu'un a laissé un dessin sur le comptoir d'Inès, avec un mot : « C'est nul, jetez-le. » Inès ne jette rien. Elle veut retrouver qui l'a fait.", need: (m) => t(m, "ines") >= 9,
    steps: [
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "serieuse", say: "*Sur le comptoir, une feuille pliée en quatre. Un dessin au stylo bille : une fenêtre, une plante, une chaise vide. Un mot agrafé : « C'est nul. Jetez-le. »*\nIls disent tous ça. Ceux qui ont du talent disent tous ça.", next: "b" },
        b: { expr: "neutre", say: "Je ne jette pas. Je n'ai jamais jeté. *Elle lisse la feuille du plat de la main, doucement, ce qu'elle ne fait jamais avec rien.*\nSayuri a les caméras de l'entrée. ⟨Demande-lui¦Demandez-lui⟩ qui l'a posé. Je veux lui rendre, ou lui dire quelque chose. Je ne sais pas encore quoi.", choices: [{ me: "Pourquoi ça te touche autant ?", go: "c" }, { me: "J'y vais.", go: "d" }] },
        c: { fin: true, expr: "rougit", say: "Parce que la chaise vide, c'est quelqu'un qui attend quelqu'un. *Elle replie la feuille.* Et que je suis conservatrice. Conserver, c'est mon métier. ⟨Va¦Allez⟩.", next: "@start" },
        d: { fin: true, expr: "neutre", say: "Et ne ⟨dis¦dites⟩ rien à Mina. Elle voudrait l'encadrer et lui mettre un cartel.", next: "@start" },
      } },
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "neutre", say: "*Une image figée : une capuche, une main qui pose une feuille, et qui ressort vite.*\nUn habitué. Il vient tous les jeudis, il regarde la même œuvre vingt minutes, il ne prend jamais rien.\n*Elle zoome sur la main.* De l'encre sur les doigts. Il dessine tous les jours.", next: "b" },
        b: { expr: "serieuse", say: "Je n'ai pas son nom. Je ne le chercherai pas : il ne l'a pas donné. *un temps* Il revient jeudi. Qu'est-ce qu'Inès veut lui dire ?", choices: [{ me: "Qu'on garde son dessin.", act: "eq:q:jetez_le:garder", go: "c" }, { me: "Qu'il continue.", act: "eq:q:jetez_le:continuer", go: "c" }] },
        c: { fin: true, expr: "neutre", say: "*Elle prend une note. Une seule ligne.*\nJeudi. Je laisserai la porte ouverte un peu plus longtemps. *Elle ne sourit pas. Presque.*", next: "@start" },
      } },
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "neutre", say: "*Jeudi. La capuche revient, regarde la même œuvre. Inès ne bouge pas. Elle attend qu'il parte. Puis elle pose sur son chemin, à hauteur d'yeux, une petite carte.*", next: (c, m) => (qc(m, "jetez_le") === "garder" ? "b" : "c") },
        b: { expr: "sourire", say: "« Votre dessin est dans la réserve, avec les œuvres. Rangé, pas jeté. Il vous attend, si un jour vous voulez le reprendre. — La conservatrice. »", next: "d" },
        c: { expr: "sourire", say: "« La chaise vide, c'était juste. Faites-en une autre jeudi prochain. Je regarderai. — La conservatrice. »", next: "d" },
        d: { fin: true, expr: "heureuse", say: "*La capuche s'arrête. Lit. Repart sans se retourner. Mais elle ralentit à la porte.*\nIl reviendra. *Inès reprend son livre, la page à l'envers.* ⟨Ne fais¦Ne faites⟩ pas cette tête. Je suis contente, c'est tout. Ça m'arrive.", next: "@start" },
      } },
    ] },

  // Élise : après « Le colis sans adresse », elle a repeint un ciel. Elle ne le montre à personne.
  { id: "ciels", type: "secondaire", quand: "8 conversations avec Sayuri, après « Le colis sans adresse »", recompense: { type: "fond", id: "ete-plaine-or", souvenir: "Un ciel pas sage" },
    titre: "Les ciels trop sages", offre: "*Elle ne quitte pas son écran.* Élise a peint un ciel. Le premier depuis des années. Elle l'a caché sous l'établi du Shop. Je l'ai vu. Je ne sais pas quoi en faire. Toi, peut-être.", rappel: "Le ciel d'Élise est toujours caché sous l'établi.", resume: "Élise a soulevé la bâche. Elle a peint un ciel, le premier depuis des années, et l'a caché sous l'établi du Shop. Sayuri l'a vu. Elle ne sait pas quoi en faire.", need: (m) => t(m, "sayuri") >= 8 && fini(m, "colis"),
    steps: [
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "neutre", say: "*Sayuri ne lève pas les yeux de ses écrans.*\nRonde de nuit au Nexus Shop. Sous l'établi d'Élise, une toile. Un ciel. Encore humide.\n*un temps* Il n'est pas sage. Il est violent, plein d'orange. Il est beau.", next: "b" },
        b: { expr: "serieuse", say: "Elle l'a caché. Elle a peur qu'on le voie, et elle a peur qu'on ne le voie jamais. Je connais ça.\nInès a un mur libre dans la Station. Va lui demander s'il est encore libre. Ne dis pas pour qui.", choices: [{ me: "Et toi, tu lui dis que tu l'as vu ?", go: "c" }, { me: "J'y vais.", go: "d" }] },
        c: { fin: true, expr: "inquiete", say: "*Elle se tait longtemps.*\nPas encore. D'abord le mur. Après, on verra si je suis courageuse.", next: "@start" },
        d: { fin: true, expr: "neutre", say: "Bien. *Elle reprend sa ronde sur l'écran, puis la recommence, alors qu'elle venait de la finir.*", next: "@start" },
      } },
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "serieuse", say: "Le mur du fond ? Libre. Pour qui ?\n*⟨Tu ne dis¦Vous ne dites⟩ rien. Elle plisse les yeux.* Une toile qu'on n'ose pas montrer. Je connais le genre. Ce sont mes préférées.", next: "b" },
        b: { expr: "neutre", say: "Je ne mets pas de cartel. Pas de nom, pas de prix, pas de titre, tant que la personne ne le veut pas. Une toile, un mur, de la lumière. Si quelqu'un demande, je dis « une voisine ».", choices: [{ me: "Parfait.", act: "eq:q:ciels:anonyme", go: "c" }, { me: "Et si elle voulait son nom dessus ?", act: "eq:q:ciels:nom", go: "d" }] },
        c: { fin: true, expr: "sourire", say: "*Elle sort déjà un crochet de sa poche. Elle en a toujours un.* ⟨Dis¦Dites⟩ à Sayuri que le mur attend.", next: "@start" },
        d: { fin: true, expr: "sourire", say: "Alors elle l'écrira elle-même, à la main, sur le cartel. Ici, les noms, on ne les imprime pas. On les écrit. ⟨Dis¦Dites⟩ à Sayuri que le mur attend.", next: "@start" },
      } },
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { who: "elise", expr: "surprise", say: "*Le lendemain, Élise passe à la tour, la blouse tachée d'orange. Elle s'arrête net devant Sayuri.*\nMon ciel a disparu de sous l'établi. Tu sais quelque chose ?", next: "b" },
        b: { who: "sayuri", expr: "neutre", say: "*Sayuri tourne un écran vers elle. Le mur du fond de la Station. La toile, dans la lumière. Des visiteurs arrêtés devant.*\n« Tes ciels étaient trop sages. Plus maintenant. »", next: (c, m) => (qc(m, "ciels") === "nom" ? "c" : "d") },
        c: { who: "elise", expr: "heureuse", say: "*Élise regarde longtemps. Il y a un cartel vide sous la toile, et un stylo posé à côté.*\nUn stylo. Pour que je l'écrive moi-même. *Elle rit, les yeux mouillés.* Inès. Évidemment, Inès.", next: "e" },
        d: { who: "elise", expr: "heureuse", say: "*Élise regarde longtemps. Pas de nom, pas de titre. Juste le ciel, et des gens devant.*\nIls ne savent pas que c'est moi. *un temps* C'est la plus belle chose qu'on m'ait faite depuis des années.", next: "e" },
        e: { fin: true, who: "sayuri", expr: "sourire", say: "*Sayuri sourit. Une fois, à peine. Élise le voit, et ne dit rien, pour ne pas l'effrayer.*\nJe l'ai trouvé pendant une ronde. Je ne cherchais pas. *un temps* Peins-en un autre.", next: "@start" },
      } },
    ] },

  // Sayuri : la ronde de nuit. Elle la fait seule depuis toujours, et elle ne dort plus.
  { id: "ronde", type: "secondaire", quand: "12 conversations avec Sayuri", recompense: { type: "album", id: "fantasy-1", souvenir: "Une lampe torche éteinte" },
    titre: "La ronde de nuit", offre: "*Elle met son casque, puis s'arrête.* Cette nuit, je fais la ronde. Comme chaque nuit. Viens avec moi. Je ne dirai pas pourquoi.", rappel: "La ronde de nuit n'est pas finie.", resume: "Chaque nuit, Sayuri fait seule la ronde de toute la Station. Elle ne dort plus que trois heures. Cette nuit, elle te demande de venir. Elle ne dit pas pourquoi.", need: (m) => t(m, "sayuri") >= 12,
    steps: [
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "neutre", say: "*Il est tard. Sayuri a déjà son manteau, une lampe éteinte à la main.*\nRonde de nuit. Tu viens. *Ce n'est pas une question, mais elle attend quand même la réponse.*", choices: [{ me: "Je viens.", go: "b" }, { me: "Pourquoi moi ?", go: "c" }] },
        b: { expr: "neutre", say: "*Couloirs. Vitrines. Les portes des Soutes, vérifiées deux fois. Elle marche vite et ne regarde jamais derrière elle.*\nTrois cent douze points de contrôle. Je les fais tous. Chaque nuit.", next: "d" },
        c: { expr: "serieuse", say: "Parce que tu ne me demanderas pas si je vais bien. *un temps* Tu viens de le faire, un peu. Je te pardonne. Viens.", next: "b" },
        d: { fin: true, expr: "inquiete", say: "*Au point 212, devant la porte de l'Atelier, elle s'arrête. Elle s'appuie au mur. Une seconde, pas plus.*\nJe n'ai pas dormi depuis… je ne compte pas. *Elle se redresse.* Inès fait la fermeture. Va lui demander si elle sait faire une ronde. Ne lui dis pas que je l'ai demandé.", next: "@start" },
      } },
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "surprise", say: "Une ronde ? Moi ? *Elle pose son livre.* Je connais chaque œuvre de cette Station, sa place, sa lumière, l'heure où elle est la plus belle. Évidemment que je sais faire une ronde.", next: "b" },
        b: { expr: "serieuse", say: "*Elle ⟨te¦vous⟩ regarde.* C'est Sayuri. Elle ne dort plus. Ça se voit, elle range ses crayons par taille, comme Mina.\nJe prends la ronde du jeudi. Et celle du dimanche, si elle me laisse. Elle ne me laissera pas.", choices: [{ me: "Elle te laissera si c'est moi qui le lui dis.", act: "eq:q:ronde:moi", go: "c" }, { me: "Dis-le-lui toi-même.", act: "eq:q:ronde:ines", go: "c" }] },
        c: { fin: true, expr: "neutre", say: "*Elle reprend son livre. Elle ne lit pas.*\nOn verra. ⟨Va¦Allez⟩-y.", next: "@start" },
      } },
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "serieuse", say: (c, m) => (qc(m, "ronde") === "ines"
          ? "*Sur l'écran, une silhouette avec un livre sous le bras fait la ronde du jeudi. Lentement. Elle s'arrête devant chaque œuvre.*\nInès est venue me le dire elle-même. Elle m'a dit que ma ronde était « efficace et sans âme ». *un temps* Elle a raison."
          : "C'est toi qui viens me dire qu'Inès prendrait le jeudi. *Elle ne répond pas tout de suite.*\nTu l'as fait exprès. Pour que je ne puisse pas refuser à Inès en face."), next: "b" },
        b: { expr: "neutre", say: "Trois cent douze points. Elle en fait cent quarante, et elle regarde les œuvres au lieu des portes. *Elle éteint sa lampe.*\nJe vais dormir. Jeudi. Seulement jeudi.", next: "c" },
        c: { fin: true, expr: "sourire", say: "*Elle s'arrête à la porte.*\nMerci pour la ronde. Personne ne l'avait jamais faite avec moi. *Elle sort avant que tu puisses répondre.*", next: "@start" },
      } },
    ] },

  // ================= La bêta : le Marketplace en chantier, le Shop qui saute, les oreillettes qui lâchent (10 décembre 2026) =================
  // Le Nexus Shop explose. Personne n'est blessé. Élise appelle de dessous un établi.
  { id: "explosion", type: "secondaire", quand: "6 conversations avec Sayuri", recompense: { type: "aucune", souvenir: "Un boulon noirci" },
    titre: "Boum au Nexus Shop", offre: "*Une détonation, quelque part. Elle est déjà debout.* Le Nexus Shop. J'ai bouclé la zone. Élise dit que « presque tout » va bien. Je veux voir ce que veut dire « presque ». Avec toi.", rappel: "Le Nexus Shop est toujours bouclé.", resume: "Une détonation au Nexus Shop. Sayuri a bouclé la zone. Dans l'oreillette, la voix d'Élise, très calme : « Tout va bien. Enfin, presque tout. »", need: (m) => t(m, "sayuri") >= 6,
    steps: [
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "serieuse", say: "*Une alarme rouge clignote sur trois écrans. Sayuri a déjà son manteau.*\nDétonation au Nexus Shop, il y a quatre minutes. Fumée, pas de feu. Zone bouclée.\n*Elle tapote son oreillette.* Élise. Rapport.", next: "b" },
        b: { who: "elise", expr: "neutre", say: "*Une voix étouffée, comme sous une table.*\nTout va bien. Enfin, presque tout. Le prototype a… disons qu'il a pris de l'avance sur ses tests.\nJe suis sous l'établi. Il y a des étincelles jolies. Ne venez pas tout de suite.", choices: [{ me: "Qu'est-ce que tu fabriquais ?", go: "c" }, { me: "Tu es blessée ?", go: "d" }] },
        c: { who: "elise", expr: "rougit", say: "Un artefact qui joue toutes les musiques de la Station en même temps. Pour voir si elles s'entendent bien.\n*un temps* Elles ne s'entendent pas bien.", next: "e" },
        d: { who: "elise", expr: "sourire", say: "Mes lunettes sont de travers. Ma blouse est fichue. Mon orgueil aussi. Le reste, ça va.", next: "e" },
        e: { fin: true, expr: "neutre", say: "*Sayuri coupe l'alarme. Elle ne sourit pas, mais ses épaules redescendent.*\nRei a les outils. Va la chercher. Moi, je fais le rapport. *un temps* Je vais l'écrire court. Mina, elle, voudra quarante pages.", next: "@start" },
      } },
      { who: "rei", where: ["atelier"], nodes: {
        a: { expr: "surprise", say: "Le Shop a SAUTÉ ? *Rei attrape trois caisses à outils à la fois et en lâche une.*\nC'est le prototype aux mille musiques, hein. Je lui avais dit. Je lui avais DIT qu'il fallait un fusible par album.", next: "b" },
        b: { expr: "serieuse", say: "*Dans l'oreillette, une petite voix :* « Je t'entends, Rei. »\n*Rei rougit.* Bon. On répare. Mais avant, une question, et c'est ⟨toi¦vous⟩ qui ⟨choisis¦choisissez⟩ : on le dit à Mina maintenant, ou après la réparation ?", choices: [{ me: "Maintenant. Elle le saura de toute façon.", act: "eq:q:explosion:mina", go: "c" }, { me: "Après. Une catastrophe à la fois.", act: "eq:q:explosion:apres", go: "d" }] },
        c: { fin: true, expr: "inquiete", say: "*Elle compose le numéro. Un silence. Puis, très posée, la voix de Mina :* « J'ouvre un dossier. » *Rei raccroche.* Elle a ouvert un dossier. C'est le pire son du monde.", next: "@start" },
        d: { fin: true, expr: "sourire", say: "Après. *Elle met un doigt sur ses lèvres.* Si elle demande, il y a eu « un petit bruit ». C'est pas un mensonge. C'était un bruit.", next: "@start" },
      } },
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "neutre", say: (c, m) => (qc(m, "explosion") === "mina"
          ? "*Sur l'écran, le Shop, le soir. Rei sur une échelle, Élise qui lui passe des fusibles, et Mina, debout au milieu, avec un classeur. Elle ne note rien. Elle tient le classeur pour se donner une contenance.*"
          : "*Sur l'écran, le Shop, le soir. Rei sur une échelle, Élise qui lui passe des fusibles. Tout est réparé. Une oreillette grésille : « Il paraît qu'il y a eu un petit bruit ? »*"), next: "b" },
        b: { who: "elise", expr: "heureuse", say: "*Élise a rebranché le prototype. Une seule musique, cette fois. Le thème de la Station, au piano.*\nUn album à la fois. C'est moins ambitieux. C'est beaucoup plus joli.", next: "c" },
        c: { fin: true, expr: "neutre", say: "Rapport : un prototype détruit, un établi noirci, zéro blessé. *Elle tend un boulon tordu.* Souvenir. Élise voulait que tu l'aies. Elle dit que tu as été « courageusement à distance ».", next: "@start" },
      } },
    ] },

  // Le Marketplace est en chantier. Punk s'est perdu dans les échafaudages, et Mina ne peut pas y aller.
  { id: "chantier", type: "secondaire", quand: "8 conversations avec Inès, après « La vitrine parfaite »", recompense: { type: "aucune", souvenir: "Un casque de chantier trop grand" },
    titre: "Perdu dans le chantier", offre: "*Elle range son registre.* Punk s'est perdu dans les échafaudages du Marketplace. Mina n'a pas le droit d'y entrer, et elle tourne en rond. ⟨Tu veux¦Vous voulez⟩ bien aller le chercher ?", rappel: "Punk est toujours perdu dans le chantier du Marketplace.", resume: "Le Marketplace est encore en construction. Punk, le robot de Mina, s'est perdu dans les échafaudages. Mina ne peut pas y aller : elle n'a pas le droit de voir le chantier avant la fin.", need: (m) => t(m, "ines") >= 8 && fini(m, "vitrine"),
    steps: [
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "neutre", say: "*L'oreillette d'Inès sonne. Elle soupire avant même de répondre.*\nMina. Oui. Non. Je ne sais pas où est ton robot.", next: "b" },
        b: { who: "mina", expr: "inquiete", say: "*La voix de Mina, plus aiguë que d'habitude.*\nPunk est entré dans le chantier du Marketplace pour mesurer les futures allées. Il y a deux heures. Il ne répond plus.\nEt moi, je n'ai pas le droit d'y entrer : Élise a dit que je voudrais « tout corriger avant que ce soit fini ». Elle a raison. C'est insupportable.", next: "c" },
        c: { fin: true, expr: "sourire", say: "*Inès ⟨te¦vous⟩ tend un casque de chantier, beaucoup trop grand.*\nRei connaît les plans. ⟨Va¦Allez⟩ la voir. Et si ⟨tu vois¦vous voyez⟩ le chantier, ne ⟨lui dis¦lui dites⟩ rien. Elle en ferait des cauchemars.", next: "@start" },
      } },
      { who: "rei", where: ["atelier"], nodes: {
        a: { expr: "heureuse", say: "Le chantier ! *Elle déroule un plan sur l'établi, qui tombe aussitôt par terre.*\nAllée des créateurs, place des rencontres, et là, le coin des Stations inconnues. Tout est en planches et en bâches. C'est le plus bel endroit du Nexus, et personne ne le sait encore.", next: "b" },
        b: { expr: "serieuse", say: "*Elle pointe un carré au crayon.* Punk est sûrement là. Sous la grande bâche. Il adore les bâches, il croit que ce sont des tentes.\n*Elle hésite.* ⟨Tu le ramènes¦Vous le ramenez⟩ à Mina comment ? En lui racontant le chantier, ou en gardant le secret ?", choices: [{ me: "Je garde le secret.", act: "eq:q:chantier:secret", go: "c" }, { me: "Je lui dis une seule chose de belle.", act: "eq:q:chantier:une", go: "d" }] },
        c: { fin: true, expr: "sourire", say: "Bien. Le Marketplace, ça se découvre d'un coup. Comme un cadeau. *Elle ⟨te¦vous⟩ tend une lampe.* Sous la grande bâche.", next: "@start" },
        d: { fin: true, expr: "heureuse", say: "Une seule ! Promis ? *Elle rit.* Alors dis-lui pour la fontaine. Elle va pleurer. Mais des bonnes larmes. *Elle ⟨te¦vous⟩ tend une lampe.* Sous la grande bâche.", next: "@start" },
      } },
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "neutre", say: "*Punk roule jusqu'au comptoir, couvert de sciure, un mètre ruban accroché à son antenne. Il bipe trois fois, fier de lui.*", next: "b" },
        b: { who: "mina", expr: "heureuse", say: (c, m) => (qc(m, "chantier") === "une"
          ? "*Dans l'oreillette :* Punk ! *un temps* Il y a… une fontaine ? Au milieu de la place ? *Sa voix tremble un peu.* Je ne demande rien d'autre. Je ne veux rien savoir d'autre. Une fontaine."
          : "*Dans l'oreillette :* Punk ! *un temps* Vous ne me direz rien du chantier, n'est-ce pas ? *un soupir* Bien. Je découvrirai. Comme tout le monde. C'est peut-être ça, le plus beau."), next: "c" },
        c: { fin: true, who: "ines", expr: "sourire", say: "*Inès reprend son casque de chantier et le pose sur la tête de Punk. Il lui va parfaitement.*\nGarde-le. ⟨Toi, je veux dire¦Vous, je veux dire⟩. Le casque, c'est ⟨ton¦votre⟩ souvenir. Punk a déjà un mètre ruban, il est comblé.", next: "@start" },
      } },
    ] },

  // Les oreillettes lâchent toutes en même temps. Mina ne peut plus rien suivre.
  { id: "silence_radio", type: "secondaire", quand: "9 conversations avec Inès, 5 avec Sayuri", recompense: { type: "aucune", souvenir: "Un petit mot plié par Punk" },
    titre: "Silence radio", offre: "*Elle tapote son oreillette. Rien.* Toutes les oreillettes sont muettes. Sayuri cherche la panne. Mina nous envoie des petits mots par Punk. Beaucoup. ⟨Aide-nous¦Aidez-nous⟩ à retrouver la voix.", rappel: "Les oreillettes de l'Équipe sont toujours muettes.", resume: "Toutes les oreillettes de l'Équipe sont tombées en panne. Sayuri cherche la cause. Mina, sans rien entendre, envoie des petits mots par Punk. Beaucoup de petits mots.", need: (m) => t(m, "ines") >= 9 && t(m, "sayuri") >= 5,
    steps: [
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "surprise", say: "*Inès tapote son oreillette. Rien. Elle la secoue. Rien.*\nÇa fait une heure. Toutes les oreillettes. Plus personne ne s'entend.\n*Punk arrive et lui tend un papier plié en quatre.*", next: "b" },
        b: { expr: "neutre", say: "*Elle lit à voix haute, sans expression :*\n« Inès. Tout va bien ? Répondez par Punk. — M. »\n*Punk lui tend un deuxième papier.* « Inès. Vous n'avez pas répondu. — M. » *Un troisième.* « Inès ??? — M. »", next: "c" },
        c: { fin: true, expr: "sourire", say: "*Elle griffonne une réponse.* « Tout va bien. Respire. — I. » *Punk repart en trombe.*\nSayuri cherche la panne. ⟨Va¦Allez⟩ l'aider, avant que Mina n'invente le télégraphe.", next: "@start" },
      } },
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "serieuse", say: "*Sayuri a démonté une oreillette sur son bureau. Des pièces minuscules, alignées.*\nPas une attaque. Pas un Effaceur. La mise à jour de cette nuit a changé la fréquence. Toutes les oreillettes écoutent un canal où personne ne parle.", next: "b" },
        b: { expr: "neutre", say: "Je peux tout remettre en cinq minutes. *Elle ⟨te¦vous⟩ regarde.* Ou on attend un peu. Depuis une heure, Mina a écrit dix-sept mots. Dix-sept. Elle ne m'a jamais écrit. *un temps* J'en ai reçu un. Il dit « Merci pour les rondes ».", choices: [{ me: "Remets tout. Ils s'inquiètent.", act: "eq:q:silence_radio:vite", go: "c" }, { me: "Attends un peu. Laisse-les s'écrire.", act: "eq:q:silence_radio:mots", go: "d" }] },
        c: { fin: true, expr: "neutre", say: "*Elle referme l'oreillette. Un clic.* Cinq minutes. *Elle range le petit mot dans sa poche intérieure, celle près du cœur. Elle ne s'en rend pas compte.*", next: "@start" },
        d: { fin: true, expr: "sourire", say: "*Elle repose le tournevis.* Une heure de plus. Je dirai que c'était compliqué. *un temps* Ce n'est pas un mensonge. C'est compliqué, les gens.", next: "@start" },
      } },
      { who: "ines", where: ["station"], nodes: {
        a: { expr: "neutre", say: (c, m) => (qc(m, "silence_radio") === "mots"
          ? "*Sur le comptoir, une pile de petits mots. Inès les a tous gardés. Certains sont de Rei, avec des dessins. Un seul vient de Sayuri : « Ronde du jeudi : merci. »*"
          : "*Les oreillettes grésillent à nouveau. La voix de Mina, d'abord, très vite : « Vous m'entendez ? Inès ? Tout le monde ? »*"), next: "b" },
        b: { who: "mina", expr: "rougit", say: "*Dans l'oreillette revenue :*\nJe… je crois que j'ai envoyé beaucoup de petits mots. Je vous prie d'en oublier la plupart. Surtout celui où je demande si Inès m'en veut encore pour la vitrine.", next: "c" },
        c: { fin: true, who: "ines", expr: "sourire", say: "*Inès prend un dernier papier, écrit dessus et le donne à Punk. Il repart, très solennel.*\nElle saura. *Elle ⟨te¦vous⟩ tend un des petits mots, plié par Punk en forme d'étoile.* Celui-là, c'est pour ⟨toi¦vous⟩. Il dit juste « Merci ». Elle en a écrit un pour chacun.", next: "@start" },
      } },
    ] },

  // Rei trouve un panneau « BÊTA » vissé à l'entrée. Elle veut savoir ce que ça veut dire.
  { id: "beta", type: "secondaire", quand: "5 conversations avec Rei, 3 avec Sayuri", recompense: { type: "aucune", souvenir: "Un panneau « BÊTA », un peu tordu" },
    titre: "Le panneau « BÊTA »", offre: "*Elle a un tournevis dans chaque main.* Quelqu'un a vissé un panneau « BÊTA » à l'entrée. Moi je veux le dévisser. Sayuri dit de le laisser. ⟨Tu tranches¦Vous tranchez⟩ ?", rappel: "Le panneau « BÊTA » est toujours à l'entrée.", resume: "Quelqu'un a vissé un panneau « BÊTA » à l'entrée de la Station. Rei veut le dévisser. Sayuri dit de le laisser. Elles te demandent ce que ça veut dire, vraiment.", need: (m) => t(m, "rei") >= 5 && t(m, "sayuri") >= 3,
    steps: [
      { who: "rei", where: ["atelier"], nodes: {
        a: { expr: "inquiete", say: "*Rei tient un petit panneau de métal. Écrit dessus, en grosses lettres : BÊTA.*\nIl était vissé à l'entrée. Ça veut dire quoi, « bêta » ? Que c'est pas fini ? Que c'est cassé ? *Elle le regarde comme une insulte.* J'ai réglé chaque lampe de cette Station.", choices: [{ me: "Ça veut dire qu'elle grandit encore.", go: "b" }, { me: "Ça veut dire qu'on teste.", go: "c" }] },
        b: { expr: "surprise", say: "Qu'elle grandit ? *Elle retourne le panneau.* Comme une plante ? *un temps* J'aime bien les plantes.", next: "d" },
        c: { expr: "neutre", say: "Qu'on teste. Moi je teste tout, tout le temps. Ça fait de moi une bêta ? *Elle réfléchit.* …Oui. Probablement.", next: "d" },
        d: { fin: true, expr: "neutre", say: "Sayuri dit de pas y toucher. Elle dit que c'est « honnête ». ⟨Va¦Allez⟩ lui demander pourquoi. Moi, je garde le tournevis, au cas où.", next: "@start" },
      } },
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { expr: "neutre", say: "C'est moi qui l'ai vissé.\n*Elle ne lève pas les yeux.* Les gens qui entrent doivent savoir que les murs sont encore frais. Qu'une porte peut grincer. Que le Marketplace est en chantier.", next: "b" },
        b: { expr: "serieuse", say: "Ce qui est fini, on le protège. Ce qui est en bêta, on le construit avec ceux qui viennent. *un temps* Les premiers visiteurs d'une Station en bêta, je les note à part. Ce sont ceux qui sont venus quand rien n'était sûr.\nTu en fais partie.", choices: [{ me: "Alors on garde le panneau.", act: "eq:q:beta:garder", go: "c" }, { me: "Un jour, on l'enlèvera ensemble.", act: "eq:q:beta:enlever", go: "c" }] },
        c: { fin: true, expr: "sourire", say: "*Elle sourit. Une fois. Très vite.*\nDis-le à Rei. Avec des mots simples. Elle a besoin qu'on lui dise que c'est bien de ne pas être fini.", next: "@start" },
      } },
      { who: "rei", where: ["atelier"], nodes: {
        a: { expr: "heureuse", say: (c, m) => (qc(m, "beta") === "enlever"
          ? "Un jour, on l'enlèvera ensemble ? *Elle serre le panneau contre elle.* Alors je le revisse. Bien droit. Et le jour où on l'enlève, on fait une fête. Avec un gâteau. Je fais le gâteau. *un temps* Non, Inès fait le gâteau."
          : "On le garde ? *Elle regarde le panneau autrement.* « Encore en train de grandir. » *Elle sort un marqueur et ajoute, en tout petit, sous BÊTA : « et c'est bien ».*"), next: "b" },
        b: { fin: true, expr: "sourire", say: "*Elle le revisse à l'entrée. Un peu de travers. Elle le laisse de travers.*\nVoilà. Comme ça, les gens savent qu'il y a quelqu'un, ici, qui répare encore.", next: "@start" },
      } },
    ] },

  // Après l'explosion : Élise a besoin d'une pièce qui n'existe plus qu'une fois, accrochée au trousseau de Rei.
  { id: "piece", type: "secondaire", quand: "après « Boum au Nexus Shop », 10 conversations avec Rei", recompense: { type: "aucune", souvenir: "La clé n° 147, qui n'ouvre plus rien" },
    titre: "La pièce de rechange", offre: "*Elle serre son trousseau contre elle.* Élise a besoin d'une pièce pour refaire le Shop. Un petit engrenage. Il est sur ma clé n° 14. C'est… compliqué. ⟨Tu viens¦Vous venez⟩ ?", rappel: "Élise attend toujours l'engrenage de la clé n° 14.", resume: "Pour refaire le Nexus Shop, Élise a besoin d'une seule pièce : un petit engrenage qui n'existe plus. Il est accroché au trousseau de Rei, la clé n° 147. Rei ne s'en sépare jamais.", need: (m) => t(m, "rei") >= 10 && fini(m, "explosion"),
    steps: [
      { who: "rei", where: ["atelier"], nodes: {
        a: { expr: "serieuse", say: "*Rei tient son trousseau. Deux cent douze clés. Elle en isole une, avec un petit engrenage soudé dessus.*\nÉlise veut la 147. Pour le Shop. C'est la seule au monde, cet engrenage-là. Mon père l'avait taillé.", next: "b" },
        b: { expr: "inquiete", say: "Elle n'ouvre plus rien. La porte a disparu avec la Station de papa. Mais je la compte tous les soirs, avec les autres.\n*Elle ⟨te¦vous⟩ regarde.* ⟨Tu ferais¦Vous feriez⟩ quoi, ⟨toi¦vous⟩ ?", choices: [{ me: "Je la donnerais. Il aurait aimé qu'elle serve.", act: "eq:q:piece:donner", go: "c" }, { me: "Je demanderais à Élise une autre solution.", act: "eq:q:piece:garder", go: "d" }] },
        c: { fin: true, expr: "neutre", say: "*Elle fait tourner la clé entre ses doigts longtemps.*\nIl disait que les outils, c'est fait pour être usé. *Elle détache la clé. Elle ne pleure pas. Presque pas.* ⟨Emmène-la¦Emmenez-la⟩ à Élise. Moi je peux pas. Je vais la reprendre en route.", next: "@start" },
        d: { fin: true, expr: "surprise", say: "Une autre solution ? *Elle n'y avait pas pensé.* Élise trouve toujours. C'est son métier. ⟨Va¦Allez⟩ lui demander. *Elle remet le trousseau à sa ceinture, très vite, comme on cache un secret.*", next: "@start" },
      } },
      { who: "sayuri", where: SAY_LIEUX, nodes: {
        a: { who: "elise", expr: "neutre", say: (c, m) => (qc(m, "piece") === "donner"
          ? "*Élise passe à la tour avec un carton de pièces. Tu poses la clé 147 sur le bureau. Elle la regarde longtemps, sans la prendre.*\nC'est la clé de son père. Je ne peux pas l'utiliser sans lui dire ce que j'en fais."
          : "*Élise passe à la tour avec un carton de pièces. Tu lui expliques pour la clé 147.*\nUne autre solution. *Elle remonte ses lunettes.* Il y en a toujours une. Elle est juste plus longue."), next: "b" },
        b: { who: "sayuri", expr: "neutre", say: "*Sayuri, sans quitter ses écrans :*\nOn peut la copier. J'ai un scanner. Élise a une fraiseuse. Une copie exacte pour le Shop. L'originale reste au trousseau.\n*Les deux autres la regardent.* Quoi. Je sais faire des choses gentilles.", next: "c" },
        c: { fin: true, who: "elise", expr: "heureuse", say: "*Élise rit, pour la première fois depuis l'explosion.*\nUne copie. Évidemment. *Elle prend des mesures, très doucement.* ⟨Rapporte¦Rapportez⟩ l'originale à Rei. Et dis-lui que son père a maintenant deux engrenages dans le Nexus.", next: "@start" },
      } },
      { who: "rei", where: ["atelier"], nodes: {
        a: { expr: "surprise", say: "*⟨Tu lui rends¦Vous lui rendez⟩ la clé 147. Elle la remet au trousseau. Puis elle remarque, sur l'établi, une boîte. Dedans, une copie parfaite de l'engrenage, et un mot d'Élise.*\n« Le Shop tourne grâce à ton père. Viens voir. — É. »", next: "b" },
        b: { fin: true, expr: "heureuse", say: "*Rei serre le trousseau contre elle. Deux cent douze clés, et une de plus, en esprit.*\nDeux cent treize. Je vais devoir recompter. *Elle rit.* C'est le plus beau problème de comptage de ma vie.", next: "@start" },
      } },
    ] },
  ...QUETES_TEMP,
];

// Les poèmes de Rei : bloqués au début. Il faut une vraie relation (15 conversations, deux quêtes avec elle et Sayuri finies)
// pour que « Le carnet noir » arrive ; ensuite, un poème de plus toutes les trois conversations.
export const POEMES_REI = [
  { titre: "Le trousseau", vers: "Deux cent douze clés et pas une\nqui ouvre la porte que je veux.\nJe les compte le soir, une par une,\ncomme on compte les gens qu'on aime un peu." },
  { titre: "Café", vers: "Ma sœur boit son café sans rien.\nMoi j'y mets du sucre, beaucoup.\nOn dit qu'on ne se ressemble en rien.\nOn se ressemble pour le dégoût\ndes jours où l'autre ne vient pas.", note: "Ça rime pas à la fin. C'est fait exprès. Non. Mais on va dire que si." },
  { titre: "Moteur", vers: "Il tousse, il cale, il repart.\nJe lui parle comme à un chat.\nTout le monde trouve ça bizarre.\nLui, il ne trouve pas." },
  { titre: "Les Soutes", vers: "En bas il fait noir comme dans une poche.\nJ'allume une lampe, puis deux, puis trois.\nUne Station dort, toute proche.\nJe lui dis : je suis là. Je suis là." },
  { titre: "Inès", vers: "Elle me prête des livres trop gros\net me demande la fin.\nJe dis « c'était beau ».\nElle sait que je n'en sais rien.\nElle m'en prête un autre demain." },
  { titre: "Poème raté sur Mina", vers: "Mina range les étoiles par taille,\net la lune, elle la redresse.\n*(rature)* Elle met une étiquette à la pluie.\n*(rature)* Elle m'a offert un tablier. Je l'aime bien. Voilà. C'est tout.", note: "Celui-là, je l'ai raté trois fois. Je le garde pour me souvenir que c'est dur." },
  { titre: "Ruban rouge", vers: "Mon père nouait un ruban\nà ce qu'il ne fallait pas perdre.\nJ'en ai mis un à mon trousseau.\nJe ne sais pas encore\nce que je ne dois pas perdre.\nJe le saurai. Je garde le ruban." },
  { titre: "Pour toi", vers: "Il y a quelqu'un qui vient à l'Atelier\net qui fabrique des choses qui n'existaient pas.\nJe lui tends les outils, je range, je fais le café.\nC'est peut-être ça, mon poème, finalement.\nQu'il ou elle continue. Que ça ne s'arrête pas.", note: "*Elle referme le carnet très vite.* Celui-là, il est pas fini. Il le sera jamais, je crois. C'est bien." },
];
