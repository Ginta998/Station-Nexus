import { useEffect, useMemo, useRef, useState } from "react";
import { IoArrowBack, IoOpenOutline, IoPlay } from "react-icons/io5";
import { useApp } from "@/context/AppContext";
import { CREDITS, VISUELS } from "@/data/credits";
import ALBUMS from "@/data/albums.json";
import { DECORS, decorOf } from "@/lib/decors";
import { PackIcon, packNames } from "@/lib/icons";
import "@/components/settings/credits.css";

/* Paramètres › Crédits (27 déc., Brichel : « une section à part, et bien les mettre en avant »).
   Un artiste = une seule entrée, montrée par son vrai travail ; on la touche, et tout est dit : ce qu'il a fait, la licence, où le retrouver.
   Un crédit ajouté dans data/credits.js apparaît ici tout seul, avec ou sans image. */
const cov = require.context("@/assets/albums", false, /\.webp$/);
const pion = require.context("@/assets/prives", false, /(armee-.*|cartes)\.webp$/);
const son = require.context("@/assets/sfx", true, /(open0|select0|grant0)\.mp3$/);
const lire = (ctx, k) => { try { const m = ctx(k); return m.default || m; } catch (_) { return ""; } };
const CARTES = lire(pion, "./cartes.webp");
const LA_STATION = "Station Nexus";
const cleDe = (c) => c.grp || c.by.split(" (")[0];

const ARTISTES = (() => {
  const m = new Map();
  CREDITS.forEach((c) => { const k = cleDe(c); if (!m.has(k)) m.set(k, { k, v: VISUELS[k] || {}, L: [] }); m.get(k).L.push(c); });
  return [...m.values()].map((a) => {
    const v = a.v, decors = (v.d || []).map(decorOf).filter(Boolean), armees = (v.e || []).map((x) => lire(pion, `./armee-${x}.webp`)).filter(Boolean);
    const visuel = !!(decors.length || v.p?.length || (v.i && packNames(v.i).length) || v.a?.length || v.c?.length || armees.length);
    const cat = a.L.every((c) => c.cat === "son") ? "son" : a.L.every((c) => c.cat === "arcade") ? "outil" : v.i ? "icone" : "image";
    return { ...a, nom: v.n || a.k, role: v.r || a.L[0].what.split(" · ")[0], decors, armees, visuel, cat, url: a.L.find((c) => c.url)?.url || "" };
  });
})();
const RANG = Object.keys(VISUELS);
const tri = (L) => L.slice().sort((a, b) => (RANG.indexOf(a.k) + 1 || 99) - (RANG.indexOf(b.k) + 1 || 99));
const autres = ARTISTES.filter((a) => a.k !== LA_STATION);
const VUS = tri(autres.filter((a) => a.visuel)), LISTE = tri(autres.filter((a) => !a.visuel));
const VEDETTES = VUS.filter((a) => a.decors.length && a.decors[0].w >= 480);

// une carte de la planche : 13 colonnes, 5 lignes
const Carte = ({ n }) => <i className="cr-carte px" style={{ backgroundImage: `url(${CARTES})`, backgroundPosition: `${(n % 13) / 12 * 100}% ${Math.floor(n / 13) / 4 * 100}%` }} />;

function Vue({ a, grand }) {
  if (a.decors.length) { const d = a.decors[0]; return <img className={"cr-im" + (d.pixel ? " px" : "")} src={grand ? d.full : d.thumb || d.full} alt="" loading={grand ? "eager" : "lazy"} draggable="false" />; }
  if (a.v.p) return <span className={"cr-mos n" + Math.min(a.v.p.length, 6)}>{a.v.p.slice(0, 6).map((p) => <img key={p} className={/png$|mono/.test(p) ? "px" : ""} src={`/portraits/${p}`} alt="" loading="lazy" draggable="false" />)}</span>;
  if (a.v.c) return <span className="cr-main">{a.v.c.slice(0, 3).map((n) => <Carte key={n} n={+n} />)}</span>;
  if (a.v.a) return <span className={"cr-mos n" + a.v.a.length}>{a.v.a.map((k) => <img key={k} src={lire(cov, `./${k}.webp`)} alt="" loading="lazy" draggable="false" />)}</span>;
  return <span className="cr-pion px" style={{ backgroundImage: `url(${a.armees[0]})` }} />;
}

function Ecouter({ a }) {
  const { uiVolume } = useApp(); const L = useRef([]); const stop = () => { L.current.forEach((x) => { clearTimeout(x.t); x.a?.pause(); }); L.current = []; };
  useEffect(() => stop, []);
  if (!a.v.s) return null;
  const jouer = (e) => {
    e.stopPropagation(); stop();
    a.v.s.flatMap((d) => ["open0", "select0", "grant0"].map((n) => lire(son, `./${d}/${n}.mp3`))).filter(Boolean).forEach((u, i) => {
      const x = { a: null }; x.t = setTimeout(() => { x.a = new Audio(u); x.a.volume = Math.max(.25, Math.min(1, uiVolume || 0)); x.a.play().catch(() => {}); }, i * 650); L.current.push(x);
    });
  };
  return <button type="button" className="cr-play" onClick={jouer} aria-label={`Écouter ${a.nom}`} data-testid={`cr-play-${a.k}`}><IoPlay size={18} /></button>;
}

function Artiste({ a, retour }) {
  const { sfx } = useApp();
  // les peintres : un tableau par peintre, avec son nom et son titre
  const L = useMemo(() => { if (!a.v.peintres) return a.decors; const vu = new Set(); return [...a.decors, ...DECORS].filter((d) => d.fam === "tableaux" && d.artist && !vu.has(d.artist) && vu.add(d.artist)); }, [a]);
  const [n, setN] = useState(() => Math.max(0, L.findIndex((x) => x.id === a.decors[0]?.id)));
  const d = L[n], titre = (x) => { const t = x.label.replace(/^[^·]+· (?!\d+$)/, "").replace(" · ", " "); return t[0].toUpperCase() + t.slice(1); };
  return (
    <div className="cr-un" data-testid="cr-artiste">
      <button type="button" className="cr-ret" onClick={() => { sfx("back"); retour(); }} data-testid="cr-retour"><IoArrowBack size={18} /> Tous les artistes</button>
      <h3 className="cr-nom">{a.nom}</h3>
      <p className="cr-role">{a.role}</p>
      {d ? <>
        <figure className="cr-gr"><img className={d.pixel ? "px" : ""} src={d.full} alt={titre(d)} draggable="false" /></figure>
        <p className="cr-leg">{a.v.peintres ? <><b>{d.artist}</b> {titre(d)}</> : titre(d)}</p>
        {L.length > 1 && <div className="cr-min">{L.map((x, i) => <button type="button" key={x.id} className={i === n ? "on" : ""} aria-label={titre(x)} onClick={() => { setN(i); sfx("nav"); }}><img className={x.pixel ? "px" : ""} src={x.thumb || x.full} alt="" loading="lazy" draggable="false" /></button>)}</div>}
      </> : a.armees.length ? a.armees.map((u) => <img key={u} className="cr-armee px" src={u} alt="" loading="lazy" />)
        : a.v.i ? <div className="cr-icos">{packNames(a.v.i).slice(0, 24).map((x) => <PackIcon key={x} pack={a.v.i} name={x} size={38} />)}</div>
          : a.v.a ? <div className="cr-alb">{ALBUMS.albums.filter((x) => x.by === a.k).map((x) => <span key={x.key}><img src={lire(cov, `./${x.key}.webp`)} alt="" loading="lazy" /><b>{x.title}</b></span>)}</div> : a.v.c ? <div className="cr-cartes">{a.v.c.map((n) => <Carte key={n} n={+n} />)}</div> : null}
      {a.v.p && <div className="cr-port">{a.v.p.map((p) => <img key={p} className={/png$|mono/.test(p) ? "px" : ""} src={`/portraits/${p}`} alt="" loading="lazy" />)}</div>}
      <Ecouter a={a} />
      {a.url && <a className="cr-lien" href={a.url} target="_blank" rel="noopener noreferrer" data-testid="cr-lien">Voir son travail <IoOpenOutline size={17} /></a>}
      <h4>Dans la Station</h4>
      <ul className="cr-det">{a.L.map((c) => <li key={c.what}><b>{c.what}</b><span>{c.pack}</span>{a.v.peintres && <span>{c.by}</span>}{c.license !== "—" && <small>{c.license}</small>}{c.note && <small>{c.note}</small>}</li>)}</ul>
    </div>
  );
}

export default function Credits() {
  const { sfx } = useApp(); const [k, setK] = useState(""); const ici = useRef(null), haut = useRef(0), lieu = useRef(null);
  // ce qui défile : la section sur ordinateur, la page entière sur téléphone
  const cadre = () => { let x = ici.current; while (x && !(x.scrollHeight > x.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(x).overflowY))) x = x.parentElement; return x || document.scrollingElement; };
  const ouvrir = (x) => { lieu.current = cadre(); haut.current = lieu.current?.scrollTop || 0; sfx("open"); setK(x); };
  useEffect(() => { const m = lieu.current; if (m) m.scrollTop = k ? 0 : haut.current; }, [k]);
  // l'artiste mis en grand change chaque jour
  const une = VEDETTES.length ? VEDETTES[Math.floor(Date.now() / 864e5) % VEDETTES.length] : null, a = ARTISTES.find((x) => x.k === k);
  const Tuile = (x) => <button type="button" key={x.k} className="cr-t" onClick={() => ouvrir(x.k)} data-testid={`cr-${x.k}`}><span className="cr-v"><Vue a={x} /></span><b>{x.nom}</b><small>{x.role}</small></button>;
  const Ligne = (x) => <li key={x.k}><button type="button" onClick={() => ouvrir(x.k)} data-testid={`cr-${x.k}`}><b>{x.nom}</b><small>{x.role}</small></button>{x.v.i && <span className="cr-ap" aria-hidden="true">{packNames(x.v.i).slice(0, 4).map((n) => <PackIcon key={n} pack={x.v.i} name={n} size={22} />)}</span>}<Ecouter a={x} /></li>;
  const bloc = (t, V, R) => (V.length || R.length) > 0 && <section><h3 className="cr-h">{t}</h3>{V.length > 0 && <div className="cr-g">{V.map(Tuile)}</div>}{R.length > 0 && <ul className="cr-l">{R.map(Ligne)}</ul>}</section>;
  const de = (L, c) => L.filter((x) => x.cat === c), nx = ARTISTES.find((x) => x.k === LA_STATION);
  return (
    <div className="cr" ref={ici} data-testid="credits">
      {a ? <Artiste a={a} retour={() => setK("")} /> : <>
        <p className="cr-intro"><b>Chaque décor, chaque portrait, chaque son a été fait par un artiste, sans intelligence artificielle.</b> Merci à eux.</p>
        {une && <button type="button" className="cr-une" onClick={() => ouvrir(une.k)} data-testid="cr-une"><Vue a={une} grand /><span><small>{une.role}</small><b>{une.nom}</b></span></button>}
        {bloc("Les images", de(VUS, "image").filter((x) => x !== une), de(LISTE, "image"))}
        {bloc("Les icônes", [], de(VUS, "icone"))}
        {bloc("La musique et les sons", de(VUS, "son"), de(LISTE, "son"))}
        {bloc("Les jeux et les moteurs", de(VUS, "outil"), de(LISTE, "outil"))}
        {nx && <ul className="cr-l cr-nx">{Ligne({ ...nx, role: "Ce qui a été fait exprès pour la Station" })}</ul>}
      </>}
    </div>
  );
}
