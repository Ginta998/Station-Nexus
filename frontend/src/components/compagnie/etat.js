// Ce que la compagnie partage entre la bulle, le dock, les widgets, la page de visite et l'hôte global.
import { useMemo, useSyncExternalStore } from "react";
// le mode de la bulle : « equipe » (parler à une fille) ou « messages » (parler aux gens). Le dernier utilisé est gardé sur l'appareil.
const MODE = "nx-bulle-mode"; const modeLu = () => { try { return localStorage.getItem(MODE) === "messages" ? "messages" : "equipe"; } catch (_) { return "equipe"; } };
let E = { mode: modeLu(), ouvert: false, plein: false, onglet: "gens", fil: null, choisi: "", lieux: [], neufs: 0, data: {}, photos: {}, equipe: "", chef: "rei", regarde: false, voyage: false, inviter: false, page: null, video: false, chez: null, maPorte: false, livrer: null, envoi: null, nouveau: null, arrivee: null };
const F = new Set();
export const cp = { lire: () => E, maj: (x) => { E = { ...E, ...x }; F.forEach((f) => f()); }, abonner: (f) => { F.add(f); return () => F.delete(f); } };
export const useCp = () => useSyncExternalStore(cp.abonner, cp.lire);
export const cleDe = (x) => `${x.l.v.id}|${x.f.fil}`;
// { v, fil } : cette personne ; { plein } : en plein écran ; { onglet: "livraisons" } : ce que l'on s'est confié
export const enMode = (mode) => { try { localStorage.setItem(MODE, mode); } catch (_) { /* rien */ } if (E.mode !== mode) cp.maj({ mode }); };
export const ouvrirDiscussion = (fil = null) => { enMode("messages"); cp.maj({ ouvert: true, fil, plein: !!fil?.plein, onglet: fil?.onglet || "gens", envoi: null }); };
// mes discussions, relues tout de suite (quelqu'un vient de s'ajouter)
export const relire = async () => { const l = E.lieux.find((x) => x.v.id === "moi"); if (!l) return; const d = await l.v.get("/salle/fils"); cp.maj({ data: { ...E.data, moi: d } }); };
// passer à l'Équipe : la discussion se range, et on choisit à qui parler
export const ouvrirEquipe = () => { enMode("equipe"); cp.maj({ ouvert: false }); window.dispatchEvent(new Event("nx-equipe-choix")); };
// les gens avec qui l'on parle, les derniers d'abord
export const listeGens = ({ lieux, data, photos }) => lieux.flatMap((l) => { const d = data[l.v.id]; return (d?.fils || []).filter((f) => f.fil !== "tous" || f.dernier || d.fils.length > (l.moi ? 2 : 1)).map((f) => ({ l, f, photo: photos[`${l.v.id}|${f.fil}`] || "", salon: !!f.salon, tous: f.fil === "tous" || !!f.salon, nom: l.v.salon ? f.nom : f.fil === "tous" ? (l.moi ? "Les invités" : `Les invités de ${l.nom}`) : f.hote ? l.nom : f.nom })); })
  .sort((a, b) => String(b.f.dernier?.cree || "").localeCompare(String(a.f.dernier?.cree || "")) || !!b.f.la - !!a.f.la || a.tous - b.tous);
export const useGens = () => { const { lieux, data, photos } = useCp(); return useMemo(() => listeGens({ lieux, data, photos }), [lieux, data, photos]); };
// qui est mis en avant : la personne qu'on a ouverte, sinon celle qui vient d'écrire, sinon celle qui est chez toi, sinon personne (et c'est l'Équipe qui est là)
export function useAvant() { const L = useGens(); const { ouvert, choisi, envoi, livrer } = useCp(); return (ouvert && !envoi && !livrer && L.find((x) => cleDe(x) === choisi)) || L.find((x) => x.f.neufs > 0 && !x.l.v.salon) || L.find((x) => x.l.moi && x.f.la && !x.tous) || null; }
