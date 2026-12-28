// Textes des pages légales. {{cle}} = valeur de lib/legal.js · [texte](/lien) = lien · "• " = puce.
// Base rédigée à partir de la recherche de conformité (nov. 2026) — à faire relire par un professionnel.

export const DOCS = {
  mentions: {
    title: "Mentions légales",
    sections: [
      { si: "station_hebergee", box: true, h: "Cette Station", p: [
        "La Station « {{station_nom}} » est éditée par {{station_artiste}}, qui y publie ses œuvres et ses textes sous sa seule responsabilité.",
        "Hébergeur de la Station : Station Nexus, exploitée par {{editeur}}, {{adresse}}[[, tél. {{telephone}}]], contact {{email}}. Au sens de l'article 6 du règlement européen sur les services numériques (règlement (UE) 2022/2065), nous ne choisissons ni ne vérifions ses contenus avant leur mise en ligne, et nous retirons ou rendons inaccessible promptement tout contenu illicite dont nous avons effectivement connaissance, notamment par un signalement ([procédure de signalement](/legal/signalement)).",
        "Un créateur qui publie à titre non professionnel peut, pour préserver son anonymat, ne pas afficher son identité : il l'a communiquée à Station Nexus, qui la conserve et ne la transmet qu'à l'autorité judiciaire (article 1-1, II, de la loi pour la confiance dans l'économie numérique). Un créateur professionnel (entreprise individuelle, micro-entreprise, société) affiche ses propres mentions sur sa Station.",
        "Droit de réponse : lorsque le créateur a gardé l'anonymat, la demande est adressée à Station Nexus ({{email}}), qui la transmet sans délai au créateur.",
      ] },
      { h: "Éditeur du site", p: [
        "Le site Station Nexus est édité par {{editeur}}, {{statut}}, dont le siège est situé {{adresse}}.",
        "SIREN : {{siren}} · SIRET : {{siret}} · immatriculé au {{rcs}} et au Registre national des entreprises (RNE) · code APE : {{ape}}.",
        "Numéro de TVA intracommunautaire : {{tva_num}}.[[ {{tva_mention}}]]",
        "Contact : {{email}}[[ · téléphone : {{telephone}}]] · ou via la page [Contact](/contact).",
      ] },
      { h: "Directeur de la publication", p: ["{{directeur}}."] },
      { h: "Hébergement", p: [
        "Le site est hébergé par {{hebergeur_nom}}, {{hebergeur_adresse}}, tél. {{hebergeur_tel}}.",
        "Les données sont stockées par ses prestataires {{hebergeur_stockage}}.",
      ] },
      { h: "Médiation de la consommation", p: [
        "En cas de litige avec un consommateur, et après une réclamation écrite restée sans solution, le consommateur peut recourir gratuitement au médiateur : {{mediateur_nom}}[[, {{mediateur_adresse}}]][[, {{mediateur_site}}]]. Voir les [conditions générales de vente](/legal/cgv).",
      ] },
      { h: "Propriété intellectuelle", p: [
        "Les œuvres, textes, images, vidéos, musiques, logos et éléments graphiques de Station Nexus sont protégés par le Code de la propriété intellectuelle. Toute reproduction, extraction ou diffusion sans autorisation écrite est interdite. Voir les [conditions générales d'utilisation](/legal/cgu).",
      ] },
      { h: "Signaler un contenu", p: [
        "Tout contenu manifestement illicite peut être signalé avec le bouton « Signaler » ou à {{email}}. Voir la [procédure de signalement et de retrait](/legal/signalement).",
      ] },
      { h: "Données personnelles et cookies", p: [
        "Voir la [politique de confidentialité](/legal/confidentialite) et la [politique cookies](/legal/cookies).",
      ] },
    ],
  },

  cgu: {
    title: "Conditions générales d'utilisation",
    sections: [
      { h: "1. Objet", p: [
        "Station Nexus est l'espace en ligne de {{editeur}} ({{statut}}) consacré à ses créations : lecture de chapitres, épisodes et films, journal de bord, salon communautaire et abonnement de soutien.",
        "Les présentes conditions encadrent l'utilisation du site. Les achats et abonnements sont régis par les [conditions générales de vente](/legal/cgv).",
      ] },
      { h: "2. Acceptation", p: [
        "Utiliser le site, et a fortiori créer un compte, implique l'acceptation des présentes conditions dans leur version en vigueur, datée en bas de page.",
      ] },
      { h: "3. Âge minimum et mineurs", p: [
        "Le service est réservé aux personnes âgées d'au moins {{age_min}} ans. Votre date de naissance vous est demandée à l'inscription.",
        "Si vous avez entre {{age_min}} et 17 ans, vous devez avoir l'accord de l'un de vos parents (ou de votre responsable légal) pour créer un compte, et pour tout achat ou abonnement.",
        "Nous pouvons demander la confirmation de cet accord, et supprimer un compte créé en méconnaissance de ces règles.",
      ] },
      { h: "4. Compte", p: [
        "Vous vous engagez à fournir des informations exactes, à garder votre mot de passe confidentiel et à nous prévenir à {{email}} de toute utilisation frauduleuse de votre compte.",
        "La connexion avec Google est possible : nous recevons alors votre nom, votre adresse email et votre photo de profil Google.",
        "Vous êtes responsable de l'utilisation de votre compte.",
      ] },
      { h: "5. Profil public", p: [
        "Votre pseudo et votre avatar sont visibles des autres membres. L'affichage de votre palier de soutien est modifiable à tout moment dans vos paramètres.",
        "Nous vous conseillons de choisir un pseudo qui ne permet pas de vous identifier, surtout si vous êtes mineur.",
      ] },
      { h: "6. Salon et commentaires", p: [
        "Les échanges dans le salon et les commentaires doivent respecter les [règles de la communauté](/legal/communaute).",
        "Les messages privés ne sont pas publics : nous n'en prenons connaissance qu'en cas de signalement ou d'obligation légale.",
      ] },
      { h: "7. Vos contenus", p: [
        "Vous restez titulaire des droits sur les contenus que vous publiez (messages, images, fichiers).",
        "Vous concédez à l'éditeur, gratuitement et à titre non exclusif, pour le monde entier et pour la durée de leur mise en ligne, le droit de les reproduire et de les représenter sur Station Nexus et dans ses notifications, aux seules fins de faire fonctionner le service. Cette licence prend fin à la suppression du contenu, sous réserve des copies techniques temporaires et des obligations légales de conservation.",
        "Vous garantissez détenir les droits nécessaires sur tout ce que vous publiez ou envoyez.",
      ] },
      { h: "8. Propriété intellectuelle de l'éditeur", p: [
        "Les œuvres de Station Nexus sont protégées. L'accès, gratuit ou payant, vous confère un droit d'usage strictement personnel, privé et non cessible.",
        "Toute copie, capture, extraction, rediffusion ou mise à disposition de tiers est interdite et constitue une contrefaçon (articles L335-2 et suivants du Code de la propriété intellectuelle).",
      ] },
      { h: "9. Signalement des contenus illicites", p: [
        "Tout contenu que vous estimez illicite ou contraire aux règles peut être signalé avec le bouton « Signaler » (drapeau) présent sur chaque message du salon, chaque message privé et chaque commentaire. Vous pouvez aussi écrire à {{email}} ; le signalement doit alors indiquer :",
        "• les raisons pour lesquelles le contenu est illicite ;",
        "• son emplacement exact (lien, salon, date et heure) ;",
        "• vos nom et adresse email (sauf pour les contenus pédocriminels, qui peuvent être signalés sans identification) ;",
        "• une déclaration confirmant que vous agissez de bonne foi.",
        "Nous accusons réception du signalement par email, le traitons rapidement et vous informons de notre décision. Les décisions sont prises par un humain, sans système automatisé.",
        "Les contenus les plus graves (terrorisme, pédocriminalité, haine) peuvent aussi être signalés aux autorités sur [PHAROS](https://www.internet-signalement.gouv.fr).",
      ] },
      { h: "10. Modération et sanctions", p: [
        "En cas de manquement aux présentes conditions ou aux règles de la communauté, nous pouvons retirer un contenu, restreindre certaines fonctions, suspendre ou supprimer un compte, en proportion de la gravité.",
        "Nous vous expliquons les motifs de toute décision qui vous concerne (article 17 du règlement européen sur les services numériques). Vous pouvez la contester à {{email}}.",
      ] },
      { h: "11. Suppression du compte", p: [
        "Vous pouvez supprimer votre compte à tout moment depuis Paramètres → Compte → Mes données, ou en écrivant à {{email_rgpd}}. Un abonnement en cours est alors arrêté immédiatement, sans remboursement de la période entamée (sauf exercice du droit de rétractation).",
      ] },
      { h: "12. Disponibilité et responsabilité", p: [
        "Nous faisons de notre mieux pour que le site soit accessible, sans pouvoir le garantir en permanence (maintenance, incidents techniques).",
        "Pour les contenus publiés par les membres, nous agissons en qualité d'hébergeur : notre responsabilité ne peut être engagée que si, informés d'un contenu manifestement illicite, nous n'agissons pas promptement pour le retirer.",
      ] },
      { h: "13. Points de contact", p: [
        "Point de contact unique pour les autorités et pour les utilisateurs (règlement européen sur les services numériques, articles 11 et 12) : {{email}}, en français ou en anglais.",
      ] },
      { h: "14. Modification des conditions", p: [
        "Toute modification importante vous est annoncée au moins 15 jours avant son entrée en vigueur.",
      ] },
      { h: "15. Droit applicable", p: [
        "Les présentes conditions sont soumises au droit français. Si vous êtes consommateur, vous pouvez saisir la juridiction de votre domicile. Pour les litiges liés à un achat, voir aussi la médiation prévue dans les [CGV](/legal/cgv).",
      ] },
    ],
  },

  cgv: {
    title: "Conditions générales de vente",
    sections: [
      { h: "1. Vendeur", p: [
        "{{editeur}}, {{statut}}, {{adresse}} · SIRET {{siret}} · {{rcs}} · TVA intracommunautaire {{tva_num}} · contact : {{email}}[[, {{telephone}}]].",
      ] },
      { h: "2. Champ d'application", p: [
        "Les présentes conditions s'appliquent aux ventes conclues à distance sur Station Nexus avec des consommateurs :",
        "• l'achat à l'unité d'une création (accès numérique à une œuvre : chapitres, épisodes, film) ;",
        "• l'abonnement mensuel de soutien, proposé en plusieurs paliers.",
        "Elles sont acceptées lors de chaque commande. Leur version est datée en bas de page et conservée.",
      ] },
      { h: "3. Description des offres", p: [
        "Le contenu de chaque création (format, nombre de chapitres ou d'épisodes, durée) est présenté sur sa fiche. Les paliers d'abonnement, leurs prix et leurs avantages sont décrits sur la page [Soutien](/soutien).",
        "Compatibilité : les contenus se consultent en ligne, depuis un navigateur web récent sur ordinateur, tablette ou smartphone, avec une connexion internet et un compte Station Nexus. Sauf mention contraire, ils ne sont pas téléchargeables.",
      ] },
      { h: "4. Prix", p: [
        "Les prix sont indiqués en euros, toutes taxes comprises.[[ {{tva_mention}}]]",
        "Le prix applicable est celui affiché au moment de la commande. Pour l'abonnement, toute hausse de prix vous est annoncée au moins 30 jours à l'avance : vous pouvez alors résilier avant qu'elle ne s'applique.",
      ] },
      { h: "5. Commande", p: [
        "Un compte est nécessaire. Avant le paiement, un récapitulatif vous présente le contenu commandé, son prix et, pour l'abonnement, sa périodicité. Vous acceptez les présentes conditions et, pour un achat à l'unité, demandez l'accès immédiat au contenu (article 8).",
        "La commande est validée par le bouton « Commande avec obligation de paiement », puis le paiement est effectué sur la page sécurisée de notre prestataire Stripe. Le contrat est conclu dès la confirmation du paiement.",
        "Une confirmation reprenant les éléments de la commande, les présentes conditions et, le cas échéant, votre demande d'accès immédiat vous est adressée par email.",
      ] },
      { h: "6. Paiement", p: [
        "Le paiement s'effectue par carte bancaire via Stripe (Stripe Payments Europe, Ltd., Irlande). Vos données bancaires sont traitées par Stripe et ne sont jamais conservées par Station Nexus.",
        "L'abonnement est prélevé à la souscription, puis chaque mois à la même date.",
      ] },
      { h: "7. Accès aux contenus", p: [
        "L'accès est ouvert immédiatement après le paiement, depuis votre compte (rubrique Bibliothèque).",
        "Achat à l'unité : accès permanent tant que le service Station Nexus est exploité. En cas de fermeture définitive du service, vous en êtes informé au moins 3 mois à l'avance.",
        "Abonnement : accès au catalogue payant et aux avantages de votre palier tant que l'abonnement est actif.",
      ] },
      { h: "8. Droit de rétractation", p: [
        "Achat à l'unité : conformément à l'article L221-28, 13° du Code de la consommation, en cochant la case prévue avant le paiement, vous demandez l'accès immédiat au contenu numérique et reconnaissez perdre votre droit de rétractation dès le début de la fourniture. Cette demande est indispensable pour finaliser l'achat. Elle vous est confirmée par email.",
        "Abonnement : vous disposez de 14 jours à compter de la souscription pour vous rétracter, sans avoir à vous justifier. Vous êtes alors intégralement remboursé de la somme payée, au plus tard 14 jours après réception de votre décision, par le même moyen de paiement. L'accès au catalogue payant prend fin à la date de la rétractation. Ce délai s'applique à la première souscription, pas aux renouvellements mensuels.",
        "Pour exercer ce droit : utilisez la fonction [Renoncer au contrat ici](/retractation), ou envoyez le formulaire ci-dessous ou toute déclaration dénuée d'ambiguïté à {{email}}.",
        "Modèle de formulaire de rétractation (à compléter et envoyer uniquement si vous souhaitez vous rétracter) :",
        "• À l'attention de {{editeur}}, {{adresse}}, {{email}} :",
        "• Je vous notifie par la présente ma rétractation du contrat portant sur la prestation de services ci-dessous :",
        "• Commandé le : … · Nom : … · Adresse : …",
        "• Signature (uniquement en cas de notification du présent formulaire sur papier) : … · Date : …",
      ] },
      { h: "9. Durée, renouvellement et résiliation de l'abonnement", p: [
        "L'abonnement est mensuel, sans engagement, et se renouvelle automatiquement chaque mois.",
        "Vous pouvez le résilier à tout moment via le lien [Résilier votre contrat](/resiliation), accessible en permanence en bas de chaque page, depuis vos Paramètres et votre Bibliothèque. La résiliation se fait en trois étapes et vous recevez un accusé de réception.",
        "Elle prend effet à la fin de la période mensuelle déjà payée, jusqu'à laquelle vous gardez votre accès. Hors exercice du droit de rétractation, la période entamée n'est pas remboursée.",
        "Nous pouvons résilier un abonnement en cas de manquement grave aux CGU, après vous en avoir exposé les motifs.",
      ] },
      { h: "10. Garantie légale de conformité", p: [
        "Les contenus et services numériques bénéficient de la garantie légale de conformité (articles L224-25-1 à L224-25-31 du Code de la consommation) :",
        "• pour un achat à l'unité, vous pouvez agir en cas de défaut de conformité qui apparaît dans les 2 ans suivant la fourniture ;",
        "• pour l'abonnement, la garantie s'applique pendant toute la durée de fourniture ;",
        "• vous avez droit à la mise en conformité du contenu, ou à défaut à une réduction du prix ou à la résolution du contrat ;",
        "• vous avez aussi droit aux mises à jour nécessaires au maintien de la conformité.",
      ] },
      { h: "11. Mineurs", p: [
        "Les membres âgés de {{age_min}} à 17 ans doivent obtenir l'accord de l'un de leurs parents avant tout achat ou abonnement ; ils le confirment en cochant une case dédiée avant le paiement.",
        "Sur demande justifiée d'un titulaire de l'autorité parentale, un achat ou un abonnement souscrit sans cet accord est annulé et remboursé.",
      ] },
      { h: "12. Réclamations et médiation", p: [
        "Toute réclamation peut être adressée à {{email}}.",
        "Si elle reste sans réponse satisfaisante, vous pouvez saisir gratuitement le médiateur de la consommation dans un délai d'un an à compter de votre réclamation écrite : {{mediateur_nom}}[[, {{mediateur_adresse}}]][[, {{mediateur_site}}]].",
      ] },
      { h: "13. Preuve et archivage", p: [
        "Les enregistrements de nos systèmes (commande, acceptation des conditions, demande d'accès immédiat) valent preuve des échanges.",
        "Les contrats d'un montant égal ou supérieur à 120 € sont archivés pendant 10 ans, et vous pouvez y accéder sur demande.",
      ] },
      { h: "14. Données personnelles", p: ["Voir la [politique de confidentialité](/legal/confidentialite)."] },
      { h: "15. Droit applicable", p: [
        "Les présentes conditions sont soumises au droit français, sans vous priver de la protection des dispositions impératives du pays de votre résidence.",
      ] },
    ],
  },

  confidentialite: {
    title: "Politique de confidentialité",
    sections: [
      { box: true, h: "En bref (spécialement si tu as entre 15 et 17 ans)", p: [
        "• On garde seulement ce qu'il faut pour faire marcher la Station : ton compte, tes achats, tes messages.",
        "• On ne vend jamais tes données et on ne fait pas de publicité ciblée.",
        "• Ton paiement est géré par Stripe : on ne voit jamais ta carte bancaire.",
        "• Tu peux récupérer ou supprimer tes données toi-même dans Paramètres → Compte → Mes données, ou nous écrire à {{email_rgpd}}.",
        "• Si quelque chose te gêne, tu peux aussi te plaindre à la CNIL, l'autorité qui protège les données en France.",
      ] },
      { h: "1. Responsable du traitement", p: [
        "{{editeur}}, {{statut}}, {{adresse}}. Contact pour toute question sur vos données : {{email_rgpd}}.",
      ] },
      { h: "2. Données que nous traitons", p: [
        "• Compte : email, mot de passe (enregistré sous forme chiffrée), pseudo, avatar, date de naissance (pour vérifier l'âge minimum et protéger les mineurs) ; avec la connexion Google : nom, email et photo de profil Google.",
        "• Achats et abonnements : historique, palier, statut, dates. Les données de carte bancaire sont traitées uniquement par Stripe.",
        "• Salon : vos messages, fichiers envoyés, réactions et messages privés.",
        "• Commentaires sous les œuvres : le nom que vous indiquez et votre texte. Ils ne sont pas rattachés à votre compte : pour les retrouver ou les supprimer, écrivez-nous en indiquant le nom utilisé.",
        "• Signalements, rétractations et résiliations : les informations que vous transmettez et nos réponses.",
        "• Newsletter : votre adresse email, uniquement si vous cochez la case prévue (à l'inscription ou dans le formulaire newsletter).",
        "• Notifications : identifiant technique de l'appareil et préférence de notification, si vous les activez.",
        "• Données techniques : journaux de connexion et de sécurité.",
        "• Préférences (thème, sons, musique, progression de lecture) : enregistrées sur votre appareil.",
      ] },
      { h: "3. Pourquoi et sur quelle base", p: [
        "• Gérer votre compte, le salon et les commentaires : exécution du contrat (CGU).",
        "• Vendre, encaisser, facturer et gérer l'abonnement : exécution du contrat et obligations légales (comptabilité, droit de la consommation).",
        "• Conserver la preuve de vos consentements (date, heure, adresse IP, version des conditions) et de votre demande d'accès immédiat : obligation légale et intérêt légitime.",
        "• Vérifier l'âge minimum et recueillir l'accord parental pour les achats des mineurs : obligation légale et exécution du contrat.",
        "• Modérer et traiter les signalements : obligation légale (règlement européen sur les services numériques) et intérêt légitime.",
        "• Newsletter et notifications push : votre consentement, retirable à tout moment.",
        "• Sécurité du site : intérêt légitime.",
        "Mesure d'audience : {{mesure_audience}}",
      ] },
      { h: "4. Durées de conservation", p: [
        "• Compte : tant qu'il est actif. Un compte inactif depuis 24 mois est supprimé après vous avoir prévenu.",
        "• Pièces comptables : 10 ans. Contrats de 120 € ou plus : 10 ans. Preuves de consentement : 5 ans.",
        "• Messages : jusqu'à leur suppression ou celle de votre compte. Signalements et décisions de modération : 12 mois. Rétractations et résiliations : 5 ans.",
        "• Newsletter : jusqu'à votre désinscription, ou 3 ans après votre dernier contact.",
        "• Journaux techniques : 12 mois au plus.",
      ] },
      { h: "5. Destinataires et prestataires", p: [
        "Vos données ne sont ni vendues ni louées. Elles sont accessibles à l'éditeur et à ses prestataires techniques, dans la limite de leur mission :",
        "• Emergent Labs Inc. : hébergement du site, base de données et connexion Google (via ses sous-traitants Google Cloud, Amazon Web Services et MongoDB Atlas) ;",
        "• Stripe : paiement (Stripe est aussi responsable de ses propres traitements, notamment la lutte contre la fraude) ;",
        "• Resend : envoi des emails ;",
        "• Google : connexion avec Google et lecture des vidéos YouTube intégrées ;",
        "• les services de notification des navigateurs (Google, Mozilla, Apple), si vous activez les notifications.",
        "Les outils d'intelligence artificielle utilisés par l'éditeur dans son espace de travail privé ne reçoivent pas les données des membres, et vos données ne servent pas à entraîner des modèles d'IA.",
      ] },
      { h: "6. Transferts hors de l'Union européenne", p: [
        "Certains prestataires traitent des données aux États-Unis. Ces transferts sont encadrés par le cadre de protection des données UE–États-Unis (Data Privacy Framework) pour les entreprises certifiées, et à défaut par les clauses contractuelles types de la Commission européenne. Vous pouvez en obtenir copie à {{email_rgpd}}.",
      ] },
      { h: "7. Mineurs", p: [
        "Le site est ouvert à partir de {{age_min}} ans, âge auquel un mineur peut consentir seul au traitement de ses données en France. Pour les achats et abonnements, l'accord d'un parent reste nécessaire (voir les [CGV](/legal/cgv)).",
      ] },
      { h: "8. Sécurité", p: [
        "Mots de passe chiffrés, connexion sécurisée (HTTPS), accès restreints : nous prenons des mesures adaptées pour protéger vos données. En cas de violation présentant un risque, nous en informons la CNIL et, si nécessaire, les personnes concernées.",
      ] },
      { h: "9. Vos droits", p: [
        "Vous pouvez accéder à vos données, les rectifier, les effacer, en obtenir une copie dans un format réutilisable (portabilité), vous opposer à un traitement ou en demander la limitation, retirer votre consentement, et définir des directives sur le sort de vos données après votre décès.",
        "Depuis Paramètres → Compte → Mes données, vous pouvez télécharger toutes vos données ou supprimer votre compte vous-même. Pour toute autre demande, écrivez à {{email_rgpd}} : nous répondons sous un mois.",
        "Vous pouvez aussi introduire une réclamation auprès de la [CNIL](https://www.cnil.fr/fr/plaintes).",
      ] },
      { h: "10. Cookies et traceurs", p: ["Voir la [politique cookies](/legal/cookies)."] },
    ],
  },

  cookies: {
    title: "Cookies et traceurs",
    sections: [
      { h: "Ce dont il s'agit", p: [
        "Un traceur est une information lue ou enregistrée sur votre appareil lorsque vous visitez un site : cookies, mais aussi stockage local du navigateur (localStorage) et service de notifications.",
      ] },
      { h: "Ce que la Station utilise sans votre consentement (strictement nécessaire)", p: [
        "Ces traceurs restent sur votre appareil et ne servent à aucun suivi :",
        "• le jeton de connexion, qui vous garde connecté ;",
        "• vos préférences : thème, sons, musique, taille du texte, introduction déjà vue ;",
        "• votre progression de lecture, pour reprendre là où vous en étiez ;",
        "• vos choix concernant les traceurs.",
      ] },
      { h: "Services tiers", p: [
        "• Vidéos YouTube : les vidéos hébergées par YouTube (Google) et intégrées à certaines pages peuvent permettre à Google de lire ou de déposer des traceurs sur votre appareil, selon sa [politique de confidentialité](https://policies.google.com/privacy).",
        "• Notifications : elles ne sont activées que si vous le demandez dans vos Paramètres, et se désactivent au même endroit.",
        "• Paiement : il s'effectue sur la page sécurisée de Stripe, qui utilise ses propres traceurs pour la sécurité et la lutte contre la fraude ([politique de Stripe](https://stripe.com/fr/privacy)).",
        "• Polices de caractères : elles sont hébergées par la Station elle-même, sans appel à un service tiers.",
        "Mesure d'audience : {{mesure_audience}}",
        "La Station n'utilise aucun traceur publicitaire.",
      ] },
      { h: "Gérer vos choix", p: [
        "Vous pouvez à tout moment effacer les données de ce site depuis les réglages de votre navigateur, et désactiver les notifications dans vos Paramètres.",
      ] },
    ],
  },

  communaute: {
    title: "Règles de la communauté",
    sections: [
      { h: "L'esprit du salon", p: [
        "La Station est un lieu de création et d'entraide. On y vient pour partager, découvrir et se motiver, dans le respect de chacun.",
      ] },
      { h: "Respect", p: [
        "• Pas de harcèlement, d'insultes, de moqueries, de menaces ni de discrimination.",
        "• Pas d'acharnement : si quelqu'un te demande d'arrêter, tu arrêtes.",
      ] },
      { h: "Contenus interdits", p: [
        "• Contenus sexuels, violence choquante, apologie de la haine ou du terrorisme, drogues, contenus illégaux.",
        "• Arnaques, spam, liens douteux, usurpation d'identité, manipulation des votes ou des réactions.",
        "• Spoilers non annoncés : préviens toujours avant de dévoiler une intrigue.",
      ] },
      { h: "Protège-toi et protège les autres", p: [
        "• Ne partage jamais tes infos perso : adresse, téléphone, établissement scolaire, mot de passe.",
        "• Ne demande pas celles des autres, ni de photos, et ne propose pas de rencontre.",
        "• Un adulte ne doit jamais solliciter un mineur en message privé. Si ça arrive, signale-le immédiatement.",
        "• Victime ou témoin de cyberharcèlement ? Appelle le 3018 : c'est gratuit et anonyme.",
      ] },
      { h: "Les œuvres", p: [
        "• Ne partage que ce qui t'appartient ou que tu as le droit de diffuser.",
        "• Pas de copie ni de capture des contenus payants : ça prive le créateur de son travail.",
        "• Pas d'IA générative : ni image, ni illustration, ni vidéo, ni animation, ni film, ni musique créés par une intelligence artificielle.",
      ] },
      { h: "Signaler", p: [
        "Un message pose problème ? Touche le petit drapeau « Signaler » à côté du message (dans le salon, en message privé ou sous un commentaire), choisis la raison et envoie. Tu peux aussi écrire à {{email}}. Les contenus les plus graves peuvent également être signalés sur [PHAROS](https://www.internet-signalement.gouv.fr). En cas de danger immédiat, appelle le 17.",
      ] },
      { h: "Ce qui peut arriver", p: [
        "Selon la gravité : rappel des règles, suppression du message, suspension temporaire ou exclusion définitive. On t'explique toujours pourquoi, et tu peux contester la décision à {{email}}.",
      ] },
    ],
  },
  createurs: {
    title: "Conditions des créateurs hébergés",
    maj: "28 décembre 2026",
    sections: [
      { admin: true, box: true, h: "Note de travail (visible de toi seul)", p: [
        "Base rédigée pour la bêta à partir des textes en vigueur (règlement européen sur les services numériques, règlement « P2B » 2019/1150, loi pour la confiance dans l'économie numérique après la loi SREN du 21 mai 2024, Code de la consommation). À faire relire par un professionnel du droit avant d'ouvrir des Stations à d'autres créateurs.",
        "Points à faire valider en priorité : la qualification d'hébergeur (Station Nexus ne doit ni choisir ni mettre en avant les contenus d'une façon qui lui donnerait un rôle actif) ; la répartition des rôles sur les données des lecteurs (article 8) ; le fait que Station Nexus ne relève pas du régime des « services de partage de contenus » (article L137-1 du Code de la propriété intellectuelle), parce que les œuvres sont publiées par leurs propres auteurs ; et le montage de la vente : qui est le vendeur aux yeux de la TVA (article 9 bis du règlement 282/2011), la contribution « diffuseur » si la plateforme reverse des sommes à des artistes-auteurs, et la déclaration DAC7 (objets physiques et commandes seulement).",
        "À compléter avant l'ouverture : le téléphone de Station Nexus (obligatoire pour l'hébergeur, article 1-1 de la loi pour la confiance dans l'économie numérique) ; un endroit où le créateur professionnel saisit ses propres mentions légales.",
      ] },
      { h: "1. Objet", p: [
        "Ces conditions lient {{editeur}} ({{statut}}), qui exploite la plateforme Station Nexus, et chaque créateur qui y ouvre une Station : un espace à son nom, avec son adresse (stationexus.store/<nom>), ses œuvres, son univers et ses lecteurs.",
        "Elles complètent les [conditions générales d'utilisation](/legal/cgu), qui s'appliquent aussi au créateur en tant qu'utilisateur. Elles sont accessibles à tout moment, avant comme après l'ouverture de la Station, et le créateur les accepte expressément en ouvrant sa Station.",
      ] },
      { h: "2. Ouverture d'une Station", p: [
        "Pendant la bêta, une Station s'ouvre sur invitation de Station Nexus. Le créateur doit être majeur, ou avoir l'accord écrit de son représentant légal.",
        "Il choisit le nom et l'adresse de sa Station. Certains noms sont réservés au fonctionnement du site ; un nom trompeur, qui imite une marque ou une autre personne, peut être refusé ou retiré.",
        "Pendant la bêta, l'hébergement d'une Station est gratuit.",
      ] },
      { h: "3. Rôles et responsabilité", p: [
        "Le créateur est l'éditeur de sa Station : il décide de ce qu'il publie et en répond seul (œuvres, textes, images, sons, messages, liens, classements d'âge).",
        "Station Nexus est l'hébergeur de ces contenus. Elle ne les choisit pas et ne les contrôle pas avant leur mise en ligne. Elle agit promptement pour retirer ou rendre inaccessible un contenu manifestement illicite dès qu'elle en a connaissance, notamment par un signalement.",
        "Le créateur modère sa Station (salon, commentaires) et traite les signalements qui la concernent. Station Nexus reçoit une copie de chaque signalement et peut agir elle-même si le créateur ne le fait pas, ou en cas d'urgence.",
        "Station Nexus n'exerce aucune surveillance générale des contenus. Lorsqu'elle a connaissance d'informations laissant soupçonner une infraction qui menace la vie ou la sécurité de personnes, elle prévient les autorités (article 18 du règlement européen sur les services numériques).",
      ] },
      { h: "4. Contenus autorisés", p: [
        "Le créateur garantit détenir tous les droits sur ce qu'il publie (droits d'auteur, droits voisins, droit à l'image, musiques, polices, images de tiers) et garantit Station Nexus contre toute réclamation à ce sujet.",
        "Sont interdits : les contenus illicites, la pornographie, l'incitation à la haine ou à la violence, le harcèlement, toute mise en danger de mineurs, la contrefaçon, et les liens vers de tels contenus. Les [règles de la communauté](/legal/communaute) s'appliquent sur chaque Station.",
        "L'IA générative est interdite sur la Station publique : une image, une illustration, une vidéo, une animation, un film ou une musique créés par une intelligence artificielle ne peuvent être ni publiés, ni vendus, ni servir d'affiche. Les outils d'aide (corriger des fautes, nettoyer un son, faire des sous-titres) restent permis. Dans son Atelier, qui n'est pas public, le créateur travaille avec les outils qu'il veut.",
        "Avant chaque mise en ligne d'une œuvre, le créateur confirme qu'elle ne contient ni pornographie ni IA générative. La date de cette confirmation est conservée.",
        "Une œuvre signalée pour ce motif est examinée par une personne, jamais par un détecteur automatique. Le créateur peut montrer comment il l'a faite (croquis, brouillons, fichiers de travail) avant toute décision.",
        "Le créateur attribue à chaque œuvre le classement d'âge qui lui correspond.",
      ] },
      { h: "5. Droits sur les œuvres", p: [
        "Le créateur reste seul titulaire de ses droits. Il concède à Station Nexus, gratuitement, à titre non exclusif, pour le monde entier et pour la durée d'ouverture de sa Station, le droit de reproduire et de représenter ses contenus aux seules fins de faire fonctionner le service : stockage et sauvegardes, affichage sur sa Station, aperçus des liens partagés, notifications, et présentation de la Station dans le Voyage et, plus tard, sur la place de marché de Station Nexus.",
        "Station Nexus n'utilise pas les œuvres des créateurs pour entraîner un système d'intelligence artificielle, et ne les cède à personne.",
        "Aucune exclusivité : le créateur reste libre de publier et de vendre ses œuvres ailleurs, aux conditions qu'il veut.",
      ] },
      { h: "6. Signalements et retraits", p: [
        "Les signalements suivent la [procédure de signalement et de retrait](/legal/signalement). Le créateur dont un contenu est retiré ou rendu moins visible reçoit un exposé des motifs : ce qui est restreint, les faits, la règle ou la loi en cause, et comment contester.",
        "Une restriction ou une suspension de la Station est motivée au plus tard au moment où elle prend effet. Une fermeture décidée par Station Nexus est annoncée par email au moins 30 jours à l'avance, avec ses motifs, sauf obligation légale, manquements graves ou répétés, ou contenus illicites : le créateur peut, pendant ce délai, expliquer sa situation, et la décision est réexaminée.",
        "Le créateur peut contester toute décision le concernant en écrivant à {{email}} ; sa réclamation est examinée par une personne, gratuitement, et il reçoit une réponse motivée. Il garde le droit de saisir le juge.",
      ] },
      { h: "7. Comment les Stations sont présentées", p: [
        "Les Stations ne sont ni payées ni classées pour être mises en avant. Les règles de présentation (Voyage, Stations amies, destination du jour) sont décrites dans [Comment les Stations sont présentées](/legal/presentation).",
        "La Station de l'exploitant de Station Nexus (Brichel) répond à la racine du site, et les nouvelles fonctions y sont souvent essayées en premier : c'est la seule différence de traitement, et elle est annoncée ici.",
      ] },
      { h: "8. Données des lecteurs", p: [
        "Les comptes des lecteurs sont gérés par Station Nexus, responsable de traitement (voir la [politique de confidentialité](/legal/confidentialite)). Le créateur voit des statistiques de fréquentation anonymes, sans identité des lecteurs.",
        "Le créateur peut écrire aux abonnés de la lettre de sa Station. Il ne s'en sert que pour parler de sa Station, ne copie pas cette liste ailleurs et ne la transmet à personne.",
        "Station Nexus accède aux données des Stations pour les héberger, les sauvegarder, les sécuriser et traiter les signalements ; elle ne les vend pas et ne les utilise pas pour faire concurrence aux créateurs. Le créateur peut récupérer ses contenus à tout moment.",
      ] },
      { h: "9. Vente et soutien", p: [
        "Le créateur peut vendre ses œuvres et proposer des abonnements de soutien depuis sa Station. Il en est le vendeur : il fixe ses prix, et les paiements arrivent directement sur son propre compte Stripe, qu'il ouvre depuis ses Paramètres (« Recevoir mes paiements »). Station Nexus ne détient jamais l'argent des ventes.",
        "Station Nexus prélève automatiquement, sur chaque paiement, une commission de {{commission_vente}} % sur les ventes et de {{commission_abonnement}} % sur les abonnements, en rémunération de son service (hébergement, outils, présentation de la Station). Les frais de Stripe restent à la charge du créateur, selon son contrat avec Stripe. Toute modification de la commission est notifiée par email au moins 15 jours avant (article 11).",
        "Le créateur qui vend est responsable de sa propre situation fiscale et sociale (statut d'artiste-auteur ou de micro-entrepreneur, déclaration de ses revenus). Le lecteur sait toujours s'il achète à un professionnel ou à un particulier.",
        "Pour la vente d'objets physiques (livres imprimés, CD, vinyles, tirages) et de prestations sur commande, la loi oblige Station Nexus à déclarer chaque année au fisc les revenus des vendeurs concernés et à leur en communiquer le relevé (articles 1649 ter A et suivants du Code général des impôts).",
      ] },
      { h: "10. Durée, fermeture et départ", p: [
        "Le créateur peut fermer sa Station à tout moment en écrivant à {{email}}. Avant la fermeture, il peut récupérer ses contenus.",
        "Station Nexus peut mettre fin à la bêta, ou à l'hébergement d'une Station, en prévenant le créateur par email au moins 30 jours à l'avance, avec ses motifs, sauf dans les cas prévus à l'article 6. Les contenus sont alors supprimés dans un délai raisonnable, sous réserve des obligations légales de conservation.",
        "Le service est fourni en l'état pendant la bêta : Station Nexus fait de son mieux pour qu'il soit disponible et sauvegardé, sans garantie de disponibilité continue.",
      ] },
      { h: "11. Modifications et droit applicable", p: [
        "Ces conditions peuvent évoluer. Tout changement est notifié au créateur par email au moins 15 jours avant son entrée en vigueur (plus longtemps s'il demande des adaptations importantes) ; s'il le refuse, il peut fermer sa Station avant cette date, sans frais.",
        "Ces conditions sont soumises au droit français. En cas de désaccord, les parties cherchent d'abord une solution amiable.",
      ] },
    ],
  },
  signalement: {
    title: "Signaler un contenu : la procédure",
    maj: "9 décembre 2026",
    sections: [
      { h: "Qui peut signaler, et quoi", p: [
        "Toute personne, inscrite ou non, peut signaler un contenu qu'elle estime illicite ou contraire aux [règles de la communauté](/legal/communaute) : une œuvre, un message du salon, un message privé, un commentaire ou un profil, sur n'importe quelle Station.",
      ] },
      { h: "Comment signaler", p: [
        "• Avec le bouton « Signaler » (le petit drapeau) à côté du contenu : choisissez la raison, ajoutez une précision si besoin et confirmez votre bonne foi.",
        "• Ou par email à {{email}}, en indiquant : l'adresse exacte du contenu, la raison pour laquelle il vous paraît illicite, vos nom et adresse email, et une déclaration de bonne foi.",
        "Un contenu qui relève d'abus sexuels sur mineurs ou d'exploitation sexuelle d'enfants peut être signalé sans donner son identité.",
        "Un signalement précis (où, quoi, pourquoi) nous permet d'agir sans attendre : il nous donne connaissance du contenu au sens de la loi.",
      ] },
      { h: "Ce qui se passe ensuite", p: [
        "• Vous recevez un accusé de réception avec un numéro de suivi.",
        "• Le signalement est transmis au créateur de la Station concernée et, en copie, à Station Nexus, son hébergeur.",
        "• Il est examiné par un humain, sans système automatisé, dans les meilleurs délais. Un contenu manifestement illicite est retiré promptement ; un contenu qui met un mineur en danger ou relève du terrorisme est traité en priorité.",
        "• Vous êtes informé de la décision : contenu retiré, ou maintenu après examen.",
      ] },
      { h: "Comment nous modérons", p: [
        "Nous ne surveillons pas les contenus de manière générale ; nous agissons sur signalement, sur demande d'une autorité, ou quand un contenu illicite vient à notre connaissance. Les décisions sont prises par des personnes ; aucun outil automatique ne retire ni ne classe les contenus.",
        "Selon la gravité, un contenu peut être retiré, masqué ou rendu inaccessible dans certains pays, et un compte ou une Station peut être averti, suspendu ou fermé. Les règles appliquées sont la loi, les [conditions générales d'utilisation](/legal/cgu) et les [règles de la communauté](/legal/communaute).",
        "Lorsqu'une information laisse soupçonner une infraction menaçant la vie ou la sécurité de personnes, nous prévenons sans attendre les autorités compétentes.",
      ] },
      { h: "Si votre contenu est retiré", p: [
        "Vous recevez un exposé des motifs : ce qui a été retiré ou restreint, les faits en cause, la règle ou la loi appliquée, si un outil automatique a servi (jamais chez nous), et comment contester.",
        "Vous pouvez contester la décision gratuitement en répondant à cet email, dans les 6 mois ; elle est réexaminée par une personne, si possible autre que celle qui l'a prise, et vous recevez une réponse motivée.",
        "Des retraits répétés pour des contenus manifestement illicites peuvent entraîner la suspension du compte ou la fermeture d'une Station, après avertissement.",
      ] },
      { h: "Abus", p: [
        "Présenter à un hébergeur un contenu comme illicite pour le faire retirer, en sachant que c'est faux, est puni d'un an d'emprisonnement et de 15 000 € d'amende (loi pour la confiance dans l'économie numérique). Après avertissement, les auteurs de signalements manifestement infondés et répétés peuvent voir leurs signalements suspendus pour un temps.",
      ] },
      { h: "Autres recours", p: [
        "Les contenus les plus graves (terrorisme, pédocriminalité, haine) peuvent aussi être signalés aux autorités sur [PHAROS](https://www.internet-signalement.gouv.fr). En cas de danger immédiat, appelez le 17 ou le 112.",
        "Vous pouvez aussi saisir le juge, ou adresser une réclamation à l'Arcom, coordinateur pour les services numériques en France, si vous estimez que nous ne respectons pas le règlement européen sur les services numériques.",
        "Point de contact unique pour les autorités et les utilisateurs (règlement européen sur les services numériques, articles 11 et 12) : {{email}}, en français ou en anglais.",
      ] },
    ],
  },
  presentation: {
    title: "Comment les Stations sont présentées",
    maj: "9 décembre 2026",
    sections: [
      { p: [
        "Cette page décrit, comme le demandent le Code de la consommation (article L111-7) et le règlement européen « P2B » (article 5), comment Station Nexus présente les Stations les unes aux autres. Il n'y a aujourd'hui ni place de marché, ni publicité, ni mise en avant payante.",
      ] },
      { h: "Le Voyage (réservé aux créateurs)", p: [
        "• Les départs : toutes les Stations ouvertes, par ordre alphabétique de leur nom. La recherche et le filtre par genre ne font que réduire cette liste.",
        "• La destination du jour : une Station ouverte, qui change chaque jour à tour de rôle dans l'ordre alphabétique, la même pour tout le monde (jamais la vôtre).",
        "• « Je me laisse surprendre » : une Station tirée au hasard, chacune avec la même chance.",
        "• « Stations suivies » : celles que vous avez choisi de suivre.",
      ] },
      { h: "Les Stations amies", p: [
        "Au bas de l'accueil d'une Station, jusqu'à trois Stations amies, choisies librement par son créateur. Station Nexus ne les choisit pas et ne reçoit rien pour elles.",
      ] },
      { h: "Ce qui n'influence pas la présentation", p: [
        "Aucun paiement, aucune commission, aucun lien capitalistique ni contrat particulier ne modifie l'ordre ou la visibilité d'une Station. La Station de l'exploitant de Station Nexus suit les mêmes règles dans le Voyage.",
        "Les Stations en essai ou fermées n'apparaissent pas. Une Station peut être retirée de la présentation à la suite d'un signalement, dans les conditions de la [procédure de signalement](/legal/signalement).",
      ] },
      { h: "Qui publie", p: [
        "Chaque Station est éditée par son créateur, qui peut être un particulier ou un professionnel. Quand une œuvre est vendue, la qualité du vendeur (professionnel ou particulier) est indiquée avant l'achat.",
      ] },
    ],
  },
};

export const DOC_ORDER = [["mentions", "Mentions légales"], ["cgu", "CGU"], ["cgv", "CGV"], ["confidentialite", "Confidentialité"], ["cookies", "Cookies"], ["communaute", "Communauté"], ["signalement", "Signaler"], ["presentation", "Présentation"], ["createurs", "Créateurs"]];
