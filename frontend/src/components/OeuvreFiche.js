import { Attente } from "@/components/Reponse";
import { playMoment } from "@/lib/sound";
import { lazy, Suspense, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoClose, IoEyeOutline, IoChevronForward, IoJournalOutline, IoDocumentTextOutline, IoImageOutline, IoGlobeOutline, IoShieldCheckmarkOutline, IoMusicalNotesOutline, IoPeopleOutline, IoFilmOutline, IoTimeOutline, IoChatbubbleEllipsesOutline } from "react-icons/io5";
import { confirmer } from "@/components/Engagement";
import { getCreation, getCreationFull, updateCreation, setBrouillon, posterUrl } from "@/lib/api";
import { atelierApi, bootstrapAvecAttente, pickItem } from "@/lib/atelier";
import { manuscritDe, estTexte, naturePasDite, estSerieVideo } from "@/lib/nature";
const relier = () => import("@/lib/oeuvreManuscrit"); // le Manuscrit entier, seulement au moment de relier
import OeuvreEpisodes from "@/components/OeuvreEpisodes";
import { ficheSombre } from "@/lib/ficheTheme";
import { useCouche } from "@/lib/couches";
import { useApp } from "@/context/AppContext";
import { WORLD_STYLES } from "@/components/nexus/world";
import "@/components/editor.css";
import Visage from "@/components/equipe/Visage";
import { EQUIPE } from "@/data/equipe";
import "@/components/oeuvre-fiche.css";
import OeuvreChapitres from "@/components/OeuvreChapitres";
import OeuvreSortie from "@/components/OeuvreSortie";
import { Taches } from "@/components/atelier/nexusos/Taches";
import { tachesDe } from "@/components/atelier/nexusos/oeuvres";
import OeuvreIdentite from "@/components/OeuvreIdentite";
import OeuvreAffiche from "@/components/OeuvreAffiche";
import Box3D from "@/components/nexus/Box3D";
import { fmtOfCreation } from "@/components/nexus/NexusHome";
import { legacyRel } from "@/lib/jaquette";
import { palOf } from "@/lib/shareCard";
import "@/components/nexus/launch.css";
// ses polices, à part : dans la feuille de style, une police bloquée par le navigateur empêchait tout l'Atelier de s'ouvrir (24 déc.)
if (typeof document !== "undefined" && !document.getElementById("nx-polices-fiche")) { const l = document.createElement("link"); l.id = "nx-polices-fiche"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Michroma&family=Lexend:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=swap"; document.head.append(l); }

const ShareCardDialog = lazy(() => import("@/components/nexus/ShareCardDialog"));
const EditorDialog = lazy(() => import("@/components/EditorDialog"));
const ManuscritEmbarque = lazy(() => import("@/components/atelier/ManuscritEmbarque"));
const ObjetEmbarque = lazy(() => import("@/components/atelier/ObjetEmbarque"));

/*
  La page d'une œuvre, faite comme le Manuscrit : la même sur la Station et dans l'Atelier, en plein écran.
  D'abord sa carte. Puis six tuiles dans l'ordre du chemin (Le contenu, L'affiche, L'objet, La vitrine, La sortie, Partager), et le Journal.
  Chaque tuile ouvre un seul écran. Une œuvre écrite vit dans le Manuscrit : c'est lui qui décide du texte, du papier et de l'objet.
  Rei est là : « Rei, je veux changer la classification » et elle t'y emmène.
*/
const OBJ_NOM = { vhs: "cassette", vinyle: "pochette de disque", cd: "CD", bd: "BD", manga: "manga", tableau: "toile" };
const TYPE = { chapters: "Chapitres", episodes: "Série", film: "Film", link: "Film", album: "Album", reader: "Extrait", info: "Fiche" };
const prix = (p) => (Number(p) || 0).toFixed(2).replace(".", ",") + " €";
const acces = (c) => { const a = c.acces || (c.is_paid ? "achat" : "libre"); return a === "libre" ? "Gratuit" : a === "abonnement" ? "Avec l'abonnement" : a === "les_deux" ? `${prix(c.price_eur)} ou abonnement` : prix(c.price_eur); };
// un seul menu, comme avant : chaque tuile ouvre le même éditeur, sur la bonne section (dock en bas : Contenu · Sortie · Objet · Vitrine · Journal)
const SECTION = { content: "content", publish: "publish", objet: "objet", id: "id", journal: "journal", historique: "id", world: "world", themes: "themes", media: "media", credits: "credits", sound: "sound" };
const ECRAN = Object.fromEntries(Object.keys(SECTION).map((k) => [k, { dock: true, section: SECTION[k], hist: k === "historique" }]));
const ecranDe = (k, ancre) => (ECRAN[k] ? { ...ECRAN[k], ancre } : null);

export default function OeuvreFiche({ initial, categories = [], onClose, onSaved, sec, at = null, onManuscrit, nav }) {
  const qc = useQueryClient();
  const [c, setC] = useState(initial);
  const [sub, setSub] = useState(null); // { only, section, titre, ancre, c }
  const [busy, setBusy] = useState(false);
  const [demande, setDemande] = useState(false); // la question avant de créer le manuscrit
  const [tout, setTout] = useState(false); // Rei : tous les réglages
  const [reiOuvert, setReiOuvert] = useState(() => !!at || (typeof window !== "undefined" && window.innerWidth >= 1000)); // dans l'Atelier, ce qu'il reste à faire est toujours ouvert ; sur la Station, au téléphone, une ligne qui s'ouvre
  const [chap, setChap] = useState(false); // le sous-menu des chapitres (une œuvre écrite)
  const [msOuvert, setMsOuvert] = useState(null);
  const [objetOuvert, setObjetOuvert] = useState(false); // l'atelier du livre (l'objet d'une œuvre écrite), par-dessus la page // { id, ch } : le Manuscrit ouvert par-dessus la page
  const [sombre, setSombre] = useState(() => ficheSombre());
  const { sfx } = useApp();
  const majAffiche = () => { setSub((s) => (s && !s.c ? { ...s, c } : s)); /* l'éditeur ouvert garde ce que tu es en train d'écrire */ getCreation(c.id).then((x) => setC((y) => ({ ...y, affiche: x.affiche, has_poster: x.has_poster, updated_at: x.updated_at }))).catch(() => {}); qc.invalidateQueries({ queryKey: ["creations"] }); qc.invalidateQueries({ queryKey: ["creation", c.id] }); }; // l'affiche composée a changé, ou ses films viennent d'arriver
  // un seul système de mouvement : chaque couche sort comme elle est entrée (0,2 s), puis se ferme
  const [sortant, setSortant] = useState("");
  const sortir = (k, fn) => { setSortant(k); setTimeout(() => { setSortant(""); fn(); }, 200); };
  const fermerFiche = () => sortir("fiche", onClose);
  const fermerChap = () => sortir("chap", () => setChap(false));
  const tap = () => { try { sfx?.("select"); } catch (_) { /* rien */ } };
  useEffect(() => { const f = () => setSombre(ficheSombre()); window.addEventListener("nx-fiche-theme", f); return () => window.removeEventListener("nx-fiche-theme", f); }, []);
  // la fiche couvre tout l'écran : le monde de l'œuvre, dessous, cesse d'être peint (ses animations ne coûtent plus rien)
  useEffect(() => { const h = document.documentElement; h.classList.add("of-ouvert"); try { playMoment("fiche_ouvrir"); } catch (_) { /* rien */ } return () => h.classList.remove("of-ouvert"); }, []);
  // les écrans de la page sont demandés d'avance : sur un serveur lent, une case touchée semblait ne rien faire (2 janv. 2027)
  useEffect(() => { const t = setTimeout(() => { import("@/components/EditorDialog").catch(() => {}); if (ms) import("@/components/atelier/ObjetEmbarque").catch(() => {}); }, 900); return () => clearTimeout(t); }, [!!ms]); // eslint-disable-line react-hooks/exhaustive-deps
  const ouvre = (o) => { if (!o) return; tap(); setSub({ ...o, c }); }; // l'écran garde la version du moment où il s'ouvre
  const loc = useLocation(); const p0 = useState(loc.pathname)[0];
  useEffect(() => { if (loc.pathname !== p0) onClose(); }, [loc.pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  const { data: boot } = useQuery({ queryKey: ["atelier"], queryFn: bootstrapAvecAttente, staleTime: Infinity, enabled: !at });
  const items = at ? at.allItems || at.items : boot?.items || [];
  const ms = c ? manuscritDe(items, c.id) : null;
  const texte = estTexte(c); const video = estSerieVideo(c); const aDemander = naturePasDite(c);
  const feuilleton = texte && /pisode/i.test(c?.unit_label || ""); // un feuilleton garde ses « épisodes »
  const mot = feuilleton ? "épisode" : "chapitre";
  const [objQ, setObjQ] = useState(false); // l'objet d'un texte qui n'est pas un livre (une cassette…) : on demande
  const [idt, setIdt] = useState(0); const [aff, setAff] = useState(0); const [edit, setEdit] = useState(0); const [part, setPart] = useState(false); const [retire, setRetire] = useState(false); // l'identité se déplie ; la question avant de retirer
  const [nature, setNature] = useState(false); // la question : feuilleton écrit ou série vidéo ?
  const [eps, setEps] = useState(false); // la liste des épisodes d'une série vidéo
  const n = !c ? 0 : c.launch_type === "episodes" ? (c.episodes || []).length : c.launch_type === "album" ? (c.tracks || []).length : (c.chapters || []).length || c.chapters_count || 0;
  // un seul objet : si l'atelier du livre a un objet que la Station n'a pas encore, on le recopie (une fois)
  useEffect(() => { const j = texte && ms && ["livre", "codex"].includes(fmtOfCreation(c)) ? ms.fields.manuscrit.jaq : null; if (!j || !c?.id) return;
    const norm = (o) => JSON.stringify(Object.keys(o || {}).sort().reduce((a, k) => (o[k] === "" || o[k] == null ? a : { ...a, [k]: o[k] }), {}));
    if (norm(j) !== norm(c.jaquette)) import("@/components/atelier/Manuscrit").then((m) => m.objetVersStation(c.id, j)).then((sv) => sv?.id && setC((x) => ({ ...x, jaquette: sv.jaquette }))).catch(() => {}); }, [ms?.id, ms?.fields?.manuscrit?.jaq, c?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const recharge = async () => { try { setC(await getCreation(c.id)); } catch (_) { /* rien */ } qc.invalidateQueries({ queryKey: ["creations"] }); onSaved?.(); };
  // ouverte avec une section précise (« Modifier l'ambiance » depuis la fiche du monde…) : l'écran qui la contient
  useEffect(() => { if (sec === "nature") { if (naturePasDite(initial)) setNature(true); else if (estSerieVideo(initial)) setEps(true); } else if (sec === "id") setIdt(1); else if (sec === "affiche") setAff(1); else if (sec && sec !== "date") ouvre(ecranDe(sec)); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const atLike = at || { createItem: (b) => atelierApi.createItem(b), saveItem: (it) => atelierApi.updateItem(it.id, pickItem(it)) };
  // un manuscrit à créer : une fois, et jamais en double (on revérifie ce qui existe vraiment avant)
  const creeManuscrit = async () => {
    setDemande(false); setBusy(true);
    try {
      const frais = at ? items : (await qc.fetchQuery({ queryKey: ["atelier"], queryFn: bootstrapAvecAttente, staleTime: 0 }))?.items || [];
      const deja = manuscritDe(frais, c.id);
      const m = deja || (n ? await (await relier()).manuscritDepuisStation(atLike, c) : await (await relier()).creerManuscrit(atLike, { title: c.title, creation_id: c.id }));
      qc.invalidateQueries({ queryKey: ["atelier"] });
      setChap(true);
    } catch (_) { toast.error("Le Manuscrit ne s'ouvre pas pour l'instant"); }
    setBusy(false);
  };
  // la réponse à « feuilleton écrit ou série vidéo ? » : gardée, on ne la redemande plus
  const choisirFeuilleton = async () => {
    if (busy) return; setBusy(true);
    try { const frais = at ? items : (await qc.fetchQuery({ queryKey: ["atelier"], queryFn: bootstrapAvecAttente, staleTime: 0 }))?.items || [];
      if (!manuscritDe(frais, c.id)) await (await relier()).manuscritDepuisStation(atLike, c, null, { feuilleton: true });
      qc.invalidateQueries({ queryKey: ["atelier"] }); await recharge(); setNature(false); setChap(true);
      toast.success("C'est un feuilleton : ses épisodes sont dans le Manuscrit"); }
    catch (_) { toast.error("Le passage n'a pas pu se faire : rien n'a changé, réessaie"); }
    setBusy(false);
  };
  const enLivre = async () => {
    if (busy) return; setBusy(true);
    try { const full = await getCreationFull(c.id); const j = { ...(full.jaquette || {}) }; if (j.format && !["livre", "codex"].includes(j.format)) delete j.format;
      await updateCreation(c.id, { ...full, object_format: "livre", jaquette: j }, true); await recharge(); setObjQ(false); setObjetOuvert(true); }
    catch (_) { toast.error("Ça n'a pas pu être enregistré"); }
    setBusy(false);
  };
  const choisirVideo = async () => {
    if (busy) return; setBusy(true);
    try { const full = await getCreationFull(c.id); await updateCreation(c.id, { ...full, serie_video: true }, true); await recharge(); setNature(false); setEps(true); }
    catch (_) { toast.error("Ça n'a pas pu être enregistré"); }
    setBusy(false);
  };
  const ouvrirManuscrit = () => { tap(); if (ms) return setChap(true); if (n) return setDemande(true); creeManuscrit(); };
  const ecrire = (ch = null) => { tap(); if (ms) { setMsOuvert({ id: ms.id, ch }); setChap(false); } };
  // un nouveau chapitre, ajouté au bout du manuscrit, et on l'ouvre tout de suite
  const nouveauChapitre = async () => {
    if (!ms || busy) return; setBusy(true);
    try {
      const M = ms.fields.manuscrit; const nb = (M.plan || []).filter((x) => x.type === "chapter").length + 1;
      const sc = await atLike.createItem({ kind: "scene", title: "Scène 1", content: "<p></p>", universe_id: ms.universe_id || null, fields: { ms: ms.id } });
      const node = { id: Math.random().toString(36).slice(2, 10), type: "chapter", title: `${mot === "épisode" ? "Épisode" : "Chapitre"} ${nb}` };
      await atLike.saveItem({ ...ms, fields: { ...ms.fields, manuscrit: { ...M, plan: [...(M.plan || []), node, { id: sc.id, type: "scene", title: "Scène 1", status: "idee" }] } } });
      await qc.invalidateQueries({ queryKey: ["atelier"] });
      setMsOuvert({ id: ms.id, ch: node.id }); setChap(false);
    } catch (_) { toast.error("Impossible d'ajouter un chapitre pour l'instant"); }
    setBusy(false);
  };
  // la règle de la Station : rien ne sort sans dire à partir de quel âge
  const classer = () => { if (c.rating) return true; toast("Dis d'abord à partir de quel âge"); ouvre(ecranDe("credits", "rl-classif")); return false; };
  // le même menu que le bouton Partager de l'œuvre ; un brouillon n'a rien à montrer, son lien serait mort
  const partager = () => { tap(); if (c.brouillon) { toast("C'est encore un brouillon : sors l'œuvre, puis partage-la"); return; } setPart(true); };
  const connaitre = () => { onClose(); window.dispatchEvent(new CustomEvent("nx-etape", { detail: { g: "publier", etape: "c:" + c.id } })); };
  const enLigne = async (v) => {
    if (busy || (v && !classer())) return; const poser = () => setBrouillon(c.id, !v, true); if (v && !(await confirmer({ id: c.id, titre: c.title, faire: poser }))) return; setBusy(true);
    try { if (!v) await poser(); setRetire(false); setC((x) => ({ ...x, brouillon: !v, coming_soon: false, sort_le: "" })); qc.invalidateQueries({ queryKey: ["creations"] }); onSaved?.(); if (!v) toast.success("L'œuvre n'est plus sur ta Station"); }
    catch (_) { toast.error("Impossible pour l'instant"); }
    setBusy(false);
  };
  // Rei t'emmène : une destination = un écran (et parfois l'endroit précis dans l'écran)
  const aller = (k, anc) => (k === "affiche" ? (tap(), setSub(null), setAff((x) => x + 1)) : k === "id" ? (tap(), setIdt((x) => x + 1)) : k === "manuscrit" ? ouvrirManuscrit() : k === "nature" ? setNature(true) : ouvre(ecranDe(k, anc)));
  // le fil d'Ariane : le geste retour du téléphone ferme la couche du dessus, jamais toute la page
  useCouche(true, () => fermerFiche());
  useCouche(chap, () => fermerChap());
  useCouche(demande, () => setDemande(false));
  useCouche(nature, () => setNature(false));
  useCouche(retire, () => setRetire(false));
  useCouche(part, () => setPart(false));
  useCouche(objQ, () => setObjQ(false));
  useCouche(eps, () => sortir("eps", () => setEps(false)));
  useCouche(!!msOuvert, () => { setMsOuvert(null); setChap(true); });
  // un rechargement te remet au même endroit (sur la Station)
  useEffect(() => { try { sessionStorage.setItem("nx-fiche", JSON.stringify({ cid: c?.id, at: !!at, path: loc.pathname, chap, ms: msOuvert, sub: sub ? { section: sub.section, hist: !!sub.hist } : null })); } catch (_) { /* rien */ } }, [chap, msOuvert, sub]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { try { sessionStorage.removeItem("nx-fiche"); } catch (_) { /* rien */ } }, []);
  useEffect(() => { try { const r = JSON.parse(sessionStorage.getItem("nx-fiche-reprise") || "null"); sessionStorage.removeItem("nx-fiche-reprise"); if (!r || r.cid !== c?.id) return; if (r.ms) setMsOuvert(r.ms); else if (r.chap) setChap(true); else if (r.sub) ouvre(ecranDe(r.sub.hist ? "historique" : r.sub.section)); } catch (_) { /* rien */ } }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!c) return null;
  const cachee = !!(c.brouillon || c.coming_soon); // pas encore sortie : un brouillon, ou seulement annoncée
  const contenu = texte ? (ms ? `${n} ${mot}${n > 1 ? "s" : ""} en ligne · le texte est dans le Manuscrit` : n ? `${n} ${mot}${n > 1 ? "s" : ""} en ligne, écrits sur la Station` : "Le texte s'écrit dans le Manuscrit")
    : c.launch_type === "episodes" ? `${n} épisode${n > 1 ? "s" : ""}` : c.launch_type === "album" ? `${n} titre${n > 1 ? "s" : ""}` : c.launch_type === "chapters" ? `${n} chapitre${n > 1 ? "s" : ""} de planches` : c.launch_type === "film" ? (c.film_url || c.has_film ? "Le film est là" : "Le film à ajouter") : c.launch_type === "reader" ? "Un extrait à lire" : "Une présentation";
  const sortie = c.coming_soon ? `Bientôt${c.release_month ? " · " + c.release_month + " " + (c.release_year || "") : ""}` : acces(c);
  const objet = (texte && ms && ["livre", "codex"].includes(fmtOfCreation(c))) ? (ms.fields.manuscrit.jaq?.format === "codex" ? "Codex · pages de verre" : ms.fields.manuscrit.jaq?.reliure && ms.fields.manuscrit.jaq.reliure !== "aucune" ? "Livre relié" : "Livre à jaquette") : c.object_format ? { livre: "Livre", vhs: "Cassette VHS", vinyle: "Vinyle", codex: "Codex", manga: "Manga" }[c.object_format] || c.object_format : "Choisi selon l'œuvre";
  const monde = c.world_style ? `Monde : ${WORLD_STYLES[c.world_style] || "ton thème"}` : "Monde automatique (selon le type)";
  const img = c.has_poster || c.poster ? posterUrl(c.id, c.updated_at, 600) : "";
  // le vrai objet, celui que tes visiteurs voient : pour une œuvre écrite, celui de l'atelier du livre (Manuscrit)
  // l'objet que voient tes visiteurs ; l'atelier du livre n'en est le maître que si c'est un livre ou un codex
  const objVisiteur = fmtOfCreation(c);
  const livreish = ["livre", "codex"].includes(objVisiteur);
  const Mj = texte && ms && livreish ? ms.fields.manuscrit : null;
  const objCover = (Mj && Mj.cover) || img;
  const objet3d = Mj ? { id: "ms:" + ms.id, title: c.title, sub: Mj.sub || c.tagline || "", author: Mj.author || "", room: "atelier", roomLabel: "Manuscrit", mine: true, kind: (Mj.genre || "Roman").toUpperCase(), house: (c.univers || "STATION NEXUS").toUpperCase(), format: Mj.jaq?.format === "codex" ? "codex" : "livre", spine: Mj.jaq || { format: "livre", reliure: "toile", color: "#2f4a3a", ink: "#e9dcc0", embl: "lettre" }, words: 60000, cote: "SN" }
    : { id: c.id, title: c.title, sub: c.tagline || "", format: ["livre", "codex", "vhs", "vinyle", "cd", "bd", "manga"].includes(objVisiteur) ? objVisiteur : "livre", spine: legacyRel(c.jaquette) || {}, emblem: c.kanji || "核", house: (c.univers || "STATION NEXUS").toUpperCase(), cote: "SN" };
  const R = EQUIPE.rei;
  // le sommaire de la tuile Contenu : les vrais titres (chapitres du Manuscrit, épisodes, pistes), allumés quand ils sont en ligne
  const som = texte && ms ? (ms.fields.manuscrit.plan || []).filter((x) => x.type === "chapter").map((x) => ({ t: x.title || "Chapitre", on: !!x.published && !(c.chapters || []).find((u) => u.id === x.published.chapter_id)?.masque }))
    : ((c.launch_type === "episodes" ? c.episodes : c.launch_type === "album" ? c.tracks : c.chapters) || []).map((x) => ({ t: x?.title || "Sans titre", on: true }));
  // ses données : un numéro de série et un code-barres tirés de son identifiant (toujours les mêmes pour elle)
  const h = [...String(c.id)].reduce((x, ch) => (x * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const serie = String(100 + (h % 900));
  const barres = [...Array(22)].map((_, i) => `${((h >> (i % 24)) & 1) ? 3 : 1}px`).reduce((acc, w, i) => { const x = acc.x + parseInt(w, 10) + 2; acc.l.push(`currentColor ${acc.x}px ${acc.x + parseInt(w, 10)}px, transparent ${acc.x + parseInt(w, 10)}px ${x}px`); acc.x = x; return acc; }, { x: 0, l: [] }).l.join(",");
  // ce qui manque pour une fiche complète, dans l'ordre du chemin
  const oeuvre = at ? (at.items || []).find((i) => i.fields?.oeuvre && i.fields?.creation_id === c.id) : null; const aFaire = at ? tachesDe(at, c.title, [oeuvre?.id, ms?.id]) : [];
  const manque = [
    !aDemander && !n && ["chapters", "episodes", "album"].includes(c.launch_type) && { I: IoDocumentTextOutline, t: `Y mettre ${c.launch_type === "album" ? "le premier titre" : c.launch_type === "episodes" || feuilleton ? "le premier épisode" : "le premier chapitre"}`, s: "De quoi la lire, la voir ou l'écouter", k: texte ? "manuscrit" : "content" },
    c.launch_type === "film" && !c.film_url && !c.has_film && { I: IoFilmOutline, t: "Ajouter le film", s: "Un lien, ou le fichier", k: "content" },
    !c.has_poster && !c.poster && { I: IoImageOutline, t: "Lui faire une affiche", s: "La créer ici, ou mettre une image", k: "affiche" },
    aDemander && { I: IoDocumentTextOutline, t: "Feuilleton écrit ou série vidéo ?", s: "Dis-le une fois, je range l'œuvre au bon endroit", k: "nature" },
    !c.tagline && { I: IoImageOutline, t: "Écrire une accroche", s: "La phrase qui donne envie, sous le titre", k: "id" },
    !c.rating && { I: IoShieldCheckmarkOutline, t: "Classer l'œuvre", s: "À partir de quel âge on peut la voir", k: "credits", a: "rl-classif" },
  ].filter(Boolean);
  const DEST = [
    texte && !ms && n > 0 && { I: IoDocumentTextOutline, t: `Ramener les ${n} ${feuilleton ? "épisodes" : "chapitres"} dans le Manuscrit`, s: "Ensuite tu écris et publies de là-bas", k: "manuscrit" },
    { I: IoImageOutline, t: "L'affiche", k: "affiche" },
    { I: IoDocumentTextOutline, t: "Le titre, l'accroche, le résumé", k: "id" },
    { I: IoGlobeOutline, t: "Le monde de la fiche", k: "world" },
    { I: IoShieldCheckmarkOutline, t: "La classification", k: "credits", a: "rl-classif" },
    { I: IoMusicalNotesOutline, t: "La musique", k: "sound" },
    { I: IoPeopleOutline, t: "Les crédits et la licence", k: "credits" },
    { I: IoFilmOutline, t: "Les images et les vidéos", k: "media" },
    { I: IoJournalOutline, t: "Le journal de bord", k: "journal" },
    { I: IoTimeOutline, t: "L'historique : revenir en arrière", k: "historique" },
  ].filter(Boolean);
  const liste = tout ? DEST : manque;
  const phrase = manque.length ? (cachee ? (manque.length > 1 ? `Encore ${manque.length} choses avant de montrer l'œuvre.` : "Encore une chose avant de montrer l'œuvre.") : manque.length > 1 ? `${manque.length} choses à compléter.` : "Une chose à compléter.")
    : aFaire.length ? (aFaire.length > 1 ? `Il te reste ${aFaire.length} choses à faire.` : "Il te reste une chose à faire.") : cachee ? "L'œuvre est prête." : "Tout est en place.";
  // dans un écran ouvert, Rei reste là (le « … ») : on passe d'un réglage à l'autre sans revenir
  const allerDepuis = DEST.filter((d) => d.k !== "manuscrit").map((d) => [d.t, () => aller(d.k, d.a)]);

  const page = (
    <div className={"of" + (sombre ? "" : " of-clair") + (sortant === "fiche" ? " sort" : "")} role="dialog" aria-label={`L'œuvre ${c.title}`} data-testid="oeuvre-fiche" style={{ "--of-acc": c.accent || "#e2453a" }}>
      <span className="of-grain" aria-hidden="true" />
      <header className="of-top">
        <button type="button" className="of-ico" onClick={fermerFiche} aria-label="Fermer" data-testid="fiche-close"><IoClose size={20} /></button>
        <b>{c.title || "Sans titre"}</b>
        <button type="button" className="of-ico" onClick={() => { onClose(); nav?.(`/oeuvre/${c.id}`); }} aria-label="Voir sur la Station" title="Voir sur la Station"><IoEyeOutline size={18} /></button>
      </header>
      <div className="of-corps">
        <div className="of-haut">
        {/* la carte de l'œuvre : l'affiche dans ses crochets, le titre, et ses données (N°, chapitres, âge, code-barres) */}
        <section className="of-carte" data-testid="fiche-carte">
          <span className="of-fond" style={{ backgroundImage: `url(${img})` }} />
          <OeuvreAffiche viens={aff} ouvre={edit} c={c} img={img} sfx={sfx} onAffiche={majAffiche} onSaved={(sv) => { if (sv?.id) setC((x) => ({ ...x, ...sv })); qc.invalidateQueries({ queryKey: ["creations"] }); onSaved?.(); }} />
          <div className="of-id">
            <p className="of-k">{[texte ? "Livre" : TYPE[c.launch_type] || "Œuvre", c.univers].filter(Boolean).join(" · ")}</p>
            <h1>{c.title || "Sans titre"}</h1>
            {c.tagline ? <p className="of-tag">{c.tagline}</p> : <p className="of-tag vide">Une phrase pour donner envie…</p>}
            <div className="of-data" aria-label="Données de l'œuvre">
              <span><small>N°</small>{serie}</span>
              {n > 0 && <span><small>{c.launch_type === "episodes" ? "EP" : c.launch_type === "album" ? "PIST" : "CH"}</small>{String(n).padStart(2, "0")}</span>}
              <span><small>ÂGE</small>{c.rating ? (c.rating === "tp" ? "TP" : `${c.rating}+`) : "—"}</span>
              <i className="of-bar" aria-hidden="true" style={{ "--bc": barres }} />
            </div>
            <button type="button" role="switch" aria-checked={!cachee} className={"of-pub" + (cachee ? "" : " on")} onClick={() => { tap(); if (cachee) enLigne(true); else setRetire(true); }} disabled={busy} data-testid="fiche-brouillon">
              <span className="sw" aria-hidden="true"><i /></span>
              <span className="tx"><b>{c.brouillon ? "Brouillon" : cachee ? "Bientôt" : "Sur ma Station"}</b><small>{c.brouillon ? "Toi seul vois cette œuvre" : cachee ? "Annoncée, pas encore ouverte" : "Tout le monde voit cette œuvre"}</small></span>
              <span className="act">{busy ? "…" : cachee ? "Publier" : "Retirer"}</span>
            </button>
            <OeuvreSortie c={c} ouvert={sec === "date"} at={at} taches={aFaire} onSortie={(r) => { setC((x) => ({ ...x, ...r })); onSaved?.(); }} connaitre={at ? connaitre : null} />
          </div>
        </section>
        <OeuvreIdentite viens={idt} c={c} sfx={sfx} onSaved={(saved) => { if (saved?.id) setC((x) => ({ ...x, ...saved })); qc.invalidateQueries({ queryKey: ["creations"] }); onSaved?.(); }} />

        {/* Rei à son poste (comme Sayuri dans la tour) : sa console, ses voyants, ce qui manque ; repliée sur téléphone */}
        <section className={"of-rei" + (reiOuvert ? " open" : "")} data-testid="fiche-rei" style={{ "--eq": R.couleur }}>
          <header className="of-rei-h"><span>Rei Kurogane</span><i className={"of-led" + (manque.length ? " att" : " ok")} /><i className="of-led" /><i className="of-led" /></header>
          <button type="button" className="of-rei-f" onClick={() => setReiOuvert((v) => !v)} aria-expanded={reiOuvert} aria-label="Ouvrir le poste de Rei" data-testid="fiche-rei-face"><Visage who="rei" expr={manque.length ? "neutre" : "heureuse"} /><i className="of-gr" aria-hidden="true" /></button>
          <div className="of-rei-d">
            <button type="button" className="of-rei-p" onClick={() => setReiOuvert((v) => !v)} aria-expanded={reiOuvert} data-testid="fiche-rei-phrase">{phrase}<IoChevronForward className="ch" size={16} /></button>
            {reiOuvert && <>
              <ol className="of-rei-l">
                {liste.map((x, i) => (
                  <li key={x.t} style={{ "--i": i }}><button type="button" onClick={() => aller(x.k, x.a)} data-testid={`rei-${x.k}${x.a ? "-" + x.a : ""}`}>
                    <span className="nn">{String(i + 1).padStart(2, "0")}</span><x.I size={18} /><span><b>{x.t}</b>{x.s && <small>{x.s}</small>}</span><IoChevronForward size={16} />
                  </button></li>))}
              </ol>
              <button type="button" className="of-rei-tout" onClick={() => setTout((v) => !v)} data-testid="fiche-rei-tout"><IoChatbubbleEllipsesOutline /> {tout ? "Fermer les réglages" : "Tous les réglages"}</button>
              {at && <Taches L={aFaire} at={at} lien={{ item_id: (oeuvre || ms)?.id || null, universe_id: (oeuvre || ms)?.universe_id || null, group: String(c.title || "").slice(0, 80) }} />}
            </>}
          </div>
        </section>
        </div>

        {/* le chemin : six tuiles, dans l'ordre choisi par Brichel (28 déc.) : créer, illustrer, forger, exposer, publier, envoyer */}
        <div className="of-tuiles">
          <button type="button" className="of-t" onClick={texte ? ouvrirManuscrit : aDemander ? () => { tap(); setNature(true); } : video ? () => { tap(); setEps(true); } : () => ouvre(ECRAN.content)} disabled={busy} data-testid="fiche-contenu">
            <span className="of-vis v-som" aria-hidden="true"><span className="of-som"><small>{texte ? "SOMMAIRE" : c.launch_type === "episodes" ? "ÉPISODES" : c.launch_type === "album" ? "PISTES" : "CONTENU"}<em>{String(n).padStart(2, "0")}</em></small>{som.length ? som.slice(0, som.length > 4 ? 2 : 3).map((x, i) => <span key={i} className={"r" + (x.on ? " on" : "")}><b>{String(i + 1).padStart(2, "0")}</b><i>{x.t}</i><u /></span>) : <span className="r vide"><i>{texte ? "Écris le chapitre 1" : "Ajoute la première pièce"}</i></span>}{som.length > 3 && <span className="r plus">+ {som.length - (som.length > 4 ? 2 : 3)}</span>}</span></span>
            <span className="of-n">01 · CRÉER</span><b>Le contenu</b><small>{contenu}</small>
            <em>{texte ? "Les chapitres" : "Ouvrir"} <IoChevronForward /></em>
          </button>
          <button type="button" className="of-t" onClick={() => { tap(); setEdit((x) => x + 1); }} data-testid="fiche-tuile-affiche">
            <span className="of-vis v-aff" aria-hidden="true">{img ? <span className="of-vaf" style={{ backgroundImage: `url(${img})` }} /> : <span className="of-vaf vide"><IoImageOutline size={26} /></span>}</span>
            <span className="of-n">02 · ILLUSTRER</span><b>L'affiche</b><small>{c.affiche?.v ? "Créée ici" : img ? "Ton image" : "Pas encore d'affiche"}</small>
            <em>{c.affiche?.v ? "Retoucher" : "Créer"} <IoChevronForward /></em>
          </button>
          <button type="button" className="of-t" onClick={(texte && ms) ? () => { tap(); if (livreish) setObjetOuvert(true); else setObjQ(true); } : () => ouvre(ECRAN.objet)} data-testid="fiche-objet">
            <span className="of-vis v-obj" aria-hidden="true"><span className="of-b3 nx-ov-obj" style={{ "--rx": "-6deg", "--ry": "-26deg" }}><Box3D b={objet3d} cover={objCover} /></span></span>
            <span className="of-n">03 · FORGER</span><b>L'objet</b><small>{objet}</small>
            <em>Habiller <IoChevronForward /></em>
          </button>
          <button type="button" className="of-t" onClick={() => ouvre(ecranDe("world"))} data-testid="fiche-vitrine">
            <span className="of-vis v-vitrine" aria-hidden="true"><span className="of-vt"><span className="of-vt-s" style={{ backgroundImage: `url(${c.bg_image || img})` }} /><span className="of-vt-h">{(c.bg_image || !img) && <b>{c.title}</b>}<i /><i /></span><i className="of-cr tl" /><i className="of-cr br" /></span></span>
            <span className="of-n">04 · EXPOSER</span><b>La vitrine</b><small>{monde}</small>
            <em>Régler <IoChevronForward /></em>
          </button>
          <button type="button" className="of-t" onClick={() => ouvre(ECRAN.publish)} data-testid="fiche-sortie">
            <span className="of-vis v-statut" aria-hidden="true"><span className={"of-statut " + (c.brouillon ? "off" : c.coming_soon ? "bientot" : "on")}><small>STATUT</small><b>{c.brouillon ? "Brouillon" : c.coming_soon ? "Bientôt" : "En ligne"}</b><span className="sig">{[...Array(8)].map((_, i) => <i key={i} />)}</span><em>{c.coming_soon && c.release_month ? `${c.release_month} ${c.release_year || ""}` : acces(c)}</em></span></span>
            <span className="of-n">05 · PUBLIER</span><b>La sortie</b><small>{sortie}</small>
            <em>Régler <IoChevronForward /></em>
          </button>
          <button type="button" className="of-t" onClick={partager} data-testid="fiche-partager">
            <span className="of-vis v-part" aria-hidden="true">{["story", "post", "carre"].map((k) => <span key={k} className={"of-vp " + k} style={img ? { backgroundImage: `url(${img})` } : undefined} />)}</span>
            <span className="of-n">06 · ENVOYER</span><b>Partager</b><small>{c.brouillon ? "Quand l'œuvre sera sortie" : "Story, post, message ou lien"}</small>
            <em>Partager <IoChevronForward /></em>
          </button>
        </div>
        <button type="button" className="of-jr" onClick={() => ouvre(ECRAN.journal)} data-testid="fiche-journal"><IoJournalOutline size={20} /><span><b>Le journal de bord</b><small>En parallèle : il devient le making of de sa fiche</small></span><IoChevronForward /></button>
      </div>

      {/* la question avant de ramener des chapitres dans le Manuscrit */}
      {demande && <div className="of-voile" onClick={() => setDemande(false)}>
        <div className="of-q" role="alertdialog" aria-label="Ramener dans le Manuscrit" onClick={(e) => e.stopPropagation()} data-testid="fiche-demande">
          <b>Ramener les {n} {feuilleton ? "épisodes" : "chapitres"} dans le Manuscrit ?</b>
          <p>{feuilleton ? "Ils y deviennent les chapitres d'un manuscrit (la liste garde le nom « Épisodes »), avec leur mise en forme et leurs images." : "Ils y deviennent un manuscrit, avec leur mise en forme et leurs images."} Sur ta Station rien ne bouge : tes lecteurs voient la même chose. Ensuite, tu écris et tu publies depuis le Manuscrit.</p>
          <div><button type="button" className="of-oui" onClick={creeManuscrit} data-testid="fiche-demande-oui">Les ramener</button><button type="button" className="of-non" onClick={() => setDemande(false)}>Pas maintenant</button></div>
        </div>
      </div>}

      {/* le sous-menu du contenu : tes chapitres, et tu vas pile où tu veux */}
      {objQ && <div className="of-voile" onClick={() => setObjQ(false)}>
        <div className="of-q of-nat" role="alertdialog" aria-label="L'objet" onClick={(e) => e.stopPropagation()} data-testid="fiche-objet-q">
          <b>Tes visiteurs voient une {OBJ_NOM[objVisiteur] || "autre forme"}</b>
          <p>« {c.title} » s'écrit dans le Manuscrit, mais son objet sur ta Station est une {OBJ_NOM[objVisiteur] || "autre forme"}. Tu la gardes, ou tu en fais un livre ?</p>
          <button type="button" className="of-natc" onClick={() => { setObjQ(false); ouvre(ECRAN.objet); }} data-testid="objet-garder"><b>Garder la {OBJ_NOM[objVisiteur] || "forme actuelle"}</b><small>Tu l'habilles comme avant : sa jaquette, ses couleurs. Le Manuscrit ne la remplace jamais.</small></button>
          <button type="button" className="of-natc" onClick={enLivre} disabled={busy} data-testid="objet-livre"><b>En faire un livre</b><small>L'objet devient un livre, habillé dans l'atelier du livre (reliure, couverture, papier ou codex). Tes visiteurs verront ce livre.</small></button>
          <div><button type="button" className="of-non" onClick={() => setObjQ(false)}>Plus tard</button></div>
        </div>
      </div>}
      {part && <Suspense fallback={<Attente />}><ShareCardDialog item={c} poster={c.has_poster ? posterUrl(c.id, c.updated_at, 640) : null} pal={palOf(c)} catLabel="" onClose={() => setPart(false)} /></Suspense>}
      {retire && <div className="of-voile" onClick={() => setRetire(false)}><div className="of-q" role="alertdialog" aria-label="Retirer cette œuvre" onClick={(e) => e.stopPropagation()} data-testid="fiche-retirer">
        <b>Retirer cette œuvre&nbsp;?</b><p>« {c.title} » ne sera plus visible sur ta Station. Rien n'est effacé : tu peux remettre l'œuvre quand tu veux.</p>
        <div><button type="button" className="of-oui" onClick={() => enLigne(false)} disabled={busy} data-testid="fiche-retirer-oui">Retirer l'œuvre</button><button type="button" className="of-non" onClick={() => setRetire(false)}>Annuler</button></div></div></div>}
      {nature && <div className="of-voile" onClick={() => setNature(false)}>
        <div className="of-q of-nat" role="alertdialog" aria-label="Ce que c'est" onClick={(e) => e.stopPropagation()} data-testid="fiche-nature">
          <b>« {c.title} », c'est…</b>
          <p>{n ? `${n > 1 ? `Tes ${n} épisodes n'ont` : "Ton épisode n'a"} pas de lien vidéo.` : "Elle n'a pas encore d'épisode."} Dis-moi ce que c'est, une fois : je range l'œuvre au bon endroit.</p>
          <button type="button" className="of-natc" onClick={choisirFeuilleton} disabled={busy} data-testid="nature-feuilleton"><b>Un feuilleton écrit</b><small>Des épisodes qu'on lit. Ils passent dans le Manuscrit : tu écris, tu publies épisode par épisode. Sur ta Station, rien ne change pour tes lecteurs : l'ambiance et l'objet restent figés tels qu'ils sont (tu pourras les remettre en automatique dans La vitrine et L'objet).</small></button>
          <button type="button" className="of-natc" onClick={choisirVideo} disabled={busy} data-testid="nature-video"><b>Une série vidéo</b><small>Des épisodes qu'on regarde. Chacun a son lien (YouTube, Vimeo…) : tu les ajoutes dans la liste.</small></button>
          <div><button type="button" className="of-non" onClick={() => setNature(false)}>Plus tard</button></div>
        </div>
      </div>}
      {eps && <OeuvreEpisodes c={c} sortant={sortant === "eps"} fermer={() => sortir("eps", () => setEps(false))} sfx={sfx} changerType={() => { setEps(false); ouvre(ecranDe("content")); }} change={async () => { await recharge(); }} />}
      {chap && ms && <OeuvreChapitres c={c} ms={ms} mot={mot} typeLabel={feuilleton ? "Feuilleton écrit" : "Livre en chapitres"} changerType={() => { setChap(false); ouvre(ecranDe("content")); }} items={items} at={atLike} sortant={sortant === "chap"} fermer={fermerChap} ecrire={(id) => ecrire(id)} nouveau={nouveauChapitre} busyNouveau={busy}
        toutMs={() => ecrire()} versEnLigne={() => { setChap(false); ouvre(ecranDe("content")); }} sfx={sfx} change={async () => { await qc.invalidateQueries({ queryKey: ["atelier"] }); if (at?.refresh) await at.refresh(); await recharge(); }} />}
      {msOuvert && <Suspense fallback={<Attente />}><ManuscritEmbarque msId={msOuvert.id} ch={msOuvert.ch} hote={!at} onClose={() => { setMsOuvert(null); setChap(true); qc.invalidateQueries({ queryKey: ["atelier"] }); recharge(); }} /></Suspense>}
      {objetOuvert && ms && <Suspense fallback={<Attente />}><ObjetEmbarque msId={ms.id} onClose={() => { setObjetOuvert(false); qc.invalidateQueries({ queryKey: ["atelier"] }); }} /></Suspense>}
      {sub && <Suspense fallback={<Attente />}><EditorDialog onAffiche={majAffiche} objetLivre={texte && ms && livreish ? () => setObjetOuvert(true) : null} listeEpisodes={video || aDemander ? () => { setSub(null); recharge(); if (video) setEps(true); else setNature(true); } : null} enFeuilleton={() => { setSub(null); choisirFeuilleton(); }} key={`${sub.section || ""}|${sub.ancre || ""}|${sub.hist ? "h" : ""}`} open initial={sub.c || c} categories={categories} dock section={sub.section} ancre={sub.ancre} histoire={!!sub.hist} aller={allerDepuis} onClose={() => { setSub(null); recharge(); }} onSaved={() => recharge()} /></Suspense>}
    </div>
  );
  // dans l'Atelier, la page vit dans sa racine : le Manuscrit et le lecteur (qui s'y ouvrent) passent bien par-dessus
  return createPortal(page, (at && document.querySelector(".at-root")) || document.body);
}
