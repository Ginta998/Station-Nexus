import { useState } from "react";
import { faceUrl } from "@/data/equipe";
import "@/components/equipe/equipe.css";

// La double clé : après le mot de passe, le code à 6 chiffres de l'application d'authentification (ou un code de secours).
export default function DoubleCle({ onCode, onCancel }) {
  const [code, setCode] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const go = async (e) => {
    e.preventDefault(); if (busy) return; setBusy(true); setErr("");
    try { await onCode(code.trim()); } catch (x) { setErr(x?.response?.data?.detail || "Code incorrect."); setBusy(false); }
  };
  return (
    <div className="dc-ov" role="dialog" aria-label="Double clé" data-testid="double-cle">
      <form className="dc" onSubmit={go}>
        <div className="dc-h"><img src={faceUrl("sayuri", "serieuse")} alt="" /><div><b>La double clé</b><small>SAYURI · LA SENTINELLE</small></div></div>
        <p>Ton mot de passe est bon. Maintenant, le code à 6 chiffres de ton application d'authentification. Ou un code de secours, si tu n'as pas ton téléphone.</p>
        <input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" autoComplete="one-time-code" autoFocus placeholder="123 456" maxLength={24} data-testid="dc-code" />
        {err && <p className="dc-err">{err}</p>}
        <div className="dc-a"><button type="button" onClick={onCancel}>Annuler</button><button type="submit" className="on" disabled={busy || code.replace(/\s/g, "").length < 6}>{busy ? "…" : "Entrer"}</button></div>
      </form>
    </div>
  );
}
