import { eco, setEco } from "@/lib/eco";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { getSettings, updateSettings } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import { playVoix } from "@/lib/sound";
import { EQUIPE } from "@/data/equipe";
import Visage from "@/components/equipe/Visage";
import "@/components/equipe/equipe.css";

// Paramètres › Équipe : qui fait quoi, et la possibilité de la faire taire (pour soi, ou pour tous si on est le créateur).
const ORDRE = ["ines", "rei", "elise", "mina", "sayuri"];
const OU = { ines: "Dans la Station, sur chaque œuvre", rei: "Dans l'Atelier", elise: "Au Nexus Shop", mina: "Au Marketplace", sayuri: "À la sécurité, partout" };
export default function EquipeReglages() {
  const { isAdmin } = useApp();
  const { data: settings, refetch } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const [hidden, setHidden] = useState(() => { try { return localStorage.getItem("sx_cb_hidden") === "1"; } catch (_) { return false; } });
  const setPref = (v) => { try { localStorage.setItem("sx_cb_hidden", v ? "1" : "0"); } catch (_) { /* rien */ } setHidden(v); window.dispatchEvent(new Event("sx-cb-pref")); };
  const [voix, setVoixV] = useState(() => { try { const v = localStorage.getItem("sx_voix"); return v == null ? 1 : +v; } catch (_) { return 1; } });
  const setVoix = (v) => { try { localStorage.setItem("sx_voix", String(v)); } catch (_) { /* rien */ } setVoixV(v); playVoix("rei", "heureuse"); };
  const [ecoV, setEcoV] = useState(() => (eco() ? "on" : "off"));
  const [saisons, setSaisonsV] = useState(() => { try { return localStorage.getItem("sx_saisons") || "on"; } catch (_) { return "on"; } });
  const setSaisons = (v) => { try { localStorage.setItem("sx_saisons", v); } catch (_) { /* rien */ } setSaisonsV(v); window.dispatchEvent(new Event("nx-saison")); };
  const [auto, setAutoV] = useState(() => { try { return localStorage.getItem("sx_eq_auto") || "on"; } catch (_) { return "on"; } });
  const setAuto = (v) => { try { localStorage.setItem("sx_eq_auto", v); } catch (_) { /* rien */ } setAutoV(v); };
  const [inc, setIncV] = useState(() => { try { return localStorage.getItem("sx_incursions") || "on"; } catch (_) { return "on"; } });
  const setInc = (v) => { try { localStorage.setItem("sx_incursions", v); } catch (_) { /* rien */ } setIncV(v); window.dispatchEvent(new Event("nx-incursion")); };
  const on = settings ? settings.cosmic_bunny_enabled !== false : true;
  const setGlobal = async (v) => { await updateSettings({ ...settings, cosmic_bunny_enabled: v }); refetch(); toast.success(v ? "L'Équipe accueille de nouveau tes visiteurs" : "L'Équipe ne s'affiche plus pour tes visiteurs"); };
  return (
    <div className="eqr" data-testid="equipe-reglages">
      <p className="eqr-intro">Cinq personnes, chacune son domaine. Elles parlent sans IA : tout ce qu'elles disent a été écrit pour la Station, et suit ce qui s'y passe vraiment.</p>
      <div className="eqr-grid">
        {ORDRE.map((id) => { const m = EQUIPE[id]; return (
          <div key={id} className="eqr-card" style={{ "--eq": m.couleur }}>
            <span className="eq-face eqr-face"><Visage who={id} expr="sourire" /></span>
            <div><b>{m.nom}</b><small>{m.role}</small><p>{OU[id]}</p></div>
          </div>); })}
      </div>
      <label className="eqr-row"><span>Afficher l'Équipe <small>Son icône reste en bas de l'écran ; on la touche pour lui parler.</small></span>
        <input type="checkbox" checked={!hidden} onChange={(e) => setPref(!e.target.checked)} data-testid="eqr-show" /></label>
      <label className="eqr-row"><span>Leur voix <small>Un petit son doux pendant qu'elles parlent, et quand elles sont surprises ou contentes. Suit le volume de la Station.</small></span>
        <select value={String(voix)} onChange={(e) => setVoix(+e.target.value)} data-testid="eqr-voix"><option value="0">Coupée</option><option value="0.6">Discrète</option><option value="1">Normale</option><option value="1.4">Plus présente</option></select></label>
      <label className="eqr-row"><span>Les Effaceurs du Black Gate <small>Les antagonistes de la Station : leurs incursions (la couleur s'en va, la musique se retourne), leurs passages et leurs questions. Pour l'artiste comme pour le public. Tu peux garder l'histoire sans leurs visages, ou tout couper.</small></span>
        <select value={inc} onChange={(e) => setInc(e.target.value)} data-testid="eqr-incursions"><option value="on">Ils viennent</option><option value="sans_visage">Ils viennent, sans leurs visages</option><option value="off">Jamais</option></select></label>
      <label className="eqr-row"><span>Elles parlent d'elles-mêmes <small>Le bonjour à l'arrivée, les annonces (une sortie, un module installé), Mina au Marketplace, Élise au Nexus Shop. Coupé, leur bulle ne s'ouvre que si tu touches leur portrait.</small></span>
        <select value={auto} onChange={(e) => setAuto(e.target.value)} data-testid="eqr-auto"><option value="on">Oui</option><option value="off">Seulement quand je les appelle</option></select></label>
      <label className="eqr-row"><span>Les fêtes et les saisons <small>Noël, le nouvel an, Halloween, les anniversaires de l'Équipe : des scènes une fois par an, et un décor léger (neige, lucioles, pétales) quelques jours.</small></span>
        <select value={saisons} onChange={(e) => setSaisons(e.target.value)} data-testid="eqr-saisons"><option value="on">Oui</option><option value="off">Pas de décor de saison</option></select></label>
      <label className="eqr-row"><span>Le mode économe <small>Moins d'effets (curseur, particules, décor de saison, flous) pour un appareil qui peine. Les œuvres n'en souffrent pas.</small></span>
        <select value={ecoV} onChange={(e) => { setEcoV(e.target.value); setEco(e.target.value === "on"); }} data-testid="eqr-eco"><option value="off">Non</option><option value="on">Oui</option></select></label>
      {isAdmin && <label className="eqr-row"><span>L'Équipe pour mes visiteurs <small>Désactivée, elle n'apparaît plus pour personne sur ta Station.</small></span>
        <input type="checkbox" checked={on} onChange={(e) => setGlobal(e.target.checked)} data-testid="eqr-global" /></label>}
    </div>
  );
}
