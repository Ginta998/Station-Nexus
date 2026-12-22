import { useEffect, useRef, useState } from "react";
import { IoChevronDown, IoCheckmark } from "react-icons/io5";
import "@/components/atelier/menuSections.css";

// 22 déc. (Brichel : « les sections sont beaucoup trop serrées, il faut juste faire un menu ») : sur téléphone et tablette étroite,
// les onglets d'un artefact deviennent un seul bouton (la section où l'on est) qui ouvre la liste. Sur PC, les onglets restent.
// items : [[clé, nom, kanji?]…]
export default function MenuSections({ items, value, onChange, label = "Sections", testid = "menu-sections" }) {
  const [ouvert, setOuvert] = useState(false); const ref = useRef(null);
  const cur = items.find(([k]) => k === value) || items[0];
  useEffect(() => {
    if (!ouvert) return undefined;
    const dehors = (e) => { if (!ref.current?.contains(e.target)) setOuvert(false); };
    const cle = (e) => { if (e.key === "Escape") { e.stopPropagation(); setOuvert(false); } };
    document.addEventListener("pointerdown", dehors, true); document.addEventListener("keydown", cle, true);
    return () => { document.removeEventListener("pointerdown", dehors, true); document.removeEventListener("keydown", cle, true); };
  }, [ouvert]);
  return (
    <div className={"mns" + (ouvert ? " on" : "")} ref={ref}>
      <button type="button" className="mns-b" onClick={() => setOuvert((o) => !o)} aria-haspopup="menu" aria-expanded={ouvert} aria-label={`${label} : ${cur?.[1] || ""}`} data-testid={testid}>
        {cur?.[2] && <i aria-hidden="true">{cur[2]}</i>}<span>{cur?.[1]}</span><IoChevronDown size={16} aria-hidden="true" />
      </button>
      {ouvert && <div className="mns-l" role="menu" aria-label={label}>{items.map(([k, l, kj]) => (
        <button key={k} type="button" role="menuitemradio" aria-checked={k === value} className={k === value ? "on" : ""} onClick={() => { setOuvert(false); onChange(k); }} data-testid={`${testid}-${k}`}>
          {kj && <i aria-hidden="true">{kj}</i>}<span>{l}</span>{k === value && <IoCheckmark size={17} aria-hidden="true" />}
        </button>))}</div>}
    </div>
  );
}

// la barre d'un artefact : elle s'efface quand on descend, revient dès qu'on remonte (et toujours en haut de la page)
export function useBarreQuiSEfface(ref) {
  const [cachee, setCachee] = useState(false);
  useEffect(() => {
    let h = ref.current?.parentElement; while (h && h !== document.body) { const o = getComputedStyle(h).overflowY; if (o === "auto" || o === "scroll") break; h = h.parentElement; }
    const cible = h && h !== document.body ? h : window; const y = () => (cible === window ? window.scrollY : h.scrollTop);
    let av = y(), cumul = 0;
    const f = () => { const n = y(), d = n - av; av = n; if (n < 70) { cumul = 0; setCachee(false); return; }
      cumul = Math.sign(d) === Math.sign(cumul) ? cumul + d : d; if (cumul > 24) setCachee(true); else if (cumul < -14) setCachee(false); };
    cible.addEventListener("scroll", f, { passive: true }); return () => cible.removeEventListener("scroll", f);
  }, [ref]);
  return cachee;
}
