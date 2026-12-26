// « J'ai un problème » (26 déc. 2026, Brichel) : dit à Mina, avec ses mots, reçu dans la tour de contrôle (backend/problemes.py).
// Pas de catégorie à choisir. Ce qui part avec le message est écrit avant l'envoi. La réponse arrive dans les Messages.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoArrowBack, IoCheckmark, IoImageOutline } from "react-icons/io5";
import { api } from "@/lib/api";
import { dit, garderVisa } from "@/lib/salle";
import { useAuth } from "@/context/AuthContext";
import { useApp } from "@/context/AppContext";
import { VERSION } from "@/data/version";
import { PAGES } from "@/components/atelier/pagesNoms";
import { reduire } from "@/components/voyage/terminal/base";
import { faceUrl } from "@/data/equipe";
import { useRetour } from "./retour";

// l'endroit où la personne se trouve, dit simplement
const LIEUX = [["/oeuvre", "la page d'une œuvre"], ["/atelier", "l'Atelier"], ["/soutien", "Soutenir"], ["/bibliotheque", "Ma collection"], ["/journal", "le Journal"], ["/planning", "le Planning"], ["/membres", "les Membres"], ["/contact", "Contact"], ["/services", "les Services"], ["/parametres", "les Paramètres"], ["/univers", "un univers"]];
export function ouSuisJe() {
  const p = window.location.pathname, d = document.documentElement.dataset; const x = LIEUX.find(([u]) => p.includes(u)); const app = p.includes("/atelier") && (PAGES[d.nxGeste] || PAGES[d.nxApp]);
  return app ? `l'Atelier, ${app}` : x ? x[1] : "l'accueil";
}
const appareil = () => { const u = navigator.userAgent; const s = /iPhone/.test(u) ? "iPhone" : /iPad/.test(u) ? "iPad" : /Android/.test(u) ? "Android" : /Mac/.test(u) ? "Mac" : /Windows/.test(u) ? "Windows" : "Ordinateur"; const n = /Firefox/.test(u) ? "Firefox" : /Edg/.test(u) ? "Edge" : /OPR|Opera/.test(u) ? "Opera" : /CriOS|Chrome/.test(u) ? "Chrome" : /Safari/.test(u) ? "Safari" : ""; return [s, n, `${window.screen.width} × ${window.screen.height}`].filter(Boolean).join(", "); };

export default function Probleme({ onFermer }) {
  const { user } = useAuth(); const { sfx } = useApp(); const [f, setF] = useState({ texte: "", nom: "", mail: "" }); const [im, setIm] = useState(""); const [err, setErr] = useState(""); const [att, setAtt] = useState(false); const [parti, setParti] = useState(null);
  const [ici] = useState(() => ({ page: ouSuisJe(), version: window.__NX_LIVE?.version || VERSION, appareil: appareil() })); const champ = useRef(null);
  useRetour(true, onFermer); useEffect(() => { if (window.matchMedia("(hover:hover)").matches) champ.current?.focus(); }, []);
  const set = (k) => (e) => { setErr(""); setF((x) => ({ ...x, [k]: e.target.value })); };
  const image = async (x) => { if (!x) return; try { setIm(await reduire(x, 1600)); } catch (_) { setErr("Cette image ne s'ouvre pas."); } };
  const envoyer = async (e) => { e.preventDefault(); if (att) return; if (!f.texte.trim()) { setErr("Écris ce qui ne va pas, même en quelques mots."); champ.current?.focus(); return; } if (!user && !f.nom.trim()) { setErr("Écris ton prénom."); return; } setAtt(true);
    try { const d = (await api.post("/problemes", { ...f, image: im, ...ici })).data; if (d.cle) garderVisa({ cle: d.cle, station: d.station, nom: "Station Nexus", artiste: "Station Nexus", demande: true, probleme: true }); sfx?.("grant"); setParti(d); } catch (x) { setErr(dit(x, "Ton message n'est pas parti. Il est toujours là : réessaie.")); } setAtt(false); };
  return createPortal(<section className="cp li" role="dialog" aria-modal="true" aria-label="J'ai un problème" data-prive data-testid="probleme"><header><button type="button" className="cp-ic" onClick={onFermer} aria-label="Retour" data-testid="pb-retour"><IoArrowBack size={24} /></button><span /></header>
    <div className="li-c pb">{parti ? <div className="pb-ok" role="status"><img src={faceUrl("mina", "heureuse")} alt="" draggable="false" /><h1>C'est transmis. Merci.</h1><p>{parti.cle || user ? "La réponse arrivera dans tes Messages." : "Ton message est bien arrivé."}{(user?.email || f.mail) && " Un mail te préviendra."}</p><button type="button" className="cp-go" onClick={onFermer} data-testid="pb-fini"><IoCheckmark size={21} />Fermer</button></div>
      : <form onSubmit={envoyer} noValidate><div className="pb-t"><img src={faceUrl("mina", "neutre")} alt="" draggable="false" /><h1>Que se passe-t-il ?</h1></div>
        <label><span>Avec tes mots</span><textarea ref={champ} rows={5} value={f.texte} maxLength={2000} onChange={set("texte")} onPaste={(e) => { const x = [...(e.clipboardData?.files || [])].find((y) => /^image\//.test(y.type)); if (x) { e.preventDefault(); image(x); } }} placeholder="Je touche un bouton et rien ne se passe…" data-testid="pb-texte" /></label>
        {im ? <div className="pb-im"><img src={im} alt="Ta capture" /><button type="button" className="cp-lg" onClick={() => setIm("")}>Retirer l'image</button></div> : <label className="cp-lg pb-aj"><IoImageOutline size={22} aria-hidden="true" />Ajouter une capture<input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => { image(e.target.files?.[0]); e.target.value = ""; }} data-testid="pb-image" /></label>}
        {!user && <div className="pb-qui"><label><span>Ton prénom</span><input value={f.nom} maxLength={60} autoComplete="given-name" onChange={set("nom")} data-testid="pb-nom" /></label><label><span>Ton mail <small>pour savoir quand la réponse arrive, si tu veux</small></span><input type="email" inputMode="email" autoComplete="email" value={f.mail} maxLength={200} onChange={set("mail")} data-testid="pb-mail" /></label></div>}
        {err && <p className="pb-err" role="alert">{err}</p>}
        <button className="cp-go" disabled={att} data-testid="pb-envoyer">{att ? "Ton message part…" : "Envoyer"}</button>
        <p className="li-de">Pour aider à comprendre, ces trois choses partent aussi : la page ({ici.page}), la version ({ici.version}) et ton appareil ({ici.appareil}).</p></form>}</div></section>, document.body);
}
