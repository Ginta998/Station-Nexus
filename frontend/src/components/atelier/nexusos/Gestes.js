import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoAirplaneOutline, IoColorPaletteOutline, IoAdd, IoArrowBack, IoCheckmark, IoClose, IoCopyOutline, IoDownloadOutline, IoPaperPlaneOutline, IoPersonAddOutline, IoStorefrontOutline, IoMoonOutline, IoCalendarOutline, IoWalletOutline } from "react-icons/io5";
import { listCreations, posterUrl, bgUrl, uneUrl, mediaUrl, shareLink, getSettings, getAdminRevenue } from "@/lib/api";
import { atelierApi } from "@/lib/atelier";
import { shareCardBlob, palOf, CARD_SIZES } from "@/lib/shareCard";
import { copierTexte } from "@/lib/copier";
import { urlIci } from "@/lib/station";
import { decorOf } from "@/lib/decors";
import { cp } from "@/components/compagnie/etat";
import VoyageGeste from "./VoyageGeste";
import { allTemplates, templateHtml, typeContent, DRIVE_TYPES, TEMPLATE_CATS, CAT_ORDER } from "@/lib/templates";
import ShareCardDialog from "@/components/nexus/ShareCardDialog";
import "@/components/atelier/nexusos/gestes.css";

// ============ Les quatre gestes du dock (24 déc. 2026, Brichel) ============
// Créer, Partager, Planning, Mes comptes : quatre pages plein écran, posées par-dessus le bureau (il ne bouge pas).
// Elles ne refont aucun outil : chaque porte ouvre le vrai artefact, avec son propre parcours. Un artefact installé ajoute sa porte.
export const GESTES = { creer: "Créer", partager: "Partager", voyage: "Voyage", planning: "Planning", comptes: "Mes comptes" };
export const GS_IC = { creer: ["creer", <IoAdd key="i" size={24} />], partager: ["partager", <IoPaperPlaneOutline key="i" size={21} />], voyage: ["@voyage", <IoAirplaneOutline key="i" size={21} />], planning: ["planning", <IoCalendarOutline key="i" size={21} />], comptes: ["comptes", <IoWalletOutline key="i" size={21} />] };

const fond = (k) => { const d = decorOf(k); return d ? { backgroundImage: `url(${d.full || d.thumb})` } : undefined; };
const url = (u) => (u ? { backgroundImage: `url(${JSON.stringify(u)})` } : undefined);
const eur = (n) => Number(n || 0).toLocaleString("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: Number(n || 0) % 1 ? 2 : 0 });
const quand = (d) => { const s = (Date.now() - new Date(d).getTime()) / 864e5; return s < 1 ? "Aujourd'hui" : s < 2 ? "Hier" : `Il y a ${Math.floor(s)} jours`; };
const useCreations = () => useQuery({ queryKey: ["creations"], queryFn: () => listCreations() }).data || [];
const enCours = (items) => [...(items || [])].filter((i) => i.fields?.manuscrit && !i.fields?.template).sort((a, b) => String(b.updated_at || "").localeCompare(String(a.updated_at || "")));

// un artefact qui vit dans sa propre page (le Carnet) : on lui demande son parcours « nouveau » dès qu'il est prêt
const neufDans = (dossier, fn) => { let n = 0; const t = setInterval(() => { const f = [...document.querySelectorAll("iframe")].find((x) => (x.getAttribute("src") || "").includes(`/modules/${dossier}/`)); let ok = false; try { const w = f?.contentWindow; if (typeof w?.[fn] === "function" && w.document.readyState === "complete") { w[fn](); ok = true; } } catch (_) { /* rien */ } if (ok || ++n > 40) clearInterval(t); }, 250); };
const msNeuf = (k) => setTimeout(() => window.dispatchEvent(new CustomEvent("nx-ms-nouveau", { detail: k })), 420);

function Porte({ im, t, s, neuf, i, onClick, id, children }) {
  return <button className={"gs-p" + (neuf ? " neuf" : "")} style={{ ...im, animationDelay: i * 0.05 + "s" }} onClick={onClick} data-testid={id}><span>{neuf && <em>Nouveau</em>}<b>{t}</b>{s && <small>{s}</small>}{children}</span></button>;
}
function Tuile({ im, t, s, onClick, id, on }) {
  return <button className={"gs-t" + (on ? " on" : "")} onClick={onClick} data-testid={id}><span className="gs-im" style={im}>{!im && <i>{(t || "?")[0]}</i>}</span><b>{t}</b>{s && <small>{s}</small>}</button>;
}

/* ---------- un document : la page blanche, ou un modèle déjà écrit ---------- */
// 24 déc. (Brichel : « on est obligé de partir de zéro et après aller rechercher une template ») : tous les templates du Drive, les siens
// d'abord, puis les formes toutes prêtes (moodboard, tableau, board, checklist). On voit l'intérieur avant de choisir.
const FORMES = ["moodboard", "tableau", "board", "checklist"].map((id) => DRIVE_TYPES.find((t) => t.id === id)).filter(Boolean).map((t) => ({ id: "f-" + t.id, cat: "formes", name: t.label.replace(" (kanban)", ""), kind: t.kind, dtype: t.dtype, html: typeContent(t) }));
const modeles = (at) => [...FORMES, ...allTemplates(at).map((t) => ({ id: "t-" + t.id, cat: t.cat, name: t.name, desc: t.desc, kind: t.kind || "note", html: templateHtml(t) }))];
const lignes = (h) => { const d = new DOMParser().parseFromString(h || "", "text/html"); return [...d.body.querySelectorAll("h1,h2,h3,h4,p,li,th")].map((e) => ({ t: e.tagName[1] && /^H/.test(e.tagName) ? "h" : e.tagName === "TH" ? "th" : "p", x: e.textContent.replace(/\s+/g, " ").trim() })).filter((x) => x.x); };
function Feuille({ m, n }) {
  const L = useMemo(() => lignes(m.html), [m.html]); const T = L.filter((x) => x.t === "th");
  if (m.id === "f-moodboard") return <span className="gs-f mood" aria-hidden="true">{["nostalgie-007", "estampe-006", "hiver-001", "vienne-013", "nocturne-001", "nuages-rose"].map((k) => <i key={k} style={fond(k)} />)}</span>;
  return <span className={"gs-f" + (n ? "" : " grand")} aria-hidden={n ? "true" : undefined}><strong>{m.name}</strong>{T.length > 0 ? <span className="gs-tab">{Array.from({ length: 12 }, (_, i) => <i key={i}>{T[i]?.x || ""}</i>)}</span> : (n ? L.slice(0, n) : L).map((x, i) => <span key={i} className={x.t}>{x.x}</span>)}</span>;
}
function Documents({ at, etape, setEtape, ouvrirItem }) {
  const M = useMemo(() => modeles(at), [at.items]); const [att, setAtt] = useState(false); // eslint-disable-line react-hooks/exhaustive-deps
  const creer = async (m) => { if (att) return; setAtt(true); try { const it = await at.createItem({ kind: m?.kind || "document", title: m?.name || "Sans titre", content: m?.html || "", fields: m?.dtype ? { dtype: m.dtype } : {} }); if (it?.id) ouvrirItem(it.id); } catch (_) { toast.error("Le document n'a pas pu être créé. Réessaie."); } setAtt(false); };
  const m = etape.startsWith("doc:") ? M.find((x) => x.id === etape.slice(4)) : null;
  if (m) return <><h1>{m.name}</h1><div className="gs-modele"><Feuille m={m} /><button className="gs-go" disabled={att} onClick={() => creer(m)} data-testid="geste-modele-ok">Utiliser ce modèle</button></div></>;
  const cats = [["formes", "Prêts à remplir"], ...["perso", ...CAT_ORDER.filter((c) => c !== "perso")].map((c) => [c, TEMPLATE_CATS[c] || c])].filter(([c]) => M.some((x) => x.cat === c));
  return <><h1>De quoi veux-tu partir ?</h1><button className="gs-go zero" disabled={att} onClick={() => creer(null)} data-testid="geste-blanc"><IoAdd size={20} aria-hidden="true" />Une page blanche</button>
    {cats.map(([c, t]) => <section key={c}><h2>{t}</h2><div className="gs-rang">{M.filter((x) => x.cat === c).map((x) => <button key={x.id} className="gs-t" onClick={() => setEtape("doc:" + x.id)} data-testid={`geste-m-${x.id}`}><Feuille m={x} n={7} /><b>{x.name}</b></button>)}</div></section>)}</>;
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

/* ---------- Partager : le lien, les visuels, ou le retour d'une personne ---------- */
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
function Retour({ it, ouvrirVue }) {
  const ms = !!it.fields?.manuscrit; const [nom, setNom] = useState(""); const [D, setD] = useState({ invites: [], retours: [] }); const [lien, setLien] = useState(null); const [err, setErr] = useState(""); const [att, setAtt] = useState(false);
  const lire = useCallback(() => (ms ? atelierApi.betaList(it.id).then(setD).catch(() => {}) : null), [it.id, ms]);
  useEffect(() => { lire(); }, [lire]);
  const inviter = async (e) => { e.preventDefault(); const n = nom.trim(); if (ms && !n) { setErr("Écris son prénom, pour reconnaître ses retours."); return; } setAtt(true);
    try { if (ms) { const i = await atelierApi.betaInvite(it.id, n); setLien({ n, v: `${urlIci()}/beta/${i.token}` }); setNom(""); lire(); } else { const { token } = await atelierApi.share(it.id, "comment"); setLien({ n: "", v: `${urlIci()}/d/${token}` }); } }
    catch (x) { setErr(x?.response?.data?.detail || "Le lien n'a pas pu être créé. Réessaie."); } setAtt(false); };
  const L = D.invites.filter((i) => !i.revoked), de = (i) => D.retours.filter((r) => r.invite_id === i.id).length;
  return <div className="gs-ret"><form onSubmit={inviter}>
    {ms && <label>À qui ?<input value={nom} onChange={(e) => { setNom(e.target.value); setErr(""); }} placeholder="Son prénom" maxLength={60} aria-describedby="gs-err" data-testid="geste-prenom" /></label>}
    <button className="gs-go" disabled={att} data-testid="geste-inviter"><IoPersonAddOutline size={19} aria-hidden="true" />{ms ? "Créer son lien" : "Créer le lien"}</button><p id="gs-err" role="alert">{err}</p></form>
    {lien && <div className="gs-neuf"><b>{lien.n ? `Le lien de ${lien.n}` : "Le lien, avec commentaires"}</b><Lien v={lien.v} dit={lien.n ? `Lien copié : envoie-le à ${lien.n}` : "Lien copié"} /></div>}
    {L.length > 0 && <ul>{L.map((i) => <li key={i.id}><span><b>{i.name}</b><small>{de(i) ? `${de(i)} retour${de(i) > 1 ? "s" : ""}` : i.seen ? "A ouvert le lien" : "Pas encore ouvert"}</small></span><button onClick={() => copierTexte(`${urlIci()}/beta/${i.token}`).then(() => toast.success(`Lien de ${i.name} copié`))} aria-label={`Copier le lien de ${i.name}`}><IoCopyOutline size={18} /></button><button onClick={async () => { await atelierApi.betaRevoke(it.id, i.id).catch(() => {}); lire(); toast(`Le lien de ${i.name} ne fonctionne plus`); }} aria-label={`Couper le lien de ${i.name}`}><IoClose size={19} /></button></li>)}</ul>}
    {D.retours.length > 0 && <button className="gs-l" onClick={() => ouvrirVue({ name: "manuscrit", id: it.id })}><IoCheckmark size={20} /><span><b>Lire les retours</b><small>Dans le Manuscrit, à côté du texte</small></span></button>}</div>;
}
// les personnes à qui tu as déjà confié un travail : leurs prénoms, jamais des chiffres d'audience
function Gens({ ms, setEtape }) {
  const { data: L = [] } = useQuery({ queryKey: ["gens", ms.slice(0, 8).map((m) => m.id).join()], enabled: ms.length > 0, staleTime: 30000, queryFn: async () => (await Promise.all(ms.slice(0, 8).map((m) => atelierApi.betaList(m.id).then((d) => d.invites.filter((i) => !i.revoked).map((i) => ({ i, m, n: d.retours.filter((x) => x.invite_id === i.id).length, attend: d.retours.some((x) => x.invite_id === i.id && (x.status || "a_traiter") === "a_traiter") }))).catch(() => [])))).flat().sort((a, b) => b.attend - a.attend).slice(0, 6) });
  if (!L.length) return null;
  return <div className="gs-gens">{L.map(({ i, m, n, attend }) => <button key={i.id} onClick={() => setEtape("i:" + m.id)}><i aria-hidden="true">{i.name[0].toUpperCase()}</i><span><b>{i.name}</b><small>{n ? "T'a répondu sur" : i.seen ? "A ouvert" : "N'a pas encore ouvert"} {m.title || "ton texte"}</small></span></button>)}</div>;
}
function Partager({ at, ouvrirApp, ouvrirVue, etape, setEtape }) {
  const cr = useCreations(); const { data: st } = useQuery({ queryKey: ["settings"], queryFn: getSettings }); const [carte, setCarte] = useState(null);
  const ligne = cr.filter((c) => !c.brouillon && c.category !== "avenir"), ms = enCours(at.items), docs = (at.items || []).filter((i) => i.kind === "document" && !i.fields?.manuscrit && !i.fields?.template && !i.fields?.vision && i.title).sort((a, b) => String(b.updated_at || "").localeCompare(String(a.updated_at || ""))).slice(0, 8);
  const station = { id: "", title: st?.name || "Ma Station", tagline: st?.bio || "", synopsis: st?.bio || "" };
  const seul = etape === "un" || !!etape?.startsWith("i:");
  const c = etape === "station" ? station : etape?.startsWith("c:") ? ligne.find((x) => x.id === etape.slice(2)) : null; const it = etape?.startsWith("i:") ? (at.items || []).find((x) => x.id === etape.slice(2)) : null;
  const poster = c?.has_poster ? posterUrl(c.id, c.updated_at, 640) : null; const lie = c?.id ? ms.find((m) => m.fields.manuscrit.creation_id === c.id) : null;
  if (it) return <><h1>{it.title || "Sans titre"}</h1><div className="gs-une"><h2>Demander un retour</h2><Retour it={it} ouvrirVue={ouvrirVue} /></div></>;
  if (c) return <><h1>{c.title}</h1><div className="gs-deux"><div><h2>Les visuels</h2><Visuels c={c} poster={poster} /></div>
    <div><h2>Le lien</h2><Lien v={shareLink(c.id || undefined)} dit="Lien copié, avec son aperçu" /><button className="gs-go" onClick={() => setCarte({ item: c, poster, pal: palOf(c) })} data-testid="geste-envoyer"><IoPaperPlaneOutline size={19} aria-hidden="true" />Envoyer</button>
      {lie && <><h2>Demander un retour</h2><Retour it={lie} ouvrirVue={ouvrirVue} /></>}</div></div>
    {carte && <ShareCardDialog {...carte} catLabel={c.id ? "" : "La station"} onClose={() => setCarte(null)} />}</>;
  if (seul) return <><h1>À qui penses-tu ?</h1><Gens ms={ms} setEtape={setEtape} />{ms.length + docs.length ? <section><h2>Que veux-tu lui montrer ?</h2><div className="gs-grille">{[...ms, ...docs].map((m) => { const p = cr.find((x) => x.id === m.fields?.manuscrit?.creation_id); return <Tuile key={m.id} t={m.title || "Sans titre"} s={m.fields?.manuscrit ? "Manuscrit" : "Document"} im={m.image ? url(mediaUrl(m.image)) : p?.has_poster ? url(posterUrl(p.id, p.updated_at, 360)) : undefined} onClick={() => setEtape("i:" + m.id)} id={`geste-r-${m.id}`} />; })}</div></section> : <button className="gs-l" onClick={() => ouvrirApp("manuscrit")}><IoAdd size={20} /><span><b>Écrire d'abord quelque chose</b><small>Un manuscrit ou un document</small></span></button>}</>;
  if (etape === "tous") return <><h1>Que veux-tu montrer ?</h1><div className="gs-grille"><Tuile t="Ma Station" s="Tout ton univers" im={fond("nostalgie-007")} onClick={() => setEtape("station")} id="geste-p-station" />{ligne.map((x) => <Tuile key={x.id} t={x.title} s={x.tagline} im={x.has_poster ? url(posterUrl(x.id, x.updated_at, 360)) : undefined} onClick={() => setEtape("c:" + x.id)} id={`geste-p-${x.id}`} />)}</div></>;
  return <><h1>Avec qui veux-tu partager ?</h1><div className="gs-portes" style={{ "--n": 4 }}><Porte i={0} im={fond("nostalgie-007")} t="Tout le monde" s="Un lien, des visuels" onClick={() => setEtape("tous")} id="geste-tous" /><Porte i={1} im={fond("nocturne-100")} t="Une personne" s="Pour avoir son retour" onClick={() => setEtape("un")} id="geste-un" /><Porte i={2} im={fond("nostalgie-078")} t="Livrer" s="Un son, un texte, des images, à quelqu'un que tu connais" onClick={() => cp.maj({ livrer: {} })} id="geste-livrer" /><Porte i={3} im={fond("nostalgie-012")} t="Dans mon Atelier" s="Un visa, pour travailler ensemble" onClick={() => cp.maj({ inviter: true })} id="geste-visa" /></div>
    <button className="gs-l" onClick={() => cp.maj({ maPorte: true })} data-testid="geste-porte"><IoColorPaletteOutline size={20} /><span><b>Ma porte</b><small>Ce qu'on voit en arrivant devant mon Atelier</small></span></button>
    <button className="gs-l" onClick={() => ouvrirApp("publish")} data-testid="geste-publier"><IoAdd size={20} /><span><b>Mettre en ligne</b><small>Maintenant, ou à une date</small></span></button></>;
}

/* ---------- Planning ---------- */
function Planning({ at, apps, ouvrirApp, onFocus }) {
  const cr = useCreations(); const n = useMemo(() => cr.map((c) => ({ c, r: c.next_release })).filter((x) => x.r).map((x) => ({ ...x, t: new Date(x.r.at || x.r.date || x.r) })).filter((x) => x.t > new Date()).sort((a, b) => a.t - b.t)[0], [cr]);
  const T = (at.tasks || []).filter((x) => !x.done).sort((a, b) => String(a.due || "9").localeCompare(String(b.due || "9"))).slice(0, 6); const [neuf, setNeuf] = useState("");
  const im = n ? url(n.c.affiche?.une ? uneUrl(n.c.id, n.c.affiche.v) : n.c.has_bg ? bgUrl(n.c.id, n.c.updated_at) : n.c.has_poster ? posterUrl(n.c.id, n.c.updated_at, 900) : "") : fond("hiver-001");
  const cap = (at.items || []).find((i) => i.fields?.vision?.cap || i.fields?.vision?.type === "cap");
  const V = [["tasks", "Cockpit", "Tâches et agenda"], ["sorties", "Sorties", "Toute une saison"], ["vision", "Vision", cap?.title || "Ton cap"], ["candidatures", "Candidatures", "Prix, résidences, festivals"]].filter((x) => apps.includes(x[0]));
  return <><h1>Planning</h1><div className="gs-deux plein"><Porte i={0} im={im} t={n ? n.c.title : "Rien de prévu"} s={n ? `${n.t.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}, ${n.t.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", " h ")}` : "Choisir une date de sortie"} onClick={() => ouvrirApp(!n && apps.includes("sorties") ? "sorties" : "publish")} id="geste-sortie" />
    <div><h2>À faire</h2><div className="gs-taches">{T.map((t) => <button key={t.id} onClick={() => at.saveTask?.({ ...t, done: true })} aria-label={`Terminer : ${t.title}`}><i><IoCheckmark size={16} /></i><span><b>{t.title}</b>{t.due && <small>{new Date(t.due).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })}</small>}</span></button>)}
      <form onSubmit={(e) => { e.preventDefault(); const v = neuf.trim(); if (!v) return; setNeuf(""); at.saveTask?.({ title: v, done: false }); }}><input value={neuf} onChange={(e) => setNeuf(e.target.value)} placeholder="Ajouter…" aria-label="Ajouter une tâche" data-testid="geste-tache" /><button aria-label="Ajouter"><IoAdd size={20} /></button></form></div>
      <button className="gs-go" onClick={() => onFocus?.()} data-testid="geste-focus"><IoMoonOutline size={19} aria-hidden="true" />Me concentrer</button>
      <div className="gs-liens">{V.map(([k, t, s]) => <button key={k} onClick={() => ouvrirApp(k)}><b>{t}</b><small>{s}</small></button>)}</div></div></div></>;
}

/* ---------- Mes comptes ---------- */
function Comptes({ apps, ouvrirApp, aInstaller, voirShop }) {
  const { data: r, isError } = useQuery({ queryKey: ["admin-revenue"], queryFn: getAdminRevenue, staleTime: 60000 });
  const V = [["commandes", "Commandes", "Ce que tes clients attendent", "vienne-005"], ["stand", "Stand", "Ta caisse de salon", "vienne-013"], ["comptes", "Comptes", "Encaissements, échéances", "nostalgie-030"], ["simulateur", "Simulateur", "Et si… ?", "hiver-039"]];
  return <><h1>Mes comptes</h1><div className="gs-deux plein"><div className="gs-p fixe" style={fond("nostalgie-012")}><span><small>Ventes et abonnements de ta Station</small><b className="gs-n">{r ? eur(r.total_estimated) : isError ? "Indisponible" : "…"}</b>{r && <small>{r.unit?.count || 0} vente{(r.unit?.count || 0) > 1 ? "s" : ""}, {r.subscriptions?.active_count || 0} abonné{(r.subscriptions?.active_count || 0) > 1 ? "s" : ""}</small>}</span></div>
    <div className="gs-portes q" style={{ "--n": 2 }}>{V.map(([k, t, s, d], i) => { const la = apps.includes(k); return (la || aInstaller.includes(k)) && <Porte key={k} i={i} im={fond(d)} t={t} s={la ? s : "À installer"} onClick={() => (la ? ouvrirApp(k) : voirShop(k))} id={`geste-c-${k}`} />; })}</div></div></>;
}

export default function Gestes({ g, onClose, ...P }) {
  const [etape, setEtape0] = useState(null); const pile = useRef([]); const setEtape = useCallback((x) => { if (x) pile.current.push(etR.current); else pile.current = []; setEtape0(x); }, []); const recule = () => setEtape0(pile.current.pop() || null); const el = useRef(null); const etR = useRef(null); etR.current = etape;
  useEffect(() => { setEtape(null); }, [g]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { el.current?.scrollTo(0, 0); }, [g, etape]);
  // le retour du téléphone : d'abord l'étape d'avant, puis le bureau
  useEffect(() => { const pousse = () => { try { window.history.pushState({ ...window.history.state, nxGeste: 1 }, ""); } catch (_) { /* rien */ } }; pousse();
    const f = () => { if (etR.current) { recule(); pousse(); } else onClose(); }; window.addEventListener("popstate", f); return () => window.removeEventListener("popstate", f); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const C = { creer: Creer, partager: Partager, voyage: VoyageGeste, planning: Planning, comptes: Comptes }[g];
  return <div className="nxo-geste" ref={el} role="region" aria-label={GESTES[g]} data-testid={`nxos-geste-${g}`}><div className="gs-in" key={g + (etape || "")}>
    <button className="gs-x" onClick={() => (etape ? recule() : onClose())} data-testid="geste-retour"><IoArrowBack size={20} aria-hidden="true" />{etape ? "Retour" : "Bureau"}</button>
    <C {...P} onClose={onClose} etape={etape} setEtape={setEtape} /></div></div>;
}
