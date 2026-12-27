// Sayuri dans la bulle de l'artiste (27 déc. 2026, Brichel : « il faut être précis, il faut rassurer »).
// Tout ce qu'elle dit ici est vrai dans le code : backend/garde.py (Punk), sentinelle.py (pièges, quarantaine), remparts.py (question de secours,
// filigrane, liens, double clé). Un chiffre qui change là-bas se change ici. Elle rassure sans donner le plan
// (Brichel : « elle ne va pas trop en révéler ») : ce qui protège, jamais où, ni à partir de combien.
import { getDefense } from "@/lib/api";
import { estPlateforme } from "@/lib/plateforme";

// le relevé du jour, demandé dès qu'on ouvre la liste de l'Équipe : il ne sert qu'à savoir si quelque chose attend sa décision
let R = null, quand = 0;
export const relever = () => { if (!estPlateforme() || Date.now() - quand < 60e3) return; quand = Date.now(); getDefense().then((d) => { R = d; }).catch(() => { R = null; quand = 0; }); };
// « Oui, et voilà comment » (Brichel, 27 déc.). Une seule exception : si quelque chose attend sa décision, elle le dit d'abord.
export function etat(d = R) {
  const n = ((d && d.suspects) || []).filter((x) => !x.mine && x.level >= 3 && !x.blocked).length;
  if (n) return { k: "voir", say: `Oui, mais j'ai besoin de toi. ${n > 1 ? `${n} visiteurs ont insisté` : "Un visiteur a insisté"} là où il ne faut pas. Regarde, et dis-moi si je ferme.` };
  // « une vingtaine » : la liste DEFENSES de SecuriteView.js (20 en place le 27 déc. 2026)
  return { k: "oui", say: "Oui. Une vingtaine de défenses tournent en même temps, jour et nuit. Entre autres :\n– Punk, un CAPTCHA invisible, bloque les robots.\n– Une adresse qui attaque est bloquée.\n– Une connexion suspecte doit répondre à ta question de secours.\n– Chaque texte porte un filigrane invisible.\nLes autres sont plus techniques, je t'épargne les détails. Et je les contrôle avant chaque mise à jour." };
}
const D = [["Contre les robots ?", "robots"], ["Contre les pirates ?", "pirates"], ["Si on vole mon compte ?", "compte"], ["Si on copie mes œuvres ?", "copie"], ["Mes droits d'auteur ?", "droits"], ["Et l'argent ?", "argent"]];
const autres = (k) => D.filter(([, x]) => x !== k).map(([me, go]) => ({ me, go })), PAGE = { me: "Ouvre-moi ta page.", act: "securite", go: null };
const suite = (k, me, go) => [{ me, go }, { me: "Et le reste ?", go: "def_" + k }, { me: "Merci, Sayuri.", go: "menu" }];
const TETE = [{ me: "Ma Station est protégée ?", go: "sure" }, { me: "Montre-moi tes défenses.", go: "defenses" }, { me: "Tu les contrôles souvent ?", go: "controles" }, { me: "Tout ça, c'est de l'IA ?", go: "ia" }, { me: "Et mes droits d'auteur ?", go: "droits" }, { me: "Punk, il fait quoi ?", go: "robots" }, { me: "Pourquoi autant de défenses ?", go: "pourquoi" }, { me: "Et les Effaceurs ?", go: "effaceurs" }, { me: "Et moi, je peux faire quoi ?", go: "moi" }, { me: "Merci, c'est tout.", go: null }];

export const sayuriPont = (n) => ({
  id: "pont_sayuri", start: () => "salut",
  nodes: {
    salut: { expr: "sourire", say: `Bonjour${n ? " " + n : ""}. Sayuri, je m'occupe de la sécurité de ta Station. Tu veux savoir quoi ?`, choices: TETE },
    menu: { expr: "neutre", say: ["Autre chose ?", "Je t'écoute."], choices: TETE },
    sure: { expr: "serieuse", say: () => etat().say, choices: [{ me: "Tu contrôles comment ?", go: "controles" }, { me: "Explique-moi les principales.", go: "defenses" }, { me: "Je veux voir la liste complète.", act: "securite:defenses", go: null }, { me: "Merci, Sayuri.", go: "menu" }] },
    // vrai : tools/securite/attaque.py, lancé avant chaque version (700 attaques le 27 déc. 2026)
    controles: { expr: "serieuse", say: "J'attaque la Station moi-même. Avant chaque mise à jour, environ 700 fausses attaques essaient d'entrer, de voler un compte ou de lire ce qui est privé. Si une seule passe, je corrige avant que la mise à jour sorte. C'est la partie de mon travail dont je suis la plus fière.", choices: [{ me: "Et entre deux mises à jour ?", go: "controles2" }, { me: "Merci, Sayuri.", go: "menu" }] },
    controles2: { expr: "neutre", say: "Je surveille en continu. Une vraie attaque est bloquée tout de suite, sans attendre personne. Une visite seulement bizarre est notée, puis examinée.", choices: [{ me: "Explique-moi les principales défenses.", go: "defenses" }, { me: "Merci, Sayuri.", go: "menu" }] },
    defenses: { expr: "neutre", say: "J'ai une protection pour chaque risque. Lequel t'inquiète ?", choices: [...D.map(([me, go]) => ({ me, go })), { me: "Aucun, merci.", go: "menu" }] },
    ...Object.fromEntries(D.map(([, k]) => ["def_" + k, { expr: "neutre", say: ["Lequel ?", "Vas-y."], choices: [...autres(k), { me: "C'est bon, merci.", go: "menu" }] }])),

    // sa mission, et pourquoi elle ne dit pas tout
    pourquoi: { expr: "serieuse", say: "Parce que tes œuvres ont de la valeur, et qu'elles te coûtent des mois de travail. Mon but : que personne ne vole tes créations, ne pirate ton compte ou n'efface ta Station. Chaque création mérite la même sécurité, la première comme la plus connue.", choices: [{ me: "Tu me dis tout ?", go: "secret" }, { me: "Montre-moi tes défenses.", go: "defenses" }, { me: "Merci, Sayuri.", go: "menu" }] },
    secret: { expr: "neutre", say: "Non. Je t'explique ce que fait chaque protection, mais pas ses réglages exacts. Si je les donnais, un pirate saurait comment les éviter.", choices: [{ me: "Et les Effaceurs ?", go: "effaceurs" }, { me: "Je comprends.", go: "menu" }] },
    // les Effaceurs : elle prévient, elle ne raconte pas la suite de l'histoire
    effaceurs: { expr: "inquiete", say: "*Elle baisse la voix.* Ils prennent les noms d'abord, puis la couleur, puis le temps. Une œuvre sans nom, plus personne ne la défend. S'ils viennent ici, c'est sur moi qu'ils tomberont.", choices: [{ me: "Comment je les reconnais ?", go: "effaceurs2" }, { me: "Comment je m'en protège ?", go: "effaceurs3" }, { me: "Merci, Sayuri.", go: "menu" }] },
    effaceurs2: { expr: "serieuse", say: "Il fait froid, les sons s'étouffent, et Punk se met à bafouiller. Si ça arrive, ne leur donne rien. Surtout pas ton nom. Appelle-moi, et mets-toi derrière moi.", choices: [{ me: "Comment je m'en protège ?", go: "effaceurs3" }, { me: "D'accord.", go: "menu" }] },
    effaceurs3: { expr: "sourire", say: "Signe ce que tu fais. Crée, même un peu. Et laisse entrer des gens : ils n'ont jamais pris une Station vivante.", choices: [{ me: "Je crée quelque chose.", act: "feuille:dessiner", go: null }, { me: "Merci, Sayuri.", go: "menu" }] },

    // Punk : une preuve de travail, comme les CAPTCHA invisibles
    robots: { who: "punk", expr: "neutre", say: "*Punk roule jusqu'à toi, s'arrête net, et clignote deux fois.*\n« Bip. Bip-bip. »", choices: [{ me: "Salut, Punk. Il dit quoi ?", go: "robots1" }] },
    robots1: { expr: "sourire", say: "Il te dit bonjour. Punk utilise le même principe que les CAPTCHA modernes, sauf que tu n'as rien à cocher. Avant une inscription, une connexion ou un commentaire, l'appareil doit résoudre un petit calcul. Toi, tu ne vois rien.", choices: suite("robots", "En quoi ça arrête un robot ?", "robots2") },
    robots2: { expr: "serieuse", say: "Pour toi, c'est un seul calcul, presque instantané. Pour un robot qui veut envoyer mille messages, c'est mille calculs, et ils deviennent plus durs s'il insiste. Ça lui coûte trop cher, il abandonne.", choices: suite("robots", "Et ça passe par Google ?", "robots3") },
    robots3: { expr: "neutre", say: "Non. Punk tourne sur notre serveur. Aucune autre entreprise n'est prévenue de ta visite.", next: "robots4" },
    robots4: { who: "punk", expr: "neutre", say: "*Trois bips, très fiers. Il fait demi-tour et repart vérifier la porte.*", choices: [{ me: "Bravo, Punk.", go: "def_robots" }] },

    pirates: { expr: "serieuse", say: "J'ai placé des pages pièges. Un visiteur normal ne les ouvre jamais, un outil de piratage les cherche. Quand une adresse insiste, elle est bloquée automatiquement, et tu reçois une alerte rouge.", choices: suite("pirates", "Et si tu bloques quelqu'un par erreur ?", "pirates2") },
    pirates2: { expr: "neutre", say: "La personne peut t'écrire pour s'expliquer, et tu la débloques en un geste. Quelqu'un qui se trompe une seule fois n'est pas bloqué : je te le signale, et tu décides.", next: "def_pirates" },

    compte: { expr: "serieuse", say: "Même avec ton mot de passe, il ne passe pas. Un appareil inconnu, ou trois mots de passe ratés, et je demande ta question de secours. Trois mauvaises réponses : le compte est bloqué, et tu es prévenu.", choices: suite("compte", "Et mon mot de passe, tu le vois ?", "compte2") },
    compte2: { expr: "neutre", say: "Non, personne ne le voit. Il est chiffré avant d'être enregistré, et on ne peut pas revenir en arrière. Même quelqu'un qui volerait la base de données ne pourrait pas le lire.", next: "def_compte" },

    copie: { expr: "neutre", say: "Chaque texte porte un filigrane invisible, différent pour chaque lecteur. Si quelqu'un le copie ailleurs, je retrouve à qui il a été servi. Pour tes films, le lien de lecture expire au bout de trois heures : le partager ne sert à rien.", choices: suite("copie", "Et une capture d'écran ?", "copie2") },
    copie2: { expr: "serieuse", say: "Aucun site ne peut l'empêcher, et je préfère te le dire. Mais sur une œuvre payante, tu peux cocher « Filigrane visible » : le pseudo du lecteur s'affiche dessus. On hésite avant de partager une image avec son nom.", choices: [{ me: "Et si on me copie quand même ?", go: "droits3" }, { me: "Et le reste ?", go: "def_copie" }, { me: "Merci, Sayuri.", go: "menu" }] },

    argent: { expr: "neutre", say: "Les paiements passent par Stripe, un spécialiste du paiement en ligne. Le numéro de carte ne passe jamais par la Station, et je n'en garde aucune trace.", next: "def_argent" },

    // le droit d'auteur, en France (CPI L111-1, L111-2, L113-1, L335-2 ; e-Soleau : inpi.fr). Elle informe, elle ne remplace pas un avocat.
    droits: { expr: "neutre", say: "Ton œuvre est à toi dès que tu la crées, même pas finie. En France, aucun dépôt n'est obligatoire. Sur ta Station, elle est « Tous droits réservés », sauf si tu choisis une autre licence.", choices: [{ me: "Comment prouver qu'elle est à moi ?", go: "droits2" }, { me: "Et si on me copie ?", go: "droits3" }, { me: "Et le reste ?", go: "def_droits" }, { me: "Merci, Sayuri.", go: "menu" }] },
    droits2: { expr: "serieuse", say: "Avec une date. Garde tes brouillons et tes fichiers d'origine. Pour une preuve solide, il y a l'e-Soleau, un dépôt en ligne à l'INPI qui date ta création. Et signe toujours : l'auteur, c'est d'abord celui dont le nom est sur l'œuvre.", choices: [{ me: "Et si on me copie ?", go: "droits3" }, { me: "Et le reste ?", go: "def_droits" }, { me: "Merci, Sayuri.", go: "menu" }] },
    droits3: { expr: "serieuse", say: "Copier sans ton accord, c'est de la contrefaçon, et la loi la punit. Fais des captures avec l'adresse et la date. Demande le retrait à la personne, puis au site. S'ils refusent, un avocat en droit d'auteur prend le relais.", choices: [{ me: "Comment prouver qu'elle est à moi ?", go: "droits2" }, { me: "Et le reste ?", go: "def_droits" }, { me: "Merci, Sayuri.", go: "menu" }] },

    // « Non, c'est du code » (Brichel)
    ia: { expr: "serieuse", say: () => `Non, c'est du code. Il n'y a aucune IA dans la Station : ni dans la sécurité, ni dans les artefacts, ni dans l'Équipe.${estPlateforme() ? " Une seule exception : ton assistant personnel, et toi seul l'allumes." : ""}\nLes blocages suivent des règles écrites à la main. Je peux toujours te dire laquelle a servi.`, choices: [{ me: "Une IA lit mes œuvres ?", go: "ia2" }, { me: "Les IA peuvent prendre mes œuvres ?", go: "ia4" }, { me: "Et l'Équipe, vous êtes des IA ?", go: "ia3" }, { me: "Merci, Sayuri.", go: "menu" }] },
    ia2: { expr: "serieuse", say: () => "Non. La Station n'envoie tes œuvres et tes messages à aucune IA." + (estPlateforme() ? " Seul ton assistant lit ce que tu lui montres, quand tu l'allumes." : ""), choices: [{ me: "Les IA peuvent venir les prendre ?", go: "ia4" }, { me: "Merci, Sayuri.", go: "menu" }] },
    ia4: { expr: "serieuse", say: "La Station leur dit non. Une vingtaine de robots d'IA sont refusés par leur nom : ceux de ChatGPT, de Claude, de Google, de Meta… Les sérieux obéissent. Un tricheur peut essayer quand même : si je le repère, je le bloque. Aucun site ne peut promettre plus.", choices: [{ me: "Et mes droits d'auteur ?", go: "droits" }, { me: "Merci, Sayuri.", go: "menu" }] },
    ia3: { expr: "sourire", say: "Non plus. Toutes nos phrases sont écrites à l'avance, une par une. On ne peut rien inventer.", next: "menu" },

    moi: { expr: "neutre", say: "Trois choses, dans cet ordre :\n1. La double clé : un code sur ton téléphone, en plus du mot de passe.\n2. Une question de secours.\n3. Une sauvegarde par mois.", choices: [{ me: "On règle ça.", act: "securite", go: null }, { me: "La sauvegarde n'est pas automatique ?", go: "sauv" }, { me: "Et fermer mon Atelier ?", go: "portail" }, { me: "Plus tard.", go: "menu" }] },
    sauv: { expr: "serieuse", say: "Non. Tu la télécharges depuis ma page, en un seul fichier, et tu la gardes chez toi. Pour une œuvre abîmée, pas besoin : elle a son historique, et tu reviens à la version d'avant.", choices: [PAGE, { me: "D'accord.", go: "menu" }] },
    portail: { expr: "neutre", say: "Tu peux mettre un code à quatre chiffres à l'entrée. Si quelqu'un prend ton téléphone, il ne peut pas ouvrir ton Atelier.", choices: [{ me: "Je mets un code.", act: "os:reglage:securite", go: null }, { me: "Plus tard.", go: "menu" }] },
  },
});
