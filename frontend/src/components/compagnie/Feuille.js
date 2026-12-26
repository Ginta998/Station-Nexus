// La feuille : écrire ou dessiner tout de suite, là où tu es (26 déc. 2026, Brichel : « un outil pour créer rapidement, comme pendant une incursion »).
// Elle remplace la « capture express » : une seule feuille, pour une idée dite, photographiée, écrite ou dessinée. Rei la sort quand on bloque ; elle s'ouvre aussi pendant une incursion.
// Ce qu'on garde part dans l'Inbox, en privé. Fermée par erreur, elle se rouvre comme elle était.
//   window.dispatchEvent(new CustomEvent("nx-feuille", { detail: { mode: "ecrire" | "dessiner", idee: "", min: 8 } }))
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoArrowUndo, IoBrush, IoCameraOutline, IoClose, IoCreateOutline, IoMicOutline, IoRefresh } from "react-icons/io5";
import { atelierApi, mediaFromUpload } from "@/lib/atelier";
import { adapt } from "@/components/equipe/memoire";
import { DEFIS } from "@/data/equipe/defis";
import { useRetour } from "./retour";

const PAPIER = "#f4efe4", ENCRES = [["#1b1a18", "Noir"], ["#b3261e", "Rouge"], ["#1f4e9c", "Bleu"], ["#2f7a4d", "Vert"], ["#d9982b", "Ocre"], [PAPIER, "Gomme"]], TAILLES = [[3, "Fin"], [9, "Moyen"], [26, "Large"]];
const forme = () => (window.innerHeight > window.innerWidth ? 3 / 4 : 4 / 3); // debout sur téléphone, couchée sur ordinateur ; elle ne change plus une fois le dessin commencé
const VIDE = () => ({ texte: "", traits: [], idee: "", debut: 0, r: 0 }); let garde = VIDE(); // ce qui est sur la feuille, tant qu'on ne l'a pas gardée ni effacée
const tirer = (sauf) => { const L = DEFIS.map((d) => adapt(d, "rei")).filter((d) => d !== sauf); return L[Math.floor(Math.random() * L.length)]; };

// les traits sont gardés en proportions : la feuille peut changer de taille (téléphone tourné) sans rien perdre
function peindre(c, L, w, h) { const x = c.getContext("2d"); x.fillStyle = PAPIER; x.fillRect(0, 0, w, h); L.forEach((t) => trait(x, t, w, h)); }
function trait(x, t, w, h, de = 0) {
  const P = t.p, k = Math.sqrt(w * h) / 700; x.strokeStyle = x.fillStyle = t.c; x.lineCap = x.lineJoin = "round"; x.lineWidth = t.t * k;
  if (P.length === 1) { x.beginPath(); x.arc(P[0][0] * w, P[0][1] * h, (t.t * k) / 2, 0, 7); x.fill(); return; }
  x.beginPath(); const i0 = Math.max(0, de - 2); x.moveTo(P[i0][0] * w, P[i0][1] * h);
  for (let i = i0 + 1; i < P.length - 1; i++) x.quadraticCurveTo(P[i][0] * w, P[i][1] * h, ((P[i][0] + P[i + 1][0]) / 2) * w, ((P[i][1] + P[i + 1][1]) / 2) * h);
  const z = P[P.length - 1]; x.lineTo(z[0] * w, z[1] * h); x.stroke();
}

function Dessin({ traits, setTraits }) {
  const c = useRef(null), T = useRef(traits), cur = useRef(null); T.current = traits; const [enc, setEnc] = useState(ENCRES[0][0]); const [ta, setTa] = useState(TAILLES[0][0]); const [ra] = useState(() => { if (!garde.r || !traits.length) garde.r = forme(); return garde.r; });
  const poser = useCallback(() => { const e = c.current; if (!e) return; const d = Math.min(2, window.devicePixelRatio || 1), w = Math.round(e.clientWidth * d), h = Math.round(e.clientHeight * d); if (!w || !h) return; if (e.width !== w || e.height !== h) { e.width = w; e.height = h; } peindre(e, T.current, w, h); }, []);
  useLayoutEffect(poser, [traits, poser]); useEffect(() => { const o = new ResizeObserver(poser); o.observe(c.current); return () => o.disconnect(); }, [poser]);
  const pt = (e) => { const r = c.current.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  const bas = (e) => { if (cur.current || (e.pointerType === "mouse" && e.button)) return; e.preventDefault(); try { c.current.setPointerCapture(e.pointerId); } catch (_) { /* rien */ } cur.current = { id: e.pointerId, c: enc, t: enc === PAPIER ? ta * 2.4 : ta, p: [pt(e)] }; trait(c.current.getContext("2d"), cur.current, c.current.width, c.current.height); };
  const va = (e) => { const t = cur.current; if (!t || t.id !== e.pointerId) return; const n = t.p.length; (e.nativeEvent.getCoalescedEvents?.() || []).forEach((k) => t.p.push(pt(k))); if (t.p.length === n) t.p.push(pt(e)); trait(c.current.getContext("2d"), t, c.current.width, c.current.height, n); };
  const haut = (e) => { const t = cur.current; if (!t || t.id !== e.pointerId) return; cur.current = null; setTraits([...T.current, { c: t.c, t: t.t, p: t.p }]); };
  return <><canvas ref={c} className="fe-c" style={{ "--r": ra }} onPointerDown={bas} onPointerMove={va} onPointerUp={haut} onPointerCancel={haut} aria-label="La feuille à dessin" data-testid="fe-dessin" />
    <div className="fe-o"><div role="group" aria-label="Couleur">{ENCRES.map(([k, n]) => <button type="button" key={k} className={"fe-enc" + (enc === k ? " on" : "") + (n === "Gomme" ? " go" : "")} style={{ "--c": k }} aria-pressed={enc === k} aria-label={n} title={n} onClick={() => setEnc(k)}>{n === "Gomme" ? n : null}</button>)}</div>
      <div role="group" aria-label="Taille du trait">{TAILLES.map(([k, n]) => <button type="button" key={k} className={"fe-ta" + (ta === k ? " on" : "")} aria-pressed={ta === k} aria-label={n} title={n} onClick={() => setTa(k)}><i style={{ width: 4 + k * 0.8, height: 4 + k * 0.8 }} /></button>)}</div>
      <button type="button" className="fe-b" disabled={!traits.length} onClick={() => setTraits(traits.slice(0, -1))} data-testid="fe-annuler"><IoArrowUndo size={20} />Annuler</button></div></>;
}

// huit minutes : un trait qui se remplit, sans chiffre et sans rien couper
function Minutes({ min }) {
  const [k, setK] = useState(0); useEffect(() => { if (!garde.debut) garde.debut = Date.now(); const f = () => setK(Math.min(1, (Date.now() - garde.debut) / (min * 60000))); f(); const i = setInterval(f, 1000); return () => clearInterval(i); }, [min]);
  return <div className="fe-m" role="status"><i style={{ transform: `scaleX(${k})` }} aria-hidden="true" />{k >= 1 && <b>Huit minutes. Tu as commencé, c'était le plus dur. Continue si tu veux.</b>}</div>;
}

export default function Feuille({ d, onFermer }) {
  const qc = useQueryClient(); const [mode, setMode] = useState(d.mode || (garde.traits.length && !garde.texte ? "dessiner" : "ecrire")); const [texte, setT0] = useState(garde.texte); const [traits, setTr0] = useState(garde.traits); const [idee, setI0] = useState(d.idee || garde.idee);
  const setTexte = (v) => { garde.texte = v; setT0(v); }, setTraits = (v) => { garde.traits = v; setTr0(v); }, setIdee = (v) => { garde.idee = v; setI0(v); };
  const [photo, setPhoto] = useState(null); const [att, setAtt] = useState(false); const [ecoute, setEcoute] = useState(false); const fi = useRef(null), rec = useRef(null), champ = useRef(null);
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; useRetour(true, onFermer);
  useEffect(() => { if (mode === "ecrire") champ.current?.focus(); }, [mode]); useEffect(() => { if (d.idee) garde.idee = d.idee; return () => { try { rec.current?.stop(); } catch (_) { /* rien */ } }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const dicter = () => { if (ecoute) { rec.current?.stop(); return; } try { const r = new SR(); r.lang = "fr-FR"; r.interimResults = r.continuous = true; const base = texte ? texte + " " : ""; r.onresult = (e) => setTexte(base + [...e.results].map((x) => x[0].transcript).join(" ")); r.onend = r.onerror = () => setEcoute(false); r.start(); rec.current = r; setEcoute(true); } catch (_) { toast("La dictée n'est pas disponible dans ce navigateur."); } };
  const plein = !!(texte.trim() || traits.length || photo);
  const garder = async () => {
    if (!plein || att) return; setAtt(true); const jour = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long" }), txt = texte.trim();
    try {
      const F = []; if (traits.length) { const c = document.createElement("canvas"); const [w, h] = garde.r < 1 ? [1200, 1600] : [1600, 1200]; c.width = w; c.height = h; peindre(c, traits, w, h); const b = await new Promise((ok) => c.toBlob(ok, "image/png")); F.push(new File([b], `Dessin du ${jour}.png`, { type: "image/png" })); } if (photo) F.push(photo);
      const media = []; for (const f of F) media.push(mediaFromUpload(await atelierApi.upload(f)));
      const it = await atelierApi.createItem({ kind: media.length ? "file" : "note", title: (txt.split("\n")[0] || (traits.length ? `Dessin du ${jour}` : photo?.name) || "Idée").slice(0, 80), content: txt.replace(/&/g, "&amp;").replace(/</g, "&lt;").split(/\n+/).filter(Boolean).map((l) => `<p>${l}</p>`).join(""), universe_id: null, fields: { capture: true }, tags: [], links: /^https?:\/\/\S+$/.test(txt) ? [txt] : [], image: "", date: "", pinned: false, media });
      qc.setQueryData(["atelier"], (o) => (o ? { ...o, items: [it, ...(o.items || [])] } : o)); garde = VIDE(); toast.success("Rangé dans l'Inbox, pour toi seul"); onFermer();
    } catch (_) { toast.error("Ça n'a pas pu être gardé. Ta feuille est toujours là : réessaie."); setAtt(false); }
  };
  return createPortal(<section className="cp li fe" role="dialog" aria-modal="true" aria-label="La feuille" data-prive data-testid="feuille">
    <header><button type="button" className="cp-ic" onClick={onFermer} aria-label="Fermer" data-testid="fe-fermer"><IoClose size={26} /></button>
      <div className="fe-md" role="group" aria-label="Écrire ou dessiner"><button type="button" className={mode === "ecrire" ? "on" : ""} aria-pressed={mode === "ecrire"} onClick={() => setMode("ecrire")} data-testid="fe-m-ecrire"><IoCreateOutline size={21} />Écrire</button><button type="button" className={mode === "dessiner" ? "on" : ""} aria-pressed={mode === "dessiner"} onClick={() => setMode("dessiner")} data-testid="fe-m-dessiner"><IoBrush size={20} />Dessiner</button></div>
      <button type="button" className="cp-go" disabled={!plein || att} onClick={garder} data-testid="fe-garder">{att ? "Un instant" : "Garder"}</button></header>
    {d.min > 0 && <Minutes min={d.min} />}
    <div className="fe-i">{idee ? <p data-testid="fe-idee">{idee}</p> : null}<button type="button" className="fe-b" onClick={() => setIdee(tirer(idee))} data-testid="fe-autre"><IoRefresh size={19} />{idee ? "Une autre" : "Donne-moi une idée"}</button></div>
    {mode === "ecrire" ? <><textarea ref={champ} value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="N'importe quoi. Ne corrige rien." aria-label="Ton texte" data-testid="fe-texte" onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) garder(); }} />
      <div className="fe-o">{SR && <button type="button" className={"fe-b" + (ecoute ? " on" : "")} aria-pressed={ecoute} onClick={dicter}><IoMicOutline size={20} />{ecoute ? "J'écoute" : "Dicter"}</button>}<button type="button" className="fe-b" onClick={() => (photo ? setPhoto(null) : fi.current?.click())}><IoCameraOutline size={20} />{photo ? "Retirer la photo" : "Photo"}</button></div></> : <Dessin traits={traits} setTraits={setTraits} />}
    <input ref={fi} type="file" accept="image/*" hidden onChange={(e) => { setPhoto(e.target.files?.[0] || null); e.target.value = ""; }} /></section>, document.body);
}
