import MobileMenu from "@/components/MobileMenu";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { IoArrowBack, IoHome } from "react-icons/io5";
import { listCreations, listCategories, posterUrl, getLibrary, getMembershipPlan, getSettings } from "@/lib/api";
import { shelfState, markDone, unmarkDone } from "@/lib/shelf";
import Vignette from "@/components/nexus/Vignette";
import { fmtOfCreation } from "@/components/nexus/NexusHome";
import "@/components/atelier/alexandrie.css";
import { derniere, imageDe } from "@/lib/soutien";
import { useAuth } from "@/context/AuthContext";
import { pressMenu } from "@/components/atelier/ContextMenu";
import { Coupon } from "@/components/CarteSoutien";
import MaCarte from "@/components/MaCarte";
import "@/pages/soutien.css";
import "@/pages/collection.css";

/*
  Mon étagère : ce que le visiteur a terminé (livres, cassettes, vinyles rangés comme une collection), ce qu'il a commencé, les films lancés.
  Rien à remplir : la station range toute seule, au fil des lectures.
*/

export default function Shelf() {
  const nav = useNavigate(); const { user, openAuth } = useAuth(); const [tick, setTick] = useState(0);
  const { data: lib } = useQuery({ queryKey: ["library"], queryFn: getLibrary, enabled: !!user });
  const { data: plan } = useQuery({ queryKey: ["membership-plan"], queryFn: getMembershipPlan });
  const { data: site } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  useEffect(() => { if (lib && window.location.hash === "#cartes") document.getElementById("cartes")?.scrollIntoView({ block: "center" }); }, [lib]);
  const fini = (c) => { markDone(c.id); setTick((n) => n + 1); };
  const { data: all = [] } = useQuery({ queryKey: ["creations"], queryFn: () => listCreations() });
  const { data: cats = [] } = useQuery({ queryKey: ["categories"], queryFn: listCategories });
  const rows = useMemo(() => all.map((c) => ({ c, s: shelfState(c), cat: cats.find((k) => k.key === c.category) })).filter((x) => x.s), [all, cats, tick]); // eslint-disable-line react-hooks/exhaustive-deps
  const by = (st) => rows.filter((x) => x.s.st === st).sort((a, b) => b.s.at - a.s.at);
  const done = by("done"), reading = by("reading"), seen = by("seen");
  const book = (c, cat) => ({ id: c.id, title: c.title, sub: c.tagline || "", format: fmtOfCreation(c, cat?.label), emblem: c.kanji || cat?.kanji || "核", cote: "SN", roomLabel: cat?.label || "Station", house: "STATION NEXUS" });
  const open = (c) => { window.dispatchEvent(new CustomEvent("nx-start", { detail: { id: c.id } })); };
  const enCours = reading[0]; const premier = all.find((c) => c.category !== "avenir"); const catDe = (c) => cats.find((k) => k.key === c.category); const une = enCours || (rows.length ? null : premier && { c: premier, cat: catDe(premier) });
  const img = (c) => (c.has_poster ? posterUrl(c.id, c.updated_at, 480) : null); const la = (id) => id === une?.c.id || rows.some((r) => r.c.id === id);
  const m = lib?.membership; const t = plan?.tiers?.find((x) => x.id === m?.tier_id); const affiche = derniere(all); const dons = lib?.soutiens || []; const carte = !!m?.tier_id && (m.active || !!m.depuis);
  const achats = (lib?.creations || []).filter((c) => !la(c.id)).map((c) => ({ c, cat: catDe(c) })); const autres = all.filter((c) => c.category !== "avenir" && !la(c.id) && !achats.some((a) => a.c.id === c.id)).map((c) => ({ c, cat: catDe(c) }));
  const menu = (x) => () => ({ title: x.c.title, entries: [{ label: "Ouvrir", onClick: () => open(x.c) }, x.s?.st === "done" ? { label: "Je ne l'ai pas finie", onClick: () => { unmarkDone(x.c.id); setTick((n) => n + 1); } } : { label: "Je l'ai finie", onClick: () => fini(x.c) }] });
  const rangee = (titre, L, dort) => (L.length ? <section className="cln-e" key={titre}><h3>{titre} <small>{L.length}</small></h3><div className="cln-r">{L.map((x) => <button key={x.c.id} className={dort ? "dort" : ""} onClick={() => open(x.c)} title={x.c.title} aria-label={x.c.title} {...pressMenu(menu(x))}><Vignette b={book(x.c, x.cat)} cover={img(x.c)} /></button>)}</div><div className="cln-pl" /></section> : null);
  return (
    <main className="cln" data-testid="shelf-page">
      <header className="stn-h"><button className="stn-ic" onClick={() => nav(-1)} aria-label="Retour"><IoArrowBack size={20} /></button><button className="stn-ic" onClick={() => nav("/")} aria-label="Accueil" data-testid="shelf-home"><IoHome size={19} /></button><MobileMenu /></header>
      <div className="cln-t"><h1 data-testid="ma-collection">Ma collection</h1></div>
      {une && <section className="cln-une"><button className="ob" onClick={() => open(une.c)} aria-label={une.c.title} {...pressMenu(menu(une))}><Vignette b={book(une.c, une.cat)} cover={img(une.c)} /></button>
        <div><h2>{une.c.title}</h2><p>{enCours ? (une.s.total ? `${une.c.launch_type === "episodes" ? "Épisode" : "Chapitre"} ${une.s.unit} sur ${une.s.total}` : "Tu l'as commencée") : "La première pièce de ta collection ?"}</p>{enCours && <span className="cln-pr"><i style={{ width: `${Math.round((une.s.ratio || 0) * 100)}%` }} /></span>}
          <button className="stn-go" onClick={() => open(une.c)} data-testid="cl-reprendre">{enCours ? "Reprendre" : "Commencer"}</button>{enCours && <button className="cln-fini" onClick={() => fini(une.c)} data-testid="cl-fini">Je l'ai finie</button>}</div></section>}
      {rangee("En cours", reading.slice(1))}{rangee("Terminé", done)}{rangee("Vu", seen)}{rangee("À toi", achats)}
      {(carte || dons.length > 0) && <section className="cln-e" id="cartes"><h3>Tes soutiens</h3><div className="cln-cs">
        {carte && <MaCarte m={m} t={t} station={site?.name || "Station"} nom={user?.name || "Toi"} kanji={affiche?.kanji || "核"} image={imageDe(t, affiche)} />}
        {dons.map((d, i) => <Coupon key={d.le || i} garde station={site?.name || "Station"} kanji={affiche?.kanji || "核"} montant={d.montant} nom={user?.name} mot={d.mot} date={d.le ? new Date(d.le).toLocaleDateString("fr-FR", { month: "short", year: "numeric" }) : ""} />)}</div></section>}
      {!user && <section className="cln-co"><p>Connecte-toi pour retrouver tes achats et tes cartes.</p><button className="stn-ic large" onClick={openAuth} data-testid="library-login">Me connecter</button></section>}
      {rangee("À découvrir", autres, true)}
    </main>
  );
}
