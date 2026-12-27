import { lazy, Suspense, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useApp } from "@/context/AppContext";
import "@/index.css";

// La page Sécurité, ouvrable de partout (Station, Paramètres, Marketplace…) comme le Nexus Shop : un simple événement.
//   window.dispatchEvent(new Event("nx-securite"))
const SecuriteView = lazy(() => import("@/components/atelier/SecuriteView"));
export const openSecurite = () => window.dispatchEvent(new Event("nx-securite"));

export default function SecuriteHost() {
  const { realAdmin } = useApp();
  const [open, setOpen] = useState(false); const [vers, setVers] = useState("");
  useEffect(() => { const o = (e) => { setVers(e.detail || ""); setOpen(true); }; window.addEventListener("nx-securite", o); return () => window.removeEventListener("nx-securite", o); }, []);
  useEffect(() => { if (!open) return undefined; const k = (e) => e.key === "Escape" && setOpen(false); window.addEventListener("keydown", k); document.body.classList.add("nx-sec-open"); return () => { window.removeEventListener("keydown", k); document.body.classList.remove("nx-sec-open"); }; }, [open]);
  if (!open || !realAdmin) return null;
  return createPortal(
    <div className="nx-sec-ov at-root" role="dialog" aria-modal="true" aria-label="Sécurité" data-testid="securite-overlay">
      <Suspense fallback={<p className="nx-sec-wait mono">SAYURI ARRIVE…</p>}><SecuriteView vers={vers} onClose={() => setOpen(false)} /></Suspense>
    </div>, document.body);
}
