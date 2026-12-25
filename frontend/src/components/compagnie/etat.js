// Ce que la compagnie partage entre la bulle, le dock, les widgets, la page de visite et l'hôte global.
import { useMemo, useSyncExternalStore } from "react";
let E = { ouvert: false, plein: false, onglet: "gens", fil: null, choisi: "", lieux: [], neufs: 0, data: {}, photos: {}, equipe: "", regarde: false, voyage: false, inviter: false, page: null, video: false, chez: null, maPorte: false, livrer: null, envoi: null };
const F = new Set();
export const cp = { lire: () => E, maj: (x) => { E = { ...E, ...x }; F.forEach((f) => f()); }, abonner: (f) => { F.add(f); return () => F.delete(f); } };
export const useCp = () => useSyncExternalStore(cp.abonner, cp.lire);
export const cleDe = (x) => `${x.l.v.id}|${x.f.fil}`;
// { v, fil } : cette personne ; { plein } : en plein écran ; { onglet: "livraisons" } : ce que l'on s'est confié
export const ouvrirDiscussion = (fil = null) => cp.maj({ ouvert: true, fil, plein: !!fil?.plein, onglet: fil?.onglet || "gens", envoi: null });
// les gens avec qui l'on parle, les derniers d'abord
export const listeGens = ({ lieux, data, photos }) => lieux.flatMap((l) => { const d = data[l.v.id]; return (d?.fils || []).filter((f) => f.fil !== "tous" || f.dernier || d.fils.length > (l.moi ? 2 : 1)).map((f) => ({ l, f, photo: photos[`${l.v.id}|${f.fil}`] || "", tous: f.fil === "tous", nom: f.fil === "tous" ? (l.moi ? "Tous ensemble" : `Tous, chez ${l.nom}`) : f.hote ? l.nom : f.nom })); })
  .sort((a, b) => String(b.f.dernier?.cree || "").localeCompare(String(a.f.dernier?.cree || "")) || !!b.f.la - !!a.f.la || a.tous - b.tous);
export const useGens = () => { const { lieux, data, photos } = useCp(); return useMemo(() => listeGens({ lieux, data, photos }), [lieux, data, photos]); };
// qui est mis en avant : la personne qu'on a ouverte, sinon celle qui vient d'écrire, sinon celle qui est chez toi, sinon personne (et c'est l'Équipe qui est là)
export function useAvant() { const L = useGens(); const { ouvert, choisi, envoi, livrer } = useCp(); return (ouvert && !envoi && !livrer && L.find((x) => cleDe(x) === choisi)) || L.find((x) => x.f.neufs > 0) || L.find((x) => x.l.moi && x.f.la && !x.tous) || null; }
