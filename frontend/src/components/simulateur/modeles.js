// Les modèles de simulateur. Chacun : des réglages et un calcul. Les taux sont ceux de 2026 (vérifiés le 9 décembre 2026) ;
// ils se changent ici, à un seul endroit.
const eur = (x, dec = 0) => `${(x || 0).toLocaleString("fr-FR", { minimumFractionDigits: dec, maximumFractionDigits: dec })} €`;
const nb = (x) => Math.ceil(x).toLocaleString("fr-FR");
const STRIPE_PCT = 0.015, STRIPE_FIXE = 0.25; // cartes européennes standard
// cotisations micro-entrepreneur 2026, formation professionnelle comprise ; versement libératoire de l'impôt
export const STATUTS = {
  bic: { t: "Prestations de services (BIC) : 21,5 %", cotis: 0.215, vl: 0.017 },
  bnc: { t: "Prestations libérales (BNC) : 25,8 %", cotis: 0.258, vl: 0.022 },
};

// Ce que gagnent un créateur et la plateforme, comparé à Steam
export const commissions = (seuils = { tva_services: 37500, micro_services: 83600 }) => ({
  id: "commissions",
  titre: "Les commissions",
  champs: [
    { k: "com", g: "Les créateurs", l: "Commission", min: 0, max: 30, def: 10, suf: " %" },
    { k: "ab", l: "Soutiens par créateur", min: 0, max: 500, step: 5, def: 60 },
    { k: "pab", l: "Prix du soutien", type: "menu", def: 10, options: [[5, "5 €/mois"], [10, "10 €/mois"], [15, "15 €/mois"]] },
    { k: "ve", l: "Ventes par mois", min: 0, max: 500, step: 5, def: 40 },
    { k: "pv", l: "Prix d'une création", min: 2, max: 40, def: 8, suf: " €" },
    { k: "nc", l: "Créateurs hébergés", min: 1, max: 300, def: 20 },
  ],
  calcul: ({ com, ab, pab, ve, pv, nc }) => {
    const brut = ab * pab + ve * pv, n = ab + ve;
    const stripe = brut * STRIPE_PCT + n * STRIPE_FIXE, cm = brut * com / 100, net = brut - stripe - cm;
    const an = cm * 12 * nc;
    return {
      titre: "Un créateur, par mois",
      cartes: [
        { l: "Ventes et soutiens", v: eur(brut, 2) },
        { l: "Il garde (après Stripe)", v: eur(net, 2), s: brut ? `${Math.round(net / brut * 100)} %` : "" },
        { l: "Ta commission", v: eur(cm, 2) },
        { l: "Il garderait sur Steam", v: eur(brut * 0.7, 2), s: "70 %" },
        { l: "Toi, par an, avec tous", v: eur(an), fort: true },
      ],
      jauges: [{ l: `Franchise de TVA, ${eur(seuils.tva_services)}`, pct: an / seuils.tva_services * 100 }, { l: `Plafond micro, ${eur(seuils.micro_services)}`, pct: an / seuils.micro_services * 100 }],
      phrase: cm > 0 ? `La franchise de TVA est atteinte à partir de ${nb(seuils.tva_services / (cm * 12))} créateurs comme celui-ci, le plafond micro à ${nb(seuils.micro_services / (cm * 12))}.` : "Sans commission, tu ne gagnes rien sur leurs ventes.",
    };
  },
  note: "Stripe : 1,5 % + 0,25 € par paiement (cartes européennes standard), payé par le créateur. Tes propres ventes ne sont pas comptées ici. Chiffres simulés.",
});

// Vivre de sa Station : quitter la maison, payer son loyer et sa vie. Quelle commission, combien de créateurs, combien de ventes ?
export const vivre = () => ({
  id: "vivre",
  titre: "Vivre de ta Station",
  champs: [
    { k: "loyer", g: "Ton futur logement", l: "Loyer, charges comprises", min: 300, max: 2000, step: 10, def: 750, suf: " €" },
    { k: "energie", l: "Électricité, eau, internet", min: 0, max: 400, step: 5, def: 100, suf: " €" },
    { k: "assurance", l: "Assurance habitation", min: 0, max: 60, step: 1, def: 15, suf: " €" },
    { k: "nourriture", g: "Ta vie", l: "Nourriture", min: 0, max: 1000, step: 10, def: 300, suf: " €" },
    { k: "transport", l: "Transports", min: 0, max: 400, step: 5, def: 90, suf: " €" },
    { k: "telephone", l: "Téléphone et abonnements", min: 0, max: 200, step: 5, def: 40, suf: " €" },
    { k: "autres", l: "Sorties, vêtements, imprévus", min: 0, max: 800, step: 10, def: 150, suf: " €" },
    { k: "perso", g: "Tes revenus Station", l: "Tes ventes et soutiens, par mois", min: 0, max: 5000, step: 50, def: 400, suf: " €" },
    { k: "nc", l: "Créateurs hébergés", min: 0, max: 300, def: 10 },
    { k: "vc", l: "Ventes d'un créateur, par mois", min: 50, max: 5000, step: 50, def: 800, suf: " €" },
    { k: "com", l: "Ta commission", min: 0, max: 30, def: 10, suf: " %" },
    { k: "urssaf", g: "À garder de côté", l: "Pour l'Urssaf (environ un quart de ce que tu encaisses)", min: 0, max: 30, def: 25, suf: " %" },
  ],
  calcul: ({ loyer, energie, assurance, nourriture, transport, telephone, autres, perso, nc, vc, com, urssaf }) => {
    const vie = loyer + energie + assurance + nourriture + transport + telephone + autres;
    const garde = 1 - urssaf / 100;
    const commissions = nc * vc * com / 100;
    const encaisse = perso + commissions;
    const dispo = encaisse * garde;
    const ecart = dispo - vie;
    const brutNecessaire = garde > 0 ? vie / garde : 0;          // ce qu'il faut encaisser pour vivre
    const manque = Math.max(0, brutNecessaire - encaisse);
    const comNecessaire = nc * vc > 0 ? Math.max(0, (brutNecessaire - perso) / (nc * vc) * 100) : null;
    const creaNecessaires = vc * com > 0 ? Math.max(0, Math.ceil((brutNecessaire - perso) / (vc * com / 100))) : null;
    const persoNecessaire = Math.max(0, brutNecessaire - commissions);
    const troisFois = loyer * 3;
    const objCom = comNecessaire == null ? "Ajoute des créateurs" : comNecessaire > 30 ? `Plus de 30 % : pas réaliste avec ${nc} créateur${nc > 1 ? "s" : ""}` : `${(Math.ceil(comNecessaire * 10) / 10).toLocaleString("fr-FR")} %`;
    return {
      titre: "Par mois",
      cartes: [
        { l: "Ta vie coûte", v: eur(vie), s: `dont ${eur(loyer)} de loyer` },
        { l: "Tu encaisses", v: eur(encaisse), s: `${eur(perso)} de tes ventes, ${eur(commissions)} de commissions` },
        { l: "Il te reste pour vivre", v: eur(dispo), s: urssaf ? `après ${urssaf} % mis de côté` : "" },
        { l: ecart >= 0 ? "Il te reste à la fin du mois" : "Il te manque", v: eur(Math.abs(ecart)), fort: true, s: ecart >= 0 ? "tu peux vivre et payer ton loyer" : `soit ${eur(manque)} à encaisser en plus` },
      ],
      titreEquivalents: ecart >= 0 ? "Tu y es déjà. Pour garder de la marge :" : "Pour y arriver, au choix",
      equivalents: [
        { v: objCom, l: `de commission, avec tes ${nc} créateurs et tes ventes actuelles` },
        { v: creaNecessaires == null ? "—" : `${nb(creaNecessaires)} créateurs`, l: `à ${com} % de commission, avec tes ventes actuelles` },
        { v: eur(persoNecessaire), l: "de tes propres ventes par mois, avec tes créateurs actuels" },
        { v: `${nb(persoNecessaire / 10)} soutiens`, l: "à 10 €, si tout venait de tes soutiens" },
      ],
      jauges: [
        { l: "Ta vie est couverte", pct: vie ? dispo / vie * 100 : 0, bon: true },
        { l: `Ce que demandent les propriétaires : 3 fois le loyer, ${eur(troisFois)} par mois`, pct: troisFois ? dispo / troisFois * 100 : 0, bon: true },
      ],
      phrase: dispo >= troisFois ? "Ton revenu passe la règle des 3 fois le loyer : ton dossier de location sera solide." : ecart >= 0 ? `Tu peux vivre, mais un propriétaire regardera souvent 3 fois le loyer (${eur(troisFois)}) : prévois un garant ou la garantie Visale pour ton dossier.` : "Ajuste ta commission, le nombre de créateurs ou tes ventes jusqu'à ce que la première jauge soit pleine.",
    };
  },
  note: "Mettre de côté environ un quart de ce que tu encaisses couvre tes cotisations à l'Urssaf (25,8 % en BNC, 21,5 % en BIC en 2026). Les ventes des créateurs sont ce qu'ils encaissent ; ta commission est calculée dessus. Chiffres simulés.",
});
