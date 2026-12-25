import { lent, eco } from "@/lib/eco";
import { setReglagesQuetes } from "@/components/equipe/memoire";
import { getTour } from "@/lib/api";
import { ICI } from "@/lib/station";
import { mem as memV, memSave as memSaveV } from "@/components/equipe/memoire";
import { TYPES_QUETE } from "@/lib/questTypes";
import { noterMission } from "@/lib/missions";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api, getSettings, listCreations } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import Dialogue from "@/components/equipe/Dialogue";
import Visage from "@/components/equipe/Visage";
import { useQuest, mem } from "@/components/equipe/memoire";
import { EQUIPE } from "@/data/equipe";
import { INES_VISITEUR, INES_CREATEUR } from "@/data/equipe/ines";
import { MINA_VISION } from "@/data/equipe/minaVision";
import CHANGELOG from "@/data/changelog.json";
import "@/components/equipe/equipe.css";
import Gens, { useGlisse } from "@/components/compagnie/Gens";
import { Tete } from "@/components/compagnie/Discussion";
import { cp, ouvrirDiscussion, useAvant, useCp } from "@/components/compagnie/etat";

// L'Équipe Nexus dans la Station, à la place de Bunny : la même icône en bas à droite ; on la touche, elle parle.
// Inès, la conservatrice, accueille partout dans la Station ; ce qu'elle dit dépend de qui écoute
// (le créateur de la Station, ou un visiteur : jamais de reproche ni de conseil de gestion à un visiteur).
const HIDE = ["/a-propos", "/salon", "/atelier", "/marketplace", "/essai", "/beta/", "/tour", "/voyage", "/legal"]; // au terminal du Voyage, Inès tient déjà le guichet
const whoOf = (p) => (p.startsWith("/a-propos") ? "mina" : "ines"); // Inès accueille sur toute la Station ; Mina explique la vision (À propos)

// Paramètres › Équipe : « Elles parlent d'elles-mêmes ». Coupé, la bulle ne s'ouvre plus seule (bonjour, annonces) ; le bouton marche toujours.
export const parleSeule = () => { try { return localStorage.getItem("sx_eq_auto") !== "off"; } catch (_) { return true; } };
function avecAnnonce(s, d) {
  const opt = { me: d.appel || "J'ai quelque chose à ⟨te¦vous⟩ dire.", elle: true, go: "annonce" };
  const nodes = { ...s.nodes, annonce: { expr: "sourire", say: d.text, choices: [...(d.cta ? [{ me: d.cta.label, act: "cta", go: null }] : []), { me: d.cta ? "Plus tard." : "Merci.", go: null }] } };
  // la première réplique à réponses (en suivant les « next » simples depuis l'accueil) reçoit l'annonce en tête
  ["bonjour", "sortie", "menu"].forEach((k) => { const n = nodes[k]; if (n && n.choices) { const ch = n.choices; nodes[k] = { ...n, choices: typeof ch === "function" ? (c) => [opt, ...(ch(c) || [])] : [opt, ...ch] }; } });
  return { ...s, nodes };
}
export default function EquipeHost() {
  const { pathname } = useLocation(); const nav = useNavigate();
  const { isAdmin, profile, sfx } = useApp();
  const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  setReglagesQuetes(settings); // les quêtes créées dans la tour
  const { data: all = [] } = useQuery({ queryKey: ["creations", "all"], queryFn: () => listCreations() });
  // ce qui vient de sortir : Inès le dit aux visiteurs (une fois chaque sortie) et les y emmène
  const { data: sorties, isFetched: sortiesLues } = useQuery({ queryKey: ["sorties"], queryFn: () => api.get("/sorties").then((r) => r.data), staleTime: 5 * 60e3, retry: 0, enabled: !isAdmin });
  const [ctxKey, setCtxKey] = useState(null); const [ouv, setOuv] = useState(0); const [open, setOpen] = useState(false); const [say, setSay] = useState(null); const [mood, setMood] = useState({ expr: "neutre", talking: false });
  const [ferme, setFerme] = useState(false); const fermeR = useRef(false);
  const [entered, setEntered] = useState(() => { try { return sessionStorage.getItem("sx_entered") === "1"; } catch { return true; } });
  const [hidden, setHidden] = useState(() => { try { return localStorage.getItem("sx_cb_hidden") === "1"; } catch { return false; } });
  useEffect(() => {
    const e = () => setEntered(true); const c = (ev) => setCtxKey(ev.detail || null); const p = () => setHidden(localStorage.getItem("sx_cb_hidden") === "1");
    // une annonce de la Station (ex. un module installé) : la personne du lieu la dit dans sa bulle
    const s = (ev) => { const d = ev.detail || {}; if (!d.text || !parleSeule()) return; setSay(d); setOpen(true); try { sfx("select"); } catch (_) { /* rien */ } };
    const o = () => { setSay(null); setOuv((k) => k + 1); setOpen(true); }; // l'onglet Nouveautés de la tour (et l'essai d'incursion) ouvre la bulle d'Inès
    window.addEventListener("sx-entered", e); window.addEventListener("sx-cb-context", c); window.addEventListener("sx-cb-pref", p); window.addEventListener("sx-cb-say", s); window.addEventListener("nx-eq-ouvrir", o);
    return () => { window.removeEventListener("nx-eq-ouvrir", o); window.removeEventListener("sx-entered", e); window.removeEventListener("sx-cb-context", c); window.removeEventListener("sx-cb-pref", p); window.removeEventListener("sx-cb-say", s); };
  }, [sfx]);
  // les missions du public : les œuvres ouvertes, les jours de visite
  useEffect(() => { if (isAdmin) return; noterMission("jour"); const o = (pathname.match(/^\/oeuvre\/([^/?#]+)/) || [])[1]; if (o) noterMission("vue", o); }, [pathname, isAdmin]);
  // la vie de la Station en vrai (abonnés, commentaires, nouveaux comptes) : elle fait reculer le Black Gate (lib/vitalite.js)
  const { data: tourVie } = useQuery({ queryKey: ["tour"], queryFn: getTour, enabled: !!isAdmin && !ICI, staleTime: 10 * 60e3, retry: 0 });
  useEffect(() => { if (!tourVie) return; const mm = memV(); mm.sout = (tourVie.abonnes_news || 0) + (tourVie.commentaires || 0) + 2 * (tourVie.comptes_7j || 0); memSaveV(mm); }, [tourVie]);
  const who = whoOf(pathname, ctxKey); const m = EQUIPE[who];
  const creator = !!isAdmin;
  const quest = useQuest(who, "station", creator, open);
  const id = (pathname.match(/^\/oeuvre\/([^/?#]+)/) || [])[1]; const cur = id ? all.find((x) => x.id === id) : null;
  const ctx = useMemo(() => ({
    h: new Date().getHours(), ici: pathname, station: settings?.name || "", nom: profile?.name || "", version: CHANGELOG.version,
    lent: lent(), eco: eco(), vesper: ((mem().q || {}).collectionneuse === "fin"),
    nb: all.length, sansAffiche: all.filter((x) => !x.has_poster && !(x.poster && x.poster.length > 4)).length, sansResume: all.filter((x) => !String(x.tagline || x.synopsis || "").trim()).length, sansClasse: all.filter((x) => !x.rating).length,
    titre: cur?.title || "", rating: cur?.rating || "",
    // les remarques d'Inès au créateur : œuvre par œuvre, ce qui manque (pour l'emmener corriger)
    manquants: all.map((x) => ({ id: x.id, titre: x.title || "Sans titre", manque: [!(x.has_poster || (x.poster && x.poster.length > 4)) && "l'affiche", !String(x.tagline || x.synopsis || "").trim() && "le résumé", !x.rating && "la classification"].filter(Boolean) })).filter((x) => x.manque.length).slice(0, 4),
    ...(() => { const ann = mem().ann || []; const rec = (sorties?.recent || []).map((x) => ({ ...x, k: `${x.id}:${x.unit}:${x.index}` }));
      return { sorties: rec.slice(0, 3), sortie: rec.find((x) => !ann.includes(x.k)) || null, prochaine: sorties?.next || null }; })(),
    pick: (() => { const l = all.filter((x) => x.id !== id && x.title); if (!l.length) return null; const x = l[Math.floor(Math.random() * l.length)]; return { id: x.id, titre: x.title, accroche: String(x.tagline || "").slice(0, 140) }; })(),
    manque: cur ? [!(cur.has_poster || (cur.poster && cur.poster.length > 4)) && "une affiche", !String(cur.tagline || cur.synopsis || "").trim() && "un résumé", !cur.rating && "une classification"].filter(Boolean) : [],
  }), [settings, profile, all, cur, sorties, pathname]);
  // 19 déc. (Brichel : « dis-moi bonjour, la base ; si tu as un truc important, une petite phrase d'une autre couleur ») :
  // une annonce ne remplace plus l'accueil. Elle dit bonjour comme d'habitude, et l'annonce attend dans une réplique à elle,
  // marquée « ! » à sa couleur ; un toucher la fait dire, avec son bouton (ouvrir les notifications…).
  const base = who === "mina" ? MINA_VISION : (creator ? INES_CREATEUR : INES_VISITEUR);
  const script = useMemo(() => (say ? avecAnnonce(base, say) : base), [base, say]);
  // un bonjour, une fois par visite, juste après l'entrée
  useEffect(() => {
    if (!entered || hidden || settings?.cosmic_bunny_enabled === false || (!isAdmin && !sortiesLues)) return undefined; // elle attend de savoir s'il y a du nouveau
    if (!parleSeule()) return undefined;
    try { if (sessionStorage.getItem("nx-eq-hello") === "1" || !localStorage.getItem("sx_tour_done")) return undefined; sessionStorage.setItem("nx-eq-hello", "1"); } catch (_) { return undefined; }
    const t = setTimeout(() => setOpen(true), 900); return () => clearTimeout(t);
  }, [entered, hidden, !!settings, sortiesLues]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setOpen(false); setSay(null); }, [who]);
  // sur téléphone, en descendant la page, elle se range à moitié au bord : elle ne couvre plus ce qu'on lit ; en remontant, elle revient
  const [rangee, setRangee] = useState(false);
  useEffect(() => { let y0 = window.scrollY; const f = () => { const y = window.scrollY, d = y - y0; if (Math.abs(d) < 24) return; y0 = y; setRangee(d > 0 && y > 200 && window.innerWidth <= 760); }; window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  // les gens passent par la même bulle : la personne qui écrit prend la place du portrait
  const la = !(!entered || hidden || settings?.cosmic_bunny_enabled === false || HIDE.some((p) => pathname.startsWith(p)) || !m); const { ouvert: chat } = useCp(); const avant = useAvant(); const glisse = useGlisse("eq");
  useEffect(() => { if (!la) return undefined; cp.maj({ equipe: who }); return () => cp.maj({ equipe: "" }); }, [la, who]);
  useEffect(() => { if (chat) { setOpen(false); setSay(null); } }, [chat]); useEffect(() => { if (open) cp.maj({ ouvert: false }); }, [open]);
  if (!la) return null;
  // la bulle se referme en douceur (un fondu court), jamais d'un coup
  const close = () => { if (fermeR.current) return; fermeR.current = true; setFerme(true); setTimeout(() => { fermeR.current = false; setFerme(false); setOpen(false); setSay(null); }, 220); };
  return (
    <div className={"eqh" + (ferme ? " ferme" : "") + (rangee && !open ? " rangee" : "")} data-testid="equipe-host" {...glisse} style={{ "--eq": m.couleur }}>
      {open && <Gens ici="eq" />}
      {open && <Dialogue key={who + (say ? say.text : "") + (creator ? "c" : "v") + ouv} who={who} script={script} ctx={ctx} place={say ? "" : "station"} creator={creator} onClose={close} onMood={(expr, talking, par) => setMood({ expr, talking, par: par || null })} testid="eqh-bulle"
        onAction={(a) => { if (a === "cta" && say?.cta?.event) { try { window.dispatchEvent(new CustomEvent(say.cta.event)); } catch (_) { /* rien */ } close(); } else if (a === "cta" && say?.cta?.to) nav(say.cta.to); else if (a && a.startsWith("nav:")) { nav(a.slice(4)); close(); } }} />}
      {/* le point d'exclamation d'une quête : posé à l'extérieur du portrait, jamais rogné par son cadre */}
      {!open && quest && <span className="eq-quest eq-quest-out" style={{ "--qt": TYPES_QUETE[quest]?.couleur }} title={`Quête ${TYPES_QUETE[quest]?.nom.toLowerCase() || ""}`} aria-label={`Une quête : ${TYPES_QUETE[quest]?.nom || ""}`}>!</span>}
      <button className={"eqh-btn" + (open ? " on" : "")} onClick={() => { try { sfx("nav"); } catch (_) { /* rien */ } if (chat) { cp.maj({ ouvert: false }); return; } if (!open && avant) { ouvrirDiscussion({ v: avant.l.v.id, fil: avant.f.fil }); return; } open ? close() : setOpen(true); }} aria-label={avant ? `Discussion avec ${avant.nom}` : `${m.nom}, ${m.role}`} aria-expanded={open} data-testid="eqh-btn">
        {avant && !open ? <><Tete nom={avant.nom} photo={avant.photo} t={58} />{avant.f.neufs > 0 && <i className="cp-n eqh-n">{avant.f.neufs}</i>}</> : <Visage who={open && mood.par ? mood.par : who} expr={open ? mood.expr : "sourire"} talking={open && mood.talking} className={open && mood.par ? "eq-prise" : ""} />}
        {!open && <span className="eqh-dot" aria-hidden="true" />}
      </button>
    </div>
  );
}
