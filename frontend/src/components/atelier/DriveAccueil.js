import { useMemo, useRef, useState } from "react";
import { IoChevronBack, IoChevronForward, IoAdd, IoSparklesOutline, IoStar } from "react-icons/io5";
import { pressMenu } from "@/components/atelier/ContextMenu";
import { imgSrc, isOeuvre, KINDS } from "@/lib/atelier";
import "@/components/atelier/driveAccueil.css";

// L'accueil du Nexus Drive dans Nexus OS (repris de l'essai) : la pureté japonaise, de grandes images, presque pas de mots.
// À la une (Reprendre, puis ce qui est épinglé), les favoris, 界 Univers en grandes affiches, 新 Récents en grandes tuiles.
// Aucun défilement automatique : « À la une » se change avec ses repères ou d'un glissé du doigt.
const kOf = (it) => KINDS[it.kind] || KINDS.document || { kanji: "紙", label: "Document" };
const imOf = (it) => (it.image ? imgSrc(it.image) : it.fields?.poster ? imgSrc(it.fields.poster) : "");
const byDate = (a, b) => String(b.updated_at || "").localeCompare(String(a.updated_at || ""));

function Tuile({ it, u, open, menu }) {
  const im = imOf(it); const k = kOf(it); const fond = !im && u?.cover ? imgSrc(u.cover) : "";
  return (
    <button className={"dv-t" + (im ? " img" : "")} onClick={() => open(it.id)} {...(menu ? pressMenu(menu(it)) : {})} data-testid={`dv-t-${it.id}`}>
      <span className="dv-t-im" style={im ? { backgroundImage: `url("${im}")` } : fond ? { "--fond": `url("${fond}")` } : { "--c": u?.color || "var(--brand)" }}>{!im && <b>{k.kanji || "紙"}</b>}{it.pinned && <IoStar className="dv-fav" size={14} />}</span>
      <span className="dv-t-tx">{it.title || "Sans titre"}</span>
    </button>
  );
}

export default function DriveAccueil({ at, go, open, editUniverse, onNew, onImport, uMenu, itemMenu }) {
  const U = at.universes || []; const uOf = (id) => U.find((u) => u.id === id);
  const items = useMemo(() => (at.items || []).filter((i) => !i.fields?.template && !i.fields?.alexandrie && !i.fields?.vision && !i.deleted), [at.items]);
  const recents = useMemo(() => [...items].sort(byDate).slice(0, 12), [items]);
  const favs = useMemo(() => items.filter((i) => i.pinned).slice(0, 8), [items]);
  const dernier = recents.find((i) => !isOeuvre(i)) || recents[0];
  // À la une : Reprendre, puis les œuvres et les univers épinglés (les plus récents d'abord), sinon les œuvres en cours
  const une = useMemo(() => {
    const L = []; if (dernier) L.push({ k: "rep", it: dernier, u: uOf(dernier.universe_id) });
    const oe = items.filter((i) => isOeuvre(i) && i.pinned).sort(byDate); const up = U.filter((u) => u.pinned);
    oe.forEach((o) => L.push({ k: "oe", it: o, u: uOf(o.universe_id) })); up.forEach((u) => L.push({ k: "u", u }));
    if (L.length < 2) items.filter(isOeuvre).sort(byDate).slice(0, 4).forEach((o) => { if (!L.some((x) => x.it?.id === o.id)) L.push({ k: "oe", it: o, u: uOf(o.universe_id) }); });
    return L.slice(0, 8);
  }, [items, U]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0); const n = une.length; const x = une[Math.min(i, Math.max(0, n - 1))];
  const sw = useRef(null);
  const im = x ? (x.k === "u" ? (x.u?.cover ? imgSrc(x.u.cover) : "") : imOf(x.it) || (x.u?.cover ? imgSrc(x.u.cover) : "")) : "";
  const kj = x?.u?.kanji || (x?.it ? kOf(x.it).kanji : "界");
  const go1 = () => { if (!x) return; if (x.k === "u") go({ name: "universe", id: x.u.id }); else if (x.k === "oe") go({ name: "oeuvre", id: x.it.id }); else open(x.it.id); };
  return (
    <div className="dv" data-testid="drive-accueil">
      <section className="dv-une" onPointerDown={(e) => { sw.current = e.clientX; }} onPointerUp={(e) => { const d = e.clientX - (sw.current ?? e.clientX); sw.current = null; if (Math.abs(d) > 50 && n > 1) setI((v) => (v + (d < 0 ? 1 : -1) + n) % n); }}>
        <span className="dv-une-im" key={(x?.it?.id || x?.u?.id || "vide") + i} style={im ? { backgroundImage: `url("${im}")` } : { "--c": x?.u?.color || "var(--brand)" }} />
        <i className="dv-coin a" aria-hidden="true" /><i className="dv-coin b" aria-hidden="true" /><span className="dv-grain" aria-hidden="true" />
        <b className="dv-kj" aria-hidden="true">{kj}</b>
        <div className="dv-une-tx">
          <small className="mono">{x ? (x.k === "rep" ? "REPRENDRE" : x.k === "u" ? "UNIVERS À LA UNE" : "ŒUVRE À LA UNE") : "NEXUS DRIVE"}</small>
          <h1>{x ? (x.k === "u" ? x.u.name : x.it.title || "Sans titre") : "Tes univers"}</h1>
          <span className="dv-acts">{x && <button className="dv-b main" onClick={go1} data-testid="drive-une-go">{x.k === "rep" ? "Reprendre" : "Entrer"}</button>}
            <button className="dv-b" onClick={onNew} data-testid="atelier-new-universe"><IoAdd size={16} />Nouvel univers</button>
            <button className="dv-b" onClick={onImport} data-testid="atelier-import-open"><IoSparklesOutline size={16} />Importer ma base</button></span>
        </div>
        {n > 1 && <div className="dv-nav"><span className="mono">{String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span><span className="dv-dots">{une.map((_, k) => <button key={k} className={k === i ? "on" : ""} onClick={() => setI(k)} aria-label={`Visuel ${k + 1}`} />)}</span>
          <button className="dv-ar" onClick={() => setI((i - 1 + n) % n)} aria-label="Précédent"><IoChevronBack size={16} /></button><button className="dv-ar" onClick={() => setI((i + 1) % n)} aria-label="Suivant"><IoChevronForward size={16} /></button></div>}
      </section>
      {favs.length > 0 && <section className="dv-sec"><h2><b>★</b>Favoris</h2><div className="dv-tuiles">{favs.map((it) => <Tuile key={it.id} it={it} u={uOf(it.universe_id)} open={open} menu={itemMenu} />)}</div></section>}
      {U.length > 0 && <section className="dv-sec"><h2><b>界</b>Univers</h2><div className="dv-affs">{U.map((u) => (
        <button key={u.id} data-drop-universe={u.id} data-nom={u.name} className="dv-aff" style={{ "--c": u.color || "var(--brand)" }} onClick={() => go({ name: "universe", id: u.id })} {...(uMenu ? pressMenu(() => uMenu(u)) : {})} data-testid={`dv-u-${u.id}`}>
          <span className="dv-aff-im" style={u.cover ? { backgroundImage: `url("${imgSrc(u.cover)}")` } : undefined}>{!u.cover && <b>{u.kanji || "界"}</b>}</span><span className="dv-aff-tx">{u.name}</span></button>))}</div></section>}
      {recents.length > 0 && <section className="dv-sec"><h2><b>新</b>Récents</h2><div className="dv-tuiles">{recents.map((it) => <Tuile key={it.id} it={it} u={uOf(it.universe_id)} open={open} menu={itemMenu} />)}</div></section>}
    </div>
  );
}
