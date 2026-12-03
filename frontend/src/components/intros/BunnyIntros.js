import "./bunnyIntros.css";
import { useEffect, useState } from "react";
import { LOGO } from "@/lib/logoPaths";
import { PRESETS } from "@/lib/themeStore";
import { BunnyRig, StationWord, StationTagline } from "@/components/StationLogo";

// Splashs du lapin Stationexus, deuxième série : tout en vectoriel (net sur tous les écrans),
// Mise en page commune (.bx-lock) : la tête est centrée à 40 % de la hauteur, le bouton « Entrer » arrive dessous sans rien décaler.

// enchaîne des valeurs dans le temps : [[ms, valeur], …]
function useSeq(steps) {
  const [v, setV] = useState(steps[0][1]);
  useEffect(() => {
    const ts = steps.map(([t, x]) => setTimeout(() => setV(x), t));
    return () => ts.forEach(clearTimeout);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- séquence fixée au montage
  return v;
}

// greet : photo + nom + message de bienvenue ; une fois prêt, il prend la place de la tagline
function Lock({ mark, word = "bx-w-rise", wordAt = 0, tagAt = 0, ready, children, extra, greet }) {
  return (
    <div className="bx-lock">
      <div className="bx-slot">{mark}</div>
      <div className={"bx-word " + word} style={{ "--t": `${wordAt}ms` }}><StationWord letters /></div>
      <div className={"bx-tag" + (ready && greet ? " hide" : "")} style={{ "--t": `${tagAt}ms` }}><StationTagline /></div>
      {extra}
      <div className="bx-ready">{ready && greet}{ready && children}</div>
    </div>
  );
}

// 1 · RÉVEIL — il dort, une oreille frémit, il se réveille, regarde autour de lui et te fait un clin d'œil
export function ReveilAnim({ ready, children, greet, name }) {
  const expr = useSeq([[0, "endormi"], [1800, "emerveille"], [2250, "doux"], [3000, "clin"], [3400, "sourire"], [3900, "doux"]]);
  return (
    <div className="bx-root bx-reveil" data-testid="intro-reveil">
      <Lock greet={greet} ready={ready} wordAt={2700} tagAt={3300} mark={
        <>
          <BunnyRig tex="pinceau" expr={expr} />
          <svg className="rv-z" viewBox="0 0 60 90" aria-hidden="true">
            {[0, 1, 2].map((k) => <g key={k} transform={`translate(${8 + k * 14} ${62 - k * 24}) scale(${0.7 + k * 0.25})`}><path d="M0 0H16L0 16H16" style={{ "--k": k }} /></g>)}
          </svg>
        </>
      }>{children}</Lock>
    </div>
  );
}

// 2 · SAUT — il arrive d'un grand bond, atterrit, rebondit, et le lettrage tombe lettre par lettre
export function SautAnim({ ready, children, greet, name }) {
  const expr = useSeq([[0, "decide"], [1300, "etoiles"], [1950, "sourire"], [2450, "clin"], [3000, "doux"]]);
  return (
    <div className="bx-root bx-saut" data-testid="intro-saut">
      <Lock greet={greet} ready={ready} word="bx-w-drop" wordAt={1750} tagAt={2700} mark={
        <>
          <div className="sa-dust" aria-hidden="true">{[0, 1, 2, 3].map((k) => <i key={k} style={{ "--k": k }} />)}</div>
          <div className="sa-x"><div className="sa-y"><BunnyRig tex="pinceau" expr={expr} /></div></div>
        </>
      }>{children}</Lock>
    </div>
  );
}

// 3 · NUANCIER — le lapin passe par les couleurs de tous les thèmes de la Station, de plus en plus vite
const NU_KEYS = ["os-tokyo", "os-ciel", "os-sakura", "os-cosmos", "os-edo", "os-maudites", "os-jardins", "os-foret", "os-orbite", "os-royaume", "os-retro", "os-nocturne"];
const NU = NU_KEYS.map((k) => PRESETS.find((p) => p.key === k)).filter((p) => p && p.colors);
const NU_EXPR = ["doux", "sourire", "emerveille", "cool", "rieur", "etoiles", "decide", "sourire", "cool", "emerveille", "rieur", "etoiles"];
const NU_DURS = [560, 470, 400, 340, 290, 250, 220, 200, 185, 170, 160, 150];
const NU_STEPS = []; let nuT = 250; NU.forEach((_, i) => { NU_STEPS.push([nuT, i]); nuT += NU_DURS[i] || 150; });
const NU_END = nuT;
export function NuancierAnim({ ready, children, greet, name }) {
  const i = useSeq([[0, -1], ...NU_STEPS, [NU_END, NU.length]]);
  const expr = useSeq([[0, "endormi"], ...NU_STEPS.map(([s], k) => [s, NU_EXPR[k % NU_EXPR.length]]), [NU_END, "emerveille"], [NU_END + 600, "clin"], [NU_END + 1050, "doux"]]);
  const p = NU[i];
  const vars = p ? { "--brand": p.colors.brand, "--brand-2": p.colors.brand2 || p.colors.brand, "--bg-primary": p.colors.bg, "--text-primary": p.colors.text } : undefined;
  return (
    <div className={"bx-root bx-nu" + (i >= NU.length ? " done" : "")} style={vars} data-testid="intro-nuancier">
      <Lock greet={greet} ready={ready} wordAt={NU_END + 150} tagAt={NU_END + 700}
        mark={<div className="nu-bob" key={i}><BunnyRig tex="pinceau" expr={expr} /></div>}
        extra={p && <div className="nu-name" key={"n" + i}><b>{p.name}</b><span>{p.kanji}</span></div>}>{children}</Lock>
      {p && <div className="nu-count mono">{String(i + 1).padStart(2, "0")} / {NU.length}</div>}
    </div>
  );
}

// 4 · CROQUIS — on le dessine : traits de construction, contour au crayon, l'encre remplit, et il prend vie
export function CroquisAnim({ ready, children, greet, name }) {
  const expr = useSeq([[0, "doux"], [2300, "emerveille"], [2900, "clin"], [3300, "sourire"], [3800, "doux"]]);
  return (
    <div className="bx-root bx-croquis" data-testid="intro-croquis">
      <Lock greet={greet} ready={ready} wordAt={2900} tagAt={3500} mark={
        <>
          <BunnyRig tex="pinceau" expr={expr} className="cq-ink" />
          <svg viewBox="236 40 530 620" className="cq-sketch" aria-hidden="true">
            <g className="cq-guide">
              <circle cx="500" cy="478" r="190" pathLength="1" />
              <ellipse cx="410" cy="210" rx="46" ry="130" transform="rotate(-18 410 210)" pathLength="1" />
              <ellipse cx="590" cy="200" rx="46" ry="130" transform="rotate(20 590 200)" pathLength="1" />
              <path d="M500 270V660M330 500H670" pathLength="1" />
            </g>
            <path d={LOGO.body} className="cq-line l1" pathLength="1" />
            <path d={LOGO.inner} className="cq-line l2" pathLength="1" />
            <path d={LOGO.visor} className="cq-line l3" pathLength="1" />
            <path d={LOGO.eyes.doux} className="cq-line l4" pathLength="1" />
          </svg>
        </>
      }>{children}</Lock>
    </div>
  );
}

// 5 · FOLIOSCOPE — un carnet qu'on feuillette : le lapin s'anime page après page au crayon, puis sort du papier en couleurs
const PAGES = [
  [0, 0, 0, 0, 0, "endormi"], [-3, -6, 4, 0, 0, "endormi"], [-5, -11, 8, 0, 0, "doux"], [-2, -5, 11, -14, 0, "doux"],
  [3, 7, -6, -20, 2, "doux"], [6, 12, -10, 0, 0, "emerveille"], [2, 5, -5, 20, 0, "emerveille"], [-4, -9, 7, 0, -6, "sourire"],
  [-7, -15, 13, 0, 0, "rieur"], [0, -5, 5, 0, 0, "etoiles"], [4, 8, -7, 0, 0, "clin"], [0, 0, 0, 0, 0, "sourire"],
];
export function FolioscopeAnim({ ready, children, greet, name }) {
  const expr = useSeq([[0, "sourire"], [2600, "emerveille"], [3150, "clin"], [3550, "rieur"], [4000, "doux"]]);
  return (
    <div className="bx-root bx-folio" data-testid="intro-folioscope">
      <Lock greet={greet} ready={ready} wordAt={2700} tagAt={3300} mark={
        <>
          <div className="fb-book" aria-hidden="true">
            {PAGES.map(([hd, el, er, lx, ly, e], k) => (
              <div key={k} className="fb-page" style={{ "--k": k, zIndex: PAGES.length - k, "--hd": `${hd}deg`, "--el": `${el}deg`, "--er": `${er}deg`, "--lx": lx, "--ly": ly }}>
                <BunnyRig tex="pinceau" expr={e} /><span className="mono">{String(k + 1).padStart(2, "0")}</span>
              </div>
            ))}
          </div>
          <div className="fb-out"><BunnyRig tex="pinceau" expr={expr} /></div>
        </>
      }>{children}</Lock>
    </div>
  );
}

// 7 · ÉTOILE — une étoile filante traverse l'écran, il la suit des yeux, elle se pose sur son nez
export function EtoileAnim({ ready, children, greet }) {
  const expr = useSeq([[0, "doux"], [700, "emerveille"], [1650, "etoiles"], [2350, "sourire"], [2800, "clin"], [3250, "doux"]]);
  return (
    <div className="bx-root bx-etoile" data-testid="intro-etoile">
      <div className="et-sky" aria-hidden="true">{Array.from({ length: 18 }).map((_, k) => <i key={k} style={{ left: `${(k * 37) % 100}%`, top: `${(k * 53) % 70}%`, "--k": k }} />)}</div>
      <Lock greet={greet} ready={ready} wordAt={2250} tagAt={2850} mark={
        <>
          <div className="et-bun"><BunnyRig tex="pinceau" expr={expr} /></div>
          <div className="et-star" aria-hidden="true"><div className="et-sx"><div className="et-sy"><b /><span /></div></div></div>
          <div className="et-burst" aria-hidden="true">{Array.from({ length: 8 }).map((_, k) => <i key={k} style={{ "--a": `${k * 45}deg` }} />)}</div>
        </>
      }>{children}</Lock>
    </div>
  );
}

// 8 · SAKURA — simple : un pétale de cerisier tombe, il le suit des yeux, il se pose sur son nez… atchoum !
export function SakuraAnim({ ready, children }) {
  const expr = useSeq([[0, "doux"], [400, "emerveille"], [1700, "decide"], [1950, "endormi"], [2150, "rieur"], [2800, "clin"], [3300, "sourire"], [3800, "doux"]]);
  return (
    <div className="bx-root bx-sakura" data-testid="intro-sakura">
      <div className="sk-rain" aria-hidden="true">{Array.from({ length: 10 }).map((_, k) => <i key={k} style={{ "--k": k, left: `${(k * 41 + 9) % 100}%` }} />)}</div>
      <Lock ready={ready} wordAt={2500} tagAt={3100} mark={
        <>
          <div className="sk-bun"><BunnyRig tex="pinceau" expr={expr} /></div>
          <i className="sk-one" aria-hidden="true" />
          <div className="sk-burst" aria-hidden="true">{Array.from({ length: 9 }).map((_, k) => <i key={k} style={{ "--a": `${k * 40}deg`, "--d": `${(k % 3) * 30}ms` }} />)}</div>
        </>
      }>{children}</Lock>
    </div>
  );
}

export const BUNNY_ANIMS = { reveil: ReveilAnim, saut: SautAnim, nuancier: NuancierAnim, croquis: CroquisAnim, folioscope: FolioscopeAnim, etoile: EtoileAnim, sakura: SakuraAnim };
