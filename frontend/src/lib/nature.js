// Ce qu'est une œuvre : écrite, en épisodes, ou pas encore dit. À part, pour que la Station le sache sans charger tout le Manuscrit.
// une œuvre écrite ? (des chapitres de texte ; un scénario se publie aussi en chapitre. Un simple extrait reste dans l'œuvre)
// Une œuvre en épisodes sans aucun lien vidéo : feuilleton écrit ou série vidéo pas encore remplie ? On ne devine pas, on demande
// une fois (réponse gardée : serie_video pour une série, ou le passage en « Texte » pour un feuilleton).
export const naturePasDite = (c) => !!c && c.launch_type === "episodes" && !c.serie_video && !(c.episodes || []).some((e) => String(e.url || "").trim());
export const estTexte = (c) => !!c && c.launch_type === "chapters" && !c.sens_lecture;
export const estSerieVideo = (c) => !!c && c.launch_type === "episodes" && !naturePasDite(c);

// le manuscrit d'une création (relié par fields.manuscrit.creation_id)
export const manuscritDe = (items, cid) => (items || []).find((i) => i.kind === "document" && i.fields?.manuscrit && i.fields.manuscrit.creation_id === cid && !i.fields.manuscrit.vgroup) || (items || []).find((i) => i.kind === "document" && i.fields?.manuscrit?.creation_id === cid);
