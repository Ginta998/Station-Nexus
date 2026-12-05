import { useEffect, useRef, useState } from "react";
import { LOGO } from "@/lib/logoPaths";
import { onBunnyMood, onBunnyBusy, installBunnyHooks, bunnyReact } from "@/lib/bunnyMood";

export const EXPRESSIONS = Object.keys(LOGO.eyes);

// Le lapin Stationexus, en tracés : les couleurs suivent le thème (variables CSS --lg-*, voir index.css).
// expr : doux, sourire, clin, etoiles, emerveille, cool, triste, endormi, rieur, decide
// tex="pinceau" : la tête au pinceau (traits de brosse), pour les écrans d'ouverture
export function StationMark({ className = "", expr = "doux", wink = true, title, style, tex }) {
  const e = LOGO.eyes[expr] ? expr : "doux"; const pz = tex === "pinceau";
  return (
    <svg viewBox="286 64 430 570" className={"stx-mark " + className} style={style} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <path d={pz ? LOGO.bodyP : LOGO.body} className="lg-body" fillRule="evenodd" />
      <path d={pz ? LOGO.innerP : LOGO.inner} className="lg-inner" fillRule="evenodd" />
      <path d={LOGO.visor} className="lg-visor" fillRule="evenodd" />
      <path d={LOGO.eyes[e]} className="lg-eyes lg-open" fillRule="evenodd" />
      {wink && e !== "clin" && <path d={LOGO.eyes.clin} className="lg-eyes lg-wink" fillRule="evenodd" />}
      <path d={LOGO.nose} className="lg-nose" transform="rotate(-5 500 474)" />
    </svg>
  );
}

// Tracés partagés (une seule copie dans la page) : les lapins articulés les réutilisent par <use>.
const NS = "http://www.w3.org/2000/svg";
function ensureDefs() {
  if (typeof document === "undefined" || document.getElementById("stx-defs")) return;
  const svg = document.createElementNS(NS, "svg"); svg.id = "stx-defs"; svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("style", "position:absolute;width:0;height:0;overflow:hidden");
  const p = (id, d, rule) => `<path id="${id}" d="${d}"${rule ? ' fill-rule="evenodd"' : ""}/>`;
  svg.innerHTML = "<defs>" + p("stx-body", LOGO.body, 1) + p("stx-inner", LOGO.inner, 1) + p("stx-body-p", LOGO.bodyP, 1) + p("stx-inner-p", LOGO.innerP, 1) + p("stx-visor", LOGO.visor, 1) + p("stx-nose", LOGO.nose)
    + Object.entries(LOGO.eyes).map(([k, d]) => p("stx-eye-" + k, d, 1)).join("")
    + '<clipPath id="stx-cl"><rect x="230" y="30" width="270" height="300"/></clipPath><clipPath id="stx-cr"><rect x="500" y="30" width="270" height="300"/></clipPath>'
    + '<clipPath id="stx-cb"><rect x="230" y="282" width="540" height="420"/></clipPath>' + `<clipPath id="stx-cv"><path d="${LOGO.visor}"/></clipPath></defs>`;
  document.body.appendChild(svg);
}

// Le lapin articulé : tête (.rg-head), oreilles (.rg-earl / .rg-earr), regard (.rg-look) qu'on anime en CSS.
// Les oreilles sont découpées dans le tracé du corps, avec un léger recouvrement pour ne pas voir la couture.
// Variables CSS facultatives pour une pose fixe : --hd (tête), --el / --er (oreilles), --lx / --ly (regard, en unités du dessin).
export function BunnyRig({ className = "", expr = "doux", style, viewBox = "236 40 530 620", tex }) {
  ensureDefs();
  const e = LOGO.eyes[expr] ? expr : "doux"; const x = tex === "pinceau" ? "-p" : "";
  const part = (c) => <g clipPath={`url(#stx-c${c})`}><use href={"#stx-body" + x} className="lg-body" /><use href={"#stx-inner" + x} className="lg-inner" /></g>;
  return (
    <svg viewBox={viewBox} className={"stx-mark rg " + className} style={style} aria-hidden="true">
      <g className="rg-head">
        <g className="rg-earl">{part("l")}</g>
        <g className="rg-earr">{part("r")}</g>
        {part("b")}
        <use href="#stx-visor" className="lg-visor" />
        <g clipPath="url(#stx-cv)"><g className="rg-look"><use href={"#stx-eye-" + e} className="lg-eyes" /></g></g>
        <use href="#stx-nose" className="lg-nose" transform="rotate(-5 500 474)" />
      </g>
    </svg>
  );
}

// Le lapin vivant de l'en-tête : il cligne des yeux, jette des coups d'œil, suit la souris, frétille des oreilles,
// fait un clin d'œil au survol, et réagit à ce qui se passe dans la Station :
// clic → il rit (trois clics → étoiles et pirouette) ; réussite → étoiles ; erreur → triste ; envoi en cours → décidé ;
// nouveau thème → cool ; nouvelle annonce → émerveillé ; une minute sans bouger → il s'endort, et se réveille quand tu reviens.
// Rien ne bouge si l'appareil demande moins d'animations.
export function LiveBunny({ className = "", talk = false }) {
  const ref = useRef(null);
  const [blink, setBlink] = useState(false);
  const [hover, setHover] = useState(false);
  const [mood, setMood] = useState(null); // { expr, anim, k }
  const [busy, setBusy] = useState(false);
  const [asleep, setAsleep] = useState(false);
  useEffect(() => { installBunnyHooks(); }, []);
  useEffect(() => {
    let t = 0;
    const offM = onBunnyMood(({ expr, ms, anim }) => { setAsleep(false); setMood({ expr, anim, k: Date.now() }); clearTimeout(t); t = setTimeout(() => setMood(null), ms); });
    const offB = onBunnyBusy(setBusy);
    return () => { offM(); offB(); clearTimeout(t); };
  }, []);
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || document.documentElement.getAttribute("data-motion") === "reduced";
    if (calm) return undefined;
    const ts = new Set(); const later = (f, ms) => { const t = setTimeout(() => { ts.delete(t); f(); }, ms); ts.add(t); };
    const rnd = (a, b) => a + Math.random() * (b - a);
    const look = (x, y) => { el.style.setProperty("--lx", x.toFixed(1)); el.style.setProperty("--ly", y.toFixed(1)); };
    const doBlink = () => { setBlink(true); later(() => setBlink(false), 130); if (Math.random() < 0.25) later(() => { setBlink(true); later(() => setBlink(false), 110); }, 280); later(doBlink, rnd(2400, 6000)); };
    let followUntil = 0;
    const glance = () => {
      if (Date.now() > followUntil) { const spots = [[-24, 0], [24, 0], [-16, -8], [16, -8], [0, 10]]; const [x, y] = spots[Math.floor(Math.random() * spots.length)]; look(x, y); later(() => { if (Date.now() > followUntil) look(0, 0); }, rnd(700, 1500)); }
      later(glance, rnd(3200, 7000));
    };
    const twitch = () => { el.classList.add("tw"); later(() => el.classList.remove("tw"), 700); later(twitch, rnd(7000, 15000)); };
    // une minute sans bouger → il s'endort ; il se réveille émerveillé au premier geste
    let idle = 0; let sleeping = false;
    const wake = () => { clearTimeout(idle); if (sleeping) { sleeping = false; setAsleep(false); bunnyReact("emerveille", 1100, "hop"); } idle = setTimeout(() => { sleeping = true; setAsleep(true); }, 60000); };
    const onMove = (ev) => {
      wake();
      if (ev.pointerType && ev.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect(); const dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height * 0.7);
      const d = Math.hypot(dx, dy) || 1; const k = Math.min(1, d / 260);
      look((dx / d) * 24 * k, (dy / d) * 10 * k); followUntil = Date.now() + 1800;
      later(() => { if (Date.now() > followUntil) look(0, 0); }, 1900);
    };
    const host = el.closest("button,a,[role=button]");
    const on = () => setHover(true), off = () => setHover(false);
    let clicks = [];
    const onClick = () => { const now = Date.now(); clicks = [...clicks.filter((c) => now - c < 1300), now]; if (clicks.length >= 3) { clicks = []; bunnyReact("etoiles", 1600, "spin"); } else bunnyReact("rieur", 900, "hop"); };
    host?.addEventListener("pointerenter", on); host?.addEventListener("pointerleave", off); host?.addEventListener("click", onClick);
    window.addEventListener("pointermove", onMove, { passive: true }); window.addEventListener("keydown", wake); window.addEventListener("scroll", wake, { passive: true, capture: true });
    // nouveau thème → l'air cool
    let themeKey = document.documentElement.getAttribute("data-theme-key");
    const mo = new MutationObserver(() => { const k = document.documentElement.getAttribute("data-theme-key"); if (k && k !== themeKey) { themeKey = k; bunnyReact("cool", 1900, "hop"); } });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme-key"] });
    wake(); later(doBlink, rnd(1200, 3000)); later(glance, rnd(2500, 5000)); later(twitch, rnd(4000, 9000));
    return () => {
      ts.forEach(clearTimeout); clearTimeout(idle); mo.disconnect();
      window.removeEventListener("pointermove", onMove); window.removeEventListener("keydown", wake); window.removeEventListener("scroll", wake, { capture: true });
      host?.removeEventListener("pointerenter", on); host?.removeEventListener("pointerleave", off); host?.removeEventListener("click", onClick);
    };
  }, []);
  // quand il parle (bulle de bienvenue), il alterne sourire et rire
  const [beat, setBeat] = useState(0);
  useEffect(() => { if (!talk) return undefined; const iv = setInterval(() => setBeat((b) => b + 1), 210); return () => clearInterval(iv); }, [talk]);
  const expr = talk ? (beat % 3 === 2 ? "sourire" : "rieur") : hover && !mood ? "clin" : mood ? mood.expr : busy ? "decide" : asleep ? "endormi" : blink ? "endormi" : "doux";
  const cls = "stx-live " + className + (talk ? " talk" : "") + (asleep && !mood ? " sleep" : "") + (mood?.anim ? " a-" + mood.anim : "");
  return <span ref={ref} className={cls}><BunnyRig key={mood?.k || 0} viewBox="286 64 430 570" expr={expr} />{asleep && !mood && <span className="stx-zzz" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></span>}</span>;
}

// Le lettrage « STATIONEXUS » : le N partagé prend la couleur du thème.
// letters : une lettre par tracé (classe lg-l et variable --i) pour les animer une à une.
export function StationWord({ className = "", letters = false }) {
  return (
    <svg viewBox="4 -2 1416 104" className={"stx-word " + className} aria-hidden="true">
      {letters
        ? LOGO.letters.map((d, i) => <path key={i} d={d} className={"lg-l " + (i === 6 ? "lg-n" : "lg-txt")} style={{ "--i": i }} />)
        : <><path d={LOGO.wordA} className="lg-txt" /><path d={LOGO.wordN} className="lg-n" /><path d={LOGO.wordB} className="lg-txt" /></>}
    </svg>
  );
}

// « Là où l'art prend vie » en tracés
export function StationTagline({ className = "" }) {
  return (
    <svg viewBox={`-4 -8 ${LOGO.tagW + 8} 124`} className={"stx-tag " + className} aria-hidden="true">
      <path d={LOGO.tag} fill="currentColor" />
    </svg>
  );
}

// Tête + lettrage.
export default function StationLogo({ className = "", word = true }) {
  return (
    <span className={"stx-logo " + className}>
      <StationMark />
      {word && <StationWord />}
    </span>
  );
}

