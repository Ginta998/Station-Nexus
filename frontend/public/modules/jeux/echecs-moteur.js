/* Le moteur d'échecs de la Station (21 déc.) : règles complètes et adversaire.
   Règles : roque, prise en passant, promotion au choix, échec et mat, pat, nulle par répétition (3 fois),
   règle des 50 coups, matériel insuffisant. Adversaire : alpha-bêta en approfondissement progressif, recherche de
   calme sur les prises, table de transposition, tri des coups (prises d'abord, coups « tueurs »), tables de position.
   Le même fichier sert à la page (règles) et au Worker (réflexion, sans bloquer l'écran). */
(function (M) { const G = typeof self !== "undefined" ? self : this; if (typeof document !== "undefined") (G.NX_MOTEURS = G.NX_MOTEURS || {}).echecs = "(" + M + ")(self)"; M(G); })(function (G) {
  "use strict";
  // pièces : 1 pion, 2 cavalier, 3 fou, 4 tour, 5 dame, 6 roi ; noir = +8. Cases 0..63, 0 = a8, 63 = h1.
  const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6, NOIR = 8;
  const VAL = [0, 100, 320, 330, 500, 900, 0];
  const X = (i) => i & 7, Y = (i) => i >> 3;
  // tables de position (point de vue des blancs, a8 en premier) : valeurs simples, éprouvées
  const PST = [null,
    [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
    [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20]];
  const ROI_FIN = [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50];
  // clés de hachage (Zobrist), 32 bits x 2
  let seed = 0x2f6b9a1d; const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed >>> 0; };
  const ZP = []; for (let p = 0; p < 16; p++) { ZP.push([]); for (let s = 0; s < 64; s++) ZP[p].push([rnd(), rnd()]); }
  const ZT = [rnd(), rnd()], ZC = [0, 1, 2, 3].map(() => [rnd(), rnd()]), ZE = Array.from({ length: 8 }, () => [rnd(), rnd()]);

  function nouveau() {
    const b = new Array(64).fill(0), r = [R, N, B, Q, K, B, N, R];
    for (let i = 0; i < 8; i++) { b[i] = r[i] | NOIR; b[8 + i] = P | NOIR; b[48 + i] = P; b[56 + i] = r[i]; }
    const s = { b, t: 0, c: 15, ep: -1, demi: 0, num: 1, cles: [] }; s.cles.push(cle(s)); return s;
  }
  function cle(s) { let a = 0, c = 0; for (let i = 0; i < 64; i++) { const p = s.b[i]; if (p) { a ^= ZP[p][i][0]; c ^= ZP[p][i][1]; } }
    if (s.t) { a ^= ZT[0]; c ^= ZT[1]; } for (let k = 0; k < 4; k++) if (s.c & (1 << k)) { a ^= ZC[k][0]; c ^= ZC[k][1]; } if (s.ep >= 0) { a ^= ZE[X(s.ep)][0]; c ^= ZE[X(s.ep)][1]; }
    return a + ":" + c; }
  const coul = (p) => (p & NOIR ? 1 : 0), type = (p) => p & 7;
  const KD = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], RD = [[1, 0], [-1, 0], [0, 1], [0, -1]], BD = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  function attaque(b, sq, par) { // la case sq est-elle attaquée par la couleur par (0/1) ?
    const x = X(sq), y = Y(sq), d = par ? -1 : 1, pp = P | (par ? NOIR : 0);
    for (const dx of [-1, 1]) { const xx = x + dx, yy = y + d; if (xx >= 0 && xx < 8 && yy >= 0 && yy < 8 && b[yy * 8 + xx] === pp) return true; }
    for (const [dx, dy] of KD) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < 8 && yy >= 0 && yy < 8 && b[yy * 8 + xx] === (N | (par ? NOIR : 0))) return true; }
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { if (!dx && !dy) continue; const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < 8 && yy >= 0 && yy < 8 && b[yy * 8 + xx] === (K | (par ? NOIR : 0))) return true; }
    for (const [dirs, t1] of [[RD, R], [BD, B]]) for (const [dx, dy] of dirs) { let xx = x + dx, yy = y + dy;
      while (xx >= 0 && xx < 8 && yy >= 0 && yy < 8) { const p = b[yy * 8 + xx]; if (p) { if (coul(p) === par && (type(p) === t1 || type(p) === Q)) return true; break; } xx += dx; yy += dy; } }
    return false;
  }
  const roiDe = (b, c) => b.indexOf(K | (c ? NOIR : 0));
  // coup : { de, a, pr (type de promotion), ep, roque, dbl, pris }
  function pseudo(s, prisesSeules) {
    const { b, t } = s, M = [], add = (de, a, f) => M.push(Object.assign({ de, a, pris: b[a] }, f || {}));
    for (let i = 0; i < 64; i++) { const p = b[i]; if (!p || coul(p) !== t) continue; const x = X(i), y = Y(i), k = type(p);
      if (k === P) { const d = t ? 1 : -1, y0 = t ? 1 : 6, yp = t ? 7 : 0, j = i + d * 8;
        if (!prisesSeules && y + d >= 0 && y + d < 8 && !b[j]) { if (Y(j) === yp) [Q, R, B, N].forEach((pr) => add(i, j, { pr })); else { add(i, j); if (y === y0 && !b[j + d * 8]) add(i, j + d * 8, { dbl: 1 }); } }
        else if (prisesSeules && Y(j) === yp && !b[j]) add(i, j, { pr: Q });
        for (const dx of [-1, 1]) { const xx = x + dx, yy = y + d; if (xx < 0 || xx > 7 || yy < 0 || yy > 7) continue; const c = yy * 8 + xx;
          if (b[c] && coul(b[c]) !== t) { if (yy === yp) [Q, R, B, N].forEach((pr) => add(i, c, { pr })); else add(i, c); } else if (c === s.ep) add(i, c, { ep: 1, pris: P | (t ? 0 : NOIR) }); } }
      else if (k === N || k === K) { for (const [dx, dy] of (k === N ? KD : RD.concat(BD))) { const xx = x + dx, yy = y + dy; if (xx < 0 || xx > 7 || yy < 0 || yy > 7) continue; const j = yy * 8 + xx;
          if (!b[j] ? !prisesSeules : coul(b[j]) !== t) add(i, j); }
        if (k === K && !prisesSeules) { const r = t ? 0 : 7, o = t ? 0 : 1, kb = t ? 4 : 1, qb = t ? 8 : 2;
          if (i === r * 8 + 4 && !attaque(b, i, o)) {
            if ((s.c & kb) && !b[r * 8 + 5] && !b[r * 8 + 6] && b[r * 8 + 7] === (R | (t ? NOIR : 0)) && !attaque(b, r * 8 + 5, o) && !attaque(b, r * 8 + 6, o)) add(i, r * 8 + 6, { roque: "K" });
            if ((s.c & qb) && !b[r * 8 + 3] && !b[r * 8 + 2] && !b[r * 8 + 1] && b[r * 8] === (R | (t ? NOIR : 0)) && !attaque(b, r * 8 + 3, o) && !attaque(b, r * 8 + 2, o)) add(i, r * 8 + 2, { roque: "Q" }); } } }
      else { const dirs = k === R ? RD : k === B ? BD : RD.concat(BD);
        for (const [dx, dy] of dirs) { let xx = x + dx, yy = y + dy; while (xx >= 0 && xx < 8 && yy >= 0 && yy < 8) { const j = yy * 8 + xx; if (b[j]) { if (coul(b[j]) !== t) add(i, j); break; } if (!prisesSeules) add(i, j); xx += dx; yy += dy; } } } }
    return M;
  }
  // jouer : renvoie un nouvel état (les états ne sont jamais modifiés)
  function jouer(s, m) {
    const b = s.b.slice(), p = b[m.de], t = s.t; let c = s.c, ep = -1;
    b[m.a] = m.pr ? (m.pr | (t ? NOIR : 0)) : p; b[m.de] = 0;
    if (m.ep) b[m.a + (t ? -8 : 8)] = 0;
    if (m.dbl) ep = (m.de + m.a) >> 1;
    if (m.roque) { const r = t ? 0 : 7; if (m.roque === "K") { b[r * 8 + 5] = b[r * 8 + 7]; b[r * 8 + 7] = 0; } else { b[r * 8 + 3] = b[r * 8]; b[r * 8] = 0; } }
    if (type(p) === K) c &= t ? ~12 : ~3;
    for (const [sq, bit] of [[63, 1], [56, 2], [7, 4], [0, 8]]) if (m.de === sq || m.a === sq) c &= ~bit;
    const n = { b, t: 1 - t, c, ep, demi: type(p) === P || m.pris ? 0 : s.demi + 1, num: s.num + (t ? 1 : 0), cles: s.cles };
    const k = cle(n); n.cles = s.cles.concat(k); return n;
  }
  const legal = (s, m) => { const n = jouer(s, m); return !attaque(n.b, roiDe(n.b, s.t), n.t); };
  const legaux = (s) => pseudo(s).filter((m) => legal(s, m));
  const enEchec = (s) => attaque(s.b, roiDe(s.b, s.t), 1 - s.t);
  function materielInsuffisant(b) {
    const autres = []; for (let i = 0; i < 64; i++) { const p = b[i]; if (p && type(p) !== K) autres.push([type(p), (X(i) + Y(i)) & 1]); }
    if (!autres.length) return true; if (autres.length === 1 && (autres[0][0] === B || autres[0][0] === N)) return true;
    return autres.every((a) => a[0] === B) && autres.every((a) => a[1] === autres[0][1]); // fous de même couleur
  }
  function statut(s) { // { fin, gagnant (0/1/null), raison }
    const L = legaux(s);
    if (!L.length) return enEchec(s) ? { fin: true, gagnant: 1 - s.t, raison: "mat" } : { fin: true, gagnant: null, raison: "pat" };
    if (s.demi >= 100) return { fin: true, gagnant: null, raison: "50 coups" };
    const k = s.cles[s.cles.length - 1]; if (s.cles.filter((x) => x === k).length >= 3) return { fin: true, gagnant: null, raison: "répétition" };
    if (materielInsuffisant(s.b)) return { fin: true, gagnant: null, raison: "matériel insuffisant" };
    return { fin: false, echec: enEchec(s), coups: L };
  }
  // notation algébrique en français (R roi, D dame, T tour, F fou, C cavalier)
  const LET = ["", "", "C", "F", "T", "D", "R"], COL = "abcdefgh";
  const nom = (i) => COL[X(i)] + (8 - Y(i));
  function notation(s, m) {
    if (m.roque) return m.roque === "K" ? "0-0" : "0-0-0";
    const p = type(s.b[m.de]); let t = "";
    if (p === P) { if (m.pris) t = COL[X(m.de)] + "x"; t += nom(m.a); if (m.pr) t += "=" + LET[m.pr]; }
    else { t = LET[p]; const autres = legaux(s).filter((o) => o.a === m.a && o.de !== m.de && type(s.b[o.de]) === p);
      if (autres.length) { if (!autres.some((o) => X(o.de) === X(m.de))) t += COL[X(m.de)]; else if (!autres.some((o) => Y(o.de) === Y(m.de))) t += 8 - Y(m.de); else t += nom(m.de); }
      if (m.pris) t += "x"; t += nom(m.a); }
    const n = jouer(s, m), st = statut(n); if (st.fin && st.raison === "mat") t += "#"; else if (enEchec(n)) t += "+";
    return t;
  }
  // ---------- l'adversaire ----------
  function evaluer(s) { // du point de vue du joueur au trait
    const b = s.b; let mg = 0, mat = 0;
    for (let i = 0; i < 64; i++) { const p = b[i]; if (p && type(p) !== K && type(p) !== P) mat += VAL[type(p)]; }
    const fin = mat <= 2600;
    for (let i = 0; i < 64; i++) { const p = b[i]; if (!p) continue; const k = type(p), c = coul(p), sq = c ? (7 - Y(i)) * 8 + X(i) : i;
      const v = VAL[k] + (k === K && fin ? ROI_FIN[sq] : PST[k][sq]); mg += c ? -v : v; }
    // paire de fous, pions doublés
    for (const c of [0, 1]) { let f = 0; const cols = new Array(8).fill(0); for (let i = 0; i < 64; i++) { const p = b[i]; if (p && coul(p) === c) { if (type(p) === B) f++; if (type(p) === P) cols[X(i)]++; } }
      let v = (f >= 2 ? 30 : 0) - cols.reduce((a, n) => a + (n > 1 ? (n - 1) * 12 : 0), 0); mg += c ? -v : v; }
    return s.t ? -mg : mg;
  }
  const MVV = (m) => (m.pris ? VAL[type(m.pris)] * 10 - VAL[type(0) || 1] : 0) + (m.pr ? 800 : 0);
  function chercher(s, opt) {
    const lim = (opt && opt.ms) || 800, prof = (opt && opt.prof) || 64, alea = (opt && opt.alea) || 0, t0 = Date.now();
    const TT = new Map(), tueurs = []; let noeuds = 0, stop = false;
    const temps = () => { if ((++noeuds & 1023) === 0 && Date.now() - t0 > lim) stop = true; return stop; };
    function calme(st, a, be) {
      if (temps()) return 0; const e = evaluer(st); if (e >= be) return be; if (e > a) a = e;
      const L = pseudo(st, true).sort((m1, m2) => MVV(m2) - MVV(m1));
      for (const m of L) { if (!legal(st, m)) continue; const v = -calme(jouer(st, m), -be, -a); if (stop) return 0; if (v >= be) return be; if (v > a) a = v; }
      return a;
    }
    function negamax(st, d, a, be, ply) {
      if (temps()) return 0;
      const k = st.cles[st.cles.length - 1];
      if (ply && (st.demi >= 100 || st.cles.filter((x) => x === k).length >= 2)) return 0;
      const tt = TT.get(k); if (tt && tt.d >= d && ply) { if (tt.f === 0) return tt.v; if (tt.f === 1 && tt.v >= be) return tt.v; if (tt.f === -1 && tt.v <= a) return tt.v; }
      if (d <= 0) return calme(st, a, be);
      const echec = enEchec(st); if (echec) d++; // on prolonge les échecs
      const L = pseudo(st); const kl = tueurs[ply] || [];
      L.forEach((m) => { m.o = (tt && tt.m && tt.m.de === m.de && tt.m.a === m.a ? 1e6 : 0) + MVV(m) * 10 + (kl.some((q) => q.de === m.de && q.a === m.a) ? 5000 : 0); });
      L.sort((m1, m2) => m2.o - m1.o);
      let best = -1e9, bm = null, legauxN = 0; const a0 = a;
      for (const m of L) { if (!legal(st, m)) continue; legauxN++;
        const v = -negamax(jouer(st, m), d - 1, -be, -a, ply + 1); if (stop) return 0;
        if (v > best) { best = v; bm = m; } if (v > a) a = v;
        if (a >= be) { if (!m.pris) { tueurs[ply] = [m].concat(kl).slice(0, 2); } break; } }
      if (!legauxN) return echec ? -100000 + ply : 0;
      TT.set(k, { d, v: best, f: best <= a0 ? -1 : best >= be ? 1 : 0, m: bm }); if (TT.size > 300000) TT.clear();
      return best;
    }
    let racine = legaux(s); if (!racine.length) return null; if (racine.length === 1) return { coup: racine[0], prof: 0, score: 0 };
    // l'ouverture : les premiers coups suivent les principes (pions du centre, cavaliers, fous, roque), sauf prise
    if (s.num <= 4) { const dev = racine.filter((m) => { const k = type(s.b[m.de]); return m.pris || m.roque || k === N || k === B || (k === P && X(m.de) >= 2 && X(m.de) <= 5); }); if (dev.length) racine = dev; }
    let meilleur = racine[0], sc = 0, pf = 0;
    for (let d = 1; d <= prof; d++) {
      let best = -1e9, bm = null; const scores = [];
      const tt = TT.get(s.cles[s.cles.length - 1]);
      racine.sort((m1, m2) => ((tt && tt.m && m2.de === tt.m.de && m2.a === tt.m.a) ? 1 : 0) - ((tt && tt.m && m1.de === tt.m.de && m1.a === tt.m.a) ? 1 : 0) || MVV(m2) - MVV(m1));
      for (const m of racine) { const v = -negamax(jouer(s, m), d - 1, -1e9, -Math.max(best, -1e9), 1); if (stop) break; scores.push([m, v]); if (v > best) { best = v; bm = m; } }
      if (stop && !bm) break; if (bm) { meilleur = bm; sc = best; pf = d; }
      if (alea && scores.length) { // les niveaux faciles hésitent entre les bons coups
        const ok = scores.filter(([, v]) => v >= best - alea); meilleur = ok[Math.floor(Math.random() * ok.length)][0]; }
      if (stop || Math.abs(best) > 90000) break;
    }
    return { coup: meilleur, prof: pf, score: sc };
  }
  const API = { nouveau, legaux, jouer, statut, enEchec, notation, chercher, nom, P, N, B, R, Q, K, NOIR, type, coul };
  G.NXEchecs = API;
  // dans un Worker : on réfléchit à la demande
  if (typeof document === "undefined" && typeof G.addEventListener === "function") {
    G.addEventListener("message", (e) => { const { s, opt, id } = e.data || {}; try { const r = chercher(s, opt); G.postMessage({ id, r }); } catch (err) { G.postMessage({ id, err: String(err) }); } });
  }
});
