// Faire connaissance (8 décembre 2026). Après quelques conversations, Inès et Rei te demandent si tu préfères le « tu »
// ou le « vous », et comment t'appeler (ton nom, ou « Monsieur » / « Madame » suivi du nom, si on se vouvoie).
// Ensuite, de temps en temps, une question pour mieux te connaître ; ta réponse est gardée et elles s'en souviennent.
// Les textes portent ⟨forme tu¦forme vous⟩ ; « @start » reprend la conversation normale.
const nomOu = (c, x) => (c.pseudo || c.nom ? x : "");

const NOM = (who) => ({
  nom: { expr: who === "rei" ? "sourire" : "neutre", say: who === "rei" ? "*elle se gratte la nuque* Et je ⟨t'¦vous ⟩appelle comment, du coup ?" : "Et je ⟨t'¦vous ⟩appelle comment ?",
    choices: [
      { me: (c) => (c.pseudo || c.nom ? `Par mon nom : ${c.pseudo || c.nom}.` : "Par mon nom, tout simplement."), act: "eq:civ:-", go: "accord" },
      { me: "« Monsieur », avec mon nom.", act: "eq:civ:M", go: "nom_ok", if: () => true },
      { me: "« Madame », avec mon nom.", act: "eq:civ:F", go: "nom_ok" },
      { me: "Comme ça ⟨te¦vous⟩ vient.", act: "eq:civ:-", go: "accord" },
    ] },
  // sans « Monsieur » ni « Madame », elles demandent comment accorder leurs phrases (« prêt » ou « prête »)
  accord: { expr: "neutre", say: who === "rei" ? "Et quand je parle de ⟨toi¦vous⟩ : je dis « ⟨t'es¦vous êtes⟩ prêt » ou « prête » ? Je préfère demander que me planter." : "Une dernière chose, pour mes phrases : « prêt » ou « prête » ? Je préfère demander que supposer.",
    choices: [{ me: "« Prêt ».", act: "eq:gen:M", go: "nom_ok" }, { me: "« Prête ».", act: "eq:gen:F", go: "nom_ok" }, { me: "Ni l'un ni l'autre, ou les deux.", act: "eq:gen:-", go: "nom_ok" }] },
  nom_ok: { expr: "sourire", say: who === "rei" ? ["C'est noté. *elle l'écrit sur un bout de papier, le colle sur l'établi* Comme ça, je ne me tromperai pas.", "Noté ! Sur mon trousseau. Enfin, dans ma tête. C'est presque pareil."] : ["*elle l'écrit dans la marge du registre* Noté.", "Bien. *elle le note* Je ne me tromperai pas."], next: "@start" },
});

// Avant une question personnelle (perso: true), elles demandent la permission. « Pas maintenant » ne change rien :
// elles ne reposent la question que bien plus tard, et plus du tout après deux refus.
export const PERMISSION = {
  rei: { expr: "neutre", say: "*Elle range sa clé dans sa poche.* Je peux ⟨te¦vous⟩ poser une question ? Pas sur l'Atelier, cette fois : sur ⟨toi¦vous⟩. ⟨Tu as¦Vous avez⟩ le droit de dire non.",
    oui: "D'accord, je t'écoute.", non: "Pas maintenant.", refus: "*Elle lève les deux mains.* Aucun souci. Je retourne à mes boulons." },
  ines: { expr: "serieuse", say: "*Elle pose sa plume, ce qui chez elle est un événement.* J'aimerais ⟨te¦vous⟩ poser une question plus personnelle. Rien d'obligatoire : ⟨tu peux¦vous pouvez⟩ me dire non, je ne le prendrai pas mal.",
    oui: "Vas-y, je t'écoute.", non: "Pas maintenant.", refus: "*Elle reprend sa plume.* Entendu. Je ne la noterai nulle part." },
};

export const CONNAITRE = {
  rei: {
    adr: { nodes: {
      a: { expr: "rougit", say: (c) => `*elle pose sa clé, s'essuie les mains sur sa combinaison* Dis${nomOu(c, ", " + (c.pseudo || c.nom))}… ça fait un moment qu'on se croise. Je te tutoie depuis le début, je ne t'ai même pas demandé.\nÇa te va ? Ou tu préfères le « vous » ? Je vais me tromper, je préviens. Mais je ferai des efforts.`,
        choices: [{ me: "Tutoie-moi, Rei. C'est parfait.", act: "eq:adr:rei:tu", go: "tu" }, { me: "Je préfère le « vous », si ça ne te dérange pas.", act: "eq:adr:rei:vous", go: "vous" }] },
      tu: { expr: "heureuse", say: "*grand sourire* Ouf. Le « vous », je l'ai essayé une fois avec Mina. J'ai dit « vous voulez un boulon ». Elle a ri pendant une semaine.", next: "nom" },
      vous: { expr: "surprise", say: "*elle se redresse, très droite* D'accord ! Vous. Vous, vous, vous. *elle tient deux secondes* …Je vais m'entraîner. Mina dira que je progresse.", next: "nom" },
      ...NOM("rei"),
    } },
    q: [
      { id: "rythme", apres: 5, nodes: {
        a: { expr: "neutre", say: "*elle visse sans regarder* Question d'ingénieure. ⟨Tu travailles¦Vous travaillez⟩ mieux le jour ou la nuit ? Je règle les lampes de l'Atelier en fonction.",
          choices: [{ me: "Le matin, tôt.", act: "eq:kn:rei:rythme:matin", go: "matin" }, { me: "La nuit, quand tout dort.", act: "eq:kn:rei:rythme:nuit", go: "nuit" }, { me: "Quand ça vient. Aucune règle.", act: "eq:kn:rei:rythme:libre", go: "libre" }] },
        matin: { expr: "sourire", say: "Lumière blanche, alors. Et le café prêt à six heures. *elle note* Sayuri aussi est du matin. Vous auriez des choses à vous dire.", next: "@start" },
        nuit: { expr: "heureuse", say: "Je le savais ! *elle claque des doigts* Lumière ambre, radio basse. Les oiseaux de nuit, je les reconnais : ils frappent moins fort.", next: "@start" },
        libre: { expr: "sourire", say: "Aucune règle. *elle rit* C'est la pire réponse pour une mécano. Et la plus honnête. Je laisse tout allumé, alors.", next: "@start" },
      } },
      { id: "art", apres: 8, perso: true, nodes: {
        a: { expr: "neutre", say: "*elle s'assoit sur une caisse* Je fais tourner l'Atelier, mais je ne ⟨t'ai¦vous ai⟩ jamais demandé : dans ce que ⟨tu crées¦vous créez⟩, qu'est-ce qui ⟨te¦vous⟩ fait vibrer, au fond ?",
          choices: [{ me: "Écrire.", act: "eq:kn:rei:art:ecrire", go: "r" }, { me: "Dessiner, peindre.", act: "eq:kn:rei:art:dessin", go: "r" }, { me: "Filmer, raconter en images.", act: "eq:kn:rei:art:film", go: "r" }, { me: "La musique.", act: "eq:kn:rei:art:musique", go: "r" }, { me: "Tout à la fois.", act: "eq:kn:rei:art:tout", go: "r" }] },
        r: { expr: "heureuse", say: "*elle sourit, les yeux dans le vague* C'est beau, d'avoir un truc qui fait vibrer. Moi c'est les moteurs. Et un carnet, mais ça, c'est une autre histoire.\nJe vais demander à Élise ce qu'elle a dans son labo pour ça.", next: "@start" },
      } },
      { id: "stop", apres: 11, perso: true, nodes: {
        a: { expr: "inquiete", say: "*elle repose son tournevis* Je peux ⟨te¦vous⟩ poser une question bizarre ? Qu'est-ce qui ⟨t'arrête¦vous arrête⟩, d'habitude ? Quand ⟨tu ne crées¦vous ne créez⟩ pas. Moi, c'est la faim. Et Sayuri.",
          choices: [{ me: "La fatigue.", act: "eq:kn:rei:stop:fatigue", go: "fatigue" }, { me: "Le doute.", act: "eq:kn:rei:stop:doute", go: "doute" }, { me: "Le reste de la vie.", act: "eq:kn:rei:stop:vie", go: "vie" }, { me: "Je préfère ne pas en parler.", act: "eq:kn:rei:stop:garde", go: "garde" }] },
        fatigue: { expr: "serieuse", say: "Alors je ⟨te¦vous⟩ dirai d'aller dormir. Souvent. ⟨Tu vas¦Vous allez⟩ me trouver pénible. C'est un risque que je prends.", next: "@start" },
        doute: { expr: "neutre", say: "*elle hoche la tête, lentement* Le doute, c'est une vis mal serrée. Ça fait du bruit, mais ça tient.\nQuand ça grince trop, ⟨viens¦venez⟩ me voir. On écoute le bruit ensemble.", next: "@start" },
        garde: { expr: "sourire", say: "*Elle reprend son tournevis.* Pas de souci. Je ne démonte que les machines, pas les gens.", next: "@start" },
        vie: { expr: "sourire", say: "Le reste de la vie. *elle rit doucement* Il arrive toujours au mauvais moment, celui-là. L'Atelier attendra. Il sait faire.", next: "@start" },
      } },
    ],
  },
  ines: {
    adr: { nodes: {
      a: { expr: "serieuse", say: (c) => `*elle pose sa plume, croise les bras* Une question, et je n'aime pas tourner autour.\nJe vous vouvoie depuis le début${nomOu(c, ", " + (c.pseudo || c.nom))}. Ici, entre nous, on se tutoie toutes. Sauf Mina : Mina vouvoierait la machine à café.\nAlors : « tu » ou « vous » ?`,
        choices: [{ me: "« Tu », ce sera plus simple.", act: "eq:adr:ines:tu", go: "tu" }, { me: "Je préfère le « vous ».", act: "eq:adr:ines:vous", go: "vous" }] },
      tu: { expr: "sourire", say: "*le coin de sa bouche bouge* Tant mieux. Le « vous », ça me donne l'impression d'être un guichet.\nNe le dis pas à Mina. Elle me ferait un exposé sur la tenue.", next: "nom" },
      vous: { expr: "neutre", say: "Comme vous voudrez. *elle reprend sa plume* Ce n'est pas de la froideur, d'ailleurs. Chez moi, le « vous », c'est une forme de respect. Mina dirait de la tenue. Moi je dis du respect.", next: "nom" },
      ...NOM("ines"),
    } },
    q: [
      { id: "debut", apres: 13, perso: true, nodes: {
        a: { expr: "neutre", say: "*elle referme le registre sur son doigt* Qu'est-ce qui ⟨t'a¦vous a⟩ donné envie de créer, la toute première fois ? Seulement si ⟨tu as¦vous avez⟩ envie de le dire.",
          choices: [{ me: "Une œuvre qui m'a renversé·e.", act: "eq:kn:ines:debut:oeuvre", go: "oeuvre" }, { me: "Une personne qui y a cru.", act: "eq:kn:ines:debut:personne", go: "personne" }, { me: "Je ne sais plus. J'ai toujours fait ça.", act: "eq:kn:ines:debut:toujours", go: "toujours" }, { me: "Je préfère garder ça pour moi.", act: "eq:kn:ines:debut:garde", go: "garde" }] },
        oeuvre: { expr: "sourire", say: "C'est presque toujours ça. Une œuvre qui ouvre une porte, et on passe sa vie à essayer d'en ouvrir une à son tour.\n*un temps* La mienne, c'était un carnet. Je ⟨te¦vous⟩ raconterai, un jour.", next: "@start" },
        personne: { expr: "neutre", say: "*elle écrit quelque chose dans la marge* Cette personne-là, ⟨garde-la¦gardez-la⟩. Les gens qui y croient avant nous sont plus rares que les œuvres.", next: "@start" },
        garde: { expr: "neutre", say: "*Elle hoche la tête et referme le registre.* C'est une bonne réponse aussi. Certaines choses se conservent mieux sans témoin.", next: "@start" },
        toujours: { expr: "sourire", say: "Alors ce n'est pas un métier, c'est une façon de respirer. *elle reprend sa plume* Je connais. Je classe depuis que je sais lire.", next: "@start" },
      } },
      { id: "brouillons", apres: 5, nodes: {
        a: { expr: "serieuse", say: "Question de conservatrice. ⟨Tu montres tes¦Vous montrez vos⟩ brouillons, ⟨toi¦vous⟩ ? Les ratures, les versions ratées ?",
          choices: [{ me: "Jamais. Personne ne les voit.", act: "eq:kn:ines:brouillons:jamais", go: "jamais" }, { me: "Parfois, à des proches.", act: "eq:kn:ines:brouillons:parfois", go: "parfois" }, { me: "Oui, j'aime montrer le chemin.", act: "eq:kn:ines:brouillons:oui", go: "oui" }] },
        jamais: { expr: "neutre", say: "*elle pose la plume* Je ne vais pas ⟨te¦vous⟩ faire la morale. Mais ⟨garde-les¦gardez-les⟩. Toutes. À Alexandrie, ce sont les brouillons qui m'ont permis de rendre leurs noms à des gens. Pas les œuvres finies.", next: "@start" },
        parfois: { expr: "sourire", say: "C'est sage. Un brouillon, ça se montre comme une maison en travaux : à ceux qui savent regarder sans juger.", next: "@start" },
        oui: { expr: "heureuse", say: "*elle sourit vraiment, pour une fois* Alors ⟨tu es¦vous êtes⟩ de ceux que je préfère. Les lecteurs adorent voir les mains derrière l'œuvre. Mina dira que ça fait désordre. Mina se trompe.", next: "@start" },
      } },
      { id: "critique", apres: 9, nodes: {
        a: { expr: "neutre", say: "Je vais ⟨te¦vous⟩ demander ça parce que je suis brutale, on me le reproche assez. Quand quelqu'un regarde ⟨ton¦votre⟩ travail, ⟨tu préfères¦vous préférez⟩ qu'on ⟨te¦vous⟩ dise quoi ?",
          choices: [{ me: "La vérité, même si elle pique.", act: "eq:kn:ines:critique:vrai", go: "vrai" }, { me: "D'abord ce qui marche.", act: "eq:kn:ines:critique:doux", go: "doux" }, { me: "Rien. Juste qu'on regarde.", act: "eq:kn:ines:critique:rien", go: "rien" }] },
        vrai: { expr: "sourire", say: "Parfait. Je n'ai que ça en stock. *elle reprend son registre* Mina dira que je manque de tact. J'en manque. Mais je ne mens jamais sur une œuvre.", next: "@start" },
        doux: { expr: "rougit", say: "*elle pince les lèvres* D'accord. Je commencerai par ce qui marche. Je vais devoir m'entraîner. Ne ⟨te moque¦vous moquez⟩ pas.", next: "@start" },
        rien: { expr: "neutre", say: "*un long silence* Je comprends. Parfois on n'a besoin que de ça : quelqu'un qui reste devant l'œuvre. Je saurai me taire. Ça m'arrive.", next: "@start" },
      } },
    ],
  },
};
