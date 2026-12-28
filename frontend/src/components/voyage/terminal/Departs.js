// Les départs : le goût du voyage (la destination du jour, les Stations suivies, l'envie d'ailleurs, la surprise),
// puis le tableau à volets pour chercher. Et le guichet d'une destination : sa brochure, la visite libre, le visa pour aller plus loin.
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Flaps, useAnimerFlaps, Vignette, VisaCodex, CarteEmb, Affiche, Ic, Sceau } from "./Objets";
import { Couche } from "./Passeport";
import { NIV, actif, resteMs, mot, porteDe, fondAffiche, hash, son, dureeMs } from "./base";

export function etatDe(s, v) {
  if (s.chez_toi) return ["CHEZ TOI", "#9aa1ab"];
  if (actif(v)) return resteMs(v) < 1728e5 ? ["EXPIRE", "#ffcf4a"] : ["VISA OK", "#7fe3a0"];
  if (v?.statut === "demande") return ["ATTENTE", "#ffcf4a"];
  return ["LIBRE", "#9aa1ab"];
}
const large = () => typeof window !== "undefined" && window.matchMedia?.("(min-width: 900px)").matches;
// la destination du jour change chaque jour, pour tout le monde (jamais chez soi)
const duJour = (L) => (L.length ? L[Math.floor(Date.now() / 864e5 + (hash("jour") % 7)) % L.length] : null);

export function Departs({ dest, pp, onChoisir, sans = [] }) { // sans : mes proches, déjà en haut de la page
  const [q, setQ] = useState(""); const [f, setF] = useState("tout"); const [surprise, setSurprise] = useState(null);
  const ailleurs = dest.filter((s) => !s.chez_toi && !sans.includes(s.slug));
  const une = duJour(ailleurs);
  const suivies = ailleurs.filter((s) => s !== une && ((pp.suivies || []).includes(s.slug) || actif(pp.visas?.[s.slug])));
  const autres = ailleurs.filter((s) => s !== une && !suivies.includes(s));
  const genres = useMemo(() => [...new Set(dest.flatMap((s) => s.genres || []))].slice(0, 12), [dest]);
  const L = dest.filter((s) => {
    const t = q.trim().toLowerCase(), v = pp.visas?.[s.slug];
    return (!t || [s.nom, s.artiste, s.accroche, ...(s.genres || [])].join(" ").toLowerCase().includes(t))
      && (f === "tout" || (f === "visas" ? actif(v) : f === "suivies" ? (pp.suivies || []).includes(s.slug) : (s.genres || []).includes(f)));
  });
  const ref = useRef(null); const n = large() ? 20 : 15;
  useAnimerFlaps(ref, [q, f, dest.length]);
  const F = [["tout", "Toutes"], ["suivies", "Suivies"], ["visas", "Mes visas"], ...genres.map((g) => [g, g])];
  const rail = (T) => <div className="rail">{T.map((s) => <Affiche key={s.slug} s={s} v={pp.visas?.[s.slug]} onClick={() => onChoisir(s)} />)}</div>;
  const tirer = () => { const T = autres.length ? autres : ailleurs; if (!T.length) return; setSurprise(T[Math.floor(Math.random() * T.length)]); };
  return (
    <>
      {une && <section className="alaune"><Affiche s={une} v={pp.visas?.[une.slug]} grande onClick={() => onChoisir(une)} /></section>}
      {suivies.length > 0 && <><h3 className="vh">Stations suivies</h3>{rail(suivies)}</>}
      {autres.length > 0 && <><h3 className="vh">Envie d'ailleurs ?</h3>{rail(autres)}</>}
      {ailleurs.length > 1 && <button type="button" className="surprise" onClick={tirer} data-testid="vt-surprise"><Ic k="avion" />Je me laisse surprendre</button>}
      <h3 className="vh">Tous les départs</h3>
      <div className="cherche"><input className="in" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher une Station, un artiste" aria-label="Chercher une Station" />
        <select className="in filtre-sel" value={f} onChange={(e) => setF(e.target.value)} aria-label="Filtrer les départs">{F.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></div>
      <div className="depart" ref={ref}>
        <div className="t">DÉPARTS <span>{new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</span></div>
        {L.map((s) => { const [t, c] = etatDe(s, pp.visas?.[s.slug]); return (
          <button type="button" key={s.slug} className="dl" onClick={() => onChoisir(s)} aria-label={`${s.nom}, ${s.artiste} : ${t}`} data-testid={`vt-dep-${s.slug}`}>
            <Vignette s={s} />
            <span className="nm"><span className="porteN">{porteDe(s.slug)}{s.ici ? " · ICI" : ""}{(pp.suivies || []).includes(s.slug) ? " ★" : ""}</span><Flaps txt={s.nom} n={n} k={"n-" + s.slug} /><small>{s.artiste}{s.genres?.length ? " · " + s.genres.slice(0, 2).join(", ") : ""}</small></span>
            <Flaps txt={t} n={8} cls="stat" style={{ "--ec": c }} k={"e-" + s.slug} />
          </button>
        ); })}
        {!L.length && <p className="vide">Aucun départ ne répond à cette recherche.</p>}
      </div>
      {surprise && <Surprise s={surprise} n={n} onFin={() => { const s = surprise; setSurprise(null); onChoisir(s); }} />}
    </>
  );
}

// je me laisse surprendre : le panneau fait défiler ses lettres et s'arrête sur une destination
function Surprise({ s, n, onFin }) {
  const ref = useRef(null); const [dit, setDit] = useState("Mina cherche un siège libre…");
  const k = useMemo(() => "surprise-" + Date.now(), []);
  useAnimerFlaps(ref, []);
  useEffect(() => {
    son("open", { rate: 0.7, gain: 0.8 });
    const a = setTimeout(() => { son("grant", { gain: 1.1 }); setDit(`Cap sur ${s.nom}${s.accroche ? " : " + s.accroche : ""}`); }, 1500);
    const b = setTimeout(onFin, 2900);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <Couche label="Destination surprise"><div className="depart roulette" ref={ref}><div className="t">DESTINATION SURPRISE <span>PORTE {porteDe(s.slug)}</span></div><div className="dl"><Flaps txt={s.nom} n={n} k={k} /></div><p className="muted" style={{ marginTop: 10 }}>{dit}</p></div></Couche>;
}

// le guichet d'une destination
export function Guichet({ s, pp, setPp, recharger, onEmbarquer, plusNiveau }) {
  const v = pp.visas?.[s.slug];
  const [c, setC] = useState({ niveau: plusNiveau || "regard", duree: v?.duree || "7j", mot: "" }); const [plus, setPlus] = useState(!!plusNiveau); const [dech, setDech] = useState(false);
  const [envoi, setEnvoi] = useState(false); const [tamp, setTamp] = useState(false);
  const porte = porteDe(s.slug), st = `?station=${encodeURIComponent(s.slug)}`;
  const suivie = (pp.suivies || []).includes(s.slug);
  const appel = async (fn, ok) => { setEnvoi(true); try { await fn(); if (ok) toast.success(ok); await recharger(); } catch (e) { toast.error(e?.response?.data?.detail || "Le guichet ne répond pas"); } finally { setEnvoi(false); } };
  const embarquer = (avecVisa, complet) => { son("close", { rate: 1.4, gain: 0.8 }); if (avecVisa) setDech(true); setTimeout(() => onEmbarquer(s, avecVisa ? v : null, complet), avecVisa ? 550 : 0); };
  const suivre = async () => {
    const L = suivie ? (pp.suivies || []).filter((x) => x !== s.slug) : [...(pp.suivies || []), s.slug];
    setPp((x) => ({ ...x, suivies: L }));
    try { await api.put("/voyage/passeport", { suivies: L }); toast.success(suivie ? "Tu ne suis plus cette Station" : `Tu suis ${s.nom} : elle t'attend dans tes départs`); } catch (_) { /* rien */ }
  };
  const publique = !s.chez_toi && (
    <div className="publique"><div><b>Sa Station publique</b><span className="muted">Ouverte à tous les créateurs, sans visa : ses œuvres, son journal de bord.</span></div>
      <button type="button" className="btn" onClick={() => embarquer(false, false)} data-testid="vt-visiter"><Ic k="avion" />Embarquer porte {porte}</button></div>
  );
  const plusLoin = <><h3 className="vh">Aller plus loin : un visa</h3><p className="muted small" style={{ margin: "-4px 0 12px" }}>Pour visiter son Atelier, laisser des mots, lire ses brouillons ou créer ensemble. C'est {s.artiste || "l'artiste"} qui valide.</p></>;
  let corps;
  if (s.chez_toi) corps = <p className="note">C'est ta Station. Tes visiteurs sont dans <b>Visiteurs</b>.</p>;
  // 19 déc. (Brichel) : la démo joue tout le voyage, visa compris : la demande, le tampon « Visa accordé », la carte d'embarquement
  // qui se déchire, le contrôle des passeports, Mina au micro, l'arrivée. Le visa de démo reste dans ce navigateur.
  else if (s.demo && !actif(v)) corps = <>{publique}<h3 className="vh">Le voyage complet : un visa</h3><p className="muted small" style={{ margin: "-4px 0 12px" }}>Station de démonstration : {s.artiste} accorde le visa tout de suite.</p>
    <VisaCodex matiere={pp.matiere} cote="voy" titre={`Demande de visa · ${s.nom}`} champs={[["Titulaire", pp.nom], ["Hôte", s.artiste]]} niveau={c.niveau} duree={c.duree} edit={!tamp} qui="Tu"
      onNiveau={(n) => setC((x) => ({ ...x, niveau: n }))} onDuree={(d) => setC((x) => ({ ...x, duree: d }))}>
      {tamp && <div className="casetamp scanne"><Sceau st={s.slug} nom={s.nom} embleme={s.embleme} niveau={c.niveau} date={new Date().toISOString()} taille={112} neuf coul={s.couleurs?.[2]} /><span>Visa accordé</span></div>}
    </VisaCodex>
    {!tamp && <div className="row" style={{ justifyContent: "flex-end" }}><button type="button" className="btn" data-testid="vt-demo-visa" onClick={() => { setTamp(true); son("select", { gain: 1 }); son("grant", { at: 0.5, gain: 1.3 });
      setTimeout(() => { const nv = { statut: "actif", niveau: c.niveau, duree: c.duree, debut: new Date().toISOString(), fin: dureeMs(c.duree) ? new Date(Date.now() + dureeMs(c.duree)).toISOString() : null, demo: true };
        try { const D = JSON.parse(localStorage.getItem("sx_voyage_demo") || "{}"); D[s.slug] = nv; localStorage.setItem("sx_voyage_demo", JSON.stringify(D)); } catch (_) { /* rien */ }
        setPp((x) => ({ ...x, visas: { ...(x.visas || {}), [s.slug]: nv } })); setTamp(false); }, 2200); }}>Demander le visa</button></div>}</>;
  else if (actif(v) && !plus) {
    const m = resteMs(v);
    corps = <>
      <CarteEmb s={s} visa={v} numero={pp.numero} porte={porte} dechire={dech} />
      {m < 1728e5 && !s.demo && <div className="etat alerte"><span>Ton visa expire dans {mot(m)}.</span><button type="button" className="btn sm" disabled={envoi} onClick={() => appel(() => api.post("/voyage/prolonger" + st, { niveau: v.niveau, duree: v.duree, message: "" }), "Demande de prolongation envoyée")}>Demander une prolongation</button></div>}
      <div className="row"><button type="button" className="btn" onClick={() => embarquer(true, false)} data-testid="vt-embarquer"><Ic k="avion" />Embarquer porte {porte}</button>
        {NIV.indexOf(v.niveau) < 3 && !s.demo && <button type="button" className="btn ghost" onClick={() => { setC({ niveau: NIV[NIV.indexOf(v.niveau) + 1], duree: v.duree, mot: "" }); setPlus(true); }}>Demander plus d'accès</button>}</div>
      <p className="rejouer"><button type="button" className="lien-btn" onClick={() => embarquer(true, true)}>Revoir l'embarquement en entier</button></p>
    </>;
  } else if (v?.statut === "demande") {
    corps = <>{publique}{plusLoin}
      <VisaCodex matiere={pp.matiere} cote="voy" titre={`Demande de visa · ${s.nom}`} champs={[["Titulaire", pp.nom], ["Hôte", s.artiste || s.nom], ["Envoyée", v.cree ? `il y a ${mot(Date.now() - new Date(v.cree).getTime())}` : "à l'instant"]]} niveau={v.niveau} duree={v.duree} qui="Tu">
        <div className="casetamp"><span>En attente de validation</span></div>
      </VisaCodex>
      <div className="row"><button type="button" className="btn ghost sm" disabled={envoi} onClick={() => appel(() => api.post("/voyage/annuler" + st), "Demande retirée")}>Annuler la demande</button></div>
    </>;
  } else {
    const prolong = actif(v) && resteMs(v) < 1728e5;
    corps = <>{!plus && publique}{plusLoin}
      {!s.guichet ? <p className="note">Le guichet des visas de {s.nom} est fermé pour l'instant. Sa Station publique reste ouverte.</p> : <>
        {v?.statut === "refuse" && <p className="note">{s.artiste} avait refusé ta dernière demande. Tu peux réessayer.</p>}
        <VisaCodex matiere={pp.matiere} cote="voy" titre={`Demande de visa · ${s.nom}`} champs={[["Titulaire", pp.nom], ["Hôte", s.artiste || s.nom]]} niveau={c.niveau} duree={c.duree} edit qui="Tu"
          onNiveau={(n) => setC((x) => ({ ...x, niveau: n }))} onDuree={(d) => setC((x) => ({ ...x, duree: d }))}>
          <details className="mot"><summary>Ajouter un mot pour {s.artiste || "l'artiste"}</summary><textarea className="in" maxLength={500} value={c.mot} onChange={(e) => setC((x) => ({ ...x, mot: e.target.value }))} placeholder="Pourquoi tu aimerais venir" /></details>
        </VisaCodex>
        <div className="row" style={{ justifyContent: "flex-end" }}>
          {plus && <button type="button" className="btn ghost" onClick={() => setPlus(false)}>Garder mon visa</button>}
          <button type="button" className="btn" disabled={envoi} data-testid="vt-demander" onClick={() => appel(() => api.post((prolong ? "/voyage/prolonger" : "/voyage/demande") + st, { niveau: c.niveau, duree: c.duree, message: c.mot }), `Demande envoyée à ${s.artiste || s.nom}`).then(() => setPlus(false))}>Envoyer la demande</button>
        </div></>}
    </>;
  }
  return (
    <article className="panel fiche">
      <div className="ban" style={{ backgroundImage: fondAffiche(s) }} />
      <div className="tete"><span className="av" style={{ "--a": s.couleurs?.[0], "--b": s.couleurs?.[1] }}>{(s.embleme || s.nom)[0]}</span>
        <div style={{ flex: 1, minWidth: 0 }}><h2>{s.nom}</h2><small className="muted">{s.artiste}{s.genres?.length ? ` · ${s.genres.join(", ")}` : ""}</small></div>
        {!s.chez_toi && <button type="button" className={`chip${suivie ? " on" : ""}`} onClick={suivre}>{suivie ? "Suivie" : "Suivre"}</button>}</div>
      <div className="pad">{s.accroche && <p className="broch">{s.accroche}</p>}{corps}</div>
    </article>
  );
}
