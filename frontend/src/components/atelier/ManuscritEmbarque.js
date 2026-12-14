import { useMemo } from "react";
import { useAtelier } from "@/lib/atelier";
import { useAtelierStore, ManuscritStudio } from "@/components/atelier/Manuscrit";
import { PublishHost } from "@/components/atelier/StationLink";

// Le Manuscrit ouvert depuis la page d'une œuvre (sur la Station comme dans l'Atelier) : par-dessus elle, sur le bon chapitre.
// Pas d'étagère, pas de splash, pas de changement de page ; « Retour » ramène à la page de l'œuvre.
// hote : sur la Station, la fenêtre « Publier » n'existe pas encore (dans l'Atelier, elle est déjà là)
export default function ManuscritEmbarque({ msId, ch = null, onClose, hote = true }) {
  const at0 = useAtelier();
  // tous les manuscrits, quel que soit l'univers ouvert dans l'Atelier (sinon celui de l'œuvre peut manquer)
  const at = useMemo(() => ({ ...at0, items: at0.allItems || at0.items }), [at0]);
  const store = useAtelierStore(at);
  if (!store.list.some((m) => m.id === msId)) return null; // le temps que l'Atelier arrive
  return <>{hote && <PublishHost at={at} />}<ManuscritStudio store={store} startId={msId} startCh={ch} onExit={onClose} /></>;
}
