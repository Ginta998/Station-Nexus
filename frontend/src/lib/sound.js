import SFX_MAN from "@/assets/sfx/sfx.json";
// Sons d'interface synthétisés — un pack par thème (Monolithe, Abysse, Elysium).
let ctx = null;
let noiseBuf = null;
const getCtx = () => {
  if (typeof window === "undefined") return null;
  if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); }
  if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
};
const getNoise = (c) => {
  if (noiseBuf) return noiseBuf;
  noiseBuf = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
};

let settings = { pack: "auto", theme: "abysse", muted: false, volume: 0.7, zone: "" };
export const configureSound = (s) => { settings = { ...settings, ...s }; };
export const primeAudioCtx = () => { getCtx(); };

// sortie avec écho optionnel — un bus partagé par réglage d'écho
const buses = new Map();
function out(c, echo) {
  const vol = (settings.volume ?? 0.7) * 1.6;
  const id = echo ? `${echo.time}|${echo.fb}|${echo.tone}` : "dry";
  let bus = buses.get(id);
  if (!bus) {
    bus = c.createGain(); bus.connect(c.destination);
    if (echo) {
      const d = c.createDelay(1); d.delayTime.value = echo.time;
      const fb = c.createGain(); fb.gain.value = echo.fb;
      const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = echo.tone || 2400;
      bus.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(c.destination);
    }
    buses.set(id, bus);
  }
  bus.gain.value = vol;
  return bus;
}

function tone(c, dest, { type = "sine", f, f2, at = 0, dur, gain, attack = 0.004, lp, mod }) {
  const t = c.currentTime + at;
  const o = c.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let node = o;
  if (mod) { // FM métallique
    const m = c.createOscillator(); m.frequency.value = f * mod.ratio;
    const mg = c.createGain(); mg.gain.value = f * mod.index;
    m.connect(mg); mg.connect(o.frequency); m.start(t); m.stop(t + dur + 0.05);
  }
  if (lp) { const fl = c.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = lp; node.connect(fl); node = fl; }
  node.connect(g); g.connect(dest);
  o.start(t); o.stop(t + dur + 0.05);
}

function noise(c, dest, { at = 0, dur, gain, type = "bandpass", f = 2500, q = 1, attack = 0 }) {
  const t = c.currentTime + at;
  const s = c.createBufferSource(); s.buffer = getNoise(c);
  const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  const g = c.createGain();
  if (attack) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + attack); } else g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(dest);
  s.start(t); s.stop(t + dur + 0.02);
}

// souffle filtré qui balaie une plage de fréquences (ouverture / fermeture de panneau)
function sweep(c, dest, { at = 0, dur, gain, from, to, q = 0.9 }) {
  const t = c.currentTime + at;
  const s = c.createBufferSource(); s.buffer = getNoise(c);
  const fl = c.createBiquadFilter(); fl.type = "bandpass"; fl.Q.value = q;
  fl.frequency.setValueAtTime(from, t); fl.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(dest); s.start(t); s.stop(t + dur + 0.02);
}
const jitter = (f, amt = 0.06) => f * (1 + (Math.random() - 0.5) * amt);

const PACKS = {
  laboratoire: {
    label: "Laboratoire", hint: "Doux · net · salle blanche",
    // Sons courts, doux et feutrés : sinusoïdes filtrées, aucun aigu perçant, aucun écho métallique
    play(c, ev) {
      const room = out(c, { time: 0.09, fb: 0.12, tone: 1800 });
      const dry = out(c);
      if (ev === "hover") tone(c, dry, { f: 1046.5, dur: 0.03, gain: 0.012, attack: 0.002, lp: 1800 });
      if (ev === "type") playKeyOn(c, dry, 0.6);
      if (ev === "nav") { tone(c, room, { type: "triangle", f: 784, dur: 0.09, gain: 0.03, attack: 0.003, lp: 1800 }); tone(c, room, { f: 1174.7, at: 0.05, dur: 0.12, gain: 0.016, attack: 0.004, lp: 2000 }); }
      if (ev === "select") {
        tone(c, room, { f: 523.25, dur: 0.22, gain: 0.03, attack: 0.004, lp: 1600 });
        tone(c, room, { f: 783.99, at: 0.04, dur: 0.26, gain: 0.022, attack: 0.004, lp: 1800 });
        tone(c, dry, { f: 92, f2: 70, dur: 0.1, gain: 0.06, attack: 0.003, lp: 300 });
      }
      if (ev === "back") tone(c, room, { type: "triangle", f: 784, f2: 523.25, dur: 0.12, gain: 0.025, attack: 0.003, lp: 1600 });
      if (ev === "open") { sweep(c, dry, { dur: 0.32, gain: 0.018, from: 300, to: 1600, q: 0.7 }); tone(c, room, { f: 659.25, at: 0.18, dur: 0.2, gain: 0.018, lp: 1600 }); }
      if (ev === "close") sweep(c, dry, { dur: 0.26, gain: 0.016, from: 1500, to: 300, q: 0.7 });
      if (ev === "grant") {
        [523.25, 659.25, 783.99, 987.77].forEach((f, i) => tone(c, room, { f, at: i * 0.06, dur: 1.6, gain: 0.018, attack: 0.04, lp: 2200 }));
        tone(c, dry, { f: 65.4, dur: 1.4, gain: 0.07, attack: 0.08, lp: 220 });
      }
    },
  },
  monolithe: {
    label: "Monolithe", hint: "Acier · mécanique précise",
    play(c, ev) {
      const d = out(c);
      if (ev === "hover") { noise(c, d, { dur: 0.012, gain: 0.05, type: "highpass", f: 5200 }); tone(c, d, { f: 3200, dur: 0.02, gain: 0.012 }); }
      if (ev === "nav") { noise(c, d, { dur: 0.02, gain: 0.09, f: 2600, q: 4 }); noise(c, d, { at: 0.045, dur: 0.018, gain: 0.07, f: 3400, q: 4 }); tone(c, d, { type: "square", f: 110, dur: 0.04, gain: 0.04, lp: 500 }); }
      if (ev === "select") { tone(c, d, { type: "sawtooth", f: 190, f2: 85, dur: 0.14, gain: 0.07, lp: 900 }); noise(c, d, { at: 0.12, dur: 0.03, gain: 0.12, f: 1800, q: 3 }); tone(c, d, { f: 1180, at: 0.13, dur: 0.32, gain: 0.035, mod: { ratio: 1.43, index: 1.6 } }); }
      if (ev === "back") { tone(c, d, { type: "sawtooth", f: 85, f2: 170, dur: 0.11, gain: 0.06, lp: 800 }); noise(c, d, { at: 0.1, dur: 0.02, gain: 0.08, f: 2200, q: 4 }); }
    },
  },
  abysse: {
    label: "Abysse", hint: "Sonar · profondeurs",
    play(c, ev) {
      const d = out(c, { time: 0.19, fb: 0.38, tone: 1400 });
      if (ev === "hover") tone(c, d, { f: 620, f2: 1080, dur: 0.05, gain: 0.025, lp: 1800 });
      if (ev === "nav") tone(c, d, { f: 540, dur: 0.38, gain: 0.05, attack: 0.008, lp: 2000 });
      if (ev === "select") { tone(c, d, { f: 392, dur: 0.7, gain: 0.06, attack: 0.01 }); tone(c, d, { f: 784, at: 0.04, dur: 0.45, gain: 0.03 }); tone(c, d, { f: 65, dur: 0.5, gain: 0.08, attack: 0.02 }); }
      if (ev === "back") { tone(c, d, { f: 920, f2: 380, dur: 0.16, gain: 0.04, lp: 1600 }); tone(c, d, { f: 300, at: 0.08, dur: 0.3, gain: 0.03 }); }
    },
  },
  elysium: {
    label: "Elysium", hint: "Halo · futuriste feutré",
    play(c, ev) {
      const d = out(c, { time: 0.16, fb: 0.26, tone: 2600 });
      if (ev === "hover") tone(c, d, { f: 1180, f2: 1420, dur: 0.06, gain: 0.012, lp: 2200 });
      if (ev === "nav") { tone(c, d, { f: 660, dur: 0.2, gain: 0.03, attack: 0.012, lp: 2400 }); tone(c, d, { f: 990, at: 0.02, dur: 0.16, gain: 0.014, attack: 0.012, lp: 2400 }); }
      if (ev === "select") { tone(c, d, { type: "triangle", f: 523, f2: 587, dur: 0.34, gain: 0.035, attack: 0.015, lp: 2000 }); tone(c, d, { f: 784, at: 0.05, dur: 0.3, gain: 0.02, attack: 0.02, lp: 2400 }); noise(c, d, { dur: 0.18, gain: 0.006, type: "highpass", f: 6000 }); }
      if (ev === "back") tone(c, d, { f: 784, f2: 494, dur: 0.22, gain: 0.03, attack: 0.01, lp: 2000 });
    },
  },
  neant: {
    label: "Néant", hint: "Souffle · présence sourde",
    play(c, ev) {
      const d = out(c, { time: 0.24, fb: 0.3, tone: 700 });
      if (ev === "hover") tone(c, d, { f: 140, dur: 0.08, gain: 0.03, attack: 0.01, lp: 400 });
      if (ev === "nav") { noise(c, d, { dur: 0.28, gain: 0.03, type: "lowpass", f: 600, attack: 0.08 }); tone(c, d, { f: 98, dur: 0.22, gain: 0.04, attack: 0.03, lp: 300 }); }
      if (ev === "select") { tone(c, d, { f: 73, dur: 0.6, gain: 0.07, attack: 0.04, lp: 300 }); tone(c, d, { f: 110, at: 0.02, dur: 0.55, gain: 0.03, attack: 0.05, lp: 420 }); tone(c, d, { f: 111.6, at: 0.02, dur: 0.55, gain: 0.025, attack: 0.05, lp: 420 }); }
      if (ev === "back") { tone(c, d, { f: 147, f2: 92, dur: 0.3, gain: 0.04, attack: 0.02, lp: 400 }); noise(c, d, { dur: 0.2, gain: 0.015, type: "lowpass", f: 500, attack: 0.05 }); }
    },
  },
  glacier: {
    label: "Glacier", hint: "Givre · cristal feutré",
    play(c, ev) {
      const d = out(c, { time: 0.11, fb: 0.22, tone: 3800 });
      if (ev === "hover") tone(c, d, { f: 1760, dur: 0.05, gain: 0.008, lp: 3200 });
      if (ev === "nav") { tone(c, d, { type: "triangle", f: 880, dur: 0.12, gain: 0.02, attack: 0.006, lp: 3000 }); noise(c, d, { at: 0.01, dur: 0.06, gain: 0.006, type: "highpass", f: 7000 }); }
      if (ev === "select") { tone(c, d, { f: 659, f2: 988, dur: 0.22, gain: 0.03, attack: 0.008, lp: 3000 }); tone(c, d, { f: 1318, at: 0.06, dur: 0.18, gain: 0.01, lp: 3400 }); noise(c, d, { at: 0.04, dur: 0.1, gain: 0.008, f: 4200, q: 6 }); }
      if (ev === "back") tone(c, d, { type: "triangle", f: 988, f2: 659, dur: 0.18, gain: 0.022, attack: 0.006, lp: 2800 });
    },
  },
  neptune: {
    label: "Neptune", hint: "Bulles · sous la surface",
    play(c, ev) {
      const d = out(c, { time: 0.22, fb: 0.3, tone: 900 });
      if (ev === "hover") tone(c, d, { f: 380, f2: 680, dur: 0.035, gain: 0.025, lp: 1200 });
      if (ev === "nav") { tone(c, d, { f: 420, f2: 760, dur: 0.04, gain: 0.03, lp: 1300 }); tone(c, d, { f: 520, f2: 900, at: 0.06, dur: 0.035, gain: 0.02, lp: 1300 }); }
      if (ev === "select") { tone(c, d, { f: 220, f2: 440, dur: 0.16, gain: 0.06, attack: 0.01, lp: 900 }); tone(c, d, { f: 110, dur: 0.35, gain: 0.04, attack: 0.02, lp: 500 }); }
      if (ev === "back") tone(c, d, { f: 600, f2: 250, dur: 0.12, gain: 0.04, lp: 1000 });
    },
  },
  singularite: {
    label: "Singularité", hint: "Distorsion · infini",
    play(c, ev) {
      const d = out(c, { time: 0.18, fb: 0.35, tone: 1800 });
      if (ev === "hover") tone(c, d, { f: 900, f2: 860, dur: 0.07, gain: 0.012, lp: 2000, mod: { ratio: 0.5, index: 0.3 } });
      if (ev === "nav") { tone(c, d, { f: 330, f2: 495, dur: 0.18, gain: 0.03, attack: 0.02, lp: 1600 }); tone(c, d, { f: 333, f2: 498, dur: 0.18, gain: 0.02, attack: 0.02, lp: 1600 }); }
      if (ev === "select") { tone(c, d, { f: 220, f2: 660, dur: 0.4, gain: 0.04, attack: 0.03, lp: 1800 }); tone(c, d, { f: 440, at: 0.12, dur: 0.35, gain: 0.018, lp: 2000, mod: { ratio: 1.5, index: 0.6 } }); }
      if (ev === "back") tone(c, d, { f: 660, f2: 220, dur: 0.28, gain: 0.03, attack: 0.01, lp: 1500 });
    },
  },
  blackhole: {
    label: "Black Hole", hint: "Gravité · aspiration",
    play(c, ev) {
      const d = out(c, { time: 0.3, fb: 0.28, tone: 800 });
      if (ev === "hover") tone(c, d, { f: 220, f2: 160, dur: 0.07, gain: 0.025, lp: 700 });
      if (ev === "nav") { noise(c, d, { dur: 0.25, gain: 0.02, type: "lowpass", f: 900, attack: 0.15 }); tone(c, d, { f: 180, f2: 90, dur: 0.25, gain: 0.04, attack: 0.03, lp: 600 }); }
      if (ev === "select") { tone(c, d, { f: 400, f2: 55, dur: 0.55, gain: 0.06, attack: 0.02, lp: 900 }); tone(c, d, { f: 55, at: 0.4, dur: 0.4, gain: 0.06, attack: 0.02, lp: 300 }); }
      if (ev === "back") tone(c, d, { f: 90, f2: 200, dur: 0.22, gain: 0.04, attack: 0.02, lp: 700 });
    },
  },
  supernova: {
    label: "Supernova", hint: "Braise · souffle chaud",
    play(c, ev) {
      const d = out(c, { time: 0.14, fb: 0.2, tone: 2200 });
      if (ev === "hover") noise(c, d, { dur: 0.05, gain: 0.015, f: 1800, q: 2, attack: 0.01 });
      if (ev === "nav") { tone(c, d, { type: "triangle", f: 294, f2: 392, dur: 0.14, gain: 0.03, attack: 0.008, lp: 1800 }); noise(c, d, { dur: 0.12, gain: 0.012, f: 2500, q: 1.5, attack: 0.02 }); }
      if (ev === "select") { noise(c, d, { dur: 0.4, gain: 0.03, type: "lowpass", f: 1600, attack: 0.04 }); tone(c, d, { f: 196, f2: 392, dur: 0.35, gain: 0.05, attack: 0.02, lp: 1400 }); }
      if (ev === "back") tone(c, d, { type: "triangle", f: 392, f2: 220, dur: 0.18, gain: 0.03, attack: 0.008, lp: 1500 });
    },
  },
  helios: {
    label: "Hélios", hint: "Or chaud · halo solaire",
    play(c, ev) {
      const d = out(c, { time: 0.15, fb: 0.24, tone: 2400 });
      if (ev === "hover") tone(c, d, { f: 1047, dur: 0.07, gain: 0.01, attack: 0.01, lp: 2200 });
      if (ev === "nav") { tone(c, d, { f: 523, dur: 0.2, gain: 0.025, attack: 0.015, lp: 2000 }); tone(c, d, { f: 784, at: 0.03, dur: 0.18, gain: 0.014, attack: 0.015, lp: 2000 }); }
      if (ev === "select") { [523, 659, 784].forEach((f, i) => tone(c, d, { type: "triangle", f, at: i * 0.04, dur: 0.4, gain: 0.022, attack: 0.02, lp: 1800 })); }
      if (ev === "back") tone(c, d, { f: 659, f2: 440, dur: 0.22, gain: 0.025, attack: 0.012, lp: 1800 });
    },
  },
  akira: {
    label: "Akira", hint: "Néo-Tokyo · impulsions",
    play(c, ev) {
      const d = out(c, { time: 0.09, fb: 0.18, tone: 3000 });
      if (ev === "hover") tone(c, d, { type: "square", f: 1600, dur: 0.018, gain: 0.006, lp: 2500 });
      if (ev === "nav") { tone(c, d, { type: "sawtooth", f: 440, dur: 0.05, gain: 0.02, lp: 1600 }); tone(c, d, { type: "sawtooth", f: 660, at: 0.05, dur: 0.05, gain: 0.016, lp: 1600 }); }
      if (ev === "select") { tone(c, d, { type: "sawtooth", f: 110, f2: 220, dur: 0.14, gain: 0.04, lp: 900 }); tone(c, d, { type: "square", f: 880, at: 0.1, dur: 0.08, gain: 0.012, lp: 2200 }); noise(c, d, { dur: 0.04, gain: 0.03, f: 3000, q: 3 }); }
      if (ev === "back") tone(c, d, { type: "sawtooth", f: 660, f2: 330, dur: 0.1, gain: 0.02, lp: 1400 });
    },
  },
  tengoku: {
    label: "Tengoku", hint: "Koto cyber · lame de cerisier",
    play(c, ev) {
      const d = out(c, { time: 0.19, fb: 0.3, tone: 2800 });
      if (ev === "hover") tone(c, d, { type: "triangle", f: 1760, dur: 0.05, gain: 0.008, attack: 0.002, lp: 3000 });
      if (ev === "nav") { tone(c, d, { type: "triangle", f: 880, dur: 0.16, gain: 0.024, attack: 0.002, lp: 2600 }); tone(c, d, { type: "triangle", f: 1175, at: 0.06, dur: 0.14, gain: 0.016, attack: 0.002, lp: 2600 }); }
      if (ev === "select") { [587, 698, 880, 1047].forEach((f, i) => tone(c, d, { type: "triangle", f, at: i * 0.045, dur: 0.42, gain: 0.02, attack: 0.002, lp: 2400 })); noise(c, d, { dur: 0.06, gain: 0.018, f: 5200, q: 4 }); tone(c, d, { type: "sawtooth", f: 73, dur: 0.22, gain: 0.025, lp: 500 }); }
      if (ev === "back") tone(c, d, { type: "triangle", f: 1047, f2: 698, dur: 0.2, gain: 0.02, attack: 0.002, lp: 2400 });
    },
  },
  aurum: {
    label: "Aurum", hint: "Or forgé · résonance",
    play(c, ev) {
      const d = out(c, { time: 0.17, fb: 0.26, tone: 2000 });
      if (ev === "hover") tone(c, d, { f: 1320, dur: 0.08, gain: 0.008, lp: 2000, mod: { ratio: 2.01, index: 0.2 } });
      if (ev === "nav") tone(c, d, { f: 587, dur: 0.28, gain: 0.025, attack: 0.008, lp: 1800, mod: { ratio: 2.01, index: 0.5 } });
      if (ev === "select") { tone(c, d, { f: 392, dur: 0.55, gain: 0.035, attack: 0.01, lp: 1600, mod: { ratio: 2.01, index: 0.7 } }); tone(c, d, { f: 98, dur: 0.4, gain: 0.04, attack: 0.02, lp: 400 }); }
      if (ev === "back") tone(c, d, { f: 587, f2: 440, dur: 0.24, gain: 0.022, attack: 0.008, lp: 1600, mod: { ratio: 2.01, index: 0.4 } });
    },
  },
  megapole: {
    label: "Mégapole", hint: "Interface urbaine · néon",
    play(c, ev) {
      const d = out(c, { time: 0.12, fb: 0.2, tone: 2600 });
      if (ev === "hover") tone(c, d, { f: 1200, dur: 0.025, gain: 0.01, lp: 2600 });
      if (ev === "nav") { tone(c, d, { type: "triangle", f: 740, dur: 0.06, gain: 0.022, lp: 2400 }); tone(c, d, { type: "triangle", f: 988, at: 0.06, dur: 0.06, gain: 0.018, lp: 2400 }); }
      if (ev === "select") { tone(c, d, { type: "triangle", f: 494, dur: 0.08, gain: 0.03, lp: 2000 }); tone(c, d, { type: "triangle", f: 740, at: 0.07, dur: 0.08, gain: 0.025, lp: 2200 }); tone(c, d, { f: 988, at: 0.14, dur: 0.2, gain: 0.02, lp: 2400 }); }
      if (ev === "back") { tone(c, d, { type: "triangle", f: 988, dur: 0.06, gain: 0.02, lp: 2200 }); tone(c, d, { type: "triangle", f: 740, at: 0.06, dur: 0.08, gain: 0.018, lp: 2200 }); }
    },
  },
  biome: {
    label: "Biome", hint: "Bois · gouttes · nature",
    play(c, ev) {
      const d = out(c, { time: 0.13, fb: 0.22, tone: 2000 });
      if (ev === "hover") tone(c, d, { f: 1400, f2: 1800, dur: 0.03, gain: 0.012, lp: 2600 });
      if (ev === "nav") { noise(c, d, { dur: 0.03, gain: 0.04, f: 900, q: 6 }); tone(c, d, { f: 620, dur: 0.09, gain: 0.025, lp: 1400 }); }
      if (ev === "select") { tone(c, d, { f: 880, f2: 1320, dur: 0.06, gain: 0.025, lp: 2400 }); tone(c, d, { f: 330, at: 0.03, dur: 0.3, gain: 0.03, attack: 0.01, lp: 1000 }); noise(c, d, { at: 0.02, dur: 0.05, gain: 0.03, f: 700, q: 5 }); }
      if (ev === "back") { noise(c, d, { dur: 0.03, gain: 0.035, f: 800, q: 6 }); tone(c, d, { f: 520, f2: 390, dur: 0.12, gain: 0.02, lp: 1300 }); }
    },
  },
  bunny: {
    label: "Bunny", hint: "Doux · pétillant",
    play(c, ev) {
      const d = out(c, { time: 0.12, fb: 0.2, tone: 3000 });
      if (ev === "hover") tone(c, d, { f: 1568, f2: 1760, dur: 0.05, gain: 0.01, lp: 3000 });
      if (ev === "nav") tone(c, d, { f: 784, f2: 1047, dur: 0.1, gain: 0.025, attack: 0.008, lp: 2600 });
      if (ev === "select") { tone(c, d, { f: 784, dur: 0.1, gain: 0.022, lp: 2600 }); tone(c, d, { f: 1047, at: 0.08, dur: 0.1, gain: 0.02, lp: 2600 }); tone(c, d, { f: 1319, at: 0.16, dur: 0.16, gain: 0.016, lp: 2800 }); }
      if (ev === "back") tone(c, d, { f: 1047, f2: 784, dur: 0.12, gain: 0.02, lp: 2400 });
      if (ev === "chirp") { [1047, 1319, 1568, 2093].forEach((f, i) => tone(c, d, { f, f2: f * 1.02, at: i * 0.06, dur: 0.14, gain: 0.018 - i * 0.003, attack: 0.006, lp: 3400 })); tone(c, d, { f: 523, f2: 784, at: 0.02, dur: 0.32, gain: 0.012, attack: 0.02, lp: 1800 }); }
      if (ev === "oops") { tone(c, d, { f: 784, f2: 523, dur: 0.18, gain: 0.02, lp: 2200 }); tone(c, d, { f: 622, f2: 466, at: 0.14, dur: 0.22, gain: 0.016, lp: 2000 }); }
    },
  },
  albatre: {
    label: "Albâtre", hint: "Pierre · écho mat",
    play(c, ev) {
      const d = out(c, { time: 0.2, fb: 0.22, tone: 1400 });
      if (ev === "hover") noise(c, d, { dur: 0.02, gain: 0.025, f: 1800, q: 4 });
      if (ev === "nav") { noise(c, d, { dur: 0.035, gain: 0.05, f: 1100, q: 5 }); tone(c, d, { f: 280, dur: 0.12, gain: 0.025, lp: 900 }); }
      if (ev === "select") { noise(c, d, { dur: 0.05, gain: 0.06, f: 800, q: 4 }); tone(c, d, { f: 196, dur: 0.35, gain: 0.04, attack: 0.008, lp: 800 }); tone(c, d, { f: 392, at: 0.02, dur: 0.2, gain: 0.015, lp: 1000 }); }
      if (ev === "back") { noise(c, d, { dur: 0.03, gain: 0.04, f: 1300, q: 5 }); tone(c, d, { f: 330, f2: 247, dur: 0.14, gain: 0.02, lp: 900 }); }
    },
  },
  yorha: {
    label: "YoRHa", hint: "Terminal androïde",
    play(c, ev) {
      const d = out(c, { time: 0.1, fb: 0.15, tone: 2400 });
      if (ev === "hover") tone(c, d, { type: "square", f: 2093, dur: 0.012, gain: 0.005, lp: 2400 });
      if (ev === "nav") { tone(c, d, { f: 1175, dur: 0.04, gain: 0.02, lp: 2200 }); tone(c, d, { f: 1175, at: 0.06, dur: 0.03, gain: 0.014, lp: 2200 }); }
      if (ev === "select") { tone(c, d, { f: 880, dur: 0.05, gain: 0.025, lp: 2200 }); tone(c, d, { f: 1319, at: 0.05, dur: 0.12, gain: 0.02, lp: 2400 }); noise(c, d, { dur: 0.025, gain: 0.015, type: "highpass", f: 5000 }); }
      if (ev === "back") tone(c, d, { f: 1319, f2: 880, dur: 0.08, gain: 0.018, lp: 2200 });
    },
  },
};

// thème -> pack (les thèmes sans pack dédié prennent Abysse)
export const THEME_SOUND = { tengoku: "tengoku", monolithe: "monolithe", abysse: "abysse", olympe: "elysium", olympia: "elysium", neant: "neant", glacier: "glacier", neptune: "neptune", singularite: "singularite", blackhole: "blackhole", supernova: "supernova", helios: "helios", akira: "akira", aurum: "aurum", megapole: "megapole", biome: "biome", albatre: "albatre", yorha: "yorha", aincrad: "elysium", aincradnight: "glacier", frontiere: "supernova", terra: "biome", labo: "laboratoire", laboclair: "laboratoire" };
export const packForTheme = (theme) => THEME_SOUND[theme] || "abysse";
// Packs enregistrés (de vrais sons, voir Crédits) : Atelier Magicae, Nathan Gibson, JDSherbert.
// Chaque son est chargé à la première utilisation du pack, puis gardé ; le premier clic peut donc être muet.
const sfxCtx = require.context("@/assets/sfx", true, /\.mp3$/);
const sfxUrl = (p) => { try { const m = sfxCtx(`./${p}`); return m.default || m; } catch (_) { return ""; } };
const sfxBufs = new Map(); const sfxProm = new Map();
const sfxGet = (c, u) => {
  if (!sfxProm.has(u)) sfxProm.set(u, fetch(u).then((r) => r.arrayBuffer()).then((a) => c.decodeAudioData(a)).then((b) => { sfxBufs.set(u, b); return b; }).catch(() => { sfxProm.delete(u); return null; }));
  return sfxProm.get(u);
};
const WARM = {}; const FILES = {};
// une salle (réverbération) partagée pour les sons « mis en scène »
let hall = null;
const getHall = (c) => {
  if (hall) return hall;
  const len = Math.floor(c.sampleRate * 2.8); const b = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
  hall = c.createConvolver(); hall.buffer = b; hall.connect(out(c)); return hall;
};
/* Joue un son enregistré mis en scène : vitesse (plus lent = plus grave et ample), filtre, réverbération, panoramique, départ différé.
   Sert aux entrées de Station, où l'on superpose plusieurs prises comme en sound design. */
export function playSfx(pack, ev, { rate = 1, gain = 1, lp = 0, hp = 0, verb = 0, pan = 0, at = 0, idx } = {}) {
  if (settings.muted || (settings.volume ?? 0.7) <= 0) return;
  const c = getCtx(); const l = FILES[pack]?.[ev]; if (!c || !l || !l.length) return;
  const u = l[idx != null ? idx % l.length : Math.floor(Math.random() * l.length)];
  const when = c.currentTime + Math.max(0, at);
  sfxGet(c, u).then((b) => {
    if (!b) return;
    const src = c.createBufferSource(); src.buffer = b; src.playbackRate.value = rate;
    let node = src;
    if (lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = lp; node.connect(f); node = f; }
    if (hp) { const f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = hp; node.connect(f); node = f; }
    const g = c.createGain(); g.gain.value = 0.42 * gain; node.connect(g);
    let last = g;
    if (pan && c.createStereoPanner) { const pn = c.createStereoPanner(); pn.pan.value = pan; g.connect(pn); last = pn; }
    last.connect(out(c));
    if (verb) { const w = c.createGain(); w.gain.value = verb; last.connect(w); w.connect(getHall(c)); }
    if (c.currentTime - when > 0.25) return; // arrivé trop tard : mieux vaut se taire qu'être à contretemps
    src.start(Math.max(when, c.currentTime));
  });
}
// précharge un pack enregistré (pour qu'un son joué juste après parte à l'heure)
export const warmPack = (key) => { const c = getCtx(); if (c && WARM[key]) WARM[key](c); };
const SFX_GAIN = { hover: 0.12, nav: 0.3, select: 0.4, back: 0.34, open: 0.4, close: 0.34, grant: 0.45, oops: 0.36, chirp: 0.3 };
const SFX_FALLBACK = { close: "back", open: "select", grant: "select", chirp: "nav", oops: "back", hover: null };
SFX_MAN.forEach((p) => {
  const files = Object.fromEntries(Object.entries(p.ev).map(([e, l]) => [e, l.map((f) => sfxUrl(`${p.key}/${f}`)).filter(Boolean)]));
  let warmed = false;
  FILES["s-" + p.key] = files;
  WARM["s-" + p.key] = (c) => { if (!warmed) { warmed = true; Object.values(files).flat().forEach((u) => sfxGet(c, u)); } };
  PACKS["s-" + p.key] = {
    label: p.label, hint: p.hint + " · enregistré", recorded: true,
    play(c, ev) {
      if (ev === "type") { playKeyOn(c, out(c), 0.6); return; }
      if (!warmed) { warmed = true; Object.values(files).flat().forEach((u) => sfxGet(c, u)); }
      const l = files[ev]?.length ? files[ev] : files[SFX_FALLBACK[ev]] || [];
      if (!l.length) return;
      const u = l[Math.floor(Math.random() * l.length)];
      const go = (b) => { if (!b) return; const src = c.createBufferSource(); src.buffer = b; const g = c.createGain(); g.gain.value = SFX_GAIN[ev] ?? 0.3; src.connect(g); g.connect(out(c)); src.start(); };
      const b = sfxBufs.get(u);
      if (b) go(b); else { const t0 = Date.now(); sfxGet(c, u).then((x) => { if (Date.now() - t0 < 700) go(x); }); }
    },
  };
});
export const SOUND_PACKS = Object.entries(PACKS).map(([key, v]) => ({ key, label: v.label, hint: v.hint }));
export const isValidPack = (p) => p === "auto" || p === "silence" || !!PACKS[p];

export function playUiSound(event, forcePack) {
  if (settings.muted || (settings.volume ?? 0.7) <= 0) return;
  const key = forcePack || (settings.pack === "auto" ? packForTheme(settings.theme) : settings.pack);
  if (key === "silence") return;
  const c = getCtx(); if (!c) return;
  (PACKS[key] || PACKS.abysse).play(c, event);
}


// Frappe de clavier mécanique feutrée (indépendante du pack) : « thock » grave + clic doux
function playKeyOn(c, dest, k = 1) {
  tone(c, dest, { f: jitter(150, 0.15), f2: 95, dur: 0.035, gain: 0.07 * k, attack: 0.001, lp: 700 });
  noise(c, dest, { dur: 0.012, gain: 0.06 * k, f: jitter(1900, 0.2), q: 1.4 });
}
// Claviers du démarrage (Réglages de l'Atelier → Ambiance du portail)
export const PORTAL_KEYS = [
  { key: "feutre", label: "Mécanique feutré", hint: "Thock grave, clic doux" },
  { key: "machine", label: "Machine à écrire", hint: "Frappe sèche, ruban" },
  { key: "verre", label: "Touches de verre", hint: "Tapotement cristallin, doux" },
  { key: "goutte", label: "Gouttes", hint: "Petites gouttes d'eau" },
];
function keyVariant(c, dest, kind, k) {
  if (kind === "machine") { noise(c, dest, { dur: 0.022, gain: 0.11 * k, f: jitter(2400, 0.15), q: 1.4 }); tone(c, dest, { type: "square", f: jitter(900, 0.1), f2: 600, dur: 0.02, gain: 0.012 * k, lp: 2600 }); tone(c, dest, { f: 120, dur: 0.03, gain: 0.05 * k, lp: 400 }); }
  else if (kind === "verre") { tone(c, dest, { f: jitter(1318.5, 0.04), dur: 0.09, gain: 0.022 * k, attack: 0.002, lp: 2600 }); noise(c, dest, { dur: 0.006, gain: 0.02 * k, f: 3800, q: 3 }); }
  else if (kind === "goutte") tone(c, dest, { f: jitter(1250, 0.12), f2: 420, dur: 0.09, gain: 0.05 * k, attack: 0.002, lp: 2200 });
  else playKeyOn(c, dest, k);
}
let lastKey = 0;
export function playKey(k = 1, kind) {
  if (settings.muted || (settings.volume ?? 0.7) <= 0) return;
  const n = performance.now(); if (n - lastKey < 28) return; lastKey = n;
  const c = getCtx(); if (!c) return;
  let v = kind; if (!v) { try { v = localStorage.getItem("nx-portal-key") || "feutre"; } catch (_) { v = "feutre"; } }
  keyVariant(c, out(c), v, k);
}

// Ambiances du portail (démarrage de l'Atelier). Renvoie { stop(ms) }.
export const PORTAL_AMBIENCES = [
  { key: "archives", label: "Salle des archives", hint: "Nappe chaude, souffle de la salle" },
  { key: "pluie", label: "Pluie sur le labo", hint: "Pluie douce derrière la vitre" },
  { key: "orbite", label: "Orbite", hint: "Nappe aérienne, carillon lointain" },
];
export function startPortalAmbience(kind = "archives") {
  if (settings.muted || (settings.volume ?? 0.7) <= 0) return { stop() {} };
  const c = getCtx(); if (!c) return { stop() {} };
  const wake = () => { if (c.state === "suspended") c.resume().catch(() => {}); };
  ["pointerdown", "keydown", "touchstart"].forEach((e) => window.addEventListener(e, wake, { passive: true }));
  const master = c.createGain(); master.gain.value = 0.0001; master.connect(c.destination);
  master.gain.setTargetAtTime(Math.min(1, (settings.volume ?? 0.7) * 1.4) * 0.45, c.currentTime, 1.4);
  const nodes = []; const timers = []; let alive = true;
  const osc = (f, type, g, dest, det = 0) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; const gg = c.createGain(); gg.gain.value = g; o.connect(gg); gg.connect(dest); o.start(); nodes.push(o); return o; };
  const lfo = (rate, depth, param) => { const o = c.createOscillator(); o.frequency.value = rate; const g = c.createGain(); g.gain.value = depth; o.connect(g); g.connect(param); o.start(); nodes.push(o); };
  const noiseLoop = (type, f, q, g, dest) => { const s = c.createBufferSource(); s.buffer = getNoise(c); s.loop = true; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const gg = c.createGain(); gg.gain.value = g; s.connect(fl); fl.connect(gg); gg.connect(dest); s.start(); nodes.push(s); return { fl, gg }; };
  const lowpass = (f, dest = master) => { const l = c.createBiquadFilter(); l.type = "lowpass"; l.frequency.value = f; l.connect(dest); return l; };
  if (kind === "archives") {
    const lp = lowpass(520); lfo(0.05, 140, lp.frequency);
    osc(110, "triangle", 0.09, lp); osc(164.81, "triangle", 0.05, lp, 4); osc(220, "sine", 0.04, lp, -5); osc(55, "sine", 0.08, lp);
    noiseLoop("lowpass", 900, 0.4, 0.03, master);
  } else if (kind === "pluie") {
    const rain = noiseLoop("bandpass", 2600, 0.35, 0.09, master); lfo(0.13, 0.025, rain.gg.gain);
    noiseLoop("lowpass", 380, 0.5, 0.06, master);
    const lp = lowpass(360); osc(73.42, "triangle", 0.07, lp); osc(110, "sine", 0.035, lp, 3);
    const drop = () => { if (!alive) return; noise(c, master, { dur: 0.02, gain: 0.04 + Math.random() * 0.04, f: 1800 + Math.random() * 2600, q: 6 }); timers.push(setTimeout(drop, 60 + Math.random() * 260)); };
    timers.push(setTimeout(drop, 400));
  } else {
    const lp = lowpass(1400); lfo(0.04, 500, lp.frequency);
    osc(146.83, "sine", 0.06, lp); osc(220, "sine", 0.045, lp, 6); osc(329.63, "sine", 0.03, lp, -6); osc(440, "sine", 0.012, lp, 3);
    const wind = noiseLoop("bandpass", 600, 0.7, 0.03, master); lfo(0.07, 350, wind.fl.frequency);
    const chime = () => { if (!alive) return; tone(c, master, { f: [587.33, 659.25, 880, 987.77][Math.floor(Math.random() * 4)], dur: 2.4, gain: 0.014, attack: 0.02, lp: 1800 }); timers.push(setTimeout(chime, 2600 + Math.random() * 3200)); };
    timers.push(setTimeout(chime, 1500));
  }
  return {
    stop(ms = 1200) {
      if (!alive) return; alive = false; timers.forEach(clearTimeout);
      ["pointerdown", "keydown", "touchstart"].forEach((e) => window.removeEventListener(e, wake));
      const t = c.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0.0001, t + ms / 1000);
      setTimeout(() => { nodes.forEach((n) => { try { n.stop(); } catch (_) {} }); master.disconnect(); }, ms + 100);
    },
  };
}


// Tourner une page d'Alexandrie : papier pour un livre, mécanique de cassette pour une VHS, saphir et craquements pour un vinyle.
// Indépendant du pack du thème, mais coupé avec les autres sons d'interface.
function band(c, dest, { at = 0, dur, gain, from, to, q = 1.1, attack = 0.05, type = "bandpass" }) {
  const t = c.currentTime + at;
  const s = c.createBufferSource(); s.buffer = getNoise(c); s.loop = true;
  const fl = c.createBiquadFilter(); fl.type = type; fl.Q.value = q;
  fl.frequency.setValueAtTime(from, t); fl.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(dest); s.start(t); s.stop(t + dur + 0.03);
}
export function playPageTurn(kind = "livre", dir = 1) {
  if (settings.muted || (settings.volume ?? 0.7) <= 0 || settings.pack === "silence") return;
  const c = getCtx(); if (!c) return;
  const d = out(c);
  const r = () => Math.random();
  if (kind === "vhs") {
    // le boîtier en plastique qui s'ouvre : deux petits déclics feutrés et un souffle de bande très discret
    noise(c, d, { dur: 0.022, gain: 0.05, type: "lowpass", f: 1400, q: 0.7 });
    tone(c, d, { f: 210, f2: 150, dur: 0.03, gain: 0.02, attack: 0.001, lp: 900 });
    band(c, d, { at: 0.03, dur: 0.24, gain: 0.006, from: 2600, to: 3400, q: 0.6, attack: 0.08 });
    noise(c, d, { at: 0.2, dur: 0.018, gain: 0.035, type: "lowpass", f: 1100, q: 0.7 });
    return;
  }
  if (kind === "vinyle") {
    // le saphir se pose, un léger frottement, des craquements
    tone(c, d, { f: 72, f2: 44, dur: 0.09, gain: 0.06, attack: 0.002, lp: 300 });
    band(c, d, { at: 0.03, dur: 0.2, gain: 0.025, from: dir > 0 ? 500 : 1300, to: dir > 0 ? 1300 : 500, q: 2.2, attack: 0.03 });
    for (let i = 0; i < 11; i++) noise(c, d, { at: 0.02 + r() * 0.42, dur: 0.004 + r() * 0.005, gain: 0.015 + r() * 0.035, f: 2200 + r() * 3200, q: 1.5 });
    return;
  }
  // papier : la feuille se soulève, glisse, retombe. Rien d'aigu ni d'instantané au départ (le « clic strident »
  // venait des petits grains aigus sans montée) : tout entre en douceur et reste dans le médium.
  band(c, d, { at: 0.012, dur: 0.3, gain: 0.055, from: 600, to: 2800, q: 0.8, attack: 0.09 });
  band(c, d, { at: 0.08, dur: 0.2, gain: 0.01, from: 3000, to: 4600, type: "highpass", attack: 0.07 });
  for (let i = 0; i < 3; i++) noise(c, d, { at: 0.1 + r() * 0.15, dur: 0.012 + r() * 0.008, gain: 0.006 + r() * 0.006, f: 1800 + r() * 1200, q: 1.4, attack: 0.004 });
  tone(c, d, { f: 140, f2: 70, at: 0.25, dur: 0.07, gain: 0.022, attack: 0.008, lp: 400 });
}

/* ---- La voix de l'Équipe (sound design des dialogues) ----
   Un petit son doux pendant qu'elle parle (une syllabe toutes les trois lettres, jamais dans les gestes entre astérisques),
   une couleur par personne, un accent selon l'expression (surprise, joie, inquiétude, gêne), un tic quand tu réponds,
   une clochette quand une quête avance ou qu'un secret s'ouvre. Très bas, filtré, sans aigus : ça accompagne, ça ne fatigue pas.
   Suit le volume et le silence de la Station ; se règle à part dans les réglages (« sx_voix » : 0 = coupée). */
const VOIX = {
  sayuri: { f: 196, type: "sine", lp: 900, k: 0.9 },      // grave, brève
  rei: { f: 330, type: "triangle", lp: 1500, k: 1 },      // vive, un peu cabossée
  elise: { f: 262, type: "sine", lp: 1200, k: 0.9 },      // ronde, chaude
  ines: { f: 247, type: "triangle", lp: 1100, k: 0.85 },  // nette
  mina: { f: 294, type: "sine", lp: 1700, k: 0.95 },      // claire, lumineuse
  punk: { f: 880, type: "square", lp: 2600, k: 0.45 },    // Punk, le robot : des bips
  // les Effaceurs : des voix basses, sans couleur
  collectionneuse: { eff: true, f: 165, type: "square", lp: 700, k: 0.55 }, archiviste: { eff: true, f: 110, type: "square", lp: 600, k: 0.55 },
  chapeau: { eff: true, f: 98, type: "square", lp: 520, k: 0.5 }, sans_signature: { eff: true, f: 147, type: "sine", lp: 700, k: 0.5 }, relieur: { eff: true, f: 123, type: "square", lp: 560, k: 0.5 }, sans_couleur: { eff: true, f: 196, type: "triangle", lp: 900, k: 0.6 },
};
const voixNiveau = () => { try { const v = localStorage.getItem("sx_voix"); return v == null ? 1 : Math.max(0, Math.min(1.5, +v)); } catch (_) { return 1; } };
let lastBlip = 0;
export function playVoix(who, ev = "blip", ch = "", radio = false) {
  if (settings.muted || (settings.volume ?? 0.7) <= 0) return;
  const lvl = voixNiveau(); if (!lvl) return;
  const c = getCtx(); if (!c) return;
  const v = VOIX[who] || VOIX.ines; const d = out(c); const k = v.k * lvl;
  if (v.eff && ev === "blip") { // les Effaceurs ne « parlent » pas comme l'Équipe : un chuchotement soufflé, sans note, et parfois le grave qui tire
    const now = performance.now(); if (now - lastBlip < 70) return; lastBlip = now;
    const voy = /[aeiouyàâéèêëîïôöùûü]/i.test(ch);
    noise(c, d, { dur: voy ? 0.09 : 0.05, gain: 0.02 * k, f: jitter(voy ? v.f * 9 : v.f * 18, 0.3), q: voy ? 4 : 1.2, attack: 0.02 });
    if (Math.random() < 0.08) tone(c, d, { type: "sine", f: v.f * 0.5, f2: v.f * 0.35, dur: 0.5, gain: 0.03 * k, attack: 0.12, lp: 260 });
    return;
  }
  if (ev === "blip") {
    const now = performance.now(); if (now - lastBlip < 55) return; lastBlip = now;
    // la hauteur suit un peu la lettre : les voyelles chantent, les consonnes tapent
    const voy = /[aeiouyàâéèêëîïôöùûü]/i.test(ch); const off = ((ch.toLowerCase().charCodeAt(0) || 97) % 5) * 0.03;
    // à l'oreillette : la voix passe par une petite radio (plus fine, un souffle)
    tone(c, d, { type: radio ? "square" : v.type, f: jitter(v.f * (voy ? 1.12 + off : 1 + off), 0.05), dur: voy ? 0.055 : 0.035, gain: (radio ? 0.012 : 0.03) * k, attack: 0.004, lp: radio ? 1900 : v.lp });
    if (radio) noise(c, d, { dur: 0.03, gain: 0.006 * k, f: 2200, q: 0.8 });
    return;
  }
  if (ev === "surprise") { tone(c, d, { type: "sine", f: v.f * 1.5, f2: v.f * 2.2, dur: 0.16, gain: 0.04 * k, attack: 0.006, lp: 2200 }); return; }
  if (ev === "heureuse" || ev === "sourire") { tone(c, d, { f: v.f * 2, dur: 0.18, gain: 0.025 * k, attack: 0.01, lp: 2400 }); tone(c, d, { f: v.f * 2.52, at: 0.07, dur: 0.22, gain: 0.022 * k, attack: 0.01, lp: 2400 }); return; }
  if (ev === "inquiete") { tone(c, d, { type: "sine", f: v.f * 1.2, f2: v.f * 0.9, dur: 0.24, gain: 0.03 * k, attack: 0.02, lp: 1200 }); return; }
  if (ev === "rougit") { tone(c, d, { type: "triangle", f: v.f * 1.6, dur: 0.05, gain: 0.022 * k, lp: 1600 }); tone(c, d, { type: "triangle", f: v.f * 1.7, at: 0.08, dur: 0.05, gain: 0.018 * k, lp: 1600 }); return; }
  if (ev === "choix") { tone(c, d, { type: "triangle", f: 880, f2: 660, dur: 0.06, gain: 0.025 * lvl, attack: 0.003, lp: 2000 }); noise(c, d, { dur: 0.015, gain: 0.02 * lvl, f: 2400, q: 2 }); return; }
  if (ev === "entre") { sweep(c, d, { dur: 0.3, gain: 0.02 * lvl, from: 400, to: 1400, q: 0.8 }); tone(c, d, { f: v.f * 2, at: 0.16, dur: 0.24, gain: 0.02 * k, attack: 0.02, lp: 2000 }); return; }
  if (ev === "quete_accepte") { // un trait de lumière : trois notes qui montent, une nappe douce
    [1, 1.25, 1.5].forEach((m, i) => tone(c, d, { type: "triangle", f: 392 * m, at: i * 0.07, dur: 0.5, gain: 0.03 * lvl, attack: 0.01, lp: 2400 }));
    tone(c, d, { f: 784, at: 0.22, dur: 1.1, gain: 0.02 * lvl, attack: 0.06, lp: 2600 }); sweep(c, d, { dur: 0.5, gain: 0.012 * lvl, from: 600, to: 3000, q: 0.7 }); return;
  }
  if (ev === "quete_fin") { // la fin : un accord plein, une basse, une petite cloche
    [1, 1.26, 1.5, 2].forEach((m, i) => tone(c, d, { f: 392 * m, at: i * 0.09, dur: 1.4, gain: 0.024 * lvl, attack: 0.02, lp: 2600 }));
    tone(c, d, { f: 98, dur: 1.4, gain: 0.05 * lvl, attack: 0.05, lp: 300 }); tone(c, d, { f: 1568, at: 0.45, dur: 0.9, gain: 0.012 * lvl, attack: 0.005, lp: 4000 }); return;
  }
  // les Effaceurs : une longue inspiration froide (ils aspirent), et, si on tend l'oreille, un rire et un sanglot en même temps
  if (ev === "aspire") { sweep(c, d, { dur: 1.6, gain: 0.03 * lvl, from: 300, to: 2400, q: 1.4 }); noise(c, d, { dur: 1.4, gain: 0.012 * lvl, f: 900, q: 0.5 }); tone(c, d, { type: "sine", f: v.f * 0.5, f2: v.f * 0.42, dur: 1.6, gain: 0.03 * k, attack: 0.4, lp: 400 }); return; }
  if (ev === "rit_pleure") {
    [0, 0.13, 0.26, 0.39, 0.52].forEach((t, i) => tone(c, d, { type: "triangle", f: v.f * (2.1 + i * 0.07), f2: v.f * 1.8, at: t, dur: 0.09, gain: 0.014 * k, attack: 0.005, lp: 1500 }));
    [0.05, 0.6].forEach((t) => tone(c, d, { type: "sine", f: v.f * 1.6, f2: v.f * 1.05, at: t, dur: 0.55, gain: 0.018 * k, attack: 0.06, lp: 900 }));
    noise(c, d, { at: 0.05, dur: 1.1, gain: 0.006 * lvl, f: 1200, q: 0.6 }); return;
  }
  if (ev === "quete" || ev === "secret") {
    [1, 1.26, 1.5, 2].forEach((m, i) => tone(c, d, { f: 523.25 * m, at: i * 0.08, dur: 0.9, gain: 0.018 * lvl, attack: 0.02, lp: 2600 }));
    if (ev === "secret") tone(c, d, { f: 130.8, dur: 1, gain: 0.04 * lvl, attack: 0.06, lp: 300 });
  }
}

// La présence d'un Effaceur (pendant une incursion) : un grave qui bat très lentement, deux voix désaccordées qui ne s'accordent jamais,
// et un souffle qui inspire toutes les sept secondes. Rien de mélodique : ça ne suit aucune règle de la Station.
export function presenceEffaceur(who) {
  if (settings.muted || (settings.volume ?? 0.7) <= 0) return () => {};
  const c = getCtx(); if (!c) return () => {};
  const v = VOIX[who] || { f: 100 }; const d = out(c); const t = c.currentTime;
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05 * voixNiveau(), t + 4); g.connect(d);
  const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 320; lp.connect(g);
  const os = [v.f * 0.5, v.f * 0.5 * 1.031].map((f) => { const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.connect(lp); o.start(t); return o; });
  const lfo = c.createOscillator(); lfo.frequency.value = 0.09; const lg = c.createGain(); lg.gain.value = 140; lfo.connect(lg); lg.connect(lp.frequency); lfo.start(t);
  const souffle = () => sweep(c, d, { dur: 2.4, gain: 0.018 * voixNiveau(), from: 200, to: 1600, q: 2.5 });
  souffle(); const iv = setInterval(souffle, 7000);
  return () => { clearInterval(iv); const n = c.currentTime; g.gain.cancelScheduledValues(n); g.gain.setValueAtTime(g.gain.value, n); g.gain.exponentialRampToValueAtTime(0.0001, n + 2.5); [...os, lfo].forEach((o) => o.stop(n + 2.6)); };
}

// L'envahissement sonore : la musique de la Station passe à l'envers, ralentie et distordue, comme une bande qu'on rembobine.
// Tout le fichier est retourné (pas l'ordre des morceaux). Si le fichier ne peut pas être lu (stockage sans CORS), on ralentit
// et on désaccorde la musique elle-même. On ne lance jamais une musique qui ne jouait pas.
let envers = null;
export async function musiqueEnvers(on) {
  const el = typeof window !== "undefined" ? window.__nxAppAudio : null;
  if (!on) {
    if (!envers) return; const e = envers; envers = null;
    try { if (e.src) { const c = getCtx(); const n = c.currentTime; e.g.gain.setTargetAtTime(0.0001, n, 0.4); setTimeout(() => { try { e.src.stop(); } catch (_) { /* rien */ } }, 1500); } } catch (_) { /* rien */ }
    if (e.el) { e.el.playbackRate = 1; e.el.preservesPitch = true; if (e.relance) e.el.play().catch(() => {}); }
    return;
  }
  if (envers || settings.muted || !el || el.paused || !el.currentSrc) return;
  envers = { el, relance: false };
  try {
    const r = await fetch(el.currentSrc, { mode: "cors" }); if (!r.ok) throw new Error("http");
    const ab = await r.arrayBuffer(); if (ab.byteLength > 30e6) throw new Error("gros");
    const c = getCtx(); const buf = await c.decodeAudioData(ab);
    if (!envers) return; // l'incursion est déjà finie
    for (let ch = 0; ch < buf.numberOfChannels; ch++) buf.getChannelData(ch).reverse();
    const src = c.createBufferSource(); src.buffer = buf; src.loop = true; src.playbackRate.value = 0.72;
    // la bande qui pleure : la vitesse ondule lentement
    const w = c.createOscillator(); w.frequency.value = 0.23; const wg = c.createGain(); wg.gain.value = 0.05; w.connect(wg); wg.connect(src.playbackRate); w.start();
    const sh = c.createWaveShaper(); const cu = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; cu[i] = Math.tanh(x * 2.6); } sh.curve = cu;
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2200;
    const g = c.createGain(); const vol = Math.min(1, el.volume || 0.6) * 0.55; g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.exponentialRampToValueAtTime(vol, c.currentTime + 2.5);
    src.connect(sh); sh.connect(lp); lp.connect(g); g.connect(c.destination);
    // on démarre à l'endroit où en était la musique, retourné
    const pos = Math.max(0, buf.duration - (el.currentTime || 0)); src.start(0, pos % buf.duration);
    el.pause(); envers = { el, relance: true, src, g };
  } catch (_) {
    if (!envers) return;
    el.preservesPitch = false; el.playbackRate = 0.6; envers = { el, relance: false };
  }
}
