// Boot intro definitions + synthesized boot sounds (Web Audio, no files needed).
export const INTROS = [
  { key: "reveil", label: "Réveil", kanji: "起", tagline: "Le lapin dort, une oreille frémit, il se réveille et te fait un clin d'œil", duration: 4000 },
  { key: "saut", label: "Saut", kanji: "跳", tagline: "Il arrive d'un grand bond, atterrit, et le lettrage tombe lettre par lettre", duration: 3700 },
  { key: "nuancier", label: "Nuancier", kanji: "彩", tagline: "Le lapin passe par les couleurs de tous les thèmes de la Station", duration: 4600 },
  { key: "etoile", label: "Étoile filante", kanji: "星", tagline: "Une étoile filante traverse l'écran et se pose sur son nez", duration: 3700 },
  { key: "sakura", label: "Sakura", kanji: "桜", tagline: "Un pétale de cerisier tombe, il le suit des yeux, il se pose sur son nez… atchoum !", duration: 4000 },
  { key: "croquis", label: "Croquis", kanji: "描", tagline: "On le dessine au crayon, l'encre le remplit, et il prend vie", duration: 4000 },
  { key: "folioscope", label: "Folioscope", kanji: "動", tagline: "Un carnet qu'on feuillette : il s'anime page après page, puis sort du papier", duration: 4100 },
  { key: "labo", label: "Genèse", kanji: "創", tagline: "Une galaxie naît, tourne et ses étoiles dessinent le lapin de la Station (aux couleurs de ton thème)", duration: 4300 },
  { key: "hud", label: "Réticule HUD", kanji: "標", tagline: "Un réticule s'assemble autour du lapin (premium)", duration: 3600 },
  { key: "warp", label: "Hyperespace", kanji: "翔", tagline: "Saut en vitesse lumière vers la station (premium)", duration: 3600 },
  { key: "eclipse", label: "Éclipse", kanji: "蝕", tagline: "Couronne solaire et anneau de diamant (premium)", duration: 3800 },
  { key: "tengoku", label: "Tengoku", kanji: "陽", tagline: "Soleil levant, le lapin au centre", duration: 3200 },
  { key: "kanji", label: "Kanji Storm", kanji: "嵐", tagline: "Tempête d'idéogrammes", duration: 3200 },
  { key: "pulse", label: "Pulse", kanji: "波", tagline: "Onde lumineuse (façon Steam)", duration: 3200 },
  { key: "towers", label: "Colonnes", kanji: "光", tagline: "Colonnes de lumière (façon PS2)", duration: 3600 },
  { key: "slash", label: "Anime Slash", kanji: "閃", tagline: "Sabre & lignes de vitesse", duration: 3400 },
  { key: "hanabi", label: "Hanabi", kanji: "華", tagline: "Explosion de particules", duration: 3400 },
];

let ctx = null;
const getCtx = () => {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
};

function note(c, { type = "sine", freq, dur, gain = 0.1, glide, delay = 0, vol = 1 }) {
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  const t = c.currentTime + delay;
  osc.frequency.setValueAtTime(freq, t);
  if (glide) osc.frequency.exponentialRampToValueAtTime(glide, t + dur);
  g.gain.value = 0.0001; g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0001, gain * vol), t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g); g.connect(c.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

// souffle filtré (neige, racle, cartes)
function hiss(c, delay, dur, gain, vol, freq = 4000) {
  const n = Math.max(1, Math.floor(c.sampleRate * dur)), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + delay;
  src.buffer = buf; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 0.8;
  g.gain.value = 0.0001; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0001, gain * vol), t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f); f.connect(g); g.connect(c.destination); src.start(t); src.stop(t + dur + 0.05);
}

// distinct boot sound per intro. vol in 0..1 (ui volume), skip if muted.
export function playBoot(type, { muted = false, volume = 0.8 } = {}) {
  if (muted || volume <= 0) return;
  const c = getCtx();
  if (!c) return;
  const v = volume;
  // — Les splashs du lapin : chaque son tombe sur un geste de l'animation (minutage en secondes) —
  const v2 = v * 1.9; // même niveau que les autres intros
  const pop = (t, f = 700, g = 0.06) => note(c, { type: "sine", freq: f, glide: f * 1.6, dur: 0.09, gain: g, delay: t, vol: v2 });
  const boing = (t, f = 220) => { note(c, { type: "triangle", freq: f, glide: f * 3.2, dur: 0.22, gain: 0.08, delay: t, vol: v2 }); note(c, { type: "sine", freq: f * 2, glide: f * 4, dur: 0.18, gain: 0.03, delay: t + 0.02, vol: v2 }); };
  const thud = (t, g = 0.22) => { note(c, { type: "sine", freq: 90, glide: 42, dur: 0.28, gain: g, delay: t, vol: v2 }); hiss(c, t, 0.18, 0.04, v2, 700); };
  const ting = (t) => { note(c, { type: "sine", freq: 1760, dur: 0.35, gain: 0.045, delay: t, vol: v2 }); note(c, { type: "sine", freq: 2637, dur: 0.25, gain: 0.02, delay: t + 0.03, vol: v2 }); };
  const sparkle = (t, n = 5) => { for (let i = 0; i < n; i++) note(c, { type: "sine", freq: [1568, 2093, 2349, 2637, 3136, 3520][i % 6], dur: 0.3, gain: 0.025, delay: t + i * 0.045, vol: v2 }); };
  const chord = (t, notes = [392, 523, 659, 784]) => notes.forEach((f, i) => { note(c, { type: "triangle", freq: f, dur: 1.7, gain: 0.045, delay: t + i * 0.06, vol: v2 }); note(c, { type: "sine", freq: f / 2, dur: 1.4, gain: 0.02, delay: t + i * 0.06, vol: v2 }); });
  const letters = (t, step, n = 11, f0 = 523) => { for (let i = 0; i < n; i++) note(c, { type: "sine", freq: f0 + i * 22, dur: 0.06, gain: 0.025, delay: t + i * step, vol: v2 }); };
  if (type === "reveil") {
    // deux respirations endormies, frémissement d'oreille, réveil, coups d'œil, clin d'œil, lettres qui montent
    [0.1, 0.9].forEach((d) => { note(c, { type: "sine", freq: 120, glide: 95, dur: 0.7, gain: 0.05, delay: d, vol: v2 }); hiss(c, d + 0.05, 0.6, 0.012, v2, 900); });
    pop(1.32, 900, 0.035);
    boing(1.82, 260);
    pop(2.36, 620, 0.025); pop(2.72, 740, 0.025);
    letters(2.7, 0.04);
    chord(2.95); ting(3.0);
    return;
  }
  if (type === "saut") {
    // élan, montée et descente du bond, atterrissage (poussière), petit rebond, les lettres tombent une à une
    note(c, { type: "sine", freq: 180, glide: 820, dur: 0.55, gain: 0.07, delay: 0.2, vol: v2 });
    note(c, { type: "sine", freq: 820, glide: 260, dur: 0.5, gain: 0.05, delay: 0.75, vol: v2 });
    thud(1.25); sparkle(1.32, 4);
    boing(2.25, 300);
    for (let i = 0; i < 11; i++) note(c, { type: "triangle", freq: 660 - i * 18, glide: 300, dur: 0.07, gain: 0.04, delay: 2.08 + i * 0.055, vol: v2 });
    chord(2.7); ting(2.45);
    return;
  }
  if (type === "nuancier") {
    // une note par thème (arpège qui accélère), puis l'accord du thème choisi et le clin d'œil
    let t = 0.25; [560, 470, 400, 340, 290, 250, 220, 200, 185, 170, 160, 150].forEach((d, i) => { note(c, { type: "triangle", freq: [523, 587, 659, 784, 880, 988, 1047, 988, 880, 784, 880, 1047][i], dur: 0.14, gain: 0.05, delay: t, vol: v2 }); pop(t, 400 + i * 30, 0.02); t += d / 1000; });
    chord(t, [392, 523, 659, 784, 1047]); ting(t + 0.6);
    return;
  }
  if (type === "croquis") {
    // crayon sur papier (traits de construction, puis contour), l'encre se pose, il prend vie, clin d'œil
    for (let k = 0; k < 4; k++) hiss(c, 0.15 + k * 0.13, 0.22, 0.02, v2, 5200);
    hiss(c, 0.6, 1.0, 0.035, v2, 3600); hiss(c, 1.05, 0.6, 0.025, v2, 4200); hiss(c, 1.45, 0.4, 0.025, v2, 4600);
    note(c, { type: "sine", freq: 196, glide: 392, dur: 0.6, gain: 0.05, delay: 1.75, vol: v2 }); hiss(c, 1.75, 0.5, 0.02, v2, 1200);
    boing(2.25, 240); pop(2.95, 620, 0.02);
    chord(2.9); ting(2.9);
    return;
  }
  if (type === "folioscope") {
    // le pouce fait défiler les pages, puis il saute hors du carnet, clin d'œil
    for (let k = 0; k < 11; k++) { hiss(c, 0.45 + k * 0.11, 0.06, 0.06, v2, 2600); note(c, { type: "square", freq: 1200, dur: 0.012, gain: 0.012, delay: 0.47 + k * 0.11, vol: v2 }); }
    hiss(c, 1.95, 0.4, 0.04, v2, 900);
    boing(1.9, 280); sparkle(2.05, 4);
    chord(2.65); ting(3.15);
    return;
  }
  if (type === "sakura") {
    // le pétale descend en virevoltant (petites notes qui ondulent), petite inspiration… atchoum, pétales, rire, clin d'œil
    [0.3, 0.65, 1.0, 1.35].forEach((d, i) => note(c, { type: "sine", freq: [988, 880, 784, 880][i], glide: [880, 784, 880, 698][i], dur: 0.3, gain: 0.04, delay: d, vol: v2 }));
    note(c, { type: "sine", freq: 500, glide: 900, dur: 0.25, gain: 0.04, delay: 1.7, vol: v2 });
    hiss(c, 1.95, 0.22, 0.12, v2, 2200); note(c, { type: "triangle", freq: 420, glide: 180, dur: 0.18, gain: 0.08, delay: 1.95, vol: v2 });
    sparkle(2.0, 5);
    for (let i = 0; i < 4; i++) note(c, { type: "triangle", freq: 700 - i * 40, dur: 0.07, gain: 0.04, delay: 2.2 + i * 0.09, vol: v2 });
    chord(2.5, [440, 554, 659, 880]); ting(2.8);
    return;
  }
  if (type === "etoile") {
    // l'étoile file en sifflant, se pose sur son nez (scintillement), il sursaute, clin d'œil
    note(c, { type: "sine", freq: 2400, glide: 900, dur: 1.15, gain: 0.03, delay: 0.45, vol: v2 });
    hiss(c, 0.45, 1.15, 0.025, v2, 6000);
    note(c, { type: "sine", freq: 1319, dur: 0.6, gain: 0.06, delay: 1.6, vol: v2 }); sparkle(1.62, 6);
    boing(1.75, 300);
    chord(2.25, [440, 554, 659, 880]); ting(2.8);
    return;
  }
  if (type === "labo") {
    // genèse : souffle qui monte avec la galaxie, poussière scintillante, impact quand le lapin se forme, accord ouvert
    note(c, { type: "sine", freq: 55, glide: 110, dur: 2.6, gain: 0.14, delay: 0.1, vol: v });
    note(c, { type: "triangle", freq: 220, glide: 440, dur: 2.2, gain: 0.04, delay: 0.4, vol: v });
    [1319, 1568, 1760, 2093, 2349, 2637].forEach((f, i) => note(c, { type: "sine", freq: f, dur: 0.5, gain: 0.025, delay: 0.7 + i * 0.22, vol: v }));
    note(c, { type: "sine", freq: 70, glide: 40, dur: 1, gain: 0.34, delay: 2.5, vol: v });
    note(c, { type: "sawtooth", freq: 1800, glide: 200, dur: 0.35, gain: 0.03, delay: 2.5, vol: v });
    [262, 392, 523, 659, 988].forEach((f, i) => note(c, { type: "triangle", freq: f, dur: 2.4, gain: 0.055, delay: 2.6 + i * 0.07, vol: v }));
    return;
  }
  if (type === "hud") {
    // HUD : bips de verrouillage, balayage montant, accord d'arrivée
    [0.15, 0.5, 0.85].forEach((d, i) => note(c, { type: "square", freq: 1760 + i * 220, dur: 0.05, gain: 0.03, delay: d, vol: v }));
    note(c, { type: "sawtooth", freq: 110, glide: 440, dur: 1.2, gain: 0.05, delay: 0.2, vol: v });
    note(c, { type: "sine", freq: 55, dur: 0.7, gain: 0.25, delay: 1.35, vol: v });
    [392, 587, 784, 1175].forEach((f, i) => note(c, { type: "triangle", freq: f, dur: 1.8, gain: 0.06, delay: 1.4 + i * 0.05, vol: v }));
    return;
  }
  if (type === "warp") {
    // hyperespace : montée tendue puis impact et nappe lumineuse
    note(c, { type: "sawtooth", freq: 60, glide: 1400, dur: 1.1, gain: 0.07, vol: v });
    note(c, { type: "sine", freq: 220, glide: 1760, dur: 1.05, gain: 0.06, vol: v });
    note(c, { type: "sine", freq: 48, dur: 0.9, gain: 0.32, delay: 1.05, vol: v });
    [330, 494, 659, 988].forEach((f, i) => note(c, { type: "triangle", freq: f, dur: 2, gain: 0.06, delay: 1.1 + i * 0.07, vol: v }));
    return;
  }
  if (type === "eclipse") {
    // éclipse : nappe grave qui s'ouvre, scintillement du diamant
    note(c, { type: "sine", freq: 65, glide: 98, dur: 2.2, gain: 0.16, vol: v });
    note(c, { type: "triangle", freq: 196, glide: 294, dur: 1.8, gain: 0.06, delay: 0.3, vol: v });
    [2093, 2637, 3136].forEach((f, i) => note(c, { type: "sine", freq: f, dur: 0.6, gain: 0.03, delay: 1.5 + i * 0.08, vol: v }));
    [262, 392, 523, 784].forEach((f, i) => note(c, { type: "sine", freq: f, dur: 2, gain: 0.06, delay: 1.7 + i * 0.06, vol: v }));
    return;
  }
  if (type === "tengoku") {
    // deep taiko impact + rising hopeful swell
    note(c, { type: "sine", freq: 90, glide: 55, dur: 0.5, gain: 0.28, vol: v });
    note(c, { type: "triangle", freq: 220, glide: 660, dur: 1.4, gain: 0.12, delay: 0.25, vol: v });
    note(c, { type: "sine", freq: 523, dur: 1.6, gain: 0.1, delay: 0.9, vol: v });
    note(c, { type: "sine", freq: 784, dur: 1.8, gain: 0.08, delay: 1.1, vol: v });
  } else if (type === "kanji") {
    // shimmering ascending arpeggio
    [523, 659, 784, 988, 1319].forEach((f, i) =>
      note(c, { type: "triangle", freq: f, dur: 0.5, gain: 0.09, delay: i * 0.18, vol: v }));
    note(c, { type: "sine", freq: 1568, dur: 1.4, gain: 0.07, delay: 1.0, vol: v });
  } else if (type === "pulse") {
    // Steam-like: warm swell + soft low pulses + bright arrival
    note(c, { type: "sine", freq: 174, glide: 349, dur: 1.6, gain: 0.14, vol: v });
    note(c, { type: "sine", freq: 110, dur: 0.3, gain: 0.16, delay: 0.15, vol: v });
    note(c, { type: "sine", freq: 110, dur: 0.3, gain: 0.14, delay: 0.75, vol: v });
    note(c, { type: "triangle", freq: 659, dur: 1.6, gain: 0.09, delay: 1.2, vol: v });
    note(c, { type: "sine", freq: 988, dur: 1.6, gain: 0.07, delay: 1.5, vol: v });
  } else if (type === "towers") {
    // PS2-like: rising shimmering pads building up
    [130, 196, 261, 329, 392, 523].forEach((f, i) =>
      note(c, { type: "triangle", freq: f, glide: f * 1.5, dur: 1.6, gain: 0.07, delay: i * 0.25, vol: v }));
    note(c, { type: "sine", freq: 784, dur: 1.8, gain: 0.08, delay: 1.6, vol: v });
  } else if (type === "slash") {
    // anime slash: metallic swipe(s) → deep impact → hopeful tail
    note(c, { type: "sawtooth", freq: 2200, glide: 500, dur: 0.16, gain: 0.09, delay: 0.7, vol: v });
    note(c, { type: "sawtooth", freq: 2600, glide: 600, dur: 0.16, gain: 0.09, delay: 0.95, vol: v });
    note(c, { type: "sine", freq: 80, glide: 48, dur: 0.5, gain: 0.3, delay: 1.05, vol: v });
    note(c, { type: "triangle", freq: 660, glide: 990, dur: 1.3, gain: 0.09, delay: 1.2, vol: v });
    note(c, { type: "sine", freq: 988, dur: 1.4, gain: 0.07, delay: 1.5, vol: v });
  } else if (type === "hanabi") {
    // firework: launch whistle → boom → sparkling descent
    note(c, { type: "sine", freq: 400, glide: 1200, dur: 0.5, gain: 0.06, delay: 0.05, vol: v });
    note(c, { type: "sine", freq: 70, dur: 0.35, gain: 0.3, delay: 0.45, vol: v });
    [1046, 1318, 1568, 2093, 2637].forEach((f, i) =>
      note(c, { type: "triangle", freq: f, dur: 0.55, gain: 0.06, delay: 0.55 + i * 0.06, vol: v }));
    note(c, { type: "sine", freq: 784, dur: 1.5, gain: 0.07, delay: 1.3, vol: v });
  }
}
