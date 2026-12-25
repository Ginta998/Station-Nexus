import { useNavigate } from "react-router-dom";
import { IoArrowBack } from "react-icons/io5";
import VoyagePage from "@/components/voyage/VoyagePage";

// Le Voyage, depuis le menu de la Station : la même page que dans le dock de l'Atelier.
export default function Voyage() {
  const nav = useNavigate();
  return <main className="vo-page"><button type="button" className="vo-ret" onClick={() => nav("/")} aria-label="Revenir à la Station"><IoArrowBack size={20} aria-hidden="true" />Station</button><VoyagePage /></main>;
}
