import { useRef } from "react";
import { StationMark } from "@/components/StationLogo";
import TamponBunny from "@/components/TamponBunny";
import { prixDit } from "@/lib/soutien";
import "@/pages/carteSoutien.css";
// Une fois : un coupon, avec un talon qui se déchire au moment de donner. Il se fabrique sur la page Soutenir, il se garde dans Ma collection.
// Bunny est tamponné dessus : plus le geste est grand, plus il est content.
const humeur = (m) => (m >= 20 ? "etoiles" : m >= 10 ? "rieur" : m >= 5 ? "sourire" : "doux");
const Fond = ({ d }) => <span className={"cpn-f" + (d ? " d" : "")} aria-hidden="true"><i /></span>;
export function Coupon({ station, kanji, montant, nom, mot, invite, dechire, garde, date }) {
  return <div className={"cpn" + (dechire ? " dechire" : "") + (garde ? " garde" : "")} data-testid="coupon">
    <div className="cpn-g"><Fond /><span className="cpn-kj" aria-hidden="true">{kanji}</span><TamponBunny haut="Merci" bas={date || "Station Nexus"} corps={11} expr={dechire ? "etoiles" : humeur(montant)} /><div><small>Pour</small><b>{station}</b></div><div>{(mot || invite) && <span className={"stn-mot" + (mot ? "" : " v") + ((mot || "").length > 36 ? " l" : "")}>{mot || invite}</span>}<small>{nom ? `De ${nom}` : ""}</small></div></div>
    <div className="cpn-d"><Fond d /><small>Une fois</small><strong className={montant > 99 ? "g" : ""}>{montant || 0}<em>€</em></strong><small>{new Date().getFullYear()}</small></div></div>;
}
// Chaque mois : une carte de membre d'un seul tenant. L'image du palier est gravée dans sa couleur ; le reflet suit le doigt ou la souris, et glisse tout seul sans eux.
export function CarteMembre({ station, kanji, palier, prix, nom, pied, image, couleur, eteinte, onClick, testid = "carte-membre" }) {
  const r = useRef(null);
  const suit = (e) => { const c = r.current, b = c.getBoundingClientRect(); const x = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), y = Math.min(1, Math.max(0, (e.clientY - b.top) / b.height)); c.classList.add("suivi"); c.style.setProperty("--x", x); c.style.setProperty("--y", y); };
  const fin = () => { const c = r.current; c.classList.remove("suivi"); c.style.removeProperty("--x"); c.style.removeProperty("--y"); };
  const T = onClick ? "button" : "div";
  return <T ref={r} type={onClick ? "button" : undefined} className={"crt" + (eteinte ? " eteinte" : "")} style={couleur ? { "--brand": couleur } : undefined} onPointerMove={suit} onPointerLeave={fin} onPointerUp={fin} onPointerCancel={fin} onClick={onClick} data-testid={testid}>
    {image && <><span className="crt-img" style={{ backgroundImage: `url("${image}")` }} aria-hidden="true" /><span className="crt-teinte" aria-hidden="true" /></>}
    <span className="crt-foil" aria-hidden="true" />{!image && <span className="crt-kj" aria-hidden="true">{kanji}</span>}<span className="crt-lum" aria-hidden="true" />
    <span className="crt-bn" aria-hidden="true"><StationMark expr="doux" wink={false} tex="pinceau" /></span>
    <span className="crt-h"><b>{station}</b><small>{palier}</small></span>
    <span className="crt-b"><b>{nom}</b><small>{pied || `${prixDit(prix)} par mois`}</small></span></T>;
}
