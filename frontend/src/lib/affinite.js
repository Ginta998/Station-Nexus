import { createElement } from "react";
import { toast } from "sonner";
import { mem, memSave } from "@/components/equipe/memoire";
import { EQUIPE, faceUrl } from "@/data/equipe";
import { api } from "@/lib/api";

// Les liens qui bougent, à la façon de Starfield : une réponse peut plaire ou déplaire. Une petite notification avec son visage
// le dit (« Inès n'a pas aimé ça. », « Vesper a apprécié. »). Pas de jauge chiffrée : un mot (complice, distante, méfiante).
// m.aff[qui] = ce que les réponses ont ajouté ou retiré (Équipe et Effaceurs) ; m.froid[qui] = la dernière fois qu'on l'a froissée.
// Le niveau du lien (lib/lien.js) ne redescend jamais : c'est l'histoire. L'humeur, elle, se refroidit et se répare.
export const FROID_MS = 2 * 864e5; // deux jours sans rancune, ou une réponse qui lui plaît, et c'est oublié
const nomCourt = (who) => String(EQUIPE[who]?.nom || who).split(/[ ·]/)[0];

export function affecter(map) {
  if (!map) return; const m = mem(); m.aff = m.aff || {}; m.froid = m.froid || {};
  Object.entries(map).forEach(([who, d]) => {
    if (!d) return; m.aff[who] = Math.max(-10, Math.min(20, (m.aff[who] || 0) + d));
    if (d < 0) m.froid[who] = Date.now(); else if (m.froid[who]) delete m.froid[who];
    try {
      toast(`${nomCourt(who)} ${d < 0 ? "n'a pas aimé ça." : "a apprécié."}`, { duration: 3200,
        icon: createElement("img", { src: faceUrl(who, d < 0 ? "serieuse" : "sourire"), alt: "", width: 24, height: 24, style: { imageRendering: "pixelated", borderRadius: 2 } }) });
    } catch (_) { /* rien */ }
  });
  memSave(m);
}
// l'humeur du moment envers toi : froid (récent), méfiance (durable), complicité (durable)
export function humeur(m, who) {
  const f = ((m && m.froid) || {})[who]; const a = ((m && m.aff) || {})[who] || 0;
  if (f && Date.now() - f < FROID_MS) return "froid";
  if (a <= -3) return "mefiance";
  if (a >= 4) return "complice";
  return null;
}
export const MOT_HUMEUR = { froid: "Distante", mefiance: "Méfiante", complice: "Complice" };
// quand elle est froissée, elle t'accueille autrement
export const ACCUEIL_FROID = {
  sayuri: ["…Toi.", "*Elle ne se retourne pas.* Tu as besoin de quelque chose ?"],
  rei: ["*Elle ne lève pas les yeux de l'établi.* Ah. C'est toi.", "*Elle continue de visser.* Mmh. Salut."],
  ines: ["*Elle ne pose pas sa plume.* Oui ?", "Bonjour. *Une seule syllabe, pas plus.*"],
  elise: ["*Un sourire poli, un peu court.* Bonjour. Je t'écoute.", "Ah, bonjour. *Elle repose sa tasse sans t'en proposer.*"],
  mina: ["Bonjour. *Pas d'étiquette, pas de sourire.* Que puis-je pour vous ?", "Bienvenue. *C'est la formule officielle.*"],
};
// une pique qui vise le site (« ton site est mal optimisé ») remonte dans la tour, anonyme : c'est aussi un retour utile
export function envoyerRetour(k) { try { api.post("/equipe/retour", { k }).catch(() => {}); } catch (_) { /* rien */ } }

// les grands choix (quêtes, Black Gate) : chacun plaît à certaines et déplaît à d'autres. Un choix n'est jamais « le bon » pour tout le monde.
export const LIENS_CHOIX = {
  "eq:q:trois_heures:dit": { sayuri: 1, rei: -1 }, "eq:q:trois_heures:tait": { rei: 1, sayuri: -1 },
  "eq:q:nom_gratte:public": { ines: 1, mina: -1 }, "eq:q:nom_gratte:silence": { rei: 1, ines: -1 }, "eq:q:nom_gratte:lou": { ines: 1, elise: 1 },
  "eq:q:inspection:mina": { mina: 1, ines: -1 }, "eq:q:inspection:ines": { ines: 1, mina: -1 }, "eq:q:inspection:salle": { ines: 1, mina: 1 },
  "eq:q:rallumer:procedure": { mina: 1, rei: -1 }, "eq:q:rallumer:vite": { rei: 1, mina: -1 },
  "eq:q:rallumer_say:pardon": { sayuri: 1 },
  "eq:q:rallumer_main:rei": { rei: 1 }, "eq:q:rallumer_main:sayuri": { sayuri: 1 }, "eq:q:rallumer_main:ensemble": { rei: 1, sayuri: 1 },
  "eq:q:masques:confiance": { elise: 1, sayuri: -1 }, "eq:q:masques:ecart": { sayuri: 1, elise: -1 },
  "eq:q:masques_cle:elise": { elise: 1 }, "eq:q:masques_cle:sayuri": { sayuri: 1 },
  "eq:q:collectionneuse:face": { sayuri: 1, collectionneuse: -1 }, "eq:q:collectionneuse:piege": { mina: 1, collectionneuse: 1 },
  "eq:q:archiviste:refus": { sayuri: 1, archiviste: -1 }, "eq:q:archiviste:faux": { rei: 1, archiviste: -1 }, "eq:q:archiviste:vrais": { archiviste: 1, elise: -1 },
  "eq:q:sans_couleur:moi": { rei: 1 }, "eq:q:sans_couleur:ines": { ines: 1 }, "eq:q:sans_couleur:kaito": { rei: 1, ines: 1 },
  "eq:q:heritiers:oeuvre": { ines: 1 }, "eq:q:heritiers:nom": { rei: 1 }, "eq:q:heritiers:reste": { sayuri: 1 },
};
