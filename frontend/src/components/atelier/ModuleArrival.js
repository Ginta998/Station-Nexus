import { useEffect, useState } from "react";

// Un module installé depuis le Nexus Shop : à la première ouverture de l'Atelier qui suit, Bunny l'annonce une fois
// (sa bulle s'ouvre au-dessus du lapin de l'Atelier, en bas à droite).
export const MODULES = { carnet: { n: "Carnet", page: "carnet", text: "Ton Carnet est arrivé dans l'Atelier. Six carnets modèles t'attendent pour voir ce qu'on peut faire." } };
const KEY = "nx-at-mods-seen";
const seen = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (_) { return []; } };
const mark = (id) => { try { localStorage.setItem(KEY, JSON.stringify([...new Set([...seen(), id])])); } catch (_) { /* rien */ } };

export default function ModuleArrival({ modules = [], go }) {
  const [id, setId] = useState(null);
  useEffect(() => { const t = setTimeout(() => setId(modules.find((m) => MODULES[m] && !seen().includes(m)) || null), 1200); return () => clearTimeout(t); }, [modules.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!id) return null;
  const M = MODULES[id];
  const close = (open) => { mark(id); setId(null); if (open) go({ name: M.page }); };
  return (
    <div className="at-arrive" role="status" data-testid="module-arrival">
      <div className="cb-bubble cb-greet">
        <p className="cb-name"><span>COSMIC BUNNY</span><i>NOUVEL ARTEFACT</i></p>
        <p className="cb-text cb-say"><b>{M.n}</b> · {M.text}</p>
        <div className="cb-actions">
          <button className="cb-next" onClick={() => close(true)} data-testid="module-arrival-open">Ouvrir {M.n === "Carnet" ? "les Carnets" : M.n}</button>
          <button className="cb-mute" onClick={() => close(false)}>Plus tard</button>
        </div>
      </div>
    </div>
  );
}
