// Tous les sons de la Station, rangés par famille : les compositions, Candy, Next Gen UI, les anciens packs (Crépuscule en tête)
// et les packs privés. Une seule liste, pour que chaque endroit où l'on choisit un son propose les mêmes (19 déc.).
import { SONS_LISTE } from "@/lib/sound";
import { PACKS_UI } from "@/lib/sonsPrives";
import SFX_MAN from "@/assets/sfx/sfx.json";

const OLD_EV_ORDRE = ["hover", "nav", "select", "back", "open", "close", "grant", "oops"];
export const SON_GROUPES = [
  ["Compositions", SONS_LISTE.filter((x) => x.pack === "compo").map((x) => x.id)],
  ["Candy", SONS_LISTE.filter((x) => x.pack === "candy").map((x) => x.id)],
  ["Next Gen UI", SONS_LISTE.filter((x) => x.pack === "nextgen").map((x) => x.id)],
  ...[...SFX_MAN].sort((a, b) => (b.key === "crepuscule") - (a.key === "crepuscule")).map((p) => [p.key === "crepuscule" ? "Crépuscule (proche de Candy)" : `Ancien pack · ${p.label}`, OLD_EV_ORDRE.flatMap((e) => (p.ev[e] || []).map((f) => `o:${p.key}/${f.replace(/\.mp3$/, "")}`))]),
  // les packs privés (sons de jeux) : seulement sur ta Station, une fois l'archive importée (Paramètres › Son › Albums)
  ...PACKS_UI.map((p) => [`Privé · ${p.label}`, p.files.map((f) => "p:" + f)]),
];
