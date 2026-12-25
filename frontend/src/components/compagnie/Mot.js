// Laisser un mot : papier ou holographique, écrit, et dessiné à la main si on veut. Il arrive chez l'autre, qui le pose sur son bureau.
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { IoCheckmark, IoBrushOutline } from "react-icons/io5";
import { dit } from "@/lib/salle";
import "./mot.css";

export const TEINTES = [["Miel", "#f6d77a"], ["Pêche", "#f4b196"], ["Menthe", "#b5dcbf"], ["Ciel", "#a9cfe8"], ["Lilas", "#cdbdec"], ["Papier", "#f3ecdd"]];
// le mot lui-même : le même partout (au moment d'écrire, dans la boîte, sur le bureau)
export function PostIt({ n, children, petit }) {
  const h = [...String(n.id || n.texte || "x")].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);
  return <div className={"mot " + (n.style === "holo" ? "holo" : "papier") + (petit ? " petit" : "")} style={{ "--m": TEINTES[n.teinte || 0]?.[1], "--r": (Math.abs(h) % 5) - 2 + "deg" }}>{n.dessin && <img src={n.dessin} alt={`Dessin de ${n.user_name || "ton visiteur"}`} />}{children || <p>{n.texte}</p>}{n.user_name && <small>{n.user_name}</small>}</div>;
}
export default function Mot({ v, qui, cible = "", onFait }) {
  const [n, setN] = useState({ style: "papier", teinte: 0 }); const [t, setT] = useState(""); const [dessine, setD] = useState(false); const [att, setAtt] = useState(false); const [pose, setPose] = useState(null); const c = useRef(null), trait = useRef(null), vide = useRef(true);
  const fond = () => (n.style === "holo" ? "#10212b" : TEINTES[n.teinte][1]);
  const traits = useRef([]);
  const refaire = () => { const x = c.current?.getContext("2d"); if (!x) return; x.fillStyle = fond(); x.fillRect(0, 0, 520, 300); x.strokeStyle = n.style === "holo" ? "#9ff3ff" : "#2b2118"; x.lineWidth = 5; x.lineCap = x.lineJoin = "round"; traits.current.forEach((L) => { x.beginPath(); L.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); if (L.length === 1) x.lineTo(L[0][0] + 0.1, L[0][1]); x.stroke(); }); };
  useEffect(refaire, [dessine, n]); // eslint-disable-line react-hooks/exhaustive-deps
  const pt = (e) => { const r = c.current.getBoundingClientRect(); return [(e.clientX - r.left) * 520 / r.width, (e.clientY - r.top) * 300 / r.height]; };
  const deposer = async (e) => { e.preventDefault(); if (att) return; if (!t.trim() && vide.current) return toast("Écris un mot, ou dessine quelque chose"); setAtt(true);
    try { const x = await v.post("/voyage/notes", { texte: t.trim() || "Un dessin", cible, ...n, dessin: dessine && !vide.current ? c.current.toDataURL("image/jpeg", 0.85) : "" }); setPose(x); setT(""); traits.current = []; vide.current = true; setD(false); }
    catch (er) { toast.error(dit(er, "Le mot n'est pas parti. Il est toujours là : réessaie.")); } setAtt(false); return undefined; };
  if (pose) return <div className="mot-fait" role="status"><PostIt n={pose} /><p><IoCheckmark size={20} aria-hidden="true" /> Ton mot est chez {qui}.</p><button type="button" className="btn ghost sm" onClick={() => (onFait ? onFait() : setPose(null))}>{onFait ? "Fermer" : "En laisser un autre"}</button></div>;
  return <form className="mot-ecrire" onSubmit={deposer} data-testid="mot-ecrire">
    <div className={"mot " + n.style} style={{ "--m": TEINTES[n.teinte][1], "--r": "0deg" }}>
      {dessine && <canvas ref={c} width={520} height={300} aria-label="Dessine avec le doigt ou la souris" data-testid="mot-dessin" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); trait.current = [pt(e)]; traits.current.push(trait.current); vide.current = false; refaire(); }} onPointerMove={(e) => { if (trait.current) { trait.current.push(pt(e)); refaire(); } }} onPointerUp={() => { trait.current = null; }} onPointerCancel={() => { trait.current = null; }} />}
      <textarea value={t} maxLength={280} onChange={(e) => setT(e.target.value)} placeholder="Ne lâche rien, bon courage…" aria-label={`Ton mot pour ${qui}`} data-testid="mot-texte" /></div>
    <div className="mot-choix"><div role="radiogroup" aria-label="Matière">{[["papier", "Papier"], ["holo", "Holographique"]].map(([k, l]) => <button type="button" key={k} role="radio" aria-checked={n.style === k} className={n.style === k ? "on" : ""} onClick={() => setN({ ...n, style: k })}>{l}</button>)}</div>
      {n.style === "papier" && <div className="mot-teintes" role="radiogroup" aria-label="Couleur">{TEINTES.map(([l, h], i) => <button type="button" key={l} role="radio" aria-checked={n.teinte === i} aria-label={l} title={l} style={{ background: h }} className={n.teinte === i ? "on" : ""} onClick={() => setN({ ...n, teinte: i })} />)}</div>}
      <button type="button" className="mot-pinceau" onClick={() => { if (dessine) { traits.current = []; vide.current = true; } setD(!dessine); }}><IoBrushOutline size={19} aria-hidden="true" />{dessine ? "Enlever le dessin" : "Dessiner"}</button></div>
    <button className="btn" disabled={att} data-testid="mot-poser">Laisser ce mot</button></form>;
}
