// Les départs (le tableau à volets) et le guichet d'une destination : demander un visa, attendre, embarquer.
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Flaps, useAnimerFlaps, Vignette, VisaCodex, CarteEmb, Ic } from "./Objets";
import { NIV, NOMV, actif, resteMs, mot, porteDe, fondDe, son } from "./base";

export function etatDe(s, v) {
  if (s.chez_toi) return ["CHEZ TOI", "#9aa1ab"];
  if (actif(v)) return resteMs(v) < 1728e5 ? ["EXPIRE", "#ffcf4a"] : ["VISA OK", "#7fe3a0"];
  if (v?.statut === "demande") return ["ATTENTE", "#ffcf4a"];
  if (v?.statut === "refuse") return ["REFUSE", "#ff7a6b"];
  return s.guichet ? ["OUVERT", "#9aa1ab"] : ["FERME", "#6b7078"];
}
const large = () => typeof window !== "undefined" && window.matchMedia?.("(min-width: 900px)").matches;

export function Departs({ dest, pp, onChoisir }) {
  const [q, setQ] = useState(""); const [f, setF] = useState("tout");
  const genres = useMemo(() => [...new Set(dest.flatMap((s) => s.genres || []))].slice(0, 8), [dest]);
  const L = dest.filter((s) => {
    const t = q.trim().toLowerCase(), v = pp.visas?.[s.slug];
    return (!t || [s.nom, s.artiste, s.accroche, ...(s.genres || [])].join(" ").toLowerCase().includes(t))
      && (f === "tout" || (f === "visas" ? actif(v) : f === "ouverts" ? s.guichet : (s.genres || []).includes(f)));
  });
  const ref = useRef(null); const n = large() ? 20 : 15;
  useAnimerFlaps(ref, [q, f, dest.length]);
  const F = [["tout", "Toutes"], ["ouverts", "Guichet ouvert"], ["visas", "Mes visas"], ...genres.map((g) => [g, g])];
  return (
    <>
      <div className="cherche"><input className="in" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher une Station, un artiste" aria-label="Chercher une Station" />
        <select className="in filtre-sel" value={f} onChange={(e) => setF(e.target.value)} aria-label="Filtrer les départs">{F.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></div>
      <div className="depart" ref={ref}>
        <div className="t">DÉPARTS <span>{new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</span></div>
        {L.map((s) => { const [t, c] = etatDe(s, pp.visas?.[s.slug]); return (
          <button type="button" key={s.slug} className="dl" onClick={() => onChoisir(s)} aria-label={`${s.nom}, ${s.artiste} : ${t}`} data-testid={`vt-dep-${s.slug}`}>
            <Vignette s={s} />
            <span className="nm"><span className="porteN">{porteDe(s.slug)}{s.ici ? " · ICI" : ""}</span><Flaps txt={s.nom} n={n} k={"n-" + s.slug} /><small>{s.artiste}{s.genres?.length ? " · " + s.genres.slice(0, 2).join(", ") : ""}</small></span>
            <Flaps txt={t} n={8} cls="stat" style={{ "--ec": c }} k={"e-" + s.slug} />
          </button>
        ); })}
        {!L.length && <p className="vide">Aucun départ ne répond à cette recherche.</p>}
      </div>
    </>
  );
}

// le guichet d'une destination
export function Guichet({ s, pp, recharger, onEmbarquer, plusNiveau }) {
  const v = pp.visas?.[s.slug];
  const [c, setC] = useState({ niveau: plusNiveau || "regard", duree: v?.duree || "7j", mot: "" }); const [plus, setPlus] = useState(!!plusNiveau); const [dech, setDech] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const porte = porteDe(s.slug), st = `?station=${encodeURIComponent(s.slug)}`;
  const appel = async (fn, ok) => { setEnvoi(true); try { await fn(); if (ok) toast.success(ok); await recharger(); } catch (e) { toast.error(e?.response?.data?.detail || "Le guichet ne répond pas"); } finally { setEnvoi(false); } };
  const embarquer = (complet) => { son("close", { rate: 1.4, gain: 0.8 }); setDech(true); setTimeout(() => onEmbarquer(s, v, complet), 550); };
  let corps;
  if (s.chez_toi) corps = <p className="note">C'est ta Station. Tes visiteurs passent par les <b>Arrivées</b>.</p>;
  else if (actif(v) && !plus) {
    const m = resteMs(v);
    corps = <>
      <CarteEmb s={s} visa={v} numero={pp.numero} porte={porte} dechire={dech} />
      {m < 1728e5 && <div className="etat alerte"><span>Ton visa expire dans {mot(m)}.</span><button type="button" className="btn sm" disabled={envoi} onClick={() => appel(() => api.post("/voyage/prolonger" + st, { niveau: v.niveau, duree: v.duree, message: "" }), "Demande de prolongation envoyée")}>Demander une prolongation</button></div>}
      <div className="row"><button type="button" className="btn" onClick={() => embarquer(false)} data-testid="vt-embarquer"><Ic k="avion" />Embarquer porte {porte}</button>
        {NIV.indexOf(v.niveau) < 3 && <button type="button" className="btn ghost" onClick={() => { setC({ niveau: NIV[NIV.indexOf(v.niveau) + 1], duree: v.duree, mot: "" }); setPlus(true); }}>Demander plus d'accès</button>}</div>
      <p className="rejouer"><button type="button" className="lien-btn" onClick={() => embarquer(true)}>Revoir l'embarquement en entier</button></p>
    </>;
  } else if (v?.statut === "demande") {
    corps = <>
      <VisaCodex matiere={pp.matiere} cote="voy" titre={`Demande de visa · ${s.nom}`} champs={[["Titulaire", pp.nom], ["Hôte", s.artiste || s.nom], ["Envoyée", v.cree ? `il y a ${mot(Date.now() - new Date(v.cree).getTime())}` : "à l'instant"]]} niveau={v.niveau} duree={v.duree} qui="Tu">
        <div className="casetamp"><span>En attente de validation</span></div>
      </VisaCodex>
      <div className="row"><button type="button" className="btn ghost sm" disabled={envoi} onClick={() => appel(() => api.post("/voyage/annuler" + st), "Demande retirée")}>Annuler la demande</button></div>
    </>;
  } else if (!s.guichet) corps = <p className="note">Le guichet de {s.nom} est fermé pour l'instant. Tu pourras demander un visa quand {s.artiste || "l'artiste"} l'ouvrira.</p>;
  else {
    const prolong = actif(v) && resteMs(v) < 1728e5;
    corps = <>
      {v?.statut === "refuse" && <p className="note">{s.artiste} avait refusé ta dernière demande. Tu peux réessayer.</p>}
      <VisaCodex matiere={pp.matiere} cote="voy" titre={`Demande de visa · ${s.nom}`} champs={[["Titulaire", pp.nom], ["Hôte", s.artiste || s.nom]]} niveau={c.niveau} duree={c.duree} edit qui="Tu"
        onNiveau={(n) => setC((x) => ({ ...x, niveau: n }))} onDuree={(d) => setC((x) => ({ ...x, duree: d }))}>
        <details className="mot"><summary>Ajouter un mot pour {s.artiste || "l'artiste"}</summary><textarea className="in" maxLength={500} value={c.mot} onChange={(e) => setC((x) => ({ ...x, mot: e.target.value }))} placeholder="Pourquoi tu aimerais venir" /></details>
      </VisaCodex>
      <div className="row" style={{ justifyContent: "flex-end" }}>
        {plus && <button type="button" className="btn ghost" onClick={() => setPlus(false)}>Garder mon visa</button>}
        <button type="button" className="btn" disabled={envoi} data-testid="vt-demander" onClick={() => appel(() => api.post((prolong ? "/voyage/prolonger" : "/voyage/demande") + st, { niveau: c.niveau, duree: c.duree, message: c.mot }), `Demande envoyée à ${s.artiste || s.nom}`).then(() => setPlus(false))}>Envoyer la demande</button>
      </div>
    </>;
  }
  return (
    <article className="panel fiche">
      <div className="ban" style={{ backgroundImage: fondDe(s) }} />
      <div className="tete"><span className="av" style={{ "--a": s.couleurs?.[0], "--b": s.couleurs?.[1] }}>{(s.embleme || s.nom)[0]}</span>
        <div style={{ flex: 1, minWidth: 0 }}><h2>{s.nom}</h2><small className="muted">{s.artiste}{s.accroche ? ` · ${s.accroche}` : ""}</small></div>
        {actif(v) && <span className="tag" style={{ "--c": "#3ddc84" }}>Visa {NOMV[v.niveau]}</span>}</div>
      <div className="pad">{corps}</div>
    </article>
  );
}
