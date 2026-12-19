// Copier un texte : le presse-papiers moderne, sinon l'ancienne méthode (zone de texte cachée).
// Ne rejette jamais : une copie refusée (cadre, permission) ne doit pas laisser d'erreur dans la page.
export function copierTexte(t) {
  const vieux = () => { try { const a = document.createElement("textarea"); a.value = String(t ?? ""); a.setAttribute("readonly", ""); a.style.cssText = "position:fixed;top:-1000px;opacity:0"; document.body.appendChild(a); a.select(); const ok = document.execCommand("copy"); a.remove(); return ok; } catch (_) { return false; } };
  try { if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(String(t ?? "")).then(() => true, () => vieux()); } catch (_) { /* rien */ }
  return Promise.resolve(vieux());
}
