// Changer le thème de la Station (1er janv. 2027, Brichel : « tu peux passer 30 minutes à faire chaque bloc, tu changes de thème et tout s'envole ») :
// l'artiste choisit s'il garde sa page ou prend celle du thème. Un visiteur, lui, ne change que l'ambiance, sans qu'on lui demande rien.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getSettings, updateSettings } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import { useThemeState } from "@/lib/themeStore";
import { sourcePage } from "@/lib/blocs";
import { depuisLeTheme, garderMaPage, revenirAMaPage } from "@/lib/accueil";
import DeuxPages from "@/components/nexus/PageMini";
import { IoClose } from "react-icons/io5";
import "@/components/nexus/choixPage.css";

export const mettreALaStation = (k, nom) => window.dispatchEvent(new CustomEvent("nx-theme-station", { detail: { k, nom } }));
export default function ChoixPage() {
  const [q, setQ] = useState(null), [att, setAtt] = useState(false), { theme, setTheme, sfx, isAdmin } = useApp(), s = useThemeState(), qc = useQueryClient();
  useEffect(() => { const f = (e) => setQ(e.detail); window.addEventListener("nx-theme-station", f); return () => window.removeEventListener("nx-theme-station", f); }, []);
  useEffect(() => { if (!q) return undefined; const f = (e) => { if (e.key === "Escape") { e.preventDefault(); setQ(null); } }; window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); }, [q]);
  if (!q || !isAdmin) return null;
  const va = async (garde) => {
    setAtt(true);
    try {
      const st = await getSettings(), cle = st.default_theme || theme, look = sourcePage({ ...s, draft: null }, theme, st.default_theme || "");
      await updateSettings({ ...st, default_theme: q.k });
      if (garde) garderMaPage(look, cle); else depuisLeTheme(look, cle);
      await qc.invalidateQueries({ queryKey: ["settings"] }); setTheme(q.k); sfx?.("select"); setQ(null);
      if (garde) toast.success(`« ${q.nom} » est le thème de ta Station. Ta page n'a pas bougé.`);
      else toast.success(`« ${q.nom} » est le thème de ta Station, avec sa page.`, { duration: 12000, action: { label: "Revenir à la mienne", onClick: revenirAMaPage } });
    } catch (_) { toast.error("Le thème n'a pas pu être changé. Vérifie ta connexion."); }
    setAtt(false);
  };
  return createPortal(<div className="chp" role="dialog" aria-modal="true" aria-labelledby="chp-t" onClick={(e) => e.target === e.currentTarget && setQ(null)} data-testid="choix-page">
    <div><button type="button" className="chp-x" onClick={() => setQ(null)} aria-label="Ne rien changer"><IoClose size={22} /></button>
      <small>« {q.nom} » sur ta Station</small><h2 id="chp-t">Et ta page ?</h2>
      <DeuxPages k={q.k} theme={theme} s={s}>{([mienne, sienne]) => <div className="chp-d"><button type="button" disabled={att} onClick={() => va(true)} data-testid="choix-garder" autoFocus>{mienne}<b>Garder ma page</b><span>Rien ne bouge, seul le style change.</span></button>
      <button type="button" disabled={att} onClick={() => va(false)} data-testid="choix-theme">{sienne}<b>Prendre celle du thème</b><span>La tienne est mise de côté, tu peux y revenir.</span></button></div>}</DeuxPages></div></div>, document.body);
}
