// Le feuilleteur : le moteur de lecture du Carnet (livre posé, couverture, feuillets en deux segments qui se courbent,
// ombre portée, épaisseur des pages, son du papier, zoom au double toucher), porté tel quel pour les livres d'Alexandrie.
// La seule différence : une face de feuillet porte une vraie page de texte (un morceau de page, déjà découpé) au lieu
// d'une image. Rien n'est géré par React ici : on ne touche qu'aux transformations pendant qu'une page tourne.

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const el = (tag, cls, style) => { const e = document.createElement(tag); if (cls) e.className = cls; if (style) e.style.cssText = style; return e; };

// le papier d'un livre : celui du « Vergé » du Carnet
const PT = { th: 0.6, curl: 16, dur: 1, gl: 0 };

/* --- le son du papier (le même que le Carnet) --- */
let AC = null; let nb = null;
const ac = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (_) { /* pas de son */ } return AC; };
function noiseBuf(c) { if (nb) return nb; const n = c.sampleRate * 1.5; const b = c.createBuffer(1, n, c.sampleRate); const d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = l * 0.6 + (Math.random() * 2 - 1) * 0.4; d[i] = l * (0.6 + 0.4 * Math.random()); } nb = b; return b; }
const S = { f: 2600, g: 1, q: 0.7 };

export function createFeuilleteur(o) {
  const V = { gen: 0, leaves: [], items: [], flipped: 0, focus: "L", pw: 0, ph: 0, anim: 0, drag: null, busy: false, narrow: false, spineX: 0, z: { s: 1, x: 0, y: 0 }, dead: false, rus: null, sound: o.sound !== false };
  const body = o.host; body.classList.add("lb-body");
  const dark = el("div", "lb-amb-dark"); const wrap = el("div", "lb-bwrap"); const book = el("div", "lb-book"); wrap.append(book);
  const lamp = el("div", "lb-amb-lamp"); const hint = el("div", "lb-hint"); hint.textContent = "Touche la couverture ou glisse pour l'ouvrir";
  const resume = el("button", "lb-resume"); resume.type = "button"; resume.hidden = true;
  body.append(dark, wrap, lamp, resume, hint);
  let cast = null; let stackL = null; let stackR = null; let base = null; let crease = null;

  /* --- son --- */
  // le papier (livre, carnet) ou le verre (Codex) : le même geste, aussi naturel qu'un livre. Le verre glisse un peu plus doux
  // et plus feutré (moins d'aigus, pas de froissement), et la lame se pose avec un son plus mat, sans tintement.
  // 19 déc. (Brichel : « le son des Codex ne me plaît pas, la page qui se tourne ») : le Codex tourne ses pages avec le son du papier,
  // sans la note futuriste ; l'ancien son de verre reste possible (glassSound: true)
  const GLASS = o.material === "glass" && o.glassSound === true; const SS = GLASS ? { f: 1700, g: 0.75, q: 0.55 } : S;
  // la touche futuriste, très douce : une note qui monte à peine pendant que la lame passe, un souffle qui se pose avec elle
  const hum = (f0, f1, d, v) => { if (!V.sound || !GLASS) return; const c = ac(); if (!c) return; const t = c.currentTime;
    const os = c.createOscillator(); os.type = "sine"; os.frequency.setValueAtTime(f0, t); os.frequency.exponentialRampToValueAtTime(f1, t + d);
    const o2 = c.createOscillator(); o2.type = "sine"; o2.frequency.setValueAtTime(f0 * 1.5, t); o2.frequency.exponentialRampToValueAtTime(f1 * 1.5, t + d);
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1400; const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    const g2 = c.createGain(); g2.gain.value = 0.35; os.connect(g); o2.connect(g2).connect(g); g.connect(lp).connect(c.destination);
    os.start(t); o2.start(t); os.stop(t + d + 0.05); o2.stop(t + d + 0.05); };
  const sfx = {
    start() { if (!V.sound) return; const c = ac(); if (!c) return; sfx.stop(); const s = c.createBufferSource(); s.buffer = noiseBuf(c); s.loop = true; const bp = c.createBiquadFilter(); bp.type = GLASS ? "lowpass" : "bandpass"; bp.frequency.value = SS.f; bp.Q.value = SS.q; const hp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = GLASS ? 300 : 600; const g = c.createGain(); g.gain.value = 0; s.connect(bp).connect(hp).connect(g).connect(c.destination); s.start(); V.rus = { s, g, bp }; },
    set(v) { if (!V.rus || !AC) return; const t = AC.currentTime; V.rus.g.gain.setTargetAtTime((0.05 * v * v + 0.004) * SS.g, t, 0.04); V.rus.bp.frequency.setTargetAtTime(SS.f * 0.7 + SS.f * 0.9 * v, t, 0.05); },
    stop() { if (!V.rus || !AC) return; const r = V.rus; V.rus = null; r.g.gain.setTargetAtTime(0, AC.currentTime, 0.05); setTimeout(() => { try { r.s.stop(); } catch (_) { /* déjà arrêté */ } }, 300); },
    rustle(k) { if (!V.sound) return; if (GLASS) { glide(k); return; } const c = ac(); if (!c) return; const s = c.createBufferSource(); s.buffer = noiseBuf(c); const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = SS.q; const g = c.createGain(); const t = c.currentTime; bp.frequency.setValueAtTime(SS.f * 0.6, t); bp.frequency.exponentialRampToValueAtTime(SS.f * 1.6, t + 0.18); bp.frequency.exponentialRampToValueAtTime(SS.f * 0.75, t + 0.42); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.035 * k * SS.g, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.45); s.connect(bp).connect(g).connect(c.destination); s.start(t); s.stop(t + 0.5); },
    thump(k = 1, desk) { if (!V.sound) return; const c = ac(); if (!c) return; const t = c.currentTime; const s = c.createBufferSource(); s.buffer = noiseBuf(c); const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = desk ? 380 : 520; const g = c.createGain(); g.gain.setValueAtTime(0.06 * k, t); g.gain.exponentialRampToValueAtTime(0.0005, t + (desk ? 0.22 : 0.12)); s.connect(lp).connect(g).connect(c.destination); s.start(t); s.stop(t + 0.3);
      if (desk) { const os = c.createOscillator(); os.type = "sine"; os.frequency.setValueAtTime(95, t); os.frequency.exponentialRampToValueAtTime(48, t + 0.18); const og = c.createGain(); og.gain.setValueAtTime(0.12 * k, t); og.gain.exponentialRampToValueAtTime(0.0005, t + 0.25); os.connect(og).connect(c.destination); os.start(t); os.stop(t + 0.3); } },
  };
  // le verre : un souffle d'air lisse (pas de grain de papier) et une note de synthé qui glisse ; la lame se pose comme une plaque aimantée
  function glide(k = 1) { const c = ac(); if (!c) return; const t = c.currentTime; const s = c.createBufferSource(); s.buffer = noiseBuf(c);
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 0.4; lp.frequency.setValueAtTime(600, t); lp.frequency.exponentialRampToValueAtTime(2300, t + 0.2); lp.frequency.exponentialRampToValueAtTime(800, t + 0.48);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.03 * k, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.5);
    s.connect(lp).connect(g).connect(c.destination); s.start(t); s.stop(t + 0.55); hum(300, 520, 0.42, 0.022 * k); }
  function seat() { const c = ac(); if (!c) return; const t = c.currentTime; const os = c.createOscillator(); os.type = "sine"; os.frequency.setValueAtTime(170, t); os.frequency.exponentialRampToValueAtTime(92, t + 0.16);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.22); os.connect(g).connect(c.destination); os.start(t); os.stop(t + 0.26);
    const s = c.createBufferSource(); s.buffer = noiseBuf(c); const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 3200; bp.Q.value = 2; const g2 = c.createGain(); g2.gain.setValueAtTime(0.012, t); g2.gain.exponentialRampToValueAtTime(0.0003, t + 0.02); s.connect(bp).connect(g2).connect(c.destination); s.start(t); s.stop(t + 0.04);
    hum(260, 195, 0.5, 0.02); }
  const pageLand = () => { if (GLASS) seat(); else sfx.thump(1); };

  /* --- les feuillets --- */
  // couverture, revers, pages (et une blanche si besoin), revers, dos : deux par feuillet, comme un vrai livre
  function buildItems() {
    const items = [{ kind: "cover" }, { kind: "inside" }]; for (let i = 0; i < o.count; i++) items.push({ kind: "page", i });
    if (items.length % 2 === 1) items.push({ kind: "blank" }); items.push({ kind: "inside" }, { kind: "back" }); V.items = items;
    V.leaves = []; for (let i = 0; i < items.length; i += 2) V.leaves.push({ f: items[i], b: items[i + 1] || { kind: "blank" } });
  }
  const usable = (it) => !!it && it.kind === "page";
  const sideItem = (fl, side) => (side === "L" ? V.leaves[fl - 1] && V.leaves[fl - 1].b : V.leaves[fl] && V.leaves[fl].f);
  const focusAfter = (fl, forward) => (forward ? (usable(sideItem(fl, "L")) ? "L" : "R") : (usable(sideItem(fl, "R")) ? "R" : "L"));
  const leafForPage = (p) => Math.ceil((p + 2) / 2); // la page p est l'élément p+2
  function visibleItems() { const L = V.leaves[V.flipped - 1]; const R = V.leaves[V.flipped]; return [L && L.b, R && R.f]; }
  function currentPage() { const vis = visibleItems(); let it = V.narrow ? (V.focus === "L" ? vis[0] : vis[1]) : null; if (!usable(it)) it = vis.find((x) => x && x.kind === "page"); return it ? it.i : null; }

  // une face : la moitié gauche ou droite d'une page (le feuillet est coupé en deux segments, comme dans le Carnet)
  function paintFace(face, fill) {
    const it = face._it; const pw = V.pw;
    face.className = "lb-face " + face._side + " k-" + it.kind;
    // chaque face est une page entière, posée sans débordement ; un masque (clip-path) n'en montre que la moitié
    // (le verso est retourné : la moitié près du dos est la moitié droite de la page). Safari ne perd plus de moitié de page.
    const inner = face._inner; const h = pw / 2; const off = face._half === "out" ? h - 2 : 0; face.style.left = -off + "px"; face.style.width = pw + "px"; inner.style.left = "0px";
    const cov = it.kind === "cover" ? " round 0 6px 6px 0" : it.kind === "back" ? " round 6px 0 0 6px" : "";
    const clip = face._side === "f" ? (face._half === "in" ? `inset(0 ${h}px 0 0)` : `inset(0 0 0 ${off}px${cov})`) : (face._half === "in" ? `inset(0 0 0 ${h}px)` : `inset(0 ${off}px 0 0${cov})`);
    face.style.clipPath = clip; face.style.webkitClipPath = clip;
    const sh = face._sh; if (sh) { if (face._side === "f") { sh.style.left = (face._half === "in" ? 0 : off) + "px"; sh.style.width = (face._half === "in" ? h : pw - off) + "px"; } else { sh.style.left = (face._half === "in" ? h : 0) + "px"; sh.style.width = (face._half === "in" ? h : pw - off) + "px"; } }
    const want = fill ? it.kind + ":" + (it.i ?? "") : "";
    if (face._has === want) return; face._has = want; inner.textContent = "";
    if (!fill) return;
    let node = null;
    if (it.kind === "page") node = o.page(it.i); else if (it.kind === "cover") node = o.cover && o.cover(); else if (it.kind === "back") node = o.back && o.back();
    if (node) inner.append(node);
  }
  // seules les pages proches sont remplies (les autres restent du papier) : la mémoire et le travail restent petits
  function fillNear() {
    if (V.dead) return; const a = V.flipped - 2; const b = V.flipped + 2;
    V.leaves.forEach((lf, i) => { const on = i >= a && i <= b; lf.faces.forEach((f) => paintFace(f, on)); });
  }
  // remplir petit à petit, les feuillets les plus proches d'abord, et seulement quand aucune page ne bouge
  function fillStep() {
    if (V.dead) return; if (V.busy || V.drag) { fillSoon(); return; }
    const order = []; for (let d = 0; d <= 2; d++) { [V.flipped + d, V.flipped - 1 - d].forEach((i) => { if (V.leaves[i]) order.push(V.leaves[i]); }); }
    let n = 0; for (const lf of order) { for (const f of lf.faces) { if (f._has !== f._it.kind + ":" + (f._it.i ?? "")) { paintFace(f, true); n++; if (n >= 2) break; } } if (n >= 2) break; }
    if (n) { fillT = setTimeout(() => (window.requestIdleCallback || ((f) => setTimeout(f, 16)))(fillStep, { timeout: 300 }), 30); return; }
    // le reste du livre redevient du papier
    V.leaves.forEach((lf, i) => { if (i < V.flipped - 3 || i > V.flipped + 3) lf.faces.forEach((f) => paintFace(f, false)); });
  }
  // après le frémissement du papier, quand rien ne bouge : jamais pendant qu'une page tourne
  let fillT = 0; const fillSoon = () => { clearTimeout(fillT); fillT = setTimeout(() => (window.requestIdleCallback || ((f) => setTimeout(f, 16)))(fillStep, { timeout: 300 }), 480); };

  function setLeaf(lf, p, dir, extraCurl = 0) {
    const stiff = lf.f.kind === "cover" || lf.b.kind === "back" ? 0.25 : 1;
    const curl = (Math.sin(p * Math.PI) * (lf.drag ? PT.curl * 1.5 : PT.curl) * stiff + extraCurl) * (dir === -1 ? -1 : 1);
    lf.p = p; lf.el.style.transform = `rotateY(${-180 * p}deg)`; lf.el.style.setProperty("--p", p.toFixed(3));
    lf.segOut.style.transform = `rotateY(${-curl}deg)`; const s = Math.sin(p * Math.PI); lf.shades.forEach((sh) => { sh.style.opacity = (s * 0.85).toFixed(3); });
    if (lf.drag || V.busy) liveShift(lf, p);
  }
  function shiftFor(fl) { return fl === 0 ? -V.pw / 2 : fl >= V.leaves.length ? V.pw / 2 : 0; }
  function bookX(fl, f) { const n = V.leaves.length; const c = V.narrow ? (body.clientWidth - 2 * V.pw) / 2 : 0; return c + shiftFor(fl) + (V.narrow && fl > 0 && fl < n ? (f === "L" ? V.pw / 2 : -V.pw / 2) : 0); }
  function restShift(anim) { if (!anim) book.classList.add("dragging"); book.style.transform = `translateX(${bookX(V.flipped, V.focus)}px)`; if (!anim) requestAnimationFrame(() => book.classList.remove("dragging")); }
  function liveShift(lf, p) { const i = V.leaves.indexOf(lf); const a = bookX(i, focusAfter(i, false)); const z = bookX(i + 1, focusAfter(i + 1, true)); book.classList.add("dragging"); book.style.transform = `translateX(${a + (z - a) * p}px)`; }
  // seuls les feuillets autour de la page ouverte existent en 3D : les autres sont sous la pile et ne coûtent rien
  function updateZ(turning) { const n = V.leaves.length; V.leaves.forEach((lf, i) => { lf.el.style.zIndex = lf === turning ? n * 3 : (i < V.flipped ? n + i : 2 * n - i);
    const near = lf === turning || (i >= V.flipped - 3 && i <= V.flipped + 2); if (lf.near !== near) { lf.near = near; lf.el.style.display = near ? "" : "none"; } }); }
  // l'épaisseur du bloc de pages de chaque côté
  function updateStacks() {
    const n = V.leaves.length; const inner = Math.max(0, n - 2);
    const left = V.flipped <= 0 || V.flipped >= n ? 0 : Math.min(16, Math.max(1, (V.flipped - 1) * PT.th * 2.2));
    const right = V.flipped <= 0 || V.flipped >= n ? Math.min(16, inner * PT.th * 2.2) : Math.min(16, Math.max(1, (n - 1 - V.flipped) * PT.th * 2.2));
    stackR.style.width = right + "px"; stackL.style.width = left + "px"; const sx = V.spineX;
    // le bloc du livre (son ombre, son épaisseur) : sous les pages visibles seulement
    if (crease) crease.style.opacity = V.flipped <= 0 || V.flipped >= n ? "0" : "";
    if (base) { const a = V.flipped <= 0 ? sx : sx - V.pw; const b = V.flipped >= n ? sx : sx + V.pw; base.style.left = a + "px"; base.style.width = (b - a) + "px"; }
    if (V.flipped >= n) { stackR.style.width = "0px"; stackL.style.left = (sx - V.pw - Math.min(16, inner * PT.th * 2.2)) + "px"; stackL.style.width = Math.min(16, inner * PT.th * 2.2) + "px"; }
    else { stackR.style.left = (sx + V.pw) + "px"; stackL.style.left = (sx - V.pw - left) + "px"; }
  }
  function castShadow(lf, p) {
    const c = cast; const pw = V.pw; const s = Math.sin(p * Math.PI); if (s < 0.01) { c.style.opacity = 0; return; }
    const toLeft = p > 0.5; c.style.left = (toLeft ? V.spineX - pw : V.spineX) + "px"; c.style.width = pw + "px"; const w = Math.abs(Math.cos(p * Math.PI)) * pw;
    c.style.background = toLeft ? `linear-gradient(270deg,rgba(0,0,0,0) 0,rgba(0,0,0,.32) ${Math.max(1, (pw - w) / pw * 100 - 1)}%,rgba(0,0,0,0) ${Math.min(100, (pw - w) / pw * 100 + 18)}%)`
      : `linear-gradient(90deg,rgba(0,0,0,0) 0,rgba(0,0,0,.32) ${Math.max(1, w / pw * 100 - 1)}%,rgba(0,0,0,0) ${Math.min(100, w / pw * 100 + 18)}%)`;
    c.style.opacity = (s * 0.9).toFixed(3);
  }
  // la page tombe avec son poids : elle accélère, se pose, puis le papier frémit un instant
  function animateTo(lf, from, to, dir, done) {
    cancelAnimationFrame(V.anim); const dur = (200 + 420 * Math.abs(to - from)) * PT.dur * (queued ? 0.6 : 1); const t0 = performance.now(); updateZ(lf);
    const step = (now) => { if (V.dead) return; const k = clamp((now - t0) / dur, 0, 1); const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; const p = from + (to - from) * e;
      setLeaf(lf, p, dir); castShadow(lf, p); if (k < 1) V.anim = requestAnimationFrame(step); else { V.finish = null; lf.drag = false; setLeaf(lf, to, dir); cast.style.opacity = 0; settle(lf, to, dir); done && done(); } };
    // on rattrape une page pendant qu'une autre retombe : celle-ci se pose aussitôt, la nouvelle part sous la main
    V.finish = () => { V.finish = null; cancelAnimationFrame(V.anim); lf.drag = false; setLeaf(lf, to, dir); cast.style.opacity = 0; done && done(); };
    V.anim = requestAnimationFrame(step);
  }
  function settle(lf, to, dir) { const amp = 1.5; const t0 = performance.now(); const g = V.gen; const step = (now) => { if (V.dead || V.gen !== g) return; const t = (now - t0) / 1000; if (t > 0.45 || lf.drag) { setLeaf(lf, lf.p, dir); return; } setLeaf(lf, to, dir, amp * Math.sin(t * 26) * Math.exp(-t * 9) * (to ? 1 : -1)); requestAnimationFrame(step); }; requestAnimationFrame(step); }
  // une page tapée pendant qu'une autre tourne : la première se pose aussitôt, la suivante part
  let queued = 0;
  function afterTurn(fwd, landed) { V.busy = false; book.classList.remove("dragging"); restShift(); updateZ(); report(); if (landed) pageLand(); lampFollow(); fillSoon();
    if (queued) { const q = queued; queued -= Math.sign(q); (q > 0 ? readNext : readPrev)(); } }
  function flip(dir) {
    if (V.drag) return; if (V.busy) { queued = Math.sign(queued) === -dir ? 0 : Math.max(-3, Math.min(3, queued + dir)); return; }
    if (dir > 0 && V.flipped >= V.leaves.length) return; if (dir < 0 && V.flipped <= 0) return;
    const lf = V.leaves[dir > 0 ? V.flipped : V.flipped - 1]; V.busy = true; sfx.rustle(0.9); hint.classList.remove("on"); resume.hidden = true; fillLeaf(lf);
    // la page qui apparaît dessous est prête avant que le feuillet se soulève
    const under = dir > 0 ? V.leaves[V.flipped + 1] : V.leaves[V.flipped - 2]; if (under) under.faces.forEach((f) => { if ((f._side === "f") === (dir > 0)) paintFace(f, true); });
    animateTo(lf, dir > 0 ? 0 : 1, dir > 0 ? 1 : 0, dir, () => { V.flipped += dir; V.focus = focusAfter(V.flipped, dir > 0); afterTurn(dir > 0, true); });
  }
  const fillLeaf = (lf) => lf.faces.forEach((f) => paintFace(f, true));
  function readNext() { resetZoom(); const n = V.leaves.length; if (V.busy) { flip(1); return; }
    if (V.narrow && V.flipped > 0 && V.flipped < n && V.focus === "L" && usable(sideItem(V.flipped, "R"))) { V.focus = "R"; restShift(true); report(); sfx.rustle(0.25); lampFollow(); return; } flip(1); }
  function readPrev() { resetZoom(); const n = V.leaves.length; if (V.busy) { flip(-1); return; }
    if (V.narrow && V.flipped > 0 && V.flipped < n && V.focus === "R" && usable(sideItem(V.flipped, "L"))) { V.focus = "L"; restShift(true); report(); sfx.rustle(0.25); lampFollow(); return; } flip(-1); }
  function goToPage(p, quiet) { V.gen++; V.finish = null; cancelAnimationFrame(V.anim); V.busy = false; queued = 0; if (cast) cast.style.opacity = 0; book.classList.remove("dragging"); V.flipped = clamp(leafForPage(p), 0, V.leaves.length); const L = sideItem(V.flipped, "L"); V.focus = usable(L) && L.i === p ? "L" : "R";
    V.leaves.forEach((lf, i) => setLeaf(lf, i < V.flipped ? 1 : 0)); restShift(); updateZ(); report(); if (!quiet) pageLand(); fillNear(); }
  function report() {
    updateStacks(); const vis = visibleItems().filter(Boolean); let pg = vis.filter((v) => v.kind === "page").map((v) => v.i);
    if (V.narrow && pg.length > 1) pg = [currentPage()];
    if (V.flipped > 0) { hint.classList.remove("on"); resume.hidden = true; }
    o.onChange && o.onChange({ cover: vis.some((v) => v.kind === "cover"), back: vis.some((v) => v.kind === "back"), pages: pg, first: pg.length ? Math.min(...pg) : null, atStart: V.flipped <= 0, atEnd: V.flipped >= V.leaves.length });
  }

  /* --- mise en place du livre --- */
  function layout(start) {
    const r = body.getBoundingClientRect(); if (!r.width || !r.height) return; queued = 0;
    const keep = start != null ? start : V.leaves.length ? (V.flipped <= 0 ? -1 : currentPage()) : -1;
    const narrow = r.width < 820 || !!(o.single && o.single()); V.narrow = narrow; resetZoom(true);
    const g = o.geometry(r.width, r.height, narrow); V.pw = g.pw; V.ph = g.ph;
    buildItems(); book.textContent = ""; book.style.width = V.pw * 2 + "px"; book.style.height = V.ph + "px"; V.spineX = V.pw; book.style.setProperty("--pw", V.pw + "px"); book.style.setProperty("--ph", V.ph + "px");
    book.append(el("div", "lb-shadow")); base = el("div", "lb-base"); book.append(base); stackL = el("div", "lb-stack l"); stackR = el("div", "lb-stack r"); book.append(stackL, stackR); book.classList.toggle("narrow", narrow);
    // une page à la fois sur un grand écran : seule la page lue reste visible (comme l'écran d'un téléphone)
    wrap.style.justifySelf = narrow ? "start" : ""; // une page : le livre part du bord gauche et glisse pour centrer la page lue
    { const W = r.width; const l = W / 2 - V.pw / 2 - 4; const rr = 2 * V.pw - (W / 2 + V.pw / 2 + 4); wrap.style.clipPath = narrow ? `inset(-80px ${rr}px -80px ${l}px)` : ""; }
    V.leaves.forEach((lf) => {
      const leaf = el("div", "lb-leaf", `left:${V.spineX}px;width:${V.pw}px`); lf.faces = [];
      const mk = (side, half) => { const face = el("div", "lb-face " + side); face._it = side === "f" ? lf.f : lf.b; face._side = side; face._half = half; face._inner = el("div", "lb-in"); face._sh = el("div", "lb-sh"); face.append(face._inner, face._sh); face._has = null; lf.faces.push(face); paintFace(face, false); return face; };
      const sIn = el("div", "lb-seg in"); sIn.append(mk("f", "in"), mk("b", "in")); const sOut = el("div", "lb-seg out"); sOut.append(mk("f", "out"), mk("b", "out")); sIn.append(sOut); leaf.append(sIn);
      lf.el = leaf; lf.segOut = sOut; lf.shades = [...leaf.querySelectorAll(".lb-sh")]; book.append(leaf);
    });
    crease = el("div", "lb-crease", `left:${V.spineX}px`); book.append(crease); cast = el("div", "lb-cast"); book.append(cast);
    if (keep != null && keep >= 0) { V.flipped = clamp(leafForPage(keep), 0, V.leaves.length); const L = sideItem(V.flipped, "L"); V.focus = usable(L) && L.i === keep ? "L" : "R"; } else { V.flipped = 0; V.focus = "L"; }
    V.leaves.forEach((lf, i) => setLeaf(lf, i < V.flipped ? 1 : 0)); restShift(); updateZ(); report(); fillNear(); requestAnimationFrame(lampFollow);
  }

  // l'arrivée : le livre tombe sur la table, puis la couverture se soulève un peu ; « Reprendre » si on avait une page
  // l'aide et « Reprendre » ne se posent jamais sur la couverture : sous le livre s'il y a la place, sinon au-dessus ;
  // sans place, l'aide ne s'affiche pas (le pied de page dit déjà COUVERTURE et la flèche ouvre le livre)
  function place(elm, must) {
    elm.style.top = ""; elm.style.bottom = "";
    const br = book.getBoundingClientRect(), hr = body.getBoundingClientRect(); const h = (elm.offsetHeight || 42) + 14;
    if (hr.bottom - br.bottom >= h) { elm.style.top = (br.bottom - hr.top + 8) + "px"; elm.style.bottom = "auto"; return true; }
    if (br.top - hr.top >= h) { elm.style.top = (br.top - hr.top - h + 6) + "px"; elm.style.bottom = "auto"; return true; }
    return must;
  }
  function arrive(resumeAt) {
    wrap.classList.remove("drop"); void wrap.offsetWidth; wrap.classList.add("drop"); setTimeout(() => sfx.thump(1.2, true), 510);
    setTimeout(() => { wrap.classList.remove("drop"); if (V.dead || V.flipped !== 0) return;
      if (resumeAt != null && resumeAt > 0 && resumeAt < o.count) { resume.textContent = `Reprendre à la page ${resumeAt + 1}`; resume.hidden = false; resume.onclick = () => { resume.hidden = true; sfx.rustle(0.8); goToPage(resumeAt); }; place(resume, true); }
      else if (place(hint, false)) hint.classList.add("on");
      nudgeCover(); }, 820);
  }
  function nudgeCover() { const lf = V.leaves[0]; if (!lf || V.flipped !== 0) return; const t0 = performance.now(); const step = (now) => { const k = (now - t0) / 700; if (k >= 1 || V.flipped !== 0 || V.drag) { if (V.flipped === 0 && !V.drag) setLeaf(lf, 0); return; } setLeaf(lf, Math.sin(k * Math.PI) * 0.06); requestAnimationFrame(step); }; requestAnimationFrame(step); }

  /* --- zoom : toucher deux fois une page pour la lire de près --- */
  function applyZoom(anim) { wrap.style.transition = anim ? "transform .32s cubic-bezier(.2,.8,.2,1)" : "none"; wrap.style.transformOrigin = "0 0"; wrap.style.transform = V.z.s > 1 ? `translate(${V.z.x}px,${V.z.y}px) scale(${V.z.s})` : ""; }
  function resetZoom(instant) { if (V.z.s > 1) { V.z = { s: 1, x: 0, y: 0 }; applyZoom(!instant); } }
  function toggleZoom(cx, cy) { if (V.z.s > 1) { resetZoom(); return; } wrap.style.transform = ""; const r = wrap.getBoundingClientRect(); const s = Math.min(3, Math.max(1.8, (body.clientWidth * 0.92) / V.pw)); const px = cx - r.left; const py = cy - r.top; V.z = { s, x: -px * (s - 1), y: -py * (s - 1) }; applyZoom(true); }

  /* --- l'ambiance : la Station, le fond éteint, une petite lampe --- */
  function lampFollow() { if (V.amb !== "lampe" || !V.pw) return; const r = body.getBoundingClientRect(); const br = book.getBoundingClientRect(); const cx = V.narrow ? r.left + r.width / 2 : br.left + br.width / 2; setLamp(cx - r.left, br.top - r.top + br.height * 0.42); }
  function setLamp(x, y) { body.style.setProperty("--lx", x + "px"); body.style.setProperty("--ly", y + "px"); }
  function setAmb(k) { V.amb = k; body.dataset.amb = k; lampFollow(); }

  /* --- au doigt, à la souris --- */
  const NOGRAB = "a[href],button,input,textarea,select,iframe,[data-nxk],.lb-resume";
  const onDown = (e) => {
    if (e.button > 0 || e.target.closest?.(NOGRAB)) return; if (V.busy && V.finish && !V.drag) { queued = 0; V.finish(); } if (V.busy) return; const now = performance.now();
    void now; void toggleZoom; // pas de zoom au double toucher sur du texte : la taille se règle avec « Aa », et une page touchée tourne aussitôt
    if (V.z.s > 1) { body.setPointerCapture?.(e.pointerId); V.pan = { pid: e.pointerId, x: e.clientX, y: e.clientY, zx: V.z.x, zy: V.z.y, moved: false }; return; }
    // 30 déc. (Brichel : « je dois glisser plusieurs fois avant de passer à la page suivante ») : au doigt, c'est le SENS du geste
    // qui décide, pas l'endroit où le doigt se pose. On attend quelques millimètres pour le connaître.
    if (V.narrow || e.pointerType === "touch") { body.setPointerCapture?.(e.pointerId); V.pend = { pid: e.pointerId, x0: e.clientX, y0: e.clientY }; return; }
    grab(e, e.clientX, 0);
  };
  // attraper une page ; « sens » : 1 la suivante, -1 la précédente, 0 selon le côté touché
  const grab = (e, x0, sens) => {
    const br = book.getBoundingClientRect(); const x = x0 - br.left; const spine = V.spineX; const pw = V.pw; let dir = 0;
    if (V.narrow) { const r = body.getBoundingClientRect(); const side = sens || (x0 > r.left + r.width / 2 ? 1 : -1); const n = V.leaves.length; const mid = V.flipped > 0 && V.flipped < n;
      const glance = side > 0 ? (mid && V.focus === "L" && usable(sideItem(V.flipped, "R"))) : (mid && V.focus === "R" && usable(sideItem(V.flipped, "L")));
      if (glance || (side > 0 && V.flipped >= n) || (side < 0 && V.flipped <= 0)) { body.setPointerCapture?.(e.pointerId); tourne(e, side, !!sens, x0); return; }
      dir = side; }
    else if (x > spine && x <= spine + pw && V.flipped < V.leaves.length) dir = 1; else if (x < spine && x >= spine - pw && V.flipped > 0) dir = -1;
    // 19 déc. (Brichel : « impossible de tourner les pages avec la souris ») : un clic hors des pages (ou quand le livre déborde)
    // tourne quand même, selon le côté de l'écran ; un glissé latéral aussi
    if (!dir || (sens && dir !== sens)) { const r = body.getBoundingClientRect(); const side = sens || (x0 > r.left + r.width / 2 ? 1 : -1); body.setPointerCapture?.(e.pointerId); tourne(e, side, !!sens, x0); return; }
    const i = dir > 0 ? V.flipped : V.flipped - 1; const lf = V.leaves[i]; cancelAnimationFrame(V.anim); lf.drag = true; fillLeaf(lf);
    const under = dir > 0 ? V.leaves[V.flipped + 1] : V.leaves[V.flipped - 2]; if (under) under.faces.forEach((f) => { if ((f._side === "f") === (dir > 0)) paintFace(f, true); }); updateZ(lf); body.setPointerCapture?.(e.pointerId);
    hint.classList.remove("on"); V.drag = { pid: e.pointerId, sens, dir, i, lf, x0, moved: !!sens, hist: [[e.clientX, performance.now()]], p: dir > 0 ? 0 : 1, start: dir > 0 ? 0 : 1, br }; sfx.start();
  };
  const tourne = (e, side, tout, x0) => { if (tout) { V.fini = e.pointerId; (side > 0 ? readNext : readPrev)(); } else V.tapNav = { pid: e.pointerId, side, x0, y0: e.clientY, done: false }; };
  const onMove = (e) => {
    if (V.pend && V.pend.pid === e.pointerId) { const P = V.pend; const dx = e.clientX - P.x0; const dy = e.clientY - P.y0; if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 0.7) return; V.pend = null; grab(e, P.x0, dx < 0 ? 1 : -1); }
    if (V.fini === e.pointerId) return;
    if (V.tapNav && V.tapNav.pid === e.pointerId) { const T = V.tapNav; if (!T.done && Math.abs(e.clientX - T.x0) > 40 && Math.abs(e.clientX - T.x0) > Math.abs(e.clientY - T.y0)) { T.done = true; (e.clientX < T.x0 ? readNext : readPrev)(); } return; }
    if (V.pan && V.pan.pid === e.pointerId) { const P = V.pan; if (Math.hypot(e.clientX - P.x, e.clientY - P.y) > 6) P.moved = true; V.z.x = P.zx + (e.clientX - P.x); V.z.y = P.zy + (e.clientY - P.y); applyZoom(false); return; }
    if (V.amb === "lampe" && !V.drag) { const r = body.getBoundingClientRect(); setLamp(e.clientX - r.left, e.clientY - r.top); }
    const d = V.drag; if (!d || d.pid !== e.pointerId) return; const pw = V.pw; if (Math.abs(e.clientX - d.x0) > 4) d.moved = true; if (!d.moved) return; const bl = d.br.left;
    const vw = body.clientWidth * 0.75;
    const p = V.narrow ? (d.dir > 0 ? clamp((d.x0 - e.clientX) / vw, 0, 1) : 1 - clamp((e.clientX - d.x0) / vw, 0, 1)) : Math.acos(clamp((e.clientX - bl - V.spineX) / pw, -1, 1)) / Math.PI;
    d.p += (p - d.p) * (V.narrow ? 0.55 : 0.35); setLeaf(d.lf, d.p, d.dir); castShadow(d.lf, d.p);
    const now = performance.now(); d.hist.push([e.clientX, now]); while (d.hist.length > 6) d.hist.shift(); const h0 = d.hist[0]; sfx.set(Math.min(1, Math.abs((e.clientX - h0[0]) / Math.max(1, now - h0[1])) * 1.6));
  };
  const onUp = (e) => {
    if (V.fini === e.pointerId) { V.fini = null; return; }
    if (V.pend && V.pend.pid === e.pointerId) { const P = V.pend; V.pend = null; if (e.type === "pointercancel" || Math.hypot(e.clientX - P.x0, e.clientY - P.y0) > 14) return; const r = body.getBoundingClientRect(); (P.x0 > r.left + r.width / 2 ? readNext : readPrev)(); return; }
    if (V.tapNav && V.tapNav.pid === e.pointerId) { const T = V.tapNav; V.tapNav = null; if (!T.done) { (T.side > 0 ? readNext : readPrev)(); } return; }
    if (V.pan && V.pan.pid === e.pointerId) { if (!V.pan.moved) V.lastTap = { t: performance.now(), x: e.clientX, y: e.clientY }; V.pan = null; return; }
    const d = V.drag; if (!d || d.pid !== e.pointerId) return; V.drag = null; sfx.stop();
    if (!d.moved) { d.lf.drag = false; setLeaf(d.lf, d.start); cast.style.opacity = 0; updateZ(); restShift(); (d.dir > 0 ? readNext : readPrev)(); return; }
    const h = d.hist; const v = h.length > 1 ? (h[h.length - 1][0] - h[0][0]) / Math.max(1, h[h.length - 1][1] - h[0][1]) : 0; let toEnd = d.p > 0.5; if (v < -0.35) toEnd = true; if (v > 0.35) toEnd = false;
    // au doigt : un petit geste suffit (un dixième de la largeur), sauf si le doigt revient en arrière
    if (d.sens) { const f = (h[h.length - 1][0] - d.x0) * -d.dir; const vf = v * -d.dir; const oui = vf > 0.2 || (f > body.clientWidth * 0.1 && vf > -0.2); toEnd = d.dir > 0 ? oui : !oui; }
    const target = toEnd ? 1 : 0; V.busy = true;
    animateTo(d.lf, d.p, target, d.dir, () => { if (target === 1 && d.start === 0) V.flipped++; if (target === 0 && d.start === 1) V.flipped--; V.focus = focusAfter(V.flipped, target === 1); afterTurn(target === 1, target !== d.start); });
  };
  body.addEventListener("pointerdown", onDown); body.addEventListener("pointermove", onMove); body.addEventListener("pointerup", onUp); body.addEventListener("pointercancel", onUp);
  // un lien, une image ou une vidéo de la page : le clic part vers l'élément d'origine du livre
  const onClick = (e) => { const k = e.target.closest?.("[data-nxk]"); if (!k || !o.forward) return; e.preventDefault(); o.forward(k.dataset.nxk, e.target); };
  body.addEventListener("click", onClick);
  let wl = 0; let wx = 0; const onWheel = (e) => { if (V.z.s > 1) return; e.preventDefault(); const now = Date.now(); if (now < wl) return; const v = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; wx += v; if (Math.abs(wx) > 50) { (wx > 0 ? readNext : readPrev)(); wx = 0; wl = now + 450; } };
  body.addEventListener("wheel", onWheel, { passive: false });
  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => { clearTimeout(V.rsT); V.rsT = setTimeout(() => { if (!V.busy && !V.drag) o.onResize ? o.onResize() : layout(); }, 120); }) : null; ro?.observe(body);

  return {
    layout, arrive, next: readNext, prev: readPrev, goTo: (p, quiet) => goToPage(clamp(p, 0, Math.max(0, o.count - 1)), quiet), setAmb, refill() { V.leaves.forEach((lf) => lf.faces.forEach((f) => { f._has = null; })); fillNear(); },
    setCount(n) { o.count = n; }, setSound(on) { V.sound = !!on; }, current: () => currentPage(), atCover: () => V.flipped === 0, size: () => ({ pw: V.pw, ph: V.ph, narrow: V.narrow }), busy: () => V.busy || !!V.drag,
    destroy() { V.dead = true; cancelAnimationFrame(V.anim); clearTimeout(fillT); clearTimeout(V.tapT); sfx.stop(); ro?.disconnect(); body.removeEventListener("pointerdown", onDown); body.removeEventListener("pointermove", onMove); body.removeEventListener("pointerup", onUp); body.removeEventListener("pointercancel", onUp); body.removeEventListener("click", onClick); body.removeEventListener("wheel", onWheel); body.classList.remove("lb-body"); body.textContent = ""; },
  };
}
