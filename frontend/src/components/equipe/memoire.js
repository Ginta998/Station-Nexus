import { useEffect, useMemo, useState } from "react";
import { SECRETS } from "@/data/equipe/secrets";
import { EVENTS } from "@/data/equipe/events";
import { choisirAccueil } from "@/data/equipe/accueil";
import { ajouterAppels } from "@/data/equipe/appels";
import { QUETES, POEMES_REI } from "@/data/equipe/quetes";
import { CONNAITRE } from "@/data/equipe/connaitre";
import { THEMES } from "@/lib/themes";
import { toast } from "sonner";

// La mémoire de l'Équipe : combien de fois on a parlé à chacune, les secrets déjà vus, le dernier event.
// Elle suit le compte d'un appareil à l'autre (clé synchronisée avec les préférences du compte).
const KEY = "sx_eq_mem";
export function mem() {
  try { const m = JSON.parse(localStorage.getItem(KEY) || "{}"); return { talks: {}, seen: {}, ev: [], ...m }; } catch (_) { return { talks: {}, seen: {}, ev: [] }; }
}
function save(m) { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (_) { /* rien */ } }
// une conversation = une ouverture (deux ouvertures à quelques secondes d'intervalle, c'est la même)
export function bump(who) { const m = mem(); const now = Date.now(); m.last = m.last || {}; if (!(now - (m.last[who] || 0) < 5000)) m.talks[who] = (m.talks[who] || 0) + 1; m.last[who] = now; save(m); return m; }
// tu ou vous, et comment t'appeler : chacune a son habitude (Sayuri, Rei, Élise tutoient ; Inès et Mina vouvoient),
// Inès et Rei te demandent ce que tu préfères. Les textes portent ⟨forme tu¦forme vous⟩.
export const DEF_ADR = { sayuri: "tu", rei: "tu", elise: "tu", ines: "vous", mina: "vous" };
export const adresse = (who, m = mem()) => ((m.adr || {})[who] || DEF_ADR[who] || "tu");
export function adapt(t, who, m) { if (!t || String(t).indexOf("⟨") < 0) return t; const tu = adresse(who, m || mem()) === "tu"; return String(t).replace(/⟨([^¦⟩]*)¦([^⟩]*)⟩/g, (_, a, b) => (tu ? a : b)); }
// le nom : « Monsieur Brichel » si on se vouvoie et qu'on l'a demandé, sinon le pseudo
export function appel(who, nom, m = mem()) { if (!nom) return nom; const civ = m.civ; return adresse(who, m) === "vous" && civ ? `${civ === "F" ? "Madame" : "Monsieur"} ${nom}` : nom; }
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

// ---- les quêtes : une à la fois ; la suivante attend au moins une nuit après la précédente ----
export function questNow(m = mem(), creator = true) {
  if (!creator) return null; const q = m.q || {};
  const on = QUETES.find((x) => typeof q[x.id] === "number");
  if (on) return { q: on, i: q[on.id], step: on.steps[q[on.id]] };
  if (Date.now() - (m.qd || 0) < 20 * 36e5) return null;
  const nx = QUETES.find((x) => q[x.id] == null && x.need(m));
  return nx ? { q: nx, i: 0, step: nx.steps[0] } : null;
}
// le « ! » au-dessus de celle qui a besoin de toi
export function hasQuest(who, place, creator) { const x = questNow(mem(), creator); return !!(x && x.step.who === who && x.step.where.includes(place)); }
export function useQuest(who, place, creator, dep) {
  const [q, setQ] = useState(() => hasQuest(who, place, creator));
  useEffect(() => { const f = () => setQ(hasQuest(who, place, creator)); f(); window.addEventListener("nx-eq-quest", f); window.addEventListener("storage", f); return () => { window.removeEventListener("nx-eq-quest", f); window.removeEventListener("storage", f); }; }, [who, place, creator, dep]);
  return q;
}
function questAdvance(id, i) { const m = mem(); m.q = m.q || {}; const Q = QUETES.find((x) => x.id === id); if (!Q) return; const cur = m.q[id] == null ? 0 : m.q[id]; if (cur !== i) return;
  const fin = i + 1 >= Q.steps.length;
  if (fin) { m.q[id] = "fin"; m.qd = Date.now(); m.rec = [...new Set([...(m.rec || []), id])]; } else m.q[id] = i + 1; save(m); try { window.dispatchEvent(new Event("nx-eq-quest")); } catch (_) { /* rien */ } if (fin) recompenser(Q); }
// la récompense d'une quête finie : un ticket dans l'album des quêtes, parfois un titre, parfois un thème qui apparaît dans la liste des thèmes
function recompenser(Q) {
  const r = Q.recompense || {}; const bits = [r.ticket && `le ticket « ${r.ticket} »`, r.titre && `le titre « ${r.titre} »`, r.theme && `un nouveau thème, ${(THEMES.find((x) => x.key === r.theme) || {}).name || r.theme}`].filter(Boolean);
  if (r.theme) import("@/lib/themeStore").then(({ debloquerTheme }) => debloquerTheme(r.theme)).catch(() => { /* hors ligne : il reste activable à la main dans les thèmes */ });
  if (bits.length) { try { toast.success(`Quête finie : ${Q.titre}`, { description: `Récompense : ${bits.join(", ")}.`, duration: 9000 }); } catch (_) { /* rien */ } }
}
// les actions de mémoire venues d'une réplique : quest:id:i (une étape franchie), eq:q:id:valeur (un choix retenu), eq:qfin:id (une quête qui s'arrête là), eq:poeme (un poème lu)
export function eqAct(a) {
  const p = String(a).split(":");
  if (p[0] === "quest") return questAdvance(p[1], +p[2]);
  const m = mem();
  if (p[1] === "q") { m.qc = m.qc || {}; m.qc[p[2]] = p[3]; }
  if (p[1] === "qfin") { m.q = m.q || {}; m.q[p[2]] = "fin"; m.qd = Date.now(); save(m); try { window.dispatchEvent(new Event("nx-eq-quest")); } catch (_) { /* rien */ } return; }
  if (p[1] === "poeme") m.rp = (m.rp || 1) + 1;
  if (p[1] === "ann") { m.ann = [...(m.ann || []).filter((x) => x !== p.slice(2).join(":")), p.slice(2).join(":")].slice(-60); } // une sortie déjà annoncée par Inès
  if (p[1] === "adr") { m.adr = m.adr || {}; m.adr[p[2]] = p[3]; }
  if (p[1] === "civ") m.civ = p[2] === "-" ? "" : p[2];
  if (p[1] === "kn") { m.kn = m.kn || {}; m.kn[p[2]] = m.kn[p[2]] || {}; m.kn[p[2]][p[3]] = p[4]; }
  save(m);
}
function questScript(base, x, ctx) {
  const pre = `q_${x.q.id}_${x.i}_`;
  const nodes = Object.fromEntries(Object.entries(x.step.nodes).map(([k, n]) => [k, { ...n,
    say: typeof n.say === "function" ? (c) => n.say(c, mem()) : n.say,
    next: typeof n.next === "function" ? (c) => n.next(c, mem()) : n.next,
    act: n.fin ? [n.act, `quest:${x.q.id}:${x.i}`].filter(Boolean) : n.act }]));
  const s = merge(base, { nodes }, pre, ctx); return { ...s, start: () => pre + "a", _quete: x.q.id };
}
// les poèmes de Rei, après « Le carnet noir » : un de plus toutes les trois conversations
function avecPoemes(s, m) {
  if (!m.seen.carnet || !s.nodes.menu) return s;
  const talks = (m.talks || {}).rei || 0; if (m.rpAt == null) { m.rpAt = talks; save(m); }
  const avail = Math.min(POEMES_REI.length, 1 + Math.floor((talks - m.rpAt) / 3)), read = Math.max(1, m.rp || 1);
  const neuf = read < avail; const P = neuf ? POEMES_REI[read] : POEMES_REI[Math.floor(Math.random() * read)];
  const nodes = { ...s.nodes,
    po: { expr: "rougit", say: neuf ? "*Rei sort le carnet noir de sa poche de poitrine. Elle vérifie que Sayuri n'est pas là.*\nOk. Un nouveau. Ne ris pas." : "*Elle feuillette le carnet.*\nPas de nouveau, j'en écris un. Il me faut du temps. Tiens, je te relis celui-là.", next: "po2" },
    po2: { act: neuf ? "eq:poeme" : undefined, expr: "neutre", say: `« ${P.titre} »\n\n${P.vers}`, next: P.note ? "po3" : "po4" },
    po3: { expr: "rougit", say: P.note || "", next: "po4" },
    po4: { expr: "sourire", say: ["*Elle referme le carnet.* Voilà.", "*Elle range le carnet, très vite.* Bon. On bosse ?"], choices: [{ me: "Merci, Rei.", go: "menu" }] },
    menu: { ...s.nodes.menu, choices: [...s.nodes.menu.choices.slice(0, -1), { me: "Tu me lis un poème ?", go: "po" }, ...s.nodes.menu.choices.slice(-1)] } };
  return { ...s, nodes };
}

// le journal des quêtes, chez Rei : la quête en cours et où aller, sinon la prochaine et ce qu'il faut pour qu'elle arrive
const OU_Q = { atelier: "ici, à l'Atelier", station: "dans la Station publique, sur n'importe quelle page", securite: "à la Sécurité ou à la tour de contrôle", tour: "à la tour de contrôle", parametres: "dans les Paramètres" };
const NOM_Q = { rei: "moi", ines: "Inès", sayuri: "Sayuri", mina: "Mina", elise: "Élise" };
function journal(m, creator) {
  const x = questNow(m, creator); const q = m.q || {}; const rec = (m.rec || []).length;
  const album = rec ? `\nDans ⟨ton¦votre⟩ album des quêtes : ${rec} ticket${rec > 1 ? "s" : ""}.` : "";
  if (x) return `*Rei sort un carnet à spirale, couvert de flèches.* En cours : « ${x.q.titre} », étape ${x.i + 1} sur ${x.q.steps.length}. Il faut aller voir ${NOM_Q[x.step.who] || x.step.who}, ${OU_Q[x.step.where[0]] || "dans la Station"}. Le « ! » ⟨te¦vous⟩ montre où.${album}`;
  const on = QUETES.find((y) => typeof q[y.id] === "number");
  if (!on && Date.now() - (m.qd || 0) < 20 * 36e5 && QUETES.some((y) => q[y.id] == null && y.need(m))) return `Une quête vient de finir. La suivante attend demain : une à la fois, c'est la règle.${album}`;
  const nx = QUETES.find((y) => q[y.id] == null);
  if (!nx) return `*Elle feuillette le carnet jusqu'à la dernière page.* Tout est fait. Toutes. ⟨Tu te rends compte¦Vous vous rendez compte⟩ ?${album}`;
  return `*Rei tourne le carnet vers ⟨toi¦vous⟩.* Rien en cours. La prochaine, c'est « ${nx.titre} ». Elle arrivera quand : ${nx.quand || "plus tard"}.${album}`;
}
function avecJournal(s, m, creator) {
  if (!creator || !s.nodes.menu) return s;
  const nodes = { ...s.nodes, journal_q: { expr: "sourire", say: journal(m, creator), choices: [{ me: "Merci, Rei.", go: "menu" }] },
    menu: { ...s.nodes.menu, choices: [...s.nodes.menu.choices.slice(0, -1), { me: "Mon journal de quêtes ?", go: "journal_q" }, ...s.nodes.menu.choices.slice(-1)] } };
  if (nodes.bonjour?.choices && questNow(m, creator)) nodes.bonjour = { ...nodes.bonjour, choices: [...nodes.bonjour.choices.slice(0, -1), { me: "Mon journal de quêtes ?", go: "journal_q" }, ...nodes.bonjour.choices.slice(-1)] };
  return { ...s, nodes };
}

export function compose(who, base0, ctx, place, creator) {
  const m0 = mem(); const before = { last: (m0.last || {})[who] || 0, talks: (m0.talks || {})[who] || 0 };
  const m = bump(who);
  let base = ajouterAppels(who, base0, creator); // « J'ai une question… » : celle qui ne sait pas appelle celle qui sait
  if (who === "rei") base = avecJournal(avecPoemes(base, m), m, creator);
  const qx = questNow(m, creator);
  // faire connaissance : tu ou vous, comment t'appeler, puis quelques questions, une à la fois (jamais pendant une quête)
  const K = CONNAITRE[who];
  if (K && !(qx && qx.step.who === who) && base.start(ctx) === "bonjour" && !ctx.titre && (m.talks[who] || 0) >= 3) {
    const kn = (m.kn || {})[who] || {};
    const q = !(m.adr || {})[who] ? K.adr : K.q.find((x) => !kn[x.id] && (m.talks[who] || 0) >= x.apres);
    if (q && Math.random() < (q === K.adr ? 0.5 : 0.25)) { const s = merge(base, { nodes: q.nodes }, `kn_${who}_`, ctx); return { ...s, start: () => `kn_${who}_a` }; }
  }
  if (qx && qx.step.who === who && qx.step.where.includes(place)) return questScript(base, qx, ctx);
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
