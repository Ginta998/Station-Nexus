import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoArrowBack, IoCloudUploadOutline, IoCreateOutline, IoDocumentTextOutline, IoEyeOutline, IoFolderOutline, IoJournalOutline, IoLinkOutline, IoSearch } from "react-icons/io5";
import { listCreations, listCategories, getCreation, createCreation, updateCreation, getCreationFull, posterUrl, listJournal, uploadJournalImage } from "@/lib/api";
import { isOeuvre, isFolder, imgSrc, stripHtml } from "@/lib/atelier";
import { oeuvreFromCreation, OeuvreStation, goStation } from "@/components/atelier/StationLink";
import DriveSpace from "@/components/atelier/DriveSpace";
import { CoverDialog } from "@/components/atelier/AlexCore";
import "@/components/atelier/creations.css";

const EditorDialog = lazy(() => import("@/components/EditorDialog"));

/*
  L'Atelier crée, la Station publie.
  - Chaque création de la Station a son œuvre dans l'Atelier (rapatriement, une fois, tout d'un coup).
  - « Nouvelle création » est ici : 4 étapes, puis la page de l'œuvre.
  - La page de l'œuvre, la même pour tout : Créer › Publier › Forger › Vitrine, et le Journal en parallèle.
    Ses réglages sont ceux de l'éditeur de la Station, rangés dans ces onglets (rien n'est perdu, rien n'est inventé).
*/

// ce qu'on peut créer : ce que la Station sait déjà publier (pas de jeu vidéo pour l'instant)
export const TYPES = [
  { k: "film", l: "Film", s: "Une œuvre d'un seul tenant", launch: "film", cat: /film|cin/i, fmt: "film", outil: "Kitano", liens: true },
  { k: "serie", l: "Série", s: "Des épisodes", launch: "episodes", cat: /s[ée]rie/i, fmt: "serie", outil: "Kitano", liens: true },
  { k: "livre", l: "Livre", s: "Un roman, un récit, des nouvelles", launch: "chapters", cat: /livre|roman/i, fmt: "livre", outil: "Manuscrit", texte: true },
  { k: "feuilleton", l: "Feuilleton", s: "Un chapitre de plus, de temps en temps", launch: "chapters", cat: /livre|roman|feuill/i, fmt: "livre", outil: "Manuscrit", texte: true },
  { k: "bd", l: "Manga · BD · Webtoon", s: "Des planches, en chapitres", launch: "chapters", cat: /manga|bd|livre/i, fmt: "bd", outil: "Emaki", planches: true },
  { k: "scenario", l: "Scénario", s: "Un scénario à lire", launch: "reader", cat: /film|cin|livre/i, fmt: "film", outil: "Kitano", texte: true },
  { k: "album", l: "Album", s: "Des titres à écouter", launch: "album", cat: /musique|album|son/i, fmt: "autre", outil: "Album" },
  { k: "autre", l: "Une fiche", s: "Présenter un projet, un lien, une annonce", launch: "info", cat: /venir|dojo/i, fmt: "autre", outil: "" },
];
const typeOf = (c) => {
  if (!c) return TYPES[7];
  if (c.launch_type === "film" || c.launch_type === "link") return TYPES[0];
  if (c.launch_type === "episodes") return TYPES[1];
  if (c.launch_type === "album") return TYPES[6];
  if (c.launch_type === "chapters") return c.sens_lecture ? TYPES[4] : TYPES[2];
  if (c.launch_type === "reader") return TYPES[5];
  return TYPES[7];
};
const unitsOf = (c) => (c?.launch_type === "episodes" ? c.episodes : c?.launch_type === "album" ? c.tracks : c?.chapters) || [];
const unitWord = (c, n) => { const w = c?.launch_type === "episodes" ? ["épisode", "épisodes"] : c?.launch_type === "album" ? ["titre", "titres"] : c?.launch_type === "chapters" ? ["chapitre", "chapitres"] : null; return w ? `${n} ${n > 1 ? w[1] : w[0]}` : ""; };
const coverOf = (o, c) => (o?.image ? imgSrc(o.image) : c ? posterUrl(c.id, c.updated_at, 400) : "");
const surStation = (c) => !!c && !c.brouillon;

// ---------------------------------------------------------------- le rapatriement : une fois, tout d'un coup
const RAP_KEY = "nx-rapatriement";
export function useRapatriement(at) {
  const { data: creations } = useQuery({ queryKey: ["creations", "all"], queryFn: () => listCreations() });
  const manque = useMemo(() => (creations || []).filter((c) => !at.items.some((i) => isOeuvre(i) && i.fields?.creation_id === c.id)), [creations, at.items]);
  return { creations: creations || [], manque, pret: !!creations && !at.loading };
}
export function Rapatriement({ at, go }) {
  const { manque, pret } = useRapatriement(at);
  const [liste, setListe] = useState(null); // les créations ramenées, figées au départ
  const [fait, setFait] = useState({});
  const lance = useRef(false);
  useEffect(() => {
    if (!pret || lance.current) return; lance.current = true;
    const L = manque.slice(); setListe(L);
    (async () => {
      for (const c of L) {
        const u = at.universes.find((x) => (x.name || "").trim().toLowerCase() === (c.univers || "").trim().toLowerCase());
        // une œuvre du même nom, déjà dans l'Atelier mais pas reliée : on la relie au lieu d'en faire une seconde
        const meme = at.items.find((i) => isOeuvre(i) && !i.fields?.creation_id && (i.title || "").trim().toLowerCase() === (c.title || "").trim().toLowerCase());
        try { if (meme) await at.saveItem({ ...meme, image: meme.image || posterUrl(c.id, c.updated_at), fields: { ...meme.fields, creation_id: c.id } }); else await oeuvreFromCreation(at, c, u?.id || null, true); } catch (_) { /* elle restera à ramener */ }
        setFait((f) => ({ ...f, [c.id]: true }));
        await new Promise((r) => setTimeout(r, 260));
      }
      try { localStorage.setItem(RAP_KEY, "1"); } catch (_) { /* rien */ }
    })();
  }, [pret]); // eslint-disable-line react-hooks/exhaustive-deps
  const fini = liste && liste.every((c) => fait[c.id]);
  return (
    <section className="at-view ow" data-testid="atelier-rapatriement">
      <div className="ow-rap">
        <p className="at-eyebrow mono">// RAPATRIEMENT</p>
        <h1>On ramène tes créations dans l'Atelier</h1>
        <p className="ow-dit">Tout ce que tu avais fait dans la Station arrive ici : les épisodes, les chapitres, les liens. Tes visiteurs ne voient aucune différence, les adresses ne changent pas. Désormais, tu crées ici, et tu publies sur ta Station.</p>
        {!liste ? <p className="ow-dit">Je regarde ce qu'il y a sur ta Station…</p> : liste.length === 0 ? <p className="ow-dit">Tout est déjà dans l'Atelier.</p> : (
          <ol className="ow-rl">
            {liste.map((c) => (
              <li key={c.id} className={fait[c.id] ? "fait" : ""}>
                <i style={{ backgroundImage: `url(${posterUrl(c.id, c.updated_at, 200)})` }} />
                <b>{c.title}</b><em className="mono">{fait[c.id] ? "✓ ICI" : "…"}</em>
                <small>{[typeOf(c).l, unitWord(c, unitsOf(c).length)].filter(Boolean).join(" · ")}</small>
                <span className="ln" />
              </li>
            ))}
          </ol>
        )}
        {(fini || (liste && !liste.length)) && <button className="ow-go" onClick={() => go({ name: "creations", rap: true })} data-testid="rapatriement-ok">Voir mes créations ›</button>}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- mes créations : « Nouvelle création » en haut
export function CreationsHome({ at, go, rap }) {
  const { creations, manque, pret } = useRapatriement(at);
  const [filtre, setFiltre] = useState("tout");
  const [bandeau, setBandeau] = useState(!!rap);
  const deja = (() => { try { return localStorage.getItem(RAP_KEY) === "1"; } catch (_) { return true; } })();
  useEffect(() => { if (pret && manque.length && !deja) go({ name: "rapatriement" }); }, [pret]); // eslint-disable-line react-hooks/exhaustive-deps
  const cOf = (o) => creations.find((c) => c.id === o.fields?.creation_id);
  const oeuvres = at.items.filter(isOeuvre).sort((a, b) => String(b.updated_at || "").localeCompare(String(a.updated_at || "")));
  const vues = oeuvres.filter((o) => filtre === "tout" || (filtre === "ligne" ? surStation(cOf(o)) : !surStation(cOf(o))));
  return (
    <section className="at-view ow" data-testid="atelier-creations">
      <header className="at-head"><p className="at-eyebrow mono">// MES CRÉATIONS</p><h1>Créations</h1><p className="at-sub">Tout commence ici. Tu crées dans l'Atelier, tu publies sur ta Station.</p></header>
      <button className="ow-nouv" onClick={() => go({ name: "nouvelle" })} data-testid="creations-nouvelle"><b>+</b> NOUVELLE CRÉATION</button>
      {bandeau && <div className="ow-bandeau"><div><b>Tes créations sont rapatriées</b>Elles viennent de ta Station. Tu les gères ici, de A à Z.</div><button onClick={() => setBandeau(false)}>OK</button></div>}
      {pret && manque.length > 0 && deja && <div className="ow-bandeau"><div><b>{manque.length} création{manque.length > 1 ? "s" : ""} de ta Station {manque.length > 1 ? "ne sont" : "n'est"} pas encore ici</b>Faites ailleurs, ou avant le rapatriement.</div><button onClick={() => go({ name: "rapatriement" })}>Les ramener</button></div>}
      <div className="ow-filtres" role="tablist">{[["tout", "Tout"], ["cours", "En cours"], ["ligne", "Sur la Station"]].map(([k, l]) => <button key={k} role="tab" aria-selected={filtre === k} className={filtre === k ? "on" : ""} onClick={() => setFiltre(k)}>{l}</button>)}</div>
      <div className="ow-grille">
        {vues.map((o) => { const c = cOf(o); const n = unitsOf(c).length; return (
          <button key={o.id} className="ow-tuile" onClick={() => go({ name: "oeuvre", id: o.id })} data-testid={`creation-${o.id}`}>
            <span className="p" style={{ backgroundImage: coverOf(o, c) ? `url(${coverOf(o, c)})` : undefined, "--u": o.fields?.color || "var(--brand)" }}>{!coverOf(o, c) && <b>{(o.title || "·")[0]}</b>}</span>
            <span className="t">{o.title || "Sans titre"}</span>
            <small className="mono"><i className={surStation(c) ? "on" : ""} />{c ? typeOf(c).l.toUpperCase() : "PAS ENCORE DE VITRINE"}{c ? ` · ${surStation(c) ? (n ? unitWord(c, n).toUpperCase() : "EN LIGNE") : "EN COURS"}` : ""}</small>
          </button>
        ); })}
        {!vues.length && <p className="ow-dit">Rien ici pour l'instant.</p>}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- nouvelle création : 4 étapes
const ETAPES = ["Quoi", "Comment", "Univers", "Titre"];
export function NouvelleCreation({ at, go }) {
  const qc = useQueryClient();
  const { data: cats = [] } = useQuery({ queryKey: ["categories"], queryFn: listCategories });
  const [e, setE] = useState(0);
  const [W, setW] = useState({ type: "", start: "", liens: "", docs: [], univers: "", nouvU: "", titre: "", phrase: "", poster: "" });
  const [busy, setBusy] = useState(false);
  const [cherche, setCherche] = useState(false);
  const file = useRef(null);
  const set = (k, v) => setW((w) => ({ ...w, [k]: v }));
  const ty = TYPES.find((t) => t.k === W.type);
  const pen = (at.config?.modules || []).includes("pen");
  const docs = at.items.filter((i) => i.kind === "document" && !isOeuvre(i) && !isFolder(i) && !i.fields?.alexandrie && !i.fields?.oeuvre_id).slice(0, 30);
  const starts = !ty ? [] : [
    ["vide", <IoCreateOutline />, "Commencer vide", "L'œuvre s'ouvre sur sa page : tu ajoutes ce que tu veux, quand tu veux."],
    ...(ty.texte && pen && ty.k !== "scenario" ? [["manuscrit", <IoDocumentTextOutline />, "Écrire dans le Manuscrit", "Le Manuscrit s'ouvre ; tes chapitres partiront vers l'œuvre."]] : []),
    ...(ty.liens ? [["liens", <IoLinkOutline />, ty.k === "film" ? "Avec le lien du film" : "Avec les liens des épisodes", "YouTube, Vimeo, Dailymotion : un lien par ligne."]] : []),
    ...(ty.texte || ty.planches ? [["drive", <IoFolderOutline />, "Depuis ton Drive", "Des documents que tu as déjà écrits rejoignent l'œuvre."]] : []),
  ];
  const peut = e === 0 ? !!ty : e === 1 ? !!W.start && (W.start !== "liens" || !!W.liens.trim()) && (W.start !== "drive" || W.docs.length > 0) : e === 2 ? !!W.univers && (W.univers !== "+" || !!W.nouvU.trim()) : !!W.titre.trim();
  const envoie = async (f) => { if (!f) return; try { set("poster", (await uploadJournalImage(f)).url); } catch (_) { toast.error("Image refusée"); } };

  const creer = async () => {
    if (busy) return; setBusy(true);
    try {
      let u = null;
      if (W.univers === "+") u = await at.saveUniverse({ name: W.nouvU.trim(), color: "", kanji: "", description: "" });
      else if (W.univers !== "-") u = at.universes.find((x) => x.id === W.univers) || null;
      const cat = (cats.find((c) => ty.cat.test(c.key) || ty.cat.test(c.label || "")) || cats[0] || { key: "livres" }).key;
      const liens = W.liens.split(/\s+/).map((x) => x.trim()).filter((x) => /^https?:\/\//.test(x));
      const p = { title: W.titre.trim(), tagline: W.phrase.trim(), synopsis: "", category: cat, launch_type: ty.launch, launch_label: "", poster: W.poster || "", univers: u?.name || "", brouillon: true,
        sens_lecture: ty.planches ? "rtl" : "", episodes: ty.k === "serie" ? liens.map((url, i) => ({ title: `Épisode ${i + 1}`, description: "", url, image: "" })) : [],
        film_url: ty.k === "film" ? liens[0] || "" : "", chapters: [], tracks: [] };
      const c = await createCreation(p);
      const o = await at.createItem({ kind: "document", title: p.title, universe_id: u?.id || null, image: W.poster || posterUrl(c.id, c.updated_at),
        fields: { oeuvre: true, format: ty.fmt, status: "en cours", color: u?.color || "#e2453a", kanji: "", desc: p.tagline, playlist: "", creation_id: c.id } });
      for (const id of W.docs) { const d = at.items.find((x) => x.id === id); if (d) await at.saveItem({ ...d, universe_id: d.universe_id || u?.id || null, fields: { ...d.fields, oeuvre_id: o.id } }); }
      qc.invalidateQueries({ queryKey: ["creations"] });
      toast.success(`« ${p.title} » est dans ton Atelier`);
      if (W.start === "manuscrit") go({ name: "manuscrit" }); else go({ name: "oeuvre", id: o.id, tab: "creer" });
    } catch (_) { toast.error("Création impossible"); setBusy(false); }
  };

  return (
    <section className="at-view ow ow-wiz" data-testid="atelier-nouvelle">
      <button className="at-link at-back" onClick={() => go({ name: "creations" })}><IoArrowBack size={13} /> Créations</button>
      <nav className="ow-steps" aria-label="Étapes">{ETAPES.map((t, k) => <button key={t} className={k === e ? "on" : k < e ? "fait" : ""} disabled={k > e} onClick={() => setE(k)}>{t}</button>)}</nav>
      <div className="ow-corps">
        {e === 0 && <>
          <h1 className="ow-q">Qu'est-ce que tu crées ?</h1><p className="ow-dit">Ce que ce sera à la fin. Tu pourras y ajouter d'autres pièces.</p>
          <div className="ow-types">{TYPES.map((t) => <button key={t.k} className={"ow-type" + (W.type === t.k ? " on" : "")} onClick={() => setW((w) => ({ ...w, type: t.k, start: "" }))} data-testid={`nouvelle-type-${t.k}`}><span className={"ow-ob ob-" + t.k} style={W.poster ? { backgroundImage: `url(${imgSrc(W.poster)})` } : undefined} /><b>{t.l}</b><small>{t.s}</small>{t.outil && <em className="mono">{t.outil.toUpperCase()}</em>}</button>)}</div>
        </>}
        {e === 1 && <>
          <h1 className="ow-q">Comment tu commences ?</h1><p className="ow-dit">Quel que soit ton choix, la suite est la même : créer, publier, forger, la vitrine.</p>
          <div className="ow-starts">{starts.map(([k, ic, l, s]) => (
            <div key={k}>
              <button className={"ow-start" + (W.start === k ? " on" : "")} onClick={() => set("start", k)} data-testid={`nouvelle-start-${k}`}><i>{ic}</i><span><b>{l}</b><small>{s}</small></span></button>
              {W.start === k && k === "liens" && <textarea className="ow-in" rows={4} value={W.liens} onChange={(ev) => set("liens", ev.target.value)} placeholder="https://youtube.com/…" data-testid="nouvelle-liens" />}
              {W.start === k && k === "drive" && <div className="ow-docs">{docs.length ? docs.map((d) => { const on = W.docs.includes(d.id); return <button key={d.id} className={on ? "on" : ""} onClick={() => set("docs", on ? W.docs.filter((x) => x !== d.id) : [...W.docs, d.id])}><span>{d.title || "Sans titre"}</span><small className="mono">{on ? "✓ AJOUTÉ" : (at.universes.find((u) => u.id === d.universe_id)?.name || "DRIVE").toUpperCase()}</small></button>; }) : <p className="ow-dit">Pas encore de document dans ton Drive.</p>}</div>}
            </div>
          ))}</div>
        </>}
        {e === 2 && <>
          <h1 className="ow-q">Dans quel univers ?</h1><p className="ow-dit">L'œuvre rejoint sa Bible : les lieux, les personnages, les autres œuvres du même monde.</p>
          <div className="ow-univs">
            {at.universes.map((u) => <button key={u.id} className={"ow-univ" + (W.univers === u.id ? " on" : "")} style={{ "--u": u.color || "var(--brand)", backgroundImage: u.cover ? `url(${imgSrc(u.cover)})` : undefined }} onClick={() => set("univers", u.id)}><b>{u.name}</b><small className="mono">{at.items.filter((i) => isOeuvre(i) && i.universe_id === u.id).length} ŒUVRE(S)</small></button>)}
            <button className={"ow-univ vide" + (W.univers === "+" ? " on" : "")} onClick={() => set("univers", "+")}><b>+ Nouvel univers</b><small className="mono">SA BIBLE COMMENCE VIDE</small></button>
            <button className={"ow-univ vide" + (W.univers === "-" ? " on" : "")} onClick={() => set("univers", "-")}><b>Aucun pour l'instant</b><small className="mono">TU POURRAS LE RELIER</small></button>
          </div>
          {W.univers === "+" && <><p className="ow-k mono">LE NOM DE L'UNIVERS</p><input className="ow-in" autoFocus value={W.nouvU} onChange={(ev) => set("nouvU", ev.target.value)} placeholder="Le nom de ton monde" /></>}
        </>}
        {e === 3 && <>
          <div className="ow-titre"><span className="p" style={W.poster ? { backgroundImage: `url(${imgSrc(W.poster)})` } : undefined}>{!W.poster && <b>{(W.titre || "·")[0]}</b>}</span><div><p className="mono">{ty.l.toUpperCase()}</p><h2>{W.titre || "Sans titre"}</h2></div></div>
          <p className="ow-k mono">LE TITRE</p><input className="ow-in" value={W.titre} maxLength={80} onChange={(ev) => set("titre", ev.target.value)} placeholder="Le titre de ton œuvre" data-testid="nouvelle-titre" />
          <p className="ow-k mono">EN UNE PHRASE · TU PEUX LE FAIRE PLUS TARD</p><input className="ow-in" value={W.phrase} maxLength={160} onChange={(ev) => set("phrase", ev.target.value)} placeholder="Ce qui donne envie d'ouvrir" />
          <p className="ow-k mono">L'AFFICHE · TU PEUX LA CHANGER PLUS TARD</p>
          <div className="ow-affs"><button onClick={() => file.current?.click()}><IoCloudUploadOutline /> Envoyer une image</button><button onClick={() => setCherche(true)}><IoSearch /> Chercher une image</button>{W.poster && <button onClick={() => set("poster", "")}>Retirer</button>}</div>
          <input ref={file} type="file" accept="image/*" hidden onChange={(ev) => envoie(ev.target.files?.[0])} />
        </>}
      </div>
      <div className="ow-pied">
        <button className="ow-go creux" onClick={() => (e ? setE(e - 1) : go({ name: "creations" }))}>{e ? "Retour" : "Annuler"}</button>
        <button className="ow-go" disabled={!peut || busy} onClick={() => (e < 3 ? setE(e + 1) : creer())} data-testid="nouvelle-suivant">{e === 3 ? (busy ? "Création…" : "Créer l'œuvre ✓") : `Suivant : ${ETAPES[e + 1]}`}</button>
      </div>
      {cherche && <CoverDialog b={{ id: "nouvelle", title: W.titre || "Affiche", room: ty?.k === "bd" ? "manga" : "cinema", format: "livre" }} current="" onSave={(u) => { if (u) set("poster", u); setCherche(false); }} onClose={() => setCherche(false)} />}
    </section>
  );
}

// ---------------------------------------------------------------- la page d'une œuvre : le même menu pour tout
const TABS = [["creer", "Créer"], ["publier", "Publier"], ["forger", "Forger"], ["vitrine", "Vitrine"]];
export function OeuvrePage({ at, go, open, importDocs, id, tab: tab0 }) {
  const qc = useQueryClient();
  const o = at.items.find((i) => i.id === id);
  const cid = o?.fields?.creation_id || "";
  const [tab, setTab] = useState(tab0 || "creer");
  useEffect(() => { if (tab0) setTab(tab0); }, [tab0]);
  const { data: c, refetch } = useQuery({ queryKey: ["creation-atelier", cid], queryFn: () => getCreation(cid), enabled: !!cid });
  const { data: cats = [] } = useQuery({ queryKey: ["categories"], queryFn: listCategories });
  const { data: journal = [] } = useQuery({ queryKey: ["journal", "oeuvre", cid], queryFn: () => listJournal({ creation_id: cid, limit: 200 }), enabled: !!cid && tab === "journal" });
  const [busy, setBusy] = useState(false);
  if (!o || !isOeuvre(o)) return <section className="at-view"><p className="at-empty big">Cette œuvre est introuvable. <button className="at-link" onClick={() => go({ name: "creations" })}>Retour aux créations</button></p></section>;
  const u = at.universes.find((x) => x.id === o.universe_id);
  const ty = c ? typeOf(c) : null;
  const units = unitsOf(c);
  const docs = at.items.filter((i) => i.fields?.oeuvre_id === o.id && !isFolder(i));
  const ch = {
    creer: units.length > 0 || docs.length > 0 || !!c?.film_url || !!c?.launch_content || !!c?.has_film,
    publier: surStation(c),
    forger: !!(c && (c.object_format || (c.jaquette && Object.keys(c.jaquette).length))),
    vitrine: !!(c && c.tagline && (c.synopsis || "").trim() && (c.has_poster || c.poster)),
  };
  const saved = () => { refetch(); qc.invalidateQueries({ queryKey: ["creations"] }); };
  const editeur = (secs) => (c ? <Suspense fallback={<p className="ow-dit">Chargement…</p>}><EditorDialog key={secs.join() + c.id} open embed={secs} initial={c} categories={cats} onClose={() => {}} onSaved={saved} /></Suspense> : null);
  const publier = async (v) => {
    if (!c || busy) return; setBusy(true);
    try { const full = await getCreationFull(c.id); await updateCreation(c.id, { ...full, brouillon: !v }, true); saved(); toast.success(v ? "Elle est sur ta Station" : "Retirée de ta Station : elle reste dans l'Atelier"); }
    catch (_) { toast.error("Impossible pour l'instant"); } setBusy(false);
  };
  const creerVitrine = async () => {
    if (busy) return; setBusy(true);
    try {
      const fmt = o.fields?.format; const t = fmt === "serie" ? TYPES[1] : fmt === "film" || fmt === "court" ? TYPES[0] : fmt === "bd" ? TYPES[4] : TYPES[2];
      const cat = (cats.find((x) => t.cat.test(x.key) || t.cat.test(x.label || "")) || cats[0] || { key: "livres" }).key;
      const n = await createCreation({ title: o.title || "Sans titre", tagline: o.fields?.desc || "", category: cat, launch_type: t.launch, poster: o.image || "", univers: u?.name || "", brouillon: true, chapters: [], episodes: [], tracks: [] });
      await at.saveItem({ ...o, fields: { ...o.fields, creation_id: n.id } }); qc.invalidateQueries({ queryKey: ["creations"] }); toast.success("Sa vitrine est prête : elle attend que tu publies");
    } catch (_) { toast.error("Impossible pour l'instant"); } setBusy(false);
  };
  const sansVitrine = <div className="ow-vide"><p>Cette œuvre n'a pas encore de vitrine sur ta Station. Tu peux la préparer maintenant : elle restera invisible tant que tu ne publies pas.</p><button className="ow-go" onClick={creerVitrine} disabled={busy}>Préparer sa vitrine</button></div>;
  const suivant = (k, l, s) => <button className="ow-next" onClick={() => { setTab(k); document.querySelector(".at-main")?.scrollTo?.({ top: 0 }); }}><span><small className="mono">ENSUITE</small><b>{l}</b>{s && <em>{s}</em>}</span><i>›</i></button>;

  return (
    <section className="at-view ow ow-page" data-testid="atelier-oeuvre" style={{ "--u": o.fields?.color || u?.color || "var(--brand)" }}>
      <button className="at-link at-back" onClick={() => go({ name: "creations" })}><IoArrowBack size={13} /> Créations</button>
      <header className="ow-head">
        <span className="p" style={{ backgroundImage: coverOf(o, c) ? `url(${coverOf(o, c)})` : undefined }}>{!coverOf(o, c) && <b>{(o.title || "·")[0]}</b>}</span>
        <div>
          <p className="mono">{[ty?.l, u?.name].filter(Boolean).join(" · ").toUpperCase() || "ŒUVRE"}</p>
          <h1 data-testid="atelier-oeuvre-name">{o.title || "Sans titre"}</h1>
          <span className="sta"><i className={surStation(c) ? "on" : ""} />{!c ? "Pas encore de vitrine" : surStation(c) ? `Sur ta Station${units.length ? " · " + unitWord(c, units.length) : ""}` : "Pas encore sur ta Station"}</span>
        </div>
      </header>
      <nav className="ow-chemin" aria-label="Le chemin de l'œuvre">
        {TABS.map(([k, l]) => <button key={k} className={(ch[k] ? "fait " : "") + (tab === k ? "ici" : "")} onClick={() => setTab(k)} data-testid={`oeuvre-tab-${k}`}><span>{l}</span></button>)}
        <button className={"jr" + (tab === "journal" ? " ici" : "")} onClick={() => setTab("journal")} data-testid="oeuvre-tab-journal"><span><IoJournalOutline /> Journal</span></button>
      </nav>

      {tab === "creer" && <div className="ow-tab">
        <p className="ow-dit">Les pièces de ton œuvre. Ce qui est en ligne est là, ce qui se prépare aussi. Quand une pièce est prête, tu la publies.</p>
        {c ? editeur(["content"]) : sansVitrine}
        <p className="ow-k mono">DANS L'ATELIER · CE QUI SE PRÉPARE</p>
        <DriveSpace at={at} open={open} importDocs={importDocs} universe_id={o.universe_id} oeuvre_id={o.id} label={o.title || "Œuvre"} />
        <p className="ow-k mono">LES OUTILS DE CETTE ŒUVRE</p>
        <div className="ow-outils">
          {(at.config?.modules || []).includes("pen") && <button onClick={() => go({ name: "manuscrit" })}><em className="mono">ARTEFACT</em><b>Manuscrit</b><small>Écrire, relier, imprimer</small></button>}
          {(at.config?.modules || []).includes("carnet") && <button onClick={() => go({ name: "carnet" })}><em className="mono">ARTEFACT</em><b>Carnets</b><small>Dessiner, écrire</small></button>}
          <button onClick={() => go({ name: "@shop" })}><em className="mono">NEXUS SHOP</em><b>D'autres artefacts</b><small>{ty?.outil && !["Manuscrit"].includes(ty.outil) ? `${ty.outil}, et les autres` : "Livret, Deck, Coffret…"}</small></button>
          {u && <button onClick={() => go({ name: "universe", id: u.id })}><em className="mono">UNIVERS</em><b>{u.name}</b><small>La Bible : lieux, personnages</small></button>}
        </div>
        {suivant("publier", "Publier", "Ce que ta Station montre, et quand.")}
      </div>}

      {tab === "publier" && <div className="ow-tab">
        {c ? <>
          <div className={"ow-pub" + (surStation(c) ? " on" : "")}>
            <div><b>{surStation(c) ? "Sur ta Station" : "Pas encore sur ta Station"}</b><small>{surStation(c) ? "Tes visiteurs la voient. Tu peux la retirer : elle reste ici." : "Tant que tu ne publies pas, elle n'existe que dans l'Atelier."}</small></div>
            <button className="ow-go" onClick={() => publier(!surStation(c))} disabled={busy} data-testid="oeuvre-publier">{surStation(c) ? "Retirer" : "Publier sur ma Station"}</button>
          </div>
          <OeuvreStation at={at} o={o} />
          {editeur(["publish"])}
        </> : sansVitrine}
        {suivant("forger", "Forger l'objet", "Ce qui la représente sur l'étagère, et ce qu'on peut acheter.")}
      </div>}

      {tab === "forger" && <div className="ow-tab">
        <p className="ow-dit">L'objet de ton œuvre : sur ton étagère, dans la vitrine, et à vendre si tu veux.</p>
        {c ? editeur(["objet"]) : sansVitrine}
        {suivant("vitrine", "La vitrine", "La fiche que voient tes visiteurs.")}
      </div>}

      {tab === "vitrine" && <div className="ow-tab">
        {c ? <>
          <button className="ow-voir" onClick={() => goStation(`/oeuvre/${c.id}`)} style={{ backgroundImage: `url(${posterUrl(c.id, c.updated_at, 600)})` }} data-testid="oeuvre-voir"><span><b>{c.title}</b><small className="mono">{surStation(c) ? "SUR TA STATION" : "APERÇU · PAS ENCORE PUBLIÉE"}</small></span><em className="mono"><IoEyeOutline /> VOIR LA FICHE</em></button>
          {editeur(["id", "world", "themes", "media", "credits", "sound"])}
        </> : sansVitrine}
      </div>}

      {tab === "journal" && <div className="ow-tab">
        <p className="ow-dit">Le journal de bord de cette œuvre, en parallèle : il devient le making of de sa fiche. Les livrets s'y rangeront aussi.</p>
        <div className="ow-outils"><button onClick={() => go({ name: "journal", edit: "" })}><em className="mono">JOURNAL</em><b>+ Une entrée</b><small>Raconte une étape, une photo, une anecdote</small></button></div>
        <ol className="ow-jr">{journal.filter((j) => !cid || j.creation_id === cid).map((j) => <li key={j.id}><small className="mono">{(j.date || "").split("-").reverse().join(".")}</small><b>{j.title}</b>{j.body && <p>{stripHtml(j.body).slice(0, 180)}</p>}<button className="at-link" onClick={() => go({ name: "journal", edit: j.id })}>Modifier ›</button></li>)}</ol>
        {cid && !journal.some((j) => j.creation_id === cid) && <p className="ow-dit">Rien pour l'instant.</p>}
      </div>}
    </section>
  );
}

