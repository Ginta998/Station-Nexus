// Mes dépenses (25 déc. 2026) : ce qui était dans le budget du Cockpit. À côté de ce qui te revient, pour savoir ce qu'il te reste.
import { useState } from "react";
import { toast } from "sonner";
import { IoAdd, IoArrowForward, IoTrashOutline } from "react-icons/io5";
import { teinte } from "@/components/OeuvreSortie";
import { eur, leJour } from "./Commandes";
import { jour } from "./Taches";
const nb = (x) => Number(String(x).replace(/\s/g, "").replace(",", ".")) || 0;
export const depensesDe = (at) => (at?.records || []).filter((r) => r.rk === "budget");
export const sommeDepenses = (at, an) => depensesDe(at).filter((r) => r.type === "expense" && String(r.date || "").startsWith(String(an))).reduce((s, r) => s + (Number(r.amount) || 0), 0);
export default function Depenses({ at, etape, setEtape, recule }) {
  const L = depensesDe(at).slice().sort((a, b) => String(b.date || "").localeCompare(String(a.date || ""))); const id = etape.slice(9);
  if (id) return <Fiche key={id} at={at} r={id === "neuve" ? null : L.find((x) => x.id === id)} fini={recule} />;
  const an = new Date().getFullYear();
  return <div data-testid="depenses"><h1>Mes dépenses</h1><dl className="cm-h"><div><dt>En {an}</dt><dd>{eur(sommeDepenses(at, an))}</dd></div></dl>
    {!L.length && <p className="mc-p">Un pinceau, un micro, un train : note ce que tu dépenses pour ton travail. Tu verras ce qu'il te reste vraiment.</p>}
    <button className="gs-go mc-go" onClick={() => setEtape("depenses:neuve")} data-testid="dp-neuve"><IoAdd size={23} aria-hidden="true" />Noter une dépense</button>
    <div className="cm" style={{ marginTop: 24 }}>{L.map((r) => <button key={r.id} className="cm-l" onClick={() => setEtape("depenses:" + r.id)} data-testid={`dp-${r.id}`}><span><b>{r.label}</b><small>{leJour(r.date, true)}</small></span><span className="cm-d"><strong>{eur(r.amount)}</strong>{r.type !== "expense" && <small>Entrée, notée à la main</small>}</span><IoArrowForward size={18} aria-hidden="true" /></button>)}</div></div>;
}
function Fiche({ at, r, fini }) {
  const [t, setT] = useState(r?.label || ""); const [m, setM] = useState(r ? String(r.amount || "").replace(".", ",") : ""); const [d, setD] = useState(r?.date || jour(new Date())); const [err, setErr] = useState(""); const [att, setAtt] = useState(false); const [sur, setSur] = useState(false);
  const faire = async (f, mot) => { if (att) return; setAtt(true); try { await f(); toast.success(mot); fini(); } catch (_) { setErr("Ce n'est pas enregistré. Réessaie."); setAtt(false); } };
  const ok = (e) => { e.preventDefault(); if (!t.trim() || !nb(m)) { setErr("Écris ce que c'est, et combien."); return; } faire(() => at.saveRecord("budget", { ...(r || { type: "expense" }), label: t.trim(), amount: nb(m), date: d }), "C'est noté"); };
  return <form className="mc-form" onSubmit={ok} noValidate><h1>{r ? r.label : "Une dépense"}</h1><label>Quoi<input value={t} maxLength={120} onChange={(e) => { setErr(""); setT(e.target.value); }} data-testid="dp-quoi" /></label><label>Combien, en euros<input inputMode="decimal" value={m} maxLength={9} onChange={(e) => { setErr(""); setM(e.target.value.replace(/[^\d,.]/g, "")); }} data-testid="dp-combien" /></label><label>Quel jour<input type="date" ref={teinte} value={d} onChange={(e) => setD(e.target.value)} /></label>{err && <p className="mc-err" role="alert">{err}</p>}<button className="gs-go mc-go" disabled={att} data-testid="dp-ok">Garder</button>
    {r && <div className="mc-l"><button type="button" onClick={() => (sur ? faire(() => at.removeRecord("budget", r.id), "Elle est retirée") : setSur(true))} data-testid="dp-retirer"><IoTrashOutline size={19} aria-hidden="true" />{sur ? "Touche encore pour la retirer" : "Retirer"}</button></div>}</form>;
}
