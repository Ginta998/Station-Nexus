// Les licences d'une œuvre (droits d'auteur), comme sur itch.io : une par œuvre, choisie en un geste, expliquée en clair.
// Par défaut : « Tous droits réservés » (le droit d'auteur français s'applique sans rien faire).
// ok : ce que le public a le droit de faire ; chaque licence Creative Commons renvoie à son texte officiel.
export const LICENSES = [
  { k: "tous-droits", n: "Tous droits réservés", s: "©", d: "Personne ne peut copier, partager, modifier ou revendre l'œuvre sans ton accord.", ok: { partage: false, modif: false, commerce: false } },
  { k: "perso", n: "Usage personnel seulement", s: "©", d: "On peut lire, regarder, télécharger pour soi. Pas de partage public, pas de revente.", ok: { partage: false, modif: false, commerce: false } },
  { k: "cc-by", n: "CC BY", s: "CC", d: "Libre de partager et d'adapter, même pour un usage commercial, en te citant.", ok: { partage: true, modif: true, commerce: true }, url: "https://creativecommons.org/licenses/by/4.0/deed.fr" },
  { k: "cc-by-sa", n: "CC BY-SA", s: "CC", d: "Comme CC BY, et les adaptations doivent garder la même licence.", ok: { partage: true, modif: true, commerce: true }, url: "https://creativecommons.org/licenses/by-sa/4.0/deed.fr" },
  { k: "cc-by-nc", n: "CC BY-NC", s: "CC", d: "Partage et adaptation autorisés en te citant, jamais pour gagner de l'argent.", ok: { partage: true, modif: true, commerce: false }, url: "https://creativecommons.org/licenses/by-nc/4.0/deed.fr" },
  { k: "cc-by-nc-sa", n: "CC BY-NC-SA", s: "CC", d: "Comme CC BY-NC, et les adaptations gardent la même licence.", ok: { partage: true, modif: true, commerce: false }, url: "https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr" },
  { k: "cc-by-nd", n: "CC BY-ND", s: "CC", d: "Partage autorisé tel quel, en te citant ; aucune modification.", ok: { partage: true, modif: false, commerce: true }, url: "https://creativecommons.org/licenses/by-nd/4.0/deed.fr" },
  { k: "cc-by-nc-nd", n: "CC BY-NC-ND", s: "CC", d: "Partage tel quel en te citant, sans modification ni usage commercial.", ok: { partage: true, modif: false, commerce: false }, url: "https://creativecommons.org/licenses/by-nc-nd/4.0/deed.fr" },
  { k: "cc0", n: "CC0 · domaine public", s: "CC0", d: "Tu renonces à tes droits : chacun peut tout faire, sans même te citer.", ok: { partage: true, modif: true, commerce: true }, url: "https://creativecommons.org/publicdomain/zero/1.0/deed.fr" },
  { k: "commerciale", n: "Licence commerciale sur demande", s: "€", d: "Tous droits réservés ; une licence d'utilisation (commerciale, revente, adaptation) peut s'acheter auprès de toi.", ok: { partage: false, modif: false, commerce: false } },
];
export const DEFAULT_LICENSE = "tous-droits";
export const licenseOf = (it) => LICENSES.find((l) => l.k === (it?.license || DEFAULT_LICENSE)) || LICENSES[0];
