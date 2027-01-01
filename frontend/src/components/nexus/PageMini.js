// Ta page en petit, sous le thème choisi (1er janv. 2027) : tes vraies œuvres, tes vraies rangées, pour choisir d'un coup d'œil.
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getSettings, listCategories, listCreations, posterUrl } from "@/lib/api";
import { avecStyle, blocOf, habille, sourcePage } from "@/lib/blocs";
import { cssVars, themeDef } from "@/lib/themeStore";
import { blocsAccueil, estNote, estRangee, idDe, nomDe, oeuvresDe, pageDe, rangeesDepart, useAccueil, vraieDispo } from "@/lib/accueil";
import { decorOf } from "@/lib/decors";
import { genresDe, Mini, vueDe } from "@/components/nexus/Explorer";
import { enCartes } from "@/components/nexus/Vignette";
import { useObjs } from "@/components/nexus/HomeBlocs";
import MiniBloc from "@/components/nexus/MiniBlocs";

const VIDE = { rangees: null, blocs: null, page: null, hab: {}, mod: {}, style: null, notes: {} };
const publiques = (l) => (l || []).filter((x) => !x.brouillon);
function usePage({ k, garde, theme, s }) {
  const { data: all = [] } = useQuery({ queryKey: ["creations"], queryFn: () => listCreations(), select: publiques }), { data: cats = [] } = useQuery({ queryKey: ["categories"], queryFn: listCategories }), { data: st } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const mien = useAccueil(), acc = garde ? mien : VIDE, objs = useObjs(all, cats), def = themeDef(k, s);
  const covers = useMemo(() => Object.fromEntries(all.filter((x) => x.has_poster).map((x) => [x.id, posterUrl(x.id, x.updated_at, 480)])), [all]);
  const rayons = useMemo(() => [...cats].sort((a, b) => (a.order || 0) - (b.order || 0)).map((c) => ({ ...c, list: objs.filter((x) => x.it.category === c.key) })).filter((c) => c.list.length), [cats, objs]), toutes = useMemo(() => rayons.flatMap((r) => r.list), [rayons]);
  const { look, plan } = useMemo(() => {
    const e = { ...s, draft: null }, l = habille(garde ? sourcePage(e, theme, st?.default_theme || "") : sourcePage({ ...e, docs: e.docs.filter((x) => x.key !== "accueil") }, k, k), k, e), b = blocsAccueil(l, acc);
    return { look: b, plan: pageDe(b, acc, rangeesDepart({ vue: vueDe(st), montres: genresDe(st, rayons), objets: !!st && !enCartes(st), look: b })) };
  }, [s, garde, theme, k, st, acc, rayons]);
  const L = plan.page.map((id) => {
    if (!estRangee(id)) { const b = blocOf(id); return b && { id, sg: id + "|" + (id === "une" ? acc.mod.une || "" : look.v[id]), el: <MiniBloc k={estNote(id) ? "t:" : b.key} v={id === "une" ? acc.mod.une || st?.demarrage?.une_forme || look.v.une : look.v[id] || acc.mod[id]} list={toutes} covers={covers} /> }; }
    const r = plan.rangees.find((x) => x.id === idDe(id)); if (!r || ["reprendre", "coeurs"].includes(r.s.r)) return null;
    const list = oeuvresDe(r, rayons, toutes, { reprendre: [], coeurs: [], nouveautes: toutes }); if (!list.length) return null;
    return { id, sg: [nomDe(r, rayons, list.length), r.v, r.o, list.slice(0, 3).map((x) => x.id)].join("|"), el: <><b>{nomDe(r, rayons, list.length)}</b><Mini list={list} covers={covers} look={avecStyle(look, r.st || acc.style)} objets={!!r.o} v={vraieDispo(r, list.length)} /></> };
  }).filter(Boolean);
  const d = def?.bg?.type === "compose" ? decorOf(def.bg.layers?.decor) : null;
  return { L, style: { ...cssVars(def || {}), backgroundImage: d ? `url("${d.thumb || d.full}")` : undefined } };
}
// les deux pages, ouvertes là où leurs rangées commencent à être différentes
export default function DeuxPages({ k, theme, s, children }) {
  const A = usePage({ k, theme, s, garde: true }), B = usePage({ k, theme, s }), n = A.L.findIndex((x, i) => x.sg !== B.L[i]?.sg && (estRangee(x.id) || estRangee(B.L[i]?.id || ""))), de = Math.max(0, n);
  return children([A, B].map(({ L, style }, i) => <span key={i} className="pmi" style={style} aria-hidden="true" inert><span className="pmi-p">{L.slice(de, de + 7).map(({ id, el }) => <span key={id}>{el}</span>)}</span></span>));
}
