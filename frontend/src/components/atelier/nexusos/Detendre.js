// Se détendre (31 déc. 2026, Brichel) : la page des envies, à côté de Créer et Publier. Une porte par artefact installé, puis ce qu'on avait laissé en route.
// Elle ne refait aucun lecteur : chaque porte ouvre le vrai artefact, chaque tuile reprend au bon endroit. Rien d'inventé.
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { IoStorefrontOutline } from "react-icons/io5";
import { useAlexCatalog } from "@/lib/alexLive";
import { mergeCovers } from "@/data/alexandrie/covers";
import { arcadeApi } from "@/lib/arcade";
import { imgSrc } from "@/lib/atelier";
import { vidOf } from "@/lib/une";
import { vhsCover } from "@/components/atelier/VhsShelf";
import { fond, prelire, url, Porte, Tuile } from "./gestesCommun";

const lu = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (_) { return d; } };
const sec = (k) => { try { return +localStorage.getItem(k) || 0; } catch (_) { return 0; } };
const couvre = (v) => { try { return vhsCover(v) || ""; } catch (_) { return ""; } };
const mini = (l) => { if (l?.image) return imgSrc(l.image); const v = vidOf(l?.url || ""); return v ? `https://i.ytimg.com/vi/${v}/hqdefault.jpg` : ""; };
const PORTES = [
  { k: "cinema", t: "Un film", s: "Tes cassettes, seul ou à plusieurs", im: "nocturne-103" },
  { k: "salon", t: "YouTube", s: "Tes vidéos et tes playlists", im: "vienne-028" },
  { k: "radio", t: "De la musique", s: "Ta radio, tes stations", im: "nocturne-171" },
  { k: "arcade", t: "Un jeu", s: "Ta ludothèque et les jeux de la Station", im: "licinio-35" },
  { k: "alexandrie", t: "Un livre", s: "Ta bibliothèque", im: "nostalgie-012" },
];

// une fois le bureau au calme : les images des deux pages qu'on ouvre le plus, l'une après l'autre
export const prelirePortes = () => prelire([...PORTES.map((x) => x.im), "nostalgie-001", "estampe-018", "nocturne-100", "vienne-013", "nostalgie-030", "licinio-27"]);
export default function Detendre({ at, apps, nouveaux, radio, ouvrirApp, ouvrirVue }) {
  const a = (k) => apps.includes(k); const P = PORTES.filter((x) => a(x.k));
  const { books } = useAlexCatalog();
  const { data: jeux } = useQuery({ queryKey: ["arcade", "games"], queryFn: () => arcadeApi.list(), staleTime: 60000, enabled: a("arcade") });
  const R = useMemo(() => { const L = []; const aa = (k) => apps.includes(k);
    if (aa("cinema")) (at.records || []).filter((r) => r.rk === "vhs" && r.status !== "vu" && (r.status === "watching" || r.prog)).slice(0, 4).forEach((r) => L.push({ id: "c-" + r.id, t: r.title, s: r.kind === "serie" ? "Série commencée" : "Film commencé", im: couvre(r), f: () => ouvrirVue({ name: "cinema", rec: r.id }) }));
    if (aa("alexandrie")) { const pr = lu("nx-alex-progress", {}), co = mergeCovers(lu("nx-alex-covers", {}), at.config?.alexandrie?.covers, {}); (books || []).filter((b) => pr[b.id]?.page > 0).sort((x, y) => (pr[y.id].at || 0) - (pr[x.id].at || 0)).slice(0, 4).forEach((b) => L.push({ id: "l-" + b.id, t: b.title, s: `Page ${pr[b.id].page + 1} sur ${pr[b.id].pages}`, im: co[b.id], f: () => ouvrirVue({ name: "alexandrie", room: b.room, book: b.id }) })); }
    if (aa("arcade")) (Array.isArray(jeux) ? jeux : []).filter((g) => g.ready !== false && g.kind !== "wish" && (g.play_seconds > 0 || g.last_played)).sort((x, y) => String(y.last_played || "").localeCompare(String(x.last_played || ""))).slice(0, 4).forEach((g) => L.push({ id: "j-" + g.id, t: g.title, s: "Partie en cours", im: g.cover && imgSrc(g.cover), f: () => ouvrirVue({ name: "arcade", play: g.id, resume: true, t: Date.now() }) }));
    if (aa("salon")) (at.links || []).filter((l) => !["app", "site"].includes(l.kind) && sec("nx-pos:" + l.url) > 5).slice(0, 4).forEach((l) => { const p = sec("nx-pos:" + l.url), d = sec("nx-dur:" + l.url); if (d && p > d - 20) return; L.push({ id: "v-" + l.id, t: l.title, s: d ? `Encore ${Math.max(1, Math.round((d - p) / 60))} min` : "Vidéo commencée", im: mini(l), f: () => ouvrirApp("salon") }); });
    return L; }, [at.records, at.links, at.config, books, jeux, apps]); // eslint-disable-line react-hooks/exhaustive-deps
  const onde = a("radio") && (radio?.pl || radio?.list?.[0]);
  return <><h1>De quoi as-tu envie ?</h1>
    {P.length > 0 && <div className="gs-portes dt" style={{ "--n": P.length }}>{P.map((x, i) => <Porte key={x.k} i={i} im={fond(x.im)} t={x.t} s={x.k === "radio" && radio?.playing ? `En ce moment : ${radio.info?.title || radio.pl?.title || "ta radio"}` : x.s} neuf={!!nouveaux[x.k]} onClick={() => ouvrirApp(x.k)} id={`detendre-${x.k}`} />)}</div>}
    {(R.length > 0 || onde) && <section><h2>Reprendre</h2><div className="gs-rang dt-r">
      {onde && <Tuile t={onde.title || "Ta radio"} s={radio.playing ? "Mettre en pause" : "Écouter"} im={url(onde.cover || onde.thumb)} onClick={() => (radio.pl ? radio.toggle() : radio.play(onde))} id="detendre-onde" on={radio.playing} />}
      {R.map((x) => <Tuile key={x.id} t={x.t} s={x.s} im={url(x.im)} onClick={x.f} id={`detendre-r-${x.id}`} />)}</div></section>}
    {P.length < PORTES.length && <button className="gs-l" onClick={() => ouvrirApp("@shop")} data-testid="detendre-shop"><IoStorefrontOutline size={20} aria-hidden="true" /><span><b>{P.length ? "Ajouter une envie" : "Choisir de quoi te détendre"}</b><small>{PORTES.filter((x) => !a(x.k)).map((x) => ({ cinema: "Cinéma", salon: "Vidéothèque", radio: "Radio", arcade: "Arcade", alexandrie: "Alexandrie" })[x.k]).join(", ")} : au Nexus Shop</small></span></button>}</>;
}
