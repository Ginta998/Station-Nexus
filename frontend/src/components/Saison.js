import { eco } from "@/lib/eco";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getSettings, updateSettings } from "@/lib/api";

// 19 déc. (Brichel : « j'ai désactivé le décor de saison, en visiteur il est revenu ») : le choix de l'artiste vaut pour toute sa Station
// (gardé dans les réglages de la Station) ; chacun peut encore le couper pour lui seul.
export async function poserSaisons(on, admin) {
  try { localStorage.setItem("sx_saisons", on ? "on" : "off"); } catch (_) { /* rien */ }
  window.dispatchEvent(new Event("nx-saison"));
  if (!admin) return;
  try { const st = await getSettings(); if (st) await updateSettings({ ...st, demarrage: { ...(st.demarrage || {}), saisons: on ? "on" : "off" } }); window.dispatchEvent(new Event("nx-saison")); } catch (_) { /* rien */ }
}

// Les décors de saison, façon saisons de jeu : un voile léger par-dessus la Station, quelques jours par an.
// Noël (du 15 au 30 décembre : une guirlande de boules en haut, un léger givre aux bords, la neige), le nouvel an (31 décembre – 2 janvier : une bannière « Bonne année », des confettis), brume orangée et lucioles (Halloween, du 25 octobre au 1er novembre), pétales (Pâques et printemps : 20 mars – 10 avril).
// On les coupe dans Paramètres › Équipe ; la tour (Nouveautés) peut en forcer une pour l'essayer (sessionStorage nx-saison).
const md = () => { const d = new Date(); return String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const dans = (a, b) => { const x = md(); return a <= b ? x >= a && x <= b : x >= a || x <= b; };
export function saisonDuJour() {
  try { const f = sessionStorage.getItem("nx-saison"); if (f) return f === "aucune" ? null : f; } catch (_) { /* rien */ }
  if (dans("12-31", "01-02")) return "nouvel_an";
  if (dans("12-15", "12-30")) return "neige";
  if (dans("10-25", "11-01")) return "halloween";
  if (dans("03-20", "04-10")) return "petales";
  return null;
}
const N = { neige: 46, halloween: 18, petales: 24, nouvel_an: 30 };
export default function Saison() {
  const { pathname } = useLocation(); const [s, setS] = useState(saisonDuJour);
  const [, setTick] = useState(0);
  // couper (ou remettre) les décors dans Paramètres : la page se redessine tout de suite (avant, il fallait changer de page)
  useEffect(() => { const f = () => { setS(saisonDuJour()); setTick((t) => t + 1); }; window.addEventListener("nx-saison", f); window.addEventListener("storage", f); return () => { window.removeEventListener("nx-saison", f); window.removeEventListener("storage", f); }; }, []);
  const { data: reglages, refetch } = useQuery({ queryKey: ["site-settings"], queryFn: getSettings, staleTime: 60000 });
  useEffect(() => { const f = () => refetch(); window.addEventListener("nx-saison", f); return () => window.removeEventListener("nx-saison", f); }, [refetch]);
  let off = false; try { off = reglages?.demarrage?.saisons === "off" || eco() || localStorage.getItem("sx_saisons") === "off" || window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (_) { /* rien */ }
  // 19 déc. (Brichel) : les décors de saison ne servent plus que pour le Marketplace ; les Stations n'en ont plus
  const sans = !s || off || !pathname.startsWith("/marketplace");
  try { document.documentElement.classList.toggle("sx-guirlande", !sans && s === "neige"); } catch (_) { /* rien */ }
  if (sans) return null;
  const mkt = pathname.startsWith("/marketplace"); // le Marketplace aussi fête les saisons (par-dessus son cadre)
  return (
    <div className={"saison saison-" + s + (mkt ? " saison-mkt" : "")} aria-hidden="true" data-testid="saison">
      {s === "neige" && <><div className="saison-givre" /><svg className="saison-guirlande" viewBox="0 0 1200 90" preserveAspectRatio="none">
        <path d="M0 8 Q 75 46 150 8 T 300 8 T 450 8 T 600 8 T 750 8 T 900 8 T 1050 8 T 1200 8" fill="none" stroke="#2f6b3a" strokeWidth="7" strokeLinecap="round" />
        <path d="M0 8 Q 75 46 150 8 T 300 8 T 450 8 T 600 8 T 750 8 T 900 8 T 1050 8 T 1200 8" fill="none" stroke="#e8d27a" strokeWidth="1.5" strokeDasharray="2 9" />
        {Array.from({ length: 8 }, (_, i) => { const x = 75 + i * 150; const c = ["#d42b1e", "#e8c24a", "#3b6fe0", "#e8e8e8"][i % 4]; return <g key={i} className="saison-boule" style={{ "--b": `${(i % 3) * 0.6}s` }}><line x1={x} y1="26" x2={x} y2={46 + (i % 2) * 14} stroke="#999" strokeWidth="1" /><circle cx={x} cy={56 + (i % 2) * 14} r="10" fill={c} /><circle cx={x - 3} cy={53 + (i % 2) * 14} r="3" fill="rgba(255,255,255,.7)" /></g>; })}
      </svg></>}
      {s === "halloween" && <><svg className="saison-toile g" viewBox="0 0 200 200"><g fill="none" stroke="rgba(50,50,50,.7)" strokeWidth="1.2"><path d="M0 0 L200 0 M0 0 L0 200 M0 0 L190 90 M0 0 L120 170 M0 0 L60 195" /><path d="M0 40 Q 18 28 38 18 Q 30 8 40 0 M0 80 Q 36 60 72 38 Q 62 18 80 0 M0 125 Q 54 96 106 60 Q 96 28 120 0 M0 170 Q 72 132 140 86 Q 130 40 160 0" /></g><line x1="120" y1="0" x2="120" y2="70" stroke="rgba(50,50,50,.6)" /><circle cx="120" cy="76" r="6" fill="#111" /></svg><svg className="saison-toile d" viewBox="0 0 200 200"><g fill="none" stroke="rgba(50,50,50,.65)" strokeWidth="1.2"><path d="M0 0 L200 0 M0 0 L0 200 M0 0 L190 90 M0 0 L120 170 M0 0 L60 195" /><path d="M0 40 Q 18 28 38 18 Q 30 8 40 0 M0 80 Q 36 60 72 38 Q 62 18 80 0 M0 125 Q 54 96 106 60 Q 96 28 120 0" /></g></svg></>}
      {s === "nouvel_an" && <div className="saison-banniere"><span>Bonne année {(new Date().getMonth() === 11 ? new Date().getFullYear() + 1 : new Date().getFullYear())}</span></div>}
      {Array.from({ length: N[s] }, (_, i) => <i key={i} style={{ "--x": `${(i * 37) % 100}%`, "--d": `${8 + ((i * 7) % 9)}s`, "--t": `${-((i * 13) % 17)}s`, "--s": `${0.5 + ((i * 11) % 10) / 10}`, "--c": ["#e2453a", "#e8c24a", "#3b6fe0", "#2bb3a3", "#f1ebe0"][i % 5] }} />)}
    </div>
  );
}
