// Les objets du terminal : icônes, passeport (un Codex), sceaux holographiques, carte d'embarquement, visa, tableau des départs.
import { IoCheckmark, IoClose } from "react-icons/io5";
import TamponBunny from "@/components/TamponBunny";
import { useEffect, useMemo, useState } from "react";
import { decorOf } from "@/lib/decors";
import { adapt } from "@/components/equipe/memoire";
import { NOMV, DITV, droits, NIV, DUR, COURT, rg, phDuree, hash, quand, mot, resteMs, teintes, fondAffiche, sansAccent, calme, son, portrait, porteDe, actif } from "./base";

const I = {
  moins: <path d="M5 12h14" />, plus: <path d="M12 5v14M5 12h14" />,
  tampon: <><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" /><path d="M3 12h18" /></>,
  ok: <path d="m5 12 5 5 9-10" />, non: <path d="M6 6l12 12M18 6 6 18" />,
  maison: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  arrivee: <><path d="M3 19h18" /><path d="M4 9l3 1 2-4 2 1-1 4 6 2c1.5.5 2 2 1 3l-15-4z" /></>,
  reglage: <><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></>,
  oeil: <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  plume: <><path d="M20 4c-6 0-12 5-13 13l-3 3" /><path d="M7 17c5-1 9-4 11-9" /></>,
  rideau: <><path d="M4 3h16" /><path d="M6 3c0 6 2 10 5 18" /><path d="M18 3c0 6-2 10-5 18" /></>,
  mains: <><path d="M7 11V6a1.5 1.5 0 0 1 3 0v5" /><path d="M10 10V5a1.5 1.5 0 0 1 3 0v6" /><path d="M13 11V6.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6 7s-5-2-6.5-4.5L2.8 14a1.5 1.5 0 0 1 2.4-1.8L7 14" /></>,
  cadenas: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
  avion: <path d="M2 16l20-8-20-8 4 8-4 8z" transform="translate(0 4)" />,
  lettre: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  boite: <><path d="M3 7l9-4 9 4-9 4z" /><path d="M3 7v10l9 4 9-4V7" /></>,
  monde: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>,
  livre: <><path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z" /><path d="M20 4h-4a2 2 0 0 0-2 2" /></>,
};
export const Ic = ({ k }) => <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">{I[k]}</svg>;

// les dégradés holographiques des sceaux (une seule fois par page)
export const HoloDefs = () => (
  <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true"><defs>
    <linearGradient id="holo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c9bcff" /><stop offset=".25" stopColor="#9ff0e4" /><stop offset=".5" stopColor="#ffe7a8" /><stop offset=".75" stopColor="#ffc6d6" /><stop offset="1" stopColor="#b6d4ff" /><animateTransform attributeName="gradientTransform" type="rotate" values="0 .5 .5;360 .5 .5" dur="14s" repeatCount="indefinite" /></linearGradient>
    <pattern id="holoL" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="3" height="1" fill="#fff" opacity=".28" /></pattern>
    <linearGradient id="holoR" x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".75" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
  </defs></svg>
);

const Emb = () => <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" /><ellipse cx="50" cy="50" rx="16" ry="40" /><path d="M10 50h80M16 30h68M16 70h68" /></svg>;
const Coins = () => <><i className="k a" /><i className="k b" /><i className="k c" /><i className="k d" /></>;

// le passeport fermé : la matière choisie, la couverture si on en a posé une
export function PassObj({ pp, mini = false }) {
  const m = pp?.matiere || "lames", couv = pp?.couverture;
  return (
    <span className={`pp${mini ? " mini" : ""} cxt-${m}${couv ? " avec-couv" : ""}`}>
      <span className="plat">{couv && <i className="couv" style={{ backgroundImage: `url(${couv})` }} />}<Coins />
        {!mini && <i className="vent" />}<span className="em"><Emb /></span>
        {!mini && <><span className="plaque"><b>PASSEPORT</b><small>NEXUS · {pp?.numero || "NX-0000-000"}</small></span><i className="fente" /><i className="rf" /></>}
      </span>{!mini && <i className="lame" />}
    </span>
  );
}
export const Photo = ({ pp }) => (pp?.photo ? <span className="ph" style={{ backgroundImage: `url(${pp.photo})` }} role="img" aria-label="Ta photo" /> : <span className="ph">{(pp?.nom || "T")[0]}</span>);

// l'avatar d'une Station : son emblème sur ses couleurs
export const Av = ({ s, nom }) => { const t = teintes(s); return <span className="av" style={{ "--a": t.a, "--b": t.b }}>{(nom || s?.embleme || s?.nom || "?")[0]}</span>; };

// le sceau : le tampon de la Station, une encre et une forme à elle, Bunny au milieu
export function Sceau({ st, nom, date, taille = 96, neuf = false, coul }) {
  const h = hash(st), c = coul || `hsl(${h % 360} 60% 46%)`;
  return <TamponBunny className={"sceau" + (neuf ? " apparait" : "")} haut={nom} bas={date ? quand(date) : ""} forme={h % 3} encre={c} taille={taille} label={`Tampon de ${nom}`} />;
}

// la carte d'embarquement
export function CarteEmb({ s, visa, numero, porte, titre = "Carte d'embarquement", mini = false, dechire = false }) {
  return (
    <div className={`carte${mini ? " mini" : ""}${dechire ? " dechire" : ""}`}>
      <div className="g"><div className="w"><Av s={s} /><div><small>{titre}</small><b>{s.nom}</b></div></div>
        <div><small>Passager</small><span>Toi</span></div><div><small>Porte</small><span>{porte}</span></div><div><small>Visa</small><span>{NOMV[visa.niveau]}</span></div>
        <div><small>Validité</small><span>{visa.duree === "resident" ? "Résident" : visa.fin ? mot(resteMs(visa)) : COURT[visa.duree]}</span></div>
        <div><small>Hôte</small><span>{s.artiste || s.nom}</span></div><div><small>Passeport</small><span style={{ font: "700 11px JetBrains Mono,monospace" }}>{numero}</span></div></div>
      <div className="souche"><div><small>{mini ? "Porte" : "Embarquement"}</small><span style={{ font: "700 22px var(--fd)" }}>{porte}</span></div><div className="code" /></div>
    </div>
  );
}

// 31 déc. (Brichel : « le visa n'est pas clair et il est moche ») : l'image d'abord, le nom du visa en grand, la personne ; puis ce qu'il ouvre, en mots simples
export const IMV = { ensemble: ["nocturne-092", "2% 85%"], coulisses: ["hiver-026", "50% 50%"], notes: ["estampe-008", "50% 84%"], regard: ["vienne-022", "50% 78%"], oeuvre: ["vienne-035", "50% 38%"] };
const fondV = (k) => { const [id, pos] = IMV[k] || IMV.regard, d = decorOf(id); return d ? { backgroundImage: `url(${d.full || d.thumb})`, backgroundPosition: pos } : undefined; };
export const VisaImage = ({ niveau, oeuvre, nom, dit, haut, children, className = "" }) => <div className={"vsa-im " + className}><i key={oeuvre ? "o" : niveau} style={fondV(oeuvre ? "oeuvre" : niveau)} aria-hidden="true" />{haut && <small className="vsa-h">{haut}</small>}<div className="vsa-t">{nom && <span>{nom}</span>}<b>{oeuvre || NOMV[niveau]}</b>{dit && <em>{dit}</em>}</div>{children}</div>;

// ce que le visa permet, et ce qu'il ne permet pas : deux listes, en mots simples
export const Droits = ({ qui, niveau, cote, oeuvre }) => { const d = droits(niveau, cote, oeuvre), tu = qui === "Tu"; const L = (t, x, k) => <div className={"dro " + k}><b>{t}</b><ul>{x.map((y) => <li key={y}>{k === "oui" ? <IoCheckmark aria-hidden="true" /> : <IoClose aria-hidden="true" />}{y}</li>)}</ul></div>;
  return <div className="droits" data-testid="droits">{L(tu ? "Tu peux" : `${qui} peut`, d.oui, "oui")}{L(tu ? "Tu ne peux pas" : `${qui} ne peut pas`, d.non, "non")}</div>; };

// le visa : modifiable (on touche une image, une durée) ou en lecture
export function VisaCodex({ cote, titre, champs, niveau, duree, edit, demande, qui, oeuvre, onNiveau, onDuree, children }) {
  const toucher = (fn, v) => () => { son("hover", { rate: 1 + NIV.indexOf(v) * 0.15, gain: 0.5 }); fn?.(v); };
  const [[, nom], ...reste] = champs;
  return (
    <article className="vsa">
      <VisaImage niveau={niveau} oeuvre={oeuvre} nom={nom} haut={titre} dit={oeuvre ? "Une seule œuvre, rien d'autre" : DITV[cote][niveau]} />
      <div className="vsa-c">
        {edit && !oeuvre && <div className="vsa-n" role="radiogroup" aria-label="Type de visa">{NIV.map((n) => <button type="button" role="radio" key={n} aria-checked={n === niveau} className={n === niveau ? "on" : ""} onClick={toucher(onNiveau, n)} data-testid={`vsa-${n}`}><i style={fondV(n)} aria-hidden="true" /><b>{NOMV[n]}</b>{demande?.niveau === n && <em>demandé</em>}</button>)}</div>}
        <Droits qui={qui} niveau={niveau} cote={cote} oeuvre={oeuvre} />
        <div className="vsa-d"><b>Combien de temps</b>{edit ? <div role="radiogroup" aria-label="Durée">{DUR.map(([d]) => <button type="button" role="radio" aria-checked={duree === d} key={d} className={duree === d ? "on" : ""} onClick={toucher(onDuree, d)}>{COURT[d]}{demande?.duree === d && <em>demandé</em>}</button>)}</div> : null}<p>{edit ? phDuree(duree) : `${COURT[duree]}. ${phDuree(duree)}`}</p></div>
        {reste.length > 0 && <dl className="vsa-k">{reste.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        {children}
      </div>
    </article>
  );
}

// le résumé du visa du voyageur, à l'arrivée
export function ResumeVisa({ s, visa, numero, onPlus, onReplier }) {
  const r = rg(visa.niveau), fin = visa.fin ? new Date(visa.fin).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) : "", o = visa.oeuvre?.titre;
  return (
    <article className="vsa resume">
      <VisaImage niveau={visa.niveau} oeuvre={o} nom={s.nom} haut="Ton visa" dit={o ? "Une seule œuvre, rien d'autre" : DITV.voy[visa.niveau]} />
      <div className="vsa-c"><Droits qui="Tu" niveau={visa.niveau} cote="voy" oeuvre={o} />
        <dl className="vsa-k"><div><dt>Valable</dt><dd>{visa.fin ? `encore ${mot(resteMs(visa))}, jusqu'au ${fin}` : "sans limite"}</dd></div><div><dt>Ouvert par</dt><dd>{s.artiste || s.nom}</dd></div><div><dt>Passeport</dt><dd>{numero}</dd></div></dl>
        <div className="row">{r < 3 && !o && <button type="button" className="btn sm" onClick={onPlus}>Demander plus d'accès</button>}<button type="button" className="btn ghost sm" onClick={onReplier}>Replier</button></div>
      </div>
    </article>
  );
}

// le tableau des départs : chaque lettre bascule jusqu'à la bonne (seulement les lignes qui ont changé depuis la dernière fois)
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const MEM = "sx_voyage_panneaux";
export function Flaps({ txt, n, cls = "", style, k }) {
  const T = sansAccent(txt).padEnd(n).slice(0, n);
  return <span className={`flaps ${cls}`} style={style} data-k={k} data-t={T} aria-hidden="true">{Array.from({ length: n }, (_, i) => <i className="fl" key={i}>{" "}</i>)}</span>;
}
export function useAnimerFlaps(ref, dep) {
  useEffect(() => {
    const root = ref.current; if (!root) return;
    let mem = {}; try { mem = JSON.parse(localStorage.getItem(MEM) || "{}"); } catch (_) { /* rien */ }
    const cells = []; let row = 0; const doux = calme();
    root.querySelectorAll(".flaps").forEach((f) => {
      const T = f.dataset.t, k = f.dataset.k, pareil = k && mem[k] === T; if (k) mem[k] = T;
      if (!pareil) { row++; if (row <= 6 && !doux) for (let j = 0; j < 4; j++) son("hover", { at: row * 0.11 + j * 0.07, rate: 2 + (j % 2) * 0.3, gain: 0.22, lp: 2600 }); }
      f.querySelectorAll(".fl").forEach((c, i) => {
        const cible = T[i] || " ";
        if (doux || pareil || cible === " ") { c.textContent = cible; return; }
        cells.push({ c, cible, i, row, n: 3 + ((i * 7 + row * 3) % 6), delai: row * 110 + i * 16, s: -1 });
      });
    });
    try { localStorage.setItem(MEM, JSON.stringify(mem)); } catch (_) { /* rien */ }
    // une seule boucle, une image à la fois : toutes les lettres changent ensemble, sans forcer le navigateur à tout recalculer
    let raf = 0; const t0 = performance.now();
    const tick = (now) => {
      let reste = false;
      for (const x of cells) {
        if (x.fini) continue; reste = true;
        const t = now - t0 - x.delai; if (t < 0) continue;
        const s = Math.floor(t / 65); if (s === x.s) continue; x.s = s;
        if (s >= x.n) { x.c.textContent = x.cible; x.c.className = "fl"; x.fini = true; continue; }
        x.c.textContent = ABC[hash(x.i + ":" + s + ":" + x.row) % 36]; x.c.className = s % 2 ? "fl go2" : "fl go";
      }
      if (reste) raf = requestAnimationFrame(tick);
    };
    if (cells.length) raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); cells.forEach((x) => { x.c.textContent = x.cible; }); };
  }, dep); // eslint-disable-line react-hooks/exhaustive-deps
}
export const Vignette = ({ s }) => <i className="vig" style={{ backgroundImage: fondAffiche(s) }}>{!s.banniere && <b className="vig-e">{(s.embleme || s.nom || "?")[0]}</b>}</i>;

// l'affiche d'une destination, comme une brochure de vacances : la bannière, le nom en grand, l'accroche, l'état du visa
const ETIQ = (s, v) => (s.chez_toi ? "Chez toi" : actif(v) ? (resteMs(v) < 1728e5 ? "Visa bientôt fini" : "Visa en cours") : v?.statut === "demande" ? "Demande envoyée" : "Visite libre");
export function Affiche({ s, v, grande = false, onClick }) {
  const t = teintes(s);
  return (
    <button type="button" className={`affiche${grande ? " grande" : ""}`} onClick={onClick} style={{ "--a": t.a, "--b": t.b }} aria-label={`${s.nom}, ${s.artiste || ""}`} data-testid={`vt-aff-${s.slug}`}>
      <span className="aff-img" style={{ backgroundImage: fondAffiche(s) }} />{!s.banniere && <span className="aff-emb" aria-hidden="true">{(s.embleme || s.nom || "?")[0]}</span>}
      {grande && <span className="aff-une">Destination du jour</span>}
      <span className="aff-txt"><small className="aff-k">Porte {porteDe(s.slug)}{s.genres?.length ? " · " + s.genres.slice(0, 2).join(" · ") : ""}</small><b>{s.nom}</b>{s.accroche && <em>{s.accroche}</em>}
        <span className="aff-pied"><span>{s.artiste}</span><span className="tag">{ETIQ(s, v)}</span></span></span>
    </button>
  );
}

// Mina tient le terminal (l'hôtesse du spatioport, en uniforme) : le texte s'écrit ; *entre étoiles*, ce qu'elle fait.
// Mina vouvoie toujours.
const morceaux = (t) => String(t || "").split(/(\*[^*]+\*)/).filter(Boolean).map((x) => (x.startsWith("*") && x.endsWith("*") ? { em: true, t: x.slice(1, -1) } : { t: x }));
export function Hotesse({ texte, expr = "sourire" }) {
  const parts = useMemo(() => morceaux(adapt(texte || "", "mina")), [texte]);
  const total = parts.reduce((n, x) => n + x.t.length, 0);
  const [n, setN] = useState(total);
  useEffect(() => {
    if (calme()) { setN(total); return undefined; }
    setN(0); const t = setInterval(() => setN((k) => { if (k + 2 >= total) { clearInterval(t); return total; } return k + 2; }), 14);
    return () => clearInterval(t);
  }, [parts, total]);
  let reste = n;
  return (
    <div className="rei glass" aria-live="polite"><img src={portrait("mina", expr)} alt="Mina" /><div><b>Mina</b>
      <p>{parts.map((x, i) => { const v = x.t.slice(0, Math.max(0, reste)); reste -= x.t.length; return x.em ? <em key={i}>{v}</em> : <span key={i}>{v}</span>; })}</p></div></div>
  );
}
