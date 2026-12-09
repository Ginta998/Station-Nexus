import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { HoloDefs, Rei } from "@/components/voyage/terminal/Objets";
import Arrivees from "@/components/voyage/terminal/Arrivees";
import "@/components/atelier/codex.css";
import "@/components/voyage/terminal/terminal.css";

// L'artefact Voyage, côté hôte, dans l'Atelier : les mêmes Arrivées que dans le terminal (une seule page, de haut en bas).
export default function VoyageView() {
  const { data: dest = [] } = useQuery({ queryKey: ["vt-dest-atelier"], queryFn: () => api.get("/voyage/destinations").then((r) => r.data) });
  const [rei, setRei] = useState({ t: "Les Arrivées de ta Station : qui demande à venir, qui est chez toi.", e: "sourire" });
  return (
    <div className="vtm dans-atelier" data-testid="voyage-hote">
      <HoloDefs />
      <div className="row" style={{ justifyContent: "flex-end", marginBottom: 10 }}><Link className="btn ghost sm" to="/voyage">Ouvrir le terminal</Link></div>
      <Rei texte={rei.t} expr={rei.e} />
      <Arrivees ici={dest.find((s) => s.ici)} dire={(t, e = "sourire") => setRei({ t, e })} />
    </div>
  );
}
