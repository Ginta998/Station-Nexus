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
import { MINA_VISITEUR, MINA_CREATEUR } from "@/data/equipe/mina";
import { VERSION } from "@/data/version";
import { IoChatbubbleOutline } from "react-icons/io5";
import "@/components/equipe/equipe.css";
import { scriptPont } from "@/data/equipe/pont";
import { Choix, Filles, Onglets } from "@/components/compagnie/Gens";
import { Tete } from "@/components/compagnie/Discussion";
import { cp, enMode, ouvrirDiscussion, useAvant, useCp } from "@/components/compagnie/etat";

// L'Équipe Nexus dans la Station, à la place de Bunny : la même icône en bas à droite ; on la touche, elle parle.
// Mina, la guide, accueille partout dans la Station ; ce qu'elle dit dépend de qui écoute
// (le créateur de la Station, ou un visiteur : jamais de reproche ni de conseil de gestion à un visiteur).
const HIDE = ["/a-propos", "/salon", "/atelier", "/marketplace", "/essai", "/beta/", "/tour", "/voyage", "/legal"]; // au terminal du Voyage, Mina parle déjà dans la page
const whoOf = () => "mina"; // Mina accueille sur toute la Station (25 déc., Brichel) ; Inès tient l'argent et le Marketplace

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
  // ce qui vient de sortir : Mina le dit aux visiteurs (une fois chaque sortie) et les y emmène
  const { data: sorties, isFetched: sortiesLues } = useQuery({ queryKey: ["sorties"], queryFn: () => api.get("/sorties").then((r) => r.data), staleTime: 5 * 60e3, retry: 0, enabled: !isAdmin });
  const [ctxKey, setCtxKey] = useState(null); const [ouv, setOuv] = useState(0); const [open, setOpen] = useState(false); const [say, setSay] = useState(null); const [mood, setMood] = useState({ expr: "neutre", talking: false });
  const [ferme, setFerme] = useState(false); const fermeR = useRef(false);
  const [entered, setEntered] = useState(() => { try { return sessionStorage.getItem("sx_entered") === "1"; } catch { return true; } });
  const [hidden, setHidden] = useState(() => { try { return localStorage.getItem("sx_cb_hidden") === "1"; } catch { return false; } });
  useEffect(() => {
    const e = () => setEntered(true); const c = (ev) => setCtxKey(ev.detail || null); const p = () => setHidden(localStorage.getItem("sx_cb_hidden") === "1");
    // une annonce de la Station (ex. un module installé) : la personne du lieu la dit dans sa bulle
    const s = (ev) => { const d = ev.detail || {}; if (!d.text || !parleSeule()) return; setSay(d); setOpen(true); try { sfx("select"); } catch (_) { /* rien */ } };
    const o = () => { setSay(null); setChoix(false); setAutre(null); setOuv((k) => k + 1); setOpen(true); }; // l'onglet Nouveautés de la tour (et l'essai d'incursion) ouvre la bulle de Mina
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
  const questM = useQuest(who, "station", creator, open), questI = useQuest("ines", "station", creator, open); const quest = questM || questI; // Inès garde ses quêtes : on les trouve en lui parlant
  const id = (pathname.match(/^\/oeuvre\/([^/?#]+)/) || [])[1]; const cur = id ? all.find((x) => x.id === id) : null;
  const ctx = useMemo(() => ({
    h: new Date().getHours(), ici: pathname, station: settings?.name || "", nom: profile?.name || "", version: VERSION,
    lent: lent(), eco: eco(), vesper: ((mem().q || {}).collectionneuse === "fin"),
    nb: all.length, sansAffiche: all.filter((x) => !x.has_poster && !(x.poster && x.poster.length > 4)).length, sansResume: all.filter((x) => !String(x.tagline || x.synopsis || "").trim()).length, sansClasse: all.filter((x) => !x.rating).length,
    titre: cur?.title || "", rating: cur?.rating || "",
    // les remarques de Mina au créateur : œuvre par œuvre, ce qui manque (pour l'emmener corriger)
    manquants: all.map((x) => ({ id: x.id, titre: x.title || "Sans titre", manque: [!(x.has_poster || (x.poster && x.poster.length > 4)) && "l'affiche", !String(x.tagline || x.synopsis || "").trim() && "le résumé", !x.rating && "la classification"].filter(Boolean) })).filter((x) => x.manque.length).slice(0, 4),
    ...(() => { const ann = mem().ann || []; const rec = (sorties?.recent || []).map((x) => ({ ...x, k: `${x.id}:${x.unit}:${x.index}` }));
      return { sorties: rec.slice(0, 3), sortie: rec.find((x) => !ann.includes(x.k)) || null, prochaine: sorties?.next || null }; })(),
    pick: (() => { const l = all.filter((x) => x.id !== id && x.title); if (!l.length) return null; const x = l[Math.floor(Math.random() * l.length)]; return { id: x.id, titre: x.title, accroche: String(x.tagline || "").slice(0, 140) }; })(),
    manque: cur ? [!(cur.has_poster || (cur.poster && cur.poster.length > 4)) && "une affiche", !String(cur.tagline || cur.synopsis || "").trim() && "un résumé", !cur.rating && "une classification"].filter(Boolean) : [],
  }), [settings, profile, all, cur, sorties, pathname]);
  // 19 déc. (Brichel : « dis-moi bonjour, la base ; si tu as un truc important, une petite phrase d'une autre couleur ») :
  // une annonce ne remplace plus l'accueil. Elle dit bonjour comme d'habitude, et l'annonce attend dans une réplique à elle,
  // marquée « ! » à sa couleur ; un toucher la fait dire, avec son bouton (ouvrir les notifications…).
  const base = creator ? MINA_CREATEUR : MINA_VISITEUR;
  const script = useMemo(() => { const s = say ? avecAnnonce(base, say) : base; if (creator || !questI) return s; const opt = { me: "Inès a besoin d'un coup de main. Je vous la passe ?", elle: true, go: "vers_ines" }; return { ...s, nodes: { ...s.nodes, bonjour: { ...s.nodes.bonjour, choices: [opt, ...s.nodes.bonjour.choices] }, vers_ines: { expr: "sourire", say: "Elle est un peu abrupte, mais elle a bon cœur. Je vous la passe.", choices: [{ me: "D'accord.", act: "appel:ines", go: null }, { me: "Plus tard.", go: "menu" }] } } }; }, [base, say, questI, creator]);
  // un bonjour, une fois par visite, juste après l'entrée
  useEffect(() => {
    if (!entered || hidden || settings?.cosmic_bunny_enabled === false || (!isAdmin && !sortiesLues)) return undefined; // elle attend de savoir s'il y a du nouveau
    if (isAdmin || !parleSeule()) return undefined; // chez toi, rien ne se lance tout seul : tu choisis à qui parler
    try { if (sessionStorage.getItem("nx-eq-hello") === "1" || !localStorage.getItem("sx_tour_done")) return undefined; sessionStorage.setItem("nx-eq-hello", "1"); } catch (_) { return undefined; }
    const t = setTimeout(() => setOpen(true), 900); return () => clearTimeout(t);
  }, [entered, hidden, !!settings, sortiesLues]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setOpen(false); setSay(null); }, [who]);
  // sur téléphone, en descendant la page, elle se range à moitié au bord : elle ne couvre plus ce qu'on lit ; en remontant, elle revient
  const [rangee, setRangee] = useState(false);
  useEffect(() => { let y0 = window.scrollY; const f = () => { const y = window.scrollY, d = y - y0; if (Math.abs(d) < 24) return; y0 = y; setRangee(d > 0 && y > 200 && window.innerWidth <= 760); }; window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  // les gens passent par la même bulle : la personne qui écrit prend la place du portrait
  const la = !(!entered || hidden || settings?.cosmic_bunny_enabled === false || HIDE.some((p) => pathname.startsWith(p)) || !m); const { ouvert: chat } = useCp(); const avant = useAvant(); const { mode, lieux, neufs } = useCp(); const messages = mode === "messages" && lieux.length > 0;
  const [choix, setChoix] = useState(false); const [autre, setAutre] = useState(null); const pris = open || choix || !!autre;
  const parler = (w) => { setChoix(false); if (w === who) { setAutre(null); setOpen(true); } else { setOpen(false); setAutre(w); } };
  useEffect(() => { const f = () => { setAutre(null); if (creator) { setOpen(false); setChoix(true); } else setOpen(true); }; const g = (e) => { const w = e.detail; if (w && (creator || w === "mina" || w === "ines")) parler(w); }; window.addEventListener("nx-equipe-choix", f); window.addEventListener("nx-parler", g); return () => { window.removeEventListener("nx-equipe-choix", f); window.removeEventListener("nx-parler", g); }; }, [creator, who]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setChoix(false); setAutre(null); }, [pathname]);
  useEffect(() => { if (!la) return undefined; cp.maj({ equipe: who }); return () => cp.maj({ equipe: "" }); }, [la, who]);
  useEffect(() => { if (chat) { setOpen(false); setChoix(false); setAutre(null); setSay(null); } }, [chat]); useEffect(() => { if (pris) { enMode("equipe"); cp.maj({ ouvert: false }); } }, [pris]);
  if (!la) return null;
  // la bulle se referme en douceur (un fondu court), jamais d'un coup
  const close = () => { if (fermeR.current) return; fermeR.current = true; setFerme(true); setTimeout(() => { fermeR.current = false; setFerme(false); setOpen(false); setSay(null); }, 220); };
  return (
    <div className={"eqh" + (ferme ? " ferme" : "") + (rangee && !pris ? " rangee" : "")} data-testid="equipe-host" style={{ "--eq": m.couleur }}>
      {pris && <Onglets mode="equipe" visiteur={!creator} />}
      {creator && (open || autre) && <Filles qui={autre || who} onQui={parler} />}
      {choix && <Choix onQui={parler} onFermer={() => setChoix(false)} quete={questM ? who : questI ? "ines" : ""} />}
      {autre && <Dialogue key={"a" + autre} who={autre} script={autre === "ines" ? (creator ? INES_CREATEUR : INES_VISITEUR) : scriptPont(autre, "Capitaine")} place={autre === "ines" ? "station" : ""} ctx={ctx} creator={creator} onClose={() => setAutre(null)} onAction={(a) => { if (a && String(a).startsWith("nav:")) nav(a.slice(4)); setAutre(null); }} testid="pont-eq-bulle" />}
      {open && <Dialogue key={who + (say ? say.text : "") + (creator ? "c" : "v") + ouv} who={who} script={script} ctx={ctx} place={say ? "" : "station"} creator={creator} onClose={close} onMood={(expr, talking, par) => setMood({ expr, talking, par: par || null })} testid="eqh-bulle"
        onAction={(a) => { if (a === "cta" && say?.cta?.event) { try { window.dispatchEvent(new CustomEvent(say.cta.event)); } catch (_) { /* rien */ } close(); } else if (a === "cta" && say?.cta?.to) nav(say.cta.to); else if (a && a.startsWith("nav:")) { nav(a.slice(4)); close(); } }} />}
      {/* le point d'exclamation d'une quête : posé à l'extérieur du portrait, jamais rogné par son cadre */}
      {!pris && !messages && quest && <span className="eq-quest eq-quest-out" style={{ "--qt": TYPES_QUETE[quest]?.couleur }} title={`Quête ${TYPES_QUETE[quest]?.nom.toLowerCase() || ""}`} aria-label={`Une quête : ${TYPES_QUETE[quest]?.nom || ""}`}>!</span>}
      <button className={"eqh-btn" + (pris ? " on" : "")} onClick={() => { try { sfx("nav"); } catch (_) { /* rien */ } if (chat) cp.maj({ ouvert: false }); else if (open) close(); else if (pris) { setChoix(false); setAutre(null); } else if (messages) ouvrirDiscussion(); else if (creator) setChoix(true); else setOpen(true); }} aria-label={(messages ? "Mes messages" : creator ? "Parler à l'Équipe" : `${m.nom}, ${m.role}`) + (neufs ? `, ${neufs} message${neufs > 1 ? "s" : ""}` : "")} aria-expanded={pris || chat} data-testid="eqh-btn">
        {neufs > 0 && !pris && !chat && <i className="cp-n eqh-n">{neufs > 9 ? "9+" : neufs}</i>}{messages && !pris ? (avant ? <Tete nom={avant.nom} gens={avant.tous} photo={avant.photo} t={58} /> : <span className="cp-tete"><IoChatbubbleOutline size={26} /></span>) : <Visage who={open && mood.par ? mood.par : who} expr={open ? mood.expr : "sourire"} talking={open && mood.talking} className={open && mood.par ? "eq-prise" : ""} />}
        {!open && <span className="eqh-dot" aria-hidden="true" />}
      </button>
    </div>
  );
}
