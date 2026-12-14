import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoArrowBack, IoSearch } from "react-icons/io5";
import { api } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import Dialogue from "@/components/equipe/Dialogue";
import { faceUrl } from "@/data/equipe";
import Tampon from "@/components/voyage/Tampon";
import VoyageView from "@/components/atelier/VoyageView";
import { accueilInes } from "@/pages/Voyage";
import { NIVEAUX_VISA, DUREES_VISA, nomNiveau, nomDuree } from "@/components/voyage/voyageData";
import "@/components/voyage/voyage.css";

/* Le banc d'essai du Voyage (réservé à l'admin, depuis la tour › Nouveautés). L'artefact reste hors de la Station
   tant que Brichel ne l'a pas validé. Ici, on joue tout le parcours avec d'autres Stations (les Stations d'essai du registre) :
   chercher une Station, voir la destination (son thème par défaut, son nom), demander un visa, le tunnel d'étoiles avec Mina
   au micro, l'arrivée, le tampon unique de chaque Station, l'alerte d'expiration et la prolongation.
   Côté voyageur, tout est simulé dans ce navigateur (le passeport d'essai) ; côté hôte, c'est le vrai guichet. */

const CLE = "nx-voyage-essai";
const lire = () => { try { return JSON.parse(localStorage.getItem(CLE) || "{}"); } catch (_) { return {}; } };
const ecrire = (p) => { try { localStorage.setItem(CLE, JSON.stringify(p)); } catch (_) { /* rien */ } };
const DUREE_MS = { "24h": 864e5, "7j": 7 * 864e5, "30j": 30 * 864e5, resident: null };
const SECOURS = [ // si le registre est vide (aperçu, ou Stations d'essai pas encore ajoutées)
  { slug: "mira-okonkwo", nom: "Station Okonkwo", artiste: "Mira Okonkwo", theme: "Hélios", couleurs: ["#0a0806", "#d9a62e", "#e8524a"], embleme: "M", accroche: "BD, romans, feuilletons", genres: ["BD", "Roman"] },
  { slug: "hana-sato", nom: "Station Sakura", artiste: "Hana Sato", theme: "TENGOKU", couleurs: ["#0a0609", "#ff2f5f", "#ffc4d4"], embleme: "H", accroche: "Manga et animation", genres: ["Manga", "Animation"] },
  { slug: "theo-marchal", nom: "L'Atelier Marchal", artiste: "Théo Marchal", theme: "Mégapole", couleurs: ["#0a0c10", "#ffa94d", "#5ad1ff"], embleme: "T", accroche: "Bande dessinée, affiches", genres: ["BD", "Affiche"] },
  { slug: "collectif-brume", nom: "Brume", artiste: "Collectif Brume", theme: "Neptune", couleurs: ["#02080e", "#1f9fe0", "#4fe0e0"], embleme: "B", accroche: "Musique ambiante", genres: ["Musique"] },
  { slug: "atelier-sauvage", nom: "Atelier Sauvage", artiste: "Atelier Sauvage", theme: "Glacier", couleurs: ["#070d12", "#8fd4f0", "#d6f2ff"], embleme: "S", accroche: "Illustration", genres: ["Illustration"] },
];
const fmt = (t) => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
const resteMs = (v, now) => (v?.fin ? v.fin - now : Infinity);
const motReste = (ms) => (ms === Infinity ? "carte de résident" : ms <= 0 ? "expiré" : ms < 48 * 36e5 ? `encore ${Math.max(1, Math.round(ms / 36e5))} h` : `encore ${Math.round(ms / 864e5)} jours`);

// La destination : le thème par défaut de la Station (ses trois couleurs), son nom, son emblème
function Destination({ s, children }) {
  const [bg, a, b] = s.couleurs?.length === 3 ? s.couleurs : ["#0b0b0c", "#e2453a", "#ff8a7a"];
  return (
    <div className="vye-dest" style={{ "--d0": bg, "--d1": a, "--d2": b }} data-testid={`vye-dest-${s.slug}`}>
      <div className="vye-dest-ciel" aria-hidden="true"><i /><i /><i /></div>
      <div className="vye-dest-in">
        <span className="vye-dest-k">DESTINATION · THÈME PAR DÉFAUT : {String(s.theme || "—").toUpperCase()}</span>
        <div className="vye-dest-nom"><span className="vye-emb">{s.embleme || s.nom[0]}</span><div><h2>{s.nom}</h2><p>{s.artiste} · {s.accroche}</p></div></div>
        <div className="vye-sw">{[bg, a, b].map((c) => <i key={c} style={{ background: c }} title={c} />)}</div>
        {children}
      </div>
    </div>
  );
}

// Le tunnel d'étoiles, avec Mina au micro
function Tunnel({ s, onFin }) {
  const cv = useRef(null); const [l, setL] = useState(0);
  const lignes = [`*Grésillement.* Ici Mina, au micro. Destination : ${s.nom}. Durée du trajet : le temps d'un soupir.`, `Thème de bord à l'arrivée : ${s.theme || "celui de l'artiste"}. Gardez votre passeport à portée de main, je vous prie.`, "Les Stations voyagent plus vite que les nouvelles. *un temps* Arrivée imminente. Merci d'avoir voyagé avec le Nexus."];
  useEffect(() => {
    const c = cv.current; if (!c) return undefined; const x = c.getContext("2d"); let raf = 0; const t0 = performance.now();
    const red = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const S = Array.from({ length: 420 }, () => ({ x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: Math.random() }));
    const col = s.couleurs?.[2] || "#fff";
    const tic = (t) => {
      const w = (c.width = c.clientWidth * devicePixelRatio), h = (c.height = c.clientHeight * devicePixelRatio);
      const v = red ? 0.002 : 0.004 + Math.min(0.03, (t - t0) / 160000);
      x.fillStyle = "rgba(2,3,8,.35)"; x.fillRect(0, 0, w, h);
      S.forEach((p) => { const pz = p.z; p.z -= v; if (p.z <= 0.01) { p.x = (Math.random() - 0.5) * 2; p.y = (Math.random() - 0.5) * 2; p.z = 1; return; }
        const sx = w / 2 + (p.x / p.z) * w * 0.4, sy = h / 2 + (p.y / p.z) * h * 0.4, ox = w / 2 + (p.x / pz) * w * 0.4, oy = h / 2 + (p.y / pz) * h * 0.4;
        x.strokeStyle = p.z < 0.3 ? col : "#fff"; x.globalAlpha = Math.min(1, 1.2 - p.z); x.lineWidth = (1 - p.z) * 2.6 * devicePixelRatio; x.beginPath(); x.moveTo(ox, oy); x.lineTo(sx, sy); x.stroke(); });
      x.globalAlpha = 1; raf = requestAnimationFrame(tic); };
    raf = requestAnimationFrame(tic);
    const a = setTimeout(() => setL(1), 2400), b = setTimeout(() => setL(2), 4800), f = setTimeout(onFin, 7400);
    return () => { cancelAnimationFrame(raf); clearTimeout(a); clearTimeout(b); clearTimeout(f); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="vye-tunnel" data-testid="vye-tunnel">
      <canvas ref={cv} aria-hidden="true" />
      <div className="vye-micro"><img src={faceUrl("mina", "sourire")} alt="" /><div><b>MINA · AU MICRO</b><p key={l}>{lignes[l].split(/\*([^*]+)\*/).map((t, k) => (k % 2 ? <em key={k}>{t}</em> : t))}</p></div></div>
      <button className="vy-btn" onClick={onFin}>Passer le trajet</button>
    </div>
  );
}

function Voyageur({ stations }) {
  const [p, setP] = useState(lire); const [q, setQ] = useState(""); const [sel, setSel] = useState(null);
  const [etape, setEtape] = useState("depart"); const [d, setD] = useState({ niveau: "regard", duree: "7j" });
  const [decal, setDecal] = useState(0); const now = Date.now() + decal;
  const maj = (f) => setP((x) => { const y = f({ ...x, visas: { ...(x.visas || {}) }, tampons: [...(x.tampons || [])] }); ecrire(y); return y; });
  const liste = useMemo(() => { const t = q.trim().toLowerCase(); return stations.filter((s) => !t || [s.nom, s.artiste, s.accroche, s.theme, ...(s.genres || [])].join(" ").toLowerCase().includes(t)); }, [q, stations]);
  const v = sel ? (p.visas || {})[sel.slug] : null; const ms = resteMs(v, now);
  const demander = () => { maj((x) => { x.visas[sel.slug] = { niveau: d.niveau, duree: d.duree, statut: "demande", cree: now }; return x; }); toast("Demande déposée au guichet de " + sel.nom); };
  const reponse = (ok) => maj((x) => { const w = x.visas[sel.slug]; if (!w) return x;
    if (!ok) { x.visas[sel.slug] = { ...w, statut: "refuse" }; return x; }
    x.visas[sel.slug] = { ...w, statut: "actif", debut: now, fin: DUREE_MS[w.duree] ? now + DUREE_MS[w.duree] : null };
    if (!x.tampons.some((t) => t.slug === sel.slug)) x.tampons.push({ slug: sel.slug, date: now }); return x; });
  const prolonger = () => { maj((x) => { x.visas[sel.slug] = { ...x.visas[sel.slug], statut: "demande", prolongation: true, cree: now }; return x; }); toast("Demande de prolongation envoyée"); };
  const tamp = (slug) => stations.find((s) => s.slug === slug) || SECOURS.find((s) => s.slug === slug);
  const actif = v && v.statut === "actif" && ms > 0;
  const bientot = actif && ms < 48 * 36e5;
  const ines = useMemo(() => accueilInes(actif ? { niveau: v.niveau, duree: v.duree, fin: v.fin ? new Date(v.fin).toISOString() : null } : null), [sel?.slug, actif]); // eslint-disable-line react-hooks/exhaustive-deps

  if (etape === "tunnel" && sel) return <Tunnel s={sel} onFin={() => setEtape("arrivee")} />;
  return (
    <div className="vye-voy">
      <div className="vye-col">
        {etape === "arrivee" && sel ? (
          <Destination s={sel}>
            <div className="vye-arr">
              <span className="vye-dest-k">ARRIVÉE · {nomNiveau(v?.niveau).toUpperCase()} · {motReste(ms).toUpperCase()}</span>
              {bientot && <div className="vye-alerte" role="alert" data-testid="vye-alerte">Ton visa expire bientôt ({motReste(ms)}).<button className="vy-btn pri" onClick={prolonger} data-testid="vye-prolonger">Demander une prolongation</button></div>}
              <div className="vye-ines"><Dialogue who="ines" script={ines} ctx={{}} inline testid="vye-ines" key={sel.slug + String(actif)} /></div>
              <div className="vye-mondes">{["Le monde de " + sel.artiste.split(" ")[0], "Les esquisses", "Le carnet de route"].map((t, i) => <article key={t} style={{ "--i": i }}><b>{t}</b><p>{["Personnages, lieux, chronologie : en lecture seule.", "Des brouillons que l'hôte a laissés visibles.", "Les notes de voyage de l'artiste."][i]}</p></article>)}</div>
              <button className="vy-btn" onClick={() => setEtape("depart")}>Reprendre la navette</button>
            </div>
          </Destination>
        ) : (
          <>
            <label className="vye-cherche"><IoSearch aria-hidden="true" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher une Station : un nom, un artiste, un genre, un thème" aria-label="Chercher une Station" data-testid="vye-cherche" /></label>
            <div className="vye-liste">{liste.map((s) => <button key={s.slug} className={"vye-st" + (sel?.slug === s.slug ? " on" : "")} style={{ "--d1": s.couleurs?.[1], "--d0": s.couleurs?.[0] }} onClick={() => setSel(s)} data-testid={`vye-st-${s.slug}`}><i>{s.embleme || s.nom[0]}</i><span><b>{s.nom}</b><small>{s.artiste} · {s.theme}</small></span></button>)}
              {!liste.length && <p className="vy-vide">Aucune Station ne répond à « {q} ».</p>}</div>
            {sel && (
              <Destination s={sel}>
                {!v || v.statut === "refuse" ? (
                  <div className="vye-form">{v?.statut === "refuse" && <p className="vye-ref">L'hôte a refusé la dernière demande. Tu peux en refaire une.</p>}
                    <div className="vy-niv">{NIVEAUX_VISA.map((n) => <button key={n.k} className={d.niveau === n.k ? "on" : ""} onClick={() => setD({ ...d, niveau: n.k })}><b>{n.court}</b><small>{n.desc}</small></button>)}</div>
                    <select value={d.duree} onChange={(e) => setD({ ...d, duree: e.target.value })} aria-label="Durée">{DUREES_VISA.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
                    <button className="vy-btn pri" onClick={demander} data-testid="vye-demander">Demander un visa</button></div>
                ) : v.statut === "demande" ? (
                  <div className="vye-form"><p>{v.prolongation ? "Prolongation demandée" : "Demande déposée"} : « {nomNiveau(v.niveau)} », {nomDuree(v.duree)}. L'hôte n'a pas encore répondu.</p>
                    <div className="vye-sim"><small>ESSAI · LA RÉPONSE DE L'HÔTE</small><button className="vy-btn pri" onClick={() => reponse(true)} data-testid="vye-accepter">Il tamponne</button><button className="vy-btn" onClick={() => reponse(false)}>Il refuse</button></div></div>
                ) : (
                  <div className="vye-form"><p>Visa « {nomNiveau(v.niveau)} » · {motReste(ms)}.</p>
                    {bientot && <div className="vye-alerte" role="alert">Ton visa expire bientôt.<button className="vy-btn pri" onClick={prolonger}>Demander une prolongation</button></div>}
                    {ms > 0 ? <button className="vy-btn pri big" onClick={() => setEtape("tunnel")} data-testid="vye-partir">Embarquer</button> : <button className="vy-btn pri" onClick={prolonger}>Redemander un visa</button>}</div>
                )}
              </Destination>)}
          </>)}
      </div>
      <aside className="vye-pass" data-testid="vye-passeport">
        <div className="vy-pass-h"><b>PASSEPORT D'ESSAI</b><span>{(p.tampons || []).length} tampon{(p.tampons || []).length > 1 ? "s" : ""}</span></div>
        <div className="vye-tps">{(p.tampons || []).map((t) => <Tampon key={t.slug} station={tamp(t.slug)} date={fmt(t.date)} taille={96} />)}{!(p.tampons || []).length && <p className="vy-vide">Chaque Station visitée y laisse son tampon, unique.</p>}</div>
        <div className="vye-temps"><small>ESSAI · LE TEMPS</small><button className="vy-btn" onClick={() => setDecal((x) => x + 6 * 864e5)} data-testid="vye-avancer">Avancer de 6 jours</button><button className="vy-btn" onClick={() => setDecal(0)}>Revenir à aujourd'hui</button>
          <button className="vy-btn" onClick={() => { ecrire({}); setP({}); setDecal(0); toast("Passeport d'essai remis à zéro"); }}>Vider le passeport</button></div>
      </aside>
    </div>
  );
}

export default function VoyageEssai() {
  const nav = useNavigate(); const { realAdmin } = useApp(); const [cote, setCote] = useState("voyageur");
  const { data: reg = [], refetch } = useQuery({ queryKey: ["stations-registre"], queryFn: () => api.get("/stations").then((r) => r.data), enabled: !!realAdmin });
  const stations = reg.filter((s) => !s.ici).length ? reg.filter((s) => !s.ici) : SECOURS;
  if (!realAdmin) return <Navigate to="/" replace />;
  const essais = async (on) => { try { await api[on ? "post" : "delete"]("/admin/stations/essais"); toast.success(on ? "Stations d'essai ajoutées au registre" : "Stations d'essai retirées"); refetch(); } catch (e) { toast.error(e?.response?.data?.detail || "Impossible"); } };
  return (
    <main className="vy vy-port vye" data-testid="voyage-essai">
      <div className="vy-stars" aria-hidden="true" />
      <header className="vy-top"><button className="vy-btn" onClick={() => nav("/tour")}><IoArrowBack /> Tour de contrôle</button><span className="vy-k">BANC D'ESSAI · HORS DE LA STATION</span></header>
      <section className="vy-hero"><h1>Le Voyage, à l'essai</h1><p className="vy-sub">L'artefact n'est pas dans ta Station : il attend ta validation. Ici, tu joues tout le parcours avec d'autres Stations, côté voyageur comme côté hôte.</p>
        <div className="vye-reg">{reg.some((s) => s.essai) ? <button className="vy-btn" onClick={() => essais(false)}>Retirer les Stations d'essai du registre</button> : <button className="vy-btn" onClick={() => essais(true)} data-testid="vye-essais">Ajouter les Stations d'essai au registre</button>}<small>{reg.length ? `${reg.length} Station${reg.length > 1 ? "s" : ""} au registre` : "Registre vide : les Stations d'essai intégrées servent en attendant"}</small></div></section>
      <nav className="vy-ong"><button className={cote === "voyageur" ? "on" : ""} onClick={() => setCote("voyageur")}>Je voyage</button><button className={cote === "hote" ? "on" : ""} onClick={() => setCote("hote")} data-testid="vye-hote">J'accueille</button></nav>
      {cote === "voyageur" ? <Voyageur stations={stations} /> : <VoyageView />}
    </main>
  );
}
