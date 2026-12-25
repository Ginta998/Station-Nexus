// Les deux battants d'une porte, avec la lumière derrière : les mêmes en grand, en petit, et dans l'éditeur.
import { logoPorte, styleLieu } from "./lieu";
export default function Battants({ s }) {
  const d = s.deco || {}, l = logoPorte(s), t = d.signe || (s.embleme || s.artiste || s.nom || "N")[0];
  const plaque = d.plaque === "rien" ? null : d.plaque === "image" && l ? <span className="pte-plaque im"><span style={{ backgroundImage: `url(${JSON.stringify(l)})` }} /></span> : <span className="pte-plaque" style={{ "--c": t.length }}>{t}</span>;
  return <><span className="pte-lum" aria-hidden="true" />{["g", "d"].map((c) => <span key={c} className={"pte-b " + c} aria-hidden="true"><span className="pte-f" style={styleLieu(s)}><i />{plaque}</span></span>)}<span className="pte-sol" aria-hidden="true" /></>;
}
