// Les fichiers de l'Atelier, tous métiers ensemble, dans une grille (25 déc., Brichel : « à quoi bon avoir un long truc, fais une grille »).
// La même partout : dans Publier, « Envoyer à quelqu'un », et derrière le + d'une discussion.
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { IoAdd, IoImagesOutline, IoMusicalNotesOutline, IoReaderOutline } from "react-icons/io5";
import { api, getCreation, listCreations, mediaUrl, plancheLinks, posterUrl } from "@/lib/api";
import { mmss } from "./Discussion";
import "./liaison.css";

export const nu = (x) => String(x || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
export const ech = (x) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// les textes de l'Atelier : les documents, et chaque chapitre d'un manuscrit
function textesDe(items) {
  const S = new Map(items.map((i) => [i.id, i])), dans = new Set(), L = [];
  items.filter((i) => i.fields?.manuscrit && !i.fields?.template).forEach((m) => { const C = []; (m.fields.manuscrit.plan || []).forEach((n) => { if (n.type === "chapter") C.push({ t: n.title, h: "" }); else if (n.type === "scene") { dans.add(n.id); if (!C.length) C.push({ t: "", h: "" }); C[C.length - 1].h += S.get(n.id)?.content || ""; } }); C.forEach((c, i) => { if (nu(c.h)) L.push({ id: m.id + i, titre: c.t || (C.length > 1 ? `Chapitre ${i + 1}` : m.title), sous: "Manuscrit", txt: nu(c.h).slice(0, 170), html: c.h, maj: m.updated_at }); }); });
  items.forEach((i) => { if (!dans.has(i.id) && !i.fields?.manuscrit && !i.fields?.template && !i.fields?.vision && nu(i.content).length > 1) L.push({ id: i.id, titre: i.title || nu(i.content).slice(0, 50), sous: "Texte", txt: nu(i.content).slice(0, 170), html: i.content, maj: i.updated_at }); });
  return L.sort((a, b) => String(b.maj || "").localeCompare(String(a.maj || "")));
}
// les images de l'Atelier : chaque chapitre dessiné (BD, manga, webtoon), et la galerie des autres œuvres
export const MAX = 40;
const imagesDe = (I, C) => I.map((x) => { const c = C.find((y) => y.id === x.creation_id), v = c?.has_poster ? posterUrl(c.id, c.updated_at, 240) : ""; if (!x.n && !c?.has_poster) return null; const n = x.n || 1;
  return { id: x.creation_id + (x.chapitre_id || "g"), titre: x.titre, sous: x.chapitre_id ? `${n} planche${n > 1 ? "s" : ""}` : `${n} image${n > 1 ? "s" : ""}`, v: x.vignette ? mediaUrl(x.vignette) : v, maj: x.maj,
    lire: () => (x.chapitre_id ? plancheLinks(x.creation_id, x.chapitre_id).then((r) => r.pages.map((p) => mediaUrl(p.url))) : x.n ? getCreation(x.creation_id).then((r) => (r.gallery || []).map(mediaUrl)) : Promise.resolve([posterUrl(c.id, c.updated_at)])) }; }).filter(Boolean);
const tout = () => Promise.all([Promise.all([api.get("/atelier/images"), listCreations()]).then(([i, c]) => imagesDe(i.data, c)).catch(() => []), api.get("/maquettes").then((r) => r.data.filter((m) => m.versions.length).map((m) => ({ id: m.id, titre: m.titre, sous: `Son, ${mmss(m.versions[m.versions.length - 1].duree)}`, son: m, maj: m.maj || m.updated_at || m.cree }))).catch(() => []), api.get("/atelier/bootstrap").then((r) => textesDe(r.data.items || [])).catch(() => [])]).then((A) => A.flat().sort((a, b) => String(b.maj || "").localeCompare(String(a.maj || ""))));
const ICONE = (x) => (x.son ? IoMusicalNotesOutline : x.lire ? IoImagesOutline : IoReaderOutline);

export default function Fichiers({ chez, att, onAppareil, onChoix }) {
  const { data: L = [] } = useQuery({ queryKey: ["fichiers-atelier"], queryFn: tout, enabled: !!chez, staleTime: 20000 }); const [plus, setPlus] = useState(11);
  return <><div className="fg" data-testid="fichiers"><label className="fg-n"><i aria-hidden="true"><IoAdd size={34} /></i><b>{att || "Depuis ton appareil"}</b><small>Image, son, texte</small><input type="file" multiple disabled={!!att} accept="image/jpeg,image/png,image/webp,audio/*,.mp3,.wav,.m4a,.flac,.ogg,.txt,.md" onChange={(e) => { const F = [...e.target.files]; e.target.value = ""; if (F.length) onAppareil(F); }} data-testid="li-fichier" /></label>
    {L.slice(0, plus).map((x) => { const I = ICONE(x); return <button type="button" key={x.id} disabled={!!att} onClick={() => onChoix(x)} data-testid={`li-c-${x.id}`}><i aria-hidden="true" style={x.v ? { backgroundImage: `url(${JSON.stringify(x.v)})` } : undefined}>{!x.v && (x.txt ? <em>{x.txt}</em> : <I size={30} />)}</i><b>{x.titre}</b><small>{x.sous}</small></button>; })}</div>
    {L.length > plus && <button type="button" className="fg-p" onClick={() => setPlus(plus + 24)}>Voir la suite</button>}</>;
}
