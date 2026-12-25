// Les secrets et les events de Mina : elle est à l'accueil des Stations (avant le 25 déc. 2026, ils vivaient au Marketplace, public/equipe/histoires.js).
const fini = (m, id) => ((m.q || {})[id]) === "fin";
export const SECRETS_MINA = [
  { id: "ticket_noir", quand: "Après la quête « La vitrine parfaite »", who: "mina", titre: "Le ticket noir", need: function (m) { return fini(m, "vitrine"); },
        hookExpr: "neutre", hook: "*Elle redresse un panneau de l'accueil. Puis un deuxième. Ils étaient droits.* Après la vitrine… vous ne m'avez jamais demandé pourquoi tout doit être parfait, avec moi.", oui: "Pourquoi ?", start: "a",
        nodes: {
          a: { expr: "neutre", say: "*Elle ouvre son album, à une page où l'on ne tombe jamais en feuilletant vite.*\nTous mes tickets sont droits. Sauf celui-ci. Le noir. Il a pris l'eau. C'est le seul que je n'arrive pas à redresser.", next: "b" },
          b: { expr: "serieuse", say: "Pendant le Grand Noir, je passais les œuvres d'une Station à l'autre. À pied. Par les coursives coupées. J'avais un itinéraire, des horaires. Je les tenais. *Sa voix perd un peu sa tenue d'hôtesse.*", next: "c" },
          c: { expr: "inquiete", say: "La Station Opale, j'y suis arrivée avec deux jours de retard. Une coursive effondrée, un détour. Les lumières étaient encore allumées. Personne ne répondait. *Son pouce passe sur le ticket noir. Ne s'arrête pas.*", next: "d" },
          d: { expr: "neutre", say: "Depuis, rien n'arrive en retard. Rien ne traîne. Rien n'est de travers. *Elle referme l'album, remet l'élastique bien au centre.* Inès appelle ça du contrôle. Elle a raison. Je n'ai pas trouvé d'autre façon de ne plus arriver trop tard.", next: "e" },
          e: { expr: "sourire", say: "*Le sourire d'accueil revient, presque parfait.*\nPardon. Ce n'était pas un sujet pour une visite. Je vous montre ma sélection du jour ?", next: "@start" },
        } },
  { id: "trois", quand: "Après la quête « La Station Opale »", who: "mina", titre: "Les trois Stations", need: function (m) { return fini(m, "opale") && m.seen.ticket_noir; },
        hookExpr: "rougit", hook: "*Elle baisse la voix, ce qu'elle ne fait jamais en service.* Depuis Opale, je m'autorise des choses. Une hôtesse n'a pas de préférée. Si je vous dis les miennes, vous ne le répétez pas ? Surtout pas à Inès.", oui: "Juré.", start: "a",
        nodes: {
          a: { expr: "heureuse", say: "La première : une Station où tout est dessiné à la craie. Quand il pleut dehors, ça coule un peu. L'artiste redessine tout, chaque matin. C'est la seule Station en désordre que j'aime.", next: "b" },
          b: { expr: "sourire", say: "La deuxième : une Station sous-marine. Pas de mots, que de la musique. Je m'y assois et, pendant une heure, je ne range rien.", next: "c" },
          c: { expr: "rougit", say: "*Elle tourne une page de l'album. Une page vide, avec une seule étiquette en haut, écrite à la main.* Votre nom.", next: "d" },
          d: { expr: "heureuse", say: "La troisième n'a pas encore son ticket. Elle est en train de se construire. *Elle referme l'album, très droite.* Voilà. Ce n'est pas professionnel du tout. Oubliez.", next: null },
        } },
  { id: "course", quand: "Après la quête « L'inspection »", who: "mina", titre: "La première course", need: function (m) { return fini(m, "inspection") && m.seen.ticket_noir; },
        hookExpr: "sourire", hook: "*Mina tire de son album un ticket tout petit, jauni, le seul sans étiquette* Vous voulez voir le premier ? Le tout premier ?", oui: "Montrez-moi.", start: "a",
        nodes: {
          a: { expr: "heureuse", say: "*Un ticket minuscule, découpé dans du carton de boîte à chaussures.*\nRegardez l'écriture. « STATION 9 — LIVRÉ ». Au feutre. C'est la mienne, à onze ans.", next: "b" },
          b: { expr: "neutre", say: "« J'avais onze ans. Le Grand Noir venait de commencer. Un vieux monsieur m'a donné un rouleau de dessins et m'a dit : « Station Neuf. Ne t'arrête pas. Ne le montre à personne. » »", next: "c" },
          c: { expr: "serieuse", say: "« Les coursives étaient noires. J'ai compté mes pas pour ne pas avoir peur. Quatre mille trois cent douze. Je les ai notés, en arrivant. C'est la première liste que j'ai faite de ma vie. »", next: "d" },
          d: { expr: "sourire", say: "« La Station Neuf avait une lampe allumée. Une seule. Une dame a pris le rouleau, l'a ouvert, et s'est mise à pleurer. C'étaient ses dessins. Elle les croyait perdus. »", next: "e" },
          e: { expr: "heureuse", say: "*Elle range le petit ticket tout devant, avant tous les autres. Sans étiquette. Exprès.*\n« Quand je vous accueille, quand je redresse un cadre, quand je vérifie trois fois qu'une vitrine est prête, c'est pour elle. Pour que chaque artiste ait sa lampe allumée. »", next: null },
        } },
];
export const EVENTS_MINA = [
  { id: "ines_course", titre: "La réserve ré-étiquetée", host: "mina", where: ["station"], nodes: {
        a: { who: "ines", expr: "serieuse", say: "*L'oreillette de Mina grésille. Inès, sans bonjour :*\n« Mina. Tu as ré-étiqueté ma réserve. Par Punk. Pendant la nuit. »", next: "b" },
        b: { who: "mina", expr: "sourire", say: "« Par siècle, puis par auteur. Vous me remercierez. »\n« Les artistes rangeaient leurs carnets par couleur. C'était leur ordre. Pas le tien. Et ce n'est pas ton secteur. »", next: "c" },
        c: { who: "mina", expr: "neutre", say: "*Mina ouvre la bouche. La referme. Son sourire tient, mais il lui coûte.*\n« …Je fais remettre l'ordre des couleurs. »\n*Un temps.* « Avec des étiquettes. »", next: "d" },
        d: { who: "ines", expr: "sourire", say: "« Des petites. » *Clic.*", next: "@start" },
      } },
  { id: "sayuri_faux", titre: "Deux x", host: "mina", where: ["station"], nodes: {
        a: { who: "mina", expr: "serieuse", say: "*Mina tend une fiche imprimée à Sayuri, une adresse soulignée deux fois.*\n« Trois visiteurs ont reçu ce lien ce matin. Station Nexxus, avec deux x. J'ai préparé un message d'avertissement. J'attends votre validation. »", next: "b" },
        b: { ici: true, who: "sayuri", expr: "neutre", say: "*Sayuri lit. Hoche la tête.*\n« Validé. Enlève les trois points d'exclamation. »\n« Deux. »\n« Un. »", next: "c" },
        c: { who: "mina", expr: "sourire", say: "*à vous :* « C'est Sayuri qui m'a appris à les repérer. Les vrais liens ne vous pressent jamais. Les faux, toujours. »\n*Sayuri, en partant :* « Elle les voit avant moi, maintenant. Ne le lui dites pas. »", next: "@start" },
      } },
  { id: "rei_helice", titre: "La boîte étiquetée", host: "mina", where: ["station"], nodes: {
        a: { ici: true, who: "rei", expr: "neutre", say: "*Rei tend la main, paume ouverte.*\n« L'hélice. Tu me l'avais promise. »", next: "b" },
        b: { who: "mina", expr: "sourire", say: "*Mina lui tend une boîte. Dedans, l'hélice, trois vis et un ressort, chacun dans son compartiment, chacun étiqueté.*\n« Tri par diamètre. Vous me remercierez. »\n*Rei vide la boîte dans sa poche, d'un coup. Mina ferme les yeux une seconde.*", next: "@start" },
      } },
  { id: "mina_nuit", titre: "Les Stations la nuit", host: "mina", where: ["station"], if: function (c) { return c.h < 6; }, nodes: {
        a: { who: "mina", expr: "neutre", say: "*Mina est assise sur une caisse, l'album fermé sur les genoux. Sa veste est posée à côté d'elle, pliée. Elle ne range rien.*\n« La nuit, les Stations sont plus belles. On voit lesquelles sont encore allumées. Je les compte. »", next: "b" },
        b: { who: "mina", expr: "sourire", say: "*Elle remet sa veste, d'un geste, et redevient la guide.*\n« Pardon. Une découverte de nuit ? J'en ai une toute prête. »", next: "@start" },
      } },
  { id: "ines_vitesse", titre: "Laisse-le regarder", host: "mina", where: ["station"], nodes: {
        a: { who: "ines", expr: "serieuse", say: "*L'oreillette de Mina était restée ouverte sur le canal de l'Équipe. La voix d'Inès, sèche :*\n« Mina. Ça fait trois minutes que tu parles. Il ne t'écoute plus. Laisse-le regarder. »", next: "b" },
        b: { who: "mina", expr: "neutre", say: "« Je présentais l'itinéraire. »\n« Tu présentais trop. Un itinéraire, c'est pour toi. Une œuvre, c'est pour lui. »", next: "c" },
        c: { who: "mina", expr: "neutre", say: "*Mina referme son carnet. Ses doigts restent posés dessus, bien à plat. Elle coupe le canal.*", next: "d" },
        d: { who: "mina", expr: "sourire", say: "*à vous, plus bas :* « …Prenez votre temps. Celle qui vous attire est la bonne. *un temps* Elle a raison. Je ne le lui dirai pas. »", next: "@start" },
      } },
  { id: "elise_cherche", titre: "Celles qui ont mes outils", host: "mina", where: ["station"], nodes: {
        a: { who: "elise", expr: "neutre", say: "*Dans l'oreillette de Mina, Élise, une cuillère qui tinte dans une tasse :*\n« Lesquelles utilisent le Manuscrit ? Tu sais, toi ? »", next: "b" },
        b: { who: "mina", expr: "sourire", say: "*Mina ouvre son carnet à la bonne page, sans chercher.*\n« Quarante et une. Dont la Station du phare et celle des marionnettes. La liste est à jour depuis ce matin. »", next: "c" },
        c: { who: "elise", expr: "sourire", say: "*Un silence heureux sur la ligne.*\n« J'aime savoir qu'un de mes artefacts a aidé quelqu'un à finir quelque chose. C'est la seule statistique qui m'intéresse. »", next: "@start" },
      } },
  { id: "rei_chemin", titre: "Le chemin le plus court", host: "mina", where: ["station"], nodes: {
        a: { ici: true, who: "rei", expr: "neutre", say: "*Rei, sa caisse à outils à la main.*\n« Mina. La Station aux lanternes. Elle clignote. C'est par où, le plus court ? »", next: "b" },
        b: { who: "mina", expr: "serieuse", say: "« Coursive douze, l'ascenseur qui grince, à gauche après le distributeur cassé. Attention à la marche quatre. Six minutes. »\n*Elle lui tend un plan, déjà imprimé.*", next: "c" },
        c: { who: "mina", expr: "sourire", say: "*à vous :* « Je connais tous les chemins. Je les ai parcourus pendant le Grand Noir, et je les ai tous notés depuis. On ne se perd plus, ici. Je m'en assure. »", next: "@start" },
      } },
  { id: "bg_vesper_mkt", titre: "Toutes les Stations se ressemblent", ton: "mystere", host: "mina", where: ["station"], nodes: {
        a: { who: "collectionneuse", expr: "neutre", say: "*La bulle de Mina se fige au milieu d'un mot. Une autre voix, douce, polie, prend sa place.*\nVous cherchez encore ? Toutes ces Stations… elles se ressemblent tellement. Vous n'avez pas le temps de toutes les voir. Laissez-moi choisir pour vous. Une seule. Toujours la même. Ce sera plus reposant.", choices: [
          { me: "Non. Je veux choisir moi-même.", go: "b" },
          { me: "C'est vrai que c'est beaucoup…", go: "c" },
        ] },
        b: { who: "collectionneuse", expr: "neutre", say: "*Un sourire qui ne tient à rien.*\nComme vous voudrez. Vous perdrez votre temps. Je le ramasserai.", next: "d" },
        c: { who: "mina", expr: "serieuse", say: "*La voix de Mina revient d'un coup, très nette.*\n« Non. Ce n'est jamais trop. Une Station qu'on ne visite pas s'éteint, et c'est elle qui en profite. » *un temps* Pardon. Je vous montre trois Stations au hasard. Ce sera vous qui choisirez.", next: "d" },
        d: { who: "mina", expr: "neutre", say: "*Mina redresse sa veste. Ses mains tremblent un tout petit peu.*\nVesper. La Collectionneuse. Elle range les gens comme moi je range les étiquettes. *un temps* Allez voir une Station que vous ne connaissez pas. C'est ce qu'elle déteste le plus.", next: "@start" },
      } },
];
