import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoBookOutline, IoVolumeHighOutline, IoVolumeMuteOutline } from "react-icons/io5";
import { typewriter, words } from "@/lib/manuscrit";
import "@/components/atelier/manuscritFocus.css";

// ============ La machine à écrire : une façon d'écrire du manuscrit, aux couleurs de la Station ============
// Le chapitre en cours sur une feuille (le papier du livre) engagée dans une machine Nexus : la ligne frappée reste juste
// au-dessus du rouleau, la feuille déjà tapée remonte ; le bruit des touches, le retour du chariot, la cloche en bout de ligne,
// le ruban noir ou rouge, et « Sans retour » pour un premier jet. Le bandeau du manuscrit reste en haut.
const PREF = "nx-ms-focus";
const readPrefs = () => { try { return { son: true, ruban: "noir", strict: false, ...JSON.parse(localStorage.getItem(PREF) || "{}") }; } catch (_) { return { son: true, ruban: "noir", strict: false }; } };

export function FocusWriter({ html, kicker, top = 56, daily = 0, dayBase = 0, onChange, onExit }) {
  const ed = useRef(null); const wrap = useRef(null); const [prefs, setPrefs] = useState(readPrefs); const pR = useRef(prefs); pR.current = prefs;
  const [n, setN] = useState(() => words(html)); const n0 = useRef(words(html));
  const lineTop = useRef(null); const enterR = useRef(false); const typingR = useRef(false); const tR = useRef(0);
  const setP = (k, v) => setPrefs((p) => { const x = { ...p, [k]: v }; try { localStorage.setItem(PREF, JSON.stringify(x)); } catch (_) { /* rien */ } return x; });
  const machine = true; const [lines, setLines] = useState(0);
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
    const r = sel.getRangeAt(0).cloneRange(); r.collapse(false); let rc = r.getClientRects()[0];
    // un curseur en fin de ligne n'a parfois pas de rectangle : on pose un repère invisible le temps de le mesurer
    if (!rc || (!rc.top && !rc.height)) { const mk = document.createElement("span"); mk.textContent = "\u200b"; r.insertNode(mk); rc = mk.getBoundingClientRect(); const par = mk.parentNode; mk.remove(); par && par.normalize(); const s2 = window.getSelection(); if (s2.rangeCount) { /* la sélection reste où elle était */ } }
    if (!rc && p) rc = p.getBoundingClientRect(); if (!rc) return;
    const w = wrap.current; const box = w.getBoundingClientRect(); const lh2 = parseFloat(getComputedStyle(el).lineHeight) || 30; const target = box.top + box.height * 0.6 - lh2 * 1.1;
    const dy = rc.top - target; if (Math.abs(dy) > 2) w.scrollTop += dy;
    // la cloche : quand la frappe passe d'elle-même à la ligne suivante (pas sur un retour chariot)
    if (machine) { const lh = parseFloat(getComputedStyle(el).lineHeight) || 30; setLines(Math.max(1, Math.round((rc.top - el.getBoundingClientRect().top) / lh) + 1)); if (pR.current.son && typingR.current && !enterR.current && lineTop.current != null && rc.top > lineTop.current + 4) typewriter.bell(0.7); lineTop.current = rc.top; }
    enterR.current = false; typingR.current = false;
  };
  useEffect(() => { const f = () => requestAnimationFrame(follow); document.addEventListener("selectionchange", f); return () => document.removeEventListener("selectionchange", f); }); // eslint-disable-line react-hooks/exhaustive-deps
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
  const host = document.querySelector("[data-testid=ms-writer]") || document.body;
  return createPortal(
    <div className={"fw fw-machine" + (prefs.ruban === "rouge" ? " ruban-rouge" : "")} style={{ top }} role="region" aria-label="Machine à écrire" data-testid="ms-focus">
      <div className="fw-stage"><div className="fw-scroll" ref={wrap}>
        <article className="fw-paper">
          {kicker && <p className="fw-kick mono">{kicker}</p>}
          <div ref={ed} className="fw-ed" contentEditable suppressContentEditableWarning spellCheck lang="fr" onInput={changed} onKeyDown={onKey} onBeforeInput={onBefore} onPaste={onPaste} onKeyUp={() => requestAnimationFrame(follow)} onClick={() => requestAnimationFrame(follow)} data-testid="fw-ed" />
        </article>
      </div>
      {/* la machine : le rouleau, le guide et son repère, le pupitre (compteurs, ruban, sans retour, son) */}
      <div className="fw-platen" aria-hidden="false">
        <i className="fw-roll" aria-hidden="true"><b /></i>
        <div className="fw-deck">
          <span className="mono fw-id">NEXUS · TYPE 07</span>
          <span className="mono fw-meter"><b>{n.toLocaleString("fr-FR")}</b> MOTS · LIGNE <b>{lines}</b>{daily ? <> · AUJOURD'HUI <b>{today.toLocaleString("fr-FR")}</b> / {daily.toLocaleString("fr-FR")}</> : null}</span>
          <div className="fw-keys">
            <button className={prefs.ruban === "rouge" ? "on" : ""} onClick={() => setP("ruban", prefs.ruban === "rouge" ? "noir" : "rouge")} title="Le ruban : noir ou rouge"><i className="fw-rub" />Ruban {prefs.ruban === "rouge" ? "rouge" : "noir"}</button>
            <button className={prefs.strict ? "on" : ""} onClick={() => setP("strict", !prefs.strict)} title="Premier jet : on ne revient pas en arrière" data-testid="fw-strict">Sans retour</button>
            <button className={prefs.son ? "on" : ""} onClick={() => setP("son", !prefs.son)} title={prefs.son ? "Couper le son" : "Le son"} aria-label="Le son">{prefs.son ? <IoVolumeHighOutline size={15} /> : <IoVolumeMuteOutline size={15} />}</button>
            <button className="fw-out" onClick={exit} title="Revenir au livre (Échap)" data-testid="fw-exit"><IoBookOutline size={15} />Retour au livre</button>
          </div>
        </div>
      </div></div>
    </div>, host);
}
