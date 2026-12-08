import { useEffect, useMemo, useRef, useState } from "react";
import { IoClose } from "react-icons/io5";
import { EQUIPE, DEF_HUMEUR } from "@/data/equipe";
import Visage from "@/components/equipe/Visage";
import "@/components/equipe/equipe.css";

/*
  La bulle de l'Équipe Nexus, à la manière d'un visual novel (ou d'un Fallout) : elle parle, sa réplique s'écrit ;
  tu choisis une réponse parmi celles proposées, ta réponse s'écrit à son tour, et elle enchaîne. Aucune IA :
  tout est écrit à l'avance (data/equipe/*.js) et suit ce qui se passe vraiment dans la Station (ctx).

  Un script : { start(ctx) → id, nodes: { id: { say, choices?: [{ me, go, if? }], next?, act? } } }
  - say : une réplique, ou une liste de variantes (une au hasard), ou une fonction (ctx) → texte
  - choices : les réponses proposées ; go = la suite (null = fin de la conversation) ; if(ctx) = seulement si…
  - next : la suite automatique (un bouton « … » pour continuer) ; act : une action pour la page (aller à une section…)
*/
const pick = (v, ctx) => { const x = typeof v === "function" ? v(ctx) : v; return Array.isArray(x) ? x[Math.floor(Math.random() * x.length)] : x || ""; };
// les gestes entre astérisques (*tapote la cloison*) s'affichent en italique, à part
const Txt = ({ t }) => String(t).split(/(\*[^*]+\*)/).map((p, i) => (/^\*[^*]+\*$/.test(p) ? <em key={i} className="eq-act">{p.slice(1, -1)}</em> : p));
const calm = () => { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (_) { return false; } };

function useType(text, speed = 17) {
  const [n, setN] = useState(calm() ? text.length : 0);
  useEffect(() => { if (calm()) { setN(text.length); return undefined; } setN(0); const t = setInterval(() => setN((k) => { if (k >= text.length) { clearInterval(t); return k; } return k + 1; }), speed); return () => clearInterval(t); }, [text, speed]);
  return [text.slice(0, n), n >= text.length, () => setN(text.length)];
}

export default function Dialogue({ who, script, ctx, inline = false, onAction, onClose, onMood, testid = "eq-bulle" }) {
  const m = EQUIPE[who];
  const [node, setNode] = useState(() => script.start(ctx));
  const [log, setLog] = useState([]); // les deux derniers échanges, en léger retrait
  const [me, setMe] = useState(null); // ta réponse, qui s'écrit avant qu'elle reprenne
  const N = script.nodes[node] || {};
  const line = useMemo(() => pick(N.say, ctx), [node]); // eslint-disable-line react-hooks/exhaustive-deps
  const [shown, done, skip] = useType(me ? "" : line);
  const [meShown, meDone, meSkip] = useType(me ? me.text : "", 12);
  const box = useRef(null);
  useEffect(() => { if (N.act && onAction) onAction(N.act); }, [node]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (me && meDone) { const t = setTimeout(() => { const go = me.go; setLog((l) => [...l, { from: "me", text: me.text }].slice(-3)); setMe(null); if (go == null) { onClose && onClose(); return; } setNode(go); }, 260); return () => clearTimeout(t); } return undefined; }, [me, meDone]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { box.current?.scrollTo?.({ top: 1e6 }); }, [shown, meShown, node]);
  const fn = (v) => (typeof v === "function" ? v(ctx) : v);
  const choose = (c) => { if (c.act && onAction) onAction(fn(c.act)); setLog((l) => [...l, { from: "her", text: line }].slice(-3)); setMe({ text: fn(c.me), go: fn(c.go) }); };
  const choices = (N.choices || []).filter((c) => !c.if || c.if(ctx));
  const more = () => { setLog((l) => [...l, { from: "her", text: line }].slice(-3)); setNode(fn(N.next)); };
  // la suite vient toute seule, après le temps de lire la réplique (toucher la réplique l'accélère)
  const auto = !me && done && !choices.length && N.next;
  const wait = 1200 + Math.min(4200, line.length * 28);
  useEffect(() => { if (!auto) return undefined; const t = setTimeout(more, wait); return () => clearTimeout(t); }, [auto, node]); // eslint-disable-line react-hooks/exhaustive-deps
  const expr = fn(N.expr) || DEF_HUMEUR[who] || "neutre";
  useEffect(() => { onMood && onMood(expr, !me && !done); }, [expr, me, done]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!m) return null;
  return (
    <div className={"eq-bulle" + (inline ? " inline" : "")} style={{ "--eq": m.couleur }} role="dialog" aria-label={`${m.nom}, ${m.role}`} data-testid={testid}>
      <div className="eq-head">
        <span className="eq-face"><Visage who={who} expr={expr} talking={!me && !done} /></span>
        <div className="eq-id"><b>{m.nom}</b><small className="mono">{m.role.toUpperCase()} · <span className="eq-badge" title="Un membre de l'Équipe Nexus : seule la Station peut l'afficher">ÉQUIPE NEXUS</span></small></div>
        {onClose && <button className="eq-x" onClick={onClose} aria-label="Fermer"><IoClose size={16} /></button>}
      </div>
      <div className="eq-log" ref={box} aria-live="polite">
        {log.map((x, i) => <p key={i} className={x.from === "me" ? "eq-me old" : "eq-say old"}>{x.from === "me" && <span className="mono">TOI</span>}<Txt t={x.text} /></p>)}
        {me ? <p className="eq-me" onClick={meSkip}><span className="mono">TOI</span>{meShown}<i className="eq-caret" /></p>
          : <p className="eq-say" onClick={() => (done ? auto && more() : skip())}><Txt t={shown} />{!done && <i className="eq-caret" />}{auto && <i className="eq-wait" style={{ animationDuration: wait + "ms" }} aria-hidden="true" />}</p>}
      </div>
      {!me && done && choices.length > 0 && <div className="eq-choices">
        {choices.map((c, i) => <button key={i} onClick={() => choose(c)} data-testid={`${testid}-c${i}`}><span aria-hidden="true">▸</span>{fn(c.me)}</button>)}

      </div>}
    </div>
  );
}
