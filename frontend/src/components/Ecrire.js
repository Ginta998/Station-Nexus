// Écrire à l'artiste (25 déc. 2026) : un prénom, un message, sans compte. C'est la même discussion que partout, avec un lien pour revenir.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { ICI } from "@/lib/station";
import { dit, garderVisa } from "@/lib/salle";
import "@/pages/travailler.css";
export default function Ecrire({ qui }) {
  const nav = useNavigate(); const [f, setF] = useState({ nom: "", message: "", mail: "" }); const [err, setErr] = useState(""); const [att, setAtt] = useState(false); const set = (k) => (e) => { setErr(""); setF((x) => ({ ...x, [k]: e.target.value })); };
  const envoyer = async (e) => { e.preventDefault(); if (att) return; if (!f.nom.trim() || !f.message.trim()) { setErr("Écris ton prénom et ton message."); return; } setAtt(true);
    try { const { cle } = (await api.post("/ecrire", f)).data; garderVisa({ cle, station: ICI, nom: qui, artiste: qui, demande: true }); nav(`/demande/${cle}`, { state: { envoye: true } }); } catch (x) { setErr(dit(x, "Ton message n'est pas parti. Il est toujours là : réessaie.")); setAtt(false); } };
  return <div className="sv sv-ecrire"><div className="sv-corps"><form onSubmit={envoyer} noValidate data-testid="ecrire"><h2>Écrire à {qui}</h2>
    <label>Ton message<textarea rows={5} value={f.message} maxLength={2000} onChange={set("message")} data-testid="ec-message" /></label>
    <label>Ton prénom<input value={f.nom} maxLength={60} autoComplete="given-name" onChange={set("nom")} data-testid="ec-nom" /></label>
    <label>Ton mail <small>pour savoir quand on te répond, si tu veux</small><input type="email" inputMode="email" autoComplete="email" value={f.mail} maxLength={200} onChange={set("mail")} /></label>
    {err && <p className="sv-err" role="alert">{err}</p>}<button className="sv-go" disabled={att} data-testid="ec-envoyer">{att ? "Ton message part…" : "Envoyer"}</button></form></div></div>;
}
