// Les objets du terminal : icônes, passeport (un Codex), sceaux holographiques, carte d'embarquement, visa, tableau des départs.
import { LOGO } from "@/lib/logoPaths";
import { useEffect, useMemo, useState } from "react";
import { adapt } from "@/components/equipe/memoire";
import { NOMV, PIC, PORTES, NIV, DUR, COURT, rg, phrase, phDuree, hash, quand, mot, resteMs, teintes, fondAffiche, sansAccent, calme, son, portrait, porteDe, actif } from "./base";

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

// le sceau : une forme et une teinte par Station, holographique
export function Sceau({ st, nom, embleme, niveau, date, taille = 96, neuf = false, coul }) {
  const h = hash(st), f = h % 4, c = coul || `hsl(${h % 360} 60% 55%)`, id = "s" + h.toString(36) + taille + String(date).replace(/\D/g, "").slice(-6);
  const pt = (a, R) => (50 + R * Math.cos(a)).toFixed(1) + "," + (50 + R * Math.sin(a)).toFixed(1);
  const poly = (n, R, o = 0) => Array.from({ length: n }, (_, i) => pt((i / n) * Math.PI * 2 + o, R)).join(" ");
  const forme = (R) => (f === 0 ? <circle cx="50" cy="50" r={R} /> : f === 1 ? <polygon points={poly(8, R + 1, Math.PI / 8)} /> : f === 2 ? <polygon points={poly(6, R + 1)} /> : <polygon points={Array.from({ length: 40 }, (_, i) => pt((i / 40) * Math.PI * 2, i % 2 ? R - 4 : R + 1)).join(" ")} />);
  return (
    <svg className={`sceau${neuf ? " apparait" : ""}`} viewBox="0 0 100 100" width={taille} height={taille} style={{ "--sc": c }} role="img" aria-label={`Sceau de ${nom}`}>
      <defs><path id={id} d="M50,50 m-34,0 a34,34 0 1,1 68,0 a34,34 0 1,1 -68,0" /><clipPath id={"c" + id}>{forme(46)}</clipPath></defs>
      <g clipPath={`url(#c${id})`}><rect width="100" height="100" fill="url(#holo)" /><rect width="100" height="100" fill="url(#holoL)" /><rect className="reflet" x="-60" width="40" height="100" fill="url(#holoR)" /></g>
      <g fill="none" stroke={c} strokeWidth="1.6" opacity=".9">{forme(45)}<circle cx="50" cy="50" r="27" strokeWidth=".8" /></g>
      <g fill="#14161c" opacity=".82">
        <text fontSize="6.6" letterSpacing="1.3" fontFamily="JetBrains Mono,monospace" fontWeight="700"><textPath href={"#" + id} startOffset="3%">{String(nom).toUpperCase().slice(0, 22)} · NEXUS ·</textPath></text>
        <text x="50" y="62.5" textAnchor="middle" fontSize="4.7" fontWeight="700" letterSpacing=".3" fontFamily="JetBrains Mono,monospace">{NOMV[niveau]?.toUpperCase()}</text>
        <text x="50" y="69" textAnchor="middle" fontSize="5" letterSpacing="1" fontFamily="JetBrains Mono,monospace">{date ? quand(date).toUpperCase() : ""}</text>
      </g>
      <svg x="37" y="24.5" width="26" height="33" viewBox="286 64 430 570" className="sceau-bn"><path d={LOGO.bodyP} fillRule="evenodd" fill="#14161c" /><path d={LOGO.visor} fillRule="evenodd" fill="#f4f1ea" /><path d={LOGO.eyes.sourire} fillRule="evenodd" fill="#14161c" /><path d={LOGO.nose} fill="#c22b2b" transform="rotate(-5 500 474)" /></svg>
    </svg>
  );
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

// le visa, un Codex : modifiable (on touche une porte, une durée) ou en lecture. React ne change que ce qui bouge.
export function VisaCodex({ matiere = "lames", cote, titre, champs, niveau, duree, edit, demande, qui, onNiveau, onDuree, children }) {
  const r = rg(niveau);
  const P = edit ? "button" : "span";
  const toucher = (fn, v) => () => { son("hover", { rate: 1 + NIV.indexOf(v) * 0.15, gain: 0.5 }); fn?.(v); };
  return (
    <div className={`cxt-${matiere}`}><div className="lm visa"><div className="coeur">
      <div className="vt"><h3>{titre}</h3><span className="vnom">{NOMV[niveau]}</span></div>
      <dl className="vdl">{champs.map(([k, v]) => <FragmentKV key={k} k={k} v={v} />)}</dl>
      <p className="vlab">Accès{edit ? " · touche une porte" : ""}</p>
      <div className="portes4" role={edit ? "radiogroup" : "list"} aria-label="Accès">
        {PORTES[cote].map((t, i) => (
          <P key={t} className={`pa${i <= r ? " ouverte" : ""}`} {...(edit ? { type: "button", role: "radio", "aria-checked": i === r, onClick: toucher(onNiveau, NIV[i]) } : { role: "listitem" })}>
            <i className="arche" key={i <= r ? "o" : "f"}><Ic k={i <= r ? PIC[i] : "cadenas"} /></i><b>{t}</b>{demande?.niveau === NIV[i] && <em className="dm">demandé</em>}
          </P>
        ))}
      </div>
      <p className="vph">{phrase(qui, niveau, cote)}</p>
      <p className="vlab">Durée</p>
      {edit ? <div className="vd">{DUR.map(([d]) => <button type="button" key={d} className={`${duree === d ? "on" : ""}${demande?.duree === d ? " dm" : ""}`} title={demande?.duree === d ? "Demandé" : undefined} onClick={toucher(onDuree, d)}>{COURT[d]}</button>)}</div> : <p className="vval">{COURT[duree]}</p>}
      <p className="vph">{phDuree(duree)}</p>
      {children}
    </div></div></div>
  );
}
const FragmentKV = ({ k, v }) => <><dt>{k}</dt><dd>{v}</dd></>;

// le résumé du visa du voyageur, à l'arrivée
export function ResumeVisa({ s, visa, matiere, numero, onPlus, onReplier }) {
  const r = rg(visa.niveau), fin = visa.fin ? new Date(visa.fin).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) : "";
  return (
    <div className={`cxt-${matiere} resume-w`}><div className="lm visa resume"><div className="coeur">
      <div className="vt"><h3>Ton visa · {s.nom}</h3><span className="vnom">{NOMV[visa.niveau]}</span></div>
      <div className="portes4 petit" role="list">{PORTES.voy.map((t, i) => <span key={t} className={`pa${i <= r ? " ouverte" : ""}`} role="listitem"><i className="arche"><Ic k={i <= r ? PIC[i] : "cadenas"} /></i><b>{t}</b></span>)}</div>
      <p className="vph">{phrase("Tu", visa.niveau, "voy").replace("Tu pourras", "Tu peux")}</p>
      <dl className="vdl" style={{ marginTop: 12 }}><dt>Valable</dt><dd>{visa.fin ? `encore ${mot(resteMs(visa))}, jusqu'au ${fin}` : "sans limite (résident)"}</dd><dt>Délivré par</dt><dd>{s.artiste || s.nom}</dd><dt>Passeport</dt><dd style={{ font: "700 12px JetBrains Mono,monospace" }}>{numero}</dd></dl>
      <div className="row" style={{ marginTop: 12 }}>{r < 3 && <button type="button" className="btn sm" onClick={onPlus}>Demander plus d'accès</button>}<button type="button" className="btn ghost sm" onClick={onReplier}>Replier</button></div>
    </div></div></div>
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
