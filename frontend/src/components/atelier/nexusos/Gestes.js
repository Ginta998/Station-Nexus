import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoAirplaneOutline, IoAdd, IoArrowBack, IoCopyOutline, IoDownloadOutline, IoPaperPlaneOutline, IoPersonAddOutline, IoStorefrontOutline, IoWalletOutline, IoCloudUploadOutline, IoMegaphoneOutline, IoCreateOutline, IoTrashOutline } from "react-icons/io5";
import { labConfirm, labPrompt } from "@/components/atelier/LabDialog";
import { posterUrl, mediaUrl, shareLink, getSettings } from "@/lib/api";
import { shareCardBlob, palOf, CARD_SIZES } from "@/lib/shareCard";
import { copierTexte } from "@/lib/copier";
import { urlIci } from "@/lib/station";
import { useCouche } from "@/lib/couches";
import { goStation } from "@/components/atelier/StationLink";
import { PAGES } from "@/components/atelier/groups";
import { fond, url, Porte, Tuile } from "./gestesCommun";
import { useCreations, enCours } from "./oeuvres";
import Publier from "./Publier";
import MesComptes from "./MesComptes";
import Envoyer, { Deja } from "./Envoyer";
import VoyagePage from "@/components/voyage/VoyagePage";
import { allTemplates, forkBuiltin, hideBuiltin, templateHtml, typeContent, DRIVE_TYPES, TEMPLATE_CATS, CAT_ORDER } from "@/lib/templates";
import ShareCardDialog from "@/components/nexus/ShareCardDialog";
import "@/components/atelier/nexusos/gestes.css";

// ============ Les étapes du dock (24 déc. 2026, Brichel) ============
// 26 déc. (Brichel) : Publier et Promouvoir ne font plus qu'un. « Tu fais la promotion de ce que tu as publié ». Les étapes de partage vivent dans Publier.
// Créer, Publier, Mes comptes : le chemin d'une œuvre, de l'idée au public. Des pages plein écran, posées par-dessus le bureau (il ne bouge pas).
// Elles ne refont aucun outil : chaque porte ouvre le vrai artefact, avec son propre parcours. Un artefact installé ajoute sa porte.
export const GESTES = { creer: "Créer", publier: "Publier", comptes: "Comptes, services, commandes", voyage: "Voyage" };
// dans la barre, la place est comptée (Brichel : « abrégé dans la barre avec C.S.C »)
export const GS_COURT = { comptes: "C.S.C" };
export const GS_IC = { creer: ["creer", <IoAdd key="i" size={24} />], publier: ["at-publish", <IoCloudUploadOutline key="i" size={21} />], voyage: ["@voyage", <IoAirplaneOutline key="i" size={21} />], comptes: ["comptes", <IoWalletOutline key="i" size={21} />] };

const quand = (d) => { const s = (Date.now() - new Date(d).getTime()) / 864e5; return s < 1 ? "Aujourd'hui" : s < 2 ? "Hier" : `Il y a ${Math.floor(s)} jours`; };

// un artefact qui vit dans sa propre page (le Carnet) : on lui demande son parcours « nouveau » dès qu'il est prêt
const neufDans = (dossier, fn) => { let n = 0; const t = setInterval(() => { const f = [...document.querySelectorAll("iframe")].find((x) => (x.getAttribute("src") || "").includes(`/modules/${dossier}/`)); let ok = false; try { const w = f?.contentWindow; if (typeof w?.[fn] === "function" && w.document.readyState === "complete") { w[fn](); ok = true; } } catch (_) { /* rien */ } if (ok || ++n > 40) clearInterval(t); }, 250); };
const msNeuf = (k) => setTimeout(() => window.dispatchEvent(new CustomEvent("nx-ms-nouveau", { detail: k })), 420);

/* ---------- un document : la page blanche, ou un modèle déjà écrit ---------- */
// 24 déc. (Brichel : « on est obligé de partir de zéro et après aller rechercher une template ») : tous les templates du Drive, les siens
// d'abord, puis les formes toutes prêtes (moodboard, tableau, board, checklist). On voit l'intérieur avant de choisir.
const FORMES = ["moodboard", "tableau", "board", "checklist"].map((id) => DRIVE_TYPES.find((t) => t.id === id)).filter(Boolean).map((t) => ({ id: "f-" + t.id, cat: "formes", name: t.label.replace(" (kanban)", ""), kind: t.kind, dtype: t.dtype, html: typeContent(t) }));
const modeles = (at) => [...FORMES, ...allTemplates(at).map((t) => ({ id: "t-" + t.id, cat: t.cat, name: t.name, desc: t.desc, kind: t.kind || "note", html: templateHtml(t), tpl: t }))];
const lignes = (h) => { const d = new DOMParser().parseFromString(h || "", "text/html"); return [...d.body.querySelectorAll("h1,h2,h3,h4,p,li,th")].map((e) => ({ t: e.tagName[1] && /^H/.test(e.tagName) ? "h" : e.tagName === "TH" ? "th" : "p", x: e.textContent.replace(/\s+/g, " ").trim() })).filter((x) => x.x); };
function Feuille({ m, n }) {
  const L = useMemo(() => lignes(m.html), [m.html]); const T = L.filter((x) => x.t === "th");
  if (m.id === "f-moodboard") return <span className="gs-f mood" aria-hidden="true">{["nostalgie-007", "estampe-006", "hiver-001", "vienne-013", "nocturne-001", "nuages-rose"].map((k) => <i key={k} style={fond(k)} />)}</span>;
  return <span className={"gs-f" + (n ? "" : " grand")} aria-hidden={n ? "true" : undefined}><strong>{m.name}</strong>{T.length > 0 ? <span className="gs-tab">{Array.from({ length: 12 }, (_, i) => <i key={i}>{T[i]?.x || ""}</i>)}</span> : (n ? L.slice(0, n) : L).map((x, i) => <span key={i} className={x.t}>{x.x}</span>)}</span>;
}
function Documents({ at, etape, setEtape, ouvrirItem }) {
  const [tour, setTour] = useState(0); const M = useMemo(() => modeles(at), [at.items, tour]); const [att, setAtt] = useState(false); // eslint-disable-line react-hooks/exhaustive-deps
  const creer = async (m) => { if (att) return; setAtt(true); try { const it = await at.createItem({ kind: m?.kind || "document", title: m?.name || "Sans titre", content: m?.html || "", fields: m?.dtype ? { dtype: m.dtype } : {} }); if (it?.id) ouvrirItem(it.id); } catch (_) { toast.error("Le document n'a pas pu être créé. Réessaie."); } setAtt(false); };
  const m = etape.startsWith("doc:") ? M.find((x) => x.id === etape.slice(4)) : null;
  // 25 déc. : l'appli Templates n'existe plus ; un modèle se change, se copie ou se supprime ici, là où l'on s'en sert
  const fais = async (f) => { if (att) return; setAtt(true); try { await f(); } catch (_) { toast.error("Ça n'a pas marché. Réessaie."); } setAtt(false); };
  const neuf = (titre, html, t) => at.createItem({ universe_id: null, kind: "note", title: titre, content: html, fields: { template: true, tcat: t?.cat || "perso", tkind: t?.kind || "note", kanji: t?.kanji || "書" } });
  const nommer = () => fais(async () => { const n = await labPrompt("Le nom de ton modèle"); if (!n?.trim()) return; const it = await neuf(n.trim(), "<h2>Première partie</h2><p><br/></p>"); if (it?.id) ouvrirItem(it.id); });
  if (m) { const t = m.tpl; return <><h1>{m.name}</h1><div className="gs-modele"><Feuille m={m} /><div className="gs-mact"><button className="gs-go" disabled={att} onClick={() => creer(m)} data-testid="geste-modele-ok">Utiliser ce modèle</button>
    {t && <><button className="gs-l" onClick={() => fais(async () => { const it = t.builtin ? await forkBuiltin(at, t) : t.item; if (it?.id) ouvrirItem(it.id); })} data-testid="geste-modele-changer"><IoCreateOutline size={20} /><span><b>Changer ce modèle</b></span></button>
      <button className="gs-l" onClick={() => fais(async () => { const it = await neuf(`${t.name} (copie)`, m.html, t); if (it?.id) ouvrirItem(it.id); })} data-testid="geste-modele-copier"><IoCopyOutline size={20} /><span><b>En faire une copie</b></span></button>
      <button className="gs-l" onClick={() => fais(async () => { if (!(await labConfirm(`Supprimer le modèle « ${t.name} » ?`))) return; if (t.builtin) hideBuiltin(t.id); else { if (t.base) hideBuiltin(t.base); await at.removeItem(t.item.id); } setTour((x) => x + 1); setEtape("doc", true); })} data-testid="geste-modele-supprimer"><IoTrashOutline size={20} /><span><b>Supprimer</b></span></button></>}</div></div></>; }
  const cats = [["formes", "Prêts à remplir"], ...["perso", ...CAT_ORDER.filter((c) => c !== "perso")].map((c) => [c, TEMPLATE_CATS[c] || c])].filter(([c]) => M.some((x) => x.cat === c));
  return <><h1>De quoi veux-tu partir ?</h1><button className="gs-go zero" disabled={att} onClick={() => creer(null)} data-testid="geste-blanc"><IoAdd size={20} aria-hidden="true" />Une page blanche</button>
    {cats.map(([c, t]) => <section key={c}><h2>{t}</h2><div className="gs-rang">{M.filter((x) => x.cat === c).map((x) => <button key={x.id} className="gs-t" onClick={() => setEtape("doc:" + x.id)} data-testid={`geste-m-${x.id}`}><Feuille m={x} n={7} /><b>{x.name}</b></button>)}</div></section>)}
    <button className="gs-l" disabled={att} onClick={nommer} data-testid="geste-modele-neuf"><IoAdd size={20} /><span><b>Écrire ton propre modèle</b><small>Tu le retrouveras ici</small></span></button></>;
}

/* ---------- Créer ---------- */
function Creer({ onClose, at, apps, nouveaux, ouvrirApp, ouvrirVue, noteRapide, ouvrirItem, nouvelleOeuvre, nouvelUnivers, etape, setEtape }) {
  const cr = useCreations(); const a = (k) => apps.includes(k); const N = (...k) => k.some((x) => nouveaux[x]);
  const G = [
    { k: "ecrire", t: "Écrire", q: "Que veux-tu écrire ?", im: "nostalgie-001", L: [
      a("manuscrit") && { t: "Un livre", s: "Roman, nouvelle, feuilleton", im: "nocturne-018", f: () => { ouvrirApp("manuscrit"); msNeuf("livre"); } },
      a("manuscrit") && { t: "Un scénario", s: "Film, série, court métrage", im: "licinio-06", f: () => { ouvrirApp("manuscrit"); msNeuf("scenario"); } },
      { t: "Un document", s: "Notes, dossier, recherche", im: "nostalgie-012", f: () => setEtape("doc") },
      { t: "Un mot", s: "Collé sur ton bureau", im: "estampe-006", f: () => { onClose?.(); setTimeout(() => window.dispatchEvent(new Event("nx-mot-ecrire")), 60); } },
      { t: "Une idée", s: "Vite, avant qu'elle parte", im: "nuages-rose", f: () => noteRapide("note") }] },
    { k: "dessiner", t: "Dessiner", q: "Que veux-tu dessiner ?", im: "estampe-018", neuf: N("carnet", "storyboard", "mannequin", "gribouille"), L: [
      a("carnet") && { t: "Un carnet", s: "Croquis, planches, BD", im: "estampe-006", f: () => { ouvrirApp("carnet"); neufDans("carnet", "nouveauCarnet"); } },
      a("storyboard") && { t: "Un storyboard", s: "Cases, plans, calques", im: "licinio-35", f: () => ouvrirApp("storyboard") },
      a("mannequin") && { t: "Une pose", s: "Le mannequin", im: "vienne-013", f: () => ouvrirApp("mannequin") },
      a("gribouille") && { t: "Un gribouillis", s: "Le défi du jour", im: "nuages-rose", f: () => ouvrirApp("gribouille") }] },
    { k: "musique", t: "Composer", q: "Que veux-tu composer ?", im: "nocturne-100", L: [
      { t: "Une maquette", s: "Un son, ses versions, des retours", im: "nocturne-001", f: () => ouvrirApp("maquettes") }] },
    { k: "pages", t: "Mettre en pages", q: "Que veux-tu mettre en pages ?", im: "vienne-013", neuf: N("livret", "presse"), L: [
      a("livret") && { t: "Un livret", s: "Des pages qu'on tourne", im: "nostalgie-012", f: () => ouvrirApp("livret") },
      a("presse") && { t: "Une présentation", s: "Diapos, dossier, pitch", im: "vienne-005", f: () => ouvrirApp("presse") }] },
    { k: "raconter", t: "Raconter", q: "Que veux-tu raconter ?", im: "nostalgie-030", L: [
      a("journal") && { t: "Tes coulisses", s: "Le journal de bord", im: "nostalgie-030", f: () => ouvrirApp("journal") },
      a("podcasts") && { t: "Un épisode audio", s: "Podcasts", im: "nocturne-100", f: () => ouvrirApp("podcasts") }] },
    { k: "imaginer", t: "Donner vie", q: "À quoi veux-tu donner vie ?", im: "nocturne-001", L: [
      { t: "Une œuvre", s: "Film, série, album, BD, livre", im: "nostalgie-007", f: () => nouvelleOeuvre?.() },
      { t: "Un univers", s: "Personnages, lieux, histoires", im: "licinio-35", f: () => nouvelUnivers?.() }] },
  ].map((g) => ({ ...g, L: g.L.filter(Boolean) })).filter((g) => g.L.length);
  if (etape === "doc" || etape?.startsWith("doc:")) return <Documents at={at} etape={etape} setEtape={setEtape} ouvrirItem={ouvrirItem} />;
  const g = G.find((x) => x.k === etape);
  if (g) return <><h1>{g.q}</h1><div className="gs-portes" style={{ "--n": g.L.length }}>{g.L.map((x, i) => <Porte key={x.t} i={i} im={fond(x.im)} t={x.t} s={x.s} onClick={x.f} id={`geste-faire-${i}`} />)}</div></>;
  const ms = enCours(at.items).slice(0, 10); const im = (m) => { const c = cr.find((x) => x.id === m.fields.manuscrit.creation_id); return m.image ? url(mediaUrl(m.image)) : c?.has_poster ? url(posterUrl(c.id, c.updated_at, 360)) : undefined; };
  return <><h1>Que veux-tu créer ?</h1>
    <div className="gs-portes" style={{ "--n": G.length }}>{G.map((x, i) => <Porte key={x.k} i={i} im={fond(x.im)} t={x.t} s={x.L.map((l, j) => { const m = l.t.replace(/^(Une? |Tes )/, ""); return j ? m : m[0].toUpperCase() + m.slice(1); }).join(", ")} neuf={x.neuf} onClick={() => (x.L.length === 1 ? x.L[0].f() : setEtape(x.k))} id={`geste-${x.k}`} />)}</div>
    {ms.length > 0 && <section><h2>Reprendre</h2><div className="gs-rang">{ms.map((m) => <Tuile key={m.id} im={im(m)} t={m.title || "Sans titre"} s={quand(m.updated_at || m.created_at)} onClick={() => ouvrirVue({ name: "manuscrit", id: m.id })} />)}</div></section>}
    <button className="gs-l" onClick={() => ouvrirApp("@shop")} data-testid="geste-shop"><IoStorefrontOutline size={20} /><span><b>Ajouter un artefact</b><small>Il prend sa place sur cette page</small></span></button></>;
}

/* ---------- Partager, dans la page Publier : à tous (le lien, les visuels), à la une, ou à quelqu'un (Envoyer.js) ---------- */
function Visuels({ c, poster }) {
  const [V, setV] = useState({}); const faits = useRef([]);
  useEffect(() => { let ok = true; const pal = palOf(c) || { paper: "#0b0c10", ink: "#f1f2f5", hl: "#d4b26a", ft: "Playfair Display", fu: "Manrope", fb: "Manrope", ws: "" };
    (async () => { for (const [k] of CARD_SIZES) { const b = await shareCardBlob({ layout: "affiche", size: k, title: c.title, kicker: c.tagline || "", when: "À découvrir sur la station", url: c.id ? `${urlIci()}/oeuvre/${c.id}` : urlIci(), poster, pal, quote: c.tagline || "", days: -1 }).catch(() => null); if (!ok || !b) continue; const u = URL.createObjectURL(b); faits.current.push(u); setV((o) => ({ ...o, [k]: u })); } })();
    return () => { ok = false; faits.current.forEach((u) => URL.revokeObjectURL(u)); faits.current = []; }; }, [c.id]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="gs-vis">{CARD_SIZES.map(([k, n, w, h]) => <a key={k} href={V[k]} download={`${(c.title || "station").replace(/[^\p{L}\d]+/gu, "-")}-${k}.png`} aria-disabled={!V[k]} data-testid={`geste-visuel-${k}`}><span style={{ aspectRatio: `${w}/${h}` }}>{V[k] && <img src={V[k]} alt={`${n} de ${c.title}`} />}</span><b><IoDownloadOutline size={17} aria-hidden="true" />{n}</b></a>)}</div>;
}
function Lien({ v, dit }) {
  return <button className="gs-lien" onClick={() => copierTexte(v).then(() => toast.success(dit || "Lien copié")).catch(() => toast.error("Le lien n'a pas pu être copié"))} data-testid="geste-lien"><code>{v.replace(/^https?:\/\//, "")}</code><span><IoCopyOutline size={18} aria-hidden="true" />Copier</span></button>;
}
// l'annonce vit dans la une de la Station, et nulle part ailleurs : on y arrive avec le réglage déjà ouvert
const annoncer = (c) => { try { sessionStorage.setItem("nx-une", c ? JSON.stringify({ id: c.id, titre: c.title, unit: "oeuvre", cles: [], it: { tagline: c.tagline || "" }, index: 0, uid: "", title: "", at: new Date().toISOString() }) : "1"); } catch (_) { /* rien */ } goStation("/"); };
const PARTAGE = /^(partager|tous|station|gens|c:|gens:|i:)/;
function Partager({ at, apps, ouvrirApp, ouvrirVue, etape, setEtape }) {
  const cr = useCreations(); const { data: st } = useQuery({ queryKey: ["settings"], queryFn: getSettings }); const [carte, setCarte] = useState(null);
  const ligne = cr.filter((c) => !c.brouillon && c.category !== "avenir"), ms = enCours(at.items);
  const station = { id: "", title: st?.name || "Ma Station", tagline: st?.bio || "", synopsis: st?.bio || "" };
  if (etape === "gens" || /^(gens|i):/.test(etape || "")) return <Envoyer ms={ms} items={at.items || []} cr={cr} etape={etape} setEtape={setEtape} ouvrirVue={ouvrirVue} />;
  const c = etape === "station" ? station : etape?.startsWith("c:") ? ligne.find((x) => x.id === etape.slice(2)) : null;
  const poster = c?.has_poster ? posterUrl(c.id, c.updated_at, 640) : null; const lie = c?.id ? ms.find((m) => m.fields.manuscrit.creation_id === c.id) : null;
  if (c) return <><h1>{c.title}</h1><div className="gs-deux"><div><h2>Les visuels</h2><Visuels c={c} poster={poster} /></div>
    <div><h2>Le lien</h2><Lien v={shareLink(c.id || undefined)} dit="Lien copié, avec son aperçu" />{!c.id && <><h2>Pour ta bio</h2><Lien v={urlIci("/?utm_source=instagram")} dit="Lien de bio copié : tu verras qui vient d'Instagram dans Ton public" /></>}<button className="gs-go" onClick={() => setCarte({ item: c, poster, pal: palOf(c) })} data-testid="geste-envoyer"><IoPaperPlaneOutline size={19} aria-hidden="true" />Envoyer</button>
      {c.id && <button className="gs-l" onClick={() => annoncer(c)} data-testid="geste-une-c"><IoMegaphoneOutline size={20} /><span><b>Annoncer cette œuvre à la une</b><small>Sur l'accueil de ta Station</small></span></button>}
      {lie && <><button className="gs-l" onClick={() => setEtape("i:" + lie.id)} data-testid="geste-envoyer-qui"><IoPersonAddOutline size={20} /><span><b>Envoyer le texte à quelqu'un</b><small>Pour avoir son retour avant tout le monde</small></span></button><Deja it={lie} ouvrirVue={ouvrirVue} /></>}</div></div>
    {carte && <ShareCardDialog {...carte} catLabel={c.id ? "" : "La station"} onClose={() => setCarte(null)} />}</>;
  if (etape === "tous") return <><h1>Que veux-tu montrer ?</h1><div className="gs-grille"><Tuile t="Ma Station" s="Tout ton univers" im={fond("nostalgie-007")} onClick={() => setEtape("station")} id="geste-p-station" />{ligne.map((x) => <Tuile key={x.id} t={x.title} s={x.tagline} im={x.has_poster ? url(posterUrl(x.id, x.updated_at, 360)) : undefined} onClick={() => setEtape("c:" + x.id)} id={`geste-p-${x.id}`} />)}</div></>;
  const L = [["presse", "Pour la presse et les pros"], ["livret", "À feuilleter"], ["podcasts", "Ta voix"], ["stats", "Ce que ton public lit"]].filter(([k]) => apps.includes(k));
  const P = [{ t: "Sur tes réseaux", s: "Un lien et des images à poster", im: "nostalgie-007", id: "geste-tous", f: () => setEtape("tous") }, { t: "Annoncer à la une", s: "La première chose que voit ton public", im: "vienne-005", id: "geste-une", f: () => annoncer() },
    apps.includes("newsletter") && { t: "Écrire à tes abonnés", s: "La newsletter", im: "estampe-006", id: "geste-lettre", f: () => ouvrirApp("newsletter") }, { t: "Envoyer à quelqu'un", s: "Tu choisis la personne", im: "nocturne-100", id: "geste-gens", f: () => setEtape("gens") }].filter(Boolean);
  return <div data-testid="pub-partager"><Titres la="partager" setEtape={setEtape} /><div className="gs-portes" style={{ "--n": P.length }}>{P.map((x, i) => <Porte key={x.id} i={i} im={fond(x.im)} t={x.t} s={x.s} onClick={x.f} id={x.id} />)}</div>
    {L.length > 0 && <div className="gs-liens">{L.map(([k, d]) => <button key={k} onClick={() => ouvrirApp(k)} data-testid={`geste-l-${k}`}><b>{PAGES[k]?.label || k}</b><small>{d}</small></button>)}</div>}</div>;
}
// les deux mots en haut de la page : ce que tu publies, puis ce que tu en montres
function Titres({ la, setEtape }) { return <nav className="pb-ti" aria-label="Publier ou partager">{[["publier", "Publier"], ["partager", "Partager"]].map(([k, t]) => (la === k ? <h1 key={k} className="on" data-testid={`pub-ti-${k}`}>{t}</h1> : <button key={k} onClick={() => setEtape(k === "partager" ? k : null, true)} data-testid={`pub-ti-${k}`}>{t}</button>))}</nav>; }
const PublierPartager = (P) => (PARTAGE.test(P.etape || "") ? <Partager {...P} /> : <Publier {...P} titres={<Titres la="publier" setEtape={P.setEtape} />} />);

export default function Gestes({ g, onClose, depart, onEtape, ...P }) {
  const [etape, setEtape0] = useState(null); const pile = useRef([]); const setEtape = useCallback((x, remplace) => { if (remplace) { setEtape0(x); return; } if (x) pile.current.push(etR.current); else pile.current = []; setEtape0(x); }, []); const recule = () => setEtape0(pile.current.pop() || null); const el = useRef(null); const etR = useRef(null); etR.current = etape;
  useEffect(() => { pile.current = []; setEtape0(depart?.current || null); if (depart) depart.current = null; }, [g, depart?.tour]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { el.current?.scrollTo(0, 0); }, [g, etape]); useEffect(() => { onEtape?.(g === "publier" && PARTAGE.test(etape || "")); }, [g, etape]); // eslint-disable-line react-hooks/exhaustive-deps
  // le retour du téléphone : d'abord l'étape d'avant, puis le bureau (le même fil que toutes les couches de la Station)
  useCouche(true, () => { if (etR.current && etR.current !== "partager") { recule(); return false; } onClose(); return true; });
  const dedans = etape && etape !== "partager"; // Partager est l'autre moitié de la page, pas une étape
  const C = { creer: Creer, publier: PublierPartager, voyage: VoyagePage, comptes: MesComptes }[g];
  return <div className="nxo-geste" ref={el} role="region" aria-label={GESTES[g]} data-testid={`nxos-geste-${g}`}><div className="gs-in" key={g + (etape || "")}>
    <button className="gs-x" onClick={() => (dedans ? recule() : onClose())} aria-label={dedans ? "Retour" : "Revenir au bureau"} data-testid="geste-retour"><IoArrowBack size={20} aria-hidden="true" />{dedans ? "Retour" : "Bureau"}</button>
    <C {...P} onClose={onClose} etape={etape} setEtape={setEtape} recule={recule} versCommande={(id) => window.dispatchEvent(new CustomEvent("nx-etape", { detail: { g: "comptes", etape: "commandes:" + id } }))} /></div></div>;
}
