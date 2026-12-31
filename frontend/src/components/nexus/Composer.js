// Composer (31 déc. 2026, Brichel) : une rangée se règle en trois questions, dans l'ordre. Quelles œuvres, cartes ou objets, quelle disposition. Le style vient du thème.
import { useEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { IoCheckmark, IoClose } from "react-icons/io5";
import { posterUrl } from "@/lib/api";
import { useBlocs } from "@/lib/blocs";
import { annulerCompo, compo, dispoDe, garder, kanjiDe, nomDe, oeuvresDe, useAccueil, useCompo, vraieDispo } from "@/lib/accueil";
import { useObjs } from "@/components/nexus/HomeBlocs";
import { Mini } from "@/components/nexus/Explorer";
import { versRangee } from "@/components/nexus/ComposerBarres";

const ETAPES = ["Œuvres", "Cartes ou objets", "Disposition"];
const Tuile = ({ on, off, titre, dit, onClick, tid, children }) => <button type="button" className={"cpo-t" + (on ? " on" : "")} aria-pressed={!!on} disabled={off} onClick={onClick} data-testid={tid}>{children}<b>{titre}</b>{dit && <small>{dit}</small>}</button>;

export default function Composer({ all, cats, sortiesObjets }) {
  const { on, sel, et } = useCompo(), acc = useAccueil(), look = useBlocs(), objs = useObjs(all, cats), corps = useRef(null);
  const covers = useMemo(() => Object.fromEntries(all.filter((x) => x.has_poster).map((x) => [x.id, posterUrl(x.id, x.updated_at, 480)])), [all]);
  const rayons = useMemo(() => [...cats].sort((a, b) => (a.order || 0) - (b.order || 0)).map((c) => ({ ...c, list: objs.filter((x) => x.it.category === c.key) })).filter((c) => c.list.length), [cats, objs]);
  const toutes = useMemo(() => rayons.flatMap((r) => r.list), [rayons]);
  const R = acc.rangees || [], r = R.find((x) => x.id === sel), so = sel === "sorties";
  useEffect(() => { corps.current?.scrollTo(0, 0); }, [sel, et]);
  useEffect(() => () => compo({ on: false, sel: "", otee: null }), []);
  const fermer = () => { if (r && !oeuvresDe(r, rayons, toutes).length) garder({ rangees: R.filter((x) => x !== r) }); compo({ sel: "" }); };
  const finir = () => { fermer(); compo({ on: false, sel: "" }); };
  useEffect(() => { const f = (e) => { if (e.key === "Escape" && !e.defaultPrevented) { if (sel) fermer(); } }; window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); }); // eslint-disable-line react-hooks/exhaustive-deps
  if (!on) return null;
  const pose = (p) => garder({ rangees: R.map((x) => (x === r ? { ...r, ...p } : x)) });
  const list = r ? oeuvresDe(r, rayons, toutes) : [], n = list.length, vu = list.length ? list : toutes;
  // une rangée neuve d'une seule œuvre : en grand, avec son objet ; dès que l'artiste choisit lui-même, on n'y touche plus
  const oeuvre = (id) => { const w = r.s.w.includes(id) ? r.s.w.filter((x) => x !== id) : [...r.s.w, id]; pose({ s: { w }, ...(r.neuf ? (w.length === 1 ? { o: 1, v: "grand" } : { o: 0, v: "face" }) : null) }); };
  const type = (o) => { if (o === r.o) return; const x = { ...r, o }, va = dispoDe(x).some(([k, , m]) => k === r.v && n >= m) && r.v !== "face"; pose({ o, neuf: 0, v: va ? r.v : o && n > 2 ? "tranche" : "face" }); };
  const src = r && (r.s.w ? "w" : r.s.d ? "d" : "g"), tout_ = [["", "Tous les genres", "全"], ...rayons.map((c) => [c.key, c.label, c.kanji])];
  const E = r && [
    () => <>
      <div className="cpo-s" role="group" aria-label="Quelles œuvres">{[["w", "Mon choix"], ["d", "Mes dernières"], ["g", "Un genre"]].map(([k, l]) => <button type="button" key={k} className={src === k ? "on" : ""} aria-pressed={src === k} onClick={() => src !== k && pose({ s: k === "w" ? { w: list.slice(0, r.neuf ? 0 : 12).map((x) => x.id) } : k === "d" ? { d: 3, g: r.s.g || "" } : { g: r.s.g || "" } })} data-testid={"compo-src-" + k}>{l}</button>)}</div>
      {src === "w" ? <div className="cpo-o">{toutes.map((x) => { const i = r.s.w.indexOf(x.id); return <button type="button" key={x.id} className={i >= 0 ? "on" : ""} aria-pressed={i >= 0} onClick={() => oeuvre(x.id)} data-testid={"compo-oeuvre-" + x.id}><span>{covers[x.id] ? <img src={covers[x.id]} alt="" loading="lazy" /> : <i lang="ja">{x.emblem}</i>}{i >= 0 && <u>{i + 1}</u>}</span><b>{x.title}</b></button>; })}</div>
        : <>{src === "d" && <><h4>Combien ?</h4><div className="cpo-s">{[1, 3, 6, 10].map((k) => <button type="button" key={k} className={r.s.d === k ? "on" : ""} aria-pressed={r.s.d === k} onClick={() => pose({ s: { ...r.s, d: k } })}>{k}</button>)}</div></>}
          <h4>{src === "d" ? "De quel genre ?" : "Quel genre ?"}</h4><div className="cpo-g">{tout_.map(([k, l, j]) => <button type="button" key={k} className={(r.s.g || "") === k ? "on" : ""} aria-pressed={(r.s.g || "") === k} onClick={() => pose({ s: { ...r.s, g: k } })} data-testid={"compo-genre-" + (k || "tous")}><i lang="ja" aria-hidden="true">{j || l[0]}</i>{l}</button>)}</div></>}
    </>,
    () => <div className="cpo-ts"><Tuile on={!r.o} titre="Cartes" dit="L'image de chaque œuvre" onClick={() => type(0)} tid="compo-cartes"><Mini list={vu} covers={covers} look={look} objets={false} /></Tuile><Tuile on={!!r.o} titre="Objets" dit="Le livre, le vinyle, le boîtier" onClick={() => type(1)} tid="compo-objets"><Mini list={vu} covers={covers} look={look} objets v={vu.length > 2 ? "tranche" : "face"} /></Tuile></div>,
    () => <div className="cpo-ts">{[...dispoDe(r)].sort((a, b) => (n < a[2]) - (n < b[2])).map(([k, l, m]) => <Tuile key={k} on={vraieDispo(r, n) === k} off={n < m} titre={l} dit={n < m ? `À partir de ${m} œuvres` : ""} onClick={() => { pose({ v: k, neuf: 0 }); versRangee(r.id); }} tid={"compo-dispo-" + k}><Mini list={vu} covers={covers} look={look} objets={!!r.o} v={n < m ? "face" : k} /></Tuile>)}</div>,
  ][et];
  return createPortal(<>
    <div className="cpo-bas" data-testid="compo-bas"><button type="button" onClick={annulerCompo} data-testid="compo-annuler">Annuler</button><span>Compose ton accueil</span><button type="button" className="fort" onClick={finir} data-testid="compo-terminer"><IoCheckmark size={22} aria-hidden="true" />Terminer</button></div>
    {(r || so) && <aside className="cpo" aria-label="Régler la rangée" data-testid="compo-panneau">
      <header><label>{so ? <strong>Dernières sorties</strong> : <><i lang="ja" aria-hidden="true">{kanjiDe(r, rayons)}</i><input value={r.t || ""} placeholder={nomDe({ ...r, t: "" }, rayons, n)} maxLength={48} onChange={(e) => pose({ t: e.target.value.replace(/[<>]/g, "") })} aria-label="Nom de la rangée" data-testid="compo-nom" /></>}</label><button type="button" className="cpo-x" onClick={fermer} aria-label="Fermer"><IoClose size={26} /></button></header>
      {!so && <nav>{ETAPES.map((l, i) => <button type="button" key={l} className={et === i ? "on" : ""} aria-current={et === i ? "step" : undefined} disabled={i > 0 && !n} onClick={() => compo({ et: i })} data-testid={"compo-etape-" + i}><i>{i + 1}</i>{l}</button>)}</nav>}
      <div className="cpo-c" ref={corps}>{so ? <div className="cpo-ts">{[["Cartes", 0], ["Objets", 1]].map(([l, o]) => <Tuile key={l} on={sortiesObjets === !!o} titre={l} onClick={() => garder({ sorties: o })} tid={"compo-sorties-" + o}><Mini list={toutes} covers={covers} look={look} objets={!!o} /></Tuile>)}</div> : E()}
        {(so || et > 0) && <p className="cpo-n">Le style des cartes et des objets vient du thème. <button type="button" onClick={() => { finir(); window.dispatchEvent(new CustomEvent("nx-studio", { detail: "cartes" })); }}>Ouvrir le thème</button></p>}</div>
      <footer>{!so && et > 0 && <button type="button" onClick={() => compo({ et: et - 1 })}>Retour</button>}<button type="button" className="fort" disabled={!so && !n} onClick={() => (so || et === 2 ? fermer() : compo({ et: et + 1 }))} data-testid="compo-suivant">{!so && !n ? "Touche une œuvre" : so || et === 2 ? "C'est bon" : "Suivant"}</button></footer>
    </aside>}</>, document.body);
}
