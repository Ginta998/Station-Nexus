import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { IoChevronDown, IoCheckmark } from "react-icons/io5";
import { getCreationFull, updateCreation } from "@/lib/api";

// L'identité de l'œuvre, sur la première page : le titre, l'accroche, l'univers, l'emblème, le résumé.
// Un bloc qu'on plie et qu'on déplie (l'état est gardé). On modifie sur place ; « Enregistrer » envoie, rien ne part tout seul.
const PLI = "nx-fiche-identite-2";
const lirePli = () => { try { return localStorage.getItem(PLI) === "1"; } catch (_) { return false; } };
const CHAMPS = ["title", "tagline", "univers", "kanji", "synopsis"];

export default function OeuvreIdentite({ c, onSaved, sfx, viens = 0 }) {
  const [ouvert, setOuvert] = useState(lirePli);
  const depart = () => Object.fromEntries(CHAMPS.map((k) => [k, c[k] || ""]));
  const [f, setF] = useState(depart);
  const [busy, setBusy] = useState(false);
  useEffect(() => { setF(depart()); }, [c.id, c.updated_at]); // eslint-disable-line react-hooks/exhaustive-deps
  const sale = CHAMPS.some((k) => (f[k] || "") !== (c[k] || ""));
  const plier = () => { const v = !ouvert; setOuvert(v); try { localStorage.setItem(PLI, v ? "1" : "0"); } catch (_) { /* rien */ } try { sfx?.("select"); } catch (_) { /* rien */ } };
  const el = useRef(null); useEffect(() => { if (!viens) return; setOuvert(true); setTimeout(() => el.current?.scrollIntoView({ block: "start", behavior: "smooth" }), 60); }, [viens]);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const enregistrer = async () => {
    if (busy || !sale) return;
    if (!f.title.trim()) { toast.error("Le titre est requis"); return; }
    setBusy(true);
    try {
      const full = await getCreationFull(c.id);
      const saved = await updateCreation(c.id, { ...full, ...f, title: f.title.trim() }, true);
      try { sfx?.("save"); } catch (_) { /* rien */ }
      toast.success("Identité enregistrée"); onSaved?.(saved);
    } catch (_) { toast.error("L'identité n'a pas pu être enregistrée"); }
    setBusy(false);
  };

  return (
    <section className={"of-idt" + (ouvert ? " open" : "")} data-testid="fiche-identite" ref={el}>
      <button type="button" className="of-idt-h" onClick={plier} aria-expanded={ouvert} data-testid="fiche-identite-pli">
        <span>L'identité</span><small>Titre, accroche, résumé</small>
        {sale && <i className="of-led att" aria-label="Pas encore enregistré" />}<IoChevronDown className="ch" />
      </button>
      {ouvert && <div className="of-idt-c">
        <div className="of-idt-f">
          <label><span>Titre</span><input value={f.title} onChange={(e) => set("title", e.target.value)} maxLength={120} data-testid="fiche-identite-titre" /></label>
          <label><span>Accroche</span><input value={f.tagline} onChange={(e) => set("tagline", e.target.value)} maxLength={160} placeholder="Une phrase pour donner envie" data-testid="fiche-identite-accroche" /></label>
          <div className="of-idt-2">
            <label><span>Univers</span><input value={f.univers} onChange={(e) => set("univers", e.target.value)} maxLength={80} placeholder="Le monde de l'œuvre" /></label>
            <label className="emb"><span>Emblème</span><input value={f.kanji} onChange={(e) => set("kanji", e.target.value)} maxLength={3} /></label>
          </div>
          <label><span>Résumé <em>{f.synopsis.length} car.</em></span><textarea rows={4} value={f.synopsis} onChange={(e) => set("synopsis", e.target.value)} placeholder="300 à 500 caractères, c'est l'idéal" /></label>
          <div className="of-idt-b">
            {sale && <button type="button" className="of-idt-no" onClick={() => { setF(depart()); }} disabled={busy}>Annuler</button>}
            <button type="button" className={"of-idt-ok" + (sale ? " sale" : "")} onClick={enregistrer} disabled={busy || !sale} data-testid="fiche-identite-ok">{busy ? "…" : sale ? "Enregistrer" : <><IoCheckmark /> Enregistré</>}</button>
          </div>
        </div>
      </div>}
    </section>
  );
}
