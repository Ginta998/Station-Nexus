import { useEffect, useRef, useState } from "react";
import { modelesPartage, quandLibre, visuel } from "@/lib/affiche/partage";
import { CARD_LAYOUTS, palOf, shareCardBlob } from "@/lib/shareCard";
import "@/components/affiche/choix.css";

// Tous les modèles de visuels, en vraies miniatures de l'œuvre : on choisit avec les yeux. Une miniature se peint quand elle arrive à l'écran.
let file = Promise.resolve(); const enFile = (f) => (file = file.then(() => new Promise((r) => setTimeout(r, 8))).then(quandLibre).then(f).catch(() => null));
function Mini({ faire, nom, on, onClick, testid }) {
  const r = useRef(null); const [u, setU] = useState("");
  useEffect(() => { let vif = true, fini = ""; const io = new IntersectionObserver((e) => { if (!e[0].isIntersecting) return; io.disconnect(); enFile(async () => { if (!vif) return; const x = await faire(); if (x && vif) { fini = x; setU(x); } else if (x?.startsWith("blob:")) URL.revokeObjectURL(x); }); }, { rootMargin: "240px" }); io.observe(r.current); return () => { vif = false; io.disconnect(); if (fini.startsWith?.("blob:")) URL.revokeObjectURL(fini); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <button type="button" ref={r} className={on ? "on" : ""} aria-pressed={on} onClick={onClick} data-testid={testid}><span>{u && <img src={u} alt="" />}</span><b>{nom}</b></button>;
}
export default function ChoixVisuel({ item, layout = "", dit = {}, carte, onChoisir, sans = [], avant = null }) {
  const [M, setM] = useState([]); useEffect(() => { let ok = true; modelesPartage(item).then((L) => ok && setM(L)).catch(() => {}); return () => { ok = false; }; }, [item.id, item.updated_at]); // eslint-disable-line react-hooks/exhaustive-deps
  const pal = palOf(item) || { paper: "#0b0c10", ink: "#f1f2f5", hl: "#d4b26a", ft: "Playfair Display", fu: "Manrope", fb: "Manrope", ws: "" };
  return <div className="cvi" data-testid="choix-visuel">{avant}
    {CARD_LAYOUTS.filter(([k]) => !sans.includes(k)).map(([k, n]) => <Mini key={k} nom={n} on={layout === k} onClick={() => onChoisir(k)} testid={`card-layout-${k}`} faire={() => shareCardBlob({ layout: k, size: "story", title: item.title, pal, days: -1, ...carte, reduit: 0.25 }).then((b) => b && URL.createObjectURL(b))} />)}
    {M.map((m) => <Mini key={m.cle} nom={m.nom} on={layout === "m:" + m.cle} onClick={() => onChoisir("m:" + m.cle, m)} testid={`card-modele-${m.cle}`} faire={() => visuel(item, m, "story", dit, 260)} />)}</div>;
}
