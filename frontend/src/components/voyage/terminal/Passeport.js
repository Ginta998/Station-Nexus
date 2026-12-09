// Le passeport : un Codex qu'on ouvre et qu'on feuillette (identité, visas en cours, sceaux), et qu'on personnalise.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { PassObj, Photo, Sceau, Ic } from "./Objets";
import { CX, actif, mot, resteMs, reduire, son } from "./base";

export const Couche = ({ children, label, onFermer }) => createPortal(
  <div className="vtm vtm-couche"><div className="voile" role="dialog" aria-label={label} onClick={(e) => { if (e.target === e.currentTarget) onFermer?.(); }}>{children}</div></div>, document.body);

export default function Passeport({ pp, noms, onPerso, neuf, onCarte }) {
  const S = pp.sceaux || [], pages = Math.max(1, Math.ceil(S.length / 6));
  const [page, setPage] = useState(() => (neuf ? pages - 1 : 0)); const [tourne, setTourne] = useState(!!neuf);
  const aller = (p) => { setPage(p); setTourne(false); requestAnimationFrame(() => setTourne(true)); son("hover", { rate: 0.8, gain: 0.4 }); };
  useEffect(() => { if (neuf) { son("hover", { rate: 1.6, gain: 0.5 }); son("grant", { at: 0.35, gain: 1.2 }); } }, [neuf]);
  const T = S.slice(page * 6, page * 6 + 6);
  const A = Object.entries(pp.visas || {}).filter(([, v]) => actif(v));
  const mrz1 = ("P<NXS<" + (pp.nom || "TOI").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 14) + "<<" + (pp.numero || "").replace(/-/g, "")).padEnd(44, "<").slice(0, 44);
  const mrz2 = ("NEXUS<<" + S.length + "<<" + A.length).padEnd(44, "<");
  return (
    <>
      <div className={`cxt-${pp.matiere}`}><div className="ouvert">
        <div className="lm"><div className="coeur"><h3>Passeport · Nexus</h3>
          <div className="idt"><Photo pp={pp} /><dl><dt>Nom</dt><dd>{pp.nom}</dd><dt>N°</dt><dd style={{ font: "700 12px JetBrains Mono,monospace" }}>{pp.numero}</dd><dt>Sceaux</dt><dd>{S.length}</dd></dl></div>
          <h3 style={{ marginTop: 18 }}>Visas en cours</h3>
          {A.map(([st, v]) => <div key={st} className="mono" style={{ display: "flex", justifyContent: "space-between", gap: 8, padding: "4px 0", borderBottom: "1px dashed rgba(127,127,127,.35)" }}><span>{(noms[st] || st).toUpperCase()}</span><span>{mot(resteMs(v)).toUpperCase()}</span></div>)}
          {!A.length && <p className="mono" style={{ opacity: 0.7 }}>AUCUN VISA EN COURS</p>}
          <div className="mrz"><span>{mrz1}</span><span>{mrz2}</span></div>
        </div></div>
        <div className={`lm${tourne ? " tourne" : ""}`}><div className="coeur"><h3>Sceaux · page {page + 1} / {pages}</h3>
          <div className="tps">{T.map((t, i) => <Sceau key={t.station + t.debut} st={t.station} nom={t.nom} embleme={t.embleme} niveau={t.niveau} date={t.debut} taille={92} neuf={neuf && page === pages - 1 && i === T.length - 1} />)}
            {Array.from({ length: 6 - T.length }, (_, i) => <i key={"v" + i} className="vide" />)}</div>
          {!S.length && <p className="muted small" style={{ marginTop: 8 }}>Chaque visa reçu pose son sceau ici.</p>}
        </div></div>
      </div></div>
      <div className="feuil">
        <button type="button" className="btn ghost sm" disabled={!page} onClick={() => aller(0)}>↞ Revenir au début</button>
        <button type="button" className="btn ghost sm" disabled={!page} onClick={() => aller(page - 1)}>← Page précédente</button>
        <button type="button" className="btn ghost sm" disabled={page >= pages - 1} onClick={() => aller(page + 1)}>Page suivante →</button>
      </div>
      {onCarte && <div className="row" style={{ justifyContent: "center", marginTop: 14 }}><button type="button" className="btn" onClick={onCarte}><Ic k="avion" />Voir ma carte d'embarquement</button></div>}
      <div className="row" style={{ justifyContent: "center", marginTop: 8 }}><button type="button" className="btn ghost sm" onClick={onPerso} data-testid="vt-perso"><Ic k="reglage" />Personnaliser mon passeport</button></div>
    </>
  );
}

// recadrer : glisser pour placer, curseur pour zoomer ; ce qui est dans le cadre devient l'image
const CADRES = { photo: [84 / 104, 400], couverture: [176 / 256, 640], banniere: [16 / 9, 1600] };
export function Recadrer({ src, cle, onOk, onFermer }) {
  const [ratio, outW] = CADRES[cle];
  const cadre = useRef(null), im = useRef(null), g = useRef({ z: 1, x: 0, y: 0, W: 0, H: 0, cw: 0, ch: 0 }), dep = useRef(null);
  const [z, setZ] = useState(1);
  const borne = () => { const o = g.current, w = o.W * o.z, h = o.H * o.z; o.x = Math.min(0, Math.max(o.cw - w, o.x)); o.y = Math.min(0, Math.max(o.ch - h, o.y)); Object.assign(im.current.style, { width: w + "px", height: h + "px", transform: `translate(${o.x}px,${o.y}px)` }); };
  const pret = () => { const o = g.current, c = cadre.current, i = im.current; o.cw = c.clientWidth; o.ch = c.clientHeight; const k = Math.max(o.cw / i.naturalWidth, o.ch / i.naturalHeight); o.W = i.naturalWidth * k; o.H = i.naturalHeight * k; o.x = (o.cw - o.W) / 2; o.y = (o.ch - o.H) / 2; borne(); };
  const zoom = (v) => { const o = g.current, cx = (o.cw / 2 - o.x) / (o.W * o.z), cy = (o.ch / 2 - o.y) / (o.H * o.z); o.z = v; o.x = o.cw / 2 - cx * o.W * v; o.y = o.ch / 2 - cy * o.H * v; setZ(v); borne(); };
  const valider = () => { const o = g.current, c = document.createElement("canvas"), k = outW / o.cw; c.width = outW; c.height = Math.round(outW / ratio); c.getContext("2d").drawImage(im.current, o.x * k, o.y * k, o.W * o.z * k, o.H * o.z * k); onOk(c.toDataURL("image/jpeg", 0.86)); };
  return (
    <Couche label="Recadrer l'image" onFermer={onFermer}><div className="feuille">
      <div className="row" style={{ justifyContent: "space-between" }}><h2>Recadrer</h2><button type="button" className="btn ghost sm" onClick={onFermer}>Annuler</button></div>
      <p className="muted">Glisse l'image pour la placer, zoome avec le curseur.</p>
      <div className="cadre" ref={cadre} style={{ aspectRatio: String(ratio) }}
        onPointerDown={(e) => { const o = g.current; dep.current = { px: e.clientX, py: e.clientY, x: o.x, y: o.y }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (!dep.current) return; const o = g.current; o.x = dep.current.x + e.clientX - dep.current.px; o.y = dep.current.y + e.clientY - dep.current.py; borne(); }}
        onPointerUp={() => { dep.current = null; }} onPointerCancel={() => { dep.current = null; }}>
        <img ref={im} src={src} alt="" draggable="false" onLoad={pret} />
      </div>
      <label className="zoom"><Ic k="moins" /><input type="range" min="1" max="3" step="0.01" value={z} onChange={(e) => zoom(+e.target.value)} aria-label="Zoom" /><Ic k="plus" /></label>
      <div className="row" style={{ justifyContent: "flex-end" }}><button type="button" className="btn" onClick={valider}><Ic k="ok" />Valider</button></div>
    </div></Couche>
  );
}

// personnaliser : la photo, la couverture, la matière ; tout s'enregistre aussitôt sur le compte (le passeport suit partout)
export function Personnaliser({ pp, onMaj, onFermer }) {
  const [crop, setCrop] = useState(null);
  const enreg = async (patch, msg) => {
    try { await api.put("/voyage/passeport", patch); onMaj(patch); son("hover", { rate: 1.2, gain: 0.5 }); if (msg) toast.success(msg); }
    catch (e) { toast.error(e?.response?.data?.detail || "Le passeport n'a pas pu être enregistré"); }
  };
  const importer = async (cle, file) => { if (!file) return; try { setCrop({ cle, src: await reduire(file, 1400) }); } catch (_) { toast.error("Cette image ne s'ouvre pas"); } };
  const Choix = ({ cle }) => (
    <div className="choix-img">
      <label className="ci-imp"><Ic k="plus" /><span>Importer</span><input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => { importer(cle, e.target.files?.[0]); e.target.value = ""; }} data-testid={`vt-imp-${cle}`} /></label>
      {pp[cle] && <span className="ci-v on" style={{ backgroundImage: `url(${pp[cle]})` }} role="img" aria-label="Ton image" />}
      <button type="button" className={`ci-non${pp[cle] ? "" : " on"}`} onClick={() => enreg({ [cle]: "" })}>Aucune</button>
    </div>
  );
  return (
    <Couche label="Personnaliser mon passeport" onFermer={onFermer}><div className="feuille panel">
      <div className="row" style={{ justifyContent: "space-between" }}><h2>Mon passeport</h2><button type="button" className="btn ghost sm" onClick={onFermer}>Fermer</button></div>
      <div className="apercu"><div className="ap-dbl"><PassObj pp={pp} /><div className={`cxt-${pp.matiere}`}><div className="lm mini-id"><div className="coeur"><div className="idt"><Photo pp={pp} /><dl><dt>Nom</dt><dd>{pp.nom}</dd><dt>N°</dt><dd style={{ font: "700 11px JetBrains Mono,monospace" }}>{pp.numero}</dd></dl></div></div></div></div></div></div>
      <p className="etape"><b>1</b>Ta photo<small>Ton portrait, ou une image qui te ressemble</small></p><Choix cle="photo" />
      <p className="etape"><b>2</b>L'image de couverture<small>Imprimée sur le dessus du passeport</small></p><Choix cle="couverture" />
      <p className="etape"><b>3</b>La matière<small>Le cadre du passeport</small></p>
      <div className="matieres">{CX.map(([k, n, sw]) => <button type="button" key={k} className={pp.matiere === k ? "on" : ""} style={{ "--sw": sw }} onClick={() => enreg({ matiere: k })}><i />{n}</button>)}</div>
      <p className="muted small">Ton passeport est le même dans toutes les Stations.</p>
      {crop && <Recadrer src={crop.src} cle={crop.cle} onFermer={() => setCrop(null)} onOk={(u) => { setCrop(null); enreg({ [crop.cle]: u }, crop.cle === "photo" ? "Photo posée sur ton passeport" : "Couverture posée"); }} />}
    </div></Couche>
  );
}
