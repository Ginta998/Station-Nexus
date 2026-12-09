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

// Vivre de sa Station : ce qu'il faut encaisser pour payer sa vie, et ce que ça représente
export const vivre = (seuils = { tva_services: 37500, micro_services: 83600 }) => ({
  id: "vivre",
  titre: "Vivre de ta Station",
  champs: [
    { k: "loyer", g: "Tes charges", l: "Loyer", min: 0, max: 2000, step: 10, def: 750, suf: " €" },
    { k: "energie", l: "Électricité, eau, gaz", min: 0, max: 400, step: 5, def: 70, suf: " €" },
    { k: "autres", l: "Autres charges (téléphone, internet, assurances, transports, abonnements)", min: 0, max: 1000, step: 10, def: 200, suf: " €" },
    { k: "nourriture", l: "Nourriture", min: 0, max: 1000, step: 10, def: 350, suf: " €" },
    { k: "plaisir", l: "Sorties, imprévus, vêtements", min: 0, max: 1000, step: 10, def: 150, suf: " €" },
    { k: "epargne", l: "Épargne de côté", min: 0, max: 30, def: 10, suf: " %" },
    { k: "statut", g: "Ton activité", l: "Ton activité", type: "menu", def: "bnc", options: Object.entries(STATUTS).map(([k, s]) => [k, s.t]) },
    { k: "vl", l: "Impôt payé avec l'Urssaf (versement libératoire)", type: "interrupteur", def: true },
    { k: "frais", l: "Frais de paiement moyens", min: 0, max: 8, step: 0.5, def: 3, suf: " %" },
    { k: "psout", g: "Tes prix", l: "Prix de tes soutiens", type: "menu", def: 10, options: [[5, "5 €/mois"], [10, "10 €/mois"], [15, "15 €/mois"]] },
    { k: "pvente", l: "Prix moyen d'une création", min: 2, max: 60, def: 8, suf: " €" },
    { k: "part", l: "Part venant des soutiens", min: 0, max: 100, step: 5, def: 50, suf: " %" },
    { k: "comcrea", l: "Commission moyenne d'un créateur hébergé, par mois", min: 5, max: 1000, step: 5, def: 125, suf: " €" },
  ],
  calcul: ({ loyer, energie, autres, nourriture, plaisir, epargne, statut, vl, frais, psout, pvente, part, comcrea }) => {
    const S = STATUTS[statut] || STATUTS.bnc;
    const charges = loyer + energie + autres + nourriture + plaisir;
    const besoin = charges * (1 + epargne / 100);
    const taux = S.cotis + (vl ? S.vl : 0) + frais / 100;
    const ca = taux < 1 ? besoin / (1 - taux) : 0;
    const prelev = ca * (S.cotis + (vl ? S.vl : 0));
    const an = ca * 12;
    const soutiens = ca * part / 100 / psout, ventes = ca * (100 - part) / 100 / pvente;
    return {
      titre: "Par mois",
      cartes: [
        { l: "Ta vie coûte", v: eur(charges), s: epargne ? `${eur(besoin)} avec l'épargne` : "" },
        { l: "Tu dois encaisser", v: eur(ca), fort: true, s: `${eur(an)} par an` },
        { l: vl ? "Urssaf et impôt" : "Urssaf", v: eur(prelev), s: `${Math.round((S.cotis + (vl ? S.vl : 0)) * 1000) / 10} % du chiffre d'affaires` },
        { l: "Frais de paiement", v: eur(ca * frais / 100) },
      ],
      titreEquivalents: "Pour y arriver, chaque mois",
      equivalents: [
        { v: `${nb(soutiens)} soutiens`, l: `à ${psout} € et ${nb(ventes)} ventes à ${pvente} € (ton mélange)` },
        { v: `${nb(ca / psout)} soutiens`, l: `à ${psout} €, sans aucune vente` },
        { v: `${nb(ca / pvente)} ventes`, l: `à ${pvente} €, sans aucun soutien` },
        { v: `${nb(ca / comcrea)} créateurs`, l: `hébergés à ${eur(comcrea)} de commission chacun` },
      ],
      jauges: [{ l: `Franchise de TVA, ${eur(seuils.tva_services)}`, pct: an / seuils.tva_services * 100 }, { l: `Plafond micro, ${eur(seuils.micro_services)}`, pct: an / seuils.micro_services * 100 }],
      phrase: an > seuils.tva_services ? "À ce niveau, tu dépasses la franchise de TVA : prévois la TVA dans tes prix, et parles-en à ton expert-comptable." : `Il te reste ${eur(seuils.tva_services - an)} de marge sous la franchise de TVA sur l'année.`,
    };
  },
  note: "Taux 2026 de la micro-entreprise, formation professionnelle comprise (vérifiés le 9 décembre 2026). Sans versement libératoire, l'impôt sur le revenu se calcule à part, selon ton foyer. Ne compte ni la CFE ni la mutuelle. Chiffres simulés.",
});
