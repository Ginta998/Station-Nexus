import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { IoSearch, IoAdd, IoCheckmark, IoChevronBack, IoEllipsisHorizontal } from "react-icons/io5";
import { showMenu } from "@/components/atelier/ContextMenu";
import { labPrompt } from "@/components/atelier/LabDialog";
import { atelierApi, imgSrc } from "@/lib/atelier";
import { WL_CAT, WL_LISTES } from "@/data/watchlist";
import "@/components/atelier/cinemaWatch.css";

// La Watchlist du Cinéma (Nexus OS) : ce que j'ai envie de voir, rangé en listes (Film, K-Movie, Anime…).
// Gardée dans la configuration de l'Atelier (cinema_wl) : { items, listes, vus }. Les cassettes de ta salle « À voir » restent en tête.
const hue = (s = "") => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const uid = () => Math.random().toString(36).slice(2, 8);
function depart() {
  const items = {}; const listes = [];
  Object.entries(WL_LISTES).forEach(([k, L]) => L.forEach((nom) => {
    const ids = WL_CAT.filter((x) => x.k === k && x.cat === nom).slice(0, nom === "Film" ? 6 : 4).map((x) => { items[x.id] = { ...x }; return x.id; });
    listes.push({ id: "wl" + k[0] + nom.replace(/\W/g, ""), nom, k, ids });
  }));
  return { items, listes, vus: {} };
}
const Po = ({ it, cl = "" }) => (it.img ? <span className={"wl-po img " + cl} style={{ backgroundImage: `url("${imgSrc(it.img)}")` }} />
  : <span className={"wl-po " + cl} style={{ "--h": hue(it.t) }}><i className="mono">{it.cat || ""}</i><b>{it.t}</b><small>{it.y || ""}</small></span>);
const at0 = (e) => { const r = e.currentTarget.getBoundingClientRect(); return [Math.min(r.left, window.innerWidth - 260), r.bottom + 6]; };

export default function CinemaWatchlist({ at, salle = [], Tape }) {
  const W = useMemo(() => at.config?.cinema_wl || depart(), [at.config?.cinema_wl]);
  const save = (w) => at.saveConfig({ cinema_wl: { ...w } }).catch(() => toast.error("Pas enregistré"));
  const [k, setK] = useState("film"); const [q, setQ] = useState(""); const [open, setOpen] = useState(null);
  const file = useRef(null); const imgFor = useRef(null);
  const itOf = (id) => W.items[id] || WL_CAT.find((x) => x.id === id);
  const dans = (id) => W.listes.filter((l) => l.ids.includes(id));
  const genres = (ids) => { const n = {}; ids.forEach((id) => (itOf(id)?.g || []).forEach((g) => { n[g] = (n[g] || 0) + 1; })); return Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 5).map((x) => x[0]); };
  const L = W.listes.filter((l) => l.k === k);
  const nb = (kk) => new Set(W.listes.filter((l) => l.k === kk).flatMap((l) => l.ids)).size;

  const nouvelle = async (it) => { const n = await labPrompt("Le nom de la liste", ""); if (!n || !n.trim()) return null; const l = { id: "wl" + uid(), nom: n.trim().slice(0, 40), k: it?.k || k, ids: [] }; return l; };
  const ajouter = (e, it) => {
    const [x, y] = at0(e);
    const mettre = (l, neuve) => { const w = { ...W, items: { ...W.items, [it.id]: W.items[it.id] || { ...it } }, listes: neuve ? [...W.listes, { ...l, ids: [it.id] }] : W.listes.map((v) => (v.id === l.id ? { ...v, ids: [it.id, ...v.ids.filter((i) => i !== it.id)] } : v)) }; save(w); toast.success(`${it.t} → ${l.nom}`); };
    showMenu(x, y, [...W.listes.filter((l) => l.k === it.k).map((l) => ({ label: l.nom, on: l.ids.includes(it.id), onClick: () => (l.ids.includes(it.id) ? save({ ...W, listes: W.listes.map((v) => (v.id === l.id ? { ...v, ids: v.ids.filter((i) => i !== it.id) } : v)) }) : mettre(l)) })),
      "-", { label: "Dans une nouvelle liste…", onClick: async () => { const l = await nouvelle(it); if (l) mettre(l, true); } }], it.t);
  };
  const menuIt = (e, id, l) => {
    e.preventDefault(); const [x, y] = at0(e); const it = itOf(id); if (!it) return;
    showMenu(x, y, [
      { label: W.vus?.[id] ? "Vu" : "Marquer comme vu", on: !!W.vus?.[id], onClick: () => { const vus = { ...(W.vus || {}) }; if (vus[id]) delete vus[id]; else vus[id] = Date.now(); save({ ...W, vus }); } },
      { label: "Ranger aussi dans…", onClick: () => ajouter({ currentTarget: e.currentTarget }, it) },
      { label: "Mettre une affiche…", onClick: () => { imgFor.current = id; file.current?.click(); } },
      ...(l ? ["-", { label: `Retirer de « ${l.nom} »`, danger: true, onClick: () => save({ ...W, listes: W.listes.map((v) => (v.id === l.id ? { ...v, ids: v.ids.filter((i) => i !== id) } : v)) }) }] : []),
    ], it.t);
  };
  const affiche = async (f) => { const id = imgFor.current; imgFor.current = null; if (!f || !id) return; try { const r = await atelierApi.upload(f); const it = itOf(id); save({ ...W, items: { ...W.items, [id]: { ...it, img: r.url || r.path || r.id } } }); } catch (_) { toast.error("Image non envoyée"); } };
  const menuListe = (e, l) => { const [x, y] = at0(e); showMenu(x - 160, y, [
    { label: "Renommer…", onClick: async () => { const n = await labPrompt("Le nom de la liste", l.nom); if (n && n.trim()) save({ ...W, listes: W.listes.map((v) => (v.id === l.id ? { ...v, nom: n.trim().slice(0, 40) } : v)) }); } },
    { label: "Supprimer la liste", danger: true, onClick: () => { setOpen(null); save({ ...W, listes: W.listes.filter((v) => v.id !== l.id) }); } }], l.nom); };
  const manuel = (e) => { const t = q.trim(); if (!t) return; const [x, y] = at0(e);
    showMenu(x, y, [{ label: "C'est un film", onClick: () => ajouter({ currentTarget: e.currentTarget }, { id: "wm" + uid(), t: t.slice(0, 80), k: "film", y: "", cat: "", g: [] }) },
      { label: "C'est une série", onClick: () => ajouter({ currentTarget: e.currentTarget }, { id: "wm" + uid(), t: t.slice(0, 80), k: "serie", y: "", cat: "", g: [] }) }]); };

  const tete = (
    <div className="wl-head">
      <div className="wl-seg" role="tablist">{[["film", "Films"], ["serie", "Séries"]].map(([kk, l]) => <button key={kk} role="tab" aria-selected={k === kk} className={k === kk ? "on" : ""} onClick={() => { setK(kk); setOpen(null); }} data-testid={`wl-${kk}`}>{l}<small>{nb(kk)}</small></button>)}</div>
      <label className="wl-q"><IoSearch size={18} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher n'importe quel film, n'importe quelle série…" aria-label="Chercher un film ou une série" data-testid="wl-q" /></label>
      <button type="button" className="cn-btn sm" onClick={async () => { const l = await nouvelle(); if (l) save({ ...W, listes: [...W.listes, l] }); }}><IoAdd size={16} />Nouvelle liste</button>
    </div>);
  let corps;
  const t = q.trim().toLowerCase();
  if (t) {
    const R = WL_CAT.filter((x) => `${x.t} ${x.cat} ${x.g.join(" ")}`.toLowerCase().includes(t)).sort((a, b) => (a.k === k ? 0 : 1) - (b.k === k ? 0 : 1)).slice(0, 40);
    corps = (<section className="wl-res">{R.map((x) => { const D = dans(x.id); return (
      <div key={x.id} className="wl-r"><button className="wl-r-po" onClick={(e) => ajouter(e, x)}><Po it={itOf(x.id) || x} cl="sm" /></button>
        <span className="wl-r-tx"><b>{x.t}</b><small>{x.k === "serie" ? "Série" : "Film"} · {x.y} · {x.cat}</small><span className="wl-chips">{x.g.slice(0, 3).map((g) => <i key={g}>{g}</i>)}</span></span>
        <button className={"wl-r-add" + (D.length ? " ok" : "")} onClick={(e) => ajouter(e, x)} aria-label={D.length ? "Déjà dans une liste" : "Ajouter à une liste"}>{D.length ? <><IoCheckmark size={16} /><span>{D[0].nom}</span></> : <IoAdd size={16} />}</button></div>); })}
      <div className="wl-r manuel"><span className="wl-r-tx"><b>« {q.trim()} »</b><small>Pas dans le catalogue ?</small></span><button className="cn-btn sm" onClick={manuel}><IoAdd size={16} />L'ajouter à la main</button></div>
    </section>);
  } else if (open && W.listes.find((l) => l.id === open)) {
    const l = W.listes.find((x) => x.id === open); const G = genres(l.ids);
    corps = (<section className="wl-open"><header className="wl-oh"><button className="sh-back" onClick={() => setOpen(null)} aria-label="Retour aux listes"><IoChevronBack size={18} /></button><div><h2>{l.nom}</h2><small>{l.ids.length} {k === "serie" ? "série" : "film"}{l.ids.length > 1 ? "s" : ""}</small></div><span className="wl-chips">{G.map((g) => <i key={g}>{g}</i>)}</span><button className="cn-btn ic" onClick={(e) => menuListe(e, l)} aria-label="Plus d'actions"><IoEllipsisHorizontal size={18} /></button></header>
      {l.ids.length ? <div className="wl-grid">{l.ids.map((id, i) => { const it = itOf(id); return it ? (
        <button key={id} className={"wl-card" + (W.vus?.[id] ? " vu" : "")} style={{ "--i": i }} onClick={(e) => menuIt(e, id, l)} onContextMenu={(e) => menuIt(e, id, l)}><Po it={it} /><b>{it.t}</b><small>{it.y}{W.vus?.[id] ? " · Vu" : ""}</small></button>) : null; })}</div>
        : <p className="cn-empty">Cette liste attend ses premiers titres : cherche-les en haut.</p>}
    </section>);
  } else {
    const T = WL_CAT.filter((x) => x.k === k && !dans(x.id).length).slice(0, 18);
    corps = (<>
      {salle.length > 0 && Tape && <section className="cn-wl-salle"><header className="wl-th"><h3>À voir dans ta salle</h3><small className="mono">待</small></header><div className="cn-grid">{salle.map((r) => Tape(r))}</div></section>}
      <section className="wl-lists">{L.map((l, i) => { const G = genres(l.ids); const it = l.ids.length && itOf(l.ids[0]); return (
        <button key={l.id} className="wl-list" style={{ "--i": i }} onClick={() => setOpen(l.id)} onContextMenu={(e) => { e.preventDefault(); menuListe(e, l); }} data-testid={`wl-liste-${l.id}`}>
          <span className="wl-list-po">{it ? <Po it={it} /> : <span className="wl-po vide"><b>{l.nom}</b></span>}</span>
          <span className="wl-list-tx"><b>{l.nom}</b><small>{l.ids.length} {k === "serie" ? "série" : "film"}{l.ids.length > 1 ? "s" : ""}</small><span className="wl-chips">{G.map((g) => <i key={g}>{g}</i>)}</span></span></button>); })}</section>
      {T.length > 0 && <section className="wl-tend"><header className="wl-th"><h3>À découvrir</h3><small className="mono">{k === "serie" ? "SÉRIES" : "FILMS"}</small></header>
        <div className="wl-grid">{T.map((x, i) => <button key={x.id} className="wl-card" style={{ "--i": i }} onClick={(e) => ajouter(e, x)}><Po it={x} /><i className="wl-plus"><IoAdd size={16} /></i><b>{x.t}</b><small>{x.y} · {x.cat}</small></button>)}</div></section>}
    </>);
  }
  return (<div className="cn-page in" data-testid="cinema-watchlist">{tete}{corps}<input ref={file} type="file" accept="image/*" hidden onChange={(e) => { affiche(e.target.files?.[0]); e.target.value = ""; }} /></div>);
}
