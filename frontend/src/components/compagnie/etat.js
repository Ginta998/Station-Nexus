// Ce que la compagnie partage entre l'en-tête de Nexus OS, la page de visite et l'hôte global : panneau ouvert, lieux, messages neufs.
import { useSyncExternalStore } from "react";
let E = { ouvert: false, fil: null, lieux: [], neufs: 0, data: {}, regarde: false, voyage: false, inviter: false, page: null, video: false, chez: null, maPorte: false };
const F = new Set();
export const cp = { lire: () => E, maj: (x) => { E = { ...E, ...x }; F.forEach((f) => f()); }, abonner: (f) => { F.add(f); return () => F.delete(f); } };
export const useCp = () => useSyncExternalStore(cp.abonner, cp.lire);
export const ouvrirDiscussion = (fil = null) => cp.maj({ ouvert: true, fil });
