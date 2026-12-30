import { estPlateforme } from "@/lib/plateforme";
import { lent, eco } from "@/lib/eco";
import { TYPES_QUETE } from "@/lib/questTypes";
import { useEffect, useMemo, useRef, useState } from "react";
import { IoClose } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import { scriptPont } from "@/data/equipe/pont";
import Dialogue from "@/components/equipe/Dialogue";
import Visage from "@/components/equipe/Visage";
import { useQuest, mem } from "@/components/equipe/memoire";
import { EQUIPE } from "@/data/equipe";
import { REI_ATELIER } from "@/data/equipe/rei";
import "@/components/equipe/equipe.css";
import { Choix, Filles, Onglets } from "@/components/compagnie/Gens";
import Contacter from "@/components/compagnie/Contacter";
import { cp, enMode, useCp } from "@/components/compagnie/etat";
import { agirEquipe } from "@/lib/agirEquipe";
import { useElan } from "@/lib/elan";

// Rei peut écrire à quelqu'un pour toi (dès qu'il y a quelqu'un à joindre)
const AVEC = { me: "⟨Écris¦Écrivez⟩ à quelqu'un pour moi.", act: "contacter", go: null, if: (c) => c.gens };
const SCRIPT = { ...REI_ATELIER, nodes: { ...REI_ATELIER.nodes, bonjour: { ...REI_ATELIER.nodes.bonjour, choices: [REI_ATELIER.nodes.bonjour.choices[0], AVEC, ...REI_ATELIER.nodes.bonjour.choices.slice(1)] }, menu: { ...REI_ATELIER.nodes.menu, choices: [AVEC, ...REI_ATELIER.nodes.menu.choices] } } };

const lieuIci = () => { try { const d = document.documentElement.dataset; return d.nxGeste || d.nxApp || ""; } catch (_) { return ""; } };
// Rei dans l'Atelier, à la place de Bunny. Pas d'IA : une vraie conversation écrite, qui connaît ton pseudo,
// ce qui t'attend (tâches, Inbox, manuscrit) et t'emmène où tu veux.
// docked : sur téléphone, Rei est déjà dans la barre du bas ; son icône flottante ne s'affiche alors que bulle ouverte (pour la refermer)
export default function EquipeAtelier({ at, open, setOpen, pseudo, onAction, docked = false }) {
  const nav = useNavigate(); const m = EQUIPE.rei; const [mood, setMood] = useState({ expr: "neutre", talking: false });
  const ms = useMemo(() => (at?.docs || at?.items || []).filter((d) => d?.fields?.kind === "manuscrit" || d?.type === "manuscrit").map((d) => d.title).find(Boolean) || "", [at]);
  const { lieux, ouvert: chat, chef = "rei" } = useCp(); const [contact, setContact] = useState(false); const [choix, setChoix] = useState(false);
  useEffect(() => { cp.maj({ equipe: "rei" }); return () => cp.maj({ equipe: "" }); }, []);
  useEffect(() => { const f = () => { setAutre(null); setOpen(false); setChoix(false); setContact(true); }; window.addEventListener("nx-contacter", f); return () => window.removeEventListener("nx-contacter", f); }, [setOpen]);
  const elan = useElan(true);
  const ctx = useMemo(() => ({ elan,
    h: new Date().getHours(), pseudo, lent: lent(), eco: eco(), vesper: ((mem().q || {}).collectionneuse === "fin"),
    taches: (at?.tasks || []).filter((t) => !t.done).length,
    inbox: (at?.inbox || []).length, ms, gens: lieux.length > 0,
    ici: lieuIci(), // l'appli devant toi, au moment où elle parle
  }), [at, pseudo, ms, open, elan]); // eslint-disable-line react-hooks/exhaustive-deps
  const quest = useQuest("rei", "atelier", true, open);
  const close = () => { setOpen(false); setMood({ expr: "neutre", talking: false }); };
  // une seule bulle à la fois, toujours la même : Rei parle ici, les autres à l'oreillette, au même endroit
  const [autre, setAutre] = useState(null); const parler = (w) => { setChoix(false); setContact(false); if (w === "rei") { setAutre(null); setOpen(true); } else { setOpen(false); setAutre(w); } };
  const pris = useRef(false); pris.current = !!(open || autre || contact || choix);
  // le portrait du dock : on choisit d'abord à qui parler, aucun dialogue ne se lance tout seul ; un second toucher referme
  useEffect(() => { const f = (e) => { const ferme = pris.current && e.detail === "bascule"; setAutre(null); setContact(false); setOpen(false); setChoix(!ferme); }; window.addEventListener("nx-equipe-choix", f); return () => window.removeEventListener("nx-equipe-choix", f); }, [setOpen]);
  useEffect(() => { const f = (e) => { const w = e.detail; if (!w) return; parler(w); }; window.addEventListener("nx-parler", f); return () => window.removeEventListener("nx-parler", f); }, [setOpen]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (open) { setAutre(null); setContact(false); setChoix(false); enMode("equipe"); cp.maj({ ouvert: false }); } }, [open]);
  // une seule bulle : quand une personne prend la place, l'Équipe se retire
  useEffect(() => { if (chat) { setAutre(null); setContact(false); setChoix(false); setOpen(false); } }, [chat]); // eslint-disable-line react-hooks/exhaustive-deps
  // une appli s'ouvre dans Nexus OS : la bulle se range, elle ne recouvre jamais ce qu'on vient d'ouvrir
  useEffect(() => { const f = () => { setAutre(null); setContact(false); setChoix(false); setOpen(false); }; window.addEventListener("nx-bulle-ranger", f); return () => window.removeEventListener("nx-bulle-ranger", f); }, [setOpen]);
  const nomC = estPlateforme() ? "Capitaine" : pseudo || ""; // « Capitaine », c'est leur créateur, et lui seul
  // une réponse qui emmène quelque part : la page s'ouvre par-dessus le bureau, sans quitter l'Atelier
  const aller = (a) => { setAutre(null); const u = String(a || ""); if (agirEquipe(u, /^(une$|param:)/.test(u) ? nav : undefined)) return; if (u.startsWith("nav:/atelier?etape=")) { const [g, etape] = u.slice(19).split("/"); window.dispatchEvent(new CustomEvent("nx-etape", { detail: { g, etape } })); } else if (u === "nav:/voyage") window.dispatchEvent(new CustomEvent("nx-etape", { detail: { g: "voyage" } })); else if (u === "nav:/shop") window.dispatchEvent(new CustomEvent("nx-os-sortie", { detail: "shop" })); else if (u.startsWith("nav:/")) nav(u.slice(4)); };
  // 19 déc. (Brichel : « Rei s'ouvre à 3 km, tout à droite ») : sur PC, la bulle s'ouvre juste au-dessus du visage de Rei dans le dock
  const [pos, setPos] = useState(null);
  useEffect(() => { if (!(open || autre || contact || choix)) { setPos(null); return undefined; } const caler = () => { const b = document.querySelector("[data-testid=nxos-dock-rei]"); if (!b || window.innerWidth < 900) { setPos(null); return; }
    const r = b.getBoundingClientRect(); setPos({ right: Math.max(12, window.innerWidth - r.right - 8), bottom: Math.max(12, window.innerHeight - r.top + 10) }); };
    caler(); window.addEventListener("resize", caler); return () => window.removeEventListener("resize", caler); }, [open, autre, contact, choix]);
  return (
    <div className={"eqh eqa" + (docked && !open && !autre && !contact && !choix ? " docked" : "") + (pos ? " au-dock" : "")} data-testid="equipe-atelier" style={{ "--eq": m.couleur }} ref={(el) => { if (!el) return; if (pos) { el.style.setProperty("right", pos.right + "px", "important"); el.style.setProperty("bottom", pos.bottom + "px", "important"); el.style.setProperty("left", "auto", "important"); el.style.setProperty("top", "auto", "important"); } else ["right", "bottom", "left", "top"].forEach((k) => el.style.removeProperty(k)); }}>
      {(open || autre || contact || choix) && <Onglets mode="equipe" />}
      {(open || autre) && <Filles qui={open ? "rei" : autre} onQui={parler} quetes={{ rei: quest }} />}
      {choix && !open && !autre && !contact && <Choix onQui={parler} onFermer={() => setChoix(false)} quetes={{ rei: quest }} chef={chef} />}
      {contact && !open && !autre && <Contacter onFermer={() => setContact(false)} />}
      {!open && autre && <Dialogue key={autre} who={autre} script={scriptPont(autre, nomC)} ctx={{ ...ctx, ici: lieuIci(), nom: pseudo }} creator onClose={() => setAutre(null)} onAction={aller} testid="pont-eq-bulle" />}
      {open && <Dialogue who="rei" script={SCRIPT} ctx={ctx} place="atelier" creator onClose={close} onAction={(a) => { if (a === "contacter") setTimeout(() => setContact(true), 420); else if (/^(os:|app:|oeuvre:|feuille:|nav:|fiche:|probleme$|messages$)/.test(a || "")) { close(); aller(a); } else onAction(a); }} onMood={(expr, talking, par) => setMood({ expr, talking, par: par || null })} testid="eqa-bulle" />}
      <button className={"eqh-btn" + (open ? " on" : "")} onClick={() => { if (open) close(); else if (autre || contact || choix) { setAutre(null); setContact(false); setChoix(false); } else setOpen(true); }} aria-label={`${m.nom}, ${m.role}`} aria-expanded={open} title={`${m.nom} · ${m.role}`} data-testid="bunny-open">
        {open || autre || contact || choix ? <IoClose className="eqh-ferme" aria-hidden="true" /> : <Visage who="rei" expr="sourire" />}
        {!open && <span className="eqh-dot" aria-hidden="true" />}
        {!open && quest && <span className="eq-quest" style={{ "--qt": TYPES_QUETE[quest]?.couleur }} title={`Quête ${TYPES_QUETE[quest]?.nom.toLowerCase() || ""}`} aria-label={`Une quête : ${TYPES_QUETE[quest]?.nom || ""}`}>!</span>}
      </button>
    </div>
  );
}
