import { useEffect, useRef, useState } from "react";
import { useApp } from "@/context/AppContext";
import { useQuery } from "@tanstack/react-query";
import { listCreations } from "@/lib/api";
import { useLocation } from "react-router-dom";
import { mem, memSave, adapt, genre } from "@/components/equipe/memoire";
import { pseudoInterdit } from "@/lib/pseudos";
import { INCURSIONS, GESTES, BESOIN, dansFenetre, palier, auPalier, DERNIER } from "@/data/equipe/incursions";
import { ABSENCE, RAPPEL } from "@/data/equipe/rature";
// Punk ne dit que « bip », et Sayuri le comprend toujours. Quand le Black Gate approche, ses bips se brouillent.
const PUNK_BROUILLE = ["*Punk s'arrête net. Ses voyants clignotent dans le désordre.*\n« Bip… b-krr… biiiiip… zzt. »", "*Punk recule de deux roues.*\n« Bi… bi-bi-bi… krrrr. Bip ? »", "*Punk tourne sur lui-même, une fois.*\n« Bzzt. B… bip. Biiiiii— »"];
const SAYURI_PERDUE = ["*Dans l'oreillette, la voix de Sayuri, plus basse :*\n« Punk ? Répète. … Je ne te comprends plus. »\n*Un temps.*\n« Ils sont là. »", "*Sayuri, à l'oreillette :*\n« Ce n'est pas une panne. Il me parle, et je n'entends que du bruit. »\n« Ça ne m'arrive jamais. Ils sont entrés. »"];
import { BLACKGATE_URL } from "@/data/equipe/blackgate";
import { setIncursion, modeEssai, essaiRapide } from "@/lib/incursionEtat";
import { peutVenir, gestesPourChasser, cedes } from "@/lib/vitalite";
import { EQUIPE, faceUrl } from "@/data/equipe";
import { playVoix, playMoment, presenceEffaceur, musiqueEnvers } from "@/lib/sound";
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
// les fils noirs de Lazare : des bords vers le centre, avec des branches (calculés une fois)
const FILS = (() => { let s = 7; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); const P = [];
  for (let i = 0; i < 18; i++) { const k = i % 4, t = 0.08 + r() * 0.84; const [x0, y0] = k === 0 ? [t * 400, -10] : k === 1 ? [410, t * 300] : k === 2 ? [t * 400, 310] : [-10, t * 300];
    const cx = 200 + (r() - 0.5) * 160, cy = 150 + (r() - 0.5) * 120; let d = `M${x0.toFixed(0)} ${y0.toFixed(0)}`, x = x0, y = y0;
    for (let j = 1; j <= 4; j++) { const nx = x0 + ((cx - x0) * j) / 4 + (r() - 0.5) * 50, ny = y0 + ((cy - y0) * j) / 4 + (r() - 0.5) * 40; d += ` Q${((x + nx) / 2 + (r() - 0.5) * 40).toFixed(0)} ${((y + ny) / 2 + (r() - 0.5) * 40).toFixed(0)} ${nx.toFixed(0)} ${ny.toFixed(0)}`; x = nx; y = ny; }
    P.push(d); }
  return P; })();
const jour = (d = new Date()) => d.toLocaleDateString("sv-SE");
const coupe = () => { try { return localStorage.getItem("sx_incursions") === "off"; } catch (_) { return false; } };
const force = () => { try { return sessionStorage.getItem("nx-inc-force") || ""; } catch (_) { return ""; } };
const hors = () => /^\/(tour|nexus-shop)/.test(window.location.pathname);

// les jours sans venir : au-delà d'une semaine, Vesper (ou un autre Effaceur déjà rencontré) vient, quelle que soit l'heure
const jours = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
function choisir(m) {
  const auj = jour(); const f = force();
  if (f) { const x = INCURSIONS.find((i) => i.id === f); return x && (m.inc || {})[x.id] !== auj ? x : null; }
  if ((m.incS || 0) > Date.now()) return null;
  // une seule incursion par jour en tout : celle qui est venue aujourd'hui, ou la première qui peut venir
  if (m.incJ && m.incJ.d === auj) { const x = INCURSIONS.find((i) => i.id === m.incJ.id); return x && (m.inc || {})[x.id] !== auj && (m.incJ.abs || dansFenetre(x.quand)) ? x : null; }
  // la rareté : pas plus d'une apparition tous les 3 à 12 jours, selon la vie de la Station (lib/vitalite.js)
  if (!peutVenir(m)) return null;
  return INCURSIONS.find((i) => i.besoin(m) && dansFenetre(i.quand)) || null;
}
// à la première visite du jour : combien de jours depuis la dernière ? (l'essai « absence » de la tour en simule dix)
function absence(m) {
  const auj = jour(); let gap = 0;
  try { if (sessionStorage.getItem("nx-inc-absence") === "1") { sessionStorage.removeItem("nx-inc-absence"); gap = 10; } } catch (_) { /* rien */ }
  if (!gap && m.vu && m.vu !== auj) gap = jours(m.vu, auj);
  m.vu = auj;
  if (gap < 7 || (m.incJ && m.incJ.d === auj && !modeEssai())) return null;
  const dispo = INCURSIONS.filter((i) => i.besoin(m) || modeEssai());
  const x = dispo.find((i) => i.id === "collectionneuse") || dispo[0];
  if (!x) return null;
  m.incJ = { d: auj, id: x.id, abs: gap }; m.incG = { id: x.id, n: 0 }; m.incS = 0;
  return x;
}

export default function Incursion() {
  const { isAdmin: realAdmin, profile } = useApp(); const nr = useRef(""); nr.current = profile?.name && !pseudoInterdit(profile.name) ? profile.name : "toi"; const nomme = (t) => genre(String(t || "").replace(/\{nom\}/g, nr.current)); const { pathname } = useLocation(); // en mode visiteur (spectateur), rien : un visiteur ne voit jamais les Effaceurs
  const [x, setX] = useState(null); const [n, setN] = useState(0); const [ligne, setLigne] = useState(null); const [fin, setFin] = useState(false); const [ouvert, setOuvert] = useState(true);
  const last = useRef(0); const xr = useRef(null); xr.current = x; const t0 = useRef(Date.now()); const [stade, setStade] = useState(0);
  // les compteurs ne montrent que du réel : tes vraies œuvres (Nemor), l'heure réelle qui s'emballe (Vesper)
  const { data: oeuvres = [] } = useQuery({ queryKey: ["creations"], queryFn: () => listCreations(), enabled: !!x && x.prend?.reel === "oeuvres" });
  const [, tic] = useState(0);
  useEffect(() => { if (!x || !x.prend?.heure || fin) return undefined; const it = setInterval(() => tic((k) => k + 1), 200); return () => clearInterval(it); }, [x, fin]);
  // façon SOMA : si personne ne réagit, ça monte. D'abord le froid, puis l'image se déchire, puis un trou noir s'ouvre et grandit.
  // Chaque geste qui le touche fait redescendre d'un cran.
  useEffect(() => {
    if (!x || fin) return undefined;
    const [a, b] = essaiRapide() ? [8000, 16000] : [90000, 180000];
    const iv = setInterval(() => { const dt = Date.now() - t0.current; setStade(dt > b ? 2 : dt > a ? 1 : 0); }, 1000);
    return () => clearInterval(iv);
  }, [x, fin]);
  // les bulles de l'Équipe savent qu'il est là (il y entre)
  useEffect(() => { setIncursion(x && !fin ? { id: x.id, ennemi: x.ennemi, stade, n } : null); }, [x, fin, stade, n]);
  useEffect(() => () => setIncursion(null), []);
  useEffect(() => { if (x && !fin && stade > 0) playVoix(x.ennemi, stade > 1 ? "rit_pleure" : "aspire"); }, [stade]); // eslint-disable-line react-hooks/exhaustive-deps
  // « on contre-attaque » depuis une bulle : le panneau s'ouvre et montre ce qui le chasse
  useEffect(() => { const f = () => { setOuvert(true); setLigne(null); }; window.addEventListener("nx-inc-contre", f); return () => window.removeEventListener("nx-inc-contre", f); }, []);
  // toutes les minutes : une incursion commence, ou s'en va
  useEffect(() => {
    if (!realAdmin) return undefined;
    const voir = () => {
      if (coupe() || hors()) { if (xr.current && !fin) setX(null); return; }
      const m = mem(); const ab = absence(m); memSave(m); const i = ab || choisir(m);
      if (!i) { if (xr.current && !fin) setX(null); return; }
      if (xr.current?.id === i.id) return;
      const auj = jour();
      if (!m.incJ || m.incJ.d !== auj) { m.incJ = { d: auj, id: i.id }; m.incG = { id: i.id, n: 0 }; }
      if (!modeEssai()) m.effVu = Date.now(); m.incBesoin = gestesPourChasser(m); memSave(m);
      const g = m.incG && m.incG.id === i.id ? m.incG.n : 0;
      setX(i); setN(g); setFin(false); setOuvert(true);
      t0.current = Date.now(); setStade(0);
      const abs = m.incJ && m.incJ.id === i.id && m.incJ.abs;
      const p = palier(m, i.id), ar = auPalier(i.arrive, p);
      const premiere = abs ? { who: i.ennemi, say: ABSENCE.replace("{j}", abs) } : cedes(m, i.ennemi) && RAPPEL[i.ennemi] ? { who: i.ennemi, say: nomme(RAPPEL[i.ennemi]) } : { who: ar.who, say: nomme(adapt(ar.say, ar.who, m)), radio: true };
      // l'alarme, c'est Punk : ses bips se brouillent, et Sayuri, qui le comprend toujours, ne le comprend plus
      setLigne({ who: "punk", say: PUNK_BROUILLE[Math.floor(Math.random() * PUNK_BROUILLE.length)], radio: true });
      setTimeout(() => { if (xr.current?.id === i.id) setLigne({ who: "sayuri", say: SAYURI_PERDUE[Math.floor(Math.random() * SAYURI_PERDUE.length)], radio: true }); }, 2600);
      setTimeout(() => { if (xr.current?.id === i.id) setLigne((l) => (l && (l.who === "sayuri" || l.who === "punk") ? premiere : l)); }, 6200);
      playVoix(ar.who, "blip", "", true); setTimeout(() => playMoment("incursion"), 900); // l’incursion (Candy, choisie dans les branchements)
      // s'il y a une bulle de l'Équipe ouverte (ou si l'essai le demande), il y entre
      let ouvrir = !!document.querySelector(".eq-bulle"); try { if (sessionStorage.getItem("nx-inc-ouvrir") === "1") { sessionStorage.removeItem("nx-inc-ouvrir"); ouvrir = true; } } catch (_) { /* rien */ }
      if (ouvrir) setTimeout(() => window.dispatchEvent(new Event("nx-eq-ouvrir")), 2600);
    };
    voir(); const t = setInterval(voir, 60000);
    const pop = () => setTimeout(voir, 50); window.addEventListener("popstate", pop); window.addEventListener("nx-incursion", voir);
    return () => { clearInterval(t); window.removeEventListener("popstate", pop); window.removeEventListener("nx-incursion", voir); };
  }, [realAdmin, fin, pathname]);
  // les gestes : toute création compte (chacun choisit son art) ; une sauvegarde automatique toutes les secondes ne compte qu'une fois
  useEffect(() => {
    if (!x || fin) return undefined;
    const f = (e) => {
      const g = (e.detail && e.detail.g) || [];
      if (!g.some((k) => x.craint.includes(k))) { setLigne({ who: x.ennemi, say: "Ce geste-là ne lui fait rien. Ce qu'" + (x.elle ? "elle" : "il") + " craint : " + x.craint.map((k) => GESTES[k]).join(", ou ") + ".", aide: true }); return; }
      const now = Date.now(); if (now - last.current < 12000) return; last.current = now;
      const m = mem(); const B = m.incBesoin || BESOIN; const k = Math.min(B, ((m.incG && m.incG.id === x.id && m.incG.n) || 0) + 1);
      m.incG = { id: x.id, n: k }; t0.current = Math.max(t0.current, Date.now() - (essaiRapide() ? 4000 : 45000));
      if (k >= B) {
        m.inc = { ...(m.inc || {}), [x.id]: jour() }; m.incN = { ...(m.incN || {}), [x.id]: ((m.incN || {})[x.id] || 0) + 1 }; memSave(m);
        const rp = auPalier(x.repousse, Math.min(2, m.incN[x.id] - 1)); // le palier de l'incursion qui vient de finir
        setN(k); setFin(true); setOuvert(true); setLigne({ who: x.ennemi, say: nomme(DERNIER[x.id]) });
        setTimeout(() => { if (xr.current?.id === x.id) setLigne({ who: rp.who, say: nomme(adapt(rp.say, rp.who, m)), radio: true }); }, 4200);
        playVoix("rei", "quete_fin"); setTimeout(() => setX(null), 14000);
        try { ["nx-inc-force", "nx-inc-vite"].forEach((k) => sessionStorage.removeItem(k)); } catch (_) { /* rien */ }
      } else { memSave(m); setN(k); setOuvert(true); setLigne({ who: x.ennemi, say: nomme(auPalier(x.pique, palier(m, x.id))) }); playVoix(x.ennemi, "rit_pleure"); }
    };
    window.addEventListener("nx-geste", f); return () => window.removeEventListener("nx-geste", f);
  }, [x, fin]);
  // leur présence : un grave qui bat, un souffle qui inspire, tant qu'ils sont là
  useEffect(() => { if (!x || fin) return undefined; const stop = presenceEffaceur(x.ennemi); return () => stop(); }, [x, fin]);
  // dès que ça monte (ou dès l'arrivée en accéléré), la musique de la Station se retourne ; elle revient quand il part
  useEffect(() => { if (x && !fin && (stade >= 1 || modeEssai())) musiqueEnvers(true); else musiqueEnvers(false); }, [x, fin, stade]);
  useEffect(() => () => { musiqueEnvers(false); }, []);
  if (!realAdmin || !x) return null;
  const B = mem().incBesoin || BESOIN; // 2 à 4 gestes selon la vie de la Station
  const couleur = fin ? 1 : n / B;
  // ce qu'il te prend, en ce moment : ça baisse avec le temps (stade), ça remonte à chaque geste
  const pr = x.prend, base = [0.55, 0.25, 0][stade] ?? 0, frac = fin ? 1 : Math.min(1, base + (1 - base) * (n / B));
  const de = pr.reel === "oeuvres" ? Math.max(1, oeuvres.length || pr.de) : pr.de;
  const val = Math.round(de * frac);
  // Vesper : l'heure réelle, qui file de plus en plus vite tant qu'on ne prend pas le temps de créer ; elle revient quand on l'a chassée
  const avance = pr.heure ? (1 - frac) * ((Date.now() - t0.current) / 1000) * 240e3 : 0;
  const hT = pr.heure ? new Date(Date.now() + avance).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : "";
  const valT = pr.heure ? hT : val === 0 && pr.zero ? pr.zero : pr.f ? pr.f(val) : String(val);
  const pal = palier(mem(), x.id);
  const plusTard = () => { const m = mem(); m.incS = Date.now() + 3600e3; memSave(m); try { ["nx-inc-force", "nx-inc-test", "nx-inc-vite"].forEach((k) => sessionStorage.removeItem(k)); } catch (_) { /* rien */ } setX(null); };
  const ecouter = () => { playVoix(x.ennemi, "rit_pleure"); setLigne({ who: x.ennemi, say: "*Tu tends l'oreille. Sous le froid, quelqu'un rit. Quelqu'un pleure. C'est la même voix.* Ce qu'" + (x.elle ? "elle" : "il") + " avale ne reste pas. " + (x.elle ? "Elle" : "Il") + " a toujours faim. Et tous ceux qu'" + (x.elle ? "elle" : "il") + " vide finissent comme " + (x.elle ? "elle" : "lui") + "." }); };
  const qui = ligne && EQUIPE[ligne.who];
  return (<>
    {/* la décoloration : un voile qui désature tout ce qu'il y a dessous, sans toucher aux pages (et donc jamais chez un visiteur) */}
    <div className={"inc-voile" + (fin ? " fin" : " st" + stade)} style={{ "--inc-sat": 0.1 + 0.9 * couleur }} aria-hidden="true" />
    {!fin && stade >= 2 && x.id !== "petit_gris" && <div className="inc-trou" aria-hidden="true"><i /></div>}
    {/* Petit-Gris : pas de trou, des fils noirs qui montent des bords, de plus en plus épais, jusqu'au noir */}
    {!fin && x.id === "petit_gris" && <div className={"inc-fils st" + stade} aria-hidden="true"><svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">{FILS.map((d, i) => <path key={i} d={d} pathLength="1" style={{ "--i": i }} />)}</svg></div>}
    <aside className={"inc" + (fin ? " fin" : " st" + stade) + (ouvert ? "" : " mini")} role="status" aria-live="polite" data-testid="incursion">
      <button className="inc-face" onClick={() => setOuvert((o) => !o)} aria-label={ouvert ? "Réduire" : "Voir l'incursion"}>
        <span className="inc-f"><img src={faceUrl(x.ennemi)} alt="" /></span>
      </button>
      {ouvert && <div className="inc-txt">
        <small className="inc-k"><img src={BLACKGATE_URL} alt="" />{fin ? "INCURSION REPOUSSÉE" : "BLACK GATE · INCURSION · " + x.lieu.toUpperCase()}</small>
        <b>{EQUIPE[x.ennemi]?.nom}</b>
        <span className={"inc-prend" + (fin ? " ok" : !pr.heure && val === 0 ? " zero" : pr.heure && avance > 6e5 ? " file" : "")} data-testid="inc-prend"><small>{pr.lab}</small><b>{valT}</b></span>
        {!fin && <span className="inc-parle">« {md(nomme(auPalier(x.parle, pal)))} »</span>}
        {ligne && <p className={ligne.radio ? "radio" : ""}>{ligne.radio && <em>◉ À L'OREILLETTE · {qui?.nom.split(" ")[0].toUpperCase()}</em>}{md(ligne.say)}</p>}
        {!fin && !ligne?.aide && <p className="inc-faible"><span>Ce qui {x.elle ? "la" : "le"} chasse</span>{x.faiblesse}</p>}
        <div className="inc-bar" aria-label={`Couleur rendue : ${Math.round(couleur * 100)} %`}><i style={{ width: `${couleur * 100}%` }} /><span>{fin ? "La couleur est revenue" : `${n} / ${B} gestes`}</span></div>
        {!fin && modeEssai() && <div className="inc-essai"><small>ESSAI · TOUR DE CONTRÔLE</small>{Object.keys(GESTES).map((g) => <button key={g} onClick={() => { last.current = 0; window.dispatchEvent(new CustomEvent("nx-geste", { detail: { g: [g] } })); }} data-testid={`inc-g-${g}`}>{g}</button>)}<button onClick={() => window.dispatchEvent(new Event("nx-eq-ouvrir"))} data-testid="inc-ouvrir-ines">Ouvrir Inès</button></div>}
        {!fin && <div className="inc-acts"><button className="inc-creer" onClick={() => window.dispatchEvent(new CustomEvent("nx-feuille", { detail: {} }))} data-testid="inc-creer">Créer, ici</button><button onClick={ecouter} data-testid="inc-ear">Tendre l'oreille</button><button onClick={plusTard} data-testid="inc-later">Pas maintenant</button><small>{x.elle ? "Elle" : "Il"} revient {x.horaire}.</small></div>}
      </div>}
    </aside>
  </>);
}
