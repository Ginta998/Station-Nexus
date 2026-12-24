import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { IoChevronDown, IoImageOutline, IoCheckmark, IoColorWandOutline } from "react-icons/io5";
import { getCreationFull, updateCreation } from "@/lib/api";
import AfficheVive from "@/components/affiche/AfficheVive";

const ComposerAffiche = lazy(() => import("@/components/affiche/ComposerAffiche"));

// L'identité de l'œuvre, sur la première page : l'affiche, le titre, l'accroche, l'univers, l'emblème, le résumé.
// Un bloc qu'on plie et qu'on déplie (l'état est gardé). On modifie sur place ; « Enregistrer » envoie, rien ne part tout seul.
const PLI = "nx-fiche-identite";
const lirePli = () => { try { return localStorage.getItem(PLI) !== "0"; } catch (_) { return true; } };
const reduire = (file, max = 1400) => new Promise((res, rej) => {
  if (!file?.type?.startsWith("image/")) { rej(new Error("type")); return; }
  const r = new FileReader(); r.onerror = rej;
  r.onload = () => { if (file.type === "image/gif") { res(r.result); return; }
    const im = new Image(); im.onerror = rej;
    im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)); const cv = document.createElement("canvas"); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height); res(cv.toDataURL("image/jpeg", 0.88)); };
    im.src = r.result; };
  r.readAsDataURL(file);
});
const CHAMPS = ["title", "tagline", "univers", "kanji", "synopsis"];

export default function OeuvreIdentite({ c, img, onSaved, onAffiche, sfx }) {
  const [ouvert, setOuvert] = useState(lirePli);
  const depart = () => Object.fromEntries(CHAMPS.map((k) => [k, c[k] || ""]));
  const [f, setF] = useState(depart);
  const [affiche, setAffiche] = useState(""); // une nouvelle affiche, pas encore envoyée
  const [busy, setBusy] = useState(false);
  const [compose, setCompose] = useState(false);
  const file = useRef(null);
  // les films de l'affiche manquent (page fermée trop tôt) : on les refait, sans rien demander
  useEffect(() => { const a = c.affiche; if (a?.v && !(a.film && a.film_une && a.film_fond && a.film_fond_v)) import("@/lib/affiche/fabrique").then((m) => m.reprendre(c.id, a, () => onAffiche?.())); }, [c.id, c.affiche?.v]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setF(depart()); setAffiche(""); }, [c.id, c.updated_at]); // eslint-disable-line react-hooks/exhaustive-deps
  const sale = affiche || CHAMPS.some((k) => (f[k] || "") !== (c[k] || ""));
  const plier = () => { const v = !ouvert; setOuvert(v); try { localStorage.setItem(PLI, v ? "1" : "0"); } catch (_) { /* rien */ } try { sfx?.("select"); } catch (_) { /* rien */ } };
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const enregistrer = async () => {
    if (busy || !sale) return;
    if (!f.title.trim()) { toast.error("Le titre est requis"); return; }
    setBusy(true);
    try {
      const full = await getCreationFull(c.id);
      const saved = await updateCreation(c.id, { ...full, ...f, title: f.title.trim(), ...(affiche ? { poster: affiche } : {}) }, true);
      setAffiche(""); try { sfx?.("save"); } catch (_) { /* rien */ }
      toast.success("Identité enregistrée"); onSaved?.(saved);
    } catch (_) { toast.error("L'identité n'a pas pu être enregistrée"); }
    setBusy(false);
  };

  return (
    <section className={"of-idt" + (ouvert ? " open" : "")} data-testid="fiche-identite">
      <button type="button" className="of-idt-h" onClick={plier} aria-expanded={ouvert} data-testid="fiche-identite-pli">
        <span>// L'IDENTITÉ</span><small>{ouvert ? "titre · accroche · univers · emblème · résumé · affiche" : `${c.title || "Sans titre"}${c.tagline ? " · " + c.tagline : ""}`}</small>
        {sale && <i className="of-led att" aria-label="Pas encore enregistré" />}<IoChevronDown className="ch" />
      </button>
      {ouvert && <div className="of-idt-c">
        <div className="of-idt-affs">
          <button type="button" className="of-idt-aff" onClick={() => (affiche ? file.current?.click() : setCompose(true))} aria-label="Composer l'affiche" data-testid="fiche-identite-affiche"><span style={{ backgroundImage: `url(${affiche || img})` }} />{!affiche && <AfficheVive it={c} />}</button>
          <button type="button" className="of-idt-ac" onClick={() => setCompose(true)} data-testid="fiche-composer"><IoColorWandOutline /> {c.affiche?.v ? "Retoucher" : "Composer"}</button>
          <button type="button" className="of-idt-ac" onClick={() => file.current?.click()} data-testid="fiche-image"><IoImageOutline /> Image</button>
          {c.affiche?.titre && c.affiche.titre !== c.title && <button type="button" className="of-idt-ac att" onClick={() => setCompose(true)}>Le titre a changé : la refaire</button>}
        </div>
        {compose && <Suspense fallback={null}><ComposerAffiche c={c} onClose={() => setCompose(false)} onFait={() => { setAffiche(""); onAffiche?.(); }} /></Suspense>}
        <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { const fl = e.target.files?.[0]; e.target.value = ""; if (fl) reduire(fl).then(setAffiche).catch(() => toast.error("Image illisible")); }} />
        <div className="of-idt-f">
          <label><span>// TITRE</span><input value={f.title} onChange={(e) => set("title", e.target.value)} maxLength={120} data-testid="fiche-identite-titre" /></label>
          <label><span>// ACCROCHE</span><input value={f.tagline} onChange={(e) => set("tagline", e.target.value)} maxLength={160} placeholder="Une phrase pour donner envie" data-testid="fiche-identite-accroche" /></label>
          <div className="of-idt-2">
            <label><span>// UNIVERS</span><input value={f.univers} onChange={(e) => set("univers", e.target.value)} maxLength={80} placeholder="Le monde de l'œuvre" /></label>
            <label className="emb"><span>// EMBLÈME</span><input value={f.kanji} onChange={(e) => set("kanji", e.target.value)} maxLength={3} /></label>
          </div>
          <label><span>// RÉSUMÉ <em>{f.synopsis.length} car.</em></span><textarea rows={4} value={f.synopsis} onChange={(e) => set("synopsis", e.target.value)} placeholder="300 à 500 caractères, c'est l'idéal" /></label>
          <div className="of-idt-b">
            {sale && <button type="button" className="of-idt-no" onClick={() => { setF(depart()); setAffiche(""); }} disabled={busy}>Annuler</button>}
            <button type="button" className={"of-idt-ok" + (sale ? " sale" : "")} onClick={enregistrer} disabled={busy || !sale} data-testid="fiche-identite-ok">{busy ? "…" : sale ? "Enregistrer" : <><IoCheckmark /> Enregistré</>}</button>
          </div>
        </div>
      </div>}
    </section>
  );
}
