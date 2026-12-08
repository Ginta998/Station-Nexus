import { faceUrl } from "@/data/equipe";
import Visage from "@/components/equipe/Visage";
import { useEffect, useState } from "react";
import { SALON_PAGES, pageOn, pageLabel, menuOps } from "@/components/atelier/groups";

// Un module installé depuis le Nexus Shop : à la première ouverture de l'Atelier qui suit, Rei dit qu'elle l'a installé et vérifié,
// et propose de l'essayer (sa bulle s'ouvre au-dessus de son icône, en bas à droite).
export const MODULES = {
  carnet: { n: "Carnet", page: "carnet", text: "Six carnets modèles t'attendent pour voir ce qu'on peut en faire.", try: "On l'essaie ?" },
  pen: { n: "Manuscrit", page: "manuscrit", text: "Ton livre ou ton scénario s'écrit directement à son vrai format.", try: "On l'essaie ?" },
};
const KEY = "nx-at-mods-seen";
const seen = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (_) { return []; } };
const mark = (id) => { try { localStorage.setItem(KEY, JSON.stringify([...new Set([...seen(), id])])); } catch (_) { /* rien */ } };

// Le Salon n'est qu'un rangement : quand plusieurs modules de détente sont installés chacun à sa place,
// Bunny propose une fois de les réunir (un onglet chacun). On peut toujours les séparer ensuite (menu de l'Atelier).
const SALON_ASKED = "nx-at-salon-asked";
const salonPages = (menu, modules) => {
  const on = SALON_PAGES.filter((p) => pageOn(p, modules)); if (on.length < 2 || !menu) return null;
  if (menu.entries.some((e) => on.filter((p) => e.pages.includes(p)).length > 1)) return null; // déjà regroupés, à sa façon
  try { if (localStorage.getItem(SALON_ASKED)) return null; } catch (_) { /* rien */ }
  return on;
};
export default function ModuleArrival({ modules = [], go, menu, saveMenu }) {
  const [id, setId] = useState(null);
  useEffect(() => { const t = setTimeout(() => { const m = modules.find((x) => MODULES[x] && !seen().includes(x)); setId(m || (salonPages(menu, modules) ? "@salon" : null)); }, 1200); return () => clearTimeout(t); }, [modules.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!id) return null;
  if (id === "@salon") {
    const pages = salonPages(menu, modules) || [];
    const done = (yes) => { try { localStorage.setItem(SALON_ASKED, "1"); } catch (_) { /* rien */ } setId(null); if (yes && pages.length > 1) saveMenu?.(menuOps.salon(menu, pages)); };
    return (
      <div className="at-arrive" role="status" data-testid="salon-offer">
        <div className="cb-bubble cb-greet">
          <p className="cb-name"><span><img className="eq-mini" src={faceUrl("rei", "sourire")} alt="" draggable="false" />REI · INGÉNIEURE DE BORD</span><i>UNE IDÉE</i></p>
          <p className="cb-text cb-say">Tu as {pages.map(pageLabel).join(", ").replace(/, ([^,]*)$/, " et $1")}. Je peux les ranger ensemble dans un <b>Salon</b>, un onglet chacun. Tu pourras toujours les séparer.</p>
          <div className="cb-actions">
            <button className="cb-next" onClick={() => done(true)} data-testid="salon-offer-yes">Ranger dans un Salon</button>
            <button className="cb-mute" onClick={() => done(false)} data-testid="salon-offer-no">Les garder séparés</button>
          </div>
        </div>
      </div>
    );
  }
  const M = MODULES[id];
  const close = (open) => { mark(id); setId(open ? null : salonPages(menu, modules) ? "@salon" : null); if (open) go({ name: M.page }); };
  return (
    <div className="at-arrive" role="status" data-testid="module-arrival">
      <div className="cb-bubble cb-greet">
        <p className="cb-name"><span><span className="eq-mini rei-live"><Visage who="rei" expr="heureuse" /></span>REI · INGÉNIEURE DE BORD</span><i>ARTEFACT INSTALLÉ</i></p>
        <p className="cb-text cb-say"><i className="eq-act">range sa clé à molette</i> C'est installé : <b>{M.n}</b>. J'ai tout vérifié, ça tourne. {M.text}</p>
        <div className="cb-actions">
          <button className="cb-next" onClick={() => close(true)} data-testid="module-arrival-open">{M.try}</button>
          <button className="cb-mute" onClick={() => close(false)}>Plus tard</button>
        </div>
      </div>
    </div>
  );
}
