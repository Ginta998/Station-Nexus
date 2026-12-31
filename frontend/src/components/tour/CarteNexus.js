// La carte du Nexus (31 déc., Brichel : plus aucun chiffre d'exemple). Rien d'inventé : les Stations du registre, et les vrais chiffres de la tour.
// Au centre, la tour. Autour, les Stations ouvertes. Au bord, les quatre lieux du Nexus, chacun tenu par l'une des filles.
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { IoRadioOutline, IoWarningOutline } from "react-icons/io5";
import { api } from "@/lib/api";
import { faceUrl } from "@/data/equipe";
import { VERSION } from "@/data/version";
import "@/components/tour/carteNexus.css";

const pl = (n, a, b) => `${n.toLocaleString("fr-FR")} ${n > 1 ? b : a}`;
const pol = (deg, r) => [500 + r * Math.cos((deg * Math.PI) / 180), 500 + r * Math.sin((deg * Math.PI) / 180)];
const euros = (c) => (c / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: c % 100 ? 2 : 0 });
// jusqu'à huit Stations sur un cercle, puis douze sur un second, entre les quatre lieux : jamais deux l'une sur l'autre
const LARGE = [0, 24, -24].flatMap((e) => [-90, 0, 90, 180].map((a) => a + e)), MAX = 8 + LARGE.length;
const placer = (n) => Array.from({ length: n }, (_, i) => (i < 8 ? pol(-90 + (i * 360) / Math.min(n, 8), 215) : pol(LARGE[i - 8], 330)));

export default function CarteNexus({ d, go }) {
  const nav = useNavigate(); const [ch, setCh] = useState("tour");
  const { data: S, isError, refetch } = useQuery({ queryKey: ["carte-stations"], queryFn: () => api.get("/stations", { params: { limit: 60 } }).then((r) => r.data), staleTime: 60000 });
  const { data: f } = useQuery({ queryKey: ["tour-finances", new Date().getFullYear()], queryFn: () => api.get("/admin/finances").then((r) => r.data), retry: 0 });
  const L = useMemo(() => (Array.isArray(S) ? S : []), [S]); const vues = L.slice(0, MAX), P = useMemo(() => placer(Math.min(L.length, MAX)), [L]);
  const urg = d ? (d.suspects || 0) + (d.signalements || 0) + (d.problemes || 0) : 0;
  const LIEUX = [
    { k: "entree", a: -135, who: "mina", n: "L'entrée", s: d ? pl(d.comptes, "compte", "comptes") : "…", t: "Mina accueille ceux qui arrivent.", F: d && [[d.comptes, "comptes"], [d.comptes_7j, "cette semaine"], [d.abonnes_news, "abonnés à la lettre"]], b: ["Voir les comptes", () => go("comptes")] },
    { k: "argent", a: -45, who: "ines", n: "Les comptes", s: f ? euros(f.total) : "…", t: "Inès tient les revenus de la plateforme.", F: f && [[euros(f.total), `en ${f.annee}`]], b: ["Voir les finances", () => go("finances")] },
    { k: "shop", a: 45, who: "elise", n: "Le Nexus Shop", s: "Les artefacts", t: "Élise y invente les artefacts.", b: ["Ouvrir le Shop", () => nav("/shop")] },
    { k: "hangar", a: 135, who: "rei", n: "Le hangar", s: `Version ${VERSION}`, t: "Rei installe les nouvelles versions.", b: ["Voir les nouveautés", () => go("nouveautes")] },
  ];
  const tour = { k: "tour", n: "La tour de contrôle", t: !d ? "Les écrans s'allument…" : urg ? "Sayuri a relevé quelque chose." : "Rien à signaler. Sayuri veille.", F: d && [[d.oeuvres, "œuvres"], [d.signalements, "signalements"], [d.suspects, "visites suspectes"], [d.bloques, "adresses bloquées"]], b: urg ? ["Regarder", () => go(d.suspects ? "sentinelle" : d.signalements ? "moderation" : "problemes")] : ["Ouvrir la Sentinelle", () => go("sentinelle")] };
  const st = L.find((x) => "s:" + x.slug === ch);
  useEffect(() => { if (ch.startsWith("s:") && S && !st) setCh("tour"); }, [ch, S, st]);
  const X = st ? { n: st.nom, t: st.accroche || (st.artiste && st.artiste !== st.nom ? `La Station de ${st.artiste}.` : "Une Station ouverte au public."), genres: st.genres, b: ["Visiter cette Station", () => { window.location.href = `/${st.slug}`; }] } : LIEUX.find((x) => x.k === ch) || tour;
  const point = (k, [x, y], cls, dedans, n, s, style) => <button type="button" key={k} className={`cn-p ${cls}${ch === k ? " on" : ""}`} style={{ left: x / 10 + "%", top: y / 10 + "%", ...style }} aria-pressed={ch === k} onClick={() => setCh(k)} data-testid={`cn-${k}`}><i aria-hidden="true">{dedans}</i><b>{n}</b>{s && <small>{s}</small>}</button>;
  return (
    <div className={"cn" + (vues.length > 4 ? " plus4" : "") + (vues.length > 8 ? " plus8" : "")} data-testid="carte-nexus">
      <div className="cn-plan">
        <svg viewBox="0 0 1000 1000" aria-hidden="true"><circle cx="500" cy="500" r="110" /><circle cx="500" cy="500" r="215" />{L.length > 8 && <circle cx="500" cy="500" r="325" />}<circle cx="500" cy="500" r="430" className="bord" />
          {P.map(([x, y], i) => <line key={i} x1="500" y1="500" x2={x} y2={y} />)}{LIEUX.map((x) => { const [a, b] = pol(x.a, 430); return <line key={x.k} x1="500" y1="500" x2={a} y2={b} className="loin" />; })}</svg>
        <span className="cn-radar" aria-hidden="true" />
        {LIEUX.map((x) => point(x.k, pol(x.a, 430), "lieu", <img src={faceUrl(x.who, "sourire")} alt="" draggable="false" />, x.n, x.s))}
        {vues.map((s, i) => point("s:" + s.slug, P[i], "sta", s.embleme || (s.nom || "?")[0], s.nom, "", { "--c": s.couleurs?.[1] || "var(--brand)" }))}
        {point("tour", [500, 500], "centre" + (urg ? " urg" : ""), urg ? <IoWarningOutline /> : <IoRadioOutline />, "La tour", "")}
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
