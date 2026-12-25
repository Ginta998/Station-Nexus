import { EVENTS_MINA } from "@/data/equipe/mina_hist";
import { EVENTS_CAPITAINE } from "@/data/equipe/events_capitaine";
// Les events croisés : une autre de l'Équipe entre dans la bulle, quelques répliques, puis la conversation reprend (« @start »).
// host = la personne de la bulle ; where = station (Inès), atelier (Rei), securite (page Sécurité), parametres, tour.
// visiteur / createur : seulement pour l'un ou l'autre. if(ctx) : seulement si la situation s'y prête.
// Style : gestes et détails filmables, au présent, le quotidien d'abord ; le monde de l'Effacement seulement effleuré.

import { EVENTS2 } from "@/data/equipe/events2";
import { EVENTS3 } from "@/data/equipe/events3";
import { EVENTS4 } from "@/data/equipe/events4";
import { EVENTS_RATURE } from "@/data/equipe/events_rature";
import { EVENTS_PIQUES, avecLiens } from "@/data/equipe/piques";
import { EVENTS_CALENDRIER } from "@/data/equipe/calendrier";

const EVENTS1 = [
  // ---------------- dans la Station publique (Inès) ----------------
  { id: "mina_visiteurs", titre: "Mina vous envoie", host: "ines", where: ["station"], visiteur: true, nodes: {
    a: { who: "mina", expr: "heureuse", say: "*Un grésillement dans l'oreillette d'Inès. La voix de Mina, depuis l'accueil, claire comme une annonce.*\n« Inès, je vous passe quelqu'un. Une réponse complète, s'il vous plaît. Et aimable. »", next: "b" },
    b: { who: "ines", expr: "serieuse", say: "*Inès ne lève pas les yeux du registre. Elle touche son oreillette.*\n« Je suis toujours aimable. Et nos visiteurs savent lire, Mina. Pas besoin de notice. »", next: "c" },
    c: { who: "mina", expr: "sourire", say: "« Évidemment. Le cadre de gauche, dans la première salle, penche de deux degrés. Je le vois sur la caméra. »", next: "d" },
    d: { who: "ines", expr: "sourire", say: "*Inès coupe l'oreillette d'un geste. Le coin de sa bouche bouge à peine. Elle ne redresse pas le cadre.*\n« Les œuvres, c'est par là. Les remarques sur les cadres, c'est elle. Bienvenue. »", next: "@start" },
  } },
  { id: "rei_ampoule", ensemble: true, titre: "L'ampoule de la salle des affiches", host: "ines", where: ["station"], nodes: {
    a: { who: "rei", expr: "neutre", say: "*Un escabeau. Rei, en haut, une ampoule entre les dents. Elle n'a pas vu qu'il y avait quelqu'un.*\n« Mmh. Mmmh mh. »", next: "b" },
    b: { who: "ines", expr: "neutre", say: "« Elle dit bonjour. »\n*Inès tend la main sans regarder. Rei y dépose un tournevis. Inès le range dans la poche de Rei.*", next: "c" },
    c: { who: "rei", expr: "heureuse", say: "*L'ampoule s'allume. Rei descend, essuie ses mains sur sa combinaison.*\n« Voilà. La salle des affiches clignotait depuis trois jours. Personne ne le remarque, mais moi je sais. »", next: "@start" },
  } },
  { id: "sayuri_ronde", ensemble: true, titre: "La ronde de nuit", host: "ines", where: ["station"], if: (c) => c.h >= 22 || c.h < 6, nodes: {
    a: { who: "sayuri", expr: "neutre", say: "*Une silhouette rouge passe au fond de la salle. Ne s'arrête pas. Vérifie une porte, puis une autre.*", next: "b" },
    b: { who: "ines", expr: "neutre", say: "« Sayuri fait sa ronde. Elle passe ici deux fois par nuit. »\n*Elle baisse la voix.*\n« Elle ne dort pas assez. Ne lui dites pas que je l'ai dit. »", next: "c" },
    c: { who: "sayuri", expr: "sourire", say: "*De loin, sans se retourner :*\n« J'ai entendu, Inès. »", next: "@start" },
  } },
  { id: "elise_jeudi", titre: "Le thé du jeudi", host: "ines", where: ["station"], if: () => new Date().getDay() === 4, nodes: {
    a: { who: "punk", expr: "neutre", say: "*Un petit robot noir et blanc roule jusqu'au comptoir. Punk. Sur son dos, une tasse qui fume. Il s'arrête, clignote deux fois.*\n« Bip. »", next: "b" },
    b: { who: "elise", expr: "sourire", say: "*La voix d'Élise, dans l'oreillette, depuis son labo :*\n« Jeudi. Thé noir, très fort. Ce soir, chez moi, comme d'habitude. »", next: "c" },
    c: { who: "ines", expr: "rougit", say: "« Je sais quel jour nous sommes, Élise. »\n*Elle prend la tasse quand même. Punk repart en faisant un petit demi-tour très satisfait.*", next: "d" },
    d: { who: "elise", expr: "heureuse", say: "« Et apporte le poème de la semaine. Celui qui n'est pas de toi. »", next: "e" },
    e: { who: "ines", expr: "serieuse", say: "« Il n'est pas de moi. »\n*Elle tourne la page de son registre un peu trop vite.*", next: "@start" },
  } },
  { id: "sans_affiche", ensemble: true, titre: "Les cadres vides", host: "ines", where: ["station"], createur: true, if: (c) => c.sansAffiche > 0, nodes: {
    a: { who: "rei", expr: "neutre", say: "*Rei passe la tête par la porte.*\n« Inès, la salle du fond, il y a des cadres vides. Je les décroche ? »", next: "b" },
    b: { who: "ines", expr: "serieuse", say: "« Surtout pas. Ce sont des œuvres sans affiche. »\n*Elle ⟨te¦vous⟩ regarde, par-dessus ses lunettes.*\n« Elles attendent qu'on leur donne un visage. »", next: "@start" },
  } },
  { id: "mina_ticket", titre: "Le ticket dans le livre", host: "ines", where: ["station"], nodes: {
    a: { who: "ines", expr: "neutre", say: "*Inès ouvre un livre de la réserve. Un ticket glisse des pages et tombe au sol.*\nElle le ramasse. Le regarde. Le remet exactement où il était.", next: "b" },
    b: { who: "ines", expr: "rougit", say: "« Mina laisse ses tickets partout. Je devrais les jeter. »\n*Elle referme le livre doucement.*\n« Je ne les jette pas. »", next: "@start" },
  } },

  // ---------------- dans l'Atelier (Rei) ----------------
  { id: "sayuri_outils", ensemble: true, titre: "Les clés à molette", host: "rei", where: ["atelier"], nodes: {
    a: { who: "sayuri", expr: "serieuse", say: "*Sayuri entre. S'arrête. Baisse les yeux.*\nUne clé à molette au milieu de la coursive. Une autre sur la console. Une troisième dans le pot de crayons.", next: "b" },
    b: { who: "sayuri", expr: "serieuse", say: "« Rei. »", next: "c" },
    c: { who: "rei", expr: "rougit", say: "*Rei, à quatre pattes sous l'établi :*\n« Je sais. Je range. Je range ! »\n*Elle ne range pas.*", next: "d" },
    d: { who: "sayuri", expr: "sourire", say: "*Sayuri ramasse les trois clés. Les pose en ligne sur l'établi. Repart.*\nSur le pas de la porte : « Bonjour, au fait. »", next: "@start" },
  } },
  { id: "elise_artefact", titre: "Le ressort facultatif", host: "rei", where: ["atelier"], nodes: {
    a: { who: "punk", expr: "neutre", say: "*Punk entre dans l'Atelier à reculons, une caisse sanglée sur le dos. Il la dépose sur l'établi. Trois bips, très fiers.*", next: "b" },
    b: { who: "elise", expr: "heureuse", say: "*Dans l'oreillette de Rei, la voix d'Élise, depuis son labo :*\n« Rei ! Le prototype est arrivé ? Il faut juste… l'installer. »", next: "c" },
    c: { who: "rei", expr: "inquiete", say: "*Rei regarde la caisse. Le plan scotché dessus. Les sept pages du plan.*\n« Élise. Pourquoi il y a un ressort marqué « facultatif » ? »", next: "d" },
    d: { who: "elise", expr: "sourire", say: "« Parce qu'il est joli. »\n*On l'entend souffler sur son thé.*", next: "e" },
    e: { who: "rei", expr: "heureuse", say: "*Rei soupire. Retrousse ses manches. Sourit.*\n« Bon. Donne-moi deux heures. Et renvoie Punk avec du thé. »", next: "@start" },
  } },
  { id: "mina_pieces", titre: "La boîte de Mina", host: "rei", where: ["atelier"], nodes: {
    a: { who: "punk", expr: "neutre", say: "*Punk dépose sur l'établi une boîte à compartiments. Des vis, un bouton de radio, une petite hélice. Chaque pièce a son étiquette, écrite à la main. Un bip.*", next: "b" },
    b: { who: "mina", expr: "sourire", say: "*Dans l'oreillette, Mina, depuis l'accueil :*\n« Des pièces trouvées aux objets perdus de l'accueil. Triées par diamètre. Vous me remercierez. »", next: "c" },
    c: { who: "rei", expr: "neutre", say: "*Rei prend l'hélice. La fait tourner du doigt.*\n« Tu me vouvoies, maintenant ? »\n« Il y a quelqu'un avec vous, Rei. Je l'entends respirer. Devant les invités, je vouvoie. »", next: "d" },
    d: { who: "rei", expr: "rougit", say: "*Rei vide la boîte dans un tiroir déjà plein. On entend Mina inspirer, très dignement, à l'autre bout du vaisseau.*\n*à ⟨toi¦vous⟩ :* « Elle range, je dérange. Depuis toujours. On s'en sort. »", next: "@start" },
  } },
  { id: "nuit_atelier", titre: "Le grincement de trois heures", host: "rei", where: ["atelier"], if: (c) => c.h < 5, nodes: {
    a: { who: "rei", expr: "neutre", say: "*Le couloir est noir. Seule la lampe de l'établi est allumée.*\nRei écoute. Au loin, un pas lourd. Un grincement métallique, à l'épaule gauche.", next: "b" },
    b: { who: "rei", expr: "sourire", say: "« C'est Sayuri. Sa ronde de trois heures. Son armure grince toujours au même endroit. »\n*Elle baisse la voix.*\n« Je pourrais la réparer. Je ne le fais pas. Comme ça, je sais qu'elle passe. »", next: "@start" },
  } },
  { id: "ines_livre", titre: "Chapitre quatre", host: "rei", where: ["atelier"], nodes: {
    a: { who: "punk", expr: "neutre", say: "*Punk arrive avec un livre épais posé sur le dos, comme un toit. Il le fait glisser sur l'établi, entre deux boulons.*", next: "b" },
    b: { who: "ines", expr: "serieuse", say: "*La voix d'Inès, dans l'oreillette. Sèche.*\n« Chapitre quatre. Tu me le résumeras jeudi. »", next: "c" },
    c: { who: "rei", expr: "rougit", say: "« Oui, Inès. Bien sûr, Inès. »\n*Elle ouvre le livre. Il y a un ticket de Mina dedans, en guise de marque-page.*", next: "d" },
    d: { who: "rei", expr: "heureuse", say: "*à ⟨toi¦vous⟩ :*\n« Chapitre quatre. ⟨Tu¦Vous⟩ ⟨crois¦croyez⟩ que je peux résumer juste en lisant la première et la dernière phrase ? »", next: "@start" },
  } },
  { id: "inbox_pleine", titre: "Le tiroir qui ne ferme plus", host: "rei", where: ["atelier"], if: (c) => c.inbox >= 5, nodes: {
    a: { who: "rei", expr: "inquiete", say: "*Rei essaie de fermer un tiroir. Il résiste. Des papiers dépassent de partout.*\n« ⟨Ton¦Votre⟩ Inbox, c'est ce tiroir-là. Je dis ça, je dis rien. »", next: "@start" },
  } },

  // ---------------- la page Sécurité (Sayuri) ----------------
  { id: "rei_cafe", ensemble: true, titre: "Quatre sucres", host: "sayuri", where: ["securite", "tour"], nodes: {
    a: { who: "rei", expr: "heureuse", say: "*Deux coups à la porte. Rei entre avec une tasse fumante, la pose à côté du clavier.*\n« Café. »", next: "b" },
    b: { who: "sayuri", expr: "neutre", say: "*Sayuri boit une gorgée. Ferme les yeux une demi-seconde.*\n« Il y a quatre sucres. »", next: "c" },
    c: { who: "rei", expr: "sourire", say: "« Trois et demi. »\n*Elle repart. Sayuri finit la tasse.*", next: "@start" },
  } },
  { id: "mina_lien", titre: "Le rapport de Mina", host: "sayuri", where: ["securite", "parametres"], nodes: {
    a: { who: "mina", expr: "serieuse", say: "*Un message arrive sur la console, une adresse soulignée deux fois. Puis la voix de Mina, dans l'oreillette :*\n« Un faux message circule : « Vous avez gagné une Station gratuite, donnez votre mot de passe. » J'ai rédigé un avertissement pour les visiteurs. Votre validation, Sayuri ? »", next: "b" },
    b: { who: "sayuri", expr: "neutre", say: "*Sayuri lit. Deux fois.*\n« Validé. Enlève les points d'exclamation. »\n« Il n'y en a qu'un. »\n« Enlève-le. »", next: "c" },
    c: { who: "mina", expr: "sourire", say: "« C'est fait. » *Un clic, à l'autre bout du vaisseau. Elle a raccroché la première, ce qui ne lui ressemble pas.*", next: "d" },
    d: { who: "sayuri", expr: "sourire", say: "*à ⟨toi¦vous⟩ :*\n« Elle l'a vu avant moi. Ne le lui dis pas. Personne de chez nous ne te demandera ton mot de passe. Jamais. »", next: "@start" },
  } },
  { id: "elise_regard", titre: "La clé de données", host: "sayuri", where: ["securite"], nodes: {
    a: { who: "punk", expr: "neutre", say: "*Punk s'arrête sur le seuil de la salle de contrôle. Il n'entre jamais sans y être invité : Sayuri l'a programmé comme ça. Sur son dos, une clé de données.*", next: "b" },
    b: { who: "elise", expr: "neutre", say: "*La voix d'Élise, dans l'oreillette, très prudente :*\n« Sayuri. Le nouvel artefact. Je voulais que tu le vérifies avant qu'il parte. »", next: "c" },
    c: { who: "sayuri", expr: "serieuse", say: "*Sayuri regarde le robot longtemps. Puis tend la main.*\n« Entre, Punk. »", next: "d" },
    d: { who: "elise", expr: "sourire", say: "*Punk dépose la clé dans sa paume.*\n« Merci. »\n*Élise raccroche. Sayuri regarde la clé un moment avant de la brancher.*", next: "@start" },
  } },
  { id: "alerte_rei", ensemble: true, titre: "Les voyants orange", host: "sayuri", where: ["securite"], if: (c) => c.max >= 2, nodes: {
    a: { who: "rei", expr: "inquiete", say: "*Rei passe la tête par la porte.*\n« Les voyants du couloir sont orange. C'est grave ? »", next: "b" },
    b: { who: "sayuri", expr: "serieuse", say: "« Quelqu'un fouille. Rien n'est sorti. »\n*Rei ne bouge pas. Sayuri lève enfin les yeux.*\n« Va créer. Je tiens. »", next: "@start" },
  } },
  { id: "tour_ines", titre: "Le dossier aligné", host: "sayuri", where: ["tour"], nodes: {
    a: { who: "punk", expr: "neutre", say: "*Punk monte jusqu'à la tour avec un dossier sur le dos. Bien droit. Aligné sur le bord. Un bip.*", next: "b" },
    b: { who: "ines", expr: "neutre", say: "*Dans l'oreillette, la voix d'Inès :*\n« Les signalements de la semaine. Classés par gravité, puis par date. »", next: "c" },
    c: { who: "sayuri", expr: "sourire", say: "« Merci, Inès. »\n*Elle ouvre le dossier. Tout est parfait. Elle le referme.*\n« Tu aurais fait une bonne Sentinelle. »", next: "d" },
    d: { who: "ines", expr: "rougit", say: "« Je préfère les livres. Ils ne mentent pas sur leur âge. »", next: "@start" },
  } },
  // ---------------- encore (nuit du 8 décembre) ----------------
  { id: "mina_ticket_station", titre: "Le ticket de cette Station", host: "ines", where: ["station"], visiteur: true, nodes: {
    a: { who: "mina", expr: "sourire", say: "*Dans l'oreillette d'Inès, la voix de Mina, depuis l'accueil :*\n« Inès, quelqu'un vient de vous rejoindre. Pourriez-vous tamponner un ticket à son nom et me l'envoyer par Punk ? Il manque dans mon album. »", next: "b" },
    b: { who: "ines", expr: "neutre", say: "*Inès sort le tampon d'un tiroir, sans un mot. Tamponne. Pose le ticket sur le dos de Punk, qui attendait déjà au pied du comptoir.*\n« Elle a un album pour chaque Station où quelqu'un est entré. Celle-ci y est, maintenant. »", next: "c" },
    c: { who: "mina", expr: "heureuse", say: "*à vous, toujours dans l'oreillette :* « C'est un honneur, croyez-moi. Profitez bien de la visite. Et si un cadre penche, dites-le-moi. »", next: "@start" },
  } },
  { id: "rei_fuite", ensemble: true, titre: "La fuite de la salle trois", host: "ines", where: ["station"], nodes: {
    a: { who: "rei", expr: "inquiete", say: "*Rei traverse la salle avec un seau. Une goutte tombe du plafond, à côté d'une vitrine.*\nElle pose le seau dessous. Pile au bon endroit.", next: "b" },
    b: { who: "ines", expr: "serieuse", say: "« Rei. La vitrine. »\n« Je sais. Les œuvres d'abord. » *Elle pousse la vitrine de vingt centimètres. Remonte sur son escabeau.*", next: "c" },
    c: { who: "ines", expr: "sourire", say: "*à ⟨toi¦vous⟩ :* « Elle a raison. Les œuvres d'abord. C'est la seule règle sur laquelle nous sommes toutes d'accord. »", next: "@start" },
  } },
  { id: "mina_coulisses", titre: "L'inspection refusée", host: "rei", where: ["atelier"], nodes: {
    a: { who: "mina", expr: "serieuse", say: "*Dans l'oreillette de Rei, la voix de Mina :*\n« Rei. Envoyez-moi une photo de l'Atelier, s'il vous plaît. Une inspection de tenue, avant les visites de la semaine. Cinq minutes. »", next: "b" },
    b: { who: "rei", expr: "neutre", say: "« Non. »\n« Je ne regarderai que la propreté. »\n« C'est l'atelier du capitaine. On n'y regarde pas sans y être invité. Même toi. »", next: "c" },
    c: { who: "mina", expr: "neutre", say: "« Très bien. Je note : « Inspection reportée. » » *On l'entend écrire. Puis un clic.*", next: "d" },
    d: { who: "rei", expr: "sourire", say: "*à ⟨toi¦vous⟩ :* « Ici, c'est à ⟨toi.¦vous.⟩ Personne ne voit rien tant que ⟨tu¦vous⟩ ne ⟨publies¦publiez⟩ pas. Même pas Mina. Surtout pas Mina. »", next: "@start" },
  } },
  { id: "elise_nouvelle", titre: "Une petite machine qui tourne", host: "rei", where: ["atelier"], createur: true, nodes: {
    a: { who: "elise", expr: "sourire", say: "*Dans l'oreillette de Rei, la voix d'Élise, une cuillère qui tinte dans une tasse :*\n« Tout fonctionne ? Mes outils ne vous gênent pas, là-bas ? »", next: "b" },
    b: { who: "rei", expr: "heureuse", say: "« Ils tournent. J'ai juste retiré le ressort facultatif. »\n*Silence dans l'oreillette. Élise fait semblant de ne pas avoir entendu.*", next: "c" },
    c: { who: "elise", expr: "heureuse", say: "« Passe-moi le créateur. *à ⟨toi¦vous⟩ :* Si l'un d'eux te prend du temps au lieu de t'en rendre, dis-le-moi. Je le répare. Ou je le jette. »", next: "@start" },
  } },
  { id: "ines_aa", titre: "Le bouton Aa", host: "sayuri", where: ["parametres"], nodes: {
    a: { who: "ines", expr: "neutre", say: "*Dans l'oreillette de Sayuri, Inès, qui regarde la même page depuis son poste :*\n« Le texte est trop petit. Le bouton Aa, en haut. Lire ne doit jamais fatiguer. »", next: "b" },
    b: { who: "sayuri", expr: "sourire", say: "*Sayuri agrandit le texte, sans discuter.*\n« Elle a raison. Elle a toujours raison sur les lettres. »", next: "@start" },
  } },
  { id: "rei_reglage", ensemble: true, titre: "Le voyant du compte", host: "sayuri", where: ["parametres", "securite"], nodes: {
    a: { who: "rei", expr: "neutre", say: "*Deux coups à la porte. Rei, un tournevis derrière l'oreille.*\n« Sayuri, le voyant « compte » clignote dans le couloir. C'est toi ? »", next: "b" },
    b: { who: "sayuri", expr: "serieuse", say: "« C'est quelqu'un qui a tapé trois fois le mauvais mot de passe. Le serveur ralentit. Tout va bien. »\n*Rei repart en sifflant faux.*", next: "@start" },
  } },
  { id: "mina_visiteurs_tour", titre: "Le rapport du lundi", host: "sayuri", where: ["tour"], nodes: {
    a: { who: "mina", expr: "serieuse", say: "*Dans l'oreillette, Mina, déjà en train d'écrire :*\n« Sayuri, les chiffres de fréquentation, s'il vous plaît. Pour le rapport du lundi. »", next: "b" },
    b: { who: "sayuri", expr: "neutre", say: "*Sayuri envoie le tableau sans un mot.*\nUn silence. On entend Mina souligner quelque chose, très fort.", next: "c" },
    c: { who: "mina", expr: "heureuse", say: "« Plus que la semaine dernière. Je le note en vert. » *Sa voix monte d'un ton, puis redescend. La tenue.*", next: "d" },
    d: { who: "sayuri", expr: "sourire", say: "*à ⟨toi¦vous⟩ :* « Elle compte chaque visiteur comme une Station sauvée. »", next: "@start" },
  } },
  // Punk ne dit que « bip ». Sayuri, elle, entend des phrases complètes (comme Groot) : elle traduit sans s'étonner
  { id: "punk_traduit", titre: "Ce que dit Punk", host: "sayuri", where: ["securite", "tour"], nodes: {
    a: { who: "punk", expr: "neutre", say: "*Punk roule jusqu'au bureau. S'arrête. Clignote.*\n« Bip. Biiip. Bip-bip. Bip. »", next: "b" },
    b: { who: "sayuri", expr: "neutre", say: "*Sans lever les yeux de l'écran :*\n« Il dit que le couloir trois sent le brûlé depuis mardi, que Rei le sait, et qu'elle lui a fait promettre de ne rien me dire. »", next: "c" },
    c: { who: "punk", expr: "neutre", say: "« … Bip. »", next: "d" },
    d: { who: "sayuri", expr: "sourire", say: "« Il s'excuse. Pas pour Rei : pour la promesse. Il n'aime pas en casser. »\n*Elle tapote deux fois la coque du robot. Punk repart, un peu plus droit.*", next: "e" },
    e: { who: "sayuri", expr: "serieuse", say: "*à ⟨toi¦vous⟩ :*\n« Oui, je le comprends. Tout le monde me pose la question. Il fait des phrases complètes. Ce sont les autres qui n'écoutent pas. »", next: "@start" },
  } },
  { id: "punk_atelier_traduit", titre: "Bip, bip, et la clé de dix", host: "rei", where: ["atelier"], nodes: {
    a: { who: "punk", expr: "neutre", say: "*Punk s'arrête au pied de l'établi. Une longue série de bips, de plus en plus aigus, puis un tout petit, à la fin.*", next: "b" },
    b: { who: "rei", expr: "inquiete", say: "« … D'accord. Super. J'ai rien compris. »\n*Elle touche son oreillette.*\n« Sayu ? »", next: "c" },
    c: { who: "sayuri", expr: "neutre", say: "*Dans l'oreillette, sans une hésitation :*\n« Ta clé de dix est sous ta chaise. La caisse de gauche est mal sanglée. Et tu chantes faux. Le dernier point vient de lui, pas de moi. »", next: "d" },
    d: { who: "rei", expr: "rougit", say: "*Rei regarde sous sa chaise. La clé de dix.*\n« Traîtres. Tous les deux. »\n*Punk fait un petit demi-tour très satisfait.*", next: "@start" },
  } },
  { id: "punk_visiteur", titre: "Le robot qui a remarqué", host: "ines", where: ["station"], visiteur: true, nodes: {
    a: { who: "punk", expr: "neutre", say: "*Un petit robot noir et blanc s'arrête à côté de vous. Il vous regarde. Puis regarde Inès.*\n« Bip-bip. Bip. »", next: "b" },
    b: { who: "ines", expr: "neutre", say: "« Je ne parle pas robot, Punk. »\n*Elle touche son oreillette, agacée.*\n« Sayuri. Traduction. »", next: "c" },
    c: { who: "sayuri", expr: "neutre", say: "*La voix de Sayuri, très calme :*\n« Il dit que la personne que vous accompagnez est revenue trois fois devant la même œuvre. Et qu'on devrait lui dire qui l'a faite. »", next: "d" },
    d: { who: "ines", expr: "sourire", say: "*Inès vous regarde. Pour une fois, elle ne trouve rien de rude à dire.*\n« Il a raison. Venez, je vous présente l'artiste. »", next: "@start" },
  } },
];
export const EVENTS = [...EVENTS1, ...EVENTS2, ...EVENTS3, ...EVENTS4, ...avecLiens(EVENTS_RATURE), ...EVENTS_PIQUES, ...EVENTS_CALENDRIER, ...EVENTS_CAPITAINE, ...EVENTS_MINA];
