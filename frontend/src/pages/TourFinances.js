import Compte from "@/components/tour/Compte";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoCheckmarkCircle, IoWarning, IoAlertCircle, IoTrendingUpOutline, IoSettingsOutline, IoCardOutline } from "react-icons/io5";
import { api } from "@/lib/api";
import Simulateur from "@/components/simulateur/Simulateur";
import { commissions as modCommissions, vivre as modVivre } from "@/components/simulateur/modeles";

// Tour › Finances : tes revenus, calculés à partir du registre (ventes de ta Station, commissions sur les ventes et
// les abonnements des créateurs, Nexus Shop), comparés aux seuils de la micro-entreprise, avec la date où tu les
// atteins à ce rythme. Tout se règle ici. Visible de la plateforme seule.
const COULEURS = { commission_vente: "#4f8cff", commission_abonnement: "#2fb8a8", shop: "#a67cff", propre_vente: "#ff7a45", propre_abonnement: "#e0588a" };
const ORDRE = ["propre_vente", "propre_abonnement", "commission_vente", "commission_abonnement", "shop"];
const MOIS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
const eur = (c, dec = false) => `${((c || 0) / 100).toLocaleString("fr-FR", { minimumFractionDigits: dec ? 2 : 0, maximumFractionDigits: dec ? 2 : 0 })} €`;
const jour = (iso) => (iso ? new Date(iso + (iso.length === 10 ? "T12:00:00" : "")).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) : "");
const ETAT = { ok: { I: IoCheckmarkCircle, t: "Tranquille", c: "ok" }, alerte: { I: IoWarning, t: "En approche", c: "alerte" }, depasse: { I: IoAlertCircle, t: "Dépassé", c: "depasse" } };

function Jauge({ s, total, alertePct }) {
  const E = ETAT[s.etat];
  const phrase = s.depasse_le ? `Atteint le ${jour(s.depasse_le)}.` : s.prevu_le ? `À ce rythme, tu l'atteins vers le ${jour(s.prevu_le)}.` : "À ce rythme, pas de dépassement cette année.";
  return (
    <div className={"fi-jauge " + E.c} data-testid={`fi-seuil-${s.k}`}>
      <div className="fi-j-tete"><b>{s.t}</b><span className="fi-etat"><E.I size={15} />{E.t}</span></div>
      <div className="fi-barre" role="img" aria-label={`${s.t} : ${s.pct} % de ${s.seuil.toLocaleString("fr-FR")} €`}>
        <i style={{ width: `${Math.min(100, s.pct)}%` }} />
        <em style={{ left: `${alertePct}%` }} title={`Alerte à ${alertePct} %`} />
      </div>
      <div className="fi-j-chiffres"><span>{eur(total)} sur {s.seuil.toLocaleString("fr-FR")} €</span><b>{s.pct} %</b></div>
      <p>{phrase} {s.d}</p>
    </div>
  );
}

function Mois({ parMois, sources }) {
  const tot = parMois.map((m) => ORDRE.reduce((a, k) => a + Math.max(0, m[k] || 0), 0));
  const max = Math.max(1, ...tot);
  const H = 150, W = 600, bw = 30, gap = (W - bw * 12) / 12;
  const [sur, setSur] = useState(null);
  return (
    <div className="fi-mois">
      <svg viewBox={`0 0 ${W} ${H + 24}`} role="img" aria-label="Revenus par mois">
        {[0.5, 1].map((f) => <line key={f} x1="0" x2={W} y1={H - H * f} y2={H - H * f} className="fi-grille" />)}
        {parMois.map((m, i) => {
          let y = H; const x = gap / 2 + i * (bw + gap);
          return (
            <g key={i} style={{ "--i": i }} onMouseEnter={() => setSur(i)} onMouseLeave={() => setSur(null)} onClick={() => setSur(sur === i ? null : i)}>
              <rect x={x - gap / 2} y="0" width={bw + gap} height={H + 24} fill="transparent" />
              {ORDRE.map((k) => { const v = Math.max(0, m[k] || 0); if (!v) return null; const h = Math.max(2, (v / max) * (H - 6)); y -= h; return <rect key={k} x={x} y={y + 1} width={bw} height={h - 1} rx="3" fill={COULEURS[k]} />; })}
              <text x={x + bw / 2} y={H + 17} textAnchor="middle" className={"fi-mx" + (sur === i ? " on" : "")}>{MOIS[i]}</text>
            </g>
          );
        })}
      </svg>
      {sur != null && <div className="fi-bulle"><b>{["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"][sur]} · {eur(tot[sur])}</b>{ORDRE.filter((k) => parMois[sur][k]).map((k) => <span key={k}><i style={{ background: COULEURS[k] }} />{sources[k]} : {eur(parMois[sur][k])}</span>)}</div>}
      <ul className="fi-legende">{ORDRE.map((k) => <li key={k}><i style={{ background: COULEURS[k] }} />{sources[k]}</li>)}</ul>
    </div>
  );
}

function Reglages({ cfg, onSaved }) {
  const [f, setF] = useState(cfg);
  const [busy, setBusy] = useState(false);
  useEffect(() => setF(cfg), [cfg]);
  const set = (k, v) => setF({ ...f, [k]: v });
  const setS = (k, v) => setF({ ...f, seuils: { ...f.seuils, [k]: v } });
  const save = async () => {
    setBusy(true);
    try { await api.put("/admin/finances/config", { ...f, taux_cotisations: f.taux_cotisations === "" ? null : f.taux_cotisations }); toast.success("Réglages enregistrés"); onSaved(); }
    catch (e) { toast.error(e?.response?.data?.detail || "Pas enregistré"); }
    setBusy(false);
  };
  const N = ({ k, l, suf = "%", min = 0, max = 50, step = 0.5, s }) => ( // appelée comme une fonction (pas un composant) : le champ garde le focus
    <label key={k} className="fi-champ">{l}<span><input type="number" min={min} max={max} step={step} value={(s ? f.seuils[k] : f[k]) ?? ""} onChange={(e) => (s ? setS(k, e.target.value) : set(k, e.target.value))} data-testid={`fi-cfg-${k}`} />{suf}</span></label>
  );
  return (
    <div className="fi-reglages" data-testid="fi-reglages">
      <h4>Tes commissions</h4>
      <p className="fi-aide">Prélevées automatiquement sur chaque vente des Stations hébergées. Les créateurs les voient avant de vendre ; un changement doit leur être annoncé 15 jours avant.</p>
      <div className="fi-grille-champs">{N({k: "commission_vente", l: "Sur les ventes"})}{N({k: "commission_abonnement", l: "Sur les abonnements"})}{N({k: "part_shop", l: "Ta part sur le Nexus Shop", max: 100})}</div>
      <h4>Urssaf et alertes</h4>
      <div className="fi-grille-champs">
        {N({k: "taux_cotisations", l: "Taux de cotisations (à prendre sur ton espace Urssaf)", max: 60, step: 0.1})}
        <label className="fi-champ">Déclaration<span><select value={f.periodicite} onChange={(e) => set("periodicite", e.target.value)}><option value="mensuelle">Mensuelle</option><option value="trimestrielle">Trimestrielle</option></select></span></label>
        {N({k: "alerte_pct", l: "Me prévenir à", min: 50, max: 99, step: 1})}
      </div>
      <h4>Seuils (vérifiés le {f.seuils_verifies})</h4>
      <p className="fi-aide">Ils changent par la loi de finances : vérifie-les chaque janvier.</p>
      <div className="fi-grille-champs">
        {N({s: true, k: "tva_services", l: "Franchise de TVA (services)", suf: "€", min: 1000, max: 1000000, step: 100})}
        {N({s: true, k: "tva_services_majore", l: "Seuil majoré de TVA", suf: "€", min: 1000, max: 1000000, step: 100})}
        {N({s: true, k: "micro_services", l: "Plafond micro (services)", suf: "€", min: 1000, max: 1000000, step: 100})}
        <label className="fi-champ">Vérifiés le<span><input value={f.seuils_verifies || ""} onChange={(e) => set("seuils_verifies", e.target.value)} /></span></label>
      </div>
      <button className="fi-btn" onClick={save} disabled={busy} data-testid="fi-cfg-save">{busy ? "…" : "Enregistrer"}</button>
    </div>
  );
}

// un volet : le titre et un résumé d'une ligne ; le détail s'ouvre d'un geste (sur téléphone, la page tient en deux écrans)
function Volet({ t, resume, open = false, children, testid }) {
  return <details className="fi-bloc fi-volet" open={open} data-testid={testid}><summary><h3>{t}</h3>{resume != null && <span className="fi-resume">{resume}</span>}</summary><div className="fi-vbody">{children}</div></details>;
}

export default function TourFinances() {
  const qc = useQueryClient();
  const [annee, setAnnee] = useState(new Date().getFullYear());
  const [ouvrir, setOuvrir] = useState(false);
  const [sim, setSim] = useState("vivre");
  const { data: d, error } = useQuery({ queryKey: ["tour-finances", annee], queryFn: () => api.get(`/admin/finances?annee=${annee}`).then((r) => r.data), retry: 0 });
  const alertes = useMemo(() => (d ? [...d.seuils.filter((s) => s.etat !== "ok"), ...(d.scenario_tva.etat !== "ok" ? [{ k: "scenario", t: "Scénario prudent de TVA", etat: d.scenario_tva.etat, pct: d.scenario_tva.pct }] : [])] : []), [d]);
  if (error) return <div className="tc-card"><p>Les finances ne répondent pas encore : le serveur doit être redéployé.</p></div>;
  if (!d) return <div className="tc-card"><p>…</p></div>;
  const ilsPayent = d.comptes.filter((c) => !c.pret);
  return (
    <div className="fi" data-testid="tour-finances">
      <div className="fi-hero">
        <div>
          <span className="fi-sur">Tes revenus déclarables</span>
          <b className="fi-total" data-testid="fi-total"><Compte v={d.total} fmt={(n) => eur(Math.round(n)).replace(/\s?€$/, "")} /><small> €</small></b>
          <span className="fi-sous"><IoTrendingUpOutline size={15} /> {d.annee === new Date().getFullYear() ? <>Projection sur l'année : <b>{eur(d.projection)}</b> · {eur(d.rythme_jour, true)} par jour en moyenne</> : "Année terminée"}</span>
        </div>
        <label className="fi-annee">Année<select value={annee} onChange={(e) => setAnnee(Number(e.target.value))}>{d.annees.map((a) => <option key={a} value={a}>{a}</option>)}</select></label>
      </div>

      {alertes.length > 0 ? (
        <div className="fi-alertes">{alertes.map((a) => { const E = ETAT[a.etat]; return <div key={a.k} className={"fi-alerte " + E.c}><E.I size={18} /><span><b>{a.t}</b> : {a.pct} % atteints. {a.etat === "depasse" ? "C'est le moment d'appeler ton expert-comptable." : "Prépare la suite avec ton expert-comptable."}</span></div>; })}</div>
      ) : <div className="fi-alerte ok"><IoCheckmarkCircle size={18} /><span>Tous les seuils sont loin. Tu seras prévenu par mail dès {d.config.alerte_pct} %.</span></div>}

      <Volet t="Les seuils de ta micro-entreprise" open resume={`${d.seuils.filter((s) => s.etat === "ok").length} sur ${d.seuils.length} tranquilles`}>
        <div className="fi-jauges">{d.seuils.map((s) => <Jauge key={s.k} s={s} total={d.total} alertePct={d.config.alerte_pct} />)}</div>
      </Volet>

      <Volet t="Le scénario prudent" resume={`${d.scenario_tva.pct} % du seuil de TVA`}>
        <p className="fi-aide">Si l'administration te considérait comme le vendeur des œuvres numériques des créateurs (la question posée à ton expert-comptable), c'est leurs ventes entières qui compteraient pour la TVA, pas ta commission.</p>
        <div className={"fi-jauge " + ETAT[d.scenario_tva.etat].c}>
          <div className="fi-barre"><i style={{ width: `${Math.min(100, d.scenario_tva.pct)}%` }} /><em style={{ left: `${d.config.alerte_pct}%` }} /></div>
          <div className="fi-j-chiffres"><span>{eur(d.scenario_tva.total)} sur {d.config.seuils.tva_services.toLocaleString("fr-FR")} €</span><b>{d.scenario_tva.pct} %</b></div>
        </div>
      </Volet>

      <Volet t="Mois par mois" open><Mois parMois={d.par_mois} sources={d.sources} /></Volet>

      <div className="fi-deux">
        <Volet t="D'où vient l'argent" resume={(() => { const k = ORDRE.reduce((a, b) => ((d.par_source[b] || 0) > (d.par_source[a] || 0) ? b : a), ORDRE[0]); return `surtout : ${String(d.sources[k] || "").toLowerCase()}`; })()}>
          <ul className="fi-sources">{ORDRE.map((k) => <li key={k}><i style={{ background: COULEURS[k] }} /><span>{d.sources[k]}</span><b>{eur(d.par_source[k])}</b></li>)}</ul>
          {!d.par_source.shop && <p className="fi-aide">Le paiement du Nexus Shop arrive dans une prochaine version.</p>}
        </Volet>
        <Volet t="Par Station" resume={`${d.par_station.length} Station${d.par_station.length > 1 ? "s" : ""}`}>
          {d.par_station.length ? <table className="fi-table"><thead><tr><th>Station</th><th>Ventes</th><th>Toi</th></tr></thead><tbody>{d.par_station.map((p) => <tr key={p.station}><td>{p.nom}</td><td>{eur(p.brut)}</td><td><b>{eur(p.revenu)}</b></td></tr>)}</tbody></table> : <p className="fi-aide">Aucune vente cette année.</p>}
        </Volet>
      </div>

      <Volet t={`À déclarer à l'Urssaf (${d.config.periodicite})`} resume={(() => { const p = [...d.periodes].reverse().find((x) => x.ca); return p ? `${p.t} : ${eur(p.ca)}` : "rien encore"; })()}>
        {d.config.taux_cotisations == null && <p className="fi-aide"><b>Ton taux de cotisations n'est pas réglé</b> : renseigne-le dans les réglages (il est sur ton espace Urssaf) pour voir l'estimation.</p>}
        <div className="fi-periodes">{d.periodes.map((p) => <div key={p.t} className={p.ca ? "" : "vide"}><span>{p.t}</span><b>{eur(p.ca)}</b>{p.cotisations != null && <small>≈ {eur(p.cotisations)} de cotisations</small>}</div>)}</div>
        <p className="fi-aide">Tu déclares le chiffre d'affaires encaissé sur la période. L'estimation des cotisations est indicative : ton espace Urssaf fait foi.</p>
      </Volet>

      <Volet t={<><IoCardOutline size={17} /> Les paiements des créateurs</>} resume={ilsPayent.length ? `${ilsPayent.length} en attente` : "tout le monde encaisse"}>
        {d.comptes.length ? <ul className="fi-comptes">{d.comptes.map((c) => <li key={c.slug} className={c.pret ? "pret" : ""}>{c.pret ? <IoCheckmarkCircle size={16} /> : <IoWarning size={16} />}<span>{c.nom}</span><small>{c.pret ? "encaisse" : "paiements pas encore ouverts"}</small></li>)}</ul> : <p className="fi-aide">Aucune Station hébergée pour l'instant.</p>}
        {ilsPayent.length > 0 && <p className="fi-aide">Une Station sans paiements ouverts ne peut rien vendre : son créateur l'ouvre dans ses Paramètres (« Recevoir mes paiements »).</p>}
      </Volet>

      {d.alertes.length > 0 && <Volet t="Alertes envoyées" resume={`${d.alertes.length}`}><ul className="fi-hist">{d.alertes.map((a) => <li key={a.cle}><span>{jour(a.at.slice(0, 10))}</span>{a.texte}</li>)}</ul></Volet>}

      <Volet t="Simulateurs" testid="fi-simulateurs" resume="vivre de ta Station, commissions">
        <div className="fi-onglets nx-seg" role="tablist">{[["vivre", "Vivre de ta Station"], ["commissions", "Les commissions"]].map(([k, t]) => <button key={k} role="tab" aria-selected={sim === k} className={sim === k ? "on" : ""} onClick={() => setSim(k)} data-testid={`fi-sim-${k}`}>{t}</button>)}</div>
        {sim === "vivre" ? <Simulateur key="vivre" modele={modVivre()} depart={{ com: Math.round(d.config.commission_vente) }} /> : <Simulateur key="commissions" modele={modCommissions(d.config.seuils)} depart={{ com: Math.round(d.config.commission_vente) }} />}
      </Volet>

      <section className="fi-bloc">
        <button type="button" className="fi-depli" onClick={() => setOuvrir(!ouvrir)} aria-expanded={ouvrir} data-testid="fi-reglages-toggle"><IoSettingsOutline size={17} /> Réglages : commissions, Urssaf, seuils</button>
        {ouvrir && <Reglages cfg={d.config} onSaved={() => qc.invalidateQueries({ queryKey: ["tour-finances"] })} />}
      </section>
    </div>
  );
}
