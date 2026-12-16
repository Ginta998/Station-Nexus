import { useEffect, useRef, useState } from "react";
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

export default function Banniere({ isAdmin }) {
  const qc = useQueryClient();
  const { data: s } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const [edit, setEdit] = useState(null); const [busy, setBusy] = useState(false); const fileRef = useRef(null);
  const imgSrc = useImg(edit ? edit.image : (s && s.banniere_image) || "");
  if (!s) return null;
  const v = edit || { titre: s.banniere_titre || "", sous: s.banniere_sous || "", image: s.banniere_image || "" };
  const titre = v.titre || s.name || "Station";
  const img = v.image;
  const onFile = async (f) => {
    if (!f) return; setBusy(true);
    try { const r = await uploadJournalImage(f); setEdit((e) => ({ ...e, image: r.url })); }
    catch (e) { toast.error("Image refusée : " + raison(e)); } finally { setBusy(false); }
  };
  const save = async () => {
    setBusy(true);
    try { await updateSettings({ ...s, banniere_titre: edit.titre.trim(), banniere_sous: edit.sous.trim(), banniere_image: edit.image || "" }); await qc.invalidateQueries({ queryKey: ["settings"] }); toast.success("Bannière enregistrée"); setEdit(null); }
    catch (e) { toast.error("Enregistrement impossible : " + raison(e)); } finally { setBusy(false); }
  };
  return (
    <div className={"cinehead bn" + (img ? " bn-img" : "")} data-testid="home-banniere">
      {img && <span className="bn-bg" aria-hidden="true" style={imgSrc ? { backgroundImage: `url(${imgSrc})` } : undefined} />}
      <span className="ck">// STATION NEXUS</span>
      <h2 className="ct-title">{titre.toUpperCase()}</h2>
      {v.sous && !edit && <span className="ctag" key={v.sous} data-testid="home-banniere-sous">{(() => { let n = 0; return v.sous.split(" ").map((mot, j) => <span key={j} className="ctag-mot">{[...mot].map((c) => { const k = n++; return <span key={k} className="ctag-ch" style={{ animationDelay: `${k * 35}ms` }}>{c}</span>; })}{" "}</span>); })()}</span>}
      {isAdmin && !edit && <button type="button" className="bn-crayon" onClick={() => setEdit({ titre: s.banniere_titre || "", sous: s.banniere_sous || "", image: s.banniere_image || "" })} aria-label="Modifier la bannière" title="Modifier la bannière" data-testid="home-banniere-edit"><IoCreateOutline size={15} /></button>}
      {edit && (
        <div className="bn-edit" data-testid="home-banniere-form">
          <label><span>// TITRE</span><input value={edit.titre} onChange={(e) => setEdit({ ...edit, titre: e.target.value })} maxLength={60} placeholder={s.name || "Le nom de ta Station"} data-testid="home-banniere-titre" /></label>
          <label><span>// SOUS-TITRE</span><input value={edit.sous} onChange={(e) => setEdit({ ...edit, sous: e.target.value })} maxLength={140} placeholder="Une phrase sous le titre (facultatif)" data-testid="home-banniere-soustitre" /></label>
          <div className="bn-acts">
            <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} data-testid="home-banniere-image"><IoImageOutline size={15} /> {busy ? "Envoi…" : img ? "Changer l'image" : "Ajouter une image"}</button>
            {img && <button type="button" onClick={() => setEdit({ ...edit, image: "" })} data-testid="home-banniere-sans-image"><IoTrashOutline size={15} /> Sans image</button>}
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; onFile(f); }} />
          </div>
          <div className="bn-acts">
            <button type="button" className="go" onClick={save} disabled={busy} data-testid="home-banniere-save"><IoCheckmark size={15} /> Enregistrer</button>
            <button type="button" onClick={() => setEdit(null)} disabled={busy}><IoClose size={15} /> Annuler</button>
          </div>
        </div>
      )}
    </div>
  );
}
