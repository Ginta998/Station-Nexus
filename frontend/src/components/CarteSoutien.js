import { useRef } from "react";
import { StationMark } from "@/components/StationLogo";
import TamponBunny from "@/components/TamponBunny";
import "@/pages/carteSoutien.css";
// Une fois : un coupon, avec un talon qui se déchire au moment de donner. Il se fabrique sur la page Soutenir, il se garde dans Ma collection.
// Bunny est tamponné dessus : plus le geste est grand, plus il est content.
const humeur = (m) => (m >= 20 ? "etoiles" : m >= 10 ? "rieur" : m >= 5 ? "sourire" : "doux");
const Fond = ({ d }) => <span className={"cp-f" + (d ? " d" : "")} aria-hidden="true"><i /></span>;
export function Coupon({ station, kanji, montant, nom, dechire, garde, annee, children }) {
  return <div className={"cp" + (dechire ? " dechire" : "") + (garde ? " garde" : "")} data-testid="coupon">
    <div className="cp-g"><Fond /><span className="cp-kj" aria-hidden="true">{kanji}</span><TamponBunny mot="Merci" expr={dechire ? "etoiles" : humeur(montant)} /><div><small>Pour</small><b>{station}</b></div><div>{children}<small>{nom ? `De ${nom}` : ""}</small></div></div>
    <div className="cp-d"><Fond d /><small>Une fois</small><strong className={montant > 99 ? "g" : ""}>{montant || 0}€</strong><small>{annee || new Date().getFullYear()}</small></div></div>;
}
// Chaque mois : une carte de membre d'un seul tenant, holographique. Le reflet suit le doigt ou la souris ; sans eux, il glisse tout seul.
export function CarteMembre({ station, kanji, palier, prix, nom, pied, onClick }) {
  const r = useRef(null);
  const suit = (e) => { const c = r.current, b = c.getBoundingClientRect(); const x = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), y = Math.min(1, Math.max(0, (e.clientY - b.top) / b.height)); c.classList.add("suivi"); c.style.setProperty("--x", x); c.style.setProperty("--y", y); };
  const fin = () => { const c = r.current; c.classList.remove("suivi"); c.style.removeProperty("--x"); c.style.removeProperty("--y"); };
  const T = onClick ? "button" : "div";
  return <T ref={r} className="cm" onPointerMove={suit} onPointerLeave={fin} onPointerUp={fin} onPointerCancel={fin} onClick={onClick} data-testid="carte-membre">
    <span className="cm-foil" aria-hidden="true" /><span className="cm-kj" aria-hidden="true">{kanji}</span><span className="cm-lum" aria-hidden="true" />
    <span className="cm-bn" aria-hidden="true"><StationMark expr="doux" wink={false} tex="pinceau" /></span>
    <span className="cm-h"><b>{station}</b><small>{palier}</small></span>
    <span className="cm-b"><span><b>{nom}</b><small>{pied || `${prix} € par mois`}</small></span></span></T>;
}
