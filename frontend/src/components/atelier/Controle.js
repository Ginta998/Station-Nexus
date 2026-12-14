import { useState } from "react";
import { IoArrowBack, IoChevronForward } from "react-icons/io5";
import { listCreations, getCreation, posterUrl } from "@/lib/api";
import { isOeuvre } from "@/lib/atelier";
import { manuscritDe, naturePasDite, estTexte, estSerieVideo } from "@/lib/oeuvreManuscrit";
import { fmtOfCreation } from "@/components/nexus/NexusHome";
import { useApp } from "@/context/AppContext";
import "@/components/atelier/creations.css";

/*
  Le Contrôle de la Station : un bouton, et chaque création de ta vraie Station passe sous le scanner, une par une.
  Vert : tout est en place. Orange : quelque chose demande ton attention, avec « Aller voir » sur la bonne page.
  Il ne change rien : il regarde seulement (à lancer après chaque push, ou quand tu veux).
*/
const norm = (o) => JSON.stringify(Object.keys(o || {}).sort().reduce((a, k) => (o[k] === "" || o[k] == null ? a : { ...a, [k]: o[k] }), {}));

// ce qui cloche pour une création : [{ t: le constat, sec: l'écran où aller }]
function examiner(c, items) {
  const r = [];
  const oeuvre = items.find((i) => isOeuvre(i) && i.fields?.creation_id === c.id);
  if (!oeuvre) r.push({ t: "Pas encore dans l'Atelier", go: "rapatriement" });
  if (!c.has_poster && !c.poster) r.push({ t: "Pas d'affiche", sec: "id", info: true });
  if (!(c.tagline || "").trim()) r.push({ t: "Pas d'accroche", sec: "id", info: true });
  const maintenant = new Date();
  if (naturePasDite(c)) r.push({ t: "Feuilleton écrit ou série vidéo ? À préciser", sec: "nature" });
  else if (estTexte(c)) {
    const ms = manuscritDe(items, c.id);
    if (!ms && (c.chapters || []).length) r.push({ t: "Le texte n'est pas encore dans le Manuscrit", sec: "content" });
    if (!(c.chapters || []).length) r.push({ t: "Aucun chapitre en ligne", sec: "content" });
    if (ms) {
      const plan = ms.fields.manuscrit.plan || [];
      const ids = new Set((c.chapters || []).map((x) => x.id));
      const perdus = plan.filter((n) => n.type === "chapter" && n.published?.chapter_id && !ids.has(n.published.chapter_id)).length;
      if (perdus) r.push({ t: `${perdus} chapitre${perdus > 1 ? "s" : ""} du Manuscrit ne ${perdus > 1 ? "sont" : "est"} plus en ligne`, sec: "content" });
      const corr = plan.filter((n) => n.published?.corrige_en_ligne).length;
      if (corr) r.push({ t: `${corr} correction${corr > 1 ? "s" : ""} faite${corr > 1 ? "s" : ""} dans le livre à reprendre`, sec: "content" });
      const livre = ["livre", "codex"].includes(fmtOfCreation(c));
      if (livre && ms.fields.manuscrit.jaq && norm(ms.fields.manuscrit.jaq) !== norm(c.jaquette)) r.push({ t: "L'objet du Manuscrit n'est pas encore sur la Station", sec: "objet" });
    }
  } else if (estSerieVideo(c)) {
    const sans = (c.episodes || []).filter((e) => !String(e.url || "").trim()).length;
    if (!(c.episodes || []).length) r.push({ t: "Aucun épisode", sec: "content" });
    if (sans) r.push({ t: `${sans} épisode${sans > 1 ? "s" : ""} sans lien vidéo`, sec: "content" });
  } else if (c.launch_type === "film" && !c.film_url && !c.has_film) r.push({ t: "Le film n'a pas de lien ni de fichier", sec: "content" });
  else if (c.launch_type === "album" && !(c.tracks || []).length) r.push({ t: "L'album n'a pas encore de titre", sec: "content" });
  const units = [...(c.chapters || []), ...(c.episodes || [])];
  const prog = units.filter((u) => u.release_at && isNaN(new Date(u.release_at))).length;
  if (prog) r.push({ t: `${prog} date${prog > 1 ? "s" : ""} de sortie illisible${prog > 1 ? "s" : ""}`, sec: "content" });
  const avenir = units.filter((u) => u.release_at && new Date(u.release_at) > maintenant).length;
  return { r, oeuvre, avenir };
}

export function ControleStation({ at, go }) {
  const { sfx } = useApp();
  const [phase, setPhase] = useState("pret"); // pret → cours → fini
  const [liste, setListe] = useState([]);
  const [res, setRes] = useState({}); // id → { r, oeuvre, avenir } | { erreur }
  const [cur, setCur] = useState(null);
  const lancer = async () => {
    if (phase === "cours") return;
    try { sfx?.("select"); } catch (_) { /* rien */ }
    setPhase("cours"); setRes({});
    let cs = []; try { cs = await listCreations(); } catch (_) { setPhase("pret"); return; }
    setListe(cs);
    const items = at.allItems || at.items;
    for (const c0 of cs) {
      setCur(c0.id);
      let out;
      try { const c = await getCreation(c0.id); /* sans les images : léger, même au téléphone */ out = examiner({ ...c0, ...c, has_poster: !!(c0.has_poster || c.has_poster) }, items); }
      catch (_) { out = { erreur: true, r: [{ t: "Sa page ne s'ouvre pas", sec: "" }] }; }
      setRes((x) => ({ ...x, [c0.id]: out }));
      try { sfx?.(out.r.length ? "hover" : "select"); } catch (_) { /* rien */ }
      await new Promise((ok) => setTimeout(ok, 220));
    }
    setCur(null);
    setTimeout(() => { setPhase("fini"); try { sfx?.("select"); } catch (_) { /* rien */ } }, 350);
  };
  const faits = Object.keys(res).length; const nb = liste.length;
  const gros = (x) => (x?.r || []).filter((y) => !y.info); const petits = (x) => (x?.r || []).filter((y) => y.info);
  const aVoir = liste.filter((c) => gros(res[c.id]).length);
  const aCompleter = liste.filter((c) => res[c.id] && !gros(res[c.id]).length && petits(res[c.id]).length);
  const verts = liste.filter((c) => res[c.id] && !res[c.id].r.length);
  const aller = (c, x) => { const o = res[c.id]?.oeuvre; if (x.go) go({ name: x.go }); else go({ name: "creations", ouvre: o?.id || "", sec: x.sec || "" }); };
  return (
    <section className="at-view ow" data-testid="atelier-controle">
      <button className="at-link at-back" onClick={() => go({ name: "creations" })}><IoArrowBack size={13} /> Créations</button>
      <div className={"ow-rap ph-" + phase}>
        <p className="at-eyebrow mono">// CONTRÔLE DE LA STATION</p>
        <h1>{phase === "fini" ? (aVoir.length ? `${aVoir.length} création${aVoir.length > 1 ? "s" : ""} à regarder` : "Tout est en place.") : "Chaque création passe sous le scanner"}</h1>
        {phase === "pret" && <p className="ow-dit">Je regarde chaque création de ta Station : l'affiche, le contenu, le Manuscrit, l'objet, les liens des épisodes, les dates de sortie. Je ne change rien, je te dis seulement ce qui demande ton attention.</p>}
        {phase !== "pret" && <div className="ow-jauge" aria-live="polite"><span className="mono">{phase === "fini" ? `${verts.length} EN ORDRE · ${aVoir.length} À REGARDER${aCompleter.length ? ` · ${aCompleter.length} À COMPLÉTER` : ""}` : `${faits} / ${nb || "…"} CONTRÔLÉES`}</span><i style={{ "--p": nb ? faits / nb : 0 }} /></div>}
        {phase === "fini" && aVoir.length > 0 && <div className="ow-nat" data-testid="controle-bilan"><p className="mono">// À REGARDER</p>
          {aVoir.map((c) => gros(res[c.id]).map((y, j) => (
            <div key={c.id + j} className="ow-nat-l"><i style={{ backgroundImage: `url(${posterUrl(c.id, c.updated_at, 120)})` }} /><b>{c.title}<small style={{ display: "block", fontWeight: 400, color: "var(--text-secondary)" }}>{y.t}</small></b><button onClick={() => aller(c, y)} data-testid={`controle-aller-${c.id}-${j}`}>Aller voir <IoChevronForward style={{ verticalAlign: "-2px" }} /></button></div>)))}
        </div>}
        {phase === "fini" && aCompleter.length > 0 && <p className="ow-dit ow-ctl-info" data-testid="controle-completer">À compléter quand tu veux (rien de bloquant) : {aCompleter.map((c) => `${c.title} (${petits(res[c.id]).map((y) => y.t.toLowerCase()).join(", ")})`).join(" · ")}.</p>}
        {phase !== "pret" && <ol className="ow-rl ow-ctl">
          {liste.map((c, k) => { const x = res[c.id]; const etat = !x ? (cur === c.id ? "cur" : "") : gros(x).length ? "fait orange" : x.r.length ? "fait gris" : "fait ok"; return (
            <li key={c.id} className={etat} style={{ "--k": k }} data-testid={`controle-${c.id}`}>
              <i style={{ backgroundImage: `url(${posterUrl(c.id, c.updated_at, 200)})` }} />
              <b>{c.title}</b><em className="mono">{!x ? (cur === c.id ? "SCAN…" : "EN ATTENTE") : gros(x).length ? `${gros(x).length} À VOIR` : x.r.length ? "À COMPLÉTER" : "✓ EN ORDRE"}</em>
              <small>{x ? (x.r.length ? x.r.map((y) => y.t).join(" · ") : x.avenir ? `${x.avenir} sortie${x.avenir > 1 ? "s" : ""} programmée${x.avenir > 1 ? "s" : ""}` : "Rien à signaler") : ""}</small>
              <span className="ln" />
            </li>); })}
        </ol>}
        <div className="ow-pied" style={{ marginTop: 16 }}>
          {phase !== "cours" && <button className="ow-go ow-go-big" onClick={lancer} data-testid="controle-go">{phase === "fini" ? "Relancer le contrôle" : "Lancer le contrôle"}</button>}
        </div>
      </div>
    </section>
  );
}
