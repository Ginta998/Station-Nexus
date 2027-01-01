// Composer (31 déc. 2026, Brichel) : une rangée se règle en trois questions, dans l'ordre. Quelles œuvres, cartes ou objets, quelle disposition. Le style vient du thème.
import { useEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { IoClose } from "react-icons/io5";
import { posterUrl } from "@/lib/api";
import { BLOCS, useBlocs } from "@/lib/blocs";
import { annulerCompo, changeRangee, compo, dispoDe, enleve, glisse, kanjiDe, nomDe, oeuvresDe, PERSO, useCompo, vraieDispo } from "@/lib/accueil";
import { useObjs } from "@/components/nexus/HomeBlocs";
import { Mini } from "@/components/nexus/Explorer";
import { regler, versItem, versRangee } from "@/components/nexus/ComposerBarres";

const ETAPES = ["Œuvres", "Forme", "Pose"];
const Tuile = ({ on, off, titre, dit, onClick, tid, children }) => <button type="button" className={"cpo-t" + (on ? " on" : "")} aria-pressed={!!on} disabled={off} onClick={onClick} data-testid={tid}>{children}<b>{titre}</b>{dit && <small>{dit}</small>}</button>;

export default function Composer({ all, cats, plan }) {
  const { on, sel, et } = useCompo(), look = useBlocs(), objs = useObjs(all, cats), corps = useRef(null);
  const covers = useMemo(() => Object.fromEntries(all.filter((x) => x.has_poster).map((x) => [x.id, posterUrl(x.id, x.updated_at, 480)])), [all]);
  const rayons = useMemo(() => [...cats].sort((a, b) => (a.order || 0) - (b.order || 0)).map((c) => ({ ...c, list: objs.filter((x) => x.it.category === c.key) })).filter((c) => c.list.length), [cats, objs]);
  const toutes = useMemo(() => rayons.flatMap((r) => r.list), [rayons]);
  const r = plan.rangees.find((x) => x.id === sel), perso = !!r?.s.r, ajout = sel[0] === "+" ? +sel.slice(1) : -1;
  useEffect(() => { corps.current?.scrollTo(0, 0); }, [sel, et]);
  useEffect(() => () => compo({ on: false, sel: "", otee: null }), []);
  const fermer = () => { if (r && !perso && !oeuvresDe(r, rayons, toutes).length) enleve("r:" + r.id); compo({ sel: "" }); };
  const finir = () => { fermer(); compo({ on: false, sel: "" }); };
  useEffect(() => { const f = (e) => { if (e.key === "Escape" && !e.defaultPrevented) { if (sel) fermer(); } }; window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); }); // eslint-disable-line react-hooks/exhaustive-deps
  if (!on) return null;
  const pose = (p) => changeRangee(r.id, p);
  // ce qu'on peut glisser ici : une rangée à soi, une rangée du visiteur, un bloc rangé
  const met = (k, x) => { glisse(ajout, k, x); if (x && !x.s.r) regler(x.id); else { compo({ sel: "" }); versItem(k); } };
  const absents = ajout < 0 ? [] : [...Object.keys(PERSO).filter((k) => !plan.rangees.some((x) => x.s.r === k)).map((k) => ({ k: "p_" + k, nom: PERSO[k][0], kj: PERSO[k][1], dit: PERSO[k][2], f: () => met("r:p_" + k, { id: "p_" + k, s: { r: k }, o: 0, v: "face" }) })), ...BLOCS.filter((b) => !["explorer", "sorties", "rapide"].includes(b.key) && !plan.page.includes(b.key)).map((b) => ({ k: b.key, nom: b.label, kj: b.kj, dit: b.v[0][2], f: () => met(b.key) }))];
  const list = r ? (perso ? toutes.slice(0, 4) : oeuvresDe(r, rayons, toutes)) : [], n = perso ? 9 : list.length, vu = list.length ? list : toutes;
  // une rangée neuve d'une seule œuvre : en grand, avec son objet ; dès que l'artiste choisit lui-même, on n'y touche plus
  const oeuvre = (id) => { const w = r.s.w.includes(id) ? r.s.w.filter((x) => x !== id) : [...r.s.w, id]; pose({ s: { w }, ...(r.neuf ? (w.length === 1 ? { o: 1, v: "grand" } : { o: 0, v: "face" }) : null) }); };
  const type = (o) => { if (o === r.o) return; const x = { ...r, o }, va = dispoDe(x).some(([k, , m]) => k === r.v && n >= m) && r.v !== "face"; pose({ o, neuf: 0, v: va ? r.v : o && n > 2 ? "tranche" : "face" }); };
  const src = r && (r.s.w ? "w" : r.s.d ? "d" : "g"), tout_ = [["", "Tous les genres", "全"], ...rayons.map((c) => [c.key, c.label, c.kanji])];
  const E = r && [
    () => <>
      <div className="cpo-s" role="group" aria-label="Quelles œuvres">{[["w", "Mon choix"], ["d", "Dernières"], ["g", "Un genre"]].map(([k, l]) => <button type="button" key={k} className={src === k ? "on" : ""} aria-pressed={src === k} onClick={() => src !== k && pose({ s: k === "w" ? { w: list.slice(0, r.neuf ? 0 : 12).map((x) => x.id) } : k === "d" ? { d: 3, g: r.s.g || "" } : { g: r.s.g || "" } })} data-testid={"compo-src-" + k}>{l}</button>)}</div>
      {src === "w" ? <div className="cpo-o">{toutes.map((x) => { const i = r.s.w.indexOf(x.id); return <button type="button" key={x.id} className={i >= 0 ? "on" : ""} aria-pressed={i >= 0} onClick={() => oeuvre(x.id)} data-testid={"compo-oeuvre-" + x.id}><span>{covers[x.id] ? <img src={covers[x.id]} alt="" loading="lazy" /> : <i lang="ja">{x.emblem}</i>}{i >= 0 && <u>{i + 1}</u>}</span><b>{x.title}</b></button>; })}</div>
        : <>{src === "d" && <><h4>Combien ?</h4><div className="cpo-s">{[1, 3, 6, 10].map((k) => <button type="button" key={k} className={r.s.d === k ? "on" : ""} aria-pressed={r.s.d === k} onClick={() => pose({ s: { ...r.s, d: k } })}>{k}</button>)}</div></>}
          <h4>{src === "d" ? "De quel genre ?" : "Quel genre ?"}</h4><div className="cpo-g">{tout_.map(([k, l, j]) => <button type="button" key={k} className={(r.s.g || "") === k ? "on" : ""} aria-pressed={(r.s.g || "") === k} onClick={() => pose({ s: { ...r.s, g: k } })} data-testid={"compo-genre-" + (k || "tous")}><i lang="ja" aria-hidden="true">{j || l[0]}</i>{l}</button>)}</div></>}
    </>,
    () => <div className="cpo-ts"><Tuile on={!r.o} titre="Cartes" onClick={() => type(0)} tid="compo-cartes"><Mini list={vu} covers={covers} look={look} objets={false} /></Tuile><Tuile on={!!r.o} titre="Objets" onClick={() => type(1)} tid="compo-objets"><Mini list={vu} covers={covers} look={look} objets v={vu.length > 2 ? "tranche" : "face"} /></Tuile></div>,
    () => <div className="cpo-ts">{[...dispoDe(r)].sort((a, b) => (n < a[2]) - (n < b[2])).map(([k, l, m]) => <Tuile key={k} on={vraieDispo(r, n) === k} off={n < m} titre={l} dit={n < m ? `À partir de ${m} œuvres` : ""} onClick={() => { pose({ v: k, neuf: 0 }); versRangee(r.id); }} tid={"compo-dispo-" + k}><Mini list={vu} covers={covers} look={look} objets={!!r.o} v={n < m ? "face" : k} /></Tuile>)}</div>,
  ][et];
  return createPortal(<>
    <div className="cpo-bas" data-testid="compo-bas"><button type="button" onClick={annulerCompo} data-testid="compo-annuler">Annuler</button><span>Compose ton accueil</span><button type="button" className="fort" onClick={finir} data-testid="compo-terminer">Terminer</button></div>
    {ajout >= 0 && <aside className="cpo" aria-label="Ajouter ici" data-testid="compo-panneau"><header><strong>Ajouter ici</strong><button type="button" className="cpo-x" onClick={fermer} aria-label="Fermer"><IoClose size={22} /></button></header>
      <div className="cpo-c cpo-aj">{rayons.map((c) => <button type="button" key={c.key} onClick={() => { const id = "r" + Date.now().toString(36); met("r:" + id, { id, s: { g: c.key }, o: 0, v: "face" }); }} data-testid={"compo-met-g-" + c.key}><i lang="ja" aria-hidden="true">{c.kanji || "棚"}</i><span><b>{c.label}</b><small>{c.list.length > 1 ? `Mes ${c.list.length} œuvres de ce genre` : "Mon œuvre de ce genre"}</small></span></button>)}
        <button type="button" onClick={() => { const id = "r" + Date.now().toString(36); met("r:" + id, { id, s: { w: [] }, o: 0, v: "face", neuf: 1 }); }} data-testid="compo-met-choix"><i lang="ja" aria-hidden="true">選</i><span><b>Mon choix</b><small>Les œuvres que je prends une par une</small></span></button>
        {absents.map((a) => <button type="button" key={a.k} onClick={a.f} data-testid={"compo-met-" + a.k}><i lang="ja" aria-hidden="true">{a.kj}</i><span><b>{a.nom}</b><small>{a.dit}</small></span></button>)}
        <h4>Amener ici ce qui est ailleurs</h4>
        {plan.page.map((k, j) => { if (j === ajout || j === ajout - 1) return null; const x = k.startsWith("r:") && plan.rangees.find((y) => "r:" + y.id === k), b = !x && BLOCS.find((y) => y.key === k); return !x && !b ? null : <button type="button" key={k} onClick={() => met(k)} data-testid={"compo-amene-" + k}><i lang="ja" aria-hidden="true">{x ? kanjiDe(x, rayons) : b.kj}</i><span><b>{x ? nomDe(x, rayons, 2) : b.label}</b></span></button>; })}</div></aside>}
    {r && <aside className="cpo" aria-label="Régler la rangée" data-testid="compo-panneau"><em lang="ja" aria-hidden="true">{kanjiDe(r, rayons)}</em>
      <header><label><input value={r.t || ""} placeholder={nomDe({ ...r, t: "" }, rayons, n)} maxLength={48} onChange={(e) => pose({ t: e.target.value.replace(/[<>]/g, "") })} aria-label="Nom de la rangée" data-testid="compo-nom" /></label><button type="button" className="cpo-x" onClick={fermer} aria-label="Fermer"><IoClose size={22} /></button></header>
      <nav>{ETAPES.map((l, i) => (perso && !i ? null : <button type="button" key={l} className={et === i ? "on" : ""} aria-current={et === i ? "step" : undefined} disabled={i > 0 && !n} onClick={() => compo({ et: i })} data-testid={"compo-etape-" + i}>{l}</button>))}</nav>
      <div className="cpo-c" ref={corps}>{E()}
        {et > 0 && <p className="cpo-n">Le style des cartes et des objets vient du thème. <button type="button" onClick={() => { finir(); window.dispatchEvent(new CustomEvent("nx-studio", { detail: "cartes" })); }}>Ouvrir le thème</button></p>}</div>
    </aside>}</>, document.body);
}
