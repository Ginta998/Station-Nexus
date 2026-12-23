import { useEffect, useRef, useState } from "react";
import { IoCheckmark, IoSearch } from "react-icons/io5";
import { atelierApi } from "@/lib/atelier";
import indigo from "@/assets/albums/indigo.webp";
import "@/components/atelier/nexusos/disques.css";

// 23 déc. (Brichel : « un petit widget musique, tout simple, juste pour entreposer mes albums préférés, un vinyle ») :
// un seul vinyle à la fois, sa pochette et son disque qui dépasse. Glisser (ou toucher la pochette) passe au suivant.
// Les albums sont gardés dans S.disques (ils suivent le compte), et servent à chaque widget « Mes vinyles ».
export const DISQUES_MAX = 100;
export const EX_DISQUES = [{ id: "ex", titre: "Indigo Dream", artiste: "Purple Cat", img: indigo }];
const lire = () => { try { const L = JSON.parse(localStorage.getItem("nx-os-1") || "{}").disques; return Array.isArray(L) ? L : []; } catch (_) { return []; } };
const poser = (L) => { window.dispatchEvent(new CustomEvent("nx-os-set", { detail: { disques: L } })); setTimeout(() => window.dispatchEvent(new Event("nx-disques-maj")), 30); };
function useDisques() { const [L, setL] = useState(lire); useEffect(() => { const f = () => setL(lire()); window.addEventListener("nx-disques-maj", f); window.addEventListener("storage", f); return () => { window.removeEventListener("nx-disques-maj", f); window.removeEventListener("storage", f); }; }, []); return L; }
const fond = (u) => (u ? { backgroundImage: `url(${JSON.stringify(u)})` } : undefined);
const Disque = ({ d, seul = false }) => (
  <span className={"vy-obj" + (seul ? " seulement" : "")}><i className="vy-disque" aria-hidden="true"><i className="vy-rond" style={fond(d.img)} /></i>
    {!seul && <span className={"vy-poch" + (d.img ? "" : " nu")} style={fond(d.img)}>{!d.img && <b>{d.titre}</b>}</span>}</span>);
// 23 déc. (Brichel : « vraiment que le vinyle, sans fond, comme quand tu poses un vinyle chez toi, avec un petit socle »)
const SOCLES = [["", "Chêne"], ["noyer", "Noyer"], ["noir", "Bois noir"], ["verre", "Verre"], ["fume", "Verre fumé"], ["acier", "Acier"], ["laiton", "Laiton"], ["marbre", "Marbre"], ["beton", "Béton"], ["theme", "Ton thème"], ["aucun", "Sans socle"]];
const Socle = ({ m = "" }) => (m === "aucun" ? null : <i className={"vy-socle" + (m ? " " + m : "")} aria-hidden="true" />);

export function Vinyles({ s, w }) {
  const mes = useDisques(); const L = w?.ex && !mes.length ? w.ex : mes; const n = L.length;
  const [i, setI] = useState(0); const [sens, setSens] = useState(1); const x0 = useRef(null); const t1 = L[0]?.id; useEffect(() => { setI(0); }, [t1]); const k = n ? ((i % n) + n) % n : 0; const d = L[k]; const pose = w?.v === "socle" || w?.v === "disque"; const cl = pose ? " pose " + w.v : "";
  const va = (p) => { if (n < 2) return; setSens(p); setI(k + p); };
  if (!n) return (<button className={"wi vy vy-vide" + cl} data-stop onClick={() => window.dispatchEvent(new CustomEvent("nx-wg-perso", { detail: w?.id }))} aria-label="Mes vinyles : choisir tes albums" data-testid="vinyles-vide"><i className="vy-disque seul" aria-hidden="true"><i className="vy-rond" /></i>{pose ? <Socle m={w.socle} /> : <span>Tes albums préférés</span>}</button>);
  return (<div className={"wi vy " + s + cl} data-testid="widget-vinyles">
    <button className="vy-scene" data-stop key={d.id + k} style={{ "--sens": sens }} aria-label={`${d.titre}${d.artiste ? ", " + d.artiste : ""}${n > 1 ? ". Toucher pour le suivant" : ""}`}
      onPointerDown={(e) => { x0.current = e.clientX; }} onPointerUp={(e) => { const dx = x0.current == null ? 0 : e.clientX - x0.current; x0.current = null; va(dx > 30 ? -1 : 1); }}
      onKeyDown={(e) => { if (e.key === "ArrowLeft") { e.preventDefault(); va(-1); } if (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") { e.preventDefault(); va(1); } }}><Disque d={d} seul={w?.v === "disque"} /></button>
    {pose && <Socle m={w.socle} />}
    {s !== "s" && !pose && <span className="vy-t"><b>{d.titre}</b>{d.artiste && <small>{d.artiste}</small>}{n > 1 && <em>{k + 1} / {n}</em>}</span>}
  </div>);
}

// le crayon : chercher un album (sa pochette arrive avec), ou l'ajouter à la main ; retirer, changer l'ordre
export function VinylesPerso({ w, save, onClose, haut = null }) {
  const [, maj] = useState(0); const pose = w?.v === "socle" || w?.v === "disque";
  const L = useDisques(); const [q, setQ] = useState(""); const [res, setRes] = useState(null); const [etat, setEtat] = useState(""); const [main, setMain] = useState(null); const tour = useRef(0);
  const a = (d) => L.some((x) => x.id === d.id);
  const bascule = (d) => { if (a(d)) return poser(L.filter((x) => x.id !== d.id)); if (L.length >= DISQUES_MAX) return setEtat(`${DISQUES_MAX} albums au maximum.`); return poser([d, ...L]); };
  const bouge = (j, p) => { const M = [...L], t = j + p; if (t < 0 || t >= M.length) return; [M[j], M[t]] = [M[t], M[j]]; poser(M); };
  const chercher = async () => { const t = q.trim(); if (!t) return; const no = ++tour.current; setEtat("Recherche…"); setRes(null);
    try { const r = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(t)}&entity=album&country=FR&limit=24`); const j = await r.json(); if (no !== tour.current) return;
      const R = (j.results || []).filter((x) => x.collectionId && /^https:\/\//.test(x.artworkUrl100 || "")).map((x) => ({ id: "i" + x.collectionId, titre: String(x.collectionName || "").slice(0, 90), artiste: String(x.artistName || "").slice(0, 80), img: x.artworkUrl100.replace("100x100", "600x600") }));
      setRes(R); setEtat(R.length ? "" : "Rien de ce nom."); } catch (_) { if (no === tour.current) { setRes([]); setEtat("La recherche n'a pas répondu. Tu peux l'ajouter à la main."); } } };
  const image = async (f) => { if (!f || !/^image\//.test(f.type)) return; setMain((m) => ({ ...m, envoi: true })); const up = await atelierApi.upload(f).catch(() => null); setMain((m) => ({ ...m, envoi: false, img: up?.url || m.img || "" })); if (!up?.url) setEtat("L'image n'a pas pu partir."); };
  return (<div className="hp-ov" onClick={(e) => { if (!e.target.closest(".hp-p")) onClose(); }}><div className="hp-p" role="dialog" aria-label="Mes vinyles" data-testid="vinyles-perso">
    <header><b>Mes vinyles</b><button className="hp-x" onClick={onClose} aria-label="Fermer">✕</button></header>
    {haut}
    {pose && <><small className="hp-h">LE SOCLE</small><div className="vy-so" role="radiogroup" aria-label="Le socle">{SOCLES.map(([k, n]) => <button key={k || "bois"} role="radio" aria-checked={(w.socle || "") === k} className={(w.socle || "") === k ? "on" : ""} onClick={() => { w.socle = k; save(); maj((x) => x + 1); }} data-testid={"socle-" + (k || "bois")}><span><Socle m={k} /></span><b>{n}</b></button>)}</div></>}
    <small className="hp-h">AJOUTER UN ALBUM</small>
    <form className="vy-q" onSubmit={(e) => { e.preventDefault(); chercher(); }}><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Artiste, album" aria-label="Chercher un album" data-testid="vinyles-q" /><button aria-label="Chercher"><IoSearch size={18} /></button></form>
    {etat && <p className="vy-etat" role="status">{etat}</p>}
    {res?.length > 0 && <div className="vy-g">{res.map((d) => <button key={d.id} className={a(d) ? "on" : ""} aria-pressed={a(d)} onClick={() => bascule(d)}><span style={fond(d.img)}>{a(d) && <i><IoCheckmark size={16} /></i>}</span><b>{d.titre}</b><small>{d.artiste}</small></button>)}</div>}
    {main ? <div className="vy-main">
      <label className="vy-im" style={fond(main.img)}><input type="file" accept="image/*" hidden onChange={(e) => { image(e.target.files[0]); e.target.value = ""; }} />{main.envoi ? "Envoi…" : !main.img && "Pochette"}</label>
      <span><input value={main.titre} onChange={(e) => setMain({ ...main, titre: e.target.value })} placeholder="Album" aria-label="Album" /><input value={main.artiste} onChange={(e) => setMain({ ...main, artiste: e.target.value })} placeholder="Artiste" aria-label="Artiste" />
        <button className="on" disabled={!main.titre.trim() || main.envoi} onClick={() => { poser([{ id: "m" + Date.now().toString(36), titre: main.titre.trim().slice(0, 90), artiste: main.artiste.trim().slice(0, 80), img: main.img || "" }, ...L].slice(0, DISQUES_MAX)); setMain(null); }}>Ajouter</button></span></div>
      : <button className="hp-ret" onClick={() => setMain({ titre: q, artiste: "", img: "" })} data-testid="vinyles-main">L'ajouter à la main</button>}
    {L.length > 0 && <><small className="hp-h">TES ALBUMS · {L.length}</small>
      <ul className="vy-l">{L.map((d, j) => <li key={d.id}><i style={fond(d.img)} /><span><b>{d.titre}</b><small>{d.artiste}</small></span><button onClick={() => bouge(j, -1)} disabled={!j} aria-label={`Monter ${d.titre}`}>↑</button><button onClick={() => bouge(j, 1)} disabled={j === L.length - 1} aria-label={`Descendre ${d.titre}`}>↓</button><button onClick={() => poser(L.filter((x) => x.id !== d.id))} aria-label={`Retirer ${d.titre}`}>✕</button></li>)}</ul></>}
  </div></div>);
}
