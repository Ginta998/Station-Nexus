import { useParams } from "react-router-dom";
import BetaPage from "@/components/atelier/ManuscritBeta";
import { betaRead, betaPost } from "@/lib/api";

// La bêta-lecture d'un manuscrit, pour un lecteur invité : son lien privé, rien d'autre de la Station
export default function BetaRoute() {
  const { token } = useParams();
  return <BetaPage token={token} load={betaRead} send={betaPost} />;
}
