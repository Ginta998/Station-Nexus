import { useEffect, useRef, useState } from "react";
import { useApp } from "@/context/AppContext";
import { mem, memSave, adapt } from "@/components/equipe/memoire";
import { INCURSIONS, GESTES, BESOIN, dansFenetre } from "@/data/equipe/incursions";
import { EQUIPE, faceUrl } from "@/data/equipe";
import { playVoix, presenceEffaceur } from "@/lib/sound";
import "@/components/equipe/equipe.css";
import "@/components/equipe/quetes.css";

// Une incursion d'Effaceur, en solo. Ils ont faim : ils aspirent les noms, la couleur et le temps. Seul l'artiste la voit (realAdmin) : la couleur quitte sa Station,
// un visage 1-bit respire dans un coin, et trois gestes de création, du bon genre, le chassent.
// Rien n'est jamais abîmé pour de vrai : s'il n'est pas chassé, il repart à la fin de sa fenêtre, et la couleur revient.
// les gestes entre astérisques, en italique, comme dans les dialogues
const md = (t) => String(t || "").split("*").map((p, i) => (i % 2 ? <i key={i}>{p}</i> : <Aspire key={i} t={p} />));
// leurs mots ne restent pas en place : de temps en temps, un mot est aspiré vers le visage, puis revient (ou pas tout à fait)
function Aspire({ t }) {
  const mots = String(t).split(/(\s+)/); const [k, setK] = useState(-1);
  useEffect(() => { const iv = setInterval(() => { const c = mots.map((w, i) => (/\S{3,}/.test(w) ? i : -1)).filter((i) => i >= 0); setK(c.length ? c[Math.floor(Math.random() * c.length)] : -1); }, 2600); return () => clearInterval(iv); }, [t]); // eslint-disable-line react-hooks/exhaustive-deps
  return mots.map((w, i) => (i === k ? <span key={i + "-" + k} className="inc-asp">{w}</span> : w));
}
const jour = (d = new Date()) => d.toLocaleDateString("sv-SE");
const coupe = () => { try { return localStorage.getItem("sx_incursions") === "off"; } catch (_) { return false; } };
const force = () => { try { return sessionStorage.getItem("nx-inc-force") || ""; } catch (_) { return ""; } };
const hors = () => /^\/(tour|nexus-shop)/.test(window.location.pathname);

function choisir(m) {
  const auj = jour(); const f = force();
  if (f) { const x = INCURSIONS.find((i) => i.id === f); return x && (m.inc || {})[x.id] !== auj ? x : null; }
  if ((m.incS || 0) > Date.now()) return null;
  // une seule incursion par jour en tout : celle qui est venue aujourd'hui, ou la première qui peut venir
  if (m.incJ && m.incJ.d === auj) { const x = INCURSIONS.find((i) => i.id === m.incJ.id); return x && (m.inc || {})[x.id] !== auj && dansFenetre(x.quand) ? x : null; }
  return INCURSIONS.find((i) => i.besoin(m) && dansFenetre(i.quand)) || null;
}

export default function Incursion() {
  const { realAdmin } = useApp();
  const [x, setX] = useState(null); const [n, setN] = useState(0); const [ligne, setLigne] = useState(null); const [fin, setFin] = useState(false); const [ouvert, setOuvert] = useState(true);
  const last = useRef(0); const xr = useRef(null); xr.current = x;
  // toutes les minutes : une incursion commence, ou s'en va
  useEffect(() => {
    if (!realAdmin) return undefined;
    const voir = () => {
      if (coupe() || hors()) { if (xr.current && !fin) setX(null); return; }
      const m = mem(); const i = choisir(m);
      if (!i) { if (xr.current && !fin) setX(null); return; }
      if (xr.current?.id === i.id) return;
      const auj = jour();
      if (!m.incJ || m.incJ.d !== auj) { m.incJ = { d: auj, id: i.id }; m.incG = { id: i.id, n: 0 }; memSave(m); }
      const g = m.incG && m.incG.id === i.id ? m.incG.n : 0;
      setX(i); setN(g); setFin(false); setOuvert(true);
      setLigne({ who: i.arrive.who, say: adapt(i.arrive.say, i.arrive.who, m), radio: true });
      playVoix(i.arrive.who, "blip", "", true); setTimeout(() => playVoix(i.ennemi, "aspire"), 900);
    };
    voir(); const t = setInterval(voir, 60000);
    const pop = () => setTimeout(voir, 50); window.addEventListener("popstate", pop); window.addEventListener("nx-incursion", voir);
    return () => { clearInterval(t); window.removeEventListener("popstate", pop); window.removeEventListener("nx-incursion", voir); };
  }, [realAdmin, fin]);
  // les gestes : chacun ne craint qu'une sorte de geste ; une sauvegarde automatique toutes les secondes ne compte qu'une fois
  useEffect(() => {
    if (!x || fin) return undefined;
    const f = (e) => {
      const g = (e.detail && e.detail.g) || [];
      if (!g.some((k) => x.craint.includes(k))) { setLigne({ who: x.ennemi, say: "Ce geste-là ne lui fait rien. Ce qu'" + (x.elle ? "elle" : "il") + " craint : " + x.craint.map((k) => GESTES[k]).join(", ou ") + ".", aide: true }); return; }
      const now = Date.now(); if (now - last.current < 12000) return; last.current = now;
      const m = mem(); const k = Math.min(BESOIN, ((m.incG && m.incG.id === x.id && m.incG.n) || 0) + 1);
      m.incG = { id: x.id, n: k };
      if (k >= BESOIN) {
        m.inc = { ...(m.inc || {}), [x.id]: jour() }; m.incN = { ...(m.incN || {}), [x.id]: ((m.incN || {})[x.id] || 0) + 1 }; memSave(m);
        setN(k); setFin(true); setOuvert(true); setLigne({ who: x.repousse.who, say: adapt(x.repousse.say, x.repousse.who, m), radio: true });
        playVoix("rei", "quete_fin"); setTimeout(() => setX(null), 14000);
        try { sessionStorage.removeItem("nx-inc-force"); } catch (_) { /* rien */ }
      } else { memSave(m); setN(k); setOuvert(true); setLigne({ who: x.ennemi, say: x.pique }); playVoix(x.ennemi, "rit_pleure"); }
    };
    window.addEventListener("nx-geste", f); return () => window.removeEventListener("nx-geste", f);
  }, [x, fin]);
  // leur présence : un grave qui bat, un souffle qui inspire, tant qu'ils sont là
  useEffect(() => { if (!x || fin) return undefined; const stop = presenceEffaceur(x.ennemi); return () => stop(); }, [x, fin]);
  if (!realAdmin || !x) return null;
  const couleur = fin ? 1 : n / BESOIN;
  const plusTard = () => { const m = mem(); m.incS = Date.now() + 3600e3; memSave(m); try { sessionStorage.removeItem("nx-inc-force"); } catch (_) { /* rien */ } setX(null); };
  const ecouter = () => { playVoix(x.ennemi, "rit_pleure"); setLigne({ who: x.ennemi, say: "*Tu tends l'oreille. Sous le froid, quelqu'un rit. Quelqu'un pleure. C'est la même voix.* Ce qu'" + (x.elle ? "elle" : "il") + " avale ne reste pas. " + (x.elle ? "Elle" : "Il") + " a toujours faim. Et tous ceux qu'" + (x.elle ? "elle" : "il") + " vide finissent comme " + (x.elle ? "elle" : "lui") + "." }); };
  const qui = ligne && EQUIPE[ligne.who];
  return (<>
    {/* la décoloration : un voile qui désature tout ce qu'il y a dessous, sans toucher aux pages (et donc jamais chez un visiteur) */}
    <div className={"inc-voile" + (fin ? " fin" : "")} style={{ "--inc-sat": 0.1 + 0.9 * couleur }} aria-hidden="true" />
    <aside className={"inc" + (fin ? " fin" : "") + (ouvert ? "" : " mini")} role="status" aria-live="polite" data-testid="incursion">
      <button className="inc-face" onClick={() => setOuvert((o) => !o)} aria-label={ouvert ? "Réduire" : "Voir l'incursion"}>
        <span className="inc-f"><img src={faceUrl(x.ennemi)} alt="" /></span>
      </button>
      {ouvert && <div className="inc-txt">
        <small>{fin ? "INCURSION REPOUSSÉE" : "INCURSION · " + x.lieu.toUpperCase()}</small>
        <b>{EQUIPE[x.ennemi]?.nom}</b>
        {!fin && <span className="inc-parle">« {md(x.parle)} »</span>}
        {ligne && <p className={ligne.radio ? "radio" : ""}>{ligne.radio && <em>◉ À L'OREILLETTE · {qui?.nom.split(" ")[0].toUpperCase()}</em>}{md(ligne.say)}</p>}
        {!fin && !ligne?.aide && <p className="inc-faible"><span>Ce qui {x.elle ? "la" : "le"} chasse</span>{x.faiblesse}</p>}
        <div className="inc-bar" aria-label={`Couleur rendue : ${Math.round(couleur * 100)} %`}><i style={{ width: `${couleur * 100}%` }} /><span>{fin ? "La couleur est revenue" : `${n} / ${BESOIN} gestes`}</span></div>
        {!fin && <div className="inc-acts"><button onClick={ecouter} data-testid="inc-ear">Tendre l'oreille</button><button onClick={plusTard} data-testid="inc-later">Pas maintenant</button><small>{x.elle ? "Elle" : "Il"} revient {x.horaire}.</small></div>}
      </div>}
    </aside>
  </>);
}
