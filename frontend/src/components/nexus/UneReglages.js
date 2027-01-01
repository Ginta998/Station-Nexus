import { Attente } from "@/components/Reponse";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { IoClose, IoArrowUp, IoArrowDown, IoArrowBack, IoAdd, IoChevronForward, IoCheckmark, IoSearch, IoColorWandOutline, IoOpenOutline, IoTrashOutline, IoMegaphoneOutline } from "react-icons/io5";
import { posterUrl, updateSettings } from "@/lib/api";
import { useCouche } from "@/lib/couches";
import AfficheVive from "@/components/affiche/AfficheVive";
import { vidOf, lireUne, dureeDe, enAffiche, imageUne, dansLesDates, rangUne, estAnnonce, annonceDe, reglageDe, heroAnnonce, PASSAGES, FORMES } from "@/lib/une";
import { surSortie, quoiSortie, ilYa } from "@/lib/sorties";
import AnnonceForm from "@/components/nexus/AnnonceForm";
import { modele } from "@/lib/accueil";
import "@/components/nexus/une.css";

const ComposerAffiche = lazy(() => import("@/components/affiche/ComposerAffiche"));

// Régler la une. 24 déc. (Brichel) : on y met des créations, et chacune a sa page : ce qu'on voit, son temps, sa phrase, ses dates.
// D'abord la liste ; choisir et modifier se font sur des écrans à part. Tout s'affiche aussitôt et s'enregistre derrière (settings.une).
const mmss = (s) => `${Math.floor((+s || 0) / 60)}:${String(Math.floor((+s || 0) % 60)).padStart(2, "0")}`;
const enSec = (t = "") => { const m = String(t).trim().match(/^(\d+)(?::(\d{1,2}))?$/); if (!m) return 0; return m[2] != null ? (+m[1]) * 60 + (+m[2]) : +m[1]; };
const DUREES = [5, 6, 8, 10, 12, 15, 20, 30, 45, 60];
const MAX = 12;
const jour = (d) => new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" });

const ID = () => "an-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const dansJours = (n) => { const d = new Date(Date.now() + n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const nette = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== "" && v != null));
export default function UneReglages({ dans = false, depart = null, sorties = [], settings, all = [], featured = [], onClose, onChange, onOuvrir, onFait }) {
  const [une, setUne] = useState(() => lireUne(settings));
  const [ordre, setOrdre] = useState(() => rangUne(lireUne(settings), featured)); // les œuvres et les annonces, mêlées
  const [ecran, setEcran] = useState(depart?.ecran || null); // null : la liste ; "ajout" ; sinon l'identifiant d'une œuvre
  const [q, setQ] = useState(""); const [compose, setCompose] = useState(false);
  const file = useRef(Promise.resolve()), dernier = useRef(settings), corps = useRef(null); const composeR = useRef(false); composeR.current = compose;
  const retour = () => { if (ecran) { setEcran(null); return false; } onClose(); return true; }; const retourR = useRef(retour); retourR.current = retour;
  useCouche(true, () => retourR.current());
  useEffect(() => { const k = (e) => { if (e.key === "Escape" && !composeR.current) { e.stopImmediatePropagation(); retourR.current(); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, []);
  useEffect(() => { const e = dans ? corps.current?.closest(".cpo-c") : corps.current; if (e) e.scrollTop = 0; }, [ecran, dans]);
  const byId = useMemo(() => Object.fromEntries(all.map((h) => [h.id, h])), [all]);
  const enreg = (nUne, nOrdre = ordre, plus = null) => { setUne(nUne); setOrdre(nOrdre); const { une: _vieux, ...dem } = dernier.current?.demarrage || {}; // eslint-disable-line no-unused-vars
    const F = nOrdre.filter((x) => !estAnnonce(x)); nUne = { ...nUne, rang: nUne.annonces?.length ? nOrdre : undefined };
    const neuf = { ...dernier.current, featured_ids: F, featured_creation_id: F[0] || "", demarrage: plus ? { ...dem, ...plus } : dem, une: nUne }; dernier.current = neuf;
    onChange(neuf); file.current = file.current.then(() => updateSettings(neuf).then((r) => { if (r && r.une === undefined) toast.info("Les créations sont gardées. Pour garder aussi les réglages de la une, mets à jour le serveur de ta Station.", { id: "une-serveur" }); else if (r && nUne.annonces?.length && !r.une?.annonces) toast.info("Tes annonces s'affichent ici, mais ta Station ne les garde pas encore : mets à jour son serveur dans Emergent.", { id: "une-serveur" }); }).catch(() => toast.error("La une n'a pas pu être enregistrée", { id: "une-ko" }))); };
  const poser = (id, p) => { const s = { ...(une.slides[id] || {}), ...p }; Object.keys(s).forEach((k) => (s[k] === "" || s[k] == null) && delete s[k]); enreg({ ...une, slides: { ...une.slides, [id]: s } }); };
  // les annonces : écrire la sienne, ou partir d'une sortie déjà remplie
  const majA = (id, p) => enreg({ ...une, annonces: une.annonces.map((a) => (a.id === id ? nette({ ...a, ...p }) : a)) });
  const creerA = (x) => { if (une.annonces.length >= 12) { toast.info("La une tient 12 annonces au plus"); return; }
    const a = x ? nette({ id: ID(), sur: surSortie(x), titre: x.titre || x.it?.title, message: x.unit === "oeuvre" ? x.it?.tagline || "" : x.n > 1 ? "" : quoiSortie(x), oeuvre: x.id, unite: x.unit === "oeuvre" ? "" : x.unit, uid: x.uid, index: x.index || "", bouton: { chapter: "Lire", episode: "Voir l'épisode", track: "Écouter" }[x.unit] || "", au: dansJours(7) }) : { id: ID() };
    enreg({ ...une, annonces: [a, ...une.annonces], ...(x ? { vues: [...(une.vues || []), ...x.cles].slice(-60) } : {}) }, [a.id, ...ordre]); setEcran(a.id); };
  const retirerA = (id) => { enreg({ ...une, annonces: une.annonces.filter((a) => a.id !== id) }, ordre.filter((x) => x !== id)); setEcran(null); };
  const passer = (x) => enreg({ ...une, vues: [...(une.vues || []), ...x.cles].slice(-60) });
  const fraiches = sorties.filter((x) => !x.cles.every((c) => (une.vues || []).includes(c))).slice(0, 3);
  const fait = useRef(false); useEffect(() => { if (depart?.sortie && !fait.current) { fait.current = true; const deja = depart.sortie.unit === "oeuvre" && une.annonces.find((a) => a.oeuvre === depart.sortie.id && !a.uid); if (deja) setEcran(deja.id); else creerA(depart.sortie); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const general = (p, plus) => enreg({ ...une, ...p }, ordre, plus);
  const bouger = (i, d) => { const o = [...ordre]; const j = i + d; if (j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; enreg(une, o); };
  const retirer = (id) => { const s = { ...une.slides }; delete s[id]; enreg({ ...une, slides: s }, ordre.filter((x) => x !== id)); setEcran((e) => (e === id ? null : e)); };
  const basculer = (id) => { if (ordre.includes(id)) { enreg(une, ordre.filter((x) => x !== id)); return; } if (ordre.filter((x) => !estAnnonce(x)).length >= MAX) { toast.info(`La une tient ${MAX} créations au plus`); return; } enreg(une, [...ordre, id]); };
  const objet = (id) => { const a = estAnnonce(id) && annonceDe(une, id); return a ? heroAnnonce(a, byId[a.oeuvre]) : byId[id]; }; const vus = ordre.filter((id) => objet(id)); const total = vus.reduce((n, id) => n + (une.slides[id]?.yt && une.slides[id]?.mode === "entier" ? 0 : dureeDe(une, id)), 0);
  const etat = (h) => { const s = reglageDe(une, h.id), v = vidOf(s.yt); const quand = !dansLesDates(s) ? (s.du && new Date(s.du + "T00:00:00") > new Date() ? `dès le ${jour(s.du)}` : "terminé") : s.au ? `jusqu'au ${jour(s.au)}` : ""; return [h.annonce ? "Annonce" : v ? "Bande-annonce" : enAffiche(h, une) ? "Affiche" : "Image", v && s.mode === "entier" ? "en entier" : `${dureeDe(une, h.id)} s`, quand].filter(Boolean).join(" · "); };
  const seg = (nom, L, val, clic, tid) => <div className="une-champ"><span className="une-nom">{nom}</span><div className="une-seg" style={{ "--n": L.length }} role="radiogroup" aria-label={nom}>{L.map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={val === k} className={val === k ? "on" : ""} onClick={() => clic(k)} data-testid={tid ? `${tid}-${k || "defaut"}` : undefined}>{l}</button>)}</div></div>;

  const an = estAnnonce(ecran) ? annonceDe(une, ecran) : null; const h = ecran && ecran !== "ajout" && !an ? byId[ecran] : null, s = h ? une.slides[h.id] || {} : {}, aff = h && enAffiche(h, une), img = h ? imageUne(h, une, 900) : "";
  const choix = h ? [...(h.affiche?.une ? [["affiche", "Son affiche"]] : []), ["image", "Son image"], ["yt", "Bande-annonce"]] : [];
  const prendre = (k) => (k === "yt" ? !s.yt && poser(h.id, { yt: h.trailer_url && vidOf(h.trailer_url) ? h.trailer_url : "https://youtu.be/", mode: "extrait" }) : poser(h.id, { yt: "", mode: "", debut: "", vue: k === "image" && h.affiche?.une ? "image" : "" }));
  const texte = (nom, k, def, max) => <label className="une-champ"><span className="une-nom">{nom}</span><input key={h.id + k} defaultValue={s[k] || ""} placeholder={def} maxLength={max} onBlur={(e) => { const v = e.target.value.trim(); if (v !== (s[k] || "")) poser(h.id, { [k]: v }); }} data-testid={`une-${k}`} /></label>;
  const cherche = q.trim().toLowerCase(); const liste = all.filter((x) => !cherche || x.title.toLowerCase().includes(cherche) || (x.univers || "").toLowerCase().includes(cherche));

  const corps_ = <>
        {(!dans || ecran) && <header className="une-h">{ecran && <button type="button" className="une-x" onClick={() => setEcran(null)} aria-label="Revenir à la liste" data-testid="une-retour"><IoArrowBack size={20} /></button>}
          <h2>{an ? "Ton annonce" : h ? h.title : ecran === "ajout" ? "Mettre à la une" : "La une"}</h2>{!dans && <button type="button" className="une-x" onClick={onClose} aria-label="Fermer" data-testid="une-fermer"><IoClose size={20} /></button>}</header>}

        {!ecran && <>
          {fraiches.length > 0 && <section className="une-frais" data-testid="une-fraiches"><h3>Vient de sortir : l'annoncer ?</h3>{fraiches.map((x) => <div key={x.cles[0]}><button type="button" onClick={() => creerA(x)} data-testid={`une-annoncer-${x.id}`}><b>{x.titre}</b><small>{quoiSortie(x)} · {ilYa(x.at).toLowerCase()}</small></button><button type="button" onClick={() => passer(x)} aria-label={`Ne pas annoncer ${x.titre}`}><IoClose size={18} /></button></div>)}</section>}
          <ol className="une-list">{vus.map((id, i) => { const it = objet(id), im = imageUne(it, une, 360); return (
            <li key={id} className={"une-it" + (dansLesDates(reglageDe(une, id)) ? "" : " dort")} data-testid={`une-it-${id}`}>
              <button type="button" className="une-top" onClick={() => setEcran(id)} data-testid={`une-ouvre-${id}`}><span className="une-th" style={im ? { backgroundImage: `url("${im}")` } : undefined}>{!im && (it.kanji || it.title[0])}</span>
                <span className="une-ti"><b>{it.title}</b><small>{etat(it)}</small></span><IoChevronForward aria-hidden="true" /></button>
              {vus.length > 1 && <span className="une-mv"><button type="button" onClick={() => bouger(ordre.indexOf(id), -1)} disabled={!i} aria-label={`Monter ${it.title}`}><IoArrowUp size={18} /></button><button type="button" onClick={() => bouger(ordre.indexOf(id), 1)} disabled={i === vus.length - 1} aria-label={`Descendre ${it.title}`}><IoArrowDown size={18} /></button></span>}
            </li>); })}</ol>
          <button type="button" className="une-plus" onClick={() => { setQ(""); setEcran("ajout"); }} data-testid="une-ajouter"><IoAdd size={22} /> Ajouter des créations</button>
          <button type="button" className="une-plus deux" onClick={() => creerA()} data-testid="une-ecrire"><IoMegaphoneOutline size={21} /> Écrire une annonce</button>
          <section className="une-g">
            {!dans && seg("Présentation", FORMES, (dernier.current || settings)?.demarrage?.une_forme || (une.forme === "affiche" ? "eventail" : une.forme || ""), (k) => { modele("une", undefined); general({ forme: k && k !== "plein" ? k : undefined }, { une_forme: k === "plein" ? k : "" }); }, "une-forme")}
            {vus.length > 1 && <>
              <label className="une-champ"><span className="une-nom">Temps par écran</span><select value={une.defaut} onChange={(e) => general({ defaut: +e.target.value })} data-testid="une-defaut">{DUREES.map((x) => <option key={x} value={x}>{x} secondes</option>)}</select></label>
              {!["eventail", "affiche"].includes(une.forme) && seg("Passage de l'une à l'autre", PASSAGES, une.passage || "", (k) => general({ passage: k || undefined }), "une-passage")}
              {seg("Ordre", [["", "Le mien"], ["hasard", "Au hasard"]], une.ordre || "", (k) => general({ ordre: k || undefined }), "une-ordre")}
              <p className="une-n">Un tour complet : {mmss(total)}{vus.some((id) => une.slides[id]?.mode === "entier" && une.slides[id]?.yt) ? ", plus les bandes-annonces en entier" : ""}.</p></>}
          </section>
        </>}

        {ecran === "ajout" && <>
          <label className="une-cherche"><IoSearch size={18} aria-hidden="true" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher une création" aria-label="Chercher une création" data-testid="une-cherche" /></label>
          <div className="une-grille">{liste.map((x) => { const on = ordre.includes(x.id); return <button key={x.id} type="button" aria-pressed={on} className={on ? "on" : ""} onClick={() => basculer(x.id)} data-testid={`une-prend-${x.id}`}>
            <span className="une-af" style={x.has_poster ? { backgroundImage: `url("${posterUrl(x.id, x.updated_at, 360)}")` } : undefined}>{!x.has_poster && (x.kanji || x.title[0])}{on && <i><IoCheckmark size={18} /></i>}</span><b>{x.title}</b></button>; })}</div>
          {!liste.length && <p className="une-vide">{all.length ? "Aucune création de ce nom." : "Publie d'abord une création : elle apparaîtra ici."}</p>}
          <button type="button" className="une-fini" onClick={() => setEcran(null)} data-testid="une-ajout-ok">C'est bon{vus.length ? ` · ${vus.length} à la une` : ""}</button>
        </>}

        {an && <AnnonceForm key={an.id} a={an} une={une} all={all} seg={seg} durees={DUREES} poser={(p) => majA(an.id, p)} onRetirer={() => retirerA(an.id)} />}

        {h && <>
          <div className="une-vue" style={img ? { backgroundImage: `url("${img}")` } : undefined}>{!img && <b>{h.kanji || h.title[0]}</b>}{aff && !s.yt && <AfficheVive it={h} kind="une" ajuste="contain" />}</div>
          {seg("Ce qu'on voit", choix, s.yt ? "yt" : aff ? "affiche" : "image", prendre, "une-voir")}
          {!!s.yt && <div className="une-yt">
            <label className="une-champ"><span className="une-nom">Lien YouTube</span><input defaultValue={s.yt === "https://youtu.be/" ? "" : s.yt} placeholder="https://youtu.be/…" onBlur={(e) => { const u = e.target.value.trim(); if (u && !vidOf(u)) { toast.error("Ce lien YouTube n'est pas reconnu"); return; } poser(h.id, { yt: vidOf(u) ? `https://youtu.be/${vidOf(u)}` : "https://youtu.be/" }); }} data-testid={`une-lien-${h.id}`} /></label>
            {seg("Combien", [["extrait", "Un extrait"], ["entier", "En entier"]], s.mode === "entier" ? "entier" : "extrait", (k) => poser(h.id, { mode: k }))}
            {s.mode !== "entier" && <label className="une-champ"><span className="une-nom">À partir de</span><input defaultValue={mmss(s.debut)} placeholder="0:00" onBlur={(e) => poser(h.id, { debut: enSec(e.target.value) || "" })} inputMode="numeric" /></label>}
          </div>}
          <button type="button" className="une-lien" onClick={() => setCompose(true)} data-testid="une-composer"><IoColorWandOutline size={20} /> {h.affiche?.v ? "Retoucher son affiche" : "Composer son affiche"}</button>
          {!(s.yt && s.mode === "entier") && <label className="une-champ"><span className="une-nom">Temps à l'écran</span><select value={s.d || ""} onChange={(e) => poser(h.id, { d: e.target.value ? +e.target.value : "" })} data-testid={`une-d-${h.id}`}><option value="">Comme les autres ({une.defaut} s)</option>{DUREES.map((x) => <option key={x} value={x}>{x} secondes</option>)}</select></label>}
          {seg("Son titre, sous l'écran", [["", "Montré"], ["non", "Caché"]], s.titre || "", (k) => poser(h.id, { titre: k }), "une-titre")}
          {texte("Sa phrase", "phrase", h.tagline || "Une phrase, juste pour la une", 140)}
          {texte("Son bouton", "bouton", "Entrer dans l'univers", 32)}
          <div className="une-deux">{[["du", "À partir du"], ["au", "Jusqu'au"]].map(([k, l]) => <label key={k} className="une-champ"><span className="une-nom">{l}</span><input type="date" value={s[k] || ""} min={k === "au" ? s.du || undefined : undefined} max={k === "du" ? s.au || undefined : undefined} onChange={(e) => poser(h.id, { [k]: e.target.value })} data-testid={`une-${k}`} /></label>)}</div>
          <button type="button" className="une-lien" onClick={() => { onClose(); onOuvrir?.(h); }} data-testid="une-page"><IoOpenOutline size={20} /> Ouvrir la page de l'œuvre</button>
          <button type="button" className="une-lien fin" onClick={() => retirer(h.id)} data-testid="une-retirer"><IoTrashOutline size={20} /> Retirer de la une</button>
        </>}
  </>;
  const affiche_ = <>
    {compose && h && <Suspense fallback={<Attente />}><ComposerAffiche c={h} onClose={() => setCompose(false)} onFait={(a) => { if (a) poser(h.id, { yt: "", mode: "", debut: "", vue: "" }); onFait?.(); }} /></Suspense>}
  </>;
  if (dans) return <><div className="une-p dans" ref={corps} data-testid="une-reglages">{corps_}</div>{createPortal(affiche_, document.body)}</>;
  return createPortal(<>
    <div className="une-r" role="dialog" aria-label="Régler la une" data-testid="une-reglages" onClick={onClose}><aside className="une-p" onClick={(e) => e.stopPropagation()} ref={corps}>{corps_}</aside></div>{affiche_}
  </>, document.body);
}
