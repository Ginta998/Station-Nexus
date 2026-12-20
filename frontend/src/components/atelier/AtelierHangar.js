import { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/context/AppContext";
import { playSon, partitionSeuil } from "@/lib/sound";
import "@/components/atelier/hangar.css";

// Splash de l'Atelier — « le Seuil ». Les mêmes infos que le Laboratoire (étapes, vrai chargement, accès autorisé), dans une autre langue visuelle :
// - de NieR:Automata : un écran plat et calme, une grille légère, les bords assombris comme un vieil écran bombé, des frises en haut et en bas
//   (traits, carrés, doubles barres, deux-points), la liste en menu où la ligne active s'inverse, la hiérarchie par la graisse plutôt que par la couleur ;
// - de Marathon : l'étiquette produit, un aplat d'accent franc, un code-barres, un numéro de série, une trame pointillée, des marquages.
// Couleurs et polices du thème actif. Passable (bouton, Échap, Entrée, Espace).
const pad = (n, k = 2) => String(n).padStart(k, "0");
const barres = (code) => { let h = 0; for (const c of code) h = (h * 31 + c.charCodeAt(0)) >>> 0; return Array.from({ length: 34 }, (_, i) => { h = (h * 1103515245 + 12345) >>> 0; return 1 + ((h >> (i % 7)) % 3); }); };
export default function AtelierHangar({ progress, label, steps = [], step = 0, granted, error, leaving, onLeave, onSkip, son }) {
  useEffect(() => { const id = requestAnimationFrame(() => requestAnimationFrame(() => { try { window.__nxPreFin?.(); } catch (_) { /* rien */ } })); return () => cancelAnimationFrame(id); }, []); // 20 déc. : à l'écran, l'écran d'attente s'efface
  const { muted } = useApp();
  const [canSkip, setCanSkip] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const session = useMemo(() => Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, "0"), []);
  const code = useMemo(() => barres(session), [session]);
  useEffect(() => { const t = setTimeout(() => setCanSkip(true), 400); const h = setInterval(() => setNow(new Date()), 1000); return () => { clearTimeout(t); clearInterval(h); }; }, []);
  // la partition : chaque son répond à ce qu'on voit (l'écran, les cases de la jauge, les étapes, la bande, la fermeture)
  const score = useRef(null);
  useEffect(() => { if (!muted) score.current = partitionSeuil(); return () => score.current?.stop(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { score.current?.progress((progress || 0) / 100); }, [progress]);
  const prev = useRef(step);
  useEffect(() => { if (step !== prev.current) { prev.current = step; score.current?.step(step); } }, [step]);
  useEffect(() => { if (!granted) return; score.current?.arrive(); if (son && !muted && son !== "c11") playSon(son, { gain: 0.45 }); }, [granted]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (leaving) score.current?.close(); }, [leaving]);
  useEffect(() => {
    if (!onSkip) return undefined;
    const k = (e) => { if (canSkip && ["Escape", "Enter", " "].includes(e.key)) { e.preventDefault(); onSkip(); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [onSkip, canSkip]);
  const pct = Math.max(0, Math.min(100, Math.round(progress || 0)));
  const heure = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  const frise = (bas) => <div className={"hg-frise" + (bas ? " bas" : "")} aria-hidden="true"><i className="t" /><b>::</b><i className="sq" /><i className="l" /><i className="sq" /><b>‖</b><i className="l c" /><b>::</b><i className="sq" /><i className="t" /></div>;

  return (
    <div className={"hg-root" + (leaving ? " leaving" : "") + (granted ? " granted" : "") + (error ? " error" : "")} data-testid="atelier-hangar" role="status" aria-live="polite">
      <div className="hg-ecran" aria-hidden="true" />
      <div className="hg-in">
        <header className="hg-top">
          <p className="hg-id"><span className="hg-sq" /><b>ATELIER NEXUS</b><span>// SEUIL 01</span></p>
          <p className="hg-clock" aria-hidden="true">{heure}</p>
          {onSkip && !error && <button className="hg-skip" onClick={onSkip} data-testid="atelier-skip">PASSER</button>}
        </header>
        {frise(false)}

        {error ? (
          <div className="hg-err">
            <p className="hg-menu-h">SÉQUENCE INTERROMPUE</p>
            <p>Le seuil n'a pas pu s'ouvrir. Ta Station, elle, va bien.</p>
            <button className="hg-btn" onClick={onLeave} data-testid="atelier-load-leave">RETOUR À LA STATION</button>
          </div>
        ) : (
          <main className="hg-main">
            <section className="hg-menu" aria-label="Étapes">
              <p className="hg-menu-h">Ouverture du seuil</p>
              <ol className="hg-steps">
                {steps.map((s, i) => { const ok = i < step || granted, on = !ok && i === step;
                  return <li key={s} className={ok ? "ok" : on ? "on" : ""}><span className="b" /><span className="n">{pad(i + 1)}</span><span className="t">{s}</span><span className="e">{ok ? "OK" : on ? "EN COURS" : "EN ATTENTE"}</span></li>; })}
              </ol>
              <p className="hg-note">{granted ? "Accès autorisé. Les portes s'ouvrent sur le Pont." : (label ? label + "…" : "Vérification des accès…")}</p>
            </section>

            <section className="hg-etiq" aria-label="Étiquette de session">
              <div className="hg-etiq-h"><b>NX</b><span>STATION NEXUS<br />ESPACE DE CRÉATION</span><em>N° {session}</em></div>
              <div className="hg-pct" data-testid="atelier-load-pct"><b>{pad(pct, 3)}</b><i>%</i><span className="hg-stamp" aria-hidden={!granted}><i /><b>ACCÈS AUTORISÉ</b><em>AUTH · OK</em></span></div>
              <div className="hg-trame" />
              <div className="hg-code"><span className="hg-barres">{code.map((w, i) => <i key={i} style={{ width: w * 2 }} />)}</span><small>NX-{session}-{pad(step + 1)}{steps.length}</small></div>
              <div className="hg-marq"><span>⚠ ACCÈS RESTREINT</span><span>{granted ? "AUTORISÉ" : "VÉRIFICATION"}</span></div>
              <span className="hg-vert" aria-hidden="true">SEUIL//01 — ATELIER</span>
            </section>
          </main>
        )}

        {!error && (
          <footer className="hg-foot">
            <div className="hg-cells" aria-hidden="true">{Array.from({ length: 40 }, (_, i) => <i key={i} className={i < Math.round(pct / 2.5) ? "on" : ""} />)}</div>
            <div className="hg-bar" aria-hidden="true"><span style={{ width: `${pct}%` }} data-testid="atelier-load-bar" /></div>
            {frise(true)}
            <p className="hg-by" aria-hidden="true"><span>PROPULSÉ PAR</span> <b>STATION NEXUS</b> <span className="hg-sp">{granted ? "■ PRÊT" : "□ CHARGEMENT"}</span></p>
          </footer>
        )}
      </div>
    </div>
  );
}
