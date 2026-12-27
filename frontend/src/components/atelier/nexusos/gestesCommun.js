// Les pièces communes des pages du dock : une porte (grande image), une tuile (une affiche).
import { IoArrowForward, IoCheckmark, IoOptionsOutline } from "react-icons/io5";
import { decorOf } from "@/lib/decors";
export const fond = (k) => { const d = decorOf(k); return d ? { backgroundImage: `url(${d.full || d.thumb})` } : undefined; };
export const url = (u) => (u ? { backgroundImage: `url(${JSON.stringify(u)})` } : undefined);
export function Porte({ im, t, s, neuf, i, onClick, id, children }) {
  return <button className={"gs-p" + (neuf ? " neuf" : "")} style={{ ...im, animationDelay: i * 0.05 + "s" }} onClick={onClick} data-testid={id}><span>{neuf && <em>Nouveau</em>}<b>{t}</b>{s && <small>{s}</small>}{children}</span></button>;
}
export function Tuile({ im, t, s, onClick, id, on }) {
  return <button className={"gs-t" + (on ? " on" : "")} onClick={onClick} data-testid={id}><span className="gs-im" style={im}>{!im && <i>{(t || "?")[0]}</i>}</span><b>{t}</b>{s && <small>{s}</small>}</button>;
}
// la même entrée vers le Simulateur, sur chaque page de C.S.C ; il s'ouvre sur ce que la page montre
export function VersSimu({ setEtape, de = "", s = "Combien ça peut te rapporter" }) {
  return <button className="gs-l" onClick={() => setEtape("simuler" + (de && ":" + de))} data-testid="mc-simuler"><IoOptionsOutline size={24} aria-hidden="true" /><span style={{ flex: 1 }}><b>Simulateur</b><small>{s}</small></span><IoArrowForward size={22} aria-hidden="true" /></button>;
}
// ouvert ou fermé : le mot est écrit, jamais la couleur seule
export function Inter({ t, s, on, onChange, att, id }) {
  return <button type="button" role="switch" aria-checked={on} className={`mc-i${on ? " on" : ""}`} disabled={att} onClick={() => onChange(!on)} data-testid={id}><span><b>{t}</b><small>{s}</small></span><strong><i aria-hidden="true">{on && <IoCheckmark size={24} />}</i>{on ? "Ouvert" : "Fermé"}</strong></button>;
}
