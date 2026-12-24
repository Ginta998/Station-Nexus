// La liste des œuvres quand elle n'a rien à montrer : elle charge, la Station ne répond pas, ou il n'y a vraiment rien.
// 24 déc. : pendant un redémarrage du serveur, l'accueil annonçait « Aucune création » alors que tout était là.
import React from "react";

export default function EtatListe({ etat = {}, query }) {
  const { charge, echecs = 0, erreur, reessayer } = etat;
  if (erreur || (charge && echecs > 0)) return (
    <div className="empty" role="status" data-testid="liste-panne">
      La Station redémarre ou répond mal. Les œuvres sont toujours là : elles reviennent dès qu'elle répond.
      <div style={{ marginTop: 16 }}><button type="button" className="btn" disabled={!erreur} onClick={() => reessayer && reessayer()}>{erreur ? "Réessayer" : "Nouvel essai…"}</button></div>
    </div>);
  if (charge) return <div className="empty" role="status" data-testid="liste-charge">Chargement…</div>;
  return <div className="empty" data-testid="liste-vide">Aucune création{query ? " pour cette recherche." : "."}</div>;
}
