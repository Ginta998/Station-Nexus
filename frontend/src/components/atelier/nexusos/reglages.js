import { useEffect, useState } from "react";

// Réglages de l'Atelier › Nexus OS : ton image (sinon le thème de la Station), la plaque, le dock, les sons, le bureau d'origine.
// Le démarrage de Nexus OS se choisit dans Réglages › Démarrage (entrée de l'Atelier).
const lireOs = () => { try { return JSON.parse(localStorage.getItem("nx-os-1") || "{}"); } catch (_) { return {}; } };
const poser = (d) => window.dispatchEvent(new CustomEvent("nx-os-set", { detail: d }));
export function NexusOSReglages() {
  const [S, setS] = useState(lireOs);
  useEffect(() => { const t = setInterval(() => setS(lireOs()), 800); return () => clearInterval(t); }, []);
  const set = (d) => { poser(d); setTimeout(() => setS(lireOs()), 60); };
  const Ch = ({ k, v, children }) => <button className={(S[k] ?? DEFS[k]) === v ? "on" : ""} onClick={() => set({ [k]: v })}>{children}</button>;
  return (
    <div className="nxos-reg" data-testid="nxos-reglages">
      <div className="row"><span>Le fond</span>{S.img ? <i className="img" style={{ backgroundImage: `url(${S.img})` }} /> : null}<button className={!S.img ? "on" : ""} onClick={() => set({ img: "", acc: "" })}>Le thème de la Station</button><button onClick={() => window.dispatchEvent(new Event("nx-os-image"))}>{S.img ? "Changer d'image" : "Ton image"}</button></div>
      <div className="row"><span>La plaque de verre</span><Ch k="plq" v>Visible</Ch><Ch k="plq" v={false}>Sans plaque</Ch></div>
      <div className="row"><span>La mise en page</span><Ch k="mise" v="bureau">Bureau</Ch><Ch k="mise" v="epure">Épurée</Ch><Ch k="mise" v="grille">Grille d'applis</Ch><Ch k="mise" v="studio">Studio</Ch></div>
      <div className="row"><span>La taille du dock</span><Ch k="dock" v="p">Petit</Ch><Ch k="dock" v="n">Normal</Ch><Ch k="dock" v="g">Grand</Ch></div>
      <div className="row"><span>La loupe du dock</span><Ch k="loupe" v>Oui</Ch><Ch k="loupe" v={false}>Non</Ch></div>
      <div className="row"><span>Les sons de Nexus OS</span><Ch k="sons" v>Oui</Ch><Ch k="sons" v={false}>Non</Ch></div>
      <div className="row"><span>Le bureau</span><button onClick={() => { if (window.confirm === undefined || true) set({ reset: true }); }}>Revenir au bureau d'origine</button></div>
    </div>
  );
}
const DEFS = { mise: "bureau", plq: true, dock: "n", loupe: true, sons: true };
