// L'escouade (28 déc., Brichel : « ça me fait penser aux escouades dans les jeux vidéo ») : qui est là, ce que chacun fait, et la main.
// Une rangée de visages dans la barre du haut, dès que quelqu'un est avec toi ; on la touche pour voir tout le monde et agir.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { IoAdd, IoChatbubbleOutline, IoClose, IoDesktopOutline, IoHandLeftOutline, IoLogoYoutube } from "react-icons/io5";
import { salle, useSalle, dit } from "@/lib/salle";
import { de, NOMV } from "@/components/voyage/terminal/base";
import { arreter, montre, montrer, surMontrer } from "./montrer";
import { couleurDe } from "./Curseurs";
import { cp, ouvrirDiscussion } from "./etat";
import { Tete } from "./Discussion";
import Vocal, { voix } from "./Vocal";
import { useVocal } from "./moteurVocal";
import "./escouade.css";

const dodo = (ms) => new Promise((r) => setTimeout(r, ms));
export const commencer = async () => { for (let i = 0; i < 20 && !salle.e.la; i++) await dodo(200); try { await montrer(); return true; } catch (_) { toast.error("Ton écran ne peut pas être montré ici"); return false; } };
// la main se passe une fois l'écran vraiment parti (le premier envoi peut prendre deux secondes)
export const passer = async (pid, on) => { for (let i = 0; i < 60 && pid && salle.e.ecran?.de !== salle.e.moi; i++) await dodo(200); return salle.maintenant("main", pid ? { a: pid, on } : { a: null }).catch((e) => toast.error(dit(e, "La main n'est pas passée"))); };
const donner = async (L) => { if (!montre() && !(await commencer())) return; for (const pid of L) await passer(pid, true); };

const prenom = (p) => p.nom.split(" ")[0];
// ce que la personne fait, en un ou deux mots
export const fait = (p, S) => (S.mains.includes(p.pid) ? "A la main" : S.ecran?.de === p.pid ? "Montre son écran" : p.ou || "Est là");

export default function Escouade({ bureau = false }) {
  const S = useSalle(), V0 = useVocal(); const [ouv, setOuv] = useState(false); const [m, setM] = useState(montre()); const R = useRef(null);
  useEffect(() => surMontrer(setM), []);
  const L = [...S.presents].sort((a, b) => (b.pid === S.moi) - (a.pid === S.moi) || (b.pid === "hote") - (a.pid === "hote")); const autres = L.filter((p) => p.pid !== S.moi); const la = S.la && autres.length > 0;
  useEffect(() => { if (!la) setOuv(false); }, [la]);
  useEffect(() => { if (!ouv) return undefined; const k = (e) => { if (e.key === "Escape") { e.stopImmediatePropagation(); setOuv(false); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, [ouv]);
  if (!la) return null;
  const hote = S.moi === "hote", V = autres.slice(0, 5), reste = autres.length - V.length, peuvent = autres.filter((p) => p.peut), tous = peuvent.length > 0 && peuvent.every((p) => S.mains.includes(p.pid)), large = autres.length <= (bureau && m ? 2 : 3);
  const parler = (p) => { setOuv(false); ouvrirDiscussion({ fil: hote ? p.pid : p.pid === "hote" ? S.moi : "tous", v: salle.v?.id }); };
  const r = ouv && R.current?.getBoundingClientRect();
  return <><div className={"esc" + (large ? " large" : "")} data-prive data-testid="escouade">
    <button type="button" className="esc-b" ref={R} onClick={() => setOuv(!ouv)} aria-expanded={ouv} aria-label={`Avec toi : ${autres.map((p) => `${prenom(p)}, ${S.vocal[p.pid] ? "en vocal, " : ""}${fait(p, S).toLowerCase()}`).join(" ; ")}`} data-testid="escouade-ouvrir">
      {V.map((p) => <span key={p.pid} className={"esc-p" + (S.mains.includes(p.pid) ? " main" : "") + (V0.parle[p.pid] ? " parle" : "")} style={{ "--c": couleurDe(p.pid) }}><Tete nom={p.nom} photo={p.photo} />{S.mains.includes(p.pid) && <IoHandLeftOutline className="esc-m" aria-hidden="true" />}<span className="esc-t"><b>{prenom(p)}</b> {S.vocal[p.pid] ? (S.vocal[p.pid].muet ? "micro coupé" : "en vocal") : fait(p, S).toLowerCase()}</span></span>)}{reste > 0 && <span className="esc-r pc">+{reste}</span>}{autres.length > 3 && <span className="esc-r tel">+{autres.length - 3}</span>}</button><Vocal />
    {bureau && m && <button type="button" className="esc-stop" onClick={() => arreter()} data-testid="esc-arreter"><IoDesktopOutline size={16} aria-hidden="true" />Arrêter de montrer</button>}</div>
    {ouv && createPortal(<div className="cp esc-v" onPointerDown={(e) => { if (e.target === e.currentTarget) setOuv(false); }} data-prive>
      <section className="esc-f" role="dialog" aria-label="Ton escouade" style={r ? { "--x": `${Math.round(r.left)}px`, "--y": `${Math.round(r.bottom + 6)}px` } : undefined} data-testid="escouade-panneau">
        <header><h2>{L.length} ensemble</h2><button type="button" onClick={() => setOuv(false)} aria-label="Fermer"><IoClose size={24} /></button></header>
        <ul>{L.map((p) => { const moi = p.pid === S.moi, a = S.mains.includes(p.pid); const o = voix(p, S, V0); return <li key={p.pid} className={V0.parle[p.pid] ? "parle" : ""} style={{ "--c": couleurDe(p.pid) }} data-testid={`esc-${p.pid}`}><Tete nom={p.nom} photo={p.photo} t={50} /><span><b>{moi ? "Toi" : prenom(p)}</b><small>{o ? o + ", " : ""}{((x) => (o ? x.toLowerCase() : x))(moi && a ? "Tu as la main" : moi && S.ecran?.de === p.pid ? "Tu montres ton écran" : fait(p, S))}</small></span>
          {!moi && hote && !p.peut && <em>Visa {NOMV[p.niveau] || "limité"}</em>}{!moi && hote && p.peut && <button type="button" className={a ? "fort" : ""} onClick={() => (a ? passer(p.pid, false) : donner([p.pid]))} data-testid={`esc-main-${p.pid}`}><IoHandLeftOutline size={19} aria-hidden="true" />{a ? "Reprendre" : "Donner la main"}</button>}
          {!moi && <button type="button" className="ic" onClick={() => parler(p)} aria-label={`Écrire à ${prenom(p)}`} title={`Écrire à ${prenom(p)}`}><IoChatbubbleOutline size={21} /></button>}</li>; })}</ul>
        <Vocal long />
        <footer>{hote && <button type="button" onClick={() => { setOuv(false); cp.maj({ inviter: true }); }} data-testid="esc-inviter"><IoAdd size={22} aria-hidden="true" />Inviter</button>}
          {hote && peuvent.length > 1 && <button type="button" onClick={() => (tous ? passer(null) : donner(peuvent.filter((p) => !S.mains.includes(p.pid)).map((p) => p.pid)))} data-testid="esc-tous"><IoHandLeftOutline size={20} aria-hidden="true" />{tous ? "Reprendre à tous" : "La main à tous"}</button>}
          {hote && <button type="button" onClick={() => { setOuv(false); if (m) arreter(); else commencer(); }}><IoDesktopOutline size={20} aria-hidden="true" />{m ? "Arrêter de montrer" : "Montrer mon écran"}</button>}
          {!hote && S.ecran && S.ecran.de !== S.moi && !cp.lire().regarde && <button type="button" onClick={() => { setOuv(false); cp.maj({ regarde: true }); }}><IoDesktopOutline size={20} aria-hidden="true" />L'écran {de(S.ecran.nom.split(" ")[0])}</button>}
          {!hote && S.ecran && S.rang >= 3 && !S.mains.includes(S.moi) && <button type="button" onClick={() => { salle.dire("main-demande", {}); toast(`${S.ecran.nom.split(" ")[0]} voit ta demande`); }}><IoHandLeftOutline size={20} aria-hidden="true" />Demander la main</button>}
          <button type="button" onClick={() => { setOuv(false); cp.maj({ video: true }); }}><IoLogoYoutube size={20} aria-hidden="true" />Une vidéo ensemble</button></footer>
      </section></div>, document.body)}</>;
}
