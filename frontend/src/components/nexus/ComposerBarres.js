// Les repères de Composer dans la page : au-dessus de chaque bloc et de chaque rangée, et l'endroit où en ajouter une.
import { toast } from "sonner";
import { IoAdd, IoPencil, IoEyeOffOutline, IoChevronDown, IoChevronUp, IoClose, IoAlbumsOutline, IoColorPaletteOutline } from "react-icons/io5";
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
    <span className="cbr-n"><b>{titre}</b><small>{d?.[1] || (r.o ? "Objets" : "Cartes")}</small></span>
    <button type="button" className="cbr-i" disabled={!i} onClick={() => { garder({ rangees: bouge(R, i, -1) }); versRangee(r.id); }} aria-label={`Monter ${titre}`}><IoChevronUp size={22} /></button>
    <button type="button" className="cbr-i" disabled={i === R.length - 1} onClick={() => { garder({ rangees: bouge(R, i, 1) }); versRangee(r.id); }} aria-label={`Descendre ${titre}`}><IoChevronDown size={22} /></button>
    <button type="button" className="cbr-i" onClick={() => oter(R, r, i, titre)} aria-label={`Retirer ${titre}`} data-testid={"compo-oter-" + i}><IoClose size={22} /></button>
    <button type="button" className="cbr-m" onClick={() => { garder({ rangees: R }); regler(r.id); }} aria-label={`Modifier ${titre}`} title="Modifier" data-testid={"compo-modifier-" + i}><IoPencil size={19} /></button></div>);
}
export function Ajouter({ i, R }) {
  const neuve = () => { const r = { id: "r" + Date.now().toString(36), s: { w: [] }, o: 0, v: "face", neuf: 1 }; const N = [...R]; N.splice(i, 0, r); garder({ rangees: N }); regler(r.id); };
  return <button type="button" className="cbr-a" onClick={neuve} data-testid={"compo-ajouter-" + i}><IoAdd size={24} />Ajouter une rangée</button>;
}
export const Vide = () => <p className="cbr-v">Choisis des œuvres : la rangée se remplit ici.</p>;

// au-dessus de chaque bloc de l'accueil
export function BarreBloc({ nom, haut, bas, onMonter, onDescendre, onCacher, onRegler, k }) {
  return (<div className="cbr cbr-b" data-testid={"compo-bloc-" + k}><span className="cbr-n"><b>{nom}</b></span>
    <button type="button" className="cbr-i" disabled={haut} onClick={onMonter} aria-label={`Monter ${nom}`}><IoChevronUp size={22} /></button>
    <button type="button" className="cbr-i" disabled={bas} onClick={onDescendre} aria-label={`Descendre ${nom}`}><IoChevronDown size={22} /></button>
    {onCacher && <button type="button" className="cbr-m doux" onClick={onCacher} aria-label={`Cacher ${nom}`} title="Cacher" data-testid={"compo-cacher-" + k}><IoEyeOffOutline size={21} /></button>}
    {onRegler && <button type="button" className="cbr-m" onClick={onRegler} aria-label={`Modifier ${nom}`} title="Modifier" data-testid={"compo-regler-" + k}><IoPencil size={19} /></button>}</div>);
}
// l'entrée, pour l'artiste seulement : deux boutons qui ne se confondent pas
