/* Le moteur de dames de la Station (21 déc.) : règles internationales (FMJD), sur 10 × 10 ou 8 × 8.
   Pions : un pas en diagonale vers l'avant ; ils prennent en avant comme en arrière. Prise obligatoire, et la rafle
   qui prend le plus de pièces est obligatoire (à égalité, on choisit). Les pièces prises restent sur le damier jusqu'à la
   fin de la rafle (on ne saute pas deux fois la même : « coup turc »). Dame volante : elle file sur toute la diagonale,
   prend de loin et s'arrête où elle veut derrière. Un pion qui ne fait que traverser la dernière rangée pendant une rafle
   ne devient pas dame. Nulle : 25 coups de dames de chaque côté sans prise ni mouvement de pion. */
(function (M) { const G = typeof self !== "undefined" ? self : this; if (typeof document !== "undefined") (G.NX_MOTEURS = G.NX_MOTEURS || {}).dames = "(" + M + ")(self)"; M(G); })(function (G) {
  "use strict";
  // pièces : 1 pion blanc, 2 dame blanche, -1 pion noir, -2 dame noire ; les blancs jouent vers le haut (rangée 0)
  const D4 = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  function nouveau(n) {
    n = n || 10; const b = new Array(n * n).fill(0), rangs = n === 10 ? 4 : 3;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if ((x + y) & 1) { if (y < rangs) b[y * n + x] = -1; if (y >= n - rangs) b[y * n + x] = 1; }
    return { n, b, t: 1, calme: 0 }; // t : 1 blancs, -1 noirs ; calme : demi-coups de dames sans prise ni pion
  }
  const dans = (n, x, y) => x >= 0 && x < n && y >= 0 && y < n;
  // toutes les rafles depuis une case : liste de { de, chemin:[cases d'arrivée], pris:[cases prises] }
  function rafles(s, de) {
    const { n, b } = s, p = b[de], moi = Math.sign(p), dame = Math.abs(p) === 2, R = [];
    const pris = new Set();
    function dfs(cur, chemin) {
      let suite = false; const x0 = cur % n, y0 = (cur / n) | 0;
      for (const [dx, dy] of D4) {
        if (!dame) {
          const mx = x0 + dx, my = y0 + dy, ax = x0 + 2 * dx, ay = y0 + 2 * dy; if (!dans(n, ax, ay)) continue;
          const m = my * n + mx, a = ay * n + ax;
          if (b[m] && Math.sign(b[m]) === -moi && !pris.has(m) && (!b[a] || a === de)) { pris.add(m); suite = true; dfs(a, chemin.concat(a)); pris.delete(m); }
        } else {
          let x = x0 + dx, y = y0 + dy;
          while (dans(n, x, y) && (!b[y * n + x] || y * n + x === de)) { x += dx; y += dy; }
          if (!dans(n, x, y)) continue; const m = y * n + x;
          if (Math.sign(b[m]) !== -moi || pris.has(m)) continue;
          let ax = x + dx, ay = y + dy;
          while (dans(n, ax, ay) && (!b[ay * n + ax] || ay * n + ax === de)) { pris.add(m); suite = true; dfs(ay * n + ax, chemin.concat(ay * n + ax)); pris.delete(m); ax += dx; ay += dy; }
        }
      }
      if (!suite && chemin.length) R.push({ de, chemin, pris: [...prisChemin(chemin)] });
    }
    // les pièces prises le long d'un chemin (recalculées pour figer l'ordre)
    function prisChemin(chemin) { const out = []; let c = de; for (const a of chemin) { const x0 = c % n, y0 = (c / n) | 0, x1 = a % n, y1 = (a / n) | 0, dx = Math.sign(x1 - x0), dy = Math.sign(y1 - y0);
        let x = x0 + dx, y = y0 + dy; while (x !== x1) { const q = y * n + x; if (b[q] && q !== de) out.push(q); x += dx; y += dy; } c = a; } return out; }
    dfs(de, []);
    return R;
  }
  function simples(s, de) {
    const { n, b } = s, p = b[de], dame = Math.abs(p) === 2, av = p > 0 ? -1 : 1, R = [], x0 = de % n, y0 = (de / n) | 0;
    for (const [dx, dy] of D4) {
      if (!dame) { if (dy !== av) continue; const x = x0 + dx, y = y0 + dy; if (dans(n, x, y) && !b[y * n + x]) R.push({ de, chemin: [y * n + x], pris: [] }); }
      else { let x = x0 + dx, y = y0 + dy; while (dans(n, x, y) && !b[y * n + x]) { R.push({ de, chemin: [y * n + x], pris: [] }); x += dx; y += dy; } }
    }
    return R;
  }
  function coups(s) {
    const { b, t } = s; let P = [];
    for (let i = 0; i < b.length; i++) if (Math.sign(b[i]) === t) P = P.concat(rafles(s, i));
    if (P.length) { const mx = Math.max(...P.map((m) => m.pris.length)); return P.filter((m) => m.pris.length === mx); }
    let S = []; for (let i = 0; i < b.length; i++) if (Math.sign(b[i]) === t) S = S.concat(simples(s, i));
    return S;
  }
  function jouer(s, m) {
    const { n } = s, b = s.b.slice(), p = b[m.de], a = m.chemin[m.chemin.length - 1];
    b[m.de] = 0; m.pris.forEach((q) => { b[q] = 0; }); b[a] = p;
    const y = (a / n) | 0; if (Math.abs(p) === 1 && ((p > 0 && y === 0) || (p < 0 && y === n - 1))) b[a] = p * 2;
    const calme = Math.abs(p) === 2 && !m.pris.length ? s.calme + 1 : 0;
    return { n, b, t: -s.t, calme };
  }
  function statut(s) {
    const L = coups(s); if (!L.length) return { fin: true, gagnant: -s.t, raison: s.b.some((p) => Math.sign(p) === s.t) ? "bloqué" : "plus de pièces" };
    if (s.calme >= 50) return { fin: true, gagnant: 0, raison: "25 coups de dames" };
    return { fin: false, coups: L };
  }
  function evaluer(s) {
    const { n, b } = s; let v = 0;
    for (let i = 0; i < b.length; i++) { const p = b[i]; if (!p) continue; const x = i % n, y = (i / n) | 0;
      let w = Math.abs(p) === 2 ? 320 : 100 + (p > 0 ? (n - 1 - y) : y) * 4; // un pion qui avance vaut plus
      if (x > 0 && x < n - 1 && y > 1 && y < n - 2) w += 6; // le centre
      if (Math.abs(p) === 1 && ((p > 0 && y === n - 1) || (p < 0 && y === 0))) w += 8; // la base tient
      v += p > 0 ? w : -w; }
    return v * s.t;
  }
  function chercher(s, opt) {
    const lim = (opt && opt.ms) || 700, alea = (opt && opt.alea) || 0, t0 = Date.now(); let stop = false, k = 0;
    function nm(st, d, a, be) {
      if ((++k & 511) === 0 && Date.now() - t0 > lim) stop = true; if (stop) return 0;
      const L = coups(st); if (!L.length) return -100000;
      if (d <= 0 && !L[0].pris.length) return evaluer(st);
      if (d <= -6) return evaluer(st);
      let best = -1e9; L.sort((m1, m2) => m2.pris.length - m1.pris.length);
      for (const m of L) { const v = -nm(jouer(st, m), d - 1, -be, -a); if (stop) return 0; if (v > best) best = v; if (v > a) a = v; if (a >= be) break; }
      return best;
    }
    const L = coups(s); if (!L.length) return null; if (L.length === 1) return L[0];
    let choix = L[0];
    for (let d = 1; d <= 30; d++) { let best = -1e9; const sc = [];
      for (const m of L) { const v = -nm(jouer(s, m), d - 1, -1e9, -best); if (stop) break; sc.push([m, v]); if (v > best) best = v; }
      if (stop) break; const ok = sc.filter(([, v]) => v >= best - alea); choix = ok[Math.floor(Math.random() * ok.length)][0];
      if (Math.abs(best) > 90000) break; }
    return choix;
  }
  // dans un Worker : on réfléchit à la demande, l'écran ne gèle plus
  if (typeof document === "undefined" && typeof G.addEventListener === "function") G.addEventListener("message", (e) => { const { s, opt, id } = e.data || {}; try { G.postMessage({ id, r: chercher(s, opt) }); } catch (err) { G.postMessage({ id, err: String(err) }); } });
  G.NXDames = { nouveau, coups, jouer, statut, chercher };
});
