import { useMemo } from "react";
import { SECRETS } from "@/data/equipe/secrets";
import { EVENTS } from "@/data/equipe/events";
import { choisirAccueil } from "@/data/equipe/accueil";

// La mémoire de l'Équipe : combien de fois on a parlé à chacune, les secrets déjà vus, le dernier event.
// Elle suit le compte d'un appareil à l'autre (clé synchronisée avec les préférences du compte).
const KEY = "sx_eq_mem";
export function mem() {
  try { const m = JSON.parse(localStorage.getItem(KEY) || "{}"); return { talks: {}, seen: {}, ev: [], ...m }; } catch (_) { return { talks: {}, seen: {}, ev: [] }; }
}
function save(m) { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (_) { /* rien */ } }
// une conversation = une ouverture (deux ouvertures à quelques secondes d'intervalle, c'est la même)
export function bump(who) { const m = mem(); const now = Date.now(); m.last = m.last || {}; if (!(now - (m.last[who] || 0) < 5000)) m.talks[who] = (m.talks[who] || 0) + 1; m.last[who] = now; save(m); return m; }
export function markSeen(id) { const m = mem(); m.seen[id] = new Date().toISOString().slice(0, 10); save(m); }
// les secrets d'Élise et de Mina vivent dans le Nexus Shop et le Marketplace (public/equipe) : la mémoire est la même
export const SECRETS_AILLEURS = ["ciel", "reseaux", "ticket_noir", "trois", "lettre", "course"];
export const allSecretsSeen = (m) => SECRETS.filter((x) => x.id !== "ensemble").every((x) => m.seen[x.id]) && SECRETS_AILLEURS.every((id) => m.seen[id]);

// fusionne un secret ou un event dans le script de base : ses nœuds sont préfixés, « @start » renvoie au début normal
function merge(base, extra, prefix, ctx) {
  const nodes = {};
  Object.entries(base.nodes).forEach(([k, n]) => { nodes[k] = { ...n, _k: base.id ? `${base.id}.${k}` : undefined }; });
  const fix = (go) => (go === "@start" ? base.start(ctx) : go == null ? go : prefix + go);
  const fixFn = (go) => (typeof go === "function" ? (c) => fix(go(c)) : fix(go));
  Object.entries(extra.nodes).forEach(([k, n]) => {
    nodes[prefix + k] = { ...n, _k: `${prefix.replace(/_+$/, "")}.${k}`, next: n.next !== undefined ? fixFn(n.next) : undefined,
      choices: n.choices ? n.choices.map((c) => ({ ...c, go: fixFn(c.go) })) : undefined };
  });
  return { ...base, nodes };
}

// Ce que dira la personne à l'ouverture : un secret arrivé à échéance, parfois un event croisé, sinon la conversation normale.
// l'accueil : selon l'absence, la date, le jour ; parfois la question « ça va ? » (voir data/equipe/accueil.js)
const EXPR_R = { bien: "sourire", bof: "inquiete", fatigue: "inquiete", passer: "neutre" };
export function withAccueil(who, s, ctx, before) {
  const b = s.nodes.bonjour; if (!b || s.start(ctx) !== "bonjour" || ctx.titre || ctx.nuke || ctx.sus || ctx.sig) return s;
  const name = ctx.pseudo || ctx.nom; const a = choisirAccueil(who, { now: new Date(), last: before.last, talks: before.talks, qui: name ? ", " + name : "" });
  if (!a) return s;
  if (!a.ask) return { ...s, nodes: { ...s.nodes, bonjour: { ...b, say: a.say } } };
  const nodes = { ...s.nodes, acc_q: { expr: b.expr, say: [a.say, a.ask.q].filter(Boolean).join("\n"), choices: a.ask.choix.map((c) => ({ me: c.me, go: "acc_" + c.k })) } };
  a.ask.choix.forEach((c) => { nodes["acc_" + c.k] = { expr: EXPR_R[c.k], say: c.r, choices: b.choices }; });
  return { ...s, nodes, start: () => "acc_q" };
}

export function compose(who, base, ctx, place, creator) {
  const m0 = mem(); const before = { last: (m0.last || {})[who] || 0, talks: (m0.talks || {})[who] || 0 };
  const m = bump(who);
  const due = SECRETS.find((x) => x.who === who && !m.seen[x.id] && (!x.createur || creator) && x.need(m, ctx));
  if (due) {
    const s = merge(base, { nodes: { hook: { who, expr: due.hookExpr || "neutre", say: due.hook, choices: [{ me: due.oui || "Oui. Je t'écoute.", act: "seen:" + due.id, go: due.start }, { me: "Plus tard.", go: "@start" }] }, ...due.nodes } }, `sec_${due.id}_`, ctx);
    return { ...s, start: () => `sec_${due.id}_hook`, _secret: due.id };
  }
  const pool = EVENTS.filter((e) => e.host === who && e.where.includes(place) && (!e.createur || creator) && (!e.visiteur || !creator) && (!e.if || e.if(ctx)) && !(m.ev || []).includes(e.id));
  if (pool.length && Math.random() < (place === "station" ? 0.28 : 0.2)) {
    const e = pool[Math.floor(Math.random() * pool.length)];
    const mm = mem(); mm.ev = [e.id, ...(mm.ev || [])].slice(0, 6); save(mm);
    const s = merge(base, e, `ev_${e.id}_`, ctx);
    return { ...s, start: () => `ev_${e.id}_${e.start || "a"}`, _event: e.id };
  }
  return withAccueil(who, { ...base, nodes: Object.fromEntries(Object.entries(base.nodes).map(([k, n]) => [k, { ...n, _k: base.id ? `${base.id}.${k}` : undefined }])) }, ctx, before);
}

// à l'ouverture d'une bulle : le script composé une fois (il ne change pas pendant la conversation)
export function useEquipeScript(who, base, ctx, place, creator, open, key = "") {
  return useMemo(() => (open ? compose(who, base, ctx, place, creator) : base), [open, key]); // eslint-disable-line react-hooks/exhaustive-deps
}
