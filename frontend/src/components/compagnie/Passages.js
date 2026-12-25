// En rentrant dans son Atelier : qui est passé pendant ton absence. Une fois par visite, puis c'est rangé.
import { useEffect, useState } from "react";
import { IoClose } from "react-icons/io5";
import { api } from "@/lib/api";
import { Tete } from "./Discussion";
import { ouvrirDiscussion } from "./etat";

export default function Passages({ cache }) {
  const [L, setL] = useState([]);
  useEffect(() => { let vie = true, t; const libre = () => !document.documentElement.dataset.splash && !document.querySelector(".nxos-splash:not(.fin),.nxs2,.at-dem");
    api.get("/admin/voyage-passages").then((r) => { if (!Array.isArray(r.data) || !r.data.length) return; const go = () => { if (!vie) return; if (!libre()) { t = setTimeout(go, 500); return; } setL(r.data); api.post("/admin/voyage-passages/vu").catch(() => {}); }; t = setTimeout(go, 1800); }).catch(() => {}); return () => { vie = false; clearTimeout(t); }; }, []);
  if (!L.length || cache) return null; // quelqu'un sonne : on lui répond d'abord
  return <section className="cp-sonne cp-pass" role="dialog" aria-label="Pendant ton absence" data-testid="cp-passages"><div><header><b>Pendant ton absence</b><button className="cp-ic" onClick={() => setL([])} aria-label="Fermer"><IoClose size={22} /></button></header>
    <ul>{L.slice(0, 5).map((x) => <li key={x.id}><Tete nom={x.nom} /><p><strong>{x.nom}</strong> {x.faits.slice(0, 3).join(", ")}</p>{x.actif && <button className="cp-lg" onClick={() => { setL([]); ouvrirDiscussion({ fil: x.id }); }}>Lui écrire</button>}</li>)}</ul></div></section>;
}
