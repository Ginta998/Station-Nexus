// Les mots collés sur le bureau (25 déc. 2026, Brichel : « ils doivent se coller comme un widget, là où il y a de la place, ou sur une nouvelle page,
// et on doit pouvoir les consulter »). Chaque mot est un widget de la grille : il ne recouvre plus rien. Tous restent dans « Tes mots ».
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoAlbumsOutline, IoClose, IoHeart, IoHeartOutline, IoTrashOutline } from "react-icons/io5";
import { api } from "@/lib/api";
import { salle } from "@/lib/salle";
import { ouvrirDiscussion } from "./etat";
import Mot, { PostIt, Habit } from "./Mot";

const MAX = 6; // sur le bureau ; au-delà, le plus ancien mot reçu quitte le bureau, jamais la liste
const tousW = (S) => (S.pages || []).flat().filter((w) => w?.t === "colle");
export const estColle = (S, id) => tousW(S).some((w) => w.mid === id);
const tailleW = (m) => (m.taille === "l" ? "l" : "s");
export const ouvrirMots = () => window.dispatchEvent(new Event("nx-mots-tous"));
// pose les mots qui attendent, à la première place libre (« place » vient de Nexus OS : lui seul connaît la grille). Vrai s'il faut garder.
export function poserMotsEnAttente(S, place) {
  S.mots = S.mots || []; let fait = false;
  if (!S.motsGrille) { S.motsGrille = 1; S.mots.filter((m) => !estColle(S, m.id)).slice(-MAX).forEach((m) => { m.attend = true; }); fait = true; }
  const vus = new Set(S.mots.map((m) => m.id)); if (tousW(S).some((w) => !vus.has(w.mid))) { S.pages = S.pages.map((p) => p.filter((w) => w.t !== "colle" || vus.has(w.mid))); fait = true; }
  S.mots.filter((m) => m.attend).slice(0, -MAX).forEach((m) => { delete m.attend; fait = true; }); // au-delà de six d'un coup, seuls les derniers se collent
  S.mots.filter((m) => m.attend).forEach((m) => { delete m.attend; fait = true; if (estColle(S, m.id)) return;
    const L = tousW(S); if (L.length >= MAX) { const vieux = S.mots.find((x) => x.user_name && L.some((w) => w.mid === x.id)) || S.mots.find((x) => L.some((w) => w.mid === x.id)); S.pages = S.pages.map((p) => p.filter((w) => w.mid !== vieux?.id || w.t !== "colle")); }
    place({ t: "colle", mid: m.id, s: tailleW(m) }); });
  return fait;
}
// le widget : le mot, rien autour
export function MotW({ w, D }) {
  const m = (D?.S?.mots || []).find((x) => x.id === w.mid); if (!m) return null;
  const ouvrir = () => { if (!D.edit) window.dispatchEvent(new CustomEvent("nx-mot-ouvrir", { detail: m.id })); };
  return <div className="wi wmot" data-stop role="button" tabIndex={0} onClick={ouvrir} onKeyDown={(e) => { if (e.key === "Enter") ouvrir(); }} aria-label={`Mot de ${m.user_name || "toi"} : ${m.texte}`} data-testid={`mb-${m.id}`}><PostIt n={m} /></div>;
}
export default function MotsBureau({ S, save, son }) {
  const [tous, setTous] = useState(false); const [ouvert, setOuvert] = useState(null); const [neuf, setNeuf] = useState(false); const [sur, setSur] = useState(false); const [, bump] = useState(0); S.mots = S.mots || [];
  const coller = useCallback((L) => { const N = L.filter((n) => !S.mots.some((m) => m.id === n.id)); if (!N.length) return; N.forEach((n) => { S.mots.push({ id: n.id, texte: n.texte, style: n.style, teinte: n.teinte, taille: n.taille || "m", user_name: n.user_name, visa_id: n.visa_id, a_dessin: n.a_dessin || !!n.dessin, attend: true }); });
    while (S.mots.length > 120) { const i = S.mots.findIndex((m) => !m.attend && !estColle(S, m.id)); if (i < 0) break; S.mots.splice(i, 1); } son("pose"); save(); }, [S, save, son]);
  const chercher = useCallback(() => api.post("/admin/voyage-notes/prendre").then((r) => { if (Array.isArray(r.data)) coller(r.data); }).catch(() => {}), [coller]); const cR = useRef(chercher); cR.current = chercher; const kR = useRef(coller); kR.current = coller;
  useEffect(() => { const t = setTimeout(() => { cR.current(); }, 700); const i = setInterval(() => { if (document.visibilityState === "visible") cR.current(); }, 60000); const a = salle.sur("mot", () => cR.current());
    try { if (sessionStorage.getItem("nx-mots-tous")) { sessionStorage.removeItem("nx-mots-tous"); setTous(true); } } catch (_) { /* rien */ }
    const E = { "nx-mot-ecrire": () => setNeuf(true), "nx-mots-tous": () => { setOuvert(null); setTous(true); }, "nx-mot-ouvrir": (e) => { setSur(false); setOuvert(e.detail); } }; Object.entries(E).forEach(([k, f]) => window.addEventListener(k, f));
    return () => { clearTimeout(t); clearInterval(i); a(); Object.entries(E).forEach(([k, f]) => window.removeEventListener(k, f)); }; }, []);
  const o = ouvert && S.mots.find((m) => m.id === ouvert); const la = o && estColle(S, o.id); const change = () => { save(); bump((y) => y + 1); };
  const decoller = () => { S.pages = S.pages.map((p) => p.filter((w) => w.t !== "colle" || w.mid !== o.id)); };
  return <>
    {tous && createPortal(<div className="cp mot-feuille mots-tous" role="dialog" aria-label="Tes mots" data-testid="mots-tous"><button className="cp-ic mf-x" onClick={() => setTous(false)} aria-label="Fermer"><IoClose size={24} /></button><h2>Tes mots</h2>{!S.mots.length && <p>Personne ne t'a encore laissé de mot. Les visiteurs de ton Atelier peuvent t'en écrire un.</p>}<div>{[...S.mots].reverse().map((m) => <button key={m.id} type="button" onClick={() => { setTous(false); setSur(false); setOuvert(m.id); }} aria-label={`Mot de ${m.user_name || "toi"} : ${m.texte}`} data-testid={`mt-${m.id}`}><PostIt n={m} /></button>)}</div></div>, document.body)}
    {o && createPortal(<div className="cp mot-feuille" role="dialog" aria-label={`Mot de ${o.user_name || "toi"}`} onClick={(e) => { if (e.target === e.currentTarget) setOuvert(null); }} data-testid="mot-feuille"><button className="cp-ic mf-x" onClick={() => setOuvert(null)} aria-label="Fermer"><IoClose size={24} /></button><div className="me-scene"><PostIt n={o} className="droit" /></div>
      <div className="me-cote"><Habit n={{ ...o, style: o.style === "papier" ? "postit" : o.style, taille: o.taille || "m" }} set={(x) => { Object.assign(o, { style: x.style, teinte: x.teinte, taille: x.taille }); tousW(S).forEach((w) => { if (w.mid === o.id) w.s = tailleW(o); }); change(); }} />{o.visa_id && <button className="mot-go" onClick={() => { setOuvert(null); ouvrirDiscussion({ fil: o.visa_id }); }}>Répondre à {o.user_name}</button>}{o.visa_id && <button className="mot-lien" disabled={!!o.merci} onClick={() => { o.merci = true; change(); son("pose"); api.post(`/admin/voyage-notes/${o.id}/merci`).catch(() => { o.merci = false; bump((y) => y + 1); }); }} data-testid="mot-merci">{o.merci ? <IoHeart size={21} /> : <IoHeartOutline size={21} />}{o.merci ? `${o.user_name} saura que tu le remercies` : "Dire merci"}</button>}
        <button className="mot-lien" onClick={() => { if (la) decoller(); else o.attend = true; setOuvert(null); save(); son("pose"); }} data-testid="mot-ranger">{la ? "Décoller de mon bureau" : "Coller sur mon bureau"}</button>
        <button className="mot-lien" onClick={() => { setOuvert(null); setTous(true); }} data-testid="mot-tous"><IoAlbumsOutline size={21} />Voir tous mes mots ({S.mots.length})</button>
        <button className="mot-lien" onClick={() => { if (!sur) { setSur(true); return; } decoller(); S.gone = [...(S.gone || []), o.id].slice(-3000); S.mots = S.mots.filter((x) => x !== o); setOuvert(null); save(); son("range"); if (o.user_name) api.post(`/admin/voyage-notes/${o.id}/lu`).catch(() => {}); }} data-testid="mot-jeter"><IoTrashOutline size={20} />{sur ? "Touche encore pour le jeter" : "Jeter"}</button></div></div>, document.body)}
    {neuf && createPortal(<div className="cp mot-feuille ecrit" role="dialog" aria-label="Un mot sur ton bureau"><button className="cp-ic mf-x" onClick={() => setNeuf(false)} aria-label="Fermer"><IoClose size={24} /></button><Mot moi onFait={(n) => { setNeuf(false); if (n?.id) coller([n]); }} /></div>, document.body)}</>;
}
