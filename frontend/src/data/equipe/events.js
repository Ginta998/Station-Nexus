// Les events croisés : une autre de l'Équipe entre dans la bulle, quelques répliques, puis la conversation reprend (« @start »).
// host = la personne de la bulle ; where = station (Inès), atelier (Rei), securite (page Sécurité), parametres, tour.
// visiteur / createur : seulement pour l'un ou l'autre. if(ctx) : seulement si la situation s'y prête.
// Style : gestes et détails filmables, au présent, le quotidien d'abord ; le monde de l'Effacement seulement effleuré.

import { EVENTS2 } from "@/data/equipe/events2";
import { EVENTS3 } from "@/data/equipe/events3";

const EVENTS1 = [
  // ---------------- dans la Station publique (Inès) ----------------
  { id: "mina_visiteurs", titre: "Mina amène des visiteurs", host: "ines", where: ["station"], visiteur: true, nodes: {
    a: { who: "mina", expr: "heureuse", say: "*La porte s'ouvre. Mina entre la première, parfaitement mise, et s'efface pour vous laisser passer.*\n« Inès, je vous présente notre invité. Une visite complète, s'il vous plaît. Et aimable. »", next: "b" },
    b: { who: "ines", expr: "serieuse", say: "*Inès ne lève pas les yeux du registre.*\n« Je suis toujours aimable. Et il sait lire, Mina. Il n'a pas besoin d'une notice. »", next: "c" },
    c: { who: "mina", expr: "sourire", say: "*Le sourire de Mina ne bouge pas d'un millimètre.*\n« Évidemment. *à vous :* Les œuvres sont par ici. Si quoi que ce soit n'est pas parfait, c'est ma faute. Dites-le-moi. »\n*Elle repart en redressant un cadre au passage.*", next: "d" },
    d: { who: "ines", expr: "sourire", say: "*Inès referme le registre. Le coin de sa bouche bouge à peine.*\n« Les œuvres, c'est par là. Les étiquettes, c'est elle. Bienvenue. »", next: "@start" },
  } },
  { id: "rei_ampoule", titre: "L'ampoule de la salle des affiches", host: "ines", where: ["station"], nodes: {
    a: { who: "rei", expr: "neutre", say: "*Un escabeau. Rei, en haut, une ampoule entre les dents. Elle n'a pas vu qu'il y avait quelqu'un.*\n« Mmh. Mmmh mh. »", next: "b" },
    b: { who: "ines", expr: "neutre", say: "« Elle dit bonjour. »\n*Inès tend la main sans regarder. Rei y dépose un tournevis. Inès le range dans la poche de Rei.*", next: "c" },
    c: { who: "rei", expr: "heureuse", say: "*L'ampoule s'allume. Rei descend, essuie ses mains sur sa combinaison.*\n« Voilà. La salle des affiches clignotait depuis trois jours. Personne ne le remarque, mais moi je sais. »", next: "@start" },
  } },
  { id: "sayuri_ronde", titre: "La ronde de nuit", host: "ines", where: ["station"], if: (c) => c.h >= 22 || c.h < 6, nodes: {
    a: { who: "sayuri", expr: "neutre", say: "*Une silhouette rouge passe au fond de la salle. Ne s'arrête pas. Vérifie une porte, puis une autre.*", next: "b" },
    b: { who: "ines", expr: "neutre", say: "« Sayuri fait sa ronde. Elle passe ici deux fois par nuit. »\n*Elle baisse la voix.*\n« Elle ne dort pas assez. Ne lui dites pas que je l'ai dit. »", next: "c" },
    c: { who: "sayuri", expr: "sourire", say: "*De loin, sans se retourner :*\n« J'ai entendu, Inès. »", next: "@start" },
  } },
  { id: "elise_jeudi", titre: "Le thé du jeudi", host: "ines", where: ["station"], if: () => new Date().getDay() === 4, nodes: {
    a: { who: "elise", expr: "sourire", say: "*Deux tasses fument sur le comptoir. Élise en pousse une vers Inès.*\n« Jeudi. »", next: "b" },
    b: { who: "ines", expr: "rougit", say: "« Je sais quel jour nous sommes, Élise. »\n*Elle prend la tasse quand même. Thé noir, très fort.*", next: "c" },
    c: { who: "elise", expr: "heureuse", say: "*à toi, à voix basse :*\n« Elle a écrit un poème cette semaine. Elle va me dire qu'il n'est pas d'elle. »", next: "d" },
    d: { who: "ines", expr: "serieuse", say: "« Il n'est pas de moi. »\n*Elle tourne la page de son registre un peu trop vite.*", next: "@start" },
  } },
  { id: "sans_affiche", titre: "Les cadres vides", host: "ines", where: ["station"], createur: true, if: (c) => c.sansAffiche > 0, nodes: {
    a: { who: "rei", expr: "neutre", say: "*Rei passe la tête par la porte.*\n« Inès, la salle du fond, il y a des cadres vides. Je les décroche ? »", next: "b" },
    b: { who: "ines", expr: "serieuse", say: "« Surtout pas. Ce sont des œuvres sans affiche. »\n*Elle te regarde, par-dessus ses lunettes.*\n« Elles attendent qu'on leur donne un visage. »", next: "@start" },
  } },
  { id: "mina_ticket", titre: "Le ticket dans le livre", host: "ines", where: ["station"], nodes: {
    a: { who: "ines", expr: "neutre", say: "*Inès ouvre un livre de la réserve. Un ticket glisse des pages et tombe au sol.*\nElle le ramasse. Le regarde. Le remet exactement où il était.", next: "b" },
    b: { who: "ines", expr: "rougit", say: "« Mina laisse ses tickets partout. Je devrais les jeter. »\n*Elle referme le livre doucement.*\n« Je ne les jette pas. »", next: "@start" },
  } },

  // ---------------- dans l'Atelier (Rei) ----------------
  { id: "sayuri_outils", titre: "Les clés à molette", host: "rei", where: ["atelier"], nodes: {
    a: { who: "sayuri", expr: "serieuse", say: "*Sayuri entre. S'arrête. Baisse les yeux.*\nUne clé à molette au milieu de la coursive. Une autre sur la console. Une troisième dans le pot de crayons.", next: "b" },
    b: { who: "sayuri", expr: "serieuse", say: "« Rei. »", next: "c" },
    c: { who: "rei", expr: "rougit", say: "*Rei, à quatre pattes sous l'établi :*\n« Je sais. Je range. Je range ! »\n*Elle ne range pas.*", next: "d" },
    d: { who: "sayuri", expr: "sourire", say: "*Sayuri ramasse les trois clés. Les pose en ligne sur l'établi. Repart.*\nSur le pas de la porte : « Bonjour, au fait. »", next: "@start" },
  } },
  { id: "elise_artefact", titre: "Le ressort facultatif", host: "rei", where: ["atelier"], nodes: {
    a: { who: "elise", expr: "heureuse", say: "*Élise arrive avec une caisse dans les bras. Dedans, une machine pleine de petits ressorts.*\n« Rei ! J'ai fini le prototype. Il faut juste… l'installer. »", next: "b" },
    b: { who: "rei", expr: "inquiete", say: "*Rei regarde la caisse. Le plan scotché dessus. Les sept pages du plan.*\n« Élise. Pourquoi il y a un ressort marqué « facultatif » ? »", next: "c" },
    c: { who: "elise", expr: "sourire", say: "« Parce qu'il est joli. »\n*Elle pose la caisse. Une tasse de thé au jasmin apparaît à côté, comme toujours.*", next: "d" },
    d: { who: "rei", expr: "heureuse", say: "*Rei soupire. Retrousse ses manches. Sourit.*\n« Bon. Donne-moi deux heures. Et le thé. »", next: "@start" },
  } },
  { id: "mina_pieces", titre: "La boîte de Mina", host: "rei", where: ["atelier"], nodes: {
    a: { who: "mina", expr: "sourire", say: "*Mina pose sur l'établi une boîte à compartiments. Des vis, un bouton de radio, une petite hélice. Chaque pièce a son étiquette, écrite à la main.*\n« Des pièces de la Station sous-marine. Triées par diamètre. Vous me remercierez. »", next: "b" },
    b: { who: "rei", expr: "neutre", say: "*Rei prend l'hélice. La fait tourner du doigt.*\n« Tu m'as vouvoyée. »\n« Il y a quelqu'un avec nous, Rei. »", next: "c" },
    c: { who: "rei", expr: "rougit", say: "*Rei vide la boîte dans un tiroir déjà plein. Mina ferme les yeux, une seconde, très dignement.*\n*à ⟨toi¦vous⟩ :* « Elle fait ça depuis qu'on est petites. Elle range, je dérange. On s'en sort. »", next: "@start" },
  } },
  { id: "nuit_atelier", titre: "Le grincement de trois heures", host: "rei", where: ["atelier"], if: (c) => c.h < 5, nodes: {
    a: { who: "rei", expr: "neutre", say: "*Le couloir est noir. Seule la lampe de l'établi est allumée.*\nRei écoute. Au loin, un pas lourd. Un grincement métallique, à l'épaule gauche.", next: "b" },
    b: { who: "rei", expr: "sourire", say: "« C'est Sayuri. Sa ronde de trois heures. Son armure grince toujours au même endroit. »\n*Elle baisse la voix.*\n« Je pourrais la réparer. Je ne le fais pas. Comme ça, je sais qu'elle passe. »", next: "@start" },
  } },
  { id: "ines_livre", titre: "Chapitre quatre", host: "rei", where: ["atelier"], nodes: {
    a: { who: "ines", expr: "serieuse", say: "*Inès pose un livre épais sur l'établi, entre deux boulons.*\n« Chapitre quatre. Tu me le résumeras jeudi. »", next: "b" },
    b: { who: "rei", expr: "rougit", say: "« Oui, Inès. Bien sûr, Inès. »\n*Inès sort. Rei ouvre le livre. Il y a un ticket de Mina dedans, en guise de marque-page.*", next: "c" },
    c: { who: "rei", expr: "heureuse", say: "*à ⟨toi¦vous⟩ :*\n« Chapitre quatre. ⟨Tu¦Vous⟩ ⟨crois¦croyez⟩ que je peux résumer juste en lisant la première et la dernière phrase ? »", next: "@start" },
  } },
  { id: "inbox_pleine", titre: "Le tiroir qui ne ferme plus", host: "rei", where: ["atelier"], if: (c) => c.inbox >= 5, nodes: {
    a: { who: "rei", expr: "inquiete", say: "*Rei essaie de fermer un tiroir. Il résiste. Des papiers dépassent de partout.*\n« Ton Inbox, c'est ce tiroir-là. Je dis ça, je dis rien. »", next: "@start" },
  } },

  // ---------------- la page Sécurité (Sayuri) ----------------
  { id: "rei_cafe", titre: "Quatre sucres", host: "sayuri", where: ["securite", "tour"], nodes: {
    a: { who: "rei", expr: "heureuse", say: "*Deux coups à la porte. Rei entre avec une tasse fumante, la pose à côté du clavier.*\n« Café. »", next: "b" },
    b: { who: "sayuri", expr: "neutre", say: "*Sayuri boit une gorgée. Ferme les yeux une demi-seconde.*\n« Il y a quatre sucres. »", next: "c" },
    c: { who: "rei", expr: "sourire", say: "« Trois et demi. »\n*Elle repart. Sayuri finit la tasse.*", next: "@start" },
  } },
  { id: "mina_lien", titre: "Le rapport de Mina", host: "sayuri", where: ["securite", "parametres"], nodes: {
    a: { who: "mina", expr: "serieuse", say: "*Mina pose une fiche sur la console, une adresse soulignée deux fois.*\n« Un faux message circule : « Vous avez gagné une Station gratuite, donnez votre mot de passe. » J'ai rédigé un avertissement pour les visiteurs. Votre validation, Sayuri ? »", next: "b" },
    b: { who: "sayuri", expr: "neutre", say: "*Sayuri lit. Deux fois.*\n« Validé. Enlève les points d'exclamation. »\n« Il n'y en a qu'un. »\n« Enlève-le. »", next: "c" },
    c: { who: "mina", expr: "sourire", say: "*Mina l'enlève, sans un mot. Repart, le dos très droit.*", next: "d" },
    d: { who: "sayuri", expr: "sourire", say: "*à toi :*\n« Elle l'a vu avant moi. Ne le lui dis pas. Personne de chez nous ne te demandera ton mot de passe. Jamais. »", next: "@start" },
  } },
  { id: "elise_regard", titre: "La clé de données", host: "sayuri", where: ["securite"], nodes: {
    a: { who: "elise", expr: "neutre", say: "*Élise reste sur le seuil. Elle ne rentre jamais dans la salle de contrôle sans y être invitée.*\n« Sayuri. Le nouvel artefact. Je voulais que tu le vérifies avant qu'il parte. »", next: "b" },
    b: { who: "sayuri", expr: "serieuse", say: "*Sayuri la regarde longtemps. Puis tend la main.*\n« Donne. »", next: "c" },
    c: { who: "elise", expr: "sourire", say: "*Élise pose la clé de données dans sa paume. Leurs doigts ne se touchent pas.*\n« Merci. »\nElle repart. Sayuri regarde la clé un moment avant de la brancher.", next: "@start" },
  } },
  { id: "alerte_rei", titre: "Les voyants orange", host: "sayuri", where: ["securite"], if: (c) => c.max >= 2, nodes: {
    a: { who: "rei", expr: "inquiete", say: "*Rei passe la tête par la porte.*\n« Les voyants du couloir sont orange. C'est grave ? »", next: "b" },
    b: { who: "sayuri", expr: "serieuse", say: "« Quelqu'un fouille. Rien n'est sorti. »\n*Rei ne bouge pas. Sayuri lève enfin les yeux.*\n« Va créer. Je tiens. »", next: "@start" },
  } },
  { id: "tour_ines", titre: "Le dossier aligné", host: "sayuri", where: ["tour"], nodes: {
    a: { who: "ines", expr: "neutre", say: "*Inès pose un dossier sur la console. Bien droit. Aligné sur le bord.*\n« Les signalements de la semaine. Classés par gravité, puis par date. »", next: "b" },
    b: { who: "sayuri", expr: "sourire", say: "« Merci, Inès. »\n*Elle ouvre le dossier. Tout est parfait. Elle le referme.*\n« Tu aurais fait une bonne Sentinelle. »", next: "c" },
    c: { who: "ines", expr: "rougit", say: "« Je préfère les livres. Ils ne mentent pas sur leur âge. »", next: "@start" },
  } },
  // ---------------- encore (nuit du 8 décembre) ----------------
  { id: "mina_ticket_station", titre: "Le ticket de cette Station", host: "ines", where: ["station"], visiteur: true, nodes: {
    a: { who: "mina", expr: "sourire", say: "*Mina entre, l'album ouvert à une page déjà préparée : une étiquette, un cadre au crayon, vide.*\n« Inès, auriez-vous le tampon ? Il manque le ticket de cette Station. »", next: "b" },
    b: { who: "ines", expr: "neutre", say: "*Inès sort le tampon d'un tiroir et le pose sur le comptoir, sans un mot.*\nMina tamponne un ticket. Le pose dans le cadre. L'aligne avec l'ongle. Recommence.", next: "c" },
    c: { who: "mina", expr: "heureuse", say: "*à vous, en refermant l'album :* « Voilà. Cette Station est officiellement dans mon album. C'est un honneur, croyez-moi. Profitez-en. »", next: "@start" },
  } },
  { id: "rei_fuite", titre: "La fuite de la salle trois", host: "ines", where: ["station"], nodes: {
    a: { who: "rei", expr: "inquiete", say: "*Rei traverse la salle avec un seau. Une goutte tombe du plafond, à côté d'une vitrine.*\nElle pose le seau dessous. Pile au bon endroit.", next: "b" },
    b: { who: "ines", expr: "serieuse", say: "« Rei. La vitrine. »\n« Je sais. Les œuvres d'abord. » *Elle pousse la vitrine de vingt centimètres. Remonte sur son escabeau.*", next: "c" },
    c: { who: "ines", expr: "sourire", say: "*à toi :* « Elle a raison. Les œuvres d'abord. C'est la seule règle sur laquelle nous sommes toutes d'accord. »", next: "@start" },
  } },
  { id: "mina_coulisses", titre: "L'inspection refusée", host: "rei", where: ["atelier"], nodes: {
    a: { who: "mina", expr: "serieuse", say: "*Mina, à la porte vitrée de l'Atelier, un carnet à la main.*\n« Rei. Une inspection de tenue, avant les visites de la semaine. Cinq minutes. »", next: "b" },
    b: { who: "rei", expr: "neutre", say: "« Non. »\n« Je ne regarderai que la propreté. »\n« C'est l'atelier du capitaine. On n'entre pas sans y être invité. Même toi. »", next: "c" },
    c: { who: "mina", expr: "neutre", say: "*Mina glisse une petite carte sous la porte : « Inspection reportée. » Elle s'en va, impeccable.*", next: "d" },
    d: { who: "rei", expr: "sourire", say: "*à ⟨toi¦vous⟩ :* « Ici, c'est à ⟨toi.¦vous.⟩ Personne ne voit rien tant que ⟨tu¦vous⟩ ne ⟨publies¦publiez⟩ pas. Même pas Mina. Surtout pas Mina. »", next: "@start" },
  } },
  { id: "elise_nouvelle", titre: "Une petite machine qui tourne", host: "rei", where: ["atelier"], createur: true, nodes: {
    a: { who: "elise", expr: "sourire", say: "*Élise, sur le seuil, sa tasse à la main. Elle regarde l'Atelier tourner.*\n« Tout fonctionne ? Mes petites machines ne te gênent pas ? »", next: "b" },
    b: { who: "rei", expr: "heureuse", say: "« Elles tournent. J'ai juste retiré le ressort facultatif. »\n*Élise fait semblant de ne pas avoir entendu.*", next: "c" },
    c: { who: "elise", expr: "heureuse", say: "*à toi :* « Si l'une d'elles te prend du temps au lieu de t'en rendre, dis-le-moi. Je la répare. Ou je la jette. »", next: "@start" },
  } },
  { id: "ines_aa", titre: "Le bouton Aa", host: "sayuri", where: ["parametres"], nodes: {
    a: { who: "ines", expr: "neutre", say: "*Inès passe derrière Sayuri, s'arrête, se penche vers l'écran.*\n« Le texte est trop petit. Le bouton Aa, en haut. Lire ne doit jamais fatiguer. »", next: "b" },
    b: { who: "sayuri", expr: "sourire", say: "*Sayuri agrandit le texte, sans discuter.*\n« Elle a raison. Elle a toujours raison sur les lettres. »", next: "@start" },
  } },
  { id: "rei_reglage", titre: "Le voyant du compte", host: "sayuri", where: ["parametres", "securite"], nodes: {
    a: { who: "rei", expr: "neutre", say: "*Deux coups à la porte. Rei, un tournevis derrière l'oreille.*\n« Sayuri, le voyant « compte » clignote dans le couloir. C'est toi ? »", next: "b" },
    b: { who: "sayuri", expr: "serieuse", say: "« C'est quelqu'un qui a tapé trois fois le mauvais mot de passe. Le serveur ralentit. Tout va bien. »\n*Rei repart en sifflant faux.*", next: "@start" },
  } },
  { id: "mina_visiteurs_tour", titre: "Le rapport du lundi", host: "sayuri", where: ["tour"], nodes: {
    a: { who: "mina", expr: "serieuse", say: "*Mina se tient droite devant la console, son carnet ouvert.*\n« Sayuri, les chiffres de fréquentation, s'il vous plaît. Pour le rapport du lundi. »", next: "b" },
    b: { who: "sayuri", expr: "neutre", say: "*Sayuri tourne un écran vers elle, sans un mot.*\nMina lit. Note. Souligne. Ses épaules montent d'un coup, puis elle se reprend.", next: "c" },
    c: { who: "mina", expr: "heureuse", say: "« Plus que la semaine dernière. Je le note en vert. » *Elle repart, presque en courant, puis ralentit au milieu du couloir. La tenue.*\n*Sayuri, à toi :* « Elle compte chaque visiteur comme une Station sauvée. »", next: "@start" },
  } },
];
export const EVENTS = [...EVENTS1, ...EVENTS2, ...EVENTS3];
