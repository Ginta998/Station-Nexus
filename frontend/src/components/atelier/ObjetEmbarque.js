import { useMemo } from "react";
import { useAtelier } from "@/lib/atelier";
import { useAtelierStore, BookAtelier } from "@/components/atelier/Manuscrit";
import { Attente } from "@/components/Reponse";
import { useCouche } from "@/lib/couches";

// L'objet d'une œuvre écrite (reliure, couverture, papier, codex), ouvert directement depuis la page de l'œuvre :
// l'atelier du livre du Manuscrit, par-dessus elle. Enregistrer ou fermer y ramène. (Un seul maître : le Manuscrit.)
export default function ObjetEmbarque({ msId, onClose }) {
  const at0 = useAtelier();
  const at = useMemo(() => ({ ...at0, items: at0.allItems || at0.items }), [at0]);
  const store = useAtelierStore(at);
  const ms = store.list.find((m) => m.id === msId);
  useCouche(true, () => onClose());
  if (!ms) return <Attente />; // le Manuscrit arrive : on le montre
  return <BookAtelier store={store} ms={ms} onClose={onClose} onDone={onClose} />;
}
