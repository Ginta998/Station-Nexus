import { useEffect, useRef, useState } from "react";

// un chiffre qui défile jusqu'à sa valeur (0,9 s), une seule fois ; immobile si l'appareil demande moins de mouvement
export default function Compte({ v, fmt = (n) => Math.round(n).toLocaleString("fr-FR"), ms = 900 }) {
  const [n, setN] = useState(0); const fait = useRef(false);
  useEffect(() => {
    if (typeof v !== "number" || Number.isNaN(v)) return undefined;
    let calme = false; try { calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (_) { /* rien */ }
    if (calme || fait.current) { setN(v); return undefined; }
    fait.current = true; let raf; const t0 = performance.now();
    const pas = (t) => { const k = Math.min(1, (t - t0) / ms); setN(v * (1 - Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(pas); };
    raf = requestAnimationFrame(pas); return () => cancelAnimationFrame(raf);
  }, [v, ms]);
  if (typeof v !== "number") return v ?? null;
  return <>{fmt(n)}</>;
}
