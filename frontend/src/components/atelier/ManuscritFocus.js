import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoMoonOutline, IoRainyOutline, IoVolumeHighOutline, IoVolumeMuteOutline } from "react-icons/io5";
import { typewriter, words } from "@/lib/manuscrit";
import { ambiance } from "@/lib/ambiance";
import "@/components/atelier/manuscritFocus.css";

// ============ Les deux façons d'écrire concentrées : l'immersion et la machine à écrire ============
// Par-dessus toute la Station, le chapitre en cours.
// Immersion : la nuit, seul le paragraphe où l'on écrit est éclairé, la ligne reste au milieu ; une pluie douce si on veut.
// Machine à écrire : une feuille dans le chariot, la ligne frappée reste juste au-dessus du rouleau, la feuille remonte ;
// le bruit des touches, le retour du chariot, la cloche en bout de ligne, le ruban noir ou rouge, et « sans retour » pour un premier jet.
const PREF = "nx-ms-focus";
const readPrefs = () => { try { return { son: true, pluie: false, ruban: "noir", strict: false, ...JSON.parse(localStorage.getItem(PREF) || "{}") }; } catch (_) { return { son: true, pluie: false, ruban: "noir", strict: false }; } };

export function FocusWriter({ mode, html, kicker, daily = 0, dayBase = 0, onChange, onExit }) {
  const ed = useRef(null); const wrap = useRef(null); const [prefs, setPrefs] = useState(readPrefs); const pR = useRef(prefs); pR.current = prefs;
  const [n, setN] = useState(() => words(html)); const n0 = useRef(words(html));
  const lineTop = useRef(null); const enterR = useRef(false); const typingR = useRef(false); const tR = useRef(0);
  const setP = (k, v) => setPrefs((p) => { const x = { ...p, [k]: v }; try { localStorage.setItem(PREF, JSON.stringify(x)); } catch (_) { /* rien */ } return x; });
  const machine = mode === "machine";
  useEffect(() => { const el = ed.current; el.innerHTML = html || "<p><br></p>"; el.querySelectorAll("figure").forEach((f) => { f.contentEditable = "false"; });
    try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch (_) { /* rien */ }
    // le curseur attend à la fin du chapitre
    const last = [...el.children].pop(); if (last) { const r = document.createRange(); r.selectNodeContents(last); r.collapse(false); el.focus({ preventScroll: true }); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }
    requestAnimationFrame(follow); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const changed = () => { const el = ed.current; if (!el.firstChild) el.innerHTML = "<p><br></p>"; setN(words(el.innerHTML)); clearTimeout(tR.current); tR.current = setTimeout(() => onChange(el.innerHTML), 900); };
  const exit = () => { clearTimeout(tR.current); onExit(ed.current.innerHTML); };
  // la ligne où l'on écrit : au milieu (immersion), juste au-dessus du rouleau (machine) ; l'immersion n'éclaire que son paragraphe
  const follow = () => {
    const el = ed.current; const sel = window.getSelection(); if (!el || !sel || !sel.rangeCount || !el.contains(sel.anchorNode)) return;
    let p = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement; while (p && p.parentElement !== el) p = p.parentElement;
    el.querySelectorAll(".fw-cur").forEach((x) => x !== p && x.classList.remove("fw-cur")); p?.classList.add("fw-cur");
    const r = sel.getRangeAt(0).cloneRange(); r.collapse(true); let rc = r.getClientRects()[0]; if (!rc && p) rc = p.getBoundingClientRect(); if (!rc) return;
    const w = wrap.current; const box = w.getBoundingClientRect(); const target = box.top + box.height * (machine ? 0.42 : 0.45);
    const dy = rc.top - target; if (Math.abs(dy) > 2) w.scrollTo({ top: w.scrollTop + dy, behavior: machine ? "smooth" : "auto" });
    // la cloche : quand la frappe passe d'elle-même à la ligne suivante (pas sur un retour chariot)
    if (machine) { if (pR.current.son && typingR.current && !enterR.current && lineTop.current != null && rc.top > lineTop.current + 4) typewriter.bell(0.7); lineTop.current = rc.top; }
    enterR.current = false; typingR.current = false;
  };
  useEffect(() => { const f = () => requestAnimationFrame(follow); document.addEventListener("selectionchange", f); return () => document.removeEventListener("selectionchange", f); }); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (mode === "immersif" && prefs.pluie) ambiance.play("pluie"); else if (ambiance.cur === "pluie" && mode === "immersif") ambiance.stop(); }, [mode, prefs.pluie]);
  useEffect(() => { const k = (e) => { if (e.key === "Escape") { e.preventDefault(); exit(); } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }); // eslint-disable-line react-hooks/exhaustive-deps
  const onKey = (e) => {
    if ((e.metaKey || e.ctrlKey) && !e.altKey) { const k = e.key.toLowerCase(); if (k === "b" || k === "i" || k === "u") { e.preventDefault(); document.execCommand(k === "b" ? "bold" : k === "i" ? "italic" : "underline"); changed(); } return; }
    if (!machine) return;
    // « sans retour » : on ne revient pas sur ce qui est frappé
    if (prefs.strict && (e.key === "Backspace" || e.key === "Delete")) { e.preventDefault(); if (prefs.son) typewriter.back(0.5); return; }
    if (!prefs.son) return;
    typingR.current = e.key.length === 1; if (e.key === "Enter") enterR.current = true;
    if (e.key === "Enter") typewriter.ret(); else if (e.key === " ") typewriter.space(); else if (e.key === "Backspace" || e.key === "Delete") typewriter.back(); else if (e.key.length === 1) typewriter.key(0.9 + Math.random() * 0.2);
  };
  const onBefore = (e) => { if (machine && prefs.strict && /^delete|^historyUndo/.test(e.inputType || "")) e.preventDefault(); };
  const onPaste = (e) => { e.preventDefault(); if (machine && prefs.strict) return; const t = e.clipboardData?.getData("text/plain") || ""; document.execCommand("insertText", false, t); changed(); };
  const today = Math.max(0, dayBase + n - n0.current);
  return createPortal(
    <div className={"fw fw-" + mode + (prefs.ruban === "rouge" ? " ruban-rouge" : "")} role="dialog" aria-modal="true" aria-label={machine ? "Machine à écrire" : "Immersion"} data-testid="ms-focus">
      <div className="fw-bar">
        <span className="mono">{machine ? "MACHINE À ÉCRIRE" : "IMMERSION"} · {n.toLocaleString("fr-FR")} MOTS{daily ? ` · AUJOURD'HUI ${today.toLocaleString("fr-FR")} / ${daily.toLocaleString("fr-FR")}` : ""}</span>
        <span className="fw-grow" />
        {machine && <><button className={prefs.ruban === "rouge" ? "on" : ""} onClick={() => setP("ruban", prefs.ruban === "rouge" ? "noir" : "rouge")} title="Le ruban : noir ou rouge"><i className="fw-rub" />Ruban</button>
          <button className={prefs.strict ? "on" : ""} onClick={() => setP("strict", !prefs.strict)} title="Premier jet : on ne revient pas en arrière" data-testid="fw-strict">Sans retour</button></>}
        {!machine && <button className={prefs.pluie ? "on" : ""} onClick={() => setP("pluie", !prefs.pluie)} title="Une pluie douce"><IoRainyOutline size={15} />Pluie</button>}
        <button className={prefs.son ? "on" : ""} onClick={() => setP("son", !prefs.son)} title={prefs.son ? "Couper le son" : "Le son"} aria-label="Le son">{prefs.son ? <IoVolumeHighOutline size={15} /> : <IoVolumeMuteOutline size={15} />}</button>
        <button onClick={exit} title="Revenir au livre (Échap)" data-testid="fw-exit"><IoMoonOutline size={15} />Sortir</button>
      </div>
      <div className="fw-stage"><div className="fw-scroll" ref={wrap}>
        <article className="fw-paper">
          {kicker && <p className="fw-kick mono">{kicker}</p>}
          <div ref={ed} className="fw-ed" contentEditable suppressContentEditableWarning spellCheck lang="fr" onInput={changed} onKeyDown={onKey} onBeforeInput={onBefore} onPaste={onPaste} onKeyUp={() => requestAnimationFrame(follow)} onClick={() => requestAnimationFrame(follow)} data-testid="fw-ed" />
        </article>
      </div>
      {/* la machine : sous la ligne qu'on frappe, le rouleau, le guide des caractères et le corps de la machine */}
      {machine && <div className="fw-platen" aria-hidden="true"><i className="fw-roll" /><i className="fw-guide"><b /></i><i className="fw-body"><span className="mono">NEXUS · TYPE 07</span></i></div>}</div>
    </div>, document.body);
}
