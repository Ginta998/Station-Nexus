// 23 déc. (Brichel : « les thèmes des planètes et des nébuleuses sont trop statiques ») : ce qui bouge dans chaque fond.
// Unités : les pixels de l'image (1600 × 900). foyer : ce qu'on garde au centre sur un écran étroit (téléphone).
// astres : [cx, cy, rayon, surface, danse] (surface : vitesse à laquelle le sol défile ; danse : px de flottement)
// feux : [x, y, rayon, force, rythme] (étoiles qui scintillent, braises, cœurs qui battent)
// nuage : px d'ondulation du ciel ; ellipse : [cx, cy, aplatissement] le nuage tourne autour ; galaxie : [cx, cy, rayon, aplatissement, inclinaison]
// coule : part du nuage qui s'écoule (peu quand il y a des points lumineux, sinon on les voit en double)
// flamme : [cx, cy, rayon, force] ce qui est lumineux vacille ; ombres : des ombres passent sur la matière ; etoiles / filantes : 0 à 1
export const VIES = {
  "esp-01": { foyer: 640, nuage: 32, ellipse: [615, 380, 0.4], feux: [[615, 354, 260, 0.28, 0.5]], etoiles: 0.5, filantes: 0.5 },
  "esp-02": { foyer: 1230, astres: [[1392, 364, 134, 14, 7]], nuage: 38, feux: [[1302, 243, 70, 0.6, 1]], etoiles: 0.8, filantes: 1 },
  "esp-03": { foyer: 1010, astres: [[1068, 463, 175, 18, 6]], nuage: 38, feux: [[951, 321, 60, 0.7, 1]], etoiles: 0.8, filantes: 1 },
  "esp-04": { foyer: 540, astres: [[169, 373, 420, 22, 5]], derive: 20, feux: [[627, 123, 120, 0.5, 0.9]], etoiles: 0.6, filantes: 0.6 },
  "esp-05": { foyer: 1120, astres: [[1745, 502, 774, 26, 0]], feux: [[1011, 171, 90, 0.7, 1]], etoiles: 1, filantes: 1 },
  "esp-06": { foyer: 780, astres: [[990, 3597, 3212, 34, 0]], feux: [[732, 378, 80, 0.6, 0.8]], etoiles: 1, filantes: 1 },
  "esp-07": { foyer: 780, nuage: 36, feux: [[795, 330, 90, 0.7, 1]], etoiles: 0.9, filantes: 0.7 },
  "esp-08": { foyer: 560, astres: [[814, 3727, 3202, 40, 0]], feux: [[459, 450, 60, 0.8, 1]], etoiles: 1, filantes: 1 },
  "esp-09": { foyer: 813, astres: [[813, 449, 131, 16, 9]], anneau: 1, feux: [[702, 360, 60, 0.7, 1]], etoiles: 1, filantes: 1 },
  "esp-10": { foyer: 730, astres: [[565, 306, 115, 8, 6], [1646, 841, 492, 24, 0]], feux: [[789, 450, 170, 0.45, 0.7]], etoiles: 0.8, filantes: 0.8 },
  "esp-11": { foyer: 795, galaxie: [800, 456, 430, 0.68, 0.14], etoiles: 1, filantes: 0.8 },
  "esp-12": { foyer: 850, astres: [[857, 4204, 3656, 34, 0]], flammes: 1, etoiles: 0.8, filantes: 0.5 },
  "esp-13": { foyer: 860, nuage: 46, coule: 0.12, feux: [[1245, 294, 110, 0.5, 0.7], [330, 483, 40, 0.7, 1.1]], etoiles: 1, filantes: 0.8 },
  "esp-14": { foyer: 560, nuage: 46, coule: 0.2, etoiles: 1, filantes: 1 },
  "esp-15": { foyer: 860, astres: [[697, 444, 388, 18, 7]], feux: [[993, 165, 100, 0.6, 0.9]], etoiles: 1, filantes: 1 },
  "cha-01": { foyer: 900, ombres: 0.35, flamme: [860, 330, 420, 0.35] },
  "cha-02": { foyer: 825, ombres: 0.28, flamme: [825, 400, 380, 0.75], souffle: 1 },
  "cha-03": { foyer: 1390, ombres: 0.35, flamme: [1520, 760, 330, 0.75] },
  "cha-04": { foyer: 500, ombres: 0.4 },
  "cha-05": { foyer: 1330, ombres: 0.28, flamme: [1400, 700, 320, 0.8] },
  "cha-06": { foyer: 870, astres: [[870, 411, 74, 12, 9]], feux: [[870, 411, 330, 0.3, 0.8]] },
  "cha-07": { foyer: 837, astres: [[837, 405, 74, 12, 9]], feux: [[837, 405, 230, 0.35, 0.8]], ombres: 0.25 },
  "cha-08": { foyer: 850, ombres: 0.22, flamme: [850, 430, 420, 1] },
  "cha-09": { foyer: 1330, ombres: 0.22, flamme: [1377, 620, 330, 0.9] },
  "cha-10": { foyer: 1300, ombres: 0.3, flamme: [1330, 620, 330, 0.9] },
  "cha-11": { foyer: 850, ombres: 0.22, flamme: [850, 400, 420, 1] },
};
export const vieDe = (id) => VIES[id] || null;
