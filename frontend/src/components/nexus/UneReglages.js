import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { IoClose, IoArrowUp, IoArrowDown, IoTrashOutline } from "react-icons/io5";
import { posterUrl, bgUrl, uneUrl, updateSettings } from "@/lib/api";
import "@/components/nexus/une.css";

// La une, réglée comme un écran de cinéma (19 déc., Brichel) : pour chaque œuvre à la une, son temps à l'écran
// (comme les autres, ou le sien) et ce qu'on y voit : son image, ou sa bande-annonce YouTube, muette, en extrait
// (elle suit le temps choisi) ou en entier (on attend la fin). Le temps « comme les autres » se règle pour toute la une.
// Rangé dans settings.demarrage.une (champ libre, gardé par le serveur) : { defaut, slides: { [id]: { d, yt, mode, debut } } }.
export const vidOf = (u = "") => (String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1] || "";
export const lireUne = (settings) => { const u = (settings?.demarrage || {}).une || {}; return { defaut: Math.max(3, Math.min(120, +u.defaut || 6)), slides: u.slides || {} }; };
export const dureeDe = (une, id) => { const s = une.slides[id] || {}; return s.d ? Math.max(3, Math.min(300, +s.d)) : une.defaut; };
const mmss = (s) => `${Math.floor((+s || 0) / 60)}:${String(Math.floor((+s || 0) % 60)).padStart(2, "0")}`;
const enSec = (t = "") => { const m = String(t).trim().match(/^(\d+)(?::(\d{1,2}))?$/); if (!m) return 0; return m[2] != null ? (+m[1]) * 60 + (+m[2]) : +m[1]; };
const DUREES = [5, 6, 8, 10, 12, 15, 20, 30, 45, 60];

// ce que montre la une : l'affiche composée si l'œuvre en a une, sinon son image (ou si l'artiste préfère l'image)
export const enAffiche = (it, une) => !!it?.affiche?.une && une?.slides?.[it.id]?.vue !== "image";
export const imageUne = (it, une, w) => (!it ? "" : enAffiche(it, une) ? uneUrl(it.id, it.affiche.v) : it.has_bg ? bgUrl(it.id, it.updated_at) : it.has_poster ? posterUrl(it.id, it.updated_at, w) : "");

export default function UneReglages({ settings, heroes, onClose, onChange }) {
  const [une, setUne] = useState(() => lireUne(settings));
  const [ordre, setOrdre] = useState(() => heroes.map((h) => h.id));
  const file = useRef(Promise.resolve());
  useEffect(() => { const k = (e) => { if (e.key === "Escape") { e.stopImmediatePropagation(); onClose(); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, [onClose]);
  const byId = Object.fromEntries(heroes.map((h) => [h.id, h]));
  // chaque changement s'affiche tout de suite et s'enregistre derrière (comme Démarrage)
  const enreg = (nUne, nOrdre = ordre) => { setUne(nUne); setOrdre(nOrdre);
    const neuf = { ...settings, featured_ids: nOrdre, featured_creation_id: nOrdre[0] || "", demarrage: { ...(settings?.demarrage || {}), une: { defaut: nUne.defaut, slides: nUne.slides } } };
    onChange(neuf); file.current = file.current.then(() => updateSettings(neuf).catch(() => toast.error("La une n'a pas pu être enregistrée"))); };
  const poser = (id, p) => { const s = { ...(une.slides[id] || {}), ...p }; Object.keys(s).forEach((k) => (s[k] === "" || s[k] == null) && delete s[k]); enreg({ ...une, slides: { ...une.slides, [id]: s } }); };
  const bouger = (i, d) => { const o = [...ordre]; const j = i + d; if (j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; enreg(une, o); };
  const retirer = (id) => { const s = { ...une.slides }; delete s[id]; enreg({ ...une, slides: s }, ordre.filter((x) => x !== id)); };
  const total = ordre.reduce((n, id) => n + (une.slides[id]?.yt && une.slides[id]?.mode === "entier" ? 0 : dureeDe(une, id)), 0);
  return createPortal(
    <div className="une-r" role="dialog" aria-label="Régler la une" data-testid="une-reglages" onClick={onClose}>
      <aside className="une-p" onClick={(e) => e.stopPropagation()}>
        <header className="une-h"><div><p className="mono">// LA UNE</p><h2>L'écran de la une</h2></div><button type="button" className="une-x" onClick={onClose} aria-label="Fermer"><IoClose size={20} /></button></header>
        <section className="une-g">
          <label className="une-l"><span className="mono">CHANGER TOUTES LES</span>
            <select value={une.defaut} onChange={(e) => enreg({ ...une, defaut: +e.target.value })} data-testid="une-defaut">{DUREES.map((s) => <option key={s} value={s}>{s} secondes</option>)}</select></label>
          <p className="une-n">Chaque œuvre peut avoir son propre temps. Un tour complet : {mmss(total)}{ordre.some((id) => une.slides[id]?.mode === "entier" && une.slides[id]?.yt) ? ", plus les bandes-annonces en entier" : ""}.</p>
        </section>
        {!ordre.length && <p className="une-vide">Aucune œuvre à la une. Mets une étoile sur une œuvre pour l'ajouter.</p>}
        <ol className="une-list">{ordre.map((id, i) => { const h = byId[id]; if (!h) return null; const s = une.slides[id] || {}; const img = imageUne(h, une, 360), aff = enAffiche(h, une);
          const v = vidOf(s.yt);
          return (
            <li key={id} className="une-it" data-testid={`une-it-${id}`}>
              <div className="une-top"><span className="une-th" style={img ? { backgroundImage: `url("${img}")` } : undefined}>{!img && (h.kanji || "核")}</span>
                <div className="une-ti"><b>{h.title}</b><small className="mono">{String(i + 1).padStart(2, "0")} · {v ? (s.mode === "entier" ? "BANDE-ANNONCE EN ENTIER" : `EXTRAIT · ${dureeDe(une, id)} S`) : `${aff ? "AFFICHE" : "IMAGE"} · ${dureeDe(une, id)} S`}</small></div>
                <span className="une-mv"><button type="button" onClick={() => bouger(i, -1)} disabled={!i} aria-label="Monter"><IoArrowUp /></button><button type="button" onClick={() => bouger(i, 1)} disabled={i === ordre.length - 1} aria-label="Descendre"><IoArrowDown /></button><button type="button" onClick={() => retirer(id)} aria-label="Retirer de la une" title="Retirer de la une"><IoTrashOutline /></button></span></div>
              <div className="une-seg" role="radiogroup" aria-label="Ce qu'on voit">
                {h.affiche?.une && <button type="button" role="radio" aria-checked={!s.yt && aff} className={!s.yt && aff ? "on" : ""} onClick={() => poser(id, { yt: "", mode: "", debut: "", vue: "" })} data-testid={`une-affiche-${id}`}>Son affiche</button>}
                <button type="button" role="radio" aria-checked={!s.yt && !aff} className={!s.yt && !aff ? "on" : ""} onClick={() => poser(id, { yt: "", mode: "", debut: "", vue: h.affiche?.une ? "image" : "" })}>Son image</button>
                <button type="button" role="radio" aria-checked={!!s.yt} className={s.yt ? "on" : ""} onClick={() => !s.yt && poser(id, { yt: h.trailer_url && vidOf(h.trailer_url) ? h.trailer_url : "https://youtu.be/", mode: "extrait" })} data-testid={`une-yt-${id}`}>Une bande-annonce</button>
              </div>
              {!!s.yt && <div className="une-yt">
                <label className="une-l"><span className="mono">LIEN YOUTUBE</span><input defaultValue={s.yt === "https://youtu.be/" ? "" : s.yt} placeholder="https://youtu.be/…" onBlur={(e) => { const u = e.target.value.trim(); if (u && !vidOf(u)) { toast.error("Ce lien YouTube n'est pas reconnu"); return; } poser(id, { yt: u || "https://youtu.be/" }); }} data-testid={`une-lien-${id}`} /></label>
                <div className="une-seg petit" role="radiogroup" aria-label="Combien de la bande-annonce">
                  <button type="button" role="radio" aria-checked={s.mode !== "entier"} className={s.mode !== "entier" ? "on" : ""} onClick={() => poser(id, { mode: "extrait" })}>Un extrait</button>
                  <button type="button" role="radio" aria-checked={s.mode === "entier"} className={s.mode === "entier" ? "on" : ""} onClick={() => poser(id, { mode: "entier" })}>En entier</button>
                </div>
                {s.mode !== "entier" && <label className="une-l"><span className="mono">À PARTIR DE</span><input defaultValue={s.debut ? mmss(s.debut) : "0:00"} placeholder="0:00" onBlur={(e) => poser(id, { debut: enSec(e.target.value) || "" })} inputMode="numeric" /></label>}
                <p className="une-n">Sans le son, comme l'écran d'un cinéma : la vidéo reste visible, rien ne passe dessus.</p>
              </div>}
              {!(s.yt && s.mode === "entier") && <label className="une-l"><span className="mono">À L'ÉCRAN</span>
                <select value={s.d || ""} onChange={(e) => poser(id, { d: e.target.value ? +e.target.value : "" })} data-testid={`une-d-${id}`}>
                  <option value="">Comme les autres ({une.defaut} s)</option>{DUREES.map((x) => <option key={x} value={x}>{x} secondes</option>)}</select></label>}
            </li>); })}</ol>
      </aside>
    </div>, document.body);
}
