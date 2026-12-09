import { lent, eco } from "@/lib/eco";
import { TYPES_QUETE } from "@/lib/questTypes";
import { useMemo, useState } from "react";
import Dialogue from "@/components/equipe/Dialogue";
import Visage from "@/components/equipe/Visage";
import { useQuest, mem } from "@/components/equipe/memoire";
import { EQUIPE } from "@/data/equipe";
import { REI_ATELIER } from "@/data/equipe/rei";
import "@/components/equipe/equipe.css";

// Rei dans l'Atelier, à la place de Bunny. Pas d'IA : une vraie conversation écrite, qui connaît ton pseudo,
// ce qui t'attend (tâches, Inbox, manuscrit) et t'emmène où tu veux.
// docked : sur téléphone, Rei est déjà dans la barre du bas ; son icône flottante ne s'affiche alors que bulle ouverte (pour la refermer)
export default function EquipeAtelier({ at, open, setOpen, pseudo, onAction, docked = false }) {
  const m = EQUIPE.rei; const [mood, setMood] = useState({ expr: "neutre", talking: false });
  const ms = useMemo(() => (at?.docs || at?.items || []).filter((d) => d?.fields?.kind === "manuscrit" || d?.type === "manuscrit").map((d) => d.title).find(Boolean) || "", [at]);
  const ctx = useMemo(() => ({
    h: new Date().getHours(), pseudo, lent: lent(), eco: eco(), vesper: ((mem().q || {}).collectionneuse === "fin"),
    taches: (at?.tasks || []).filter((t) => !t.done).length,
    inbox: (at?.inbox || []).length, ms,
  }), [at, pseudo, ms]);
  const quest = useQuest("rei", "atelier", true, open);
  const close = () => { setOpen(false); setMood({ expr: "neutre", talking: false }); };
  return (
    <div className={"eqh eqa" + (docked && !open ? " docked" : "")} data-testid="equipe-atelier" style={{ "--eq": m.couleur }}>
      {open && <Dialogue who="rei" script={REI_ATELIER} ctx={ctx} place="atelier" creator onClose={close} onAction={onAction} onMood={(expr, talking, par) => setMood({ expr, talking, par: par || null })} testid="eqa-bulle" />}
      <button className={"eqh-btn" + (open ? " on" : "")} onClick={() => (open ? close() : setOpen(true))} aria-label={`${m.nom}, ${m.role}`} aria-expanded={open} title={`${m.nom} · ${m.role}`} data-testid="bunny-open">
        <Visage who={open && mood.par ? mood.par : "rei"} expr={open ? mood.expr : "sourire"} talking={open && mood.talking} className={open && mood.par ? "eq-prise" : ""} />
        {!open && <span className="eqh-dot" aria-hidden="true" />}
        {!open && quest && <span className="eq-quest" style={{ "--qt": TYPES_QUETE[quest]?.couleur }} title={`Quête ${TYPES_QUETE[quest]?.nom.toLowerCase() || ""}`} aria-label={`Une quête : ${TYPES_QUETE[quest]?.nom || ""}`}>!</span>}
      </button>
    </div>
  );
}
