// La vraie raison d'un échec, en mots simples (avant : tout échec disait « reconnecte-toi en admin », même quand on l'était)
export function raison(e) {
  const d = e?.response?.data?.detail; const st = e?.response?.status;
  if (typeof d === "string" && d) return d;
  if (Array.isArray(d) && d[0]?.msg) return "donnée refusée (" + String(d[0].loc?.slice?.(-1)?.[0] || "") + " : " + d[0].msg + ")";
  if (st === 401) return "ta session a expiré, reconnecte-toi";
  if (st === 403) return "accès refusé";
  if (st === 413) return "c'est trop lourd pour le serveur";
  if (st) return "le serveur a répondu " + st;
  if (/network|timeout/i.test(e?.message || "")) return "le serveur ne répond pas";
  return e?.message || "erreur inconnue";
}
