// Les ambiances des salles d'Alexandrie, synthétisées sur place (aucun fichier son) : le vent des mondes, la rumeur des archives,
// le craquement d'un vinyle, le ronron d'un projecteur, l'eau d'une alcôve, le bourdon d'un laboratoire, un feu de cheminée…
// Éteintes par défaut. Une musique à la fois : si la Radio ou une vidéo joue, l'ambiance se tait d'elle-même.
const P = {
  lore: { f: 420, q: 0.7, t: "lowpass", g: 0.32, dr: 55, dg: 0.035, lfo: 0.07 },
  histoire: { f: 260, q: 0.5, t: "lowpass", g: 0.3, dr: 0, tic: 1.0 },
  musique: { f: 3200, q: 0.6, t: "highpass", g: 0.05, dr: 0, cr: 14 },
  cinema: { f: 1100, q: 3, t: "bandpass", g: 0.18, dr: 48, dg: 0.02, am: 24 },
  philo: { f: 180, q: 0.5, t: "lowpass", g: 0.22, dr: 0 },
  japon: { f: 900, q: 1.6, t: "bandpass", g: 0.14, dr: 0, lfo: 0.21, cloche: 9 },
  art: { f: 520, q: 0.6, t: "lowpass", g: 0.18, dr: 0 },
  sciences: { f: 200, q: 0.5, t: "lowpass", g: 0.08, dr: 60, dg: 0.04, dr2: 120 },
  lettres: { f: 700, q: 0.6, t: "lowpass", g: 0.2, dr: 0, cr: 6 },
  atelier: { f: 1400, q: 0.4, t: "highpass", g: 0.12, dr: 0 },
};
let ctx = null; let cur = null; let veille = 0;
const mediaJoue = () => [...document.querySelectorAll("audio,video")].some((m) => !m.paused && !m.muted) || document.body.classList.contains("radio-joue");
export const ambianceOn = () => { try { return localStorage.getItem("nx-alex-ambiance") === "1"; } catch (_) { return false; } };
export const setAmbianceOn = (v) => { try { localStorage.setItem("nx-alex-ambiance", v ? "1" : "0"); } catch (_) { /* sans stockage */ } };

export function arreterAmbiance() {
  clearInterval(veille); veille = 0; if (!cur) return; const c = cur; cur = null;
  try { c.g.gain.setTargetAtTime(0, ctx.currentTime, 0.4); setTimeout(() => c.stop(), 1600); } catch (_) { c.stop(); }
}
export function jouerAmbiance(salle) {
  if (mediaJoue()) return "media";
  arreterAmbiance();
  const p = P[salle] || P.atelier;
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume();
  const out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination); out.gain.setTargetAtTime(1, ctx.currentTime, 1.2);
  const n = ctx.sampleRate * 4; const buf = ctx.createBuffer(1, n, ctx.sampleRate); const d = buf.getChannelData(0); let last = 0;
  for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = p.t === "highpass" ? w * 0.5 : last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const fl = ctx.createBiquadFilter(); fl.type = p.t; fl.frequency.value = p.f; fl.Q.value = p.q;
  const ng = ctx.createGain(); ng.gain.value = p.g; src.connect(fl).connect(ng).connect(out); src.start();
  const stops = [src];
  if (p.lfo) { const l = ctx.createOscillator(); const lg = ctx.createGain(); l.frequency.value = p.lfo; lg.gain.value = p.f * 0.5; l.connect(lg).connect(fl.frequency); l.start(); stops.push(l); }
  if (p.am) { const l = ctx.createOscillator(); const lg = ctx.createGain(); l.frequency.value = p.am; lg.gain.value = p.g * 0.5; l.connect(lg).connect(ng.gain); l.start(); stops.push(l); }
  [p.dr, p.dr2].filter(Boolean).forEach((f, i) => { const o = ctx.createOscillator(); const og = ctx.createGain(); o.type = "sine"; o.frequency.value = f; og.gain.value = (p.dg || 0.03) / (i + 1); o.connect(og).connect(out); o.start(); stops.push(o); });
  // les petits bruits : tic d'horloge, craquements, une cloche de temps en temps
  const evts = setInterval(() => {
    const t = ctx.currentTime;
    if (p.tic) { const o = ctx.createOscillator(); const g = ctx.createGain(); o.frequency.value = 2400; g.gain.setValueAtTime(0.025, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03); o.connect(g).connect(out); o.start(t); o.stop(t + 0.05); }
    if (p.cr) for (let k = 0; k < p.cr / 4; k++) if (Math.random() < 0.6) { const b = ctx.createBufferSource(); const cb = ctx.createBuffer(1, 220, ctx.sampleRate); const cd = cb.getChannelData(0); for (let i = 0; i < 220; i++) cd[i] = (Math.random() * 2 - 1) * (1 - i / 220); b.buffer = cb; const g = ctx.createGain(); g.gain.value = 0.04 + Math.random() * 0.08; b.connect(g).connect(out); b.start(t + Math.random() * 0.25); }
    if (p.cloche && Math.random() < 1 / p.cloche) { [880, 1320].forEach((f, i) => { const o = ctx.createOscillator(); const g = ctx.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.05 / (i + 1), t); g.gain.exponentialRampToValueAtTime(0.0001, t + 4); o.connect(g).connect(out); o.start(t); o.stop(t + 4.1); }); }
  }, 1000 * (p.tic || 0.25));
  cur = { g: out, stop: () => { clearInterval(evts); stops.forEach((s) => { try { s.stop(); } catch (_) { /* déjà arrêté */ } }); try { out.disconnect(); } catch (_) { /* déjà débranché */ } } };
  veille = setInterval(() => { if (mediaJoue()) arreterAmbiance(); }, 1500);
  return "ok";
}
