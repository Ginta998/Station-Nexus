// L'attente d'une page : rien ne s'affiche à moitié. Le pied de page et l'écran d'ouverture attendent avec elle (index.css, App.js).
export default function Attente() { return <div className="route-loading" role="status" aria-label="Chargement"><span /></div>; }
