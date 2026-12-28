import { useMemo, useState } from "react";
import { toast } from "sonner";
import { momentNX } from "@/lib/nx";
import { IoClose, IoCreateOutline, IoDocumentTextOutline, IoImageOutline, IoTimeOutline, IoCloudUploadOutline, IoCloudOfflineOutline, IoRefreshOutline, IoAlertCircleOutline, IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { RatingFields, RatingBadge } from "@/components/Classement";
import { confirmer } from "@/components/Engagement";
import { chapitresDuManuscrit, etatChapitre, publierChapitre, depublierChapitre, oublierCorrection, masquerChapitre } from "@/lib/publierChapitre";

// La liste des chapitres d'une œuvre écrite : chaque ligne dit où en est le chapitre et fait le geste en un toucher.
// Publier · Programmer · Mettre à jour · Dépublier. La classification se demande une seule fois, à la première publication.
const jour = (d) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const demainMidi = () => { const d = new Date(Date.now() + 864e5); d.setHours(12, 0, 0, 0); const z = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T12:00`; };

export default function OeuvreChapitres({ c, ms, mot = "chapitre", typeLabel = "", changerType, items, at, sortant, fermer, ecrire, nouveau, busyNouveau, versEnLigne, toutMs, change, sfx }) {
  const M = ms.fields.manuscrit; const sc = M.kind === "scenario";
  const L = useMemo(() => chapitresDuManuscrit(ms, items), [ms, items]);
  const [ask, setAsk] = useState(null); // { id, quoi: "date" | "classe" | "depub" | "maj" | "voir", apres }
  const [date, setDate] = useState(demainMidi());
  const [rt, setRt] = useState({ rating: M.rating || "", topics: M.ratingTopics || [], blur: !!M.ratingBlur });
  const [busy, setBusy] = useState("");
  const classee = !!c.rating;
  const tap = () => { try { sfx?.("select"); } catch (_) { /* rien */ } };

  const go = async (x, quoi, opt = {}) => {
    if (busy) return;
    // première publication d'une œuvre pas encore classée : on demande une fois, ici
    if ((quoi === "pub" || quoi === "prog") && !classee && !opt.rating) { setAsk({ id: x.ch.node.id, quoi: "classe", apres: quoi }); return; }
    // les deux confirmations, une fois pour toute l'œuvre (un brouillon les donnera en sortant)
    if ((quoi === "pub" || quoi === "prog") && !c.engage && !c.brouillon && !(await confirmer({ id: c.id, titre: c.title, mot: quoi === "prog" ? "Programmer" : "Publier" }))) return;
    setBusy(x.ch.node.id);
    try {
      if (quoi === "depub") { await depublierChapitre(at, ms, x); toast.success("Chapitre retiré de ta Station : il reste dans le Manuscrit"); }
      else if (quoi === "masquer" || quoi === "afficher") { await masquerChapitre(c.id, x.ch.node.published.chapter_id, quoi === "masquer"); toast.success(quoi === "masquer" ? "Masqué : tes lecteurs ne le voient plus, rien n'est supprimé" : "Réaffiché : il est de nouveau sur ta Station"); }
      else { const rel = quoi === "prog" ? new Date(opt.date || date).toISOString() : "";
        await publierChapitre(at, ms, x, { creation_id: c.id, release_at: rel, rating: opt.rating || null });
        toast.success(quoi === "prog" ? `Programmé : il sort le ${jour(rel)}` : quoi === "maj" ? "Mis à jour sur ta Station" : "Publié : il est sur ta Station");
        if (!quoi || quoi === "pub" || quoi === "publier") momentNX("publie", { titre: x?.ch?.node?.title || "" }); }
      try { sfx?.("save"); } catch (_) { /* rien */ }
      setAsk(null); await change();
    } catch (_) { toast.error("Ça n'est pas parti : réessaie dans un instant"); }
    setBusy("");
  };

  return (
    <div className={"of-pan" + (sortant ? " sort" : "")} role="dialog" aria-label="Le contenu" data-testid="fiche-chapitres">
      <header className="of-top"><button type="button" className="of-ico" onClick={fermer} aria-label="Revenir à la page de l'œuvre" data-testid="chap-close"><IoClose size={20} /></button><b>Le contenu</b></header>
      <div className="of-pan-c">
        <p className="of-k">// {sc ? "LE SCÉNARIO" : `${L.length} ${mot.toUpperCase()}${L.length > 1 ? "S" : ""}`} · {L.filter((x) => x.ch.node.published && etatChapitre(x, c).k !== "masque").length} EN LIGNE</p>
        {changerType && <div className="of-chtype" data-testid="chap-type"><span>// TYPE</span><b>{sc ? "Scénario" : typeLabel}</b><button type="button" onClick={changerType} data-testid="chap-type-changer">Changer de type</button></div>}
        <p className="of-pan-dit">Touche un titre pour l'écrire dans le Manuscrit. Le bouton à droite fait le geste : publier, programmer, mettre à jour, dépublier.</p>
        <ol className="of-chl of-chl2">{L.map((x, i) => { const e = etatChapitre(x, c); const id = x.ch.node.id; const a = ask?.id === id ? ask : null; const b = busy === id; return (
          <li key={id} style={{ "--i": i }} className={"k-" + e.k + (a ? " ouvert" : "")}>
            <div className="of-chr">
              <button type="button" className="of-chw" onClick={() => ecrire(id)} data-testid={`chap-${i}`}>
                <span className="n">{String(i + 1).padStart(2, "0")}</span>
                <span className="t"><b>{x.ch.node.title || `Chapitre ${i + 1}`}</b>
                  <small className={e.k}><i className="of-led" />{e.l}{e.date ? ` · ${jour(e.date)}` : ""}{e.change && e.k !== "brouillon" ? " · modifié depuis" : ""}</small>
                  {e.corrige && <small className="of-corr"><IoAlertCircleOutline /> Corrigé dans le livre · à reprendre</small>}</span>
                <IoCreateOutline size={17} className="of-chpen" />
              </button>
              <div className="of-cha">
                {e.k === "brouillon" && <><button type="button" className="of-chb pri" disabled={b} onClick={() => { tap(); go(x, "pub"); }} data-testid={`chap-pub-${i}`}><IoCloudUploadOutline /> {b ? "…" : "Publier"}</button>
                  <button type="button" className="of-chb ico" disabled={b} onClick={() => { tap(); setAsk(a?.quoi === "date" ? null : { id, quoi: "date" }); }} aria-label="Programmer une date de sortie" title="Programmer" data-testid={`chap-prog-${i}`}><IoTimeOutline /></button></>}
                {e.k !== "brouillon" && e.change && <button type="button" className="of-chb pri" disabled={b} onClick={() => { tap(); e.corrige ? setAsk({ id, quoi: "maj" }) : go(x, "maj"); }} data-testid={`chap-maj-${i}`}><IoRefreshOutline /> {b ? "…" : "Mettre à jour"}</button>}
                {e.k === "masque" && <button type="button" className="of-chb pri" disabled={b} onClick={() => { tap(); go(x, "afficher"); }} data-testid={`chap-afficher-${i}`}><IoEyeOutline /> {b ? "…" : "Réafficher"}</button>}
                {e.k !== "brouillon" && e.k !== "masque" && <button type="button" className="of-chb ico" disabled={b} onClick={() => { tap(); go(x, "masquer"); }} aria-label="Masquer (le public ne le voit plus, rien n'est supprimé)" title="Masquer" data-testid={`chap-masquer-${i}`}><IoEyeOffOutline /></button>}
                {e.k !== "brouillon" && <button type="button" className="of-chb" disabled={b} onClick={() => { tap(); setAsk(a?.quoi === "depub" ? null : { id, quoi: "depub" }); }} data-testid={`chap-depub-${i}`}><IoCloudOfflineOutline /> {e.k === "prog" ? "Annuler" : "Dépublier"}</button>}
              </div>
            </div>
            {a?.quoi === "date" && <div className="of-chask"><p>// QUAND IL SORT</p><div className="of-chrow"><input type="datetime-local" value={date} min={demainMidi().slice(0, 10) + "T00:00"} onChange={(ev) => setDate(ev.target.value)} aria-label="Date et heure de sortie" />
              <button type="button" className="of-chb pri" disabled={b || !date} onClick={() => go(x, "prog")} data-testid={`chap-prog-ok-${i}`}>Programmer</button></div></div>}
            {a?.quoi === "depub" && <div className="of-chask"><p>Il quitte ta Station (avec son image et sa musique de lecture). Son texte reste dans le Manuscrit : tu pourras le republier. Pour le cacher sans rien perdre, « Masquer » suffit.</p><div className="of-chrow"><button type="button" className="of-chb" onClick={() => setAsk(null)}>Garder en ligne</button>{e.k !== "masque" && e.k !== "prog" && <button type="button" className="of-chb" disabled={b} onClick={() => go(x, "masquer")}><IoEyeOffOutline /> Masquer plutôt</button>}<button type="button" className="of-chb dang" disabled={b} onClick={() => go(x, "depub")} data-testid={`chap-depub-ok-${i}`}>{e.k === "prog" ? "Annuler la sortie" : "Dépublier"}</button></div></div>}
            {a?.quoi === "maj" && <div className="of-chask"><p>Ce chapitre a été corrigé dans le livre le {jour(e.corrige.date)}, et une partie n'a pas trouvé sa place dans le Manuscrit. Mettre à jour remplacera cette correction en ligne.</p><div className="of-chrow"><button type="button" className="of-chb" onClick={() => setAsk({ id, quoi: "voir" })}>Voir la correction</button><button type="button" className="of-chb dang" disabled={b} onClick={() => go(x, "maj")} data-testid={`chap-maj-ok-${i}`}>Remplacer quand même</button></div></div>}
            {a?.quoi === "voir" && <div className="of-chask"><p>// LA VERSION CORRIGÉE DANS LE LIVRE · copie ce qu'il te faut dans le Manuscrit</p><div className="of-chvoir" dangerouslySetInnerHTML={{ __html: e.corrige?.html || "" }} />
              <div className="of-chrow"><button type="button" className="of-chb" onClick={() => ecrire(id)}>Ouvrir le Manuscrit</button><button type="button" className="of-chb pri" onClick={async () => { await oublierCorrection(at, ms, id); setAsk(null); await change(); toast.success("Noté : la correction est reprise"); }}>C'est repris</button></div></div>}
            {a?.quoi === "classe" && <div className="of-chask" data-testid="chap-classe"><p>// POUR QUI ? · une seule fois pour toute l'œuvre</p>
              <RatingFields compact rating={rt.rating} topics={rt.topics} blur={rt.blur} set={(o) => setRt((r) => ({ ...r, ...o }))} />
              <div className="of-chrow"><button type="button" className="of-chb" onClick={() => setAsk(null)}>Plus tard</button><button type="button" className="of-chb pri" disabled={!rt.rating || b} onClick={() => go(x, a.apres, { rating: rt })} data-testid="chap-classe-ok">{a.apres === "prog" ? "Classer et programmer" : "Classer et publier"}</button></div></div>}
          </li>); })}</ol>
        {classee && <p className="of-chcl"><RatingBadge r={c.rating} size={18} /> Classée une fois pour toute l'œuvre · elle se change dans « La sortie ».</p>}
        {!sc && <button type="button" className="of-chadd" onClick={nouveau} disabled={busyNouveau} data-testid="chap-nouveau">+ Écrire {mot === "épisode" ? "un nouvel épisode" : "un nouveau chapitre"}</button>}
        <div className="of-chlien">
          <button type="button" onClick={toutMs}><IoDocumentTextOutline /> Tout le manuscrit (plan, papier, musique)</button>
          <button type="button" onClick={versEnLigne}><IoImageOutline /> Les {mot}s en ligne : titres, images, musique</button>
        </div>
      </div>
    </div>
  );
}
