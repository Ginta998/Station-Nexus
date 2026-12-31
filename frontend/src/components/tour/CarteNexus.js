// La carte du Nexus (31 déc., Brichel : plus aucun chiffre d'exemple). Rien d'inventé : les Stations du registre, et les vrais chiffres de la tour.
// Au centre, la tour. Autour, les Stations ouvertes. Au bord, les lieux du Nexus et l'Équipe à son poste. Le radar, le ciel et les trajets de l'ancienne carte sont gardés.
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { IoBagOutline, IoCreateOutline, IoHomeOutline, IoLibraryOutline, IoRocketOutline, IoWalletOutline } from "react-icons/io5";
import { api } from "@/lib/api";
import { faceUrl } from "@/data/equipe";
import { VERSION } from "@/data/version";
import "@/components/tour/carteNexus.css";

const pl = (n, a, b) => `${n.toLocaleString("fr-FR")} ${n > 1 ? b : a}`;
const pol = (deg, r) => [500 + r * Math.cos((deg * Math.PI) / 180), 500 + r * Math.sin((deg * Math.PI) / 180)];
const euros = (c) => (c / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: c % 100 ? 2 : 0 });
// jusqu'à huit Stations sur un cercle, puis dix sur un second, entre les six lieux : jamais deux l'une sur l'autre
const LARGE = [-90, 90, 0, 180].flatMap((a) => (a % 180 ? [a - 33, a + 33] : [a, a - 19, a + 19])), MAX = 8 + LARGE.length;
const placer = (n) => Array.from({ length: n }, (_, i) => (i < 8 ? pol((n < 5 ? -45 : -90) + (i * 360) / Math.min(n, 8), n < 5 ? 235 : 222) : pol(LARGE[i - 8], 348)));
// le ciel : toujours le même, dessiné une fois
let gr = 7; const al = () => (gr = (gr * 16807) % 2147483647) / 2147483647; const CIEL = Array.from({ length: 90 }, () => [al() * 1000, al() * 1000, 0.8 + al() * 1.7, 0.25 + al() * 0.6]);
const TRAITS = Array.from({ length: 48 }, (_, i) => { const a = i * 7.5, g = i % 4 === 0; return [pol(a, 440), pol(a, g ? 418 : 430)]; });
const coude = ([x1, y1], [x2, y2], k = 0.12) => `M${x1} ${y1}Q${(x1 + x2) / 2 + (y2 - y1) * k} ${(y1 + y2) / 2 - (x2 - x1) * k} ${x2} ${y2}`;
// une Station vue du ciel : un anneau, quatre bras, un cœur
const Anneau = () => <svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="24" className="an" /><path d="M13 13 47 47M47 13 13 47" /><circle cx="30" cy="30" r="9.5" className="co" /></svg>;
function Chrono() { const [t, setT] = useState(0); useEffect(() => { const d = Date.now(), i = setInterval(() => setT(Math.floor((Date.now() - d) / 1000)), 1000); return () => clearInterval(i); }, []); return <span className="cn-t" aria-hidden="true">T+{[t / 3600, (t / 60) % 60, t % 60].map((x) => String(Math.floor(x)).padStart(2, "0")).join(":")}</span>; }

export default function CarteNexus({ d, go }) {
  const nav = useNavigate(); const [ch, setCh] = useState("tour");
  const { data: S, isError, refetch } = useQuery({ queryKey: ["carte-stations"], queryFn: () => api.get("/stations", { params: { limit: 60 } }).then((r) => r.data), staleTime: 60000 });
  const { data: f } = useQuery({ queryKey: ["tour-finances", new Date().getFullYear()], queryFn: () => api.get("/admin/finances").then((r) => r.data), retry: 0 });
  const L = useMemo(() => (Array.isArray(S) ? S : []), [S]); const vues = L.slice(0, MAX), P = useMemo(() => placer(Math.min(L.length, MAX)), [L]);
  const urg = d ? (d.suspects || 0) + (d.signalements || 0) + (d.problemes || 0) : 0;
  const LIEUX = [
    { k: "entree", at: [500, 78], who: "mina", I: IoHomeOutline, n: "L'entrée du Nexus", s: d ? pl(d.comptes, "compte", "comptes") : "…", t: "Mina accueille ceux qui arrivent.", F: d && [[d.comptes, "comptes"], [d.comptes_7j, "cette semaine"], [d.abonnes_news, "abonnés à la lettre"]], b: ["Voir les comptes", () => go("comptes")] },
    { k: "argent", at: [135, 190], who: "ines", I: IoWalletOutline, n: "Les comptes", s: f ? euros(f.total) : "…", t: "Inès tient les revenus de la plateforme.", F: f && [[euros(f.total), `en ${f.annee}`]], b: ["Voir les finances", () => go("finances")] },
    { k: "hangar", at: [865, 190], who: "rei", I: IoRocketOutline, n: "Le hangar", s: VERSION, t: "Rei installe les nouvelles versions.", b: ["Voir les nouveautés", () => go("nouveautes")] },
    { k: "alex", at: [135, 800], I: IoLibraryOutline, n: "Alexandrie", t: "Les livres et les codex de la Station.", b: ["Entrer dans Alexandrie", () => { try { sessionStorage.setItem("nx-at-view", "alexandrie"); } catch (_) { /* rien */ } nav("/atelier"); }] },
    { k: "atelier", at: [500, 880], I: IoCreateOutline, n: "L'Atelier", s: d ? pl(d.oeuvres, "œuvre", "œuvres") : "…", t: "Là où tout se crée.", F: d && [[d.oeuvres, "œuvres"]], b: ["Ouvrir l'Atelier", () => nav("/atelier")] },
    { k: "shop", at: [865, 800], who: "elise", I: IoBagOutline, n: "Le Nexus Shop", t: "Élise y invente les artefacts.", b: ["Ouvrir le Shop", () => nav("/shop")] },
  ];
  const tour = { k: "tour", n: "La tour de contrôle", t: !d ? "Les écrans s'allument…" : urg ? "Sayuri a relevé quelque chose." : "Rien à signaler. Sayuri veille.", F: d && [[d.oeuvres, "œuvres"], [d.signalements, "signalements"], [d.suspects, "visites suspectes"], [d.bloques, "adresses bloquées"]], b: urg ? ["Regarder", () => go(d.suspects ? "sentinelle" : d.signalements ? "moderation" : "problemes")] : ["Ouvrir la Sentinelle", () => go("sentinelle")] };
  const st = L.find((x) => "s:" + x.slug === ch);
  useEffect(() => { if (ch.startsWith("s:") && S && !st) setCh("tour"); }, [ch, S, st]);
  const X = st ? { n: st.nom, t: st.accroche || (st.artiste && st.artiste !== st.nom ? `La Station de ${st.artiste}.` : "Une Station ouverte au public."), genres: st.genres, b: ["Visiter cette Station", () => { window.location.href = `/${st.slug}`; }] } : LIEUX.find((x) => x.k === ch) || tour;
  const point = (k, [x, y], cls, dedans, n, s, style) => <button type="button" key={k} className={`cn-p ${cls}${ch === k ? " on" : ""}`} style={{ left: x / 10 + "%", top: y / 10 + "%", ...style }} aria-pressed={ch === k} onClick={() => setCh(k)} data-testid={`cn-${k}`}><i aria-hidden="true">{dedans}</i><b>{n}</b>{s && <small>{s}</small>}</button>;
  return (
    <div className={"cn" + (vues.length > 4 ? " plus4" : "") + (vues.length > 8 ? " plus8" : "")} data-testid="carte-nexus">
      <div className="cn-plan">
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true" className="cn-ciel">{CIEL.map(([x, y, r, o], i) => <circle key={i} cx={x} cy={y} r={r} opacity={o} />)}</svg>
        <svg viewBox="0 0 1000 1000" aria-hidden="true" className="cn-cercles">{[120, 222, 348, 440].map((r) => <circle key={r} cx="500" cy="500" r={r} />)}{TRAITS.map(([a, b], i) => <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />)}</svg>
        <span className="cn-radar" aria-hidden="true" />
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true" className="cn-routes">
          {LIEUX.map((x) => <path key={x.k} d={coude(x.at, [500, 500])} className="loin" />)}{P.map((p, i) => <path key={i} d={coude(LIEUX[0].at, p, i % 2 ? 0.1 : -0.1)} />)}</svg>
        <i className="cn-coins" aria-hidden="true" /><Chrono />
        {LIEUX.map((x) => point(x.k, x.at, "lieu", <><x.I />{x.who && <img src={faceUrl(x.who, "sourire")} alt="" draggable="false" />}</>, x.n, x.s))}
        {vues.map((s, i) => point("s:" + s.slug, P[i], "sta", <Anneau />, s.nom, "", { "--c": s.couleurs?.[1] || "var(--brand)" }))}
        {point("tour", [500, 500], "centre" + (urg ? " urg" : ""), <img src={faceUrl("sayuri", urg ? "inquiete" : "sourire")} alt="" draggable="false" />, "La tour", "")}
      </div>
      <aside className="cn-f" aria-live="polite" key={ch}>
        <h3>{X.n}</h3><p>{X.t}</p>{X.genres?.length > 0 && <p className="cn-g">{X.genres.join(", ")}</p>}
        {X.F && <dl>{X.F.map(([v, n]) => <div key={n}><dd>{typeof v === "number" ? v.toLocaleString("fr-FR") : v}</dd><dt>{n}</dt></div>)}</dl>}
        <button type="button" className="tc-btn pri" onClick={X.b[1]} data-testid="cn-aller">{X.b[0]}</button>
        {L.length > 4 && <label className="cn-s"><span>Aller à une Station</span><select value={st ? st.slug : ""} onChange={(e) => setCh(e.target.value ? "s:" + e.target.value : "tour")} data-testid="cn-liste"><option value="">Choisir</option>{L.map((x) => <option key={x.slug} value={x.slug}>{x.nom}</option>)}</select></label>}
        <p className="cn-n">{isError ? <>Le registre ne répond pas. <button type="button" onClick={() => refetch()}>Réessayer</button></> : !S ? "Le registre arrive…" : L.length ? pl(L.length, "Station ouverte", "Stations ouvertes") + (L.length > MAX ? `. Les ${MAX} premières sont sur la carte.` : "") : "Aucune Station n'est encore inscrite au registre."}</p>
      </aside>
    </div>
  );
}
