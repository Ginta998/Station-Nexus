// Le moteur d'écriture du Manuscrit : on écrit directement dans les pages d'un livre.
// Trois façons d'écrire :
//   « livre »   le texte coule de page en page, la page tourne toute seule quand elle est pleine (et au doigt) ;
//   « fluide »  le texte continue sans couper en pages, comme un document.
// Le texte est un seul bloc modifiable par chapitre ; en mode livre il est découpé en colonnes de la taille d'une page.

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mk = (tag, cls, css) => { const e = document.createElement(tag); if (cls) e.className = cls; if (css) e.style.cssText = css; return e; };

/* --- le son du papier (ou du verre, pour un Codex) --- */
let AC = null; let NB = null;
const ac = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (_) { /* pas de son */ } return AC; };
const noiseBuf = (c) => { if (NB) return NB; const n = c.sampleRate * 1.5; const b = c.createBuffer(1, n, c.sampleRate); const d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = l * 0.6 + (Math.random() * 2 - 1) * 0.4; d[i] = l * (0.6 + 0.4 * Math.random()); } return (NB = b); };
export function makeSound(isGlass, isOn) {
  const hum = (f0, f1, d, v) => { const c = ac(); if (!c) return; const t = c.currentTime; const os = c.createOscillator(); os.frequency.setValueAtTime(f0, t); os.frequency.exponentialRampToValueAtTime(f1, t + d); const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1400; const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + d); os.connect(g).connect(lp).connect(c.destination); os.start(t); os.stop(t + d + 0.05); };
  let rus = null;
  return {
    rustle(k = 1) { if (!isOn()) return; const c = ac(); if (!c) return; const t = c.currentTime; const s = c.createBufferSource(); s.buffer = noiseBuf(c); const f = c.createBiquadFilter(); const g = c.createGain();
      if (isGlass()) { f.type = "lowpass"; f.Q.value = 0.4; f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(2300, t + 0.2); f.frequency.exponentialRampToValueAtTime(800, t + 0.48); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.03 * k, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.5); hum(300, 520, 0.42, 0.022 * k); }
      else { f.type = "bandpass"; f.Q.value = 0.7; f.frequency.setValueAtTime(1560, t); f.frequency.exponentialRampToValueAtTime(4160, t + 0.18); f.frequency.exponentialRampToValueAtTime(1950, t + 0.42); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.035 * k, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.45); }
      s.connect(f).connect(g).connect(c.destination); s.start(t); s.stop(t + 0.55); },
    land() { if (!isOn()) return; const c = ac(); if (!c) return; const t = c.currentTime;
      if (isGlass()) { const os = c.createOscillator(); os.frequency.setValueAtTime(170, t); os.frequency.exponentialRampToValueAtTime(92, t + 0.16); const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.22); os.connect(g).connect(c.destination); os.start(t); os.stop(t + 0.26); hum(260, 195, 0.5, 0.02); return; }
      const s = c.createBufferSource(); s.buffer = noiseBuf(c); const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 520; const g = c.createGain(); g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.12); s.connect(lp).connect(g).connect(c.destination); s.start(t); s.stop(t + 0.3); },
    dragStart() { if (!isOn()) return; const c = ac(); if (!c) return; this.dragStop(); const s = c.createBufferSource(); s.buffer = noiseBuf(c); s.loop = true; const bp = c.createBiquadFilter(); bp.type = isGlass() ? "lowpass" : "bandpass"; bp.frequency.value = isGlass() ? 1700 : 2600; bp.Q.value = 0.6; const g = c.createGain(); g.gain.value = 0; s.connect(bp).connect(g).connect(c.destination); s.start(); rus = { s, g }; },
    drag(v) { if (rus && AC) rus.g.gain.setTargetAtTime(0.05 * v * v + 0.004, AC.currentTime, 0.04); },
    dragStop() { if (!rus || !AC) return; const r = rus; rus = null; r.g.gain.setTargetAtTime(0, AC.currentTime, 0.05); setTimeout(() => { try { r.s.stop(); } catch (_) { /* déjà arrêté */ } }, 300); },
  };
}

/* --- le moteur --- */
// el : { root, body, stage, book, clip, inner, papers, flow, measure }
// o  : { onChange(state), onDirty(), sound, heads(i) -> [haut, bas] }
export function createWriter(el, o) {
  const S = { mode: "livre", nv: 2, pw: 0, ph: 0, m: { l: 0, r: 0, t: 0, b: 0 }, tw: 0, th: 0, lh: 28, size: 19, pg: 0, pc: 1, leaf: null, lift: 0, raf: 0, lines: "", read: false };
  const scroll = () => S.mode !== "livre";
  const emit = () => o.onChange && o.onChange({ pg: S.pg, pc: S.pc, nv: S.nv, mode: S.mode });

  function layout(cfg) {
    Object.assign(S, cfg); const phone = window.innerWidth < 760; const debout = window.innerHeight > window.innerWidth * 1.15 && window.innerWidth < 1100; S.nv = scroll() || phone || debout ? 1 : 2; // 18 déc. : une tablette en hauteur (ou un Fold ouvert) écrit sur une page, plus lisible que deux pages minuscules
    const pr = !scroll() && cfg.print ? cfg.print : null; const zoom = Math.max(1, cfg.zoom || 1);
    S.lh = Math.max(10, Math.round(S.size * (cfg.lhr || S.lhr || 1.6))); S.lhr = cfg.lhr || S.lhr || 1.6;
    el.root.style.setProperty("--msz", S.size + "px"); el.root.style.setProperty("--lh", S.lh + "px");
    el.root.classList.toggle("ms-one", S.nv === 1); el.root.classList.toggle("ms-scroll", scroll());
    const cs = getComputedStyle(el.body); const W = el.body.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0); const H = el.body.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0);
    const tabw = phone ? 20 : 28; el.root.style.setProperty("--tabw", tabw + "px"); const ratio = pr ? pr.h / pr.w : cfg.ratio || S.ratio || 4 / 3; S.ratio = ratio;
    let pw; let ph;
    if (scroll()) { pw = Math.min(phone ? W - 14 - tabw : 760, W - 2 * tabw - 20); ph = H - (phone ? 0 : 16); }
    else if (phone) { pw = W - 14 - tabw; ph = Math.min(H - 16, pw * 1.9); }
    else if (pr && phone) { pw = W - 14 - tabw; ph = pw * ratio; if (ph > H - 16) { ph = H - 16; pw = ph / ratio; } }
    else { const aw = W - 2 * 58 - tabw; const ah = H - 28; pw = Math.min(aw / S.nv, ah / ratio); ph = pw * ratio; }
    if (pr) { pw *= zoom; ph *= zoom; }
    pw = Math.floor(pw); ph = Math.floor(ph); S.pw = pw; S.ph = ph;
    el.root.classList.toggle("ms-zoom", !!pr && zoom > 1);
    // le livre imprimé : la page à l'échelle, le corps en points, les marges en millimètres
    if (pr) { const k = pw / pr.w; S.size = pr.pt * 0.3527778 * k; S.lh = S.size * pr.lead; el.root.style.setProperty("--msz", S.size + "px"); el.root.style.setProperty("--lh", S.lh + "px"); S.k = k; }
    let mx = Math.round(pw * (phone ? 0.085 : scroll() ? 0.09 : 0.105)); let mt = Math.round(Math.max(30, (scroll() ? 760 * 1.33 : ph) * 0.075)); let mb = Math.round(Math.max(32, ph * 0.08));
    let ml = mx; let mr = mx;
    if (pr) { mx = ((pr.m.inner + pr.m.outer) / 2) * S.k; mt = pr.m.top * S.k; mb = pr.m.bottom * S.k; ml = pr.m.left != null ? pr.m.left * S.k : mx; mr = pr.m.right != null ? pr.m.right * S.k : mx; }
    el.root.style.setProperty("--pw", pw + "px"); el.root.style.setProperty("--ph", ph + "px");
    el.book.style.width = pw * S.nv + "px"; el.book.style.height = ph + "px";
    const fl = el.flow; S.tw = pw - ml - mr;
    if (scroll()) {
      S.m = { l: mx, r: mx, t: mt, b: mb }; S.th = 0;
      const pad = mt;
      Object.assign(fl.style, { left: mx + "px", top: pad + "px", width: S.tw + "px", height: "auto", columnGap: "normal" });
      el.inner.style.transform = ""; el.inner.style.width = pw + "px"; el.inner.style.paddingBottom = mb + "px";
      el.root.style.setProperty("--th", Math.round(ph * 0.8) + "px");
    } else {
      const lines = Math.max(3, Math.floor((ph - mt - mb) / S.lh + 0.001)); const th = lines * S.lh; const extra = ph - mt - mb - th;
      S.m = pr ? { l: ml, r: mr, t: mt, b: mb + extra } : { l: ml, r: mr, t: mt + Math.floor(extra / 2), b: mb + Math.ceil(extra / 2) }; S.th = th; el.root.style.setProperty("--th", th + "px");
      Object.assign(fl.style, { left: ml + "px", top: S.m.t + "px", width: S.tw + "px", height: th + "px", columnGap: ml + mr + "px" });
      el.inner.style.paddingBottom = "";
    }
    if (el.measure) Object.assign(el.measure.style, { left: ml + "px", width: S.tw + "px", height: S.th + "px", columnGap: ml + mr + "px" });
    paginate(true);
  }
  // le nombre de pages : la fin du texte, colonne par colonne
  function countOf(fl) { const r = document.createRange(); r.selectNodeContents(fl); const b = r.getBoundingClientRect(); const L = fl.getBoundingClientRect().left; if (!b.width && !b.height) return 1; return Math.max(1, Math.floor((b.right - 1 - L) / S.pw) + 1); }
  function paginate(force) {
    if (scroll()) { const pap = el.papers; const h = Math.max(S.ph, el.flow.offsetHeight + parseFloat(el.flow.style.top || 0) + parseFloat(el.inner.style.paddingBottom || 0));
      if (force || pap.childElementCount !== 1) { pap.innerHTML = ""; const sh = mk("div", "lb-face lb-pg ms-pg ms-sheet", "left:0;width:" + S.pw + "px"); sh.append(linesEl(true)); pap.append(sh); }
      const sh = pap.firstChild; sh.style.height = h + "px"; const ln = sh.querySelector(".ms-lines"); if (ln) ln.style.height = (h - parseFloat(el.flow.style.top || 0)) + "px";
      S.pc = 1; emit(); return; }
    const n = countOf(el.flow); if (!force && n === S.pc) return; S.pc = n;
    const tot = Math.ceil(n / S.nv) * S.nv; const pap = el.papers;
    if (force || pap.childElementCount !== tot) { pap.innerHTML = ""; for (let i = 0; i < tot; i++) { const pg = mk("div", "lb-face lb-pg ms-pg " + (S.nv === 2 ? (i % 2 ? "r" : "l") : ""), `left:${i * S.pw}px;width:${S.pw}px;height:100%`); pg.append(linesEl(false), mk("div", "ms-head", `top:${Math.round(S.m.t * 0.42)}px`), mk("div", "ms-foot", `bottom:${Math.round(S.m.b * 0.36)}px`)); pap.append(pg); } }
    el.inner.style.width = tot * S.pw + "px"; heads(); emit();
  }
  function linesEl(sheet) { const k = S.lines; const e = mk("div", "ms-lines" + (k ? " " + k : "")); if (!k) return e; const sh = Math.round((S.lh - S.size) / 2 + S.size * 0.22); const top = sheet ? parseFloat(el.flow.style.top || 0) : S.m.t; e.style.cssText = `left:${S.m.l - 6}px;right:${S.m.r - 6}px;top:${top - sh}px;height:${sheet ? 0 : S.th}px`; return e; }
  function heads() { if (scroll()) return; [...el.papers.children].forEach((pg, i) => { const [h, f] = o.heads ? o.heads(i, S) : ["", String(i + 1)]; const H = pg.querySelector(".ms-head"); const F = pg.querySelector(".ms-foot"); if (H) H.textContent = h; if (F) F.textContent = i < S.pc ? f : ""; }); }
  function setPg(p) { if (scroll()) return; S.pg = Math.max(0, Math.floor(p / S.nv) * S.nv); el.inner.style.transform = `translateX(${-S.pg * S.pw}px)`; emit(); }
  function load(html, pg = 0) { el.flow.innerHTML = html || ""; S.pc = 0; paginate(true); if (scroll()) { el.clip.scrollTop = 0; } else setPg(Math.min(pg, S.pc - 1)); }

  /* --- tourner la page --- */
  function clone(idx) { const f = mk("div", "lb-face ms-face"); const cl = el.inner.cloneNode(true); cl.querySelectorAll("[contenteditable]").forEach((x) => x.removeAttribute("contenteditable"));
    // la feuille ne garde que le texte jusqu'à sa page : ce qui vient après ne change rien à ce qu'elle montre, et le copier ralentissait la prise en main
    try { const kids = el.flow.children; const L0 = el.inner.getBoundingClientRect().left; const lim = (idx + 1) * S.pw; let cut = -1;
      for (let i = 0; i < kids.length; i++) { if (kids[i].getBoundingClientRect().left - L0 >= lim) { cut = i; break; } }
      const cf = el.flow.className ? cl.querySelector("." + el.flow.className.trim().split(/\s+/).join(".")) : null; if (cut >= 0 && cf && cf.children.length === kids.length) while (cf.children.length > cut) cf.lastElementChild.remove(); } catch (_) {} cl.style.transform = `translateX(${-idx * S.pw}px)`; f.append(cl); return f; }
  function blank() { return mk("div", "lb-face ms-face"); }
  function leaf(dir) {
    if (S.leaf || scroll()) return null; const nv = S.nv; const pw = S.pw; const old = S.pg; const neu = old + dir * nv; if (neu < 0 || neu >= Math.max(S.pc, 1)) return null;
    let slot; let origin; let front; let back; let under = null; let moveFirst = true;
    if (nv === 2) { if (dir > 0) { slot = 1; origin = "left"; front = clone(old + 1); back = clone(neu); under = [0, old]; } else { slot = 0; origin = "right"; front = clone(old); back = clone(neu + 1); under = [1, old + 1]; } }
    else if (dir > 0) { slot = 0; origin = "left"; front = clone(old); back = blank(); } else { slot = 0; origin = "left"; front = clone(neu); back = blank(); moveFirst = false; }
    back.classList.add("b"); const lf = mk("div", "ms-leaf", `left:${slot * pw}px;width:${pw}px;transform-origin:${origin} center`); lf.append(front, back);
    let uEl = null; if (under) { uEl = mk("div", "ms-under", `left:${under[0] * pw}px;width:${pw}px`); uEl.append(clone(under[1])); }
    const cast = mk("div", "ms-cast", `left:${(nv === 2 ? (dir > 0 ? 1 : 0) : 0) * pw}px;width:${pw}px`);
    if (uEl) el.book.append(uEl); el.book.append(cast, lf); if (moveFirst) setPg(neu);
    const L = { p: 0, dir, done: false,
      set(p) { p = clamp(p, 0, 1); const a = nv === 2 ? (dir > 0 ? -180 * p : 180 * p) : (dir > 0 ? -180 * p : -180 * (1 - p)); lf.style.transform = `rotateY(${a}deg)`; const sh = Math.sin(p * Math.PI) * 0.38; front.style.setProperty("--sh", sh); back.style.setProperty("--sh", sh); cast.style.setProperty("--cast", String(Math.sin(p * Math.PI) * 0.9)); L.p = p; },
      end(commit) { if (L.done) return; L.done = true; lf.remove(); cast.remove(); if (uEl) uEl.remove(); if (commit) { if (!moveFirst) setPg(neu); } else if (moveFirst) setPg(old); S.leaf = null; } };
    L.set(0); S.leaf = L; return L;
  }
  function anim(L, to, dur, cb) { const from = L.p; const t0 = performance.now(); const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2); const step = (now) => { const t = Math.min(1, (now - t0) / dur); L.set(from + (to - from) * ease(t)); if (t < 1) requestAnimationFrame(step); else if (cb) cb(); }; requestAnimationFrame(step); }
  // renvoie false si on est au bord du chapitre (le composant passe alors au chapitre voisin)
  function turn(dir) {
    if (S.leaf) return true; if (scroll()) { el.clip.scrollBy({ top: dir * el.clip.clientHeight * 0.85, behavior: "smooth" }); return true; }
    const neu = S.pg + dir * S.nv; if (neu < 0 || neu >= S.pc) return false;
    const L = leaf(dir); if (!L) return false; o.sound.rustle(0.9); anim(L, 1, S.nv === 2 ? 620 : 520, () => { L.end(true); o.sound.land(); }); return true;
  }
  function jump(pg) { if (scroll()) return; pg = Math.floor(pg / S.nv) * S.nv; if (pg === S.pg) return; const d = pg - S.pg; if (Math.abs(d) === S.nv) { turn(Math.sign(d)); return; } el.book.classList.add("fade"); o.sound.rustle(0.6); setTimeout(() => { setPg(pg); el.book.classList.remove("fade"); }, 180); }

  /* --- le curseur : la page (ou la feuille) suit ce qu'on écrit --- */
  function caretRect() { const s = window.getSelection(); if (!s.rangeCount || !el.flow.contains(s.focusNode)) return null; const r = document.createRange(); try { r.setStart(s.focusNode, s.focusOffset); r.collapse(true); } catch (_) { return null; }
    let rc = r.getClientRects()[0]; if (!rc || (!rc.height && !rc.width && !rc.left)) { const n = s.focusNode.nodeType === 1 ? (s.focusNode.childNodes[s.focusOffset] || s.focusNode) : s.focusNode.parentElement; const e = n && (n.nodeType === 1 ? n : n.parentElement); if (!e) return null; rc = e.getClientRects()[0] || e.getBoundingClientRect(); } return rc; }
  function reveal(target) { const rc = (target.getClientRects ? target.getClientRects()[0] : null) || target.getBoundingClientRect(); if (!rc) return;
    if (scroll()) { const cr = el.clip.getBoundingClientRect(); el.clip.scrollTo({ top: el.clip.scrollTop + rc.top - cr.top - cr.height * 0.35, behavior: "smooth" }); return; }
    const L = el.inner.getBoundingClientRect().left; jump(Math.floor((rc.left + 1 - L) / S.pw)); }
  function follow() { cancelAnimationFrame(S.raf); S.raf = requestAnimationFrame(() => { if (S.leaf) return; paginate(); const rc = caretRect(); if (!rc) return;
    if (S.mode === "fluide") { const cr = el.clip.getBoundingClientRect(); if (rc.bottom > cr.bottom - 40 || rc.top < cr.top + 20) el.clip.scrollTop += rc.top - cr.top - cr.height * 0.45; liftCheck(); return; }
    const L = el.inner.getBoundingClientRect().left; const pg = Math.floor((rc.left + 1 - L) / S.pw);
    if (pg < S.pg || pg >= S.pg + S.nv) { const d = Math.floor(pg / S.nv) * S.nv - S.pg; if (Math.abs(d) === S.nv) turn(Math.sign(d)); else jump(pg); }
    liftCheck(); }); }
  // le clavier du téléphone : la ligne qu'on écrit reste au-dessus de la barre d'outils
  const kbOpen = () => { const vv = window.visualViewport; return !!vv && window.innerWidth < 760 && vv.height < window.innerHeight - 120; };
  function liftCheck(barH = o.barH ? o.barH() : 0) { if (!kbOpen()) { if (S.lift) { S.lift = 0; el.stage.style.transform = ""; } return; } const vv = window.visualViewport; const rc = caretRect(); if (!rc) return; const lim = vv.offsetTop + vv.height - barH - 14; const top = (o.topH ? o.topH() : 60) + 8;
    let lift = S.lift; if (rc.bottom > lim) lift += rc.bottom - lim; else if (rc.top < top) lift = Math.max(0, lift - (top - rc.top)); if (lift !== S.lift) { S.lift = lift; el.stage.style.transform = `translateY(${-lift}px)`; } }

  /* --- le doigt tourne la page --- */
  let T = null;
  const ts = (e) => { if (scroll() || e.touches.length !== 1 || S.leaf) return; const s = window.getSelection(); if (s.rangeCount && !s.isCollapsed && el.flow.contains(s.anchorNode)) return; const t = e.touches[0]; T = { x: t.clientX, y: t.clientY, t: performance.now(), L: null, dead: false, px: 0 }; };
  const tm = (e) => { if (!T || T.dead) return; const t = e.touches[0]; const dx = t.clientX - T.x; const dy = t.clientY - T.y;
    if (!T.L) { if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { T.dead = true; return; } if (Math.abs(dx) < 16) return; const dir = dx < 0 ? 1 : -1; T.L = leaf(dir); if (!T.L) { T.dead = true; if (o.onEdge) o.onEdge(dir); return; } o.sound.dragStart(); }
    e.preventDefault(); T.L.set(Math.abs(dx) / (S.pw * (S.nv === 2 ? 1.1 : 0.8))); o.sound.drag(Math.min(1, Math.abs(dx - T.px) / 12)); T.px = dx; };
  const te = (e) => { if (!T) return; const L = T.L; const t = e.changedTouches && e.changedTouches[0]; o.sound.dragStop();
    if (L) { const dx = t ? t.clientX - T.x : 0; const v = Math.abs(dx) / Math.max(1, performance.now() - T.t); if (L.p > 0.33 || v > 0.5) { o.sound.rustle(0.5); anim(L, 1, (1 - L.p) * 480 + 120, () => { L.end(true); o.sound.land(); }); } else anim(L, 0, L.p * 360 + 80, () => L.end(false)); }
    else if (t && !T.dead && S.read) { const dx = t.clientX - T.x; const dy = t.clientY - T.y; if (Math.abs(dx) < 8 && Math.abs(dy) < 8) { const r = el.book.getBoundingClientRect(); const dir = t.clientX > r.left + r.width / 2 ? 1 : -1; if (!turn(dir) && o.onEdge) o.onEdge(dir); } }
    T = null; };
  /* --- la souris aussi : on attrape la page et elle suit (en écrivant, par le bord de la page, pour ne pas gêner la sélection) --- */
  let M = null; let lastTouch = 0; const Wh = { x: 0, lock: 0 };
  const ts0 = () => { lastTouch = performance.now(); };
  const mm = (e) => { if (M && !(e.buttons & 1)) { mu(e); return; } if (!M || M.dead) return; const dx = e.clientX - M.x; const dy = e.clientY - M.y;
    if (!M.L) { if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { M.dead = true; return; } if (Math.abs(dx) < 10) return; const dir = dx < 0 ? 1 : -1; M.L = leaf(dir); if (!M.L) { M.dead = true; if (o.onEdge) o.onEdge(dir); return; } o.sound.dragStart(); document.body.classList.add("ax-grabbing"); window.getSelection()?.removeAllRanges(); }
    e.preventDefault(); M.L.set(Math.abs(dx) / (S.pw * (S.nv === 2 ? 1.1 : 0.8))); o.sound.drag(Math.min(1, Math.abs(dx - M.px) / 12)); M.px = dx; };
  const mu = (e) => { window.removeEventListener("mousemove", mm); window.removeEventListener("mouseup", mu); document.body.classList.remove("ax-grabbing"); if (!M) return; const L = M.L;
    if (L) { o.sound.dragStop(); const dx = e.clientX - M.x; const v = Math.abs(dx) / Math.max(1, performance.now() - M.t); if (L.p > 0.33 || v > 0.5) { o.sound.rustle(0.5); anim(L, 1, (1 - L.p) * 480 + 120, () => { L.end(true); o.sound.land(); }); } else anim(L, 0, L.p * 360 + 80, () => L.end(false)); }
    M = null; };
  const md = (e) => { if (M) { window.removeEventListener("mousemove", mm); window.removeEventListener("mouseup", mu); M = null; } // un relâchement perdu (au bout du chapitre) ne bloque plus la page
    if (e.button !== 0 || performance.now() - lastTouch < 800 || scroll() || S.leaf) return;
    if (e.target.closest?.("button,a,input,textarea,img,figure,iframe")) return;
    const r = el.book.getBoundingClientRect(); const x = e.clientX - r.left; const bord = Math.max(40, Math.min(72, r.width * 0.06));
    if (!S.read && x > bord && x < r.width - bord) return;
    M = { x: e.clientX, y: e.clientY, t: performance.now(), L: null, dead: false, px: 0 };
    window.addEventListener("mousemove", mm); window.addEventListener("mouseup", mu); };
  // la molette : en lecture, elle tourne la page ; en écrivant, seulement le glissement de côté (deux doigts sur le pavé)
  const wh = (e) => { if (scroll()) return; const h = Math.abs(e.deltaX) > Math.abs(e.deltaY); if (!h && !S.read) return; e.preventDefault(); if (S.leaf) return;
    const now = performance.now(); if (now < Wh.lock) return; Wh.x += h ? e.deltaX : e.deltaY; if (Math.abs(Wh.x) > 60) { const dir = Wh.x > 0 ? 1 : -1; Wh.x = 0; Wh.lock = now + 650; if (!turn(dir) && o.onEdge) o.onEdge(dir); } };
  el.book.addEventListener("touchstart", ts0, { passive: true }); el.book.addEventListener("mousedown", md); el.book.addEventListener("wheel", wh, { passive: false });
  el.book.addEventListener("touchstart", ts, { passive: true }); el.book.addEventListener("touchmove", tm, { passive: false }); el.book.addEventListener("touchend", te); el.book.addEventListener("touchcancel", te);
  const onScroll = () => { if (scroll()) paginate(); }; el.clip.addEventListener("scroll", onScroll, { passive: true });

  // toutes les pages d'un autre chapitre (pour numéroter le livre entier)
  function measure(html) { if (scroll() || !el.measure) return 1; el.measure.innerHTML = html; const n = countOf(el.measure); el.measure.innerHTML = ""; return n; }
  return {
    S, layout, load, paginate, turn, jump, setPg, follow, reveal, caretRect, liftCheck, heads, measure,
    setRead(on) { S.read = on; },
    destroy() { el.book.removeEventListener("touchstart", ts0); el.book.removeEventListener("mousedown", md); el.book.removeEventListener("wheel", wh); window.removeEventListener("mousemove", mm); window.removeEventListener("mouseup", mu); el.book.removeEventListener("touchstart", ts); el.book.removeEventListener("touchmove", tm); el.book.removeEventListener("touchend", te); el.book.removeEventListener("touchcancel", te); el.clip.removeEventListener("scroll", onScroll); cancelAnimationFrame(S.raf); },
  };
}

/* --- corriger : la typographie française (espaces, apostrophes, guillemets, points de suspension) --- */
export function typoFr(t) {
  let n = 0; const r = (re, to) => { t = t.replace(re, (...a) => { const out = typeof to === "function" ? to(...a) : a[0].replace(new RegExp(re.source), to); if (out !== a[0]) n++; return out; }); };
  r(/([A-Za-zÀ-ÖØ-öø-ÿ])'([A-Za-zÀ-ÖØ-öø-ÿ])/g, "$1’$2"); r(/\.{3}/g, "…"); r(/ {2,}/g, " "); r(/ +,/g, ",");
  r(/"([^"\n]{1,400})"/g, "« $1 »"); r(/«[ ]?(?=[^ ])/g, () => "« "); r(/(?<=[^  ])[ ]?»/g, () => " »");
  r(/([^\s  !?;:/«(])[  ]?([;!?])(?=\s|$|»|\)|[!?])/g, (m, a, b) => a + " " + b);
  r(/([^\s \d/:«(])[  ]?:(?=\s|$)/g, (m, a) => a + " :");
  return [t, n];
}
