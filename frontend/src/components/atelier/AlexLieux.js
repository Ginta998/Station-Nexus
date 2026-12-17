import { useEffect, useMemo, useRef, useState } from "react";
import { IoChevronBack, IoChevronForward, IoArrowBack, IoArrowForward, IoVolumeHighOutline, IoVolumeMuteOutline } from "react-icons/io5";
import { toast } from "sonner";
import { jouerAmbiance, arreterAmbiance, ambianceOn, setAmbianceOn } from "@/components/atelier/alexAmbiance";
import { pressMenu } from "@/components/atelier/ContextMenu";
import { ROOMS } from "@/data/alexandrie";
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
