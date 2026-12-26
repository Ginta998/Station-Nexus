// La carte de soutien : la même quand elle se fabrique (page Soutenir) et quand elle est gardée (Ma collection)
import "@/pages/soutien.css";
export default function CarteSoutien({ station, kanji, montant, mois, nom, children }) {
  return <div className="st-carte" data-testid="carte-soutien"><span className="st-kj" aria-hidden="true">{kanji}</span>
    <div className="st-g"><div><small>Pour</small><b>{station}</b></div><div>{children}<small>{nom ? `De ${nom}` : ""}</small></div></div>
    <div className="st-d"><small>{mois ? "Chaque mois" : "Une fois"}</small><strong className={montant > 99 ? "g" : ""}>{montant || 0}€</strong><small>{new Date().getFullYear()}</small></div><i className="st-holo" aria-hidden="true" /></div>;
}
