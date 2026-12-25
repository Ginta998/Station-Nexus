import { useEffect, useMemo, useRef, useState } from "react";
import { IoChevronBack, IoChevronForward, IoArrowBack, IoArrowForward, IoVolumeHighOutline, IoVolumeMuteOutline } from "react-icons/io5";
import { toast } from "sonner";
import { jouerAmbiance, arreterAmbiance, ambianceOn, setAmbianceOn } from "@/components/atelier/alexAmbiance";
import { pressMenu } from "@/components/atelier/ContextMenu";
import { ROOMS } from "@/data/alexandrie/meta";
import "@/components/atelier/alexLieux.css";

// Les lieux d'Alexandrie dans Nexus OS (repris de l'essai, septième version) : la rotonde, où l'on entre dans la bibliothèque
// (le dôme, l'oculus, les arcs, la lumière qui suit l'heure réelle, les salles en portes tout autour), et l'entrée de chaque salle
// (son nom immense dans sa police, l'enseigne verticale, le faisceau et la poussière qui danse, le sol qui fuit vers l'horizon).
export const SALLES = {
  lore: { c: "#e2453a", l: "L", jp: "伝承 · DENSHO", f: "'Cinzel', serif" }, histoire: { c: "#c9a24a", l: "H", jp: "歴史 · REKISHI", f: "'Old Standard TT', serif" },
  musique: { c: "#3fae7f", l: "M", jp: "音楽 · ONGAKU", f: "'Bebas Neue', sans-serif" }, cinema: { c: "#4f7cff", l: "C", jp: "映画 · EIGA", f: "'Cormorant Garamond', serif" },
  philo: { c: "#8a6bd8", l: "P", jp: "哲学 · TETSUGAKU", f: "'Bodoni Moda', serif" }, japon: { c: "#d84a6a", l: "J", jp: "和 · WA", f: "'Shippori Mincho', serif" },
  art: { c: "#e8823a", l: "A", jp: "絵画 · KAIGA", f: "'Playfair Display', serif" }, sciences: { c: "#2fb8c9", l: "S", jp: "数学 · SŪGAKU", f: "'Sora', sans-serif" },
  lettres: { c: "#8f9a5a", l: "Lt", jp: "文学 · BUNGAKU", f: "'IM Fell English', serif" }, atelier: { c: "#b8b2a6", l: "✎", jp: "私 · WATASHI", f: "var(--font-display)" },
};
const NUM = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
export const heureLum = () => { const h = new Date().getHours(); return h >= 5 && h < 9 ? ["aube", "LUMIÈRE D'AUBE"] : h >= 9 && h < 17 ? ["jour", "PLEIN JOUR"] : h >= 17 && h < 21 ? ["soir", "CRÉPUSCULE"] : ["nuit", "NUIT · LAMPES ALLUMÉES"]; };
let polices = false;
const chargerPolices = () => { if (polices || typeof document === "undefined") return; polices = true; const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Old+Standard+TT:ital@0;1&family=Bebas+Neue&family=Cormorant+Garamond:ital,wght@0,600;1,600&family=Bodoni+Moda:ital@0;1&family=Shippori+Mincho:wght@700&family=Playfair+Display:ital@0;1&family=Sora:wght@600&family=IM+Fell+English:ital@0;1&display=swap"; document.head.append(l); };

export function Rotonde({ all, covers, onEnter, menu, upcoming = 0 }) {
  chargerPolices();
  const R = ROOMS.filter((r) => SALLES[r.key]);
  const [rot, setRot] = useState(Math.floor(R.length / 2)); const n = R.length; const drag = useRef(null);
  const [lum, lumL] = heureLum();
  const imOf = useMemo(() => { const o = {}; R.forEach((r) => { const b = all.find((x) => x.room === r.key && covers[x.id]); o[r.key] = b ? covers[b.id] : ""; }); return o; }, [all, covers]); // eslint-disable-line react-hooks/exhaustive-deps
  const aller = (k) => setRot(((k % n) + n) % n);
  return (
    <section className={"axr h-" + lum} data-testid="alex-rotonde"
      onPointerDown={(e) => { drag.current = { x: e.clientX, r: rot, m: false }; }}
      onPointerMove={(e) => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 8) d.m = true; const k = d.r - Math.round(dx / 110); if (k !== rot) aller(k); }}
      onPointerUp={() => setTimeout(() => { drag.current = null; }, 0)} onPointerLeave={() => { drag.current = null; }}
      onKeyDown={(e) => { if (e.key === "ArrowRight") aller(rot + 1); else if (e.key === "ArrowLeft") aller(rot - 1); else if (e.key === "Enter") onEnter(R[rot].key); }} tabIndex={0}>
      <span className="axr-dome" aria-hidden="true"><i className="oc" /><i className="arcs" /><i className="rayons" /><i className="faisceau" /></span>
      <div className="axr-ttl"><small className="mono">図書館 · NÉO-TOKYO, AN 4026 · {lumL}</small><h1>Alexandrie</h1><p>La bibliothèque légendaire · {n} salles · {all.length} volumes{upcoming ? ` · ${upcoming} à paraître` : ""}</p></div>
      <div className="axr-cyl">{R.map((r, i) => { let d = i - rot; if (d > n / 2) d -= n; if (d < -n / 2) d += n; const S = SALLES[r.key]; const im = imOf[r.key]; return (
        <button key={r.key} className={"axr-porte" + (d === 0 ? " on" : "") + (im ? " im" : "")} style={{ "--d": d, "--ad": Math.abs(d), "--sc": S.c, "--im": im ? `url("${im}")` : "none", zIndex: 20 - Math.abs(d), opacity: Math.abs(d) > 3 ? 0 : 1 }}
          onClick={() => { if (drag.current?.m) return; if (d === 0) onEnter(r.key); else aller(i); }} {...(menu ? pressMenu(menu(r)) : {})} aria-label={`Entrer dans la salle ${r.label}`} data-testid={`alex-porte-${r.key}`}>
          <span className="ph" aria-hidden="true" /><i className="lt mono">{S.l}</i><span className="kj" aria-hidden="true">{r.kanji}</span><b>{r.label}</b></button>); })}</div>
      <button className="axr-fl g" onClick={() => aller(rot - 1)} aria-label="Salle précédente"><IoChevronBack size={18} /></button>
      <button className="axr-fl d" onClick={() => aller(rot + 1)} aria-label="Salle suivante"><IoChevronForward size={18} /></button>
    </section>
  );
}

// l'entrée d'une salle
// chaque salle présente ses livres à sa façon : les mondes en panneaux, les archives en dos alignés, la musique en bac à disques,
// le cinéma en projection 2.39, la philosophie un par un, le Japon dans une alcôve, l'art sur une table lumineuse,
// les sciences sur un plan, les lettres en éventail
const PRES = { lore: [5, "mondes"], histoire: [9, "archives"], musique: [7, "bac"], cinema: [4, "projection"], philo: [6, "un"], japon: [1, "alcove"], art: [6, "table"], sciences: [5, "plan"], lettres: [7, "eventail"], atelier: [5, "pile"] };
export function Entree({ room, books, covers, onPrev, onNext, prev, next, onBack, ri, total, onOpen }) {
  chargerPolices();
  const S = SALLES[room.key] || SALLES.atelier; const [lum] = heureLum();
  const [nb, mode] = PRES[room.key] || PRES.atelier;
  // les volumes qui ont une couverture d'abord ; les autres arrivent en couverture dessinée (titre sur la couleur de la salle)
  const vit = [...books.filter((b) => covers[b.id]), ...books.filter((b) => !covers[b.id])].slice(0, nb); const fond = vit[0] && covers[vit[0].id] ? covers[vit[0].id] : "";
  const [un, setUn] = useState(0); const [proj, setProj] = useState(0); const [amb, setAmb] = useState(ambianceOn);
  useEffect(() => { setUn(0); setProj(0); }, [room.key]);
  useEffect(() => { if (mode !== "projection" || vit.length < 2) return undefined; const t = setInterval(() => setProj((x) => (x + 1) % vit.length), 5000); return () => clearInterval(t); }, [mode, vit.length]);
  useEffect(() => { if (!amb) return undefined; if (jouerAmbiance(room.key) === "media") { setAmb(false); toast("Une musique joue déjà : l'ambiance attendra.", { duration: 2400 }); } return () => arreterAmbiance(); }, [amb, room.key]);
  const basculer = () => { const v = !amb; setAmb(v); setAmbianceOn(v); };
  const ob = (b, i) => <button key={b.id} type="button" className={"axe-ob" + (covers[b.id] ? "" : " nu")} title={b.title} style={{ "--i": i, "--n": vit.length, ...(covers[b.id] ? { backgroundImage: `url("${covers[b.id]}")` } : {}) }} onClick={() => onOpen?.(b)} aria-label={"Ouvrir " + (b.title || "le livre")}>{(mode === "archives" || !covers[b.id]) && <i>{b.title}</i>}</button>;
  const scene = !vit.length ? null : mode === "un" ? <>{ob(vit[un % vit.length], 0)}{vit.length > 1 && <button type="button" className="axe-suiv mono" onClick={() => setUn((x) => x + 1)}>{(un % vit.length) + 1} / {vit.length} · SUIVANT</button>}</>
    : mode === "projection" ? <><span className="axe-faisc" aria-hidden="true" />{ob(vit[proj % vit.length], 0)}</>
    : vit.map((b, i) => ob(b, i));
  const poussiere = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ x: 42 + ((i * 37) % 34), y: 20 + ((i * 53) % 60), z: 2 + (i % 3), t: 6 + (i % 5), dl: -(i * 0.7) })), []);
  return (
    <header className={"axe h-" + lum} style={{ "--sc": S.c, "--sf": S.f, "--im": fond ? `url("${fond}")` : "none" }} data-testid="alex-entree">
      <span className="axe-fond" aria-hidden="true" /><span className="axe-sol" aria-hidden="true" />
      <span className="axe-lumi" aria-hidden="true"><i className="faisceau" />{poussiere.map((p, i) => <b key={i} style={{ "--x": p.x + "%", "--y": p.y + "%", "--z": p.z + "px", "--t": p.t + "s", "--dl": p.dl + "s" }} />)}</span>
      <div className="axe-haut"><button onClick={onBack} data-testid="alex-toutes-salles"><IoArrowBack size={15} /> Toutes les salles</button>
        <button className={"axe-amb" + (amb ? " on" : "")} onClick={basculer} aria-pressed={amb} title="L'ambiance sonore de la salle" data-testid="alex-ambiance">{amb ? <IoVolumeHighOutline size={15} /> : <IoVolumeMuteOutline size={15} />} Ambiance</button></div>
      <span className="axe-ens" aria-hidden="true">第{NUM[ri + 1] || ri + 1}室<em>{room.kanji}</em></span>
      <div className="axe-tx">
        <small className="mono">SALLE {String(ri + 1).padStart(2, "0")} · {S.jp}</small>
        <h1>{room.label}</h1>
        {room.about && <p>{room.about}</p>}
        <span className="mono axe-n">{books.length} VOLUME{books.length > 1 ? "S" : ""}</span>
      </div>
      <div className={"axe-scn p-" + mode}>{scene}</div>
      <nav className="axe-nav mono"><button onClick={onPrev}><IoArrowBack size={13} /> {prev}</button><span>{String(ri + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span><button onClick={onNext}>{next} <IoArrowForward size={13} /></button></nav>
    </header>
  );
}

// la carte de lecteur : ce que tu lis, ce que tu as lu, ce que tu attends
export function CarteLecteur({ nom, depuis, compte }) {
  return (
    <div className="axk-carte" data-testid="alex-carte">
      <small className="mono">CARTE DE LECTEUR · BIBLIOTHÈQUE D'ALEXANDRIE</small>
      <h3>{nom || "Lecteur"}</h3>
      <span className="num mono">N° {String(depuis || 4026).slice(-4)}-{String((nom || "x").length * 137).padStart(4, "0")} · INSCRIT·E EN {new Date(depuis || Date.now()).getFullYear()}</span>
      <div className="axk-cpt">{compte.map(([l, n]) => <span key={l}><b>{n}</b><i>{l}</i></span>)}</div>
    </div>);
}

// les commandes : un livre qu'on aimerait trouver dans une salle (Demandée, En cours, Livrée)
export function Commandes({ liste, salles, onSave }) {
  const [t, setT] = useState(""); const [s, setS] = useState(""); const [q, setQ] = useState("");
  const ST = [["demandee", "Demandée"], ["encours", "En cours"], ["livree", "Livrée"]];
  const ajoute = () => { if (!t.trim()) return; onSave([{ id: Date.now().toString(36), t: t.trim().slice(0, 120), s, q: q.trim().slice(0, 1200), st: "demandee", at: Date.now() }, ...liste]); setT(""); setQ(""); };
  return (
    <div className="axk-cmd" data-testid="alex-commandes">
      <h3><i>注</i>Commandes</h3>
      <div className="axk-f"><input value={t} onChange={(e) => setT(e.target.value)} placeholder="Un titre ou un sujet" aria-label="Titre ou sujet" onKeyDown={(e) => { if (e.key === "Enter") ajoute(); }} />
        <select value={s} onChange={(e) => setS(e.target.value)} aria-label="Salle"><option value="">Je ne sais pas</option>{salles.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}</select>
        <button onClick={ajoute}>Commander</button>
        <textarea value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ce que tu veux y trouver, des liens…" aria-label="Ce que tu veux y trouver" /></div>
      {liste.length > 0 && <div className="axk-l">{liste.map((c) => (
        <div key={c.id} className="axk-it"><b>{c.t}</b>
          <span className="axk-st">{ST.map(([k, l]) => <button key={k} className={c.st === k ? "on" : ""} onClick={() => onSave(liste.map((x) => (x.id === c.id ? { ...x, st: k } : x)))}>{l}</button>)}
            <button onClick={() => onSave(liste.filter((x) => x.id !== c.id))} aria-label="Retirer la commande">✕</button></span>
          <small>{c.s ? salles.find((r) => r.key === c.s)?.label + " · " : ""}{new Date(c.at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}{c.q ? " · " + c.q.slice(0, 120) : ""}</small></div>))}</div>}
    </div>);
}

// 19 déc. (Brichel : « fais comme avant ») — les rangées du hall et les salles en grands panneaux de l'essai :
// une rangée de couvertures qu'on fait défiler (flèches, doigt), et chaque salle en panneau, ses livres en éventail qui en dépassent.
export function Rangee({ id, titre, kj, list, renderCover, onOpen, menu, lien, sous, prog }) {
  const ref = useRef(null);
  if (!list.length) return null;
  const pas = (d) => { const el = ref.current; if (el) el.scrollBy({ left: d * el.clientWidth * 0.8, behavior: "smooth" }); };
  return (
    <section className="ax-s ax-rg" data-testid={`alex-rg-${id}`}>
      <div className="ax-sh"><h3><i aria-hidden="true">{kj}</i>{titre}</h3>
        <span className="ax-rgn">{lien}<button className="rp" onClick={() => pas(-1)} aria-label="Reculer"><IoChevronBack size={16} /></button><button className="rp" onClick={() => pas(1)} aria-label="Avancer"><IoChevronForward size={16} /></button></span></div>
      <div className="ax-rgl" ref={ref}>
        {list.map((b, i) => { const S = SALLES[b.room] || SALLES.atelier; const p = prog?.[b.id];
          return (
            <button key={b.id} className="ax-rc" style={{ "--i": Math.min(i, 8), "--sc": S.c }} onClick={() => onOpen(b)} {...(menu ? pressMenu(menu(b)) : {})} data-testid={`alex-rc-${b.id}`}>
              <span className="cw">{renderCover(b)}</span>
              {p?.pages > 0 && <i className="pr"><b style={{ width: `${Math.max(5, Math.round(((p.page + 1) / p.pages) * 100))}%` }} /></i>}
              <b>{b.title}</b>
              <small><i className="ln">{S.l}</i>{sous ? sous(b) : (b.sub || "")}</small>
            </button>); })}
      </div>
    </section>
  );
}
export function SallePanneau({ r, books, renderCover, court, onEnter, menu, n }) {
  const S = SALLES[r.key] || SALLES.atelier; const im = (books.find((b) => b.__cover) || {}).__cover;
  return (
    <button className={"ax-sp" + (im ? " im" : "") + (court ? " c" : "")} onClick={() => onEnter(r.key)} {...(menu ? pressMenu(menu(r)) : {})} style={{ "--sc": S.c, ...(im ? { "--im": `url("${im}")` } : {}) }} data-testid={`alex-door-${r.key}`}>
      <span className="ph" aria-hidden="true" /><span className="kj" aria-hidden="true">{r.kanji}</span>
      <span className="tx"><span className="hd"><i className="ln">{S.l}</i><small>SALLE {String(n).padStart(2, "0")} · {S.jp}</small></span><b>{r.label}</b>{!court && r.about && <span className="ab">{r.about}</span>}<small className="ct">{books.length} volume{books.length > 1 ? "s" : ""}</small></span>
      <span className="fan" aria-hidden="true">{books.slice(0, court ? 3 : 4).map((b, j) => <span key={b.id} className="fb" style={{ "--j": j }}>{renderCover(b)}</span>)}</span>
    </button>
  );
}

// 19 déc. (Brichel : « l'éventail n'était pas comme ça ») — la page Salles de l'essai, à l'identique : chaque salle son décor
// (l'autel du Lore, la pile d'archives, le bac à vinyles, l'écran de cinéma, la page blanche, l'alcôve, la table lumineuse, le plan, l'éventail).
const trW = (b) => 30 + ((b.title || "").length % 14);
function SalleScene({ k, L, renderCover, covers }) {
  if (!L.length) return null;
  const n = (i) => L[i % L.length];
  const I = [...L.filter((b) => covers[b.id]), ...L.filter((b) => !covers[b.id])];
  const ob = (b, w, st = {}, key) => <span key={key ?? b.id + w} className="ob" style={{ width: `calc(var(--u) * ${w})`, "--z": `calc(${(w / 226).toFixed(4)} * var(--uk))`, ...st }}>{renderCover(b)}</span>;
  const tr = (b, s, st = {}, key) => <span key={key ?? b.id + s} className="spw" style={{ width: `calc(var(--u) * ${(trW(b) * s).toFixed(1)})`, height: `calc(var(--u) * ${(336 * s).toFixed(1)})`, ...st }}><span className="spf" style={{ "--h": b.color ?? 210 }}><b>{b.title}</b></span></span>;
  switch (k) {
    case "lore": return <><span className="autel">{ob(I[1] || n(1), 118, { "--r": "-9deg", "--y": "18px" }, "a")}{ob(I[0] || n(0), 158, { "--r": "0deg", "--y": "0px", zIndex: 2 }, "b")}{ob(I[2] || n(2), 118, { "--r": "9deg", "--y": "18px" }, "c")}</span><span className="braise" aria-hidden="true" /><span className="runes" aria-hidden="true">伝承記憶</span></>;
    case "histoire": return <><span className="pile">{[0, 1, 2, 3, 4].map((i) => { const b = n(i + 1); const m = ((336 - trW(b)) * 0.8 / 2).toFixed(1); return <span key={i} className="cou" style={{ "--x": `${[6, -10, 14, -4, 8][i]}px`, margin: `calc(var(--u) * -${m}) 0` }}>{tr(b, 0.8)}</span>; })}</span>{ob(n(0), 112, { "--r": "-6deg" }, "o")}</>;
    case "musique": return <><span className="sillons" aria-hidden="true" /><span className="bac">{[4, 3, 2, 1, 0].map((j, i) => <span key={i} className="dq" style={{ "--i": i }}>{ob(n(j), 132, {}, "d" + i)}</span>)}</span></>;
    case "cinema": return <><span className="ecran"><span className="im" /><span className="fx" aria-hidden="true" /></span><span className="rang">{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => tr(n(i), 0.36, {}, "r" + i))}</span></>;
    case "philo": return <><span className="vide" aria-hidden="true">無</span>{ob(n(0), 132, {}, "p")}<span className="cit">« Connais-toi toi-même. »</span></>;
    case "japon": return <><span className="soleil" aria-hidden="true" />{ob(n(0), 126, { "--r": "-4deg" }, "j")}<span className="seul">{tr(n(1), 0.58)}</span><span className="vert" aria-hidden="true">和の間</span></>;
    case "art": return <><span className="planche"><span className="im" /><i className="sc a" /><i className="sc b" /></span>{ob(n(0), 100, { "--r": "-10deg", "--x": "-6%", "--y": "40%" }, "x")}{ob(n(1), 90, { "--r": "8deg", "--x": "16%", "--y": "50%" }, "y")}<span className="nuancier" aria-hidden="true">{["#e2453a", "#e8823a", "#ffd65a", "#3fae7f", "#4f7cff", "#8a6bd8"].map((c) => <i key={c} style={{ "--c": c }} />)}</span></>;
    case "sciences": return <><span className="plan">{[0, 1, 2, 3].map((i) => ob(n(i), 92, {}, "s" + i))}</span><span className="cote" aria-hidden="true"><i /><em>{L.length} volumes · 226 × 336</em><i /></span><span className="form" aria-hidden="true">φ = 1,618…  ·  e<sup>iπ</sup> + 1 = 0</span></>;
    default: return <><span className="eventail">{[0, 1, 2, 3].map((i) => <span key={i} className="ca" style={{ "--j": i }}>{ob(n(i), 112, {}, "e" + i)}</span>)}</span><span className="fleur" aria-hidden="true">❦</span></>;
  }
}
export function SallesListe({ rooms, booksOf, covers, renderCover, onEnter, menu }) {
  return (
    <div className="ax-sll" data-testid="alex-plan">
      {rooms.map((r, i) => { const L = booksOf(r.key); const S = SALLES[r.key] || SALLES.atelier; const b0 = L.find((b) => covers[b.id]); const im = b0 ? covers[b0.id] : "";
        return (
          <button key={r.key} className={`ax-so so-${["lore", "histoire", "musique", "cinema", "philo", "japon", "art", "sciences"].includes(r.key) ? r.key : "lettres"}` + (i % 2 ? " inv" : "")} onClick={() => onEnter(r.key)} {...(menu ? pressMenu(menu(r)) : {})} style={{ "--sc": S.c, ...(im ? { "--im": `url("${im}")` } : {}) }} data-testid={`alex-door-${r.key}`}>
            <span className="bg" aria-hidden="true" />
            <span className="scn"><SalleScene k={r.key} L={L} renderCover={renderCover} covers={covers} /></span>
            <span className="tx"><small className="ey"><i className="ln">{S.l}</i>{S.jp}</small><b className="ti">{r.label}</b>{r.about && <span className="ab">{r.about}</span>}<small className="ct">{L.length} volume{L.length > 1 ? "s" : ""}</small><span className="en">Entrer <IoArrowForward size={16} /></span></span>
          </button>); })}
    </div>
  );
}
