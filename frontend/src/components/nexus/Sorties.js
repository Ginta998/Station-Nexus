import { IoMegaphoneOutline } from "react-icons/io5";
import { bgUrl, uneUrl } from "@/lib/api";
import { useObjs } from "@/components/nexus/HomeBlocs";
import Vignette, { useCartes } from "@/components/nexus/Vignette";
import { quoiSortie, ilYa, ouvrirSortie, cleSortie } from "@/lib/sorties";

// « Dernières sorties » : ce qui vient de se passer, tout seul. Vide, la section n'existe pas (Home).
export default function Sorties({ v = "rangee", list = [], all, cats, admin = false }) {
  const objs = useObjs(all, cats); const cartes = useCartes(); const L = list.slice(0, v === "liste" ? 6 : 10).map((x) => ({ x, o: objs.find((o) => o.id === x.id) })).filter((y) => y.o);
  if (!L.length) return null;
  const annoncer = (x) => admin && <button type="button" className="so-an" onClick={() => window.dispatchEvent(new CustomEvent("nx-annoncer", { detail: x }))} data-testid={`sortie-annoncer-${x.id}`}><IoMegaphoneOutline size={15} aria-hidden="true" /> Annoncer à la une</button>;
  const [p, ...reste] = L; const grand = v === "grande"; const aff = grand && p.o.it.affiche?.une;
  const large = !grand ? "" : aff ? uneUrl(p.o.id, p.o.it.affiche.v) : p.o.it.has_bg ? bgUrl(p.o.id, p.o.it.updated_at) : ""; const img = large || (grand ? p.o.cover : "");
  return (
    <section className={"hb so so-" + v + (cartes ? " en-cartes" : "")} data-testid="bloc-sorties">
      <div className="seclabel hb-head"><div className="lt"><h2>Dernières sorties</h2><span className="kj" aria-hidden="true">新</span></div></div>
      {grand && <div className="so-une"><button type="button" className={"so-g" + (aff ? " aff" : "")} onClick={() => ouvrirSortie(p.x)} data-testid={`sortie-${p.o.id}`}>
        {img && !large && <span className="so-g-fd" style={{ backgroundImage: `url("${img}")` }} aria-hidden="true" />}{img && <span className={"so-g-im" + (large ? "" : " debout")} style={{ backgroundImage: `url("${img}")` }} aria-hidden="true" />}<span className="so-tx"><time>{ilYa(p.x.at)}</time><b>{p.o.title}</b><span>{quoiSortie(p.x)}</span></span></button>{annoncer(p.x)}</div>}
      {(grand ? reste : L).length > 0 && <div className="so-r">{(grand ? reste : L).map(({ x, o }) => (
        <article key={cleSortie(x)} className="so-c"><button type="button" onClick={() => ouvrirSortie(x)} data-testid={`sortie-${o.id}`}>
          <span className="so-v"><Vignette b={o} cover={o.cover} upcoming={false} /></span>
          <span className="so-tx"><time dateTime={x.at}>{ilYa(x.at)}</time><b>{o.title}</b><span>{quoiSortie(x)}</span></span></button>{annoncer(x)}</article>))}</div>}
    </section>
  );
}
