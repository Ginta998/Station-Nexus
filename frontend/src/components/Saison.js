import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

// Les décors de saison, façon saisons de jeu : un voile léger par-dessus la Station, quelques jours par an.
// neige (du 15 décembre au 2 janvier), brume orangée et lucioles (Halloween, du 25 octobre au 1er novembre), pétales (Pâques et printemps : 20 mars – 10 avril).
// On les coupe dans Paramètres › Équipe ; la tour (Nouveautés) peut en forcer une pour l'essayer (sessionStorage nx-saison).
const md = () => { const d = new Date(); return String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const dans = (a, b) => { const x = md(); return a <= b ? x >= a && x <= b : x >= a || x <= b; };
export function saisonDuJour() {
  try { const f = sessionStorage.getItem("nx-saison"); if (f) return f === "aucune" ? null : f; } catch (_) { /* rien */ }
  if (dans("12-15", "01-02")) return "neige";
  if (dans("10-25", "11-01")) return "halloween";
  if (dans("03-20", "04-10")) return "petales";
  return null;
}
const N = { neige: 46, halloween: 18, petales: 24 };
export default function Saison() {
  const { pathname } = useLocation(); const [s, setS] = useState(saisonDuJour);
  useEffect(() => { const f = () => setS(saisonDuJour()); window.addEventListener("nx-saison", f); return () => window.removeEventListener("nx-saison", f); }, []);
  let off = false; try { off = localStorage.getItem("sx_saisons") === "off" || window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (_) { /* rien */ }
  if (!s || off || /^\/(tour|nexus-shop)/.test(pathname)) return null;
  return (
    <div className={"saison saison-" + s} aria-hidden="true" data-testid="saison">
      {Array.from({ length: N[s] }, (_, i) => <i key={i} style={{ "--x": `${(i * 37) % 100}%`, "--d": `${8 + ((i * 7) % 9)}s`, "--t": `${-((i * 13) % 17)}s`, "--s": `${0.5 + ((i * 11) % 10) / 10}` }} />)}
    </div>
  );
}
