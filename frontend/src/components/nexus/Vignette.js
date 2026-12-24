import { useQuery } from "@tanstack/react-query";
import { getSettings } from "@/lib/api";
import { Face } from "@/components/atelier/AlexCore";
import "@/components/nexus/sorties.css";

// Objets ou cartes (Paramètres › Apparence). 24 déc. (Brichel) : « si la personne veut carte, elle veut carte partout ».
export const enCartes = (s) => ((s?.demarrage || {}).etageres || s?.etageres) === "cartes";
export function useCartes() { const { data } = useQuery({ queryKey: ["settings"], queryFn: getSettings, staleTime: 60000 }); return enCartes(data); }
export const Carte = ({ b, cover }) => <span className={"vg" + (cover ? "" : " nu")} aria-hidden="true">{cover ? <img src={cover} alt="" loading="lazy" draggable={false} /> : <b>{b.emblem || (b.title || "?")[0]}</b>}</span>;
// l'œuvre en petit : son objet, ou son affiche ; la taille vient de --z, comme pour l'objet
export default function Vignette({ b, cover, upcoming }) { return useCartes() ? <Carte b={b} cover={cover} /> : <Face b={b} cover={cover} upcoming={upcoming} />; }
