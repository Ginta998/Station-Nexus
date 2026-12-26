import MobileMenu from "@/components/MobileMenu";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { IoArrowBack } from "react-icons/io5";
import { listCreations, listCategories, posterUrl } from "@/lib/api";
import { shelfState } from "@/lib/shelf";
import Vignette from "@/components/nexus/Vignette";
import { fmtOfCreation } from "@/components/nexus/NexusHome";
import "@/components/atelier/alexandrie.css";
import { Coupon, CarteMembre } from "@/components/CarteSoutien";
import "@/pages/soutien.css";
import "@/pages/collection.css";

/*
  Mon étagère : ce que le visiteur a terminé (livres, cassettes, vinyles rangés comme une collection), ce qu'il a commencé, les films lancés.
  Rien à remplir : la station range toute seule, au fil des lectures.
*/

export default function Shelf() {
  const nav = useNavigate();
  const { data: all = [] } = useQuery({ queryKey: ["creations"], queryFn: () => listCreations() });
  const { data: cats = [] } = useQuery({ queryKey: ["categories"], queryFn: listCategories });
  const rows = useMemo(() => all.map((c) => ({ c, s: shelfState(c), cat: cats.find((k) => k.key === c.category) })).filter((x) => x.s), [all, cats]); // eslint-disable-line react-hooks/exhaustive-deps
  const by = (st) => rows.filter((x) => x.s.st === st).sort((a, b) => b.s.at - a.s.at);
  const done = by("done"), reading = by("reading"), seen = by("seen");
  const book = (c, cat) => ({ id: c.id, title: c.title, sub: c.tagline || "", format: fmtOfCreation(c, cat?.label), emblem: c.kanji || cat?.kanji || "核", cote: "SN", roomLabel: cat?.label || "Station", house: "STATION NEXUS" });
  const open = (c) => { window.dispatchEvent(new CustomEvent("nx-start", { detail: { id: c.id } })); };
  const enCours = reading[0]; const premier = all.find((c) => c.category !== "avenir"); const une = enCours || (rows.length ? null : premier && { c: premier, cat: cats.find((k) => k.key === premier.category) });
  const img = (c) => (c.has_poster ? posterUrl(c.id, c.updated_at, 480) : null);
  const Rangee = ({ titre, L, dort }) => (L.length ? <section className="cl-e"><h3>{titre} <small>{L.length}</small></h3><div className="cl-r">{L.map((x) => <button key={x.c.id} className={dort ? "dort" : ""} onClick={() => open(x.c)} title={x.c.title} aria-label={x.c.title}><Vignette b={book(x.c, x.cat)} cover={img(x.c)} /></button>)}</div><div className="cl-pl" /></section> : null);
  const autres = all.filter((c) => c.category !== "avenir" && c.id !== une?.c.id && !rows.some((r) => r.c.id === c.id)).map((c) => ({ c, cat: cats.find((k) => k.key === c.category) }));
  return (
    <main className="cl" data-testid="shelf-page"><i className="st-halo" aria-hidden="true" />
      <header className="st-h"><button className="st-ic" onClick={() => nav(-1)} aria-label="Retour"><IoArrowBack size={20} /></button><MobileMenu /></header>
      <div className="cl-t"><h1>Ma collection</h1></div>
      {une && <section className="cl-une"><button className="ob" onClick={() => open(une.c)} aria-label={une.c.title}><Vignette b={book(une.c, une.cat)} cover={img(une.c)} /></button>
        <div><h2>{une.c.title}</h2><p>{enCours ? (une.s.total ? `Chapitre ${une.s.unit} sur ${une.s.total}` : "Tu l'as commencé") : "La première pièce de ta collection ?"}</p>{enCours && <span className="cl-pr"><i style={{ width: `${Math.round((une.s.ratio || 0) * 100)}%` }} /></span>}
          <button className="st-go" onClick={() => open(une.c)} data-testid="cl-reprendre">{enCours ? "Reprendre" : "Commencer"}</button></div></section>}
      <Rangee titre="En cours" L={reading.slice(1)} /><Rangee titre="Terminé" L={done} /><Rangee titre="Vu" L={seen} />
      {window.__cartes && <section className="cl-e"><h3>Tes soutiens <small>{window.__cartes.length}</small></h3><div className="cl-cs">{window.__cartes.map((k, i) => (k.mois ? <CarteMembre key={i} {...k} /> : <Coupon key={i} {...k} garde><span className="st-mot">{k.mot}</span></Coupon>))}</div></section>}
      <Rangee titre="À découvrir" L={autres} dort />
    </main>
  );
}
