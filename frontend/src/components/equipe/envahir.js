import { incursionActive } from "@/lib/incursionEtat";
import { ENVAHIT, AFFRONTE, RIPOSTE, CONSIGNE, CRAINT_COURT } from "@/data/equipe/rature";
import { EQUIPE } from "@/data/equipe";
import { palier, auPalier } from "@/data/equipe/incursions";
import { mem, memSave } from "@/components/equipe/memoire";

// Quand un Effaceur est là et qu'on ouvre la bulle de l'une d'elles, il y entre d'abord.
// Elle réagit selon qui elle est (et ce qu'elle a vécu avec lui), il riposte, puis elle te dit comment contre-attaquer.
// Une fois par personne et par incursion : la deuxième fois, la conversation reprend normalement (la bulle reste envahie).
const EQ = ["sayuri", "rei", "elise", "ines", "mina"];
export function envahir(who, script, ctx) {
  const inc = incursionActive(); if (!inc || !EQ.includes(who)) return script;
  const m = mem(); const k = `${new Date().toLocaleDateString("sv-SE")}:${inc.id}`;
  if (m.incB && m.incB.k === k && (m.incB.w || []).includes(who)) return script;
  m.incB = { k, w: [...((m.incB && m.incB.k === k && m.incB.w) || []), who] }; memSave(m);
  const e = inc.ennemi; const x = { surnom: EQUIPE[e]?.nom || "", craintCourt: CRAINT_COURT[e] || "créer" };
  // les paliers : [1re incursion, 2e, 3e et suivantes] ; rien du passé n'est dit avant la quête qui le révèle
  const p = palier(m, inc.id), nom = (t) => String(t || "").replace(/\{nom\}/g, (ctx && (ctx.pseudo || ctx.nom)) || "toi");
  const aff = auPalier((AFFRONTE[who] && (AFFRONTE[who][e] || AFFRONTE[who]._)) || "", p);
  const rip = nom(auPalier((RIPOSTE[e] && (RIPOSTE[e][who] || RIPOSTE[e]._)) || "…", p));
  const start0 = script.start;
  return {
    ...script,
    start: () => "inv_a",
    nodes: {
      ...script.nodes,
      inv_a: { who: e, expr: "neutre", say: ENVAHIT[e] || "…", next: "inv_b", _k: `rature.envahit.${e}` },
      inv_b: { who, expr: "serieuse", say: typeof aff === "function" ? aff(x) : aff, next: "inv_c", ici: true, _k: `rature.affronte.${who}.${e}` },
      inv_c: { who: e, expr: "neutre", say: rip, next: "inv_d", _k: `rature.riposte.${e}.${who}` },
      inv_d: { who, expr: "serieuse", say: CONSIGNE[who](x), ici: true, _k: `rature.consigne.${who}`, choices: [
        { me: "On contre-attaque.", act: "inc:contre", go: null },
        { me: "Et toi, ça va ?", go: "inv_e" },
      ] },
      inv_e: { who, expr: "inquiete", say: { sayuri: "*Elle ne répond pas tout de suite.* Ça ira quand il sera dehors. Va.", rei: "*rire nerveux* Moi ? Super. Génial. J'ai juste… les mains qui tremblent un peu. Vas-y, je t'en prie, vas-y.", elise: "*Elle sourit, mal.* J'ai déjà vu pire. Je l'ai même construit. Va, je t'attends.", ines: "Ce n'est pas la question. ⟨Va¦Allez⟩. *Elle a souligné ton nom deux fois.*", mina: "Je vais très bien. *Elle redresse une étiquette qui était droite.* Allez-y, je vous prie." }[who], ici: true,
        choices: [{ me: "J'y vais.", act: "inc:contre", go: null }, { me: "On parle d'autre chose d'abord.", go: typeof start0 === "function" ? start0(ctx) : start0 }] },
    },
  };
}
