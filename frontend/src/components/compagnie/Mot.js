// Les mots : de vrais petits papiers (post-it, page de carnet, kraft) ou un hologramme. Écrits, dessinés, colorés, à la taille voulue.
// Le même objet partout : au moment d'écrire, dans le courrier, et collé sur le bureau de Nexus OS.
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoCheckmark, IoBrushOutline } from "react-icons/io5";
import { api } from "@/lib/api";
import { dit } from "@/lib/salle";
import "./mot.css";

export const STYLES = [["postit", "Post-it"], ["carnet", "Page de carnet"], ["kraft", "Kraft"], ["holo", "Hologramme"]];
// une couleur = le papier, son encre ; et la lumière de l'hologramme
export const TEINTES = [["Miel", "#fbd75f", "#3a2a08", "#7fe9ff"], ["Corail", "#f79a7d", "#3d140a", "#ff9d7a"], ["Rose", "#f7a9c4", "#430f27", "#ff8fc7"], ["Lilas", "#c4b0f0", "#231245", "#c3a6ff"], ["Ciel", "#9ccdf0", "#0b2a42", "#8fc7ff"], ["Menthe", "#a5dcb8", "#0c3320", "#8dffc4"], ["Ivoire", "#f5ecd8", "#2f261a", "#fff3cf"], ["Nuit", "#2c3350", "#f3ecd9", "#9fb0ff"]];
export const TAILLES = [["s", "Petit"], ["m", "Moyen"], ["l", "Grand"]];
const graine = (n) => Math.abs([...String(n.id || "nouveau")].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7));
// un bord déchiré, propre à chaque mot
const dechire = (g) => { let x = g || 1; const r = () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; const N = 26, B = []; for (let i = N; i >= 0; i--) B.push(`${((i / N) * 100).toFixed(1)}% ${(100 - r() * 2.6).toFixed(2)}%`); return `polygon(0 0,100% 0,${B.join(",")})`; };
const corps = (n) => { const l = (n.texte || "").length + (String(n.texte || "").match(/\n/g) || []).length * 14; const k = l <= 12 ? 21 : l <= 26 ? 16.5 : l <= 48 ? 13.4 : l <= 80 ? 11.2 : l <= 130 ? 9.4 : l <= 200 ? 7.9 : 6.8; return n.dessin || n.a_dessin || n.dessine ? Math.min(k, 9.6) : k; };

export function PostIt({ n, children, dessin, className = "" }) {
  const style = n.style === "papier" ? "postit" : n.style || "postit"; const T = TEINTES[n.teinte || 0] || TEINTES[0]; const g = graine(n); const bord = useMemo(() => (style === "carnet" || style === "kraft" ? dechire(g) : undefined), [style, g]);
  const q = useQuery({ queryKey: ["mot", n.id], enabled: !!n.a_dessin && !n.dessin, staleTime: Infinity, retry: 1, queryFn: () => api.get(`/voyage/note/${n.id}`).then((r) => r.data) }); const im = n.dessin || q.data?.dessin;
  return <div className={`mot m-${style} ${className}`} style={{ "--p": T[1], "--e": T[2], "--l": T[3], "--k": corps(n), "--r": (g % 7) - 3 + "deg", "--b": bord }}><i className="mot-ombre" aria-hidden="true" /><div className="mot-f"><i className="mot-m" aria-hidden="true" />
    <div className="mot-c">{dessin}{!dessin && im && <img src={im} alt={`Dessin de ${n.user_name || "toi"}`} draggable={false} />}{children || (n.texte && !(im && n.texte === "Un dessin") && <p>{n.texte}</p>)}{n.user_name && <small>{n.user_name}</small>}</div></div>{style === "holo" && <i className="mot-socle" aria-hidden="true" />}</div>;
}

// la couleur, la matière et la taille : les vrais papiers, en petit
export function Habit({ n, set }) {
  return <div className="mot-habit"><div className="mh-m" role="radiogroup" aria-label="Matière">{STYLES.map(([k, l]) => <button type="button" key={k} role="radio" aria-checked={n.style === k} className={n.style === k ? "on" : ""} onClick={() => set({ ...n, style: k })} data-testid={`mot-m-${k}`}><PostIt n={{ id: k, style: k, teinte: n.teinte, texte: "Aa" }} /><span>{l}</span></button>)}</div>
    <div className="mh-c" role="radiogroup" aria-label="Couleur">{TEINTES.map(([l, p, , h], i) => <button type="button" key={l} role="radio" aria-checked={n.teinte === i} aria-label={l} title={l} className={n.teinte === i ? "on" : ""} style={{ background: n.style === "holo" ? `linear-gradient(135deg,${h},#0d1722)` : p }} onClick={() => set({ ...n, teinte: i })} data-testid={`mot-c-${i}`} />)}</div>
    <div className="mh-t" role="radiogroup" aria-label="Taille">{TAILLES.map(([k, l]) => <button type="button" key={k} role="radio" aria-checked={n.taille === k} className={n.taille === k ? "on" : ""} onClick={() => set({ ...n, taille: k })} data-testid={`mot-t-${k}`}><i className={"t-" + k} aria-hidden="true" />{l}</button>)}</div></div>;
}

export default function Mot({ v, qui, cible = "", onFait, moi }) {
  const [n, setN] = useState({ style: "postit", teinte: 0, taille: "m" }); const [t, setT] = useState(""); const [dessine, setD] = useState(false); const [att, setAtt] = useState(false); const [pose, setPose] = useState(null); const c = useRef(null), trait = useRef(null), vide = useRef(true), traits = useRef([]); const T = TEINTES[n.teinte];
  const papier = n.style === "holo" ? "#0f2230" : n.style === "kraft" ? "#c49a6c" : T[1], encre = n.style === "holo" ? T[3] : n.style === "kraft" ? "#2b1a0c" : T[2];
  const refaire = () => { const x = c.current?.getContext("2d"); if (!x) return; x.fillStyle = papier; x.fillRect(0, 0, 640, 360); x.strokeStyle = encre; x.lineWidth = 7; x.lineCap = x.lineJoin = "round"; traits.current.forEach((L) => { x.beginPath(); x.moveTo(L[0][0], L[0][1]); for (let i = 1; i < L.length - 1; i++) x.quadraticCurveTo(L[i][0], L[i][1], (L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2); const d = L[L.length - 1]; x.lineTo(d[0] + 0.1, d[1]); x.stroke(); }); };
  useEffect(refaire, [dessine, n]); // eslint-disable-line react-hooks/exhaustive-deps
  const pt = (e) => { const r = c.current.getBoundingClientRect(); return [(e.clientX - r.left) * 640 / r.width, (e.clientY - r.top) * 360 / r.height]; };
  const deposer = async (e) => { e.preventDefault(); if (att) return undefined; if (!t.trim() && vide.current) return toast("Écris un mot, ou dessine quelque chose"); setAtt(true); const b = { texte: t.trim() || "Un dessin", cible, ...n, dessin: dessine && !vide.current ? c.current.toDataURL("image/jpeg", 0.88) : "" };
    try { const x = moi ? (await api.post("/admin/voyage-notes", b)).data : await v.post("/voyage/notes", b); setT(""); traits.current = []; vide.current = true; setD(false); if (moi) onFait(x); else setPose(x); }
    catch (er) { toast.error(dit(er, "Le mot n'est pas parti. Il est toujours là : réessaie.")); } setAtt(false); return undefined; };
  if (pose) return <div className="mot-fait" role="status"><PostIt n={pose} /><p><IoCheckmark size={20} aria-hidden="true" /> Ton mot est collé sur le bureau de {qui}.</p><button type="button" className="mot-lien" onClick={() => (onFait ? onFait() : setPose(null))}>{onFait ? "Fermer" : "En laisser un autre"}</button></div>;
  const toile = dessine && <canvas ref={c} width={640} height={360} aria-label="Dessine avec le doigt ou la souris" data-testid="mot-dessin" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); trait.current = [pt(e)]; traits.current.push(trait.current); vide.current = false; refaire(); }} onPointerMove={(e) => { if (trait.current) { (e.nativeEvent.getCoalescedEvents?.() || [e]).forEach((x) => trait.current.push(pt(x))); refaire(); } }} onPointerUp={() => { trait.current = null; }} onPointerCancel={() => { trait.current = null; }} />;
  return <form className="mot-ecrire" onSubmit={deposer} data-testid="mot-ecrire">
    <div className="me-scene"><PostIt n={{ ...n, texte: t || "Ne lâche rien", dessine }} className="droit" dessin={toile}><textarea value={t} maxLength={280} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => e.stopPropagation()} placeholder="Ne lâche rien" aria-label={moi ? "Ton mot" : `Ton mot pour ${qui}`} data-testid="mot-texte" /></PostIt></div>
    <div className="me-cote"><Habit n={n} set={setN} /><button type="button" className="mot-lien" onClick={() => { if (dessine) { traits.current = []; vide.current = true; } setD(!dessine); }}><IoBrushOutline size={20} aria-hidden="true" />{dessine ? "Enlever le dessin" : "Dessiner"}</button>
      <button className="mot-go" disabled={att} data-testid="mot-poser">{moi ? "Coller sur mon bureau" : "Laisser ce mot"}</button></div></form>;
}
