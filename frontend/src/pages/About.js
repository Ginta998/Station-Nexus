import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoClose, IoCreateOutline, IoChatbubbleEllipsesOutline, IoArrowDown, IoArrowForward, IoHeartOutline, IoCloudUploadOutline } from "react-icons/io5";
import { getAboutPage, getSettings, updateSettings } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import { jouerEntree } from "@/lib/entree";
import { EQUIPE } from "@/data/equipe";
import { MINA_VISION } from "@/data/equipe/minaVision";
import Visage from "@/components/equipe/Visage";
import Dialogue from "@/components/equipe/Dialogue";
import Chronologie from "@/components/tour/Chronologie";
import ChronoEdit from "@/pages/ChronoEdit";
import "@/pages/about.css";

/* À propos : l'espace de Mina, hors de la Station (comme le Nexus Shop est celui d'Élise). Sa propre direction
   (noir, crème, rouge, Kusanagi), un fond calme qui laisse lire. Deux parties : la vision, que Mina présente
   comme une hôtesse (le texte arrive au fil du défilement), et la chronologie. On peut lui poser des questions. */

const MINA = EQUIPE.mina;
// ce que Mina dit en présentant chaque partie (elle vouvoie, toujours)
const DIT = {
  accueil: "Bienvenue dans le Nexus. Je suis Mina, votre guide. Avant de visiter les Stations, laissez-moi vous raconter pourquoi elles existent.",
  envie: "Tout commence par une envie. Je le laisse vous la dire avec ses mots.",
  piliers: "Trois promesses tiennent la Station debout. Je les connais par cœur.",
  demain: "Et demain ? Je n'ai pas le droit de tout vous dire… mais voici où le Nexus nous emmène.",
  createur: "Et derrière tout cela, il y a quelqu'un. Je vous le présente.",
  suite: "Vous voulez voir comment tout s'est construit, salle après salle ? Suivez-moi.",
  chrono: "Voici le chemin : des années de sites et d'essais, puis la Station, salle après salle. Prenez votre temps, chaque salle dit pourquoi.",
};

// ce que la Station deviendra (écrit d'après la Boussole de Brichel, sans les détails internes)
const DEMAIN = [
  ["UNE STATION PAR ARTISTE", "Des milliers de Stations", "Chaque artiste aura la sienne : son nom, son monde, ses œuvres. Et l'on voyagera de Station en Station, comme on part en vacances."],
  ["LA RENCONTRE", "Les artistes et leur public, enfin au même endroit", "On ne fait pas défiler des vignettes : on lance une création, on s'assoit dans son monde, et on revient. Une Station se visite, elle ne se scrolle pas."],
  ["L'ARGENT QUI CIRCULE", "Du public à l'artiste, en direct", "Acheter une œuvre, s'abonner à une Station, soutenir un projet. L'argent va à celle ou celui qui crée, et chaque œuvre garde le nom de son auteur."],
  ["LES CONVENTIONS", "Le stand ouvert toute l'année", "Les premiers à monter à bord : les artistes des conventions (BD, manga, roman, illustration, musique, court-métrage), qui n'ont rien entre deux salons. Leur Station prend le relais."],
  ["LA MARKETPLACE", "Un grand hall pour tout découvrir", "Un jour, un seul lieu pour découvrir toutes les Stations, avec une bibliothèque qui vous suit partout. Et plus tard, des illustrateurs, des monteurs, des motion designers à qui confier du travail."],
];
const JAMAIS = ["Un réseau social de plus", "Une appli remplie de fonctions", "Un Linktree plus joli"];

// une réplique qui s'écrit quand elle arrive à l'écran (une fois)
function Replique({ texte, expr = "sourire", grand = false }) {
  const ref = useRef(null); const [n, setN] = useState(0); const [go, setGo] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    if (typeof IntersectionObserver === "undefined") { setGo(true); return undefined; }
    const o = new IntersectionObserver((xs) => { if (xs.some((x) => x.isIntersecting)) { setGo(true); o.disconnect(); } }, { threshold: 0.5 });
    o.observe(el); return () => o.disconnect();
  }, []);
  useEffect(() => {
    if (!go || n >= texte.length) return undefined;
    const t = setTimeout(() => setN((x) => Math.min(texte.length, x + 2)), 18); return () => clearTimeout(t);
  }, [go, n, texte]);
  const parle = go && n < texte.length;
  return (
    <div ref={ref} className={"mna-rep" + (grand ? " grand" : "") + (go ? " vu" : "")}>
      <span className="mna-face"><Visage who="mina" expr={expr} talking={parle} alt="Mina" /></span>
      <p><small className="mono">MINA · LA GUIDE</small><span aria-hidden="true">{texte.slice(0, n)}<i className={parle ? "mna-curseur" : "mna-curseur fin"} />{n < texte.length && <i className="mna-reste">{texte.slice(n)}</i>}</span><span className="sr-only">{texte}</span></p>
    </div>
  );
}

// un bloc qui apparaît au défilement
function Apparait({ children, className = "", delai = 0, as: T = "div" }) {
  const ref = useRef(null); const [vu, setVu] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    if (typeof IntersectionObserver === "undefined") { setVu(true); return undefined; }
    const o = new IntersectionObserver((xs) => { if (xs.some((x) => x.isIntersecting)) { setVu(true); o.disconnect(); } }, { threshold: 0.15 });
    o.observe(el); return () => o.disconnect();
  }, []);
  return <T ref={ref} className={"mna-app " + className + (vu ? " vu" : "")} style={{ "--d": delai + "ms" }}>{children}</T>;
}

export default function About() {
  const nav = useNavigate();
  const { isAdmin, sfx } = useApp();
  const { data, refetch, isPending } = useQuery({ queryKey: ["about"], queryFn: getAboutPage });
  const [onglet, setOnglet] = useState(() => (typeof window !== "undefined" && window.location.hash === "#chronologie" ? "chronologie" : "vision"));
  const [parler, setParler] = useState(false); const [edit, setEdit] = useState(false); const [draft, setDraft] = useState(null); const [volet, setVolet] = useState("vision");
  const page = useRef(null);
  // la musique de la Station continue ici (une seule à la fois) : la page ne la coupe pas
  useEffect(() => {
    document.body.classList.add("mna-ouvert");
    // on entre chez Mina comme on entre au Nexus Shop : une matérialisation courte (sauf si l'on préfère moins de mouvement)
    try { if (!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) jouerEntree("cosmos", { title: "À propos", sub: "L'ACCUEIL DE MINA", fast: true }); } catch (_) { /* rien */ }
    return () => document.body.classList.remove("mna-ouvert");
  }, []);
  const choisir = (k) => { try { sfx("select"); } catch (_) { /* rien */ } setOnglet(k); page.current?.scrollTo({ top: 0, behavior: "smooth" }); try { window.history.replaceState(null, "", k === "chronologie" ? "#chronologie" : window.location.pathname); } catch (_) { /* rien */ } };
  const fermer = () => { try { sfx("back"); } catch (_) { /* rien */ } if (window.history.length > 1) nav(-1); else nav("/"); };
  const paras = useMemo(() => String(data?.body || "").split("\n").map((x) => x.trim()).filter(Boolean), [data]);
  const crea = useMemo(() => String(data?.creator_body || "").split("\n").map((x) => x.trim()).filter(Boolean), [data]);
  const piliers = data?.pillars || [];

  // l'édition (admin) : le texte de la vision, les piliers et le créateur
  useEffect(() => { if (edit && data) setDraft({ title: data.title, body: data.body, creator_title: data.creator_title, creator_name: data.creator_name, creator_body: data.creator_body, hero_image: data.hero_image, creator_image: data.creator_image, pillars: JSON.parse(JSON.stringify(data.pillars || [])), chrono_edits: data.chrono_edits || {}, chrono_ajouts: data.chrono_ajouts || [] }); }, [edit, data]);
  const set = (k, v) => setDraft((d) => ({ ...d, [k]: v }));
  const image = (k, f) => { if (!f) return; if (f.size > 3 * 1024 * 1024) { toast.error("Image trop lourde (3 Mo au plus)"); return; } const r = new FileReader(); r.onload = () => set(k, r.result); r.readAsDataURL(f); };
  const enregistrer = async () => {
    const s = await getSettings();
    await updateSettings({ ...s, about_title: draft.title, about_body: draft.body, creator_title: draft.creator_title, creator_name: draft.creator_name, creator_body: draft.creator_body, about_hero_image: draft.hero_image, creator_image: draft.creator_image, about_pillars: (draft.pillars || []).map((p) => ({ title: p.title || "", text: p.text || "" })), chrono_edits: draft.chrono_edits || {}, chrono_ajouts: draft.chrono_ajouts || [] });
    toast.success("La page est à jour"); setEdit(false); refetch();
  };

  // rendu à la racine de la page : un parent animé (transform) ne doit pas réduire l'espace de Mina à sa taille
  return createPortal(
    <div className="mna" ref={page} data-testid="mina-espace">
      <div className="mna-fond" aria-hidden="true"><i className="mna-neb a" /><i className="mna-neb b" /><i className="mna-etoiles" /><i className="mna-grain" /></div>

      <header className="mna-barre">
        <span className="mna-marque"><b>STATION<em>NEXUS</em></b><small className="mono">// L'ACCUEIL DE MINA</small></span>
        <nav className="mna-onglets" role="tablist" aria-label="À propos">
          {[["vision", "La vision"], ["chronologie", "La chronologie"]].map(([k, t], i) => (
            <button key={k} role="tab" aria-selected={onglet === k} className={onglet === k ? "on" : ""} onClick={() => choisir(k)} data-testid={`apv-${k}`}><i className="mono">{String(i + 1).padStart(2, "0")}</i>{t}</button>))}
        </nav>
        <span className="mna-actions">
          {isAdmin && <button className="mna-ico" onClick={() => setEdit(true)} aria-label="Modifier la page" title="Modifier la page"><IoCreateOutline size={19} /></button>}
          <button className="mna-ico" onClick={fermer} aria-label="Revenir à la Station" title="Revenir à la Station" data-testid="about-back"><IoClose size={22} /></button>
        </span>
      </header>

      {onglet === "vision" ? (
        <main className="mna-vision">
          <section className="mna-hero">
            <Apparait className="mna-hero-por"><span className="mna-cadre"><Visage who="mina" expr="sourire" alt="Mina Akami, la guide" /></span><span className="mna-nom"><b>{MINA.nom}</b><small className="mono">LA GUIDE · ÉQUIPE NEXUS</small></span></Apparait>
            <div className="mna-hero-txt">
              <Apparait as="small" className="mono mna-sur">// À PROPOS DE STATION NEXUS</Apparait>
              <Apparait as="h1" delai={120}>{data?.title || "À propos de Station Nexus"}</Apparait>
              <Replique texte={DIT.accueil} grand />
              <Apparait delai={600} className="mna-descendre"><button onClick={() => document.getElementById("mna-envie")?.scrollIntoView({ behavior: "smooth", block: "start" })}><IoArrowDown /> La visite commence</button></Apparait>
            </div>
          </section>

          {/* la suite attend les textes : rien ne se décale pendant la lecture */}
          {!isPending && <>
          <section className="mna-sec" id="mna-envie">
            <Replique texte={DIT.envie} />
            <div className="mna-manifeste">
              {paras.map((p, i) => <Apparait key={i} as="p" delai={i * 80} className={i === 0 ? "premier" : ""}>{p}</Apparait>)}
            </div>
          </section>

          {piliers.length > 0 && <section className="mna-sec">
            <Replique texte={DIT.piliers} expr="heureuse" />
            <div className="mna-piliers">
              {piliers.map((p, i) => (
                <Apparait key={i} className="mna-pilier" delai={i * 140}><span className="mna-num mono">0{i + 1}</span><h3>{p.title}</h3><p>{p.text}</p></Apparait>))}
            </div>
          </section>}

          <section className="mna-sec">
            <Replique texte={DIT.demain} expr="heureuse" />
            <div className="mna-demain">
              {DEMAIN.map(([k, t, x], i) => <Apparait key={k} className="mna-futur" delai={(i % 3) * 120}><small className="mono">{k}</small><h3>{t}</h3><p>{x}</p></Apparait>)}
            </div>
            <Apparait className="mna-jamais"><b>CE QUE LA STATION NE SERA JAMAIS</b>{JAMAIS.map((j) => <span key={j}>{j}</span>)}</Apparait>
          </section>

          <section className="mna-sec">
            <Replique texte={DIT.createur} />
            <Apparait className="mna-createur">
              {data?.creator_image ? <img src={data.creator_image} alt={data?.creator_name || "Le créateur"} onError={(e) => { e.currentTarget.style.display = "none"; }} /> : <span className="mna-sans-photo" aria-hidden="true">{(data?.creator_name || "?").slice(0, 1)}</span>}
              <div>
                <small className="mono">{(data?.creator_title || "Le créateur").toUpperCase()}</small>
                <h2>{data?.creator_name}</h2>
                {crea.map((p, i) => <p key={i}>{p}</p>)}
              </div>
            </Apparait>
          </section>

          <section className="mna-sec mna-fin">
            <Replique texte={DIT.suite} expr="heureuse" />
            <Apparait className="mna-cta">
              <button className="mna-go" onClick={() => choisir("chronologie")}>Voir la chronologie <IoArrowForward /></button>
              <button className="mna-go doux" onClick={() => { try { sfx("select"); } catch (_) { /* rien */ } nav("/soutien"); }}><IoHeartOutline /> Faire partie de l'aventure</button>
            </Apparait>
          </section>
          </>}
        </main>
      ) : (
        <main className="mna-chrono">
          <Replique texte={DIT.chrono} grand />
          <Chronologie publique />
        </main>
      )}

      {/* poser une question à Mina : sa bulle, à côté, comme Élise au Nexus Shop */}
      {parler ? <div className="mna-bulle"><Dialogue who="mina" script={MINA_VISION} ctx={{}} onClose={() => setParler(false)} testid="mna-dialogue" /></div>
        : <button className="mna-question" onClick={() => setParler(true)} data-testid="mna-parler"><span className="mna-qface"><Visage who="mina" expr="sourire" alt="" /></span><span><IoChatbubbleEllipsesOutline /> Une question ?</span></button>}

      {edit && draft && (
        <div className="mna-edit" role="dialog" aria-label="Modifier la page">
          <div className="mna-edit-in">
            <header><b>Modifier la page</b><button className="mna-ico" onClick={() => setEdit(false)} aria-label="Fermer"><IoClose size={20} /></button></header>
            <nav className="mna-edit-ong">{[["vision", "La vision"], ["chrono", "La chronologie"]].map(([k, t]) => <button key={k} className={volet === k ? "on" : ""} onClick={() => setVolet(k)}>{t}</button>)}</nav>
            {volet === "vision" ? <>
              <label>Titre<input value={draft.title || ""} onChange={(e) => set("title", e.target.value)} /></label>
              <label>La vision (un paragraphe par ligne)<textarea rows={8} value={draft.body || ""} onChange={(e) => set("body", e.target.value)} /></label>
              {(draft.pillars || []).map((p, i) => (
                <div key={i} className="mna-edit-2"><label>Promesse {i + 1}<input value={p.title || ""} onChange={(e) => setDraft((d) => ({ ...d, pillars: d.pillars.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)) }))} /></label>
                  <label>Son texte<textarea rows={2} value={p.text || ""} onChange={(e) => setDraft((d) => ({ ...d, pillars: d.pillars.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)) }))} /></label></div>))}
              <label>Nom du créateur<input value={draft.creator_name || ""} onChange={(e) => set("creator_name", e.target.value)} /></label>
              <label>Le créateur (un paragraphe par ligne)<textarea rows={6} value={draft.creator_body || ""} onChange={(e) => set("creator_body", e.target.value)} /></label>
              <label className="mna-ce-up"><IoCloudUploadOutline />{draft.creator_image ? "Changer la photo du créateur" : "Ajouter la photo du créateur"}<input type="file" accept="image/*" hidden onChange={(e) => image("creator_image", e.target.files?.[0])} /></label>
            </> : <ChronoEdit edits={draft.chrono_edits} ajouts={draft.chrono_ajouts} onChange={(e, a) => setDraft((d) => ({ ...d, chrono_edits: e, chrono_ajouts: a }))} />}
            <div className="mna-cta"><button className="mna-go" onClick={enregistrer}>Enregistrer</button><button className="mna-go doux" onClick={() => setEdit(false)}>Annuler</button></div>
          </div>
        </div>)}
    </div>, document.body
  );
}
