import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { IoArrowBack, IoCloudUploadOutline, IoColorWandOutline, IoCreateOutline, IoDocumentTextOutline, IoFolderOutline, IoLinkOutline, IoSearch } from "react-icons/io5";
import { listCreations, listCategories, getCreation, createCreation, posterUrl, uploadJournalImage, getCreationFull } from "@/lib/api";
import { isOeuvre, isFolder, imgSrc } from "@/lib/atelier";
import { oeuvreFromCreation } from "@/components/atelier/StationLink";
import { CoverDialog } from "@/components/atelier/AlexCore";
import { creerManuscrit, manuscritDe, manuscritDepuisStation, estTexte, naturePasDite } from "@/lib/oeuvreManuscrit";
import { deAuteur } from "@/lib/affiche/texte";
import OeuvreFiche from "@/components/OeuvreFiche";
import Visage from "@/components/equipe/Visage";
import "@/components/atelier/creations.css";

const AfficheStudio = lazy(() => import("@/components/affiche/AfficheStudio"));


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
  { k: "feuilleton", l: "Feuilleton", s: "Un épisode de plus, de temps en temps", launch: "chapters", cat: /livre|roman|feuill/i, fmt: "livre", outil: "Manuscrit", texte: true },
  { k: "bd", l: "Manga · BD · Webtoon", s: "Des planches, en chapitres", launch: "chapters", cat: /manga|bd|livre/i, fmt: "bd", outil: "Emaki", planches: true },
  { k: "scenario", l: "Scénario", s: "Un scénario à lire", launch: "chapters", label: "Scénario", cat: /film|cin|livre/i, fmt: "film", outil: "Kitano", texte: true },
  { k: "album", l: "Album", s: "Des titres à écouter", launch: "album", cat: /musique|album|son/i, fmt: "autre", outil: "Album" },
  { k: "autre", l: "Une fiche", s: "Présenter un projet, un lien, une annonce", launch: "info", cat: /venir|dojo/i, fmt: "autre", outil: "" },
];
const typeOf = (c) => {
  if (!c) return TYPES[7];
  if (c.launch_type === "film" || c.launch_type === "link") return TYPES[0];
  if (c.launch_type === "episodes") return TYPES[1];
  if (c.launch_type === "album") return TYPES[6];
  if (c.launch_type === "chapters") return c.sens_lecture ? TYPES[4] : /sc[ée]nario/i.test(c.unit_label || "") ? TYPES[5] : TYPES[2];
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
// Le rapatriement : on voit ce qui va venir, on appuie, chaque création rejoint l'Atelier sous nos yeux,
// puis un panneau confirme ce qui est arrivé, où, et comment (rien ne change pour les visiteurs).
export function Rapatriement({ at, go }) {
  const { manque, pret } = useRapatriement(at);
  const { sfx } = useApp();
  const [liste, setListe] = useState(null); // les créations ramenées, figées au départ
  const [phase, setPhase] = useState("pret"); // pret → cours → fini
  const [fait, setFait] = useState({}); // id → "ok" | "relie" | "erreur"
  const [msEtat, setMsEtat] = useState({}); // la conversion en manuscrit, œuvre par œuvre
  const [cur, setCur] = useState(null);
  useEffect(() => { if (pret && !liste) setListe(manque.slice()); }, [pret]); // eslint-disable-line react-hooks/exhaustive-deps
  const lancer = async () => {
    if (phase !== "pret" || !liste?.length) return;
    try { sfx?.("select"); } catch (_) { /* rien */ }
    setPhase("cours");
    for (const c of liste) {
      setCur(c.id);
      const u = at.universes.find((x) => (x.name || "").trim().toLowerCase() === (c.univers || "").trim().toLowerCase());
      // une œuvre du même nom, déjà dans l'Atelier mais pas reliée : on la relie au lieu d'en faire une seconde
      const meme = at.items.find((i) => isOeuvre(i) && !i.fields?.creation_id && (i.title || "").trim().toLowerCase() === (c.title || "").trim().toLowerCase());
      let r = "ok";
      try { if (meme) { await at.saveItem({ ...meme, image: meme.image || posterUrl(c.id, c.updated_at), fields: { ...meme.fields, creation_id: c.id } }); r = "relie"; } else await oeuvreFromCreation(at, c, u?.id || null, true); } catch (_) { r = "erreur"; }
      // une œuvre écrite : ses chapitres deviennent son manuscrit, déjà reliés à ce qui est en ligne
      // (un feuilleton écrit rangé en épisodes aussi : la liste légère ne dit pas s'ils ont un lien, on regarde la création complète)
      let cc = c; if (r !== "erreur" && c.launch_type === "episodes") { try { cc = await getCreationFull(c.id); } catch (_) { /* on laisse */ } }
      if (r !== "erreur" && naturePasDite(cc) && (cc.episodes || []).length) setMsEtat((m) => ({ ...m, [c.id]: "nature" })); // on ne devine pas : sa page le demandera
      if (r !== "erreur" && estTexte(cc) && (cc.chapters_count || (cc.chapters || []).length) && !manuscritDe(at.allItems || at.items, c.id)) {
        setMsEtat((m) => ({ ...m, [c.id]: "…" }));
        try { await manuscritDepuisStation(at, c, u?.id || null); setMsEtat((m) => ({ ...m, [c.id]: "ok" })); } catch (_) { setMsEtat((m) => ({ ...m, [c.id]: "plus tard" })); }
      }
      setFait((f) => ({ ...f, [c.id]: r }));
      try { sfx?.("hover"); } catch (_) { /* rien */ }
      await new Promise((res) => setTimeout(res, 380));
    }
    setCur(null);
    try { localStorage.setItem(RAP_KEY, "1"); } catch (_) { /* rien */ }
    setTimeout(() => { setPhase("fini"); try { sfx?.("select"); } catch (_) { /* rien */ } }, 450);
  };
  const nb = liste?.length || 0; const nf = Object.keys(fait).length;
  const ok = liste?.filter((c) => fait[c.id] && fait[c.id] !== "erreur") || [];
  const err = liste?.filter((c) => fait[c.id] === "erreur") || [];
  const mss = liste?.filter((c) => msEtat[c.id] === "ok") || [];
  const chOf = (c) => c.chapters_count || (c.chapters || []).length;
  return (
    <section className="at-view ow" data-testid="atelier-rapatriement">
      <div className={"ow-rap ph-" + phase}>
        <p className="at-eyebrow mono">// RAPATRIEMENT</p>
        <h1>{phase === "fini" ? "C'est fait." : "On ramène tes créations dans l'Atelier"}</h1>
        {phase !== "fini" && <p className="ow-dit">Tout ce que tu as fait sur ta Station arrive ici : les épisodes, les liens, et tes chapitres deviennent des manuscrits. Tes visiteurs ne voient aucune différence, les adresses ne changent pas.</p>}
        {!liste ? <p className="ow-dit">Je regarde ce qu'il y a sur ta Station…</p> : nb === 0 ? <p className="ow-dit">Tout est déjà dans l'Atelier.</p> : phase !== "fini" && <>
          {/* la jauge : combien sont arrivées */}
          <div className="ow-jauge" aria-live="polite"><span className="mono">{phase === "pret" ? `${nb} CRÉATION${nb > 1 ? "S" : ""} À RAMENER` : `${nf} / ${nb} DANS L'ATELIER`}</span><i style={{ "--p": nb ? nf / nb : 0 }} /></div>
          <ol className="ow-rl">
            {liste.map((c, k) => (
              <li key={c.id} className={(fait[c.id] ? "fait " + fait[c.id] : "") + (cur === c.id ? " cur" : "")} style={{ "--k": k }}>
                <i style={{ backgroundImage: `url(${posterUrl(c.id, c.updated_at, 200)})` }} />
                <b>{c.title}</b><em className="mono">{fait[c.id] === "erreur" ? "À REFAIRE" : fait[c.id] ? "✓ ICI" : cur === c.id ? (msEtat[c.id] === "…" ? "MANUSCRIT…" : "EN ROUTE…") : phase === "pret" ? "" : "EN ATTENTE"}</em>
                <small>{[typeOf(c).l, unitWord(c, unitsOf(c).length), msEtat[c.id] === "…" ? "ses chapitres deviennent un manuscrit" : msEtat[c.id] === "ok" ? "devenue un manuscrit" : msEtat[c.id] === "nature" ? "feuilleton ou série vidéo ? sa page te le demandera" : ""].filter(Boolean).join(" · ")}</small>
                <span className="ln" />
              </li>
            ))}
          </ol>
          {phase === "pret" && <button className="ow-go ow-go-big" onClick={lancer} data-testid="rapatriement-go">Tout ramener dans l'Atelier ›</button>}
        </>}
        {/* le panneau de confirmation : quoi, où, comment */}
        {phase === "fini" && <div className="ow-bilan" data-testid="rapatriement-bilan">
          <div className="ow-bilan-n"><b>{ok.length}</b><span>création{ok.length > 1 ? "s" : ""} ramenée{ok.length > 1 ? "s" : ""} dans l'Atelier</span></div>
          <dl>
            <div><dt className="mono">// OÙ</dt><dd>Atelier › <b>Créations</b>. Chacune a sa page : le contenu, la sortie, l'objet, la vitrine.{mss.length > 0 && <> Les textes sont aussi dans <b>Manuscrit</b>.</>}</dd></div>
            <div><dt className="mono">// COMMENT</dt><dd>{ok.filter((c) => fait[c.id] === "relie").length > 0 ? `${ok.filter((c) => fait[c.id] === "relie").length} reliée${ok.filter((c) => fait[c.id] === "relie").length > 1 ? "s" : ""} à une œuvre qui existait déjà (même nom), les autres créées. ` : "Une œuvre créée pour chacune. "}{mss.length > 0 ? `${mss.length} texte${mss.length > 1 ? "s" : ""} devenu${mss.length > 1 ? "s" : ""} manuscrit${mss.length > 1 ? "s" : ""} (${mss.reduce((t, c) => t + chOf(c), 0)} chapitres, mise en forme, images et musiques gardées, toujours reliés à ce qui est en ligne).` : ""}</dd></div>
            <div><dt className="mono">// TES VISITEURS</dt><dd>Rien n'a changé pour eux : mêmes adresses, mêmes chapitres, même vitrine.</dd></div>
          </dl>
          <ol className="ow-bilan-l">{liste.map((c) => <li key={c.id} className={fait[c.id] === "erreur" ? "err" : ""}><i style={{ backgroundImage: `url(${posterUrl(c.id, c.updated_at, 120)})` }} /><b>{c.title}</b><small className="mono">{fait[c.id] === "erreur" ? "À REFAIRE · réessaie plus tard" : msEtat[c.id] === "ok" ? "CRÉATIONS · MANUSCRIT" : "CRÉATIONS"}</small></li>)}</ol>
          {err.length > 0 && <p className="ow-dit">{err.length} n'{err.length > 1 ? "ont" : "a"} pas pu venir : le bandeau des Créations te proposera de les ramener.</p>}
          {liste.some((c) => msEtat[c.id] === "nature") && <div className="ow-nat" data-testid="rapatriement-nature"><p className="mono">// À PRÉCISER · FEUILLETON ÉCRIT OU SÉRIE VIDÉO ?</p><p>Leurs épisodes n'ont pas de lien vidéo. Rien n'a été rangé à ta place.</p>
            {liste.filter((c) => msEtat[c.id] === "nature").map((c) => { const o = at.items.find((i) => isOeuvre(i) && i.fields?.creation_id === c.id); return <div key={c.id} className="ow-nat-l"><i style={{ backgroundImage: `url(${posterUrl(c.id, c.updated_at, 120)})` }} /><b>{c.title}</b><button onClick={() => go({ name: "creations", ouvre: o?.id || "", sec: "nature" })} disabled={!o} data-testid={`rapatriement-repondre-${c.id}`}>Répondre ›</button></div>; })}</div>}
          <button className="ow-go ow-go-big" onClick={() => go({ name: "creations", rap: true })} data-testid="rapatriement-ok">Voir mes créations ›</button>
        </div>}
        {liste && nb === 0 && <button className="ow-go" onClick={() => go({ name: "creations" })} data-testid="rapatriement-ok">Voir mes créations ›</button>}
      </div>
    </section>
  );
}

export function CreationsHome({ at, go, rap, ouvre, sec, fiche = "" }) {
  const { creations, manque, pret } = useRapatriement(at);
  const [ouvrir, editeur] = useOuvrirOeuvre(at, go);
  const fait = useRef("");
  useEffect(() => { if (ouvre && fait.current !== ouvre && at.items.length) { fait.current = ouvre; ouvrir(at.items.find((i) => i.id === ouvre), sec); } }, [ouvre, at.items.length]); // eslint-disable-line react-hooks/exhaustive-deps
  // reprise après rechargement : la page de l'œuvre qui était ouverte
  useEffect(() => { if (!fiche || fait.current === "c:" + fiche || !at.items.length) return; const o = at.items.find((i) => isOeuvre(i) && i.fields?.creation_id === fiche); if (o) { fait.current = "c:" + fiche; ouvrir(o); } }, [fiche, at.items.length]); // eslint-disable-line react-hooks/exhaustive-deps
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
      {(() => { const en = oeuvres.map(cOf).filter(surStation); const nch = en.reduce((t, c) => t + unitsOf(c).filter((u) => !u.release_at || new Date(u.release_at) <= new Date()).length, 0); const prog = en.reduce((t, c) => t + unitsOf(c).filter((u) => u.release_at && new Date(u.release_at) > new Date()).length, 0); const br = oeuvres.length - en.length;
        return <button className="ow-enligne" onClick={() => go({ name: "publish" })} data-testid="creations-en-ligne"><span className="mono">// CE QUI EST EN LIGNE</span><span className="ow-el-n"><b><i className="on" />{en.length}</b> œuvre{en.length > 1 ? "s" : ""} · <b>{nch}</b> chapitre{nch > 1 ? "s" : ""} ou épisode{nch > 1 ? "s" : ""}{prog ? <> · <b>{prog}</b> programmé{prog > 1 ? "s" : ""}</> : null}{br ? <> · <b><i />{br}</b> en brouillon</> : null}</span><em>Tout voir ›</em></button>; })()}
      <button className="ow-enligne ow-ctlb" onClick={() => go({ name: "controle" })} data-testid="creations-controle"><span className="mono">// CONTRÔLE DE LA STATION</span><span className="ow-el-n">Chaque création passe sous le scanner : ce qui est en ordre, ce qui demande ton attention.</span><em>Lancer ›</em></button>
      <div className="ow-filtres" role="tablist">{[["tout", "Tout"], ["cours", "En cours"], ["ligne", "Sur la Station"]].map(([k, l]) => <button key={k} role="tab" aria-selected={filtre === k} className={filtre === k ? "on" : ""} onClick={() => setFiltre(k)}>{l}</button>)}</div>
      <div className="ow-grille">
        {vues.map((o) => { const c = cOf(o); const n = unitsOf(c).length; return (
          <button key={o.id} className="ow-tuile" onClick={() => ouvrir(o)} data-testid={`creation-${o.id}`}>
            <span className="p" style={{ backgroundImage: coverOf(o, c) ? `url(${coverOf(o, c)})` : undefined, "--u": o.fields?.color || "var(--brand)" }}>{!coverOf(o, c) && <b>{(o.title || "·")[0]}</b>}</span>
            <span className="t">{o.title || "Sans titre"}</span>
            <small className="mono"><i className={surStation(c) ? "on" : ""} />{c ? typeOf(c).l.toUpperCase() : "PAS ENCORE DE VITRINE"}{c ? ` · ${surStation(c) ? (n ? unitWord(c, n).toUpperCase() : "EN LIGNE") : "EN COURS"}` : ""}</small>
          </button>
        ); })}
        {!vues.length && <p className="ow-dit">Rien ici pour l'instant.</p>}
      </div>
      {editeur}
    </section>
  );
}

// Rei accompagne la nouvelle création : une phrase par étape, elle est là, pas dans une bulle
function ReiDit({ children }) {
  return <div className="ow-rei"><span className="f"><Visage who="rei" expr="sourire" /></span><p><small className="mono">REI</small>{children}</p></div>;
}

// ---------------------------------------------------------------- nouvelle création : 4 étapes
const ETAPES = ["Quoi", "Comment", "Univers", "Titre", "L'affiche"];
export function NouvelleCreation({ at, go }) {
  const qc = useQueryClient();
  const { data: cats = [] } = useQuery({ queryKey: ["categories"], queryFn: listCategories });
  const [e, setE] = useState(0);
  const [W, setW] = useState({ type: "", start: "", liens: "", docs: [], univers: "", nouvU: "", titre: "", phrase: "", poster: "", visible: "brouillon" });
  const [busy, setBusy] = useState(false);
  const [cherche, setCherche] = useState(false);
  const [compose, setCompose] = useState(false); const { user } = useAuth();
  const file = useRef(null);
  const set = (k, v) => setW((w) => ({ ...w, [k]: v }));
  const ty = TYPES.find((t) => t.k === W.type);
  const docs = at.items.filter((i) => i.kind === "document" && !isOeuvre(i) && !isFolder(i) && !i.fields?.alexandrie && !i.fields?.oeuvre_id).slice(0, 30);
  const starts = !ty ? [] : [
    ...(ty.texte ? [["manuscrit", <IoDocumentTextOutline />, ty.k === "scenario" ? "Écrire le scénario" : "Écrire le premier chapitre", "Le Manuscrit s'ouvre, déjà lié à l'œuvre. Tu publies chapitre par chapitre."]]
      : [["vide", <IoCreateOutline />, "Commencer vide", "L'œuvre s'ouvre sur sa page : tu ajoutes ce que tu veux, quand tu veux."]]),
    ...(ty.liens ? [["liens", <IoLinkOutline />, ty.k === "film" ? "Avec le lien du film" : "Avec les liens des épisodes", "YouTube, Vimeo, Dailymotion : un lien par ligne."]] : []),
    ...(ty.planches ? [["drive", <IoFolderOutline />, "Depuis ton Drive", "Des documents que tu as déjà écrits rejoignent l'œuvre."]] : []),
  ];
  useEffect(() => { if (e === 1 && starts.length === 1 && W.start !== starts[0][0]) set("start", starts[0][0]); }, [e, W.type]); // eslint-disable-line react-hooks/exhaustive-deps
  const peut = e === 0 ? !!ty : e === 1 ? !!W.start && (W.start !== "liens" || !!W.liens.trim()) && (W.start !== "drive" || W.docs.length > 0) : e === 2 ? !!W.univers && (W.univers !== "+" || !!W.nouvU.trim()) : !!W.titre.trim();
  const envoie = async (f) => { if (!f) return; try { const u = (await uploadJournalImage(f)).url; setW((w) => ({ ...w, poster: u, affiche: null })); } catch (_) { toast.error("Image refusée"); } };

  const creer = async () => {
    if (busy) return; setBusy(true);
    try {
      let u = null;
      if (W.univers === "+") u = await at.saveUniverse({ name: W.nouvU.trim(), color: "", kanji: "", description: "" });
      else if (W.univers !== "-") u = at.universes.find((x) => x.id === W.univers) || null;
      const cat = (cats.find((c) => ty.cat.test(c.key) || ty.cat.test(c.label || "")) || cats[0] || { key: "livres" }).key;
      const liens = W.liens.split(/\s+/).map((x) => x.trim()).filter((x) => /^https?:\/\//.test(x));
      const p = { title: W.titre.trim(), tagline: W.phrase.trim(), synopsis: "", category: cat, launch_type: ty.launch, launch_label: "", unit_label: ty.label || (ty.k === "feuilleton" ? "Épisodes" : ""), poster: W.affiche?.poster || W.poster || "", univers: u?.name || "", brouillon: W.visible !== "maintenant",
        sens_lecture: ty.planches ? "rtl" : "", serie_video: ty.launch === "episodes", episodes: ty.k === "serie" ? liens.map((url, i) => ({ title: `Épisode ${i + 1}`, description: "", url, image: "" })) : [],
        film_url: ty.k === "film" ? liens[0] || "" : "", chapters: [], tracks: [] };
      const c = await createCreation(p);
      if (W.affiche) { try { const { envoyerAffiche } = await import("@/components/affiche/ComposerAffiche"); await envoyerAffiche(c.id, { ...W.affiche, oeuvre: { ...W.affiche.oeuvre, titre: p.title } }, () => qc.invalidateQueries({ queryKey: ["creations"] })); } catch (_) { toast.info("L'affiche est posée, mais elle ne bouge pas encore : rouvre-la depuis la page de l'œuvre."); } }
      const o = await at.createItem({ kind: "document", title: p.title, universe_id: u?.id || null, image: (!W.affiche && W.poster) || posterUrl(c.id, c.updated_at),
        fields: { oeuvre: true, format: ty.fmt, status: "en cours", color: u?.color || "#e2453a", kanji: "", desc: p.tagline, playlist: "", creation_id: c.id } });
      for (const id of W.docs) { const d = at.items.find((x) => x.id === id); if (d) await at.saveItem({ ...d, universe_id: d.universe_id || u?.id || null, fields: { ...d.fields, oeuvre_id: o.id } }); }
      qc.invalidateQueries({ queryKey: ["creations"] });
      toast.success(p.brouillon ? `« ${p.title} » est dans ton Atelier · en brouillon, toi seul la vois` : `« ${p.title} » est dans ton Atelier et sur ta Station`);
      if (ty.texte) { // une œuvre écrite naît avec son manuscrit, déjà lié : on écrit tout de suite
        const m = await creerManuscrit(at, { title: p.title, universe_id: u?.id || null, kind: ty.k === "scenario" ? "scenario" : "livre", creation_id: c.id, unite: ty.k === "feuilleton" ? "épisode" : "" });
        go({ name: "manuscrit", id: m.id });
      } else go({ name: "creations", ouvre: o.id });
    } catch (_) { toast.error("Création impossible"); setBusy(false); }
  };

  return (
    <section className="at-view ow ow-wiz" data-testid="atelier-nouvelle">
      <button className="at-link at-back" onClick={() => go({ name: "creations" })}><IoArrowBack size={13} /> Créations</button>
      <nav className="ow-steps" aria-label="Étapes">{ETAPES.map((t, k) => <button key={t} className={k === e ? "on" : k < e ? "fait" : ""} disabled={k > e} onClick={() => setE(k)}>{t}</button>)}</nav>
      <div className="ow-corps">
        {e === 0 && <>
          <h1 className="ow-q">Qu'est-ce que tu crées ?</h1><ReiDit>Dis-moi ce que ce sera à la fin. Je prépare l'établi qui va avec.</ReiDit>
          <div className="ow-types">{TYPES.map((t) => <button key={t.k} className={"ow-type" + (W.type === t.k ? " on" : "")} onClick={() => setW((w) => ({ ...w, type: t.k, start: "" }))} data-testid={`nouvelle-type-${t.k}`}><span className={"ow-ob ob-" + t.k} style={W.poster ? { backgroundImage: `url(${imgSrc(W.poster)})` } : undefined} /><b>{t.l}</b><small>{t.s}</small>{t.outil && <em className="mono">{t.outil.toUpperCase()}</em>}</button>)}</div>
        </>}
        {e === 1 && <>
          <h1 className="ow-q">Comment tu commences ?</h1><ReiDit>{ty?.texte ? "Un texte s'écrit dans le Manuscrit. Je l'ouvre déjà relié à ton œuvre : tu publieras chapitre par chapitre." : "Quel que soit ton choix, la suite est la même : créer, publier, forger, la vitrine."}</ReiDit>
          <div className="ow-starts">{starts.map(([k, ic, l, s]) => (
            <div key={k}>
              <button className={"ow-start" + (W.start === k ? " on" : "")} onClick={() => set("start", k)} data-testid={`nouvelle-start-${k}`}><i>{ic}</i><span><b>{l}</b><small>{s}</small></span></button>
              {W.start === k && k === "liens" && <textarea className="ow-in" rows={4} value={W.liens} onChange={(ev) => set("liens", ev.target.value)} placeholder="https://youtube.com/…" data-testid="nouvelle-liens" />}
              {W.start === k && k === "drive" && <div className="ow-docs">{docs.length ? docs.map((d) => { const on = W.docs.includes(d.id); return <button key={d.id} className={on ? "on" : ""} onClick={() => set("docs", on ? W.docs.filter((x) => x !== d.id) : [...W.docs, d.id])}><span>{d.title || "Sans titre"}</span><small className="mono">{on ? "✓ AJOUTÉ" : (at.universes.find((u) => u.id === d.universe_id)?.name || "DRIVE").toUpperCase()}</small></button>; }) : <p className="ow-dit">Pas encore de document dans ton Drive.</p>}</div>}
            </div>
          ))}</div>
        </>}
        {e === 2 && <>
          <h1 className="ow-q">Dans quel univers ?</h1><ReiDit>Elle rejoint sa Bible : les lieux, les personnages, les autres œuvres du même monde.</ReiDit>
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
          <p className="ow-k mono">SUR TA STATION</p>
          <div className="ow-vis" role="radiogroup" aria-label="Sur ta Station">{[["brouillon", "Garder en brouillon", "Toi seul la vois. Tu la mets en ligne quand elle est prête."], ["maintenant", "Publier maintenant", ty?.texte ? "Sa fiche apparaît tout de suite ; chaque chapitre se publie ensuite, un par un." : "Elle apparaît tout de suite sur ta Station."]].map(([k, l, d]) => <button key={k} role="radio" aria-checked={W.visible === k} className={"ow-start" + (W.visible === k ? " on" : "")} onClick={() => set("visible", k)} data-testid={`nouvelle-vis-${k}`}><i className={"ow-vled " + k} /><span><b>{l}</b><small>{d}</small></span></button>)}</div>
        </>}
        {e === 4 && <>
          <h1 className="ow-q">Son affiche</h1>
          <div className={"ow-aff" + (W.poster ? " pleine" : "")}>
            {W.poster && <span className="ow-aff-v"><img src={imgSrc(W.poster)} alt="L'affiche" /></span>}
            <div className="ow-starts">
              <button className="ow-start" onClick={() => setCompose(true)} data-testid="nouvelle-composer"><i><IoColorWandOutline /></i><span><b>{W.affiche ? "Retoucher l'affiche" : "Composer une affiche"}</b><small>Un modèle, un style. Elle bouge sur sa page et à la une.</small></span></button>
              <button className="ow-start" onClick={() => file.current?.click()} data-testid="nouvelle-image"><i><IoCloudUploadOutline /></i><span><b>Mettre une image</b><small>Celle que tu as déjà.</small></span></button>
              <button className="ow-start" onClick={() => setCherche(true)}><i><IoSearch /></i><span><b>Chercher une image</b><small>Parmi les images libres.</small></span></button>
              {W.poster && <button className="ow-aff-x" onClick={() => setW((w) => ({ ...w, poster: "", affiche: null }))}>Retirer</button>}
            </div>
          </div>
          <input ref={file} type="file" accept="image/*" hidden onChange={(ev) => envoie(ev.target.files?.[0])} />
        </>}
      </div>
      <div className="ow-pied">
        <button className="ow-go creux" onClick={() => (e ? setE(e - 1) : go({ name: "creations" }))}>{e ? "Retour" : "Annuler"}</button>
        <button className="ow-go" disabled={!peut || busy} onClick={() => (e < 4 ? setE(e + 1) : creer())} data-testid="nouvelle-suivant">{e === 4 ? (busy ? "Création…" : "Créer l'œuvre ✓") : `Suivant : ${ETAPES[e + 1]}`}</button>
      </div>
      {cherche && <CoverDialog b={{ id: "nouvelle", title: W.titre || "Affiche", room: ty?.k === "bd" ? "manga" : "cinema", format: "livre" }} current="" onSave={(u) => { if (u) setW((w) => ({ ...w, poster: u, affiche: null })); setCherche(false); }} onClose={() => setCherche(false)} />}
      {compose && <Suspense fallback={null}><AfficheStudio depart={W.affiche?.reglages || null} onClose={() => setCompose(false)}
        oeuvre={W.affiche ? { ...W.affiche.oeuvre, titre: W.titre.trim(), accroche: W.phrase.trim() || W.affiche.oeuvre.accroche, images: W.affiche.sources } : { titre: W.titre.trim(), sous: deAuteur(user?.name), accroche: W.phrase.trim(), genre: ty?.l || "", credits: "", signe: "", images: W.poster ? [imgSrc(W.poster)] : [] }}
        onGarder={async (r) => { setW((w) => ({ ...w, poster: r.poster, affiche: r })); setCompose(false); }} /></Suspense>}
    </section>
  );
}

// ---------------------------------------------------------------- ouvrir une œuvre : le même éditeur que sur la Station, en plein écran
export function useOuvrirOeuvre(at, go) {
  const qc = useQueryClient(); const navigate = useNavigate();
  const { data: cats = [] } = useQuery({ queryKey: ["categories"], queryFn: listCategories });
  const [ed, setEd] = useState(null); // { c, sec }
  const ouvrir = async (o, sec) => {
    if (!o) return;
    let cid = o.fields?.creation_id;
    try {
      if (!cid) { // une œuvre née dans le Drive, sans vitrine : on la prépare, en brouillon
        const fmt = o.fields?.format; const t = fmt === "serie" ? TYPES[1] : fmt === "film" || fmt === "court" ? TYPES[0] : fmt === "bd" ? TYPES[4] : TYPES[2];
        const u = at.universes.find((x) => x.id === o.universe_id);
        const cat = (cats.find((x) => t.cat.test(x.key) || t.cat.test(x.label || "")) || cats[0] || { key: "livres" }).key;
        const n = await createCreation({ title: o.title || "Sans titre", tagline: o.fields?.desc || "", category: cat, launch_type: t.launch, serie_video: t.launch === "episodes", poster: o.image || "", univers: u?.name || "", brouillon: true, chapters: [], episodes: [], tracks: [] });
        await at.saveItem({ ...o, fields: { ...o.fields, creation_id: n.id } }); cid = n.id;
      }
      setEd({ c: await getCreation(cid), sec });
    } catch (_) { toast.error("Impossible d'ouvrir cette œuvre"); }
  };
  // en plein écran, au-dessus de tout l'Atelier (hors de la page, qui bouge)
  const editeur = ed && <OeuvreFiche key={ed.c.id} initial={ed.c} sec={ed.sec} categories={cats} at={at} onClose={() => setEd(null)} onSaved={() => qc.invalidateQueries({ queryKey: ["creations"] })} onManuscrit={(id) => { setEd(null); go?.({ name: "manuscrit", id }); }} nav={navigate} />;
  return [ouvrir, editeur];
}
