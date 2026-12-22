/* Comment un adversaire choisit son coup (22 déc.) : le cerveau note les coups, puis le niveau décide de ce qu'il en voit.
   prof / ms : jusqu'où il regarde ; bruit : l'à-peu-près de son jugement (centipions) ; oubli : la chance, à chaque coup, de ne regarder que le sien
   (comme quelqu'un qui oublie la réponse d'en face) ; style : ce qu'il aime jouer. */
(function (G) {
  const NIVEAUX = { n1: { prof: 1, ms: 60, bruit: 170, oubli: 0.55 }, n2: { prof: 1, ms: 60, bruit: 110, oubli: 0.32 }, n3: { prof: 2, ms: 80, bruit: 85, oubli: 0.2 }, n4: { prof: 2, ms: 90, bruit: 60, oubli: 0.12 }, n5: { prof: 3, ms: 120, bruit: 48, oubli: 0.07 }, n6: { prof: 4, ms: 160, bruit: 38, oubli: 0.035 }, n7: { prof: 5, ms: 220, bruit: 26, oubli: 0.012 }, n8: { prof: 5, ms: 260, bruit: 15, oubli: 0.003 }, n9: { prof: 7, ms: 360, bruit: 12, oubli: 0 }, n10: { prof: 40, ms: 700, bruit: 4, oubli: 0 }, n11: { prof: 40, ms: 2200, bruit: 0, oubli: 0 } };
  // la force mesurée (22 déc.) : matchs contre Stockfish 19 bridé (UCI_Elo) et entre niveaux ; un ordre de grandeur, pas un classement officiel
  const FORCE = { n1: 400, n2: 600, n3: 900, n4: 1200, n5: 1350, n6: 1550, n7: 1750, n8: 1950, n9: 2250, n10: 2400, n11: 2500 };
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
  const reglage = (n) => ({ ms: n.ms, prof: n.prof, marge: n.bruit ? Math.round(n.bruit * 2.5 + 30) : 0 });
  function choisir(A, n, s, E, C) { const L = A.coups; if (!L.length) return null; if (L.length === 1 || Math.abs(L[0].v) > 29000 && n.prof > 1) return L[0];
    let R = L; if (n.oubli && Math.random() < n.oubli) { // il ne voit que son propre coup : la position juste après, sans la réponse
      R = L.map((m) => { const q = E.legaux(s).find((x) => x.de === m.de && x.a === m.a && (x.pr || 0) === (m.pr || 0)); return { ...m, v: -C.juger(E.jouer(s, q)), sur: true }; }); }
    const st = n.style || {}, roi = s.b.indexOf(s.t ? 6 : 14); let b = null, bv = -1e9;
    for (const m of R) { if (!m.sur) continue; let v = m.v + gauss() * n.bruit; const p = s.b[m.de] & 7, d = Math.max(Math.abs((m.a & 7) - (roi & 7)), Math.abs((m.a >> 3) - (roi >> 3)));
      if (st.attaque && p > 1) v += st.attaque * (4 - d); if (st.prises && s.b[m.a]) v += st.prises; if (st.pions && p === 1) v += st.pions; if (st.cavaliers && p === 2) v += st.cavaliers; if (st.dame && p === 5) v += st.dame; if (st.solide && (p === 6 || (s.b[m.a] && !m.pr))) v += p === 6 && Math.abs(m.a - m.de) === 2 ? st.solide * 2 : 0;
      if (v > bv) { bv = v; b = m; } } return b || L[0]; }
  const X = { NIVEAUX, FORCE, reglage, choisir }; if (typeof module !== "undefined" && module.exports) module.exports = X; G.NXNiveaux = X;
})(typeof self !== "undefined" ? self : globalThis);
