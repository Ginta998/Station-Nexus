import { Attente } from "@/components/Reponse";
import { lazy, Suspense, useState } from "react";
import { createPortal } from "react-dom";
import { IoClose, IoCloudUploadOutline, IoArrowUndo, IoSearch } from "react-icons/io5";
import { toast } from "sonner";
import { ALBUMS, defaultCover, resolveCover } from "@/lib/albums";
import { DECORS, FAMILLES } from "@/lib/decors";
import { uploadJournalImage } from "@/lib/api";
import { enDonnees } from "@/lib/enDonnees";

const ChoisirImage = lazy(() => import("@/components/image/ChoisirImage"));

// Changer la pochette d'un album : une image déjà dans la Station (pochettes des albums, décors et tableaux des thèmes),
// ou une image à soi (envoyée ou collée). La valeur gardée : « album:<clé> », « decor:<id> » ou une adresse.
export default function AlbumCoverPicker({ album, value, onPick, onClose }) {
  const [fam, setFam] = useState("albums");
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState(value && /^https?:/.test(value) ? value : "");
  const tabs = [["albums", "Pochettes"], ...FAMILLES.filter(([k]) => DECORS.some((d) => d.fam === k)), ["moi", "Mon image"]];
  const items = fam === "albums" ? ALBUMS.map((a) => ({ v: "album:" + a.key, src: defaultCover(a.key), label: a.title }))
    : DECORS.filter((d) => d.fam === fam).map((d) => ({ v: "decor:" + d.id, src: d.thumb, label: d.label }));
  const cur = value || "album:" + album.key;
  const send = async (f) => { if (!f || !/^image\//.test(f.type)) return; setBusy(true); try { const r = await uploadJournalImage(f); onPick(r.url); } catch (_) { toast.error("Envoi de l'image impossible"); } setBusy(false); };
  // chercher une pochette : ma galerie, Pinterest, ou la recherche dans toutes les sources (musique comprise)
  const [cherche, setCherche] = useState(false);
  const prendre = async (x) => { const d = await enDonnees(x, 900); if (!d) { if (typeof x === "string") onPick(x); else toast.error("Image illisible"); return; }
    const [t, b] = d.split(","); const u = Uint8Array.from(atob(b), (c) => c.charCodeAt(0)); const type = /data:([^;]+)/.exec(t)?.[1] || "image/jpeg"; setCherche(false); await send(new File([u], "pochette." + type.split("/")[1], { type })); };
  if (cherche) return <Suspense fallback={<Attente />}><ChoisirImage titre={`Pochette : ${album.title}`} onPrendre={prendre} onClose={() => setCherche(false)} /></Suspense>;
  return createPortal(
    <div className="acp-wrap" onClick={onClose}>
      <div className="acp" role="dialog" aria-label={`Pochette de ${album.title}`} onClick={(e) => e.stopPropagation()} data-testid="album-cover-picker">
        <header className="acp-h">
          <span className="acp-now" style={{ backgroundImage: `url(${resolveCover(cur) || defaultCover(album.key)})` }} />
          <div><small className="mono">POCHETTE</small><b>{album.title}</b></div>
          <button type="button" className="acp-x" onClick={onClose} aria-label="Fermer"><IoClose size={18} /></button>
        </header>
        <div className="acp-tabs" role="tablist">{tabs.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={fam === k} className={fam === k ? "on" : ""} onClick={() => setFam(k)} data-testid={`acp-tab-${k}`}>{l}</button>)}</div>
        {fam === "moi" ? (
          <div className="acp-moi">
            <button type="button" className="acp-up" onClick={() => setCherche(true)} data-testid="acp-chercher"><IoSearch size={18} /> Chercher une image</button>
            <label className="acp-up"><IoCloudUploadOutline size={18} /> {busy ? "Envoi…" : "Envoyer une image"}<input type="file" accept="image/*" hidden onChange={(e) => { send(e.target.files?.[0]); e.target.value = ""; }} /></label>
            <div className="acp-url"><input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="ou colle l'adresse d'une image (https://…)" /><button type="button" disabled={!/^https?:\/\//.test(url.trim())} onClick={() => onPick(url.trim())}>Utiliser</button></div>
          </div>
        ) : (
          <div className={"acp-grid" + (fam === "albums" ? " sq" : "")}>
            {items.map((it) => <button key={it.v} type="button" className={cur === it.v ? "on" : ""} onClick={() => onPick(it.v)} title={it.label} data-testid={`acp-${it.v}`}><span style={{ backgroundImage: `url(${it.src})` }} /><small>{it.label}</small></button>)}
          </div>
        )}
        <footer className="acp-f">
          {value && <button type="button" onClick={() => onPick("")} data-testid="acp-reset"><IoArrowUndo size={14} /> Pochette d'origine</button>}
        </footer>
      </div>
    </div>, document.body);
}
