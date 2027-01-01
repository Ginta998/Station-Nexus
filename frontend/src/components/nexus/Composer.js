// Composer (31 déc. 2026, puis 1er janv. 2027, Brichel) : ce qu'on ajoute se voit, par sections et par modèles ; une rangée se règle en trois pages : ses œuvres, son modèle, son style.
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoClose } from "react-icons/io5";
import { bgUrl, posterUrl } from "@/lib/api";
import { avecStyle, lookDe, BLOCS, blocOf, CARTE, ETAGERES, HAB, OBJ_SURVOL, AMBIANCES, TEXTE, useBlocs } from "@/lib/blocs";
import { toast } from "sonner";
import { annulerCompo, changeRangee, compo, depuisLeTheme, DISPO, enleve, formatRangee, posesDe, estNote, fondNote, FICHES, garder, glisse, habDe, modele, nomDe, oeuvresDe, regleBloc, revenirAMaPage, SOURCES, sourceDe, stylePartout, useAccueil, useCompo, vraieDispo } from "@/lib/accueil";
import { progressOf, useObjs } from "@/components/nexus/HomeBlocs";
import { Effet, Mini } from "@/components/nexus/Explorer";
import { FicheMini } from "@/components/nexus/PageOeuvre";
import { Tailles } from "@/components/TextSizeButton";
import MiniBloc from "@/components/nexus/MiniBlocs";
import { ReglerFond } from "@/components/nexus/FondBloc";
import ChoisirSorties, { enSortie } from "@/components/nexus/ChoisirSorties";
import { Ecrire } from "@/components/nexus/BlocsLibres";
import { regler, versItem, versRangee } from "@/components/nexus/ComposerBarres";

const ETAPES = ["Quoi", "Comment", "Style", "Bloc"]; // ce qu'on montre, puis la manière de le montrer
const SECTIONS = [[0, "Des œuvres"], [3, "Un texte"], [2, "Un bloc"]]; const ECRITS = (k) => k === "soutien" || estNote(k);
// une image qu'on touche : elle ne se dessine que lorsqu'elle approche, pour que le menu reste léger
const Tuile = ({ on, off, titre, dit, onClick, tid, children }) => { const ref = useRef(null), [la, setLa] = useState(false);
  useEffect(() => { if (!("IntersectionObserver" in window)) { setLa(true); return undefined; } const o = new IntersectionObserver(([x]) => { if (x.isIntersecting) { setLa(true); o.disconnect(); } }, { rootMargin: "260px" }); o.observe(ref.current); return () => o.disconnect(); }, []);
  return <button type="button" ref={ref} className={"cpo-t" + (on ? " on" : "")} aria-pressed={!!on} disabled={off} onClick={onClick} data-testid={tid}><span className="cpo-v">{la && children}</span><b>{titre}</b>{dit && <small>{dit}</small>}</button>; };
const Mots = ({ o, v, onPick, tid }) => <div className="cpo-s">{o.map(([k, l]) => <button type="button" key={k} className={(v || "") === k ? "on" : ""} aria-pressed={(v || "") === k} onClick={() => onPick(k)} data-testid={tid && tid + "-" + (k || "origine")}>{l}</button>)}</div>;
// l'arrivée choisie se joue tout de suite
const rejouer = () => setTimeout(() => document.querySelectorAll(".sx-exp .xp-c").forEach((e) => e.getAnimations().forEach((a) => { if (/^xp/.test(a.animationName || "")) { a.cancel(); a.play(); } })), 80);

// le nom de la Station : ses champs, dans ce panneau ; le résultat se voit au-dessus
function SonTexte({ k }) {
  const ref = useRef(null); useEffect(() => { const e = ref.current, ev = (d) => window.dispatchEvent(new CustomEvent(k === "vision" ? "nx-vision" : "nx-banniere", { detail: d })); ev({ dans: e, fini: () => compo({ et: 0 }) }); return () => ev({ ferme: 1 }); }, [k]);
  return <div ref={ref} className={k === "vision" ? "bn-dans sx-vision-dans" : "cinehead bn bn-dans"} />;
}
// Cartes ou objets : le premier choix, celui qui décide de la suite
const Genre = ({ o, onPick, list, covers, look }) => <div className="cpo-ts cpo-ge">{[[0, "Cartes", "Les affiches"], [1, "Objets", "Livres, cassettes, vinyles"]].map(([x, l, dit]) => <Tuile key={x} on={!!o === !!x} titre={l} dit={dit} onClick={() => onPick(x)} tid={"compo-genre-" + (x ? "objets" : "cartes")}><Mini list={list} covers={covers} look={look} objets={!!x} /></Tuile>)}</div>;
// La taille et les espaces, qu'on fait glisser : la rangée change au-dessus, tout de suite
// Les œuvres d'un côté, le bloc de l'autre
function Mesures({ k, h, r }) {
  const o = r.o ? "objets" : "cartes", ecran = r.v === "grand", L = [["tz", `Taille des ${o}`, 50, 160, 5, 100, "%"], ...(ecran ? [] : [["ec", `Espace entre les ${o}`, 0, 300, 10, { serre: 50, large: 170 }[h.air] || 100, "%"]]), ...(ecran ? [["hb", "Hauteur du bloc", 50, 180, 5, 100, "%"]] : []), ["hv", "Vide au-dessus et au-dessous du bloc", 0, 120, 4, null, ""]];
  const t = useRef(0), pose = (p) => { cancelAnimationFrame(t.current); t.current = requestAnimationFrame(() => regleBloc(k, p)); };
  return <div className="cpo-me">{L.map(([c, nom, a, b, pas, d, u]) => { const v = h[c] ?? d; return <label key={c}><span>{nom}<i>{v == null ? "Du thème" : v + u}</i></span><input type="range" min={a} max={b} step={pas} value={v ?? 20} onChange={(e) => pose({ [c]: +e.target.value })} style={{ "--p": ((v ?? 20) - a) / (b - a) }} data-testid={"compo-mesure-" + c} /></label>; })}
    {r.v === "paysage" && (h.tz || 100) > 100 && <p className="cpo-p">Sur un téléphone, une carte en paysage prend déjà toute la largeur : elle grandit surtout sur un grand écran.</p>}
    {["tz", "ec", "hv", "hb"].some((c) => h[c] != null) && <button type="button" onClick={() => pose({ tz: undefined, ec: undefined, hv: undefined, hb: undefined })} data-testid="compo-mesure-origine">Remettre comme au départ</button>}</div>;
}
// Ce qu'on montre : la même question pour ajouter une rangée et pour la changer ; rien ici ne touche au présentoir
function Quoi({ s, pose, rayons, toutes, covers, list }) {
  const k = sourceDe(s), B = ({ v, on, onClick, tid, children }) => <button type="button" className={on ? "on" : ""} aria-pressed={on} onClick={onClick} data-testid={tid} key={v}>{children}</button>;
  const va = (x) => x !== k && pose(x === "tout" ? {} : x === "g" ? { g: s.g || rayons[0]?.key || "" } : x === "w" ? { w: list ? list.slice(0, 12).map((y) => y.id) : toutes.slice(0, 4).map((y) => y.id) } : x === "d" ? { d: 6, g: "" } : { r: x });
  return <><div className="cpo-q">{SOURCES.map(([x, l, dit]) => <button type="button" key={x} className={k === x ? "on" : ""} aria-pressed={k === x} onClick={() => va(x)} data-testid={"compo-src-" + x}><b>{l}</b><small>{dit}</small></button>)}</div>
    {k === "g" && <><h4>Quel genre ?</h4><div className="cpo-g">{rayons.map((c) => B({ v: c.key, on: s.g === c.key, onClick: () => pose({ g: c.key }), tid: "compo-genre-" + c.key, children: c.label }))}</div></>}
    {k === "d" && <><h4>Lesquelles ?</h4><div className="cpo-g">{[[0, "Tout le récent"], [1, "La dernière"], [3, "Les 3 dernières"], [6, "Les 6 dernières"], [10, "Les 10 dernières"], ["u", "Je choisis"]].map(([d, l]) => B({ v: d, on: d === "u" ? !!s.u : d ? s.d === d : s.r === "nouveautes", onClick: () => pose(d === "u" ? { u: s.u || (list || []).slice(0, 6).map(enSortie) } : d ? { d, g: s.g || "" } : { r: "nouveautes" }), tid: "compo-nb-" + d, children: l }))}</div>{s.u ? <ChoisirSorties s={s} pose={pose} toutes={toutes} covers={covers} /> : s.r === "nouveautes" ? <p className="cpo-p">Tout ce qui vient de paraître, nouveaux chapitres compris.</p> : <><h4>De quel genre ?</h4><div className="cpo-g">{[{ key: "", label: "Tous les genres" }, ...rayons].map((c) => B({ v: c.key, on: (s.g || "") === c.key, onClick: () => pose({ ...s, g: c.key }), tid: "compo-genre-" + (c.key || "tous"), children: c.label }))}</div></>}</>}
    {k === "w" && <><h4>Touche tes œuvres, dans l'ordre</h4><div className="cpo-o">{toutes.map((x) => { const i = s.w.indexOf(x.id); return <button type="button" key={x.id} className={i >= 0 ? "on" : ""} aria-pressed={i >= 0} onClick={() => pose({ w: i >= 0 ? s.w.filter((y) => y !== x.id) : [...s.w, x.id] })} data-testid={"compo-oeuvre-" + x.id}><span>{covers[x.id] ? <img src={covers[x.id]} alt="" loading="lazy" /> : <i lang="ja">{x.emblem}</i>}{i >= 0 && <u>{i + 1}</u>}</span><b>{x.title}</b></button>; })}</div></>}</>;
}
// Le style de la rangée : des modèles entiers d'abord, puis chaque effet, montré sur une œuvre
const PAGES = (o, T) => [["Ambiances", null], o ? ["Objet", ["angle", "taille"]] : ["Carte", ["dessin", ...(T.dessin === "nue" ? ["forme", "matiere", "contour"] : []), "taille"]], ["Lumière", ["reflet", "lumiere", ...(T.lumiere !== "aucune" ? ["couleur", "force"] : []), ...(o ? [] : ["miroir", "fond"])]], ["Choisie", ["marque", "vedette", "touche"]], ["Arrivée", ["arrivee"]]];
function Style({ r, look, list, covers, o }) {
  const acc = useAccueil(), [pg, setPg] = useState(0); const st0 = r.st || acc.style, st = st0 && Object.keys(st0).length ? st0 : null, l = lookDe(avecStyle(look, st), o), T = o ? l.objet : l.carte, l2 = { ...l, carte: T }, c = o ? "o" : "c";
  const pose = (x) => changeRangee(r.id, { st: x || {} }), un = (k, v) => { pose(k === "touche" ? { ...st, touche: v } : { ...st, [c]: { ...st?.[c], [k]: v } }); if (k === "arrivee") rejouer(); };
  const petit = list.slice(0, 2), P = PAGES(o, T), n = Math.min(pg, P.length - 1);
  return <><div className="cpo-s cpo-sn">{P.map(([nom], i) => <button type="button" key={nom} className={n === i ? "on" : ""} aria-pressed={n === i} onClick={() => setPg(i)} data-testid={"compo-style-page-" + i}>{nom}</button>)}</div>
    {!n && <div className="cpo-ts cpo-sty"><Tuile on={!st} titre="Comme le thème" onClick={() => pose(null)} tid="compo-style-theme"><Mini list={petit} covers={covers} look={look} objets={o} /></Tuile>
      {Object.entries(AMBIANCES).map(([k, v]) => <Tuile key={k} on={st?.sk === k} titre={v.nom} onClick={() => pose({ ...v.st, sk: k })} tid={"compo-style-" + k}><Mini list={petit} covers={covers} look={avecStyle(look, v.st)} objets={o} /></Tuile>)}</div>}
    {n > 0 && P[n][1].map((k) => { const O = k === "touche" ? OBJ_SURVOL : CARTE[k].o, v0 = k === "touche" ? l.touche || "" : T[k]; return <div key={k}><h4>{k === "touche" ? "Quand on la touche" : CARTE[k].label}</h4><div className="cpo-ts trois">{O.map(([v, nom]) => <Tuile key={v} on={v0 === v} titre={nom} onClick={() => un(k, v)} tid={`compo-${k}-${v || "origine"}`}><Effet list={list} covers={covers} look={l2} objets={o} k={k} v={v} /></Tuile>)}</div></div>; })}
    <button type="button" className="cpo-plus" onClick={() => { stylePartout(st); toast.success("Toutes les rangées ont ce style"); }} data-testid="compo-style-partout">Mettre ce style à toutes les rangées</button></>;
}

// Ce qu'on choisit se voit : une petite rangée dessinée avec ses propres images
const Dessin = ({ im, prem, sous, n = 3 }) => <span className={"cpo-d" + (prem ? " p" : "")}>{Array.from({ length: n }, (_, i) => <span key={i}><i style={{ backgroundImage: `url("${(prem && !i ? im.large : im.debout[i % Math.max(1, im.debout.length)]) || ""}")` }} />{sous && <>{sous !== "etiq" && <u />}{sous !== "titre" && <em />}</>}</span>)}</span>;
// Le format des cartes (1er janv. 2027, Brichel : « il faut pouvoir choisir le format de la carte »)
function Format({ r, h, im, tete }) {
  const f = r.v === "paysage" ? "paysage" : h.fo === "carre" ? "carre" : "debout";
  return <><h4>Le format des cartes</h4><div className="cpo-ts trois">{[["debout", "Debout", im.debout[0]], ["carre", "Carré", im.debout[0]], ["paysage", "Paysage", im.large]].map(([k, nom, src]) => <Tuile key={k} on={f === k} titre={nom} onClick={() => { formatRangee(r.id, k); versRangee(r.id); }} tid={"compo-format-" + k}><span className={"cpo-fm " + k}><i style={{ backgroundImage: `url("${src || ""}")` }} /></span></Tuile>)}</div>
    {f === "paysage" && <p className="cpo-p">Une œuvre sans image en paysage garde son affiche debout.</p>}{f === "carre" && <p className="cpo-p">Le haut et le bas des affiches sont coupés. Parfait pour des pochettes.</p>}
    {f === "debout" && tete && <><h4>La première</h4><Mots o={[["", "En paysage"], ["non", "Comme les autres"]]} v={h.prem === "non" ? "non" : ""} onPick={(v) => regleBloc("r:" + r.id, { prem: v || "oui" })} tid="compo-prem" /></>}</>;
}
// Le bloc lui-même : son fond, son titre, ce qu'on écrit sous les œuvres (avant : dans l'éditeur de thème)
function LeBloc({ k, r, look, im, theme }) {
  const acc = useAccueil(), h = { ...theme, ...habDe(acc, k) }, pose = (p) => regleBloc(k, p), st = r && (r.st || acc.style);
  const T = (o, v, c, tid, f) => <div className="cpo-ts trois">{o.map(([x, l]) => <Tuile key={x} on={(v ?? "") === x} titre={l} onClick={() => pose({ [c]: x })} tid={`${tid}-${x || "rien"}`}>{f(x)}</Tuile>)}</div>;
  return <>
    {r && <><h4>Sous les œuvres</h4>{T([["", "Rien"], ["titre", "Leur titre"], ["etiq", "Étiquettes"], ["deux", "Les deux"]], h.sous ?? "", "sous", "compo-sous", (x) => <Dessin im={im} sous={x} />)}</>}
    <h4>Le fond, d'un bord à l'autre</h4>{T(HAB.fond.o, h.fond, "fond", "compo-fond", (x) => <span className={"cpo-fo f-" + (x || "nu")} style={{ backgroundImage: `url("${im.large || ""}")` }}><i /></span>)}{h.fond === "image" && <ReglerFond h={h} pose={pose} />}
    {r && <><h4>Le rayon</h4><div className="cpo-ts trois">{ETAGERES.map(([v, nom]) => <Tuile key={v} on={(look.etagere || "origine") === v} titre={nom} onClick={() => changeRangee(r.id, { st: { ...st, et: v === "origine" ? "" : v } })} tid={"compo-etagere-" + v}><span className="cpo-ra" data-et={v}><i /><i /><i /><i style={{ backgroundImage: `url("${im.debout[0] || ""}")` }} /><u /></span></Tuile>)}</div></>}
    {!estNote(k) && k !== "soutien" && <><h4>Le titre</h4><Mots o={[["", "Montré"], ["non", "Caché"]]} v={h.nom} onPick={(v) => pose({ nom: v })} tid="compo-titre" /></>}
    {!r && !estNote(k) && k !== "soutien" && h.nom !== "non" && <><h4>Son allure</h4><Mots o={HAB.titre.o.filter(([x]) => x !== "kanji")} v={h.titre} onPick={(v) => pose({ titre: v })} tid="compo-allure" /></>}
    <h4>Son arrivée</h4><Mots o={HAB.entree.o} v={h.entree} onPick={(v) => pose({ entree: v })} tid="compo-entree" />
    <button type="button" className="cpo-plus" onClick={() => { regleBloc("tous", habDe(acc, k)); toast.success("Toute la page a ces réglages"); }} data-testid="compo-bloc-partout">Mettre ces réglages sur toute la page</button></>;
}

export default function Composer({ all, cats, plan, blocs, forme, reglerUne }) {
  const { on, sel, et, depart } = useCompo(), acc = useAccueil(), lookT = useBlocs(), objs = useObjs(all, cats), corps = useRef(null), [sec, setSec] = useState(0), [ao, setAo] = useState(0), [qs, setQs] = useState({});
  const covers = useMemo(() => Object.fromEntries(all.filter((x) => x.has_poster).map((x) => [x.id, posterUrl(x.id, x.updated_at, 480)])), [all]);
  const rayons = useMemo(() => [...cats].sort((a, b) => (a.order || 0) - (b.order || 0)).map((c) => ({ ...c, list: objs.filter((x) => x.it.category === c.key) })).filter((c) => c.list.length), [cats, objs]);
  const toutes = useMemo(() => rayons.flatMap((r) => r.list), [rayons]);
  const r = plan.rangees.find((x) => x.id === sel), perso = !!r?.s.r, modF = toutes.find((x) => x.paysage && covers[x.id]) || toutes[0], im = { debout: toutes.map((x) => covers[x.id]).filter(Boolean), large: modF?.it.has_bg ? bgUrl(modF.id, modF.it.updated_at) : modF?.large || "" }, ajout = sel[0] === "+" ? +sel.slice(1) : -1, bk = sel.startsWith("b:") ? sel.slice(2) : ""; const lookTous = useMemo(() => avecStyle(lookT, acc.style), [lookT, acc.style]), look = useMemo(() => (r?.st ? avecStyle(lookT, r.st) : lookTous), [lookT, lookTous, r]);
  useEffect(() => { corps.current?.scrollTo(0, 0); }, [sel, et]);
  useEffect(() => () => compo({ on: false, sel: "", otee: null }), []);
  const fermer = () => { if (r && !perso && !oeuvresDe(r, rayons, toutes).length) enleve("r:" + r.id); compo({ sel: "" }); };
  const finir = () => { fermer(); compo({ on: false, sel: "" }); };
  useEffect(() => { const f = (e) => { if (e.key === "Escape" && !e.defaultPrevented) { if (sel) fermer(); } }; window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); }); // eslint-disable-line react-hooks/exhaustive-deps
  if (!on) return null;
  const pose = (p) => changeRangee(r.id, p);
  // ce qu'on peut glisser ici : une rangée à soi, une rangée du visiteur, un bloc rangé
  const met = (k, x) => { glisse(ajout, k, x); if (x) regler(x.id, 1); else { compo({ sel: "b:" + k, et: estNote(k) ? 1 : 0 }); versItem(k); } toast.success(`« ${x ? nomDe(x, rayons, 2) : blocOf(k).label} » est sur la page`); };
  const etat = { reprendre: (x) => progressOf(x.it) ? { dit: progressOf(x.it).label, ratio: progressOf(x.it).ratio } : { dit: "En cours", ratio: 0.4 }, coeurs: (x) => ({ dit: x.roomLabel }), nouveautes: () => ({ dit: "Aujourd'hui" }) };
  const neuve = (o, v) => { const id = "r" + Date.now().toString(36); met("r:" + id, { id, s: qs, o, v }); };
  const list = r ? (perso ? toutes.slice(0, 4) : oeuvresDe(r, rayons, toutes)) : [], n = perso ? 9 : list.length, belles = [...toutes].sort((a, b) => !!b.paysage - !!a.paysage), vu = list.length ? [...list].sort((a, b) => !!b.paysage - !!a.paysage) : belles;
  const lA = qs.r ? toutes : oeuvresDe({ s: qs }, rayons, toutes), nA = qs.r ? 9 : lA.length, vuA = lA.length ? lA : belles;
  const E = r && [
    () => <Quoi s={r.s} pose={(x) => pose({ s: x })} rayons={rayons} toutes={toutes} covers={covers} list={perso ? null : list} />,
    () => <><Genre o={r.o} onPick={(o) => !!o !== !!r.o && pose({ o, v: DISPO[o ? "objets" : "cartes"].some(([k]) => k === r.v) ? r.v : "face", neuf: 0 })} list={vu} covers={covers} look={look} />
      <h4>Comment les poser</h4><div className="cpo-ts">{posesDe(r).map(([k, nom, m]) => <Tuile key={k} on={vraieDispo(r, n) === k || (!r.o && k === "face" && r.v === "paysage")} off={n < m} titre={nom} dit={n < m ? `À partir de ${m} œuvres` : ""} onClick={() => { pose({ v: k, neuf: 0 }); versRangee(r.id); }} tid={`compo-dispo-${r.o ? "o" : "c"}-${k}`}><Mini list={vu} covers={covers} look={look} objets={!!r.o} etat={etat[r.s.r]} v={n < m ? "face" : k} /></Tuile>)}</div>
      {!r.o && ["face", "paysage"].includes(vraieDispo(r, n)) && <Format r={r} h={habDe(acc, "r:" + r.id)} im={im} tete={!!list[0]?.paysage && n > 1} />}
      <h4>Leur taille, leur espace</h4><Mesures k={"r:" + r.id} h={habDe(acc, "r:" + r.id)} r={r} />{r.v === "grand" && <><h4>Derrière l'œuvre</h4><div className="cpo-ts">{[["", "Le thème"], ["oeuvre", "L'image de l'œuvre"]].map(([v, nom]) => <Tuile key={v} on={(habDe(acc, "r:" + r.id).gf || "") === v} titre={nom} dit={v ? "Elle change avec chaque œuvre" : "Le fond de ta page"} onClick={() => regleBloc("r:" + r.id, { gf: v })} tid={"compo-grand-fond-" + (v || "theme")}><span className={"cpo-gf" + (v ? " im" : "")}><i style={v ? { backgroundImage: `url("${im.large || im.debout[0] || ""}")` } : undefined} /><i style={{ backgroundImage: `url("${im.debout[0] || ""}")` }} /></span></Tuile>)}</div></>}</>,
    () => <Style r={r} look={lookT} list={vu} covers={covers} o={!!r.o} />,
    () => <LeBloc k={"r:" + r.id} r={r} look={look} im={im} theme={lookT.hab.explorer} />,
  ][et];
  return createPortal(<>
    <div className="cpo-bas" data-testid="compo-bas"><button type="button" onClick={annulerCompo} data-testid="compo-annuler">Annuler</button><button type="button" onClick={() => compo({ sel: "page", et: 0 })} data-testid="compo-page">Toute la page</button><button type="button" className="fort" onClick={finir} data-testid="compo-terminer">Terminer</button></div>
    {ajout >= 0 && <aside className="cpo cpo-gr" aria-label="Ajouter ici" data-testid="compo-panneau"><header><strong>Ajouter ici</strong><Tailles /><button type="button" className="cpo-x" onClick={fermer} aria-label="Fermer"><IoClose size={20} /></button></header>
      <nav>{SECTIONS.map(([i, l]) => <button type="button" key={l} className={sec === i ? "on" : ""} onClick={() => { setSec(i); corps.current?.scrollTo(0, 0); }} data-testid={"compo-section-" + i}>{l}</button>)}</nav>
      <div className="cpo-c" ref={corps}>
        {sec === 0 && <><h3><i>1</i>Que veux-tu montrer ?</h3><Quoi s={qs} pose={setQs} rayons={rayons} toutes={toutes} covers={covers} />
          <h3><i>2</i>En cartes ou en objets ?</h3><Genre o={ao} onPick={setAo} list={vuA} covers={covers} look={lookTous} />
          <h3><i>3</i>Comment les poser ?</h3><p>Touche un présentoir : la rangée se pose sur la page.</p><div className="cpo-ts">{posesDe({ o: ao }).map(([k, nom, m]) => <Tuile key={k} off={nA < m} titre={nom} dit={nA < m ? `À partir de ${m} œuvres` : ""} onClick={() => neuve(ao, k)} tid={`compo-met-${ao ? "o" : "c"}-${k}`}><Mini list={vuA} covers={covers} look={lookTous} objets={!!ao} etat={etat[qs.r]} v={nA < m ? "face" : k} /></Tuile>)}</div></>}
        {sec === 3 && <><p>Un message de bienvenue, une annonce, qui tu es. Autant de fois que tu veux.</p><div className="cpo-ts">{TEXTE.v.map(([v, nom, dit]) => <Tuile key={v} titre={nom} dit={dit} onClick={() => { const k = "t:" + Date.now().toString(36); modele(k, v); met(k); }} tid={"compo-met-texte-" + v}><MiniBloc k="t:" v={v} list={toutes} covers={covers} /></Tuile>)}</div></>}
        {sec === 2 && BLOCS.filter((b) => !["explorer", "sorties", "rapide"].includes(b.key)).map((b) => <div key={b.key}><h3>{b.label}</h3>{plan.page.includes(b.key) && <p>Déjà sur la page : il viendra ici.</p>}<div className="cpo-ts">{b.v.map(([v, nom]) => <Tuile key={v} titre={nom} onClick={() => { modele(b.key, v); met(b.key); }} tid={`compo-met-${b.key}-${v}`}><MiniBloc k={b.key} v={v} list={toutes} covers={covers} /></Tuile>)}</div></div>)}
        {sec === 2 && <button type="button" className="cpo-plus" onClick={() => { depuisLeTheme(lookT, ""); compo({ sel: "" }); toast.success("Ton accueil est celui du thème. « Annuler » te rend le tien."); }} data-testid="compo-origine">Repartir de l'accueil du thème</button>}</div></aside>}
    {bk && <aside className="cpo" aria-label={"Régler " + blocOf(bk).label} data-testid="compo-panneau"><header><strong>{blocOf(bk).label}</strong><Tailles /><button type="button" className="cpo-x" onClick={fermer} aria-label="Fermer"><IoClose size={20} /></button></header>
      <nav>{[bk === "une" ? "Sa forme" : "Présentation", ...(bk === "une" ? ["Ses images"] : ["entete", "vision"].includes(bk) || ECRITS(bk) ? ["Son texte"] : []), "Bloc"].map((l, i) => <button type="button" key={l} className={et === i ? "on" : ""} onClick={() => compo({ et: i })} data-testid={"compo-etape-" + i}>{l}</button>)}</nav>
      <div className="cpo-c" ref={corps}>{et === 1 && bk === "une" ? reglerUne(depart, () => compo({ et: 0 })) : et === 1 && ["entete", "vision"].includes(bk) ? <SonTexte k={bk} /> : et === 1 && ECRITS(bk) ? <Ecrire k={bk} /> : et ? <LeBloc k={bk} look={lookT} im={im} theme={estNote(bk) ? fondNote(lookT) : lookT.hab[bk]} />
        : <div className="cpo-ts">{blocOf(bk).v.map(([v, nom, dit]) => <Tuile key={v} on={(bk === "une" ? forme : blocs.v[bk]) === v} titre={nom} dit={dit} onClick={() => { modele(bk, v); versItem(bk); }} tid={`compo-modele-${v}`}><MiniBloc k={blocOf(bk).key} v={v} list={toutes} covers={covers} /></Tuile>)}</div>}</div></aside>}
    {sel === "page" && <aside className="cpo" aria-label="Toute la page" data-testid="compo-panneau"><header><strong>Toute la page</strong><Tailles /><button type="button" className="cpo-x" onClick={fermer} aria-label="Fermer"><IoClose size={20} /></button></header>
      <div className="cpo-c" ref={corps}><h4>Les ombres</h4><div className="cpo-ts">{[[0, "Douces", "Celles du thème"], [1, "Dessin animé", "Deux tons francs, un trait net"]].map(([v, nom, dit]) => <Tuile key={v} on={acc.ombre === !!v} titre={nom} dit={dit} onClick={() => garder({ ombre: v })} tid={"compo-ombre-" + (v ? "oui" : "non")}><span className={"cpo-om" + (v ? " c" : "")}><i style={{ backgroundImage: `url("${im.debout[0] || ""}")` }} /><u /></span></Tuile>)}</div>
        <h4>La fiche d'une œuvre</h4><Mots o={[["page", "En panneau"], ["plein", "En plein écran"]]} v={acc.fiche} onPick={(k) => garder({ fiche: k })} tid="compo-fiche" />
        <div className="cpo-ts cpo-sty">{FICHES.map(([k, nom, dit]) => <Tuile key={k} on={acc.ftype === k} titre={nom} dit={dit} onClick={() => garder({ ftype: k })} tid={"compo-ftype-" + k}><FicheMini k={k} x={modF} cover={covers[modF?.id]} /></Tuile>)}</div>
        <button type="button" className="cpo-plus" onClick={() => { finir(); setTimeout(() => window.dispatchEvent(new CustomEvent("nx-fiche", { detail: { id: modF?.id } })), 80); }} data-testid="compo-voir-fiche">Ouvrir une fiche pour voir</button>{acc.avantT && <button type="button" className="cpo-plus" onClick={() => { revenirAMaPage(); toast.success("Ta page d'avant est revenue"); }} data-testid="compo-page-avant">Revenir à ma page d'avant le thème</button>}</div></aside>}
    {r && <aside className="cpo" aria-label="Régler la rangée" data-testid="compo-panneau">
      <header><label><input value={r.t || ""} placeholder={nomDe({ ...r, t: "" }, rayons, n)} maxLength={48} onChange={(e) => pose({ t: e.target.value.replace(/[<>]/g, "") })} aria-label="Nom de la rangée" data-testid="compo-nom" /></label><Tailles /><button type="button" className="cpo-x" onClick={fermer} aria-label="Fermer"><IoClose size={20} /></button></header>
      <nav>{ETAPES.map((l, i) => (<button type="button" key={l} className={et === i ? "on" : ""} aria-current={et === i ? "step" : undefined} disabled={i > 1 && !n} onClick={() => compo({ et: i })} data-testid={"compo-etape-" + i}>{l}</button>))}</nav>
      <div className="cpo-c" ref={corps}>{E()}</div>
    </aside>}</>, document.body);
}
