// ce que l'affiche sait déjà de l'œuvre : rien à retaper (léger : se charge sans l'atelier)
export const deAuteur = (nom) => (nom ? (/^[aeiouyhàâéèêëîïôû]/i.test(nom) ? "D'" : "De ") + nom : "");
export const texteAffiche = (c, auteur) => ({ titre: c.title || "", sous: deAuteur(auteur), accroche: c.tagline || "", genre: c.univers || "", credits: (c.credits || []).filter((x) => x?.name).slice(0, 4).map((x) => (x.role ? `${x.role} ${x.name}` : x.name)).join(" · "), signe: c.kanji || "" });
