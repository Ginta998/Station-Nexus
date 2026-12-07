// Des ambiances sonores générées (aucun fichier) : pluie, feu de bois, vent.
// Elles jouent dans toute la Station tant qu'on ne les coupe pas (écrire, tourner les pages, changer d'appli).
let AC = null; let BUF = null; let NB = null;
const ac = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (_) { /* pas de son */ } return AC; };
const bed = (c) => { if (BUF) return BUF; const n = c.sampleRate * 4; const b = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let l = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; l = (l + 0.02 * w) / 1.02; d[i] = l * 3.2 + w * 0.08; } } return (BUF = b); };
const white = (c) => { if (NB) return NB; const n = c.sampleRate; const b = c.createBuffer(1, n, c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return (NB = b); };
const read = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } };
const A = { cur: null, vol: read("nx-amb-vol", 0.5), g: null, nodes: [], timer: 0, subs: new Set() };
const tell = () => A.subs.forEach((f) => f(A.cur));
export const AMBIANCES = [["pluie", "Pluie"], ["feu", "Feu de bois"], ["vent", "Vent"]];
export const ambiance = {
  get cur() { return A.cur; }, get vol() { return A.vol; },
  sub(f) { A.subs.add(f); return () => A.subs.delete(f); },
  stop() { clearInterval(A.timer); A.timer = 0; if (A.g && AC) { const g = A.g; const ns = A.nodes; g.gain.setTargetAtTime(0, AC.currentTime, 0.4); setTimeout(() => { ns.forEach((n) => { try { n.stop(); } catch (_) { /* déjà arrêté */ } }); try { g.disconnect(); } catch (_) { /* rien */ } }, 1500); } A.g = null; A.nodes = []; A.cur = null; tell(); },
  setVol(v) { A.vol = v; try { localStorage.setItem("nx-amb-vol", JSON.stringify(v)); } catch (_) { /* rien */ } if (A.g && AC) A.g.gain.setTargetAtTime(v * 0.9, AC.currentTime, 0.1); },
  play(k) {
    ambiance.stop(); if (!k) return; const c = ac(); if (!c) return; A.cur = k; const t = c.currentTime; const G = c.createGain(); G.gain.setValueAtTime(0, t); G.gain.linearRampToValueAtTime(A.vol * 0.9, t + 2); G.connect(c.destination); A.g = G;
    const loop = (type, f, q, gain) => { const s = c.createBufferSource(); s.buffer = bed(c); s.loop = true; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = c.createGain(); g.gain.value = gain; s.connect(fl).connect(g).connect(G); s.start(t, Math.random() * 3); A.nodes.push(s); return { fl, g }; };
    const tick = (f, q, v, d, type = "bandpass") => { if (!A.g) return; const tt = c.currentTime; const s = c.createBufferSource(); s.buffer = white(c); const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = c.createGain(); g.gain.setValueAtTime(v, tt); g.gain.exponentialRampToValueAtTime(0.0002, tt + d); s.connect(fl).connect(g).connect(G); s.start(tt, Math.random() * 0.8); s.stop(tt + d + 0.02); };
    if (k === "pluie") { loop("highpass", 500, 0.5, 0.22); loop("lowpass", 1200, 0.4, 0.35); A.timer = setInterval(() => { for (let i = 0; i < 3; i++) if (Math.random() < 0.7) setTimeout(() => tick(2500 + Math.random() * 4000, 6, 0.02 + Math.random() * 0.05, 0.03), Math.random() * 120); }, 120); }
    if (k === "feu") { loop("lowpass", 260, 0.7, 0.9); loop("bandpass", 900, 0.6, 0.05); A.timer = setInterval(() => { if (Math.random() < 0.55) tick(1800 + Math.random() * 3000, 1.2, 0.05 + Math.random() * 0.18, 0.012 + Math.random() * 0.03, "highpass"); if (Math.random() < 0.08) for (let i = 0; i < 4; i++) setTimeout(() => tick(2500, 1, 0.08, 0.01, "highpass"), i * 25); }, 70); }
    if (k === "vent") { const a = loop("bandpass", 420, 0.9, 0.9); const lfo = c.createOscillator(); const lg = c.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 260; lfo.connect(lg).connect(a.fl.frequency); lfo.start(); A.nodes.push(lfo); const l2 = c.createOscillator(); const l2g = c.createGain(); l2.frequency.value = 0.11; l2g.gain.value = 0.4; l2.connect(l2g).connect(a.g.gain); l2.start(); A.nodes.push(l2); loop("lowpass", 180, 0.5, 0.5); }
    tell();
  },
};
