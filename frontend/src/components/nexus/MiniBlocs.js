// Chaque modèle de bloc en petit, avec les vraies images et les polices du thème : on voit ce qu'on ajoute (1er janv. 2027, Brichel).
import { bgUrl } from "@/lib/api";
import "@/components/nexus/miniBlocs.css";
import "@/components/nexus/blocsLibres.css";
import "@/components/nexus/anime.css";
const nomStation = () => document.querySelector(".ct-title")?.textContent?.trim() || "Station";
const L = ({ n = 3 }) => <span className="mb-li">{Array.from({ length: n }, (_, i) => <i key={i} />)}</span>;
export default function MiniBloc({ k, v, list, covers }) {
  const A = list.map((x) => covers[x.id]).filter(Boolean), P = [...list.filter((x) => x.it?.has_bg).map((x) => bgUrl(x.id, x.it.updated_at)), ...A], i = (n, t = P) => ({ backgroundImage: `url("${t[n % Math.max(1, t.length)] || ""}")` });
  const D = {
    entete: () => <><b>{nomStation()}</b>{v !== "geant" && <small>Ma devise</small>}</>,
    une: () => <>{v === "eventail" ? [2, 1, 0].map((n) => <span key={n} className="im" style={i(n)} />) : <span className="im" style={i(0)} />}<span className="tx"><s /><s /><u /></span></>,
    sortie: () => <>{v === "carte" && <span className="im" style={i(1, A)} />}<span className="tx"><b>12 : 08 : 45</b><small>Bientôt</small></span></>,
    univers: () => <>{[0, 1, 2].map((n) => <span key={n} className="im" style={i(n)} />)}</>,
    journal: () => <>{[0, 1, 2].map((n) => <span key={n} className="ca"><span className="im" style={i(n)} /><L n={2} /></span>)}</>,
    vision: () => <><b>Ce que je crée</b>{v !== "citation" && <L />}</>,
    embarquement: () => <><span className="bi"><b>Visiteur</b><L n={2} /></span></>,
    generique: () => <><b>{v === "carton" ? "Fin" : nomStation()}</b><L n={3} /></>,
    "t:": () => <><span className="im" style={i(0)} /><span className="tx"><b>{v === "mot" ? "Bienvenue" : "Ton titre"}</b><L n={2} /></span></>,
    soutien: () => ["cartes", "main", "seule", "coupon"].includes(v) ? <><b>{v === "main" ? "" : "Soutenir"}</b><span className="cts">{(v === "main" || v === "cartes" ? ["#7a5cff", "#e5484d", "#4089ff"] : ["#4089ff"]).map((c) => <span key={c} className="ct" style={{ "--c": c }} />)}</span></> : <><b>{v === "lettre" ? "Merci à toi" : "Fais vivre la Station"}</b>{v === "lettre" ? <L /> : <u />}</>,
  }[k];
  const mot = k === "entete" ? nomStation() : "création"; return <span className={`mb mb-${k === "t:" ? "texte" : k} v-${v}`} style={{ "--w": Math.max(5, ...mot.split(/\s+/).map((m) => m.length)) }} aria-hidden="true">{D?.()}</span>;
}
