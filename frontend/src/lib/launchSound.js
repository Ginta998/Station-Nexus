/*
  Le petit son du lancement (quand le livre ou la VHS s'ouvre), comme au démarrage d'un jeu sur Steam ou PlayStation.
  Ce sont de vrais sons (Candy, Next Gen UI, compositions) ; le choix est celui de la station (réglé par l'admin), sinon le son branché.
*/
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getSettings } from "@/lib/api";
import { playSon, setBranchements, sonDuMoment, sonNom, configureSound } from "@/lib/sound";

import { MOMENTS } from "@/data/branchements";
import { setDemarrage } from "@/lib/demarrage";

// Les sons proposés au lancement : ceux des moments « Lancer un jeu », « Ouvrir un livre », « Ouvrir un codex », « Lancer une VHS », « Lancer un vinyle »
// (Candy, Next Gen UI et les compositions). Les anciens sons fabriqués par code ne sont plus proposés : un ancien choix revient au son branché.
const LANCE = ["lancer_jeu", "lancer_livre", "lancer_codex", "lancer_vhs", "lancer_vinyle"];
const D_SON = { c37: "Une VHS qui s’enclenche", s003: "Un long accord chaud", s017: "Une nappe granuleuse qui s’ouvre", s124: "Un arpège de piano rêveur", s132: "Un accord doux de synthé", s127: "Un Rhodes clair, gratté", c08: "Initiate (machine), puis un éclat de signature", s069: "Piano éthéré, un livre qui s’ouvre", s131: "Cloches organiques, un conte", s121: "Une machine s’allume", s126: "Un accord de piano posé", s124: "Arpège de piano rêveur", s132: "Accord doux en do", s127: "Un accord de Rhodes, haut", s122: "Prêt, on y va", s115: "La Station s’allume", s123: "Début d’une séquence", s003: "La signature, douce", s004: "Une nappe qui s’ouvre", s017: "Une nappe granulaire qui monte", s033: "Un balayage de maillets", s082: "Un écran de verre s’allume" };
export const LAUNCH_SOUNDS = [...new Set(LANCE.flatMap((k) => MOMENTS[k]?.sug || []))].filter((k) => k !== "aucun").map((k) => ({ k, t: sonNom(k), d: D_SON[k] || "Son de la Station" }));

// un son par format : le livre, la VHS et le vinyle ont chacun le leur.
// C'est l'admin qui choisit, dans les paramètres de la station ; tous les visiteurs entendent ce choix.
export const LAUNCH_FORMATS = [["livre", "Livre"], ["codex", "Codex"], ["vhs", "VHS"], ["vinyle", "Vinyle"]];
// par défaut : le son branché pour ce format (Réglages › Sons de la Station)
const MOMENT_FMT = { livre: "lancer_livre", codex: "lancer_codex", vhs: "lancer_vhs", vinyle: "lancer_vinyle" };
const isSon = (k) => /^(?:[sc]\d{2,3}|o:.+|aucun)$/.test(k || "");
let STATION = {};
export const setStationLaunchSounds = (m) => { STATION = m || {}; };
// un seul endroit pour choisir : le moment « Ouvrir un livre », « Lancer une VHS »… (Paramètres › Son) ; l'ancien réglage ne sert qu'à défaut
let BR = {}; export const setBranchesLancement = (m) => { BR = m || {}; };
export const getLaunchSound = (fmt = "livre") => { const k = MOMENT_FMT[fmt] || "lancer_livre"; if (BR[k]) return BR[k] === "aucun" ? "none" : BR[k];
  return (STATION[fmt] === "none" || isSon(STATION[fmt]) ? STATION[fmt] : "") || sonDuMoment(k) || "none"; };
export const launchFormatOf = (f) => (f === "codex" ? "codex" : f === "vhs" ? "vhs" : f === "vinyle" || f === "cd" ? "vinyle" : "livre");
// à appeler là où une œuvre peut se lancer : garde le choix de la station à jour
export function useLaunchSync() {
  const { data } = useQuery({ queryKey: ["settings"], queryFn: getSettings, staleTime: 60000 });
  useEffect(() => { setStationLaunchSounds(data?.launch_sounds); if (data) { setBranchements(data.branchements); setBranchesLancement(data.branchements); setDemarrage(data.demarrage); { const d = data.demarrage || {}; const up = d.ui_pack || (d.ui_son === "station" ? "nexus" : "theme"); configureSound({ uiTheme: up === "theme", uiPack: up.startsWith("s-") ? up : "" }); } } }, [data]);
  return data;
}
export function playLaunch(vol = 0.7, k = getLaunchSound()) {
  if (!k || k === "none" || k === "aucun" || vol <= 0) return;
  playSon(isSon(k) ? k : sonDuMoment("lancer_jeu"), { gain: Math.min(1, vol / 0.7) });
}
