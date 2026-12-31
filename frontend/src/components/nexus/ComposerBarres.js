// Les repères de Composer dans la page : au-dessus de chaque bloc et de chaque rangée, et l'endroit où en ajouter une.
import { toast } from "sonner";
import { IoAdd, IoChevronDown, IoChevronUp, IoClose, IoAlbumsOutline, IoColorPaletteOutline } from "react-icons/io5";
import { compo, dispoDe, garder, ouvrirCompo, vraieDispo } from "@/lib/accueil";
import "@/components/nexus/composer.css";

// sous la barre du menu quand elle reste en haut de l'écran
export const allerA = (e) => { if (!e) return; const h = document.querySelector(".sx-header"), c = h && getComputedStyle(h), b = c?.position === "sticky" ? h.offsetHeight : 0; window.scrollTo({ top: Math.max(0, e.getBoundingClientRect().top + window.scrollY - b - 14), behavior: window.matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); };
export const versRangee = (id) => setTimeout(() => allerA(document.getElementById("rg-" + id)), 90);
export const regler = (id, et = 0) => { compo({ sel: id, et }); versRangee(id); };
const bouge = (L, i, d) => { const N = [...L]; [N[i], N[i + d]] = [N[i + d], N[i]]; return N; };
const oter = (R, r, i, titre) => { garder({ rangees: R.filter((x) => x.id !== r.id) }); compo({ sel: "" });
  toast(`« ${titre} » est retirée`, { duration: 9000, action: { label: "Remettre", onClick: () => { const N = R.filter((x) => x.id !== r.id); N.splice(i, 0, r); garder({ rangees: N }); versRangee(r.id); } } }); };

export function BarreRangee({ r, i, R, n, titre }) {
  const d = dispoDe(r).find(([k]) => k === vraieDispo(r, n));
  return (<div className="cbr cbr-r" data-testid={"compo-barre-" + i}>
    <span className="cbr-n"><b>{r.o ? "Objets" : "Cartes"}</b><small>{(d?.[1] || "").toLowerCase()}</small></span>
    <button type="button" className="cbr-i" disabled={!i} onClick={() => { garder({ rangees: bouge(R, i, -1) }); versRangee(r.id); }} aria-label={`Monter ${titre}`}><IoChevronUp size={22} /></button>
    <button type="button" className="cbr-i" disabled={i === R.length - 1} onClick={() => { garder({ rangees: bouge(R, i, 1) }); versRangee(r.id); }} aria-label={`Descendre ${titre}`}><IoChevronDown size={22} /></button>
    <button type="button" className="cbr-i" onClick={() => oter(R, r, i, titre)} aria-label={`Retirer ${titre}`} data-testid={"compo-oter-" + i}><IoClose size={22} /></button>
    <button type="button" className="cbr-m" onClick={() => { garder({ rangees: R }); regler(r.id); }} data-testid={"compo-modifier-" + i}>Modifier</button></div>);
}
export function Ajouter({ i, R }) {
  const neuve = () => { const r = { id: "r" + Date.now().toString(36), s: { w: [] }, o: 0, v: "face", neuf: 1 }; const N = [...R]; N.splice(i, 0, r); garder({ rangees: N }); regler(r.id); };
  return <button type="button" className="cbr-a" onClick={neuve} data-testid={"compo-ajouter-" + i}><IoAdd size={24} />Ajouter une rangée ici</button>;
}
export const Vide = () => <p className="cbr-v">Choisis des œuvres : la rangée se remplit ici.</p>;

// au-dessus de chaque bloc de l'accueil
export function BarreBloc({ nom, haut, bas, onMonter, onDescendre, onCacher, onRegler, k }) {
  return (<div className="cbr cbr-b" data-testid={"compo-bloc-" + k}><span className="cbr-n"><b>{nom}</b></span>
    <button type="button" className="cbr-i" disabled={haut} onClick={onMonter} aria-label={`Monter ${nom}`}><IoChevronUp size={22} /></button>
    <button type="button" className="cbr-i" disabled={bas} onClick={onDescendre} aria-label={`Descendre ${nom}`}><IoChevronDown size={22} /></button>
    {onCacher && <button type="button" className="cbr-m doux" onClick={onCacher} data-testid={"compo-cacher-" + k}>Cacher</button>}
    {onRegler && <button type="button" className="cbr-m" onClick={onRegler} data-testid={"compo-regler-" + k}>Modifier</button>}</div>);
}
// l'entrée, pour l'artiste seulement : deux boutons qui ne se confondent pas
export function Entree() {
  return (<div className="cbr-e" data-testid="compo-entree">
    <button type="button" onClick={ouvrirCompo} data-testid="compo-ouvrir"><IoAlbumsOutline size={30} aria-hidden="true" /><span><b>Composer mon accueil</b><small>Ce que je montre : mes rangées, leur ordre</small></span></button>
    <button type="button" onClick={() => window.dispatchEvent(new Event("nx-studio"))} data-testid="compo-theme"><IoColorPaletteOutline size={30} aria-hidden="true" /><span><b>Changer le thème</b><small>À quoi ça ressemble : cartes, couleurs, sons</small></span></button></div>);
}
