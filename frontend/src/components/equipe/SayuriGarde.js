import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { EQUIPE } from "@/data/equipe";
import { openSecurite } from "@/components/SecuriteHost";
import Piege from "@/components/Piege";
import "@/components/equipe/sayuri-garde.css";

/* Sayuri quand ça compte vraiment (backend : sentinelle.py, remparts.py) :
   - la question de secours, posée à une connexion suspecte (elle coupe la parole à qui parlait : tout est bloqué tant qu'on n'a pas répondu) ;
   - la quarantaine, quand une adresse a vraiment attaqué (avec un message pour demander qu'on la débloque) ;
   - l'alerte rouge du Capitaine, à son arrivée, tant qu'il n'a pas vu ce qui s'est passé ;
   - l'invitation à choisir sa question, pour les comptes qui n'en ont pas encore. */

const S = EQUIPE.sayuri;
export const QUESTIONS = ["Le nom de mon premier animal ?", "La ville où je suis né·e ?", "Le premier film qui m'a marqué ?", "Le surnom qu'on me donnait enfant ?", "Ma toute première œuvre ?"];

function Bulle({ titre, children, rouge, testid }) {
  return (
    <div className={"sg-voile" + (rouge ? " rouge" : "")} role="dialog" aria-modal="true" aria-label={titre} data-testid={testid}>
      {rouge && <i className="sg-gyro" aria-hidden="true" />}
      <div className="sg-bulle">
        <header><img src={S.portrait} alt="" draggable="false" /><span><b>{S.nom}</b><small className="mono">{titre}</small></span></header>
        {children}
      </div>
    </div>
  );
}

// la question elle-même (choisie à l'inscription, dans les Paramètres, ou à l'invitation de Sayuri)
export function SecoursForm({ demandeMdp, onDone, bouton = "Enregistrer" }) {
  const [q, setQ] = useState(QUESTIONS[0]); const [libre, setLibre] = useState(""); const [r, setR] = useState(""); const [ind, setInd] = useState(""); const [mdp, setMdp] = useState("");
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const question = q === "autre" ? libre.trim() : q;
  const envoyer = async (e) => {
    e.preventDefault(); if (busy) return; setBusy(true); setErr("");
    try { await api.put("/auth/secours", { question, reponse: r, indice: ind, password: mdp }); onDone && onDone(); }
    catch (x) { setErr(x?.response?.data?.detail?.toString?.() || "Ça n'a pas marché. Réessaie."); } finally { setBusy(false); }
  };
  return (
    <form className="sg-form" onSubmit={envoyer} data-testid="secours-form">
      <SecoursChamps q={q} setQ={setQ} libre={libre} setLibre={setLibre} r={r} setR={setR} ind={ind} setInd={setInd} />
      {demandeMdp && <label><span>Ton mot de passe</span><input type="password" value={mdp} onChange={(e) => setMdp(e.target.value)} autoComplete="current-password" required /></label>}
      {err && <p className="sg-err" role="alert">{err}</p>}
      <button className="sg-go" disabled={busy || question.length < 6 || r.trim().length < 2}>{busy ? "…" : bouton}</button>
    </form>
  );
}

export function SecoursChamps({ q, setQ, libre, setLibre, r, setR, ind, setInd }) {
  return (<>
    <label><span>Ta question de secours</span>
      <select value={q} onChange={(e) => setQ(e.target.value)} data-testid="secours-q">{QUESTIONS.map((x) => <option key={x} value={x}>{x}</option>)}<option value="autre">Une autre question…</option></select></label>
    {q === "autre" && <label><span>Ta question</span><input value={libre} maxLength={140} onChange={(e) => setLibre(e.target.value)} placeholder="Une question dont toi seul·e connais la réponse" /></label>}
    <label><span>La réponse</span><input value={r} maxLength={80} onChange={(e) => setR(e.target.value)} autoComplete="off" data-testid="secours-r" /></label>
    <label><span>Un indice, pour toi seul·e</span><input value={ind} maxLength={140} onChange={(e) => setInd(e.target.value)} placeholder="Facultatif" /></label>
  </>);
}

// la question posée (AuthContext l'affiche quand le serveur répond need_secours)
export function SecoursQuestion({ data, onToken, onClose }) {
  const [rep, setRep] = useState(""); const [st, setSt] = useState({ restants: data.restants || 3, indice: data.indice || "", faux: false, fin: false }); const [busy, setBusy] = useState(false);
  const ref = useRef(null);
  useEffect(() => { ref.current?.focus(); try { window.dispatchEvent(new Event("nx-sayuri-coupe")); } catch (_) { /* rien */ } }, []);
  const envoyer = async (e) => {
    e.preventDefault(); if (busy || !rep.trim()) return; setBusy(true);
    try { const r = await api.post("/auth/secours/verify", { ticket: data.ticket, reponse: rep }); onToken(r.data); }
    catch (x) {
      const d = x?.response?.data || {};
      if (x?.response?.status === 403) setSt((s) => ({ ...s, fin: true }));
      else if (d.restants != null) { setSt({ restants: d.restants, indice: d.indice || "", faux: true, fin: false }); setRep(""); }
      else onClose();
    } finally { setBusy(false); }
  };
  if (st.fin) return createPortal(
    <Bulle titre="QUARANTAINE" rouge testid="secours-fin">
      <p className="sg-dit">Trois fois non. Je ferme la porte de ce compte. Si c'est vraiment toi, le créateur de la Station va le savoir : je viens de le prévenir. Il te débloquera après vérification.</p>
      <button className="sg-go" onClick={onClose}>Compris</button>
    </Bulle>, document.body);
  return createPortal(
    <Bulle titre="VÉRIFICATION" testid="secours-question">
      <p className="sg-dit">{st.faux ? (st.restants > 1 ? "Non, ce n'est pas ça. Réfléchis." : "Non. Dernière chance. Prends ton temps.") : "Pardon de couper. Cette connexion ne ressemble pas à tes habitudes : nouvel appareil, ou des essais qui ont échoué. Avant d'ouvrir, une question. Celle que tu as choisie."}</p>
      <p className="sg-q">{data.question}</p>
      {st.indice && <p className="sg-ind"><span className="mono">TON INDICE</span>{st.indice}</p>}
      <form onSubmit={envoyer} className="sg-form">
        <input ref={ref} value={rep} onChange={(e) => setRep(e.target.value)} maxLength={80} autoComplete="off" aria-label="Ta réponse" placeholder="Ta réponse" data-testid="secours-rep" />
        <button className="sg-go" disabled={busy || !rep.trim()}>{busy ? "…" : "Répondre"}</button>
      </form>
      <p className="sg-pied mono">{st.restants} ESSAI{st.restants > 1 ? "S" : ""} · PUIS QUARANTAINE</p>
      <button className="sg-plus" onClick={onClose}>Ce n'est pas moi : annuler</button>
    </Bulle>, document.body);
}

// la quarantaine d'une adresse : tout est bloqué ; on peut écrire au créateur (Punk vérifie)
export function Quarantaine() {
  const [on, setOn] = useState(false); const [txt, setTxt] = useState(""); const [contact, setContact] = useState(""); const [etat, setEtat] = useState("");
  useEffect(() => { const o = () => setOn(true); window.addEventListener("nx-quarantaine", o); return () => window.removeEventListener("nx-quarantaine", o); }, []);
  if (!on) return null;
  const envoyer = async (e) => {
    e.preventDefault(); if (etat === "…") return; setEtat("…");
    try { await api.post("/quarantaine/message", { texte: txt, contact }); setEtat("ok"); }
    catch (x) { setEtat(x?.response?.status === 429 ? "trop" : "err"); }
  };
  return createPortal(
    <Bulle titre="ACCÈS SUSPENDU" rouge testid="quarantaine">
      <p className="sg-dit">J'ai vu une attaque partir de cette adresse, alors j'ai fermé la porte. Si c'est une erreur (une adresse partagée, un réseau d'école), écris au créateur de la Station. Il lira, et il décidera.</p>
      {etat === "ok" ? <p className="sg-dit ok">Message transmis. Il le verra en premier en arrivant.</p> : (
        <form className="sg-form" onSubmit={envoyer}>
          <Piege />
          <label><span>Ton message</span><textarea value={txt} maxLength={600} rows={4} onChange={(e) => setTxt(e.target.value)} required minLength={3} /></label>
          <label><span>Comment te répondre (pseudo, réseau…)</span><input value={contact} maxLength={120} onChange={(e) => setContact(e.target.value)} placeholder="Facultatif" /></label>
          {etat === "trop" && <p className="sg-err">Trois messages par jour, pas plus. Il a déjà les tiens.</p>}
          {etat === "err" && <p className="sg-err">Le message n'est pas parti. Réessaie dans un instant.</p>}
          <button className="sg-go" disabled={etat === "…" || txt.trim().length < 3}>{etat === "…" ? "…" : "Envoyer"}</button>
        </form>)}
    </Bulle>, document.body);
}

const QUOI = { attaque: "Attaque bloquée", compte: "Compte en quarantaine", message: "Message d'une adresse bloquée" };
// l'alerte rouge du Capitaine : en grand, à son arrivée, tant qu'il n'a pas vu
export function AlerteRouge() {
  const { user } = useAuth() || {};
  const [al, setAl] = useState(null);
  useEffect(() => {
    if (!user?.plateforme) { setAl(null); return undefined; }
    let ok = true;
    const tick = () => api.get("/admin/defense/alerte").then((r) => ok && setAl(r.data?.n ? r.data : null)).catch(() => {});
    tick(); const id = setInterval(tick, 90000);
    return () => { ok = false; clearInterval(id); };
  }, [user?.plateforme]);
  // 20 déc. (fluidité) : l'alerte attend que l'entrée soit finie (splash, intro) et un court instant : elle ne se monte plus pendant le fondu
  const [pret, setPret] = useState(false);
  useEffect(() => { if (!al || pret) return undefined; let t = 0; const libre = () => !document.documentElement.dataset.splash && !document.querySelector(".nxos-splash,.nxs2,.at-dem,.intro-root,#nx-pre");
    const id = setInterval(() => { if (libre()) { clearInterval(id); t = setTimeout(() => setPret(true), 1200); } }, 400); return () => { clearInterval(id); clearTimeout(t); }; }, [al, pret]);
  if (!al || !pret) return null;
  const items = al.items || []; const att = items.some((x) => x.kind === "attaque");
  const vu = async (ouvrir) => { try { await api.post("/admin/defense/alerte/vu"); } catch (_) { /* rien */ } setAl(null); if (ouvrir) openSecurite(); };
  return createPortal(
    <Bulle titre={att ? "ALERTE · ON EST ATTAQUÉS" : "ALERTE · À VOIR"} rouge testid="alerte-rouge">
      <p className="sg-dit">{att ? "Capitaine. On a été attaqués pendant ton absence. J'ai fermé les portes. Personne n'est passé." : "Capitaine. Quelque chose t'attend. Rien n'est passé, mais c'est à toi de décider."}</p>
      <ul className="sg-liste">
        {items.slice(0, 6).map((x) => (
          <li key={x.id}><b>{QUOI[x.kind] || "Alerte"}</b>
            <span>{x.kind === "message" ? `« ${x.texte} »${x.contact ? ` · ${x.contact}` : ""}` : x.kind === "compte" ? `${x.name} · ${x.raison}` : x.raison}</span>
            <small className="mono">{x.ip} · {new Date(x.at).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</small></li>))}
        {items.length > 6 && <li><span>Et {items.length - 6} de plus dans le rapport.</span></li>}
      </ul>
      <div className="sg-acts"><button className="sg-go" onClick={() => vu(true)}>Ouvrir le rapport</button><button className="sg-plus" onClick={() => vu(false)}>J'ai vu</button></div>
    </Bulle>, document.body);
}

// un compte sans question de secours : Sayuri propose d'en choisir une (une fois par visite, « Plus tard » possible)
export function InviteSecours() {
  const { user, updateUser } = useAuth() || {};
  const [vu, setVu] = useState(() => { try { return sessionStorage.getItem("nx_secours_vu") === "1"; } catch (_) { return true; } });
  if (!user || user.plateforme || user.secours_set || vu) return null;
  const fermer = () => { try { sessionStorage.setItem("nx_secours_vu", "1"); } catch (_) { /* rien */ } setVu(true); };
  return createPortal(
    <div className="sg-carte" data-prive role="dialog" aria-label="Question de secours" data-testid="invite-secours">
      <header><img src={S.portrait} alt="" draggable="false" /><span><b>{S.nom}</b><small className="mono">TON COMPTE</small></span></header>
      <p className="sg-dit">Bonjour. Ton compte n'a pas encore de question de secours. Si quelqu'un tente d'entrer à ta place, c'est elle que je lui poserai.</p>
      <SecoursForm onDone={() => { updateUser && updateUser({ ...user, secours_set: true }); fermer(); }} />
      <button className="sg-plus" onClick={fermer}>Plus tard</button>
    </div>, document.body);
}
