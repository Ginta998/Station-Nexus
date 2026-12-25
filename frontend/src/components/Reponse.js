// La ligne d'attente (une seule, tout en haut) et le témoin d'une page qui se charge. Voir lib/reponse.js.
import { useEffect, useState } from "react";
import { attendre, surAttente } from "@/lib/reponse";
import "./reponse.css";

export const Attente = () => { useEffect(() => attendre(), []); return null; };
export default function Reponse() {
  const [v, setV] = useState(false);
  useEffect(() => { let t = 0; const off = surAttente((a) => { clearTimeout(t); t = setTimeout(() => setV(a), a ? 280 : 120); }); return () => { clearTimeout(t); off(); }; }, []);
  return v ? <div className="nx-attente" role="status" aria-label="La Station répond" data-testid="nx-attente"><i /></div> : null;
}
