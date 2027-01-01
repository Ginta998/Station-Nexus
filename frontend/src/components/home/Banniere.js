import "@/components/nexus/entete.css";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoCreateOutline, IoImageOutline, IoTrashOutline, IoCheckmark, IoClose } from "react-icons/io5";
import { api, getSettings, updateSettings, uploadJournalImage, mediaUrl } from "@/lib/api";
import { raison } from "@/lib/raison";

// La bannière tout en haut de l'accueil : le nom de la Station (ou un titre choisi), un sous-titre, une image ou non.
// Elle remplace le nom et la phrase du thème. L'artiste la change avec le crayon, sur place.
// l'image envoyée sur la Station : son adresse directe (dans l'aperçu sans serveur, lue en mémoire)
function useImg(u) {
  const apercu = typeof window !== "undefined" && !!window.__NX_POSTER;
  const [b, setB] = useState("");
  useEffect(() => { setB(""); if (!apercu || !u || !u.startsWith("/api/")) return undefined; let ok = true;
    api.get(u.slice(4), { responseType: "blob" }).then((r) => { if (ok) setB(URL.createObjectURL(r.data)); }).catch(() => {}); return () => { ok = false; }; }, [u, apercu]);
  return apercu ? b : mediaUrl(u);
}

// 28 déc. (Brichel : « c'est ici qu'il faut pouvoir changer la taille ») : la taille se règle sous chaque texte, et se voit tout de suite au-dessus.
// Elle vaut pour tous les thèmes ; tant qu'on n'y touche pas, c'est celle du thème.
const tailleTheme = () => Math.round((parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nx-titre")) || 1) * 100);
function Taille({ nom, v, base = 100, onV, tid }) {
  return <div className="bn-taille"><span aria-hidden="true">A</span><input type="range" min={50} max={200} step={5} value={v || base} onChange={(e) => onV(+e.target.value)} aria-label={nom} aria-valuetext={`${v || base} %`} data-testid={tid} /><span className="g" aria-hidden="true">A</span>
    <button type="button" onClick={() => onV(0)} disabled={!v} data-testid={`${tid}-normale`}>Normale</button></div>;
}

// un mot du titre n'est jamais coupé : s'il est plus large que la page, le titre s'arrête juste à sa taille
function Titre({ texte, t }) {
  const h = useRef(null);
  useLayoutEffect(() => { const e = h.current; if (!e) return undefined; let vu = -1;
    const f = () => { const w = e.parentElement.clientWidth - parseFloat(getComputedStyle(e.parentElement).paddingLeft) - parseFloat(getComputedStyle(e.parentElement).paddingRight); if (w <= 0 || w === vu) return; vu = w; e.style.removeProperty("--nx-titre");
      const v = parseFloat(getComputedStyle(e).getPropertyValue("--nx-titre")) || 1, m = Math.max(...[...e.children].map((x) => x.offsetWidth)); if (m > w) e.style.setProperty("--nx-titre", String(Math.floor((v * w / m) * 990) / 1000)); };
    f(); const o = new ResizeObserver(f); o.observe(e.parentElement); let la = true; document.fonts?.ready.then(() => { if (la) { vu = -1; f(); } }); return () => { la = false; o.disconnect(); }; }, [texte, t]);
  return <h2 ref={h} className="ct-title">{texte.split(/\s+/).filter(Boolean).flatMap((m, i) => [i ? " " : null, <span key={i} className="ct-mot">{m}</span>])}</h2>;
}

export default function Banniere({ isAdmin, onCrayon }) {
  const qc = useQueryClient();
  const { data: s } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const [edit, setEdit] = useState(null), [dans, setDans] = useState(null); const fini = () => { setEdit(null); dans?.fini(); }; const [busy, setBusy] = useState(false); const fileRef = useRef(null);
  // ouvert aussi depuis « Modifier », dans la barre du haut
  useEffect(() => { if (!isAdmin || !s) return undefined; const f = (e) => { const d = e.detail || {}; if (d.ferme) { setDans(null); setEdit(null); return; } setDans(d.dans ? d : null); if (!d.dans) window.scrollTo({ top: 0, behavior: "smooth" }); setEdit({ titre: s.banniere_titre || "", sous: s.banniere_sous || "", image: s.banniere_image || "", tt: s.banniere_titre_t || 0, ts: s.banniere_sous_t || 0 }); }; window.addEventListener("nx-banniere", f); return () => window.removeEventListener("nx-banniere", f); }, [isAdmin, s]);
  const imgSrc = useImg(edit ? edit.image : (s && s.banniere_image) || "");
  if (!s) return null;
  const v = edit || { titre: s.banniere_titre || "", sous: s.banniere_sous || "", image: s.banniere_image || "", tt: s.banniere_titre_t || 0, ts: s.banniere_sous_t || 0 };
  const titre = v.titre || s.name || "Station";
  const img = v.image;
  const onFile = async (f) => {
    if (!f) return; setBusy(true);
    try { const r = await uploadJournalImage(f); setEdit((e) => ({ ...e, image: r.url })); }
    catch (e) { toast.error("Image refusée : " + raison(e)); } finally { setBusy(false); }
  };
  const save = async () => {
    setBusy(true);
    try { await updateSettings({ ...s, banniere_titre: edit.titre.trim(), banniere_sous: edit.sous.trim(), banniere_image: edit.image || "", banniere_titre_t: edit.tt, banniere_sous_t: edit.ts }); await qc.invalidateQueries({ queryKey: ["settings"] }); toast.success("Bannière enregistrée"); fini(); }
    catch (e) { toast.error("Enregistrement impossible : " + raison(e)); } finally { setBusy(false); }
  };
  const formulaire = edit && (
        <div className="bn-edit" data-testid="home-banniere-form">
          <label><span>Le nom</span><input value={edit.titre} onChange={(e) => setEdit({ ...edit, titre: e.target.value })} maxLength={60} placeholder={s.name || "Le nom de ta Station"} data-testid="home-banniere-titre" /></label>
          <Taille nom="Taille du titre" v={edit.tt} base={tailleTheme()} onV={(x) => setEdit((e) => ({ ...e, tt: x }))} tid="home-banniere-titre-taille" />
          <label><span>La phrase dessous</span><input value={edit.sous} onChange={(e) => setEdit({ ...edit, sous: e.target.value })} maxLength={140} placeholder="Une phrase sous le titre (facultatif)" data-testid="home-banniere-soustitre" /></label>
          {edit.sous && <Taille nom="Taille du sous-titre" v={edit.ts} onV={(x) => setEdit((e) => ({ ...e, ts: x }))} tid="home-banniere-sous-taille" />}
          <div className="bn-acts">
            <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} data-testid="home-banniere-image"><IoImageOutline size={15} /> {busy ? "Envoi…" : img ? "Changer l'image" : "Ajouter une image"}</button>
            {img && <button type="button" onClick={() => setEdit({ ...edit, image: "" })} data-testid="home-banniere-sans-image"><IoTrashOutline size={15} /> Sans image</button>}
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; onFile(f); }} />
          </div>
          <div className="bn-acts">
            <button type="button" className="go" onClick={save} disabled={busy} data-testid="home-banniere-save"><IoCheckmark size={15} /> Enregistrer</button>
            <button type="button" onClick={fini} disabled={busy}><IoClose size={15} /> Annuler</button>
          </div>
        </div>
  );
  return (
    <div className={"cinehead bn" + (img ? " bn-img" : "")} style={{ ...(v.tt ? { "--nx-titre": v.tt / 100 } : {}), ...(v.ts ? { "--nx-sous": v.ts / 100 } : {}) }} data-testid="home-banniere">
      {img && <span className="bn-bg" aria-hidden="true" style={imgSrc ? { backgroundImage: `url(${imgSrc})` } : undefined} />}
      <span className="ck">// STATION NEXUS</span>
      <Titre texte={titre.toUpperCase()} t={v.tt} />
      {v.sous && !edit && <span className="ctag" key={v.sous} data-testid="home-banniere-sous">{(() => { let n = 0; return v.sous.split(" ").map((mot, j) => <span key={j} className="ctag-mot">{[...mot].map((c) => { const k = n++; return <span key={k} className="ctag-ch" style={{ animationDelay: `${k * 35}ms` }}>{c}</span>; })}{" "}</span>); })()}</span>}
      {edit && v.sous && <span className="ctag" data-testid="home-banniere-sous-apercu">{v.sous}</span>}
      {isAdmin && !edit && <button type="button" className="bn-crayon" onClick={() => onCrayon ? onCrayon() : setEdit({ titre: s.banniere_titre || "", sous: s.banniere_sous || "", image: s.banniere_image || "", tt: s.banniere_titre_t || 0, ts: s.banniere_sous_t || 0 })} aria-label="Modifier la bannière" title="Modifier la bannière" data-testid="home-banniere-edit"><IoCreateOutline size={15} /></button>}
      {edit && (dans ? createPortal(formulaire, dans.dans) : formulaire)}
    </div>
  );
}
