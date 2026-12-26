import { useEffect, useState } from "react";
import { SECRETS } from "@/data/equipe/secrets";
import { EVENTS } from "@/data/equipe/events";
import { choisirAccueil } from "@/data/equipe/accueil";
import { motIci } from "@/data/equipe/ici";
import { ACCUEIL_CREATEUR, VISION_CREATEUR, remarqueCreateur } from "@/data/equipe/createur";
import { estPlateforme } from "@/lib/plateforme";
import { ajouterAppels } from "@/data/equipe/appels";
import { QUETES, POEMES_REI } from "@/data/equipe/quetes";
import { CONNAITRE, PERMISSION } from "@/data/equipe/connaitre";
import { pseudoInterdit } from "@/lib/pseudos";
import { RETICENCE } from "@/data/equipe/reticence";
import { SCENES_LIEN } from "@/data/equipe/liens";
import { lienDe, NIVEAUX } from "@/lib/lien";
import { noterGeste, peutVenir } from "@/lib/vitalite";
import { tempOuverte, tempMot } from "@/lib/tempQuetes";
import { typeDe, couleurDe } from "@/lib/questTypes";
import { synchroniser } from "@/lib/quetesPerso";
import { recompenseDe, donner } from "@/lib/recompenses";
import { toast } from "sonner";
import { humeur, ACCUEIL_FROID } from "@/lib/affinite";

// La mémoire de l'Équipe : combien de fois on a parlé à chacune, les secrets déjà vus, le dernier event.
// Elle suit le compte d'un appareil à l'autre (clé synchronisée avec les préférences du compte).
const KEY = "sx_eq_mem";
export function mem() {
  try { const m = JSON.parse(localStorage.getItem(KEY) || "{}"); return { talks: {}, seen: {}, ev: [], ...m }; } catch (_) { return { talks: {}, seen: {}, ev: [] }; }
}
function save(m) { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (_) { /* rien */ } }
export const memSave = (m) => save(m);
// ce que la personne fait avec ses artefacts (pour les quêtes-tutoriels) : m.art.<artefact>.<geste> = combien de fois
if (typeof window !== "undefined") window.addEventListener("nx-geste", (e) => {
  const g = (e.detail && e.detail.g) || [];
  // Silence a cousu la bouche de quelqu'un : seule une création défait le fil
  if (g.length) { const mm = mem(); noterGeste(mm); if (mm.muet && !mm.muet.libre) mm.muet = { ...mm.muet, libre: Date.now() }; save(mm); try { window.dispatchEvent(new Event("nx-eq-quest")); } catch (_) { /* rien */ } }
  const k = g.includes("manuscrit_cree") ? "cree" : g.includes("manuscrit") ? "ecrit" : "";
  if (!k) return; const m = mem(); const a = (m.art || {}).pen || {}; m.art = { ...(m.art || {}), pen: { ...a, [k]: (a[k] || 0) + 1 } }; save(m);
  try { window.dispatchEvent(new Event("nx-eq-quest")); } catch (_) { /* rien */ }
});
// une conversation = une ouverture (deux ouvertures à quelques secondes d'intervalle, c'est la même)
export function bump(who) { const m = mem(); const now = Date.now(); m.last = m.last || {}; if (!(now - (m.last[who] || 0) < 5000)) m.talks[who] = (m.talks[who] || 0) + 1; m.last[who] = now; save(m); return m; }
// tu ou vous, et comment t'appeler : chacune a son habitude (Sayuri, Rei, Élise tutoient ; Inès et Mina vouvoient),
// Inès et Rei te demandent ce que tu préfères. Les textes portent ⟨forme tu¦forme vous⟩.
export const DEF_ADR = { sayuri: "tu", rei: "tu", elise: "tu", ines: "vous", mina: "vous" };
export const adresse = (who, m = mem()) => ((m.adr || {})[who] || DEF_ADR[who] || "tu");
// et le genre : ce que la personne a choisi (« Monsieur », « Madame », ou rien). « fatigué·e » devient « fatigué » ou « fatiguée » ;
// sans choix, l'écriture inclusive reste. ⟪masculin¦féminin¦neutre⟫ pour les formes irrégulières.
const IRREG = { "léger·e": ["léger", "légère"], "léger·es": ["légers", "légères"] };
export function genre(t, m) {
  const s = String(t); if (s.indexOf("·") < 0 && s.indexOf("⟪") < 0) return s;
  const mm = m || mem(); const g = mm.gen || mm.civ; const i = g === "M" ? 0 : g === "F" ? 1 : -1;
  return s.replace(/⟪([^¦⟫]*)¦([^¦⟫]*)(?:¦([^⟫]*))?⟫/g, (_, a, b, c) => (i === 0 ? a : i === 1 ? b : c != null ? c : `${a}/${b}`))
    .replace(/([a-zàâäéèêëîïôöûüç]+)·(e|es)\b/gi, (w, r, e) => { if (i < 0) return w; const ir = IRREG[w.toLowerCase()]; if (ir) return w[0] === w[0].toUpperCase() ? ir[i][0].toUpperCase() + ir[i].slice(1) : ir[i]; return i === 0 ? r + (e === "es" ? "s" : "") : r + e; });
}
export function adapt(t, who, m) { if (!t) return t; const mm = m || mem(); let x = genre(t, mm); if (x.indexOf("⟨") < 0) return x; const tu = adresse(who, mm) === "tu"; return x.replace(/⟨([^¦⟩]*)¦([^⟩]*)⟩/g, (_, a, b) => (tu ? a : b)); }
// le nom : « Monsieur Brichel » si on se vouvoie et qu'on l'a demandé, sinon le pseudo
// un pseudo interdit (nazi, sexuel, insultant) n'est jamais prononcé : elles disent « toi » à la place
export function appel(who, nom, m = mem()) { if (!nom || pseudoInterdit(nom)) return ""; const civ = m.civ; return adresse(who, m) === "vous" && civ ? `${civ === "F" ? "Madame" : "Monsieur"} ${nom}` : nom; }
export function markSeen(id) { const m = mem(); m.seen[id] = new Date().toISOString().slice(0, 10); save(m); }
// les secrets d'Élise vivent dans le Nexus Shop (public/equipe) : la mémoire est la même
export const SECRETS_AILLEURS = ["ciel", "reseaux", "lettre"];
export const allSecretsSeen = (m) => SECRETS.filter((x) => x.id !== "ensemble").every((x) => m.seen[x.id]) && SECRETS_AILLEURS.every((id) => m.seen[id]);

const PRENOM = { ines: "Inès", rei: "Rei", sayuri: "Sayuri", mina: "Mina", elise: "Élise" };
const SUITE = {
  ines: "*Elle repose sa plume.* Bien. Autre chose ?",
  rei: "*Elle se remet à visser.* Bon ! Je peux faire autre chose pour ⟨toi¦vous⟩ ?",
  sayuri: "*Elle se retourne vers ses écrans.* Autre chose ?",
  mina: "*Elle range ses papiers.* Bon. Autre chose ?",
  elise: "*Elle referme son livre sur son doigt.* Autre chose ?",
  _: "Autre chose ?" };
// fusionne un secret ou un event dans le script de base : ses nœuds sont préfixés, « @start » renvoie au début normal
function merge(base, extra, prefix, ctx) {
  const nodes = {};
  Object.entries(base.nodes).forEach(([k, n]) => { nodes[k] = { ...n, _k: base.id ? `${base.id}.${k}` : undefined }; });
  // à la fin d'une scène, on ne recommence pas par « Bonjour » : elle reprend le fil (« Autre chose ? ») avec les mêmes réponses que son accueil
  const k0 = base.start(ctx); const n0 = base.nodes[k0];
  if (n0 && !nodes.__suite) nodes.__suite = { ...n0, expr: "neutre", say: SUITE[base.who || extra.who] || SUITE._, next: n0.choices ? undefined : n0.next, _k: undefined };
  const fix = (go) => (go === "@start" ? (n0 ? "__suite" : k0) : go == null ? go : prefix + go);
  const fixFn = (go) => (typeof go === "function" ? (c) => fix(go(c)) : fix(go));
  Object.entries(extra.nodes).forEach(([k, n]) => {
    nodes[prefix + k] = { ...n, _k: `${prefix.replace(/_+$/, "")}.${k}`, next: n.next !== undefined ? fixFn(n.next) : undefined,
      choices: n.choices ? n.choices.map((c) => ({ ...c, go: fixFn(c.go) })) : undefined };
  });
  return { ...base, nodes };
}

// Ce que dira la personne à l'ouverture : un secret arrivé à échéance, parfois un event croisé, sinon la conversation normale.
// l'accueil : selon l'absence, la date, le jour ; parfois la question « ça va ? » (voir data/equipe/accueil.js)
const SALUT = /\b(bonjour|bonsoir|bienvenue|salut|hello|re-?bonjour|coucou|bonne (nuit|soirée|journée)|te revoilà|vous revoilà|revoilà)\b/i;
// le nom une seule fois (20 déc. : « Bonjour Brichel Louzala. Déjà de retour, Brichel Louzala ? ») ; au bonjour, le prénom suffit
const saluer = (say, name) => { if (!say || SALUT.test(say)) return say; const h = new Date().getHours(); const mot = h >= 18 || h < 5 ? "Bonsoir" : "Bonjour";
  const dejaNom = name && say.includes(name); const prenom = name ? String(name).split(" ")[0] : "";
  return `${mot}${prenom && !dejaNom ? " " + prenom : ""}. ${say}`; };
const EXPR_R = { bien: "sourire", bof: "inquiete", fatigue: "inquiete", passer: "neutre" };
export function withAccueil(who, s, ctx, before) {
  const b = s.nodes.bonjour; if (!b || s.start(ctx) !== "bonjour" || ctx.titre || ctx.nuke || ctx.sus || ctx.sig) return s;
  const name = ctx.pseudo || ctx.nom;
  // froissée : un accueil plus court, plus froid (lib/affinite.js)
  if (humeur(mem(), who) === "froid" && ACCUEIL_FROID[who]) { const L = ACCUEIL_FROID[who]; return { ...s, nodes: { ...s.nodes, bonjour: { ...b, expr: "neutre", say: L[Math.floor(Math.random() * L.length)] } } }; }
  // leur créateur (l'administrateur de la plateforme) : elles lui parlent d'égal à égal, comme les satellites de Vegapunk
  const C = estPlateforme() && ACCUEIL_CREATEUR[who];
  if (C && before.talks && Math.random() < 0.55) {
    const pk = (L) => L[Math.floor(Math.random() * L.length)]; const V = VISION_CREATEUR[who];
    const rq = Math.random() < 0.5 ? remarqueCreateur(who, ctx) : ""; // ce qu'elle voit en ce moment dans la Station
    const say = pk(C) + (rq ? "\n" + rq : V && Math.random() < 0.45 ? "\n" + pk(V) : ""); // sinon, parfois, ce qu'elle sait de sa vision
    return { ...s, nodes: { ...s.nodes, bonjour: { ...b, say } } };
  }
  const a0 = choisirAccueil(who, { now: new Date(), last: before.last, talks: before.talks, qui: name ? ", " + name : "" });
  if (!a0) return s;
  // la base : bonjour ou bonsoir d'abord, toujours (19 déc.) ; une phrase d'accueil qui n'en a pas en reçoit un
  const a = { ...a0, say: saluer(a0.say, name) };
  if (!a.ask) return { ...s, nodes: { ...s.nodes, bonjour: { ...b, say: a.say } } };
  const nodes = { ...s.nodes, acc_q: { expr: b.expr, say: [a.say, a.ask.q].filter(Boolean).join("\n"), choices: a.ask.choix.map((c) => ({ me: c.me, go: "acc_" + c.k, lien: c.lien })) } };
  a.ask.choix.forEach((c) => { nodes["acc_" + c.k] = { expr: EXPR_R[c.k] || "serieuse", say: c.r, choices: b.choices }; });
  return { ...s, nodes, start: () => "acc_q" };
}

// 20 déc. (Brichel) : après le bonjour, souvent, un mot sur l'endroit où l'on est (l'appli devant soi, la page de la Station)
function avecIci(who, s, ctx) {
  const b = s.nodes?.bonjour; if (!b || s.start(ctx) !== "bonjour" || Math.random() > 0.75) return s;
  const mot = motIci(who, ctx); if (!mot) return s;
  const ajoute = (t) => (typeof t === "string" && t ? t + "\n" + mot : t);
  const say = (c) => { const v = typeof b.say === "function" ? b.say(c) : b.say; return Array.isArray(v) ? v.map(ajoute) : ajoute(v); };
  return { ...s, nodes: { ...s.nodes, bonjour: { ...b, say } } };
}

// ---- les quêtes (façon FF14) ----
// Une quête est d'abord PROPOSÉE (le « ! » sur celle qui la donne) : une carte montre son titre, son résumé et sa récompense.
// Acceptée, elle entre au journal : on peut en mener plusieurs (trois au plus), en mettre une en pause, la reprendre quand on veut.
// Une nouvelle proposition attend au moins une nuit après la dernière acceptée ou finie.
export const MAX_EN_COURS = 3;
const enCours = (m) => QUETES.filter((x) => typeof (m.q || {})[x.id] === "number");
export function questOffre(m = mem(), creator = true) {
  if (!creator) return null;
  const q = m.q || {}; const force = m.qforce && QUETES.find((x) => x.id === m.qforce && q[x.id] == null); if (force) return force; // proposée depuis la tour
  if (enCours(m).length >= MAX_EN_COURS || Date.now() - (m.qd || 0) < 20 * 36e5) return null;
  // les quêtes temporaires passent devant : elles partent bientôt
  const ok = (x) => q[x.id] == null && tempOuverte(x.temp) && x.need(m);
  return QUETES.find((x) => x.temp && ok(x)) || QUETES.find((x) => !x.temp && ok(x)) || null;
}
// ce que la personne a pour toi, ici : une étape d'une quête en cours (pas en pause), sinon une proposition
export function questNow(m = mem(), creator = true, who = null, place = null) {
  if (!creator) return null; const q = m.q || {}; const p = m.qp || {};
  const ok = (st) => !who || (st.who === who && (!place || st.where.includes(place)));
  const on = enCours(m).filter((x) => !p[x.id]).map((x) => ({ q: x, i: q[x.id], step: x.steps[q[x.id]] })).find((x) => x.step && ok(x.step));
  if (on) return on;
  const o = questOffre(m, creator); return o && ok(o.steps[0]) ? { q: o, i: 0, step: o.steps[0], offre: true } : null;
}
// le « ! » au-dessus de celle qui a besoin de toi
// ce que la personne a pour toi : rien (null), ou le type de la quête (sa couleur sur le « ! »)
export function hasQuest(who, place, creator) { const x = questNow(mem(), creator, who, place); return x ? typeDe(x.q) : null; }
export function useQuest(who, place, creator, dep) {
  const [q, setQ] = useState(() => hasQuest(who, place, creator));
  useEffect(() => { const f = () => setQ(hasQuest(who, place, creator)); f(); window.addEventListener("nx-eq-quest", f); window.addEventListener("storage", f); return () => { window.removeEventListener("nx-eq-quest", f); window.removeEventListener("storage", f); }; }, [who, place, creator, dep]);
  return q;
}
export function useJournal() {
  const [m, setM] = useState(() => mem());
  useEffect(() => { const f = () => setM(mem()); window.addEventListener("nx-eq-quest", f); window.addEventListener("storage", f); return () => { window.removeEventListener("nx-eq-quest", f); window.removeEventListener("storage", f); }; }, []);
  return m;
}
const tick = () => { try { window.dispatchEvent(new Event("nx-eq-quest")); } catch (_) { /* rien */ } };
const banniere = (d) => { try { window.dispatchEvent(new CustomEvent("nx-quest-banner", { detail: d })); } catch (_) { /* rien */ } };
let reglages = null; // les récompenses réglées par l'admin (lues avec les réglages de la Station)
export const setReglagesQuetes = (st) => { if (st && st !== reglages) synchroniser(QUETES, st); reglages = st || null; };
// la tour propose une quête à l'essai : elle arrive avec son « ! » et sa carte, comme une vraie proposition
export function questProposer(id) { const m = mem(); if (m.q) delete m.q[id]; if (m.qp) delete m.qp[id]; m.qd = 0; m.qforce = id; save(m); tick(); }
export function questAccept(id) {
  const m = mem(); const Q = QUETES.find((x) => x.id === id); if (!Q || (m.q || {})[id] != null) return;
  if (m.qforce === id) delete m.qforce;
  m.q = { ...(m.q || {}), [id]: 0 }; m.qa = { ...(m.qa || {}), [id]: Date.now() }; m.qd = Date.now(); save(m); tick();
  banniere({ sorte: "accepte", titre: Q.titre, recompense: recompenseDe(Q, reglages) });
}
export function questPause(id, on) { const m = mem(); m.qp = { ...(m.qp || {}) }; if (on) m.qp[id] = true; else delete m.qp[id]; save(m); tick(); }
function questAdvance(id, i) { const m = mem(); m.q = m.q || {}; const Q = QUETES.find((x) => x.id === id); if (!Q) return; const cur = m.q[id] == null ? 0 : m.q[id]; if (cur !== i) return;
  const fin = i + 1 >= Q.steps.length;
  if (fin) { m.q[id] = "fin"; m.qd = Date.now(); m.rec = [...new Set([...(m.rec || []), id])]; if (m.qp) delete m.qp[id]; } else m.q[id] = i + 1; save(m); tick(); if (fin) recompenser(Q); }
// la fin d'une quête : la bannière « Quête terminée » montre la récompense, qui est donnée aussitôt
function recompenser(Q) {
  const r = recompenseDe(Q, reglages);
  banniere({ sorte: "fin", titre: Q.titre, recompense: r, souvenir: (Q.recompense || {}).souvenir });
  donner(r).catch(() => { try { toast.error("La récompense n'a pas pu être posée : elle le sera à la prochaine visite."); } catch (_) { /* rien */ } });
}
// les actions de mémoire venues d'une réplique : quest:id:i (une étape franchie), eq:q:id:valeur (un choix retenu), eq:qfin:id (une quête qui s'arrête là), eq:poeme (un poème lu)
export function eqAct(a) {
  const p = String(a).split(":");
  if (p[0] === "quest") return questAdvance(p[1], +p[2]);
  const m = mem();
  if (p[1] === "q") { m.qc = m.qc || {}; m.qc[p[2]] = p[3]; }
  if (p[1] === "qfin") { m.q = m.q || {}; m.q[p[2]] = "fin"; m.qd = Date.now(); save(m); tick(); return; }
  if (p[1] === "accept") return questAccept(p[2]);
  if (p[1] === "poeme") m.rp = (m.rp || 1) + 1;
  // les débats avec les Effaceurs laissent des traces : céder les fait revenir plus souvent, tenir les éloigne (lib/vitalite.js)
  if (p[1] === "deb") { m.deb = [...(m.deb || []).filter((x) => Date.now() - x.t < 60 * 864e5), { e: p[2], c: p[3], t: Date.now() }].slice(-30); }
  if (p[1] === "ann") { m.ann = [...(m.ann || []).filter((x) => x !== p.slice(2).join(":")), p.slice(2).join(":")].slice(-60); } // une sortie déjà annoncée par Mina
  if (p[1] === "adr") { m.adr = m.adr || {}; m.adr[p[2]] = p[3]; }
  if (p[1] === "civ") m.civ = p[2] === "-" ? "" : p[2];
  if (p[1] === "gen") m.gen = p[2] === "-" ? "" : p[2];
  if (p[1] === "civ" && p[2] !== "-") m.gen = p[2];
  // une question personnelle refusée : notée (combien de fois, et quand), pour ne pas la reposer trop tôt
  if (p[1] === "knr") { m.knr = m.knr || {}; m.knr[p[2]] = m.knr[p[2]] || {}; const o = m.knr[p[2]][p[3]] || { n: 0 }; m.knr[p[2]][p[3]] = { n: o.n + 1, at: (m.talks || {})[p[2]] || 0 }; }
  if (p[1] === "kn") { m.kn = m.kn || {}; m.kn[p[2]] = m.kn[p[2]] || {}; m.kn[p[2]][p[3]] = p[4]; }
  save(m);
}
function questScript(base, x, ctx) {
  const pre = `q_${x.q.id}_${x.i}_`;
  const nodes = Object.fromEntries(Object.entries(x.step.nodes).map(([k, n]) => [k, { ...n, ...(x.step.ensemble ? { ici: true } : {}),
    say: typeof n.say === "function" ? (c) => n.say(c, mem()) : n.say,
    next: typeof n.next === "function" ? (c) => n.next(c, mem()) : n.next,
    act: n.fin ? [n.act, `quest:${x.q.id}:${x.i}`].filter(Boolean) : n.act }]));
  // une quête proposée : d'abord sa carte (titre, résumé, récompense), on accepte ou on remet à plus tard
  if (x.offre) nodes.offre = { expr: "sourire", carte: { titre: x.q.titre, resume: x.q.resume, type: typeDe(x.q), recompense: recompenseDe(x.q, reglages), temp: x.q.temp ? tempMot(x.q.temp) : "" },
    say: (x.q.offre || "*Elle ⟨te¦vous⟩ fait signe d'approcher.* J'ai besoin de ⟨toi¦vous⟩. Enfin, si ⟨tu as¦vous avez⟩ le temps."),
    choices: [{ me: "! J'accepte la quête.", act: `eq:accept:${x.q.id}`, go: "a" }, { me: "Pas maintenant.", go: "@start" }] };
  if (!x.offre) nodes.reprise = { expr: "neutre", carte: { titre: x.q.titre, resume: x.q.resume, type: typeDe(x.q), etape: `ÉTAPE ${x.i + 1}/${x.q.steps.length}`, recompense: recompenseDe(x.q, reglages), temp: "" },
    say: `*Elle ⟨te¦vous⟩ fait signe.* « ${x.q.titre} », ⟨tu te souviens¦vous vous souvenez⟩ ? ${x.q.rappel ? x.q.rappel + " " : ""}Il reste ${x.q.steps.length - x.i} étape${x.q.steps.length - x.i > 1 ? "s" : ""}. On s'y remet ?`, choices: [{ me: "! On reprend la quête.", go: "a" }, { me: "Plus tard.", go: "@start" }] };
  const s = merge(base, { nodes }, pre, ctx);
  // 19 déc. (Brichel : « elle parle toujours de quête en premier ») : la conversation commence normalement ; la quête est une option
  // (sa réplique, marquée « ! »), qui ouvre la proposition, puis on accepte ou on refuse
  // 19 déc. (2) : l'option, c'est SA réplique à elle (« J'ai besoin de ton aide… »), dans la couleur du type de quête, précédée du « ! »
  const APPELS = { histoire: "Il se passe quelque chose. J'ai besoin de ⟨toi¦vous⟩.", secondaire: "J'ai besoin de ton aide, si ⟨tu as¦vous avez⟩ deux minutes.", artefact: "J'ai un truc à fabriquer, et il me faut ⟨tes¦vos⟩ mains.", tutoriel: "Je peux ⟨te¦vous⟩ montrer quelque chose ?", temporaire: "Ça ne durera pas : ⟨tu viens¦vous venez⟩ ?" };
  const cible = pre + (x.offre ? "offre" : "reprise");
  const opt = { me: x.offre ? (x.q.appel || APPELS[typeDe(x.q)] || APPELS.secondaire) : (x.q.appelReprise || `On n'a pas fini « ${x.q.titre} ».`), elle: true, couleur: couleurDe(x.q), go: cible };
  const depart = (c) => { const id = typeof s.start === "function" ? s.start(c) : s.start; if (!s.nodes?.[id]) return cible;
    // la première réplique qui propose des réponses reçoit l'option (on suit les « next » simples depuis l'accueil)
    let k = id; for (let i = 0; i < 6 && s.nodes[k] && !s.nodes[k].choices && typeof s.nodes[k].next === "string"; i++) k = s.nodes[k].next;
    const n = s.nodes[k]; if (!n || !n.choices) return cible;
    if (!n._avecQuete) { const ch = n.choices; n.choices = typeof ch === "function" ? (cc) => [opt, ...(ch(cc) || [])] : [opt, ...ch]; n._avecQuete = true; }
    return id; };
  return { ...s, start: depart, _quete: x.q.id };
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
  const q = m.q || {}; const p = m.qp || {}; const ec = enCours(m); const rec = (m.rec || []).length;
  const album = rec ? `\n${rec} quête${rec > 1 ? "s" : ""} finie${rec > 1 ? "s" : ""}, ${rec} récompense${rec > 1 ? "s" : ""}.` : "";
  if (ec.length) return `*Rei sort un carnet à spirale, couvert de flèches.* ${ec.map((x) => { const st = x.steps[q[x.id]]; return `« ${x.titre} »${p[x.id] ? " (en pause)" : ""} : aller voir ${NOM_Q[st.who] || st.who}, ${OU_Q[st.where[0]] || "dans la Station"}`; }).join(". ")}. Le « ! » ⟨te¦vous⟩ montre où. Le journal complet est dans le menu.${album}`;
  const o = questOffre(m, creator);
  if (o) return `Rien en cours. Mais ${NOM_Q[o.steps[0].who] === "moi" ? "j'ai" : `${NOM_Q[o.steps[0].who]} a`} quelque chose pour ⟨toi¦vous⟩ : cherche le « ! ».${album}`;
  const nx = QUETES.find((y) => q[y.id] == null);
  if (!nx) return `*Elle feuillette le carnet jusqu'à la dernière page.* Tout est fait. Toutes. ⟨Tu te rends compte¦Vous vous rendez compte⟩ ?${album}`;
  if (Date.now() - (m.qd || 0) < 20 * 36e5 && nx.need(m)) return `La prochaine arrive demain. Une nuit entre deux, c'est la règle.${album}`;
  return `*Rei tourne le carnet vers ⟨toi¦vous⟩.* Rien en cours. La prochaine, c'est « ${nx.titre} ». Elle arrivera quand : ${nx.quand || "plus tard"}.${album}`;
}
function avecJournal(s, m, creator) {
  if (!creator || !s.nodes.menu) return s;
  const nodes = { ...s.nodes, journal_q: { expr: "sourire", say: journal(m, creator), choices: [{ me: "Ouvre le journal.", act: "journal", go: null }, { me: "Merci, Rei.", go: "menu" }] },
    menu: { ...s.nodes.menu, choices: [...s.nodes.menu.choices.slice(0, -1), { me: "Mon journal de quêtes ?", go: "journal_q" }, ...s.nodes.menu.choices.slice(-1)] } };
  if (nodes.bonjour?.choices && enCours(m).length) nodes.bonjour = { ...nodes.bonjour, choices: [...nodes.bonjour.choices.slice(0, -1), { me: "Mon journal de quêtes ?", go: "journal_q" }, ...nodes.bonjour.choices.slice(-1)] };
  return { ...s, nodes };
}

export function compose(who, base0, ctx, place, creator) {
  const m0 = mem(); const before = { last: (m0.last || {})[who] || 0, talks: (m0.talks || {})[who] || 0 };
  const m = bump(who);
  if (typeof ctx?.nb === "number" && creator) { m.nbo = ctx.nb; save(m); } // la vie de la Station (lib/vitalite.js)
  let base = ajouterAppels(who, base0, creator); // « J'ai une question… » : celle qui ne sait pas appelle celle qui sait
  if (who === "rei") base = avecJournal(avecPoemes(base, m), m, creator);
  base = { ...base, who };
  // trop tôt pour parler d'elle : elle le dit, à sa façon, et la conversation reprend
  const R = RETICENCE[who]; if (R && base.nodes.perso && lienDe(m, who).n < R.niveau) { // même règle que le lien (src/lib/lien.js)
    const st = base.start(ctx); const non = { expr: R.expr, say: R.say, choices: [{ me: "D'accord. Une autre fois.", go: st }] };
    // « Qui êtes-vous ? » : elle dit toujours qui elle est et ce qu'elle fait ; seule sa vie privée attend (26 déc., Brichel)
    base = { ...base, nodes: { ...base.nodes, ...(R.metier ? { perso: { ...base.nodes.perso, choices: [{ me: "Et ⟨toi¦vous⟩, au fond ?", go: "perso_non" }, { me: "Je vois. Merci.", go: "menu" }] }, perso_non: non } : { perso: non }) } };
  }
  // le fil de Silence : tant que rien n'a été créé, elle ne peut pas parler ; après, elle reparle (une fois, la libération)
  if (m.muet && m.muet.who === who) {
    if (!m.muet.libre) return { id: "muet", start: () => "a", nodes: { a: { expr: "inquiete", say: "*Rei a toujours le fil gris sur les lèvres. Elle ne peut pas parler. Elle te tend un crayon, montre l'établi, puis ton travail. Ses yeux disent : « crée quelque chose. Pour de vrai. »*", choices: [{ me: "J'y vais. Je crée.", go: null }] } } };
    const mm = mem(); delete mm.muet; save(mm);
    return { id: "muet", start: () => "a", nodes: { a: { expr: "rougit", say: "*Le fil s'est défait tout seul, point par point, au moment où tu as créé. Rei prend une grande inspiration. Et elle chante. Faux. Très fort.*\nJE PARLE. JE PARLE ENCORE. *Elle s'arrête, essoufflée, les yeux mouillés.* C'est ce que tu as fait qui l'a défait. Pas un outil. Ça. *un temps* Je vais faire un café. Avec énormément de sucre.", choices: [{ me: "Avec plaisir.", go: base.start(ctx) }] } } };
  }
  // un event forcé depuis la tour (onglet Nouveautés) : il passe devant tout (quêtes comprises), une fois
  let force = ""; try { force = sessionStorage.getItem("nx-ev-force") || ""; } catch (_) { /* rien */ }
  const fe = force && EVENTS.find((e) => e.id === force && e.host === who);
  if (fe) {
    try { sessionStorage.removeItem("nx-ev-force"); } catch (_) { /* rien */ }
    const s = merge(base, fe.ensemble ? { ...fe, nodes: Object.fromEntries(Object.entries(fe.nodes).map(([k, n]) => [k, { ...n, ici: true }])) } : fe, `ev_${fe.id}_`, ctx);
    return { ...s, start: () => `ev_${fe.id}_${fe.start || "a"}`, _event: fe.id };
  }
  const qx = questNow(m, creator, who, place);
  // faire connaissance : tu ou vous, comment t'appeler, puis quelques questions, une à la fois (jamais pendant une quête)
  const K = CONNAITRE[who];
  // (un essai depuis la tour : la prochaine question personnelle, tout de suite)
  let knForce = false; try { knForce = sessionStorage.getItem("nx-eq-connaitre") === "1" && !!K; if (knForce) sessionStorage.removeItem("nx-eq-connaitre"); } catch (_) { /* rien */ }
  if (K && !qx && ((base.start(ctx) === "bonjour" && !ctx.titre && (m.talks[who] || 0) >= 3) || knForce)) {
    const kn = (m.kn || {})[who] || {}; const knr = (m.knr || {})[who] || {}; const t = m.talks[who] || 0;
    const libre = (x) => (creator || x.public) && !kn[x.id] && (!knr[x.id] || (knr[x.id].n < 2 && t >= knr[x.id].at + 6));
    const q = knForce ? K.q.find((x) => x.perso && !kn[x.id] && (creator || x.public)) || K.q.find((x) => x.perso)
      : !(m.adr || {})[who] ? K.adr : K.q.find((x) => libre(x) && t >= x.apres);
    if (q && (knForce || Math.random() < (q === K.adr ? 0.5 : 0.25))) {
      const P = PERMISSION[who];
      const nodes = q.perso && P ? { ...q.nodes, ask: { expr: P.expr, say: P.say, choices: [{ me: P.oui, go: "a" }, { me: P.non, act: `eq:knr:${who}:${q.id}`, go: "refus" }] }, refus: { expr: "sourire", say: P.refus, next: "@start" } } : q.nodes;
      const s = merge(base, { nodes }, `kn_${who}_`, ctx); return { ...s, start: () => `kn_${who}_${q.perso && P ? "ask" : "a"}` };
    }
  }
  if (qx) return questScript(base, qx, ctx);
  // le lien a passé un niveau : sa scène se joue d'abord (comme un soutien de Fire Emblem), une par niveau, dans l'ordre
  const LN = lienDe(m, who); const vu = (m.lienVu || {})[who] || 0;
  if (LN.n > vu && SCENES_LIEN[who]?.[vu + 1]) {
    const lv = vu + 1; const sc = SCENES_LIEN[who][lv]; const mm = mem(); mm.lienVu = { ...(mm.lienVu || {}), [who]: lv }; save(mm);
    const nodes = Object.fromEntries(sc.map((n, i) => [`l${i}`, { expr: n.expr, say: (i ? "" : `◆ ⟨Ton¦Votre⟩ lien avec ${PRENOM[who] || "elle"} monte : « ${NIVEAUX[lv][1]} » (niveau ${lv} sur 5).\n`) + n.say, next: i < sc.length - 1 ? `l${i + 1}` : "@start" }]));
    const s = merge(base, { nodes }, `lien_${who}_${lv}_`, ctx);
    return { ...s, start: () => `lien_${who}_${lv}_l0`, _lien: lv };
  }
  const due = SECRETS.find((x) => x.who === who && !m.seen[x.id] && (!x.createur || creator) && x.need(m, ctx));
  if (due) {
    const s = merge(base, { nodes: { hook: { who, expr: due.hookExpr || "neutre", say: due.hook, choices: [{ me: due.oui || "Oui. Je t'écoute.", act: "seen:" + due.id, go: due.start }, { me: "Plus tard.", go: "@start" }] }, ...due.nodes } }, `sec_${due.id}_`, ctx);
    return { ...s, start: () => `sec_${due.id}_hook`, _secret: due.id };
  }
  // les Effaceurs : jamais si l'artiste les a coupés ; pour l'artiste, seulement après les avoir rencontrés
  let sansEff = false; try { sansEff = localStorage.getItem("sx_incursions") === "off"; } catch (_) { /* rien */ }
  const cap = estPlateforme();
  // quelqu'un qui arrive : elle dit d'abord bonjour et se présente ; les histoires de l'Équipe viennent quand on se connaît un peu (25 déc.)
  const neuf = (m.talks[who] || 0) < (creator ? 2 : 4);
  const pool = neuf ? [] : EVENTS.filter((e) => e.host === who && e.where.includes(place) && (!e.capitaine || cap) && (!e.createur || creator) && (!e.visiteur || !creator) && (!e.if || e.if(ctx)) && (!e.need || e.need(m)) && !(e.ton && sansEff) && !(e.ton && e.effaceur && !peutVenir(m)) && !(m.ev || []).includes(e.id) && !(e.annuel && (m.evAn || {})[e.id] === new Date().getFullYear()));
  // le Capitaine : ses conversations passent devant une fois sur deux (les autres events restent possibles)
  const pc = cap ? pool.filter((e) => e.capitaine) : []; if (pc.length && Math.random() < 0.5) pool.splice(0, pool.length, ...pc);
  // le jour d'une fête ou d'un anniversaire : il passe devant (presque toujours)
  const fete = pool.filter((e) => e.date);
  if (fete.length && Math.random() < 0.85) pool.splice(0, pool.length, ...fete);
  if (pool.length && (fete.length || Math.random() < (place === "station" ? 0.28 : 0.2))) {
    const e = pool[Math.floor(Math.random() * pool.length)];
    const mm = mem(); mm.ev = [e.id, ...(mm.ev || [])].slice(0, 6); if (e.ton && e.effaceur) mm.effVu = Date.now(); if (e.annuel) mm.evAn = { ...(mm.evAn || {}), [e.id]: new Date().getFullYear() }; save(mm);
    // une autre de l'Équipe qui intervient parle à l'oreillette, sauf si l'event dit qu'elles sont ensemble (ensemble: true)
    const s = merge(base, e.ensemble ? { ...e, nodes: Object.fromEntries(Object.entries(e.nodes).map(([k, n]) => [k, { ...n, ici: true }])) } : e, `ev_${e.id}_`, ctx);
    return { ...s, start: () => `ev_${e.id}_${e.start || "a"}`, _event: e.id };
  }
  return avecIci(who, withAccueil(who, { ...base, nodes: Object.fromEntries(Object.entries(base.nodes).map(([k, n]) => [k, { ...n, _k: base.id ? `${base.id}.${k}` : undefined }])) }, ctx, before), ctx);
}

