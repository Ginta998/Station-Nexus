// Ma porte : l'image, la forme des battants, la lumière, la plaque et la phrase. L'aperçu est la vraie porte, qui s'ouvre pour essayer.
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoAdd, IoArrowBack, IoChevronForward, IoClose, IoNotifications } from "react-icons/io5";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { DECORS, FAMILLES, decorOf } from "@/lib/decors";
import { dit } from "@/lib/salle";
import { labConfirm } from "@/components/atelier/LabDialog";
import Battants from "./Battants";
import { FORMES, LUMIERES, habitPorte, styleLieu } from "./lieu";
import { reduire, son } from "./base";
import "./porte.css";

const VIDE = { forme: "emboite", lumiere: 0, plaque: "signe", signe: "", mot: "", decor: "", x: 50, y: 50, img: "", logo: "" };
const EXTRAITS = { mot: ["Sonne, on vient t'ouvrir", "Entre, il y a du thé", "Pousse la porte de l'imaginaire", "Frappe trois fois"] };
const alpha = async (f) => { const im = await createImageBitmap(f), k = Math.min(1, 480 / Math.max(im.width, im.height)); const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); return c.toDataURL("image/png"); };

export default function MaPorte({ onFermer }) {
  const [st, setSt] = useState(null); const [p, setP] = useState(VIDE); const depart = useRef(""); const [ou, setOu] = useState(""); const [ouvre, setOuvre] = useState(false); const [sonne, setSonne] = useState(false); const [att, setAtt] = useState(false); const [err, setErr] = useState(""); const [fam, setFam] = useState("tableaux"); const g = useRef(null);
  useEffect(() => { api.get("/voyage/ma-porte").then((r) => { const s = r.data.station, d = { ...VIDE, ...Object.fromEntries(Object.entries(s.deco || {}).filter(([, v]) => v != null)) }; setSt(s); setP(d); if (d.decor) setFam(decorOf(d.decor)?.fam || "tableaux"); depart.current = JSON.stringify(d); }).catch((e) => setErr(dit(e, "Ta porte ne répond pas. Réessaie dans un instant."))); }, []);
  const change = JSON.stringify(p) !== depart.current; const set = (x) => { setP((y) => ({ ...y, ...x })); son("hover", { gain: 0.4 }); };
  const quitter = async () => { if (change && !(await labConfirm("Quitter sans garder ta porte ?"))) return; onFermer(); }; const qR = useRef(quitter); qR.current = quitter;
  useEffect(() => { const f = (e) => { if (e.key !== "Escape") return; e.stopPropagation(); if (ou) setOu(""); else qR.current(); }; window.addEventListener("keydown", f, true); return () => window.removeEventListener("keydown", f, true); }, [ou]);
  const s = useMemo(() => st && { ...st, deco: p }, [st, p]);
  const essayer = () => { if (ouvre || sonne) return; setSonne(true); son("grant", { gain: 1 }); setTimeout(() => { setSonne(false); setOuvre(true); son("open", { rate: 0.6, lp: 2200, gain: 1.2 }); setTimeout(() => setOuvre(false), 2100); }, 1700); };
  const importer = async (f, quoi) => { if (!f) return; try { const u = quoi === "logo" ? await alpha(f) : await reduire(f, 1920); set(quoi === "logo" ? { logo: u, plaque: "image" } : { img: u, decor: "", x: 50, y: 50 }); } catch (_) { toast.error("Cette image ne s'ouvre pas"); } };
  const garder = async () => { setAtt(true); const neuve = (v) => (/^data:/.test(v) ? v : v ? null : ""); try { const r = await api.put("/voyage/ma-porte", { forme: p.forme, lumiere: p.lumiere, plaque: p.plaque === "image" && !p.logo ? "signe" : p.plaque, signe: p.signe, mot: p.mot, decor: p.decor, x: p.x, y: p.y, image: neuve(p.img), logo: neuve(p.logo) }, { timeout: 120000 }); depart.current = JSON.stringify(p); son("grant", { gain: 1 }); toast.success("Ta porte est posée"); window.dispatchEvent(new CustomEvent("nx-porte", { detail: r.data.station })); onFermer(); } catch (e) { toast.error(dit(e, "Ta porte n'est pas enregistrée. Réessaie.")); setAtt(false); } };
  // glisser l'aperçu cadre l'image
  const bas = (e) => { if (ou !== "image" || e.target.closest("button")) return; e.currentTarget.setPointerCapture(e.pointerId); const r = e.currentTarget.getBoundingClientRect(); g.current = { x: e.clientX, y: e.clientY, px: p.x, py: p.y, w: r.width, h: r.height }; };
  const bouge = (e) => { const d = g.current; if (!d) return; const b = (v) => Math.round(Math.max(0, Math.min(100, v))); setP((y) => ({ ...y, x: b(d.px - (e.clientX - d.x) / d.w * 130), y: b(d.py - (e.clientY - d.y) / d.h * 130) })); };
  const nomIm = p.img ? "La tienne" : p.decor ? decorOf(p.decor)?.label || "Un tableau" : st?.banniere ? "Ta bannière" : "Un tableau";
  const L = [["image", "L'image", nomIm], ["forme", "La forme", FORMES.find((x) => x[0] === p.forme)?.[1]], ["lumiere", "La lumière", LUMIERES[p.lumiere]?.[0]], ["plaque", "La plaque", p.plaque === "rien" ? "Aucune" : p.plaque === "image" ? "Ton logo" : p.signe || (st?.embleme || st?.artiste || st?.nom || "N")[0]], ["mot", "La phrase", p.mot || EXTRAITS.mot[0]]];
  let corps = null;
  if (ou === "image") corps = <><div className="mp-g"><label><IoAdd size={26} />Mon image<input type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={(e) => { importer(e.target.files?.[0], "img"); e.target.value = ""; }} data-testid="mp-fichier" /></label>{p.img && <button type="button" className="on" style={{ backgroundImage: habitImage(st, p) }} aria-label="Ton image" />}</div>
    <div className="mp-f" style={{ marginTop: 18 }}>{FAMILLES.filter(([k]) => DECORS.some((d) => d.fam === k)).map(([k, t]) => <button type="button" key={k} className={fam === k ? "on" : ""} onClick={() => setFam(k)}>{t}</button>)}</div>
    <div className="mp-g">{DECORS.filter((d) => d.fam === fam).map((d) => <button type="button" key={d.id} className={!p.img && p.decor === d.id ? "on" : ""} style={{ backgroundImage: `url(${d.thumb})` }} onClick={() => set({ decor: d.id, img: "", x: 50, y: 50 })} aria-label={d.label} title={d.label} data-testid={`mp-d-${d.id}`} />)}</div></>;
  else if (ou === "forme") corps = <div className="mp-formes">{FORMES.map(([k, t]) => { const x = { ...s, deco: { ...p, forme: k } }, h = habitPorte(x); return <button type="button" key={k} className={p.forme === k ? "on" : ""} onClick={() => set({ forme: k })} data-testid={`mp-f-${k}`}><span className={"pte mini" + h.className} style={h.style}><Battants s={x} /></span>{t}</button>; })}</div>;
  else if (ou === "lumiere") corps = <div className="mp-lum">{LUMIERES.map(([t, c], i) => <button type="button" key={t} className={p.lumiere === i ? "on" : ""} onClick={() => set({ lumiere: i })} data-testid={`mp-l-${i}`}><i style={{ "--l": c }} />{t}</button>)}</div>;
  else if (ou === "plaque") corps = <div className="mp-ch"><div className="mp-f">{[["signe", "Un signe"], ["image", "Ton logo"], ["rien", "Aucune"]].map(([k, t]) => <button type="button" key={k} className={p.plaque === k ? "on" : ""} onClick={() => set({ plaque: k })} data-testid={`mp-p-${k}`}>{t}</button>)}</div>
    {p.plaque === "signe" && <input className="mp-champ" value={p.signe} maxLength={3} onChange={(e) => setP({ ...p, signe: e.target.value })} placeholder={(st?.embleme || st?.artiste || "N")[0]} aria-label="Une à trois lettres" data-testid="mp-signe" />}
    {p.plaque === "image" && <label className="mot-go" style={{ display: "inline-flex", alignItems: "center" }}>{p.logo ? "Changer l'image" : "Choisir une image"}<input type="file" hidden accept="image/png,image/webp,image/jpeg" onChange={(e) => { importer(e.target.files?.[0], "logo"); e.target.value = ""; }} data-testid="mp-logo" /></label>}</div>;
  else if (ou === "mot") corps = <div className="mp-ch"><textarea className="mp-champ" rows={2} value={p.mot} maxLength={90} onChange={(e) => setP({ ...p, mot: e.target.value })} placeholder={EXTRAITS.mot[0]} aria-label="La phrase sur ta porte" data-testid="mp-mot" /><div className="mp-l" style={{ width: "100%" }}>{EXTRAITS.mot.map((t) => <button type="button" key={t} onClick={() => set({ mot: t })}><b style={{ fontWeight: 500, flexShrink: 1 }}>{t}</b></button>)}</div></div>;
  else corps = <div className="mp-l">{L.map(([k, t, v]) => <button type="button" key={k} onClick={() => { setOu(k); son("hover", { gain: 0.5 }); }} data-testid={`mp-${k}`}><b>{t}</b><small>{v}</small><IoChevronForward size={20} /></button>)}</div>;
  const h = s ? habitPorte(s) : {};
  return createPortal(<div className="cp mp" role="dialog" aria-label="Ma porte" data-prive data-testid="mp">
    <div className={"mp-vue" + (ou === "image" ? " bouge" : "")} onPointerDown={bas} onPointerMove={bouge} onPointerUp={() => { g.current = null; }} onPointerCancel={() => { g.current = null; }}>{ouvre && s && <div className="mp-dedans" style={styleLieu(s)}><h2>Chez {st.artiste || st.nom}</h2></div>}{s && <section className={"pte" + (sonne ? " p-attente" : "") + (ouvre ? " ouvre" : "") + h.className} style={h.style}><Battants s={s} /><div className="pte-t"><h2>{st.artiste || st.nom}</h2><p>{sonne ? "Ça sonne…" : p.mot || EXTRAITS.mot[0]}</p><span className="pte-son" aria-hidden="true"><IoNotifications size={27} />Sonner</span></div></section>}</div>
    <div className="mp-cote"><header>{ou ? <button type="button" className="mp-ic" onClick={() => setOu("")} aria-label="Retour" data-testid="mp-retour"><IoArrowBack size={24} /></button> : null}<h1>{ou ? L.find((x) => x[0] === ou)[1] : "Ma porte"}</h1><button type="button" className="mp-ic" onClick={quitter} aria-label="Fermer"><IoClose size={25} /></button></header>
      <div className="mp-corps" key={ou}>{err ? <p role="alert">{err}</p> : s ? corps : <p>Un instant…</p>}</div>
      {s && <div className="mp-pied"><button type="button" className="voir" onClick={essayer} data-testid="mp-essayer">L'essayer</button><button type="button" className="go" disabled={att || !change} style={!change ? { opacity: 0.45 } : undefined} onClick={garder} data-testid="mp-garder">{att ? "Un instant…" : "Garder"}</button></div>}</div>
  </div>, document.body);
}
const habitImage = (st, p) => (/^data:/.test(p.img) ? `url(${p.img})` : `url(${api.defaults.baseURL}/voyage/porte-image/${st.slug}/img?v=${p.img})`);
