import { useState } from "react";
import { toast } from "sonner";
import { IoClose, IoChevronUp, IoChevronDown, IoTrashOutline, IoCreateOutline, IoLogoYoutube, IoListOutline, IoImageOutline, IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { getCreationFull, updateCreation } from "@/lib/api";
import { confirmer } from "@/components/Engagement";
import { atelierApi } from "@/lib/atelier";
import EpisodeFiche from "@/components/nexus/EpisodeFiche";

// Les épisodes d'une série vidéo : un seul endroit. Chaque ligne ouvre sa fiche (lien, titre, résumé, vignette, sortie,
// avant-première) ; on range, on supprime, on ajoute, on importe une playlist YouTube. Tout part tout de suite sur la Station.
const yid = (u) => (String(u || "").match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/) || [])[1] || "";
const jour = (d) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default function OeuvreEpisodes({ c, sortant, fermer, change, changerType, sfx }) {
  const L0 = c.episodes || [];
  const [ordre, setOrdre] = useState(null); // l'ordre en cours de rangement (indices) : envoyé en une fois avec « Enregistrer l'ordre »
  const L = ordre ? ordre.map((k) => L0[k]).filter(Boolean) : L0;
  const [glisse, setGlisse] = useState(null); // { de, sur } : glisser-déposer à la souris
  const ranger = (fn) => setOrdre((o) => { const a = [...(o || L0.map((_, k) => k))]; fn(a); return a; });
  const deplacer = (a, de, vers) => { const [x] = a.splice(de, 1); a.splice(vers, 0, x); };
  const [fiche, setFiche] = useState(null); // { i } (i = null : nouvel épisode)
  const [ask, setAsk] = useState(null); // { i, quoi: "suppr" } ou { quoi: "playlist" }
  const [pl, setPl] = useState("");
  const [busy, setBusy] = useState(false);
  const tap = () => { try { sfx?.("select"); } catch (_) { /* rien */ } };
  const ecrire = async (fn, ok) => {
    if (busy) return false; setBusy(true);
    try { const full = await getCreationFull(c.id); const eps = fn([...(full.episodes || [])]); await updateCreation(c.id, { ...full, episodes: eps, serie_video: true }, true); if (ok) toast.success(ok); await change(); setBusy(false); return true; }
    catch (_) { toast.error("Ça n'a pas pu être enregistré"); setBusy(false); return false; }
  };
  const bouger = (i, d) => ranger((a) => { const j = i + d; if (j >= 0 && j < a.length) [a[i], a[j]] = [a[j], a[i]]; });
  const sig = (eps) => eps.map((e) => e.id || e.url || e.title).join("|");
  const enregistrerOrdre = async () => {
    const o = ordre; if (!o || busy) return; setBusy(true);
    try { const full = await getCreationFull(c.id); const eps = full.episodes || [];
      // la liste a bougé ailleurs (un autre appareil) depuis que tu ranges : on ne mélange rien, on recharge
      if (sig(eps) !== sig(L0)) { setOrdre(null); setBusy(false); await change(); toast.warning("La liste a changé ailleurs entre-temps : je l'ai rechargée, range-la à nouveau"); return; }
      await updateCreation(c.id, { ...full, episodes: o.map((k) => eps[k]), serie_video: true }, true);
      setOrdre(null); toast.success("Ordre enregistré"); await change();
    } catch (_) { toast.error("L'ordre n'a pas pu être enregistré"); }
    setBusy(false);
  };
  // un épisode est une vidéo : sur une œuvre déjà visible, chaque ajout se confirme
  const vu = () => c.brouillon || c.coming_soon || confirmer({ id: c.id, titre: c.title });
  const enregistrer = async (v) => { const i = fiche?.i; if (i == null && !(await vu())) return; const ok = await ecrire((eps) => { if (i == null) eps.push({ content: "", rich: false, ...v }); else eps[i] = { ...eps[i], ...v }; return eps; }, i == null ? "Épisode ajouté" : "Épisode enregistré"); if (ok) setFiche(null); };
  const playlist = async () => {
    const l = (pl.match(/[?&]list=([\w-]+)/) || [])[1]; if (!l) { toast.error("Ce lien ne contient pas de playlist (« list= »)"); return; }
    if (!(await vu())) return;
    setBusy(true);
    try {
      const ids = await atelierApi.ytPlaylist(l); if (!ids?.length) { toast.error("Playlist vide ou privée"); setBusy(false); return; }
      let t = {}; try { t = await atelierApi.ytTitles(ids.slice(0, 100).join(",")); } catch (_) { /* titres plus tard */ }
      setBusy(false);
      let n = 0;
      await ecrire((eps) => { const have = new Set(eps.map((e) => yid(e.url)).filter(Boolean)); const add = ids.filter((v) => !have.has(v)).map((v, k) => ({ title: t?.[v]?.title || `Épisode ${eps.length + k + 1}`, description: "", url: `https://www.youtube.com/watch?v=${v}`, image: "", content: "", rich: false })); n = add.length; return [...eps, ...add]; });
      toast.success(`${n} épisode${n > 1 ? "s" : ""} ajouté${n > 1 ? "s" : ""}`); setAsk(null); setPl("");
    } catch (_) { toast.error("Playlist introuvable"); setBusy(false); }
  };
  return (
    <div className={"of-pan" + (sortant ? " sort" : "")} role="dialog" aria-label="Les épisodes" data-testid="fiche-episodes">
      <header className="of-top"><button type="button" className="of-ico" onClick={fermer} aria-label="Revenir à la page de l'œuvre" data-testid="eps-close"><IoClose size={20} /></button><b>Les épisodes</b></header>
      <div className="of-pan-c">
        <p className="of-k">// {L.length} ÉPISODE{L.length > 1 ? "S" : ""} · {L.filter((e) => !e.masque && (!e.release_at || new Date(e.release_at) <= new Date())).length} EN LIGNE</p>
        {changerType && <div className="of-chtype" data-testid="eps-type"><span>// TYPE</span><b>Série vidéo</b><button type="button" onClick={changerType}>Changer de type</button></div>}
        <p className="of-pan-dit">Touche un épisode pour ouvrir sa fiche : le lien, le titre, le résumé, la vignette, la date de sortie. Ce que tu enregistres part tout de suite sur ta Station.</p>
        {L.length > 1 && <div className="of-eprange">
          <button type="button" className="of-chb" disabled={busy} onClick={() => ranger((a) => a.reverse())} data-testid="ep-inverser">⇅ Inverser l'ordre</button>
          {ordre && <><button type="button" className="of-chb" disabled={busy} onClick={() => setOrdre(null)}>Annuler</button><button type="button" className="of-chb pri" disabled={busy} onClick={enregistrerOrdre} data-testid="ep-ordre-ok">{busy ? "…" : "Enregistrer l'ordre"}</button></>}
          {!ordre && <small>Range avec les flèches{typeof window !== "undefined" && window.matchMedia?.("(hover:hover)").matches ? " ou en glissant une ligne" : ""} : rien ne part avant « Enregistrer l'ordre ».</small>}
        </div>}
        <ol className="of-chl of-chl2 of-epl">{L.map((e, i) => { const v = e.image || (yid(e.url) ? `https://i.ytimg.com/vi/${yid(e.url)}/mqdefault.jpg` : ""); const prog = e.release_at && new Date(e.release_at) > new Date(); const a = ask?.i === i ? ask : null; return (
          <li key={e.id || i} style={{ "--i": i }} className={(e.masque ? "k-masque" : prog ? "k-prog" : e.url ? "k-ok" : "k-brouillon") + (glisse && glisse.sur === i && glisse.de !== i ? " of-drop" : "")}
            draggable={!busy} onDragStart={(ev) => { try { ev.dataTransfer.setData("text/plain", String(i)); ev.dataTransfer.effectAllowed = "move"; } catch (_) { /* rien */ } setGlisse({ de: i, sur: i }); }}
            onDragOver={(ev) => { if (!glisse) return; ev.preventDefault(); if (glisse.sur !== i) setGlisse({ ...glisse, sur: i }); }}
            onDrop={(ev) => { ev.preventDefault(); if (glisse && glisse.de !== i) ranger((a) => deplacer(a, glisse.de, i)); setGlisse(null); }} onDragEnd={() => setGlisse(null)}>
            <div className="of-chr">
              <button type="button" className="of-chw of-epw" onClick={() => { if (ordre) { toast.info("Enregistre d'abord le nouvel ordre"); return; } tap(); setFiche({ i }); }} data-testid={`ep-${i}`}>
                <span className="of-epv" style={v ? { backgroundImage: `url(${v})` } : undefined}>{!v && <IoImageOutline />}<em>{String(i + 1).padStart(2, "0")}</em></span>
                <span className="t"><b>{e.title || `Épisode ${i + 1}`}</b><small className={e.masque ? "masque" : prog ? "prog" : e.url ? "ok" : ""}><i className="of-led" />{e.masque ? "Masqué" : !e.url ? "Sans lien" : prog ? `Programmé · ${jour(e.release_at)}` : "En ligne"}</small></span>
                <IoCreateOutline size={17} className="of-chpen" />
              </button>
              <div className="of-cha of-epa">
                <button type="button" className="of-chb ico" disabled={busy || i === 0} onClick={() => bouger(i, -1)} aria-label="Monter"><IoChevronUp /></button>
                <button type="button" className="of-chb ico" disabled={busy || i === L.length - 1} onClick={() => bouger(i, 1)} aria-label="Descendre"><IoChevronDown /></button>
                <button type="button" className="of-chb ico" disabled={busy || !!ordre} onClick={() => ecrire((eps) => eps.map((x, k) => (k === i ? { ...x, masque: !x.masque } : x)), e.masque ? "Réaffiché : il est de nouveau sur ta Station" : "Masqué : le public ne le voit plus, rien n'est supprimé")} aria-label={e.masque ? "Réafficher" : "Masquer"} title={e.masque ? "Réafficher" : "Masquer"} data-testid={`ep-masquer-${i}`}>{e.masque ? <IoEyeOutline /> : <IoEyeOffOutline />}</button>
                <button type="button" className="of-chb ico" disabled={busy || !!ordre} onClick={() => setAsk(a ? null : { i, quoi: "suppr" })} aria-label="Supprimer" data-testid={`ep-suppr-${i}`}><IoTrashOutline /></button>
              </div>
            </div>
            {a && <div className="of-chask"><p>« {e.title || `Épisode ${i + 1}`} » quitte ta Station. La vidéo, elle, reste sur YouTube.</p><div className="of-chrow"><button type="button" className="of-chb" onClick={() => setAsk(null)}>Garder</button><button type="button" className="of-chb dang" disabled={busy} onClick={async () => { if (await ecrire((eps) => eps.filter((_, k) => k !== i), "Épisode supprimé")) setAsk(null); }} data-testid={`ep-suppr-ok-${i}`}>Supprimer</button></div></div>}
          </li>); })}</ol>
        {!L.length && <p className="of-pan-dit">Aucun épisode pour l'instant.</p>}
        <button type="button" className="of-chadd" onClick={() => { tap(); setFiche({ i: null }); }} data-testid="ep-nouveau">+ Ajouter un épisode</button>
        <button type="button" className="of-chadd" onClick={() => setAsk(ask?.quoi === "playlist" ? null : { quoi: "playlist" })} data-testid="ep-playlist"><IoLogoYoutube style={{ verticalAlign: "-2px" }} /> Depuis une playlist YouTube</button>
        {ask?.quoi === "playlist" && <div className="of-chask"><p>// LE LIEN DE LA PLAYLIST · il contient « list= »</p><div className="of-chrow"><input type="url" value={pl} onChange={(e) => setPl(e.target.value)} placeholder="https://youtube.com/playlist?list=…" className="of-epin" /><button type="button" className="of-chb pri" disabled={busy || !pl.trim()} onClick={playlist}>{busy ? "…" : "Importer"}</button></div></div>}
        <div className="of-chlien"><button type="button" onClick={changerType}><IoListOutline /> Le type, le bouton, l'affichage de la liste</button></div>
      </div>
      {fiche && <EpisodeFiche creationId={c.id} acc={c.accent} serie={c.title} numero={fiche.i == null ? L.length + 1 : fiche.i + 1} ep={fiche.i == null ? null : L[fiche.i]} nouveau={fiche.i == null} onClose={() => setFiche(null)} onSave={enregistrer} saving={busy}
        onDelete={fiche.i == null ? null : async () => { if (await ecrire((eps) => eps.filter((_, k) => k !== fiche.i), "Épisode supprimé")) setFiche(null); }} />}
    </div>
  );
}
