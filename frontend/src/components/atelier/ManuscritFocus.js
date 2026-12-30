import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { textToHtml, words } from "@/lib/manuscrit";
import "@/components/atelier/manuscritFocus.css";

// ============ La session Immersion : ta feuille, ton texte, et c'est tout ============
// On y entre comme dans un autre espace (une confirmation, une courte ouverture), en grand écran.
// Pas de gras, pas de titres, pas d'images : on saute à la ligne, on a les raccourcis de base (annuler, copier, coller), on avance.
// On ne relit pas : la feuille commence là où le chapitre s'est arrêté (sa dernière phrase, en pâle), le nouveau texte s'ajoute à la fin.
// La mise en forme se fait ensuite toute seule, en revenant au livre. Pour sortir, il faut le confirmer.
const plein = () => { try { const d = document.documentElement; if (!document.fullscreenElement && d.requestFullscreen) return d.requestFullscreen().catch(() => {}); } catch (_) { /* rien */ } return null; };
const sortirPlein = () => { try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch (_) { /* rien */ } };
const derniere = (html) => { const d = document.createElement("div"); d.innerHTML = html || ""; const ps = [...d.querySelectorAll("p")].map((p) => p.textContent.trim()).filter(Boolean); const t = ps.pop() || ""; return t.length > 220 ? "…" + t.slice(-220) : t; };

// l'encre se lit toujours : si la feuille et l'encre sont trop proches (papier nuit, encre noire), on prend l'encre claire ou foncée
const lum = (c) => { const m = String(c || "").match(/rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[,/ ]+([\d.]+))?/); if (!m || +m[4] === 0) return null; const [r, g, b] = m.slice(1, 4).map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const encreLisible = ({ background, color }) => { const f = lum(background), e = lum(color); if (f == null) return background && !/^rgba\(0, 0, 0, 0\) none/.test(background) ? color : "#1a1612"; if (e != null && (Math.max(f, e) + 0.05) / (Math.min(f, e) + 0.05) >= 4.5) return color; return f > 0.3 ? "#1a1612" : "#f1ebe0"; };

// la durée et les mots d'une session, pour le registre
const dureeTxt = (sec) => { const m = Math.round((sec || 0) / 60); if (m < 1) return "< 1 min"; if (m < 60) return m + " min"; const h = Math.floor(m / 60), r = m % 60; return h + " h" + (r ? " " + String(r).padStart(2, "0") : ""); };

export function Immersion({ html, sheet = {}, lines = "", onChange, onExit, onSession }) {
  const [phase, setPhase] = useState("ask"); // ask : la confirmation · enter : l'ouverture · in : la session · quit : « êtes-vous sûr ? » · bilan : ce que la session a donné · out : la sortie
  // le temps ne compte que pendant l'écriture (pas pendant « êtes-vous sûr ? »)
  const tps = useRef({ acc: 0, t0: 0, debut: 0 }); const [bilan, setBilan] = useState(null);
  const ed = useRef(null); const tR = useRef(0); const base = useRef(html || ""); const fin = useRef(derniere(html)); const phR = useRef(phase); phR.current = phase;
  const texte = () => { const el = ed.current; return el ? el.innerText.replace(/ /g, " ") : ""; };
  const tout = () => { const neuf = textToHtml(texte()); return neuf ? base.current + neuf : base.current; };
  const focusFin = () => { const el = ed.current; if (!el) return; el.focus({ preventScroll: true }); const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); };
  const entrer = () => { plein(); setPhase("enter"); setTimeout(() => { setPhase("in"); requestAnimationFrame(focusFin); }, 1250); };
  const rester = () => { plein(); setPhase("in"); requestAnimationFrame(focusFin); };
  const sortir = () => { setPhase("out"); const h = tout(); setTimeout(() => onExit(h), 520); };
  // quitter : la session s'inscrit au registre (si elle a vraiment eu lieu), puis le bilan
  const quitter = () => {
    clearTimeout(tR.current); sortirPlein(); const T = tps.current; if (T.t0) { T.acc += Date.now() - T.t0; T.t0 = 0; }
    const rec = { d: new Date(T.debut || Date.now()).toISOString(), s: Math.round(T.acc / 1000), m: words(texte()) };
    if (rec.m > 0 || rec.s >= 30) { onSession && onSession(rec); setBilan(rec); setPhase("bilan"); } else sortir();
  };
  useEffect(() => { const T = tps.current; if (phase === "in") { T.t0 = Date.now(); if (!T.debut) T.debut = T.t0; } else if (T.t0) { T.acc += Date.now() - T.t0; T.t0 = 0; } }, [phase]);
  const changed = () => { clearTimeout(tR.current); tR.current = setTimeout(() => onChange(tout()), 900); };
  // sortir du grand écran (Échap du navigateur) ne fait pas sortir de la session : on demande
  useEffect(() => { const f = () => { if (!document.fullscreenElement && phR.current === "in") setPhase("quit"); }; document.addEventListener("fullscreenchange", f); return () => document.removeEventListener("fullscreenchange", f); }, []);
  useEffect(() => { const k = (e) => { if (e.key !== "Escape") return; e.preventDefault(); e.stopPropagation(); if (phR.current === "ask") onExit(null); else if (phR.current === "in") setPhase("quit"); else if (phR.current === "quit") rester(); else if (phR.current === "bilan") sortir(); }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => clearTimeout(tR.current), []);
  // rien que du texte : aucun raccourci de mise en forme, le collé devient du texte simple, rien ne se dépose
  const onKey = (e) => { if ((e.metaKey || e.ctrlKey) && !e.altKey && /^[biukeljr]$/i.test(e.key)) e.preventDefault(); if (e.key === "Tab") { e.preventDefault(); document.execCommand("insertText", false, "\t"); } };
  const onBefore = (e) => { const t = e.inputType || ""; if (/^format/.test(t) || t === "insertFromDrop" || t === "insertLink") e.preventDefault(); };
  const onPaste = (e) => { e.preventDefault(); const t = e.clipboardData?.getData("text/plain") || ""; document.execCommand("insertText", false, t); changed(); };
  const lh = parseFloat(sheet.lineHeight) || 32;
  const style = { background: lum(sheet.background) == null && !/url\(|gradient/.test(sheet.background || "") ? undefined : sheet.background, color: encreLisible(sheet) || undefined, fontFamily: sheet.fontFamily || undefined, fontSize: sheet.fontSize || undefined, lineHeight: sheet.lineHeight || undefined, "--lh": lh + "px" };
  const host = document.querySelector("[data-testid=ms-writer]") || document.body;
  return createPortal(
    <div className={"imx is-" + phase} role="dialog" aria-modal="true" aria-label="Session Immersion" data-testid="ms-immersion">
      {phase === "ask" && <div className="imx-card" data-testid="imx-ask">
        <p className="imx-k mono">// SESSION IMMERSION</p>
        <h2>Vous allez lancer une session immersion.</h2>
        <p>Ta feuille et ton texte, rien d'autre : pas de gras, pas de titres, pas d'images. On avance sans se relire, le reste se mettra en forme tout seul en revenant au livre.</p>
        <p>Pour en sortir, il faudra le confirmer.</p>
        <div className="imx-acts"><button className="imx-go" onClick={entrer} data-testid="imx-go">Lancer la session</button><button onClick={() => onExit(null)}>Pas maintenant</button></div>
      </div>}
      {phase !== "ask" && <div className="imx-space">
        <div className="imx-scroll"><article className={"imx-sheet" + (lines ? " ln-" + lines : "")} style={style}>
          {fin.current && <p className="imx-prev" aria-label="Là où tu t'étais arrêté">{fin.current}</p>}
          <div ref={ed} className="imx-ed" contentEditable={phase === "in" || phase === "quit"} suppressContentEditableWarning spellCheck={false} lang="fr" onInput={changed} onKeyDown={onKey} onBeforeInput={onBefore} onPaste={onPaste} onDrop={(e) => e.preventDefault()} data-testid="imx-ed" />
        </article></div>
        <button className="imx-quit" onClick={() => setPhase("quit")} data-testid="imx-quit">Quitter la session</button>
        <i className="imx-open" aria-hidden="true" />
      </div>}
      {phase === "bilan" && bilan && <div className="imx-card imx-bilan" data-testid="imx-bilan">
        <p className="imx-k mono">// FIN DE LA SESSION</p>
        <div className="imx-chiffres"><span><b>{dureeTxt(bilan.s)}</b><small>dans l'espace</small></span><span><b>{bilan.m.toLocaleString("fr-FR")}</b><small>mot{bilan.m > 1 ? "s" : ""} écrit{bilan.m > 1 ? "s" : ""}</small></span></div>
        <p>La session est inscrite au registre des immersions (menu des modes).</p>
        <div className="imx-acts"><button className="imx-go" onClick={sortir} autoFocus data-testid="imx-back">Revenir au livre</button></div>
      </div>}
      {phase === "quit" && <div className="imx-card imx-sure" data-testid="imx-sure">
        <h2>Êtes-vous sûr de vouloir quitter le mode immersion ?</h2>
        <div className="imx-acts"><button className="imx-go" onClick={rester} data-testid="imx-stay">Rester</button><button onClick={quitter} data-testid="imx-leave">Quitter</button></div>
      </div>}
    </div>, host);
}
