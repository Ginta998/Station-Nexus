import { useEffect, useState } from "react";
import { KEY_SOUNDS, clavierPerso, setClavierPerso, keySound } from "@/lib/themeStore";
import { prechargerClavier } from "@/lib/sound";

// Le son du clavier, au choix de chacun (gardé dans ce navigateur) : « Comme le thème », ou un clavier précis.
// Lavender et Cozy Candy sont de vrais claviers enregistrés ; les thèmes Cozy jouent Lavender d'eux-mêmes.
export default function ClavierChoix({ compact = false }) {
  const [v, setV] = useState(clavierPerso);
  useEffect(() => { const f = () => setV(clavierPerso()); window.addEventListener("nx-clavier", f); return () => window.removeEventListener("nx-clavier", f); }, []);
  const choisir = (k) => { setClavierPerso(k); setV(k); if (k === "lavender" || k === "cozy-candy") prechargerClavier(k); setTimeout(() => keySound(k || "doux", 0.6, false, "a"), k === "lavender" || k === "cozy-candy" ? 500 : 0); };
  return (
    <div className={"clv" + (compact ? " compact" : "")} data-testid="clavier-choix">
      <button className={!v ? "on" : ""} onClick={() => choisir("")}>Comme le thème</button>
      {KEY_SOUNDS.map(([k, l]) => <button key={k} className={v === k ? "on" : ""} onClick={() => choisir(k)} data-testid={`clavier-${k}`}>{l.replace(" (enregistré)", "")}{/enregistré/.test(l) && <small>enregistré</small>}</button>)}
    </div>
  );
}
