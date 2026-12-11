import { useAtelier } from "@/lib/atelier";
import { useAtelierStore, ManuscritStudio } from "@/components/atelier/Manuscrit";

// Le Manuscrit ouvert depuis la page d'une œuvre (sur la Station comme dans l'Atelier) : par-dessus elle, sur le bon chapitre.
// Pas d'étagère, pas de splash, pas de changement de page ; « Retour » ramène à la page de l'œuvre.
export default function ManuscritEmbarque({ msId, ch = null, onClose }) {
  const at = useAtelier();
  const store = useAtelierStore(at);
  if (!store.list.some((m) => m.id === msId)) return null; // le temps que l'Atelier arrive
  return <ManuscritStudio store={store} startId={msId} startCh={ch} onExit={onClose} />;
}
