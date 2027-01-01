import { avecAvis } from "@/data/equipe/appels";
import { avecLieu } from "@/data/equipe/ici";
import { avecAide } from "@/data/equipe/aide";
import { avecAgir, noterElan } from "@/data/equipe/agir";
import { TYPES_QUETE } from "@/lib/questTypes";
import { avecMission, avecAppel } from "@/data/equipe/mission";
import { noterMission } from "@/lib/missions";
import { incursionActive } from "@/lib/incursionEtat";
import { envahir } from "@/components/equipe/envahir";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getSettings } from "@/lib/api";
import { playVoix } from "@/lib/sound";
import { mem, memSave, markSeen, compose, eqAct, adapt, appel, setReglagesQuetes } from "@/components/equipe/memoire";
import { nomDe, SORTES } from "@/lib/recompenses";
const LIEU = { mina: "L'ACCUEIL", ines: "MARKETPLACE", elise: "LABO D'ÉLISE", rei: "ATELIER", sayuri: "TOUR DE CONTRÔLE" };
import { IoClose, IoPlaySkipBack, IoPause, IoPlay, IoPlaySkipForward, IoNotificationsOffOutline, IoNotificationsOutline } from "react-icons/io5";
import { EQUIPE, DEF_HUMEUR } from "@/data/equipe";
import Visage from "@/components/equipe/Visage";
import "@/components/equipe/equipe.css";
import { lienDe, noterLien, losanges } from "@/lib/lien";
import { affecter, envoyerRetour, humeur, MOT_HUMEUR, LIENS_CHOIX } from "@/lib/affinite";
import { setEco } from "@/lib/eco";

// le niveau de lien, dans l'en-tête de la bulle (pas pour Punk ni pour le Black Gate)
const lienVu = (m) => m && m.id && !m.ennemi && !m.robot;
function LienBadge({ who }) {
  const m0 = mem(); if (noterLien(m0, who)) memSave(m0);
  const L = lienDe(m0, who);
  const t = L.suivant ? `Votre lien : ${L.nom}. Encore ${L.prochain - L.points} pour « ${L.suivant} » (conversations, secrets, quêtes).` : `Votre lien : ${L.nom}. Le plus haut.`;
  const h = humeur(m0, who);
  return <> · <span className="eq-lien" title={t} data-testid={`eq-lien-${who}`}>{losanges(L.n)} {L.nom.toUpperCase()}{h && <em className={"eq-hum " + h}> · {String(MOT_HUMEUR[h] || h).toUpperCase()}</em>}</span></>;
}

/*
  La bulle de l'Équipe Nexus, à la manière d'un visual novel (ou d'un Fallout) : elle parle, sa réplique s'écrit ;
  tu choisis une réponse parmi celles proposées, ta réponse s'écrit à son tour, et elle enchaîne. Aucune IA :
  tout est écrit à l'avance (data/equipe/*.js) et suit ce qui se passe vraiment dans la Station (ctx).

  Un script : { start(ctx) → id, nodes: { id: { say, choices?: [{ me, go, if? }], next?, act? } } }
  - say : une réplique, ou une liste de variantes (une au hasard), ou une fonction (ctx) → texte
  - choices : les réponses proposées ; go = la suite (null = fin de la conversation) ; if(ctx) = seulement si…
  - next : la suite automatique (un bouton « … » pour continuer) ; act : une action pour la page (aller à une section…)
*/
// tirer une phrase sans redire celles déjà dites à ce nœud (on recommence quand tout a été dit)
const pickSans = (v, ctx, vus, k) => { const x = typeof v === "function" ? v(ctx) : v; if (!Array.isArray(x)) return x || ""; const deja = vus[k] || (vus[k] = []); let libres = x.filter((t) => !deja.includes(t)); if (!libres.length) { deja.length = 0; libres = x; } const t = libres[Math.floor(Math.random() * libres.length)]; deja.push(t); return t; };
// les gestes entre astérisques (*tapote la cloison*) s'affichent en italique, à part
// un geste en train de s'écrire (astérisque ouvrant sans le fermant) s'affiche déjà en italique, sans astérisque visible
// un geste se lit comme une petite phrase : majuscule au début, point à la fin (« *referme un dossier* » → « Referme un dossier. »)
// un geste sans sujet (« *pose sa clé* ») devient une phrase : « Elle pose sa clé. » ; les tournures nominales (« un temps », « à voix basse ») restent telles quelles
const VERBE = /^(s'|se |te |t'|ne |n'|(sourit|pose|referme|sort|remonte|lève|tourne|tapote|rit|frappe|fait|chuchote|baisse|tire|sursaute|soupire|rouvre|reprend|regarde|rallume|pouffe|passe|note|lâche|hésite|hoche|grimace|essuie|détourne|bâille|arrête|ajuste|agite|accroche|tend|range|ouvre|ferme|glisse|serre|prend|montre|pointe|croise|hausse|cligne|fronce|plisse|secoue|rougit|rit|rentre|recule|avance|attrape|cherche|écrit|griffonne|tapote|souffle|murmure|relève|repose|replie|déplie|feuillette|tape|toque|pianote|claque|garde|jette|lance|compte|vérifie|ajoute|efface|raye|souligne|tient|retient|attend|écoute|observe|fixe|dévisage|sourcille|grogne|bougonne|râle|s?esclaffe|éclate|boude)\b)/i;
const geste = (g, elle) => { let x = g.trim(); if (!x) return x; if (elle && VERBE.test(x) && !/^(elle|il|on)\b/i.test(x)) x = "elle " + x; x = x[0].toUpperCase() + x.slice(1); if (!/[.!?…»):]$/.test(x)) x += "."; return " " + x + " "; };
const Txt = ({ t, elle = true }) => { let x = String(t); if ((x.match(/\*/g) || []).length % 2) x += "*"; return x.split(/(\*[^*]*\*)/).map((p, i) => (/^\*[^*]*\*$/.test(p) ? (p.length > 2 ? <em key={i} className="eq-act">{geste(p.slice(1, -1), elle)}</em> : null) : p)); };
// le temps de lire : environ 230 mots par minute, plus un temps pour se poser ; jamais moins de 3 s, jamais plus de 16 s
export const readMs = (t) => { const w = String(t || "").replace(/\*[^*]*\*/g, " x ").trim().split(/\s+/).filter(Boolean).length; return Math.min(16000, Math.max(3000, 2200 + w * 260)); };
const calm = () => { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (_) { return false; } };

function useType(text, speed = 17) {
  const [n, setN] = useState(calm() ? text.length : 0);
  useEffect(() => { if (calm()) { setN(text.length); return undefined; } setN(0); const t = setInterval(() => setN((k) => { if (k >= text.length) { clearInterval(t); return k; } return k + 1; }), speed); return () => clearInterval(t); }, [text, speed]);
  return [text.slice(0, n), n >= text.length, () => setN(text.length)];
}

// 19 déc. (Brichel : « je ne peux pas correctement agrandir ou réduire, c'est trop limité ») : la fenêtre de l'Équipe se règle
// finement, par pas de 10 % (A− / A+), gardée sur l'appareil.
// 28 déc. (Brichel : « agrandir n'agrandit pas le texte mais tout ») : A− / A+ ne changent plus que le texte
// 31 déc. (Brichel : « visages plus grands, et le plus agrandit tout ») : la bulle entière suit, visages, noms, réponses et largeur (equipe.css)
const lireTaille = () => { try { const v = parseFloat(localStorage.getItem("nx-eq-texte")); return Number.isFinite(v) ? v : 1; } catch (_) { return 1; } };
const poserTaille = (z) => { const v = Math.round(Math.max(0.8, Math.min(1.8, z)) * 10) / 10; try { localStorage.setItem("nx-eq-texte", String(v)); document.documentElement.style.setProperty("--eq-t", String(v)); } catch (_) { /* rien */ } return v; };
try { poserTaille(lireTaille()); } catch (_) { /* rien */ }
const changerTaille = (d) => poserTaille(lireTaille() + d);

export default function Dialogue({ who, script: base, ctx: ctx0, inline = false, onAction, onClose, onMood, testid = "eq-bulle", place = "", creator = false }) {
  // le nom, dit comme tu le préfères (« Monsieur … » si on se vouvoie et que tu l'as demandé)
  const [ctx] = useState(() => ({ ...ctx0, pseudo: appel(who, ctx0?.pseudo), nom: appel(who, ctx0?.nom) }));
  // à chaque ouverture : un secret arrivé à échéance, parfois un event croisé, sinon la conversation normale
  const [script] = useState(() => { const s0 = place ? compose(who, base, ctx, place, creator) : creator && !inline ? avecLieu(who, base, ctx) : base; const s1 = avecAppel(who, avecMission(who, place && creator ? envahir(who, s0, ctx) : s0, ctx), ctx); return avecAvis(who, creator ? avecAide(who, avecAgir(who, s1, ctx, true), ctx) : who === "mina" ? avecAgir(who, s1, ctx) : s1, ctx); });
  // un Effaceur dans la Station : la bulle est envahie (grise, un trou noir, les lignes qui glissent)
  const [inv, setInv] = useState(() => incursionActive());
  useEffect(() => { const f = () => setInv(incursionActive()); window.addEventListener("nx-incursion-etat", f); return () => window.removeEventListener("nx-incursion-etat", f); }, []);
  const fn = (v) => (typeof v === "function" ? v(ctx) : v);
  const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: getSettings, staleTime: 300000 });
  setReglagesQuetes(settings);
  const over = settings?.equipe_textes || {}; // les répliques réécrites par l'admin (tour de contrôle › Équipe)
  const [node, setNode0] = useState(() => script.start(ctx));
  // chaque passage compte, même vers la même réplique (« Un autre ? ») : une nouvelle phrase est tirée, sans redite tant qu'il en reste
  const [tick, setTick] = useState(0); const setNode = (n) => { setNode0(n); setTick((t) => t + 1); };
  const dejaDit = useRef({});
  const [log, setLog] = useState([]); // les deux derniers échanges, en léger retrait
  const [me, setMe] = useState(null); // ta réponse, qui s'écrit avant qu'elle reprenne
  const N = script.nodes[node] || {};
  const key = N._k || (script.id ? `${script.id}.${node}` : "");
  const line = useMemo(() => adapt(over[key] ? pickSans(over[key].replace(/\bTesla\b/g, "Kurogane").split("|").map((x) => x.trim()).filter(Boolean), ctx, dejaDit.current, node) : pickSans(N.say, ctx, dejaDit.current, node), (typeof N.who === "function" ? N.who(ctx) : N.who) || who), [node, tick, over[key]]); // eslint-disable-line react-hooks/exhaustive-deps
  // qui parle : la personne de la bulle, ou une autre de l'Équipe qui passe (events croisés, scènes à plusieurs)
  const spk = (typeof N.who === "function" ? N.who(ctx) : N.who) || who;
  // le vaisseau est grand : une autre qui intervient est à son poste et parle dans l'oreillette (sauf scène où elles sont ensemble : ici)
  const radio = spk !== who && !N.ici && spk !== "punk" && !EQUIPE[spk]?.ennemi; // Punk, lui, roule jusqu'ici
  const m = EQUIPE[spk] || EQUIPE[who];
  const act = (a) => { if (!a) return; if (Array.isArray(a)) { a.forEach(act); return; } if (String(a).startsWith("seen:")) { markSeen(String(a).slice(5)); playVoix(who, "secret"); return; } if (String(a).startsWith("elan:")) { noterElan(String(a).slice(5)); return; } if (String(a).startsWith("mission:")) { noterMission(String(a).slice(8)); return; } if (String(a).startsWith("appel:")) { const w = String(a).slice(6); setTimeout(() => { try { window.dispatchEvent(new CustomEvent("nx-parler", { detail: w })); } catch (_) { /* rien */ } }, 380); return; } if (String(a).startsWith("muet:")) { const mm = mem(); mm.muet = { who: String(a).slice(5), at: Date.now() }; memSave(mm); return; } if (String(a).startsWith("inc:venir:")) { try { sessionStorage.setItem("nx-inc-force", String(a).slice(10)); window.dispatchEvent(new Event("nx-incursion")); } catch (_) { /* rien */ } return; } if (a === "eco:on") { setEco(true); return; } if (a === "inc:contre") { try { window.dispatchEvent(new Event("nx-inc-contre")); } catch (_) { /* rien */ } return; } if (a === "journal") { try { window.dispatchEvent(new Event("nx-journal")); } catch (_) { /* rien */ } return; } if (/^(quest|eq):/.test(String(a))) { if (String(a).startsWith("quest:")) playVoix(who, "quete"); eqAct(a); return; } onAction && onAction(a); };
  const [shown, done, skip] = useType(me ? "" : line);
  // la voix : un petit son toutes les trois lettres pendant qu'elle parle (pas dans les gestes), un accent selon l'expression
  const vx = useRef({ n: 0, star: false, node: null });
  useEffect(() => {
    if (me || !shown) { vx.current.n = 0; vx.current.star = false; return; }
    const ch = shown[shown.length - 1]; if (ch === "*") { vx.current.star = !vx.current.star; return; }
    if (vx.current.star || !/[\p{L}\p{N}]/u.test(ch)) return;
    vx.current.n += 1; if (vx.current.n % 3 === 1) playVoix(spk, "blip", ch, radio);
  }, [shown]); // eslint-disable-line react-hooks/exhaustive-deps
  const [meShown, meDone, meSkip] = useType(me ? me.text : "", 12);
  const box = useRef(null);
  const backing = useRef(false);
  useEffect(() => { if (backing.current) { backing.current = false; return; } if (N.act) act(fn(N.act)); }, [node, tick]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (me && meDone) { const t = setTimeout(() => { const go = me.go; setLog((l) => [...l, { from: "me", text: me.text }].slice(-3)); setMe(null); if (go == null) { onClose && onClose(); return; } hist.current.push({ n: node, log: me.prev }); setNode(go); }, 260); return () => clearTimeout(t); } return undefined; }, [me, meDone]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { box.current?.scrollTo?.({ top: 1e6 }); }, [shown, meShown, node]);
  const choose = (c) => { setPaused(false); playVoix(who, "choix"); if (c.act) act(fn(c.act)); if (c.lien) affecter(fn(c.lien)); else if (typeof c.act === "string" && LIENS_CHOIX[c.act]) affecter(LIENS_CHOIX[c.act]); if (c.retour) envoyerRetour(c.retour); // la quête (« ! ») est SA réplique : on ne la répète pas comme « Toi », elle la dit, puis la proposition s'ouvre
    if (c.elle) { const g = fn(c.go); hist.current.push({ n: node, log }); setLog((l) => [...l, { from: "her", text: line, spk }, { from: "her", text: adapt(fn(c.me), who), spk }].slice(-3)); setNode(g); return; }
    setLog((l) => [...l, { from: "her", text: line, spk }].slice(-3)); setMe({ text: adapt(fn(c.me), who), go: fn(c.go), prev: log }); };
  const choices = (N.choices || []).filter((c) => !c.if || c.if(ctx));
  // plusieurs voix dans la même bulle : chaque réplique porte le nom de qui parle, et l'entrée / la sortie d'une autre se voit
  const voix = useRef(new Set([who])); voix.current.add(spk); const aPlusieurs = voix.current.size > 1;
  const spkAvant = useRef(who); // une scène qui commence par une autre (event) : son arrivée se voit aussi
  useEffect(() => {
    const av = spkAvant.current; if (av === spk) return; spkAvant.current = spk;
    const nomCourt = (k) => (EQUIPE[k]?.nom || "").split(" ")[0];
    const radioAv = av !== who && !N.ici && av !== "punk" && !EQUIPE[av]?.ennemi;
    const note = spk !== who ? (radio ? `${nomCourt(spk)} prend l'oreillette` : `${nomCourt(spk)} entre dans la conversation`) : (radioAv ? `${nomCourt(av)} coupe l'oreillette` : `${nomCourt(av)} repart`);
    setLog((l) => [...l, { from: "sys", text: note }].slice(-4));
  }, [spk]); // eslint-disable-line react-hooks/exhaustive-deps
  // « Elles parlent d'elles-mêmes » : le petit bouton de la bulle (le même réglage que Paramètres › Équipe)
  const [seule, setSeule] = useState(() => { try { return localStorage.getItem("sx_eq_auto") !== "off"; } catch (_) { return true; } });
  const basculeSeule = () => { const v = !seule; try { localStorage.setItem("sx_eq_auto", v ? "on" : "off"); window.dispatchEvent(new Event("nx-eq-auto")); } catch (_) { /* rien */ } setSeule(v); };
  // trop de réponses cachent ce qu'elle dit : au-delà de six, les quatre premières, « Autre chose… » et la dernière (pour partir)
  const [deplie, setDeplie] = useState(false); const plie = choices.length > 6;
  useEffect(() => { setDeplie(false); }, [node, tick]);
  const hist = useRef([]); // les répliques passées, pour revenir en arrière
  const [paused, setPaused] = useState(false); const [run, setRun] = useState(0);
  const more = () => { setPaused(false); setLog((l) => [...l, { from: "her", text: line, spk }].slice(-3)); const nx = fn(N.next); if (nx == null) { onClose && onClose(); return; } hist.current.push({ n: node, log }); setNode(nx); };
  const back = () => { const pv = hist.current.pop(); if (!pv) return; backing.current = true; setPaused(true); setLog(pv.log); setNode(pv.n); };
  // la suite vient toute seule, après le temps de lire la réplique. Toucher la réplique met en pause (et relance) ;
  // les petits boutons permettent de revenir à la réplique d'avant ou de passer à la suivante.
  const auto = !me && done && !choices.length && N.next;
  const wait = readMs(line);
  useEffect(() => { if (!auto || paused) return undefined; const t = setTimeout(more, wait); return () => clearTimeout(t); }, [auto, node, paused, run]); // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = () => { if (paused) { setPaused(false); setRun((r) => r + 1); } else setPaused(true); };
  // une réplique qui clôt la conversation (ni réponse ni suite) : la bulle se referme d'elle-même après le temps de lire
  const fin = !me && done && !choices.length && !N.next && !N.carte;
  useEffect(() => { if (!fin || paused || !onClose) return undefined; const t = setTimeout(() => onClose(), wait + 600); return () => clearTimeout(t); }, [fin, node, paused]); // eslint-disable-line react-hooks/exhaustive-deps
  const expr = fn(N.expr) || DEF_HUMEUR[spk] || "neutre";
  // l'accent d'une nouvelle réplique : une autre qui entre dans la bulle, une surprise, un sourire, une inquiétude, de la gêne
  const prevSpk = useRef(who);
  useEffect(() => { if (me) return; if (spk !== prevSpk.current) { prevSpk.current = spk; playVoix(spk, "entre"); return; } if (["surprise", "heureuse", "inquiete", "rougit"].includes(expr)) playVoix(spk, expr); }, [node]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (spk === who) onMood && onMood(expr, !me && !done); else if (EQUIPE[spk]?.ennemi) onMood && onMood("neutre", false, spk); else onMood && onMood("surprise", false); }, [expr, me, done, spk]); // eslint-disable-line react-hooks/exhaustive-deps
  // une bulle flottante ne cache jamais les boutons : la page réserve sa hauteur en bas (on peut faire défiler au-dessus)
  const bulleR = useRef(null);
  useEffect(() => {
    if (inline) return undefined; const el = bulleR.current; if (!el) return undefined; const R = document.documentElement;
    const maj = () => { const r = el.getBoundingClientRect(); R.style.setProperty("--nx-bulle-h", Math.max(0, Math.round(window.innerHeight - r.top)) + "px"); };
    R.classList.add("nx-bulle-ouverte"); maj(); const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(maj) : null; ro?.observe(el); window.addEventListener("resize", maj);
    return () => { ro?.disconnect(); window.removeEventListener("resize", maj); if (!document.querySelector(".eq-bulle:not(.inline)") || document.querySelectorAll(".eq-bulle:not(.inline)").length <= 1) { R.classList.remove("nx-bulle-ouverte"); R.style.removeProperty("--nx-bulle-h"); } };
  }, [inline, !!m]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!m) return null;
  return (
    <div ref={bulleR} className={"eq-bulle" + (inline ? " inline" : "") + (spk !== who ? " guest" : "") + (radio ? " radio" : "") + (m.ennemi ? " ennemi" : "") + (inv && creator && !EQUIPE[who]?.ennemi ? " envahie st" + inv.stade : "")} style={{ "--eq": m.couleur }} role="dialog" aria-label={`${m.nom}, ${m.role}`} data-testid={testid}>
      <div className="eq-head">
        <span className="eq-face" key={spk}><Visage who={spk} expr={expr} talking={!me && !done} /></span>
        <div className="eq-id"><b>{m.nom}</b><small className="mono">{m.ennemi ? <span className="eq-inconnu">{m.role.toUpperCase()} · HORS ÉQUIPE</span> : radio ? <span className="eq-radio" title="Elle est à son poste, ailleurs dans le vaisseau : elle parle dans l'oreillette">◉ À L'OREILLETTE · {LIEU[spk] || ""}</span> : <>{m.role.toUpperCase()}<span className="eq-badge" title="Un membre de l'Équipe Nexus : seule la Station peut l'afficher"> · ÉQUIPE NEXUS</span>{lienVu(m) && <LienBadge who={m.id} />}</>}</small></div>
        {!inline && !m.ennemi && <button className={"eq-x eq-chut" + (seule ? "" : " off")} onClick={basculeSeule} aria-pressed={!seule} aria-label={seule ? "Qu'elles ne parlent plus d'elles-mêmes" : "Qu'elles reparlent d'elles-mêmes"} title={seule ? "Elles parlent d'elles-mêmes (toucher pour couper)" : "Elles ne parlent plus d'elles-mêmes (toucher pour remettre)"} data-testid={`${testid}-chut`}>{seule ? <IoNotificationsOutline size={15} /> : <IoNotificationsOffOutline size={15} />}</button>}
        {!inline && <><button className="eq-x eq-taille" onClick={() => changerTaille(-0.1)} aria-label="Tout en plus petit" title="Tout en plus petit" data-testid="eq-taille-moins">A<sup>−</sup></button><button className="eq-x eq-taille" onClick={() => changerTaille(0.1)} aria-label="Tout en plus grand" title="Tout en plus grand" data-testid="eq-taille">A<sup>+</sup></button></>}
        {onClose && <button className="eq-x" onClick={onClose} aria-label="Fermer"><IoClose size={16} /></button>}
      </div>
      <div className="eq-log" ref={box} aria-live="polite">
        {log.map((x, i) => x.from === "sys" ? <p key={i} className="eq-sys mono" aria-hidden="true">{x.text}</p> : <p key={i} className={x.from === "me" ? "eq-me old" : "eq-say old"}>{x.from === "me" ? <span className="mono">TOI</span> : x.spk && (aPlusieurs || x.spk !== spk) ? <span className="mono eq-who" style={{ color: EQUIPE[x.spk]?.couleur }}>{EQUIPE[x.spk]?.nom.split(" ")[0].toUpperCase()}</span> : null}<Txt t={x.text} elle={!EQUIPE[x.spk || spk]?.ennemi && (x.spk || spk) !== "punk"} /></p>)}
        {me ? <p className="eq-me" onClick={meSkip}><span className="mono">TOI</span>{meShown}<i className="eq-caret" /></p>
          : <p className="eq-say" key={"l" + node + ":" + tick} onClick={() => (done ? auto && toggle() : skip())}>{aPlusieurs && <span className="mono eq-who" style={{ color: m.couleur }}>{m.nom.split(" ")[0].toUpperCase()}</span>}<Txt t={shown} elle={!EQUIPE[spk]?.ennemi && spk !== "punk"} />{!done && <i className="eq-caret" />}{auto && <i key={node + ":" + run} className={"eq-wait" + (paused ? " paused" : "")} style={{ animationDuration: wait + "ms" }} aria-hidden="true" />}</p>}
      </div>
      {fin && onClose && <div className="eq-ctl eq-fin"><button onClick={onClose} data-testid={`${testid}-fin`}>Fermer</button></div>}
      {!me && (auto || (done && hist.current.length > 0 && choices.length > 0)) && <div className="eq-ctl" data-testid={`${testid}-ctl`}>
        <button onClick={back} disabled={!hist.current.length} aria-label="Réplique précédente" title="Réplique précédente"><IoPlaySkipBack size={13} /></button>
        {auto && <button onClick={toggle} aria-label={paused ? "Reprendre" : "Pause"} title={paused ? "Reprendre" : "Pause : prends ton temps"} data-testid={`${testid}-pause`}>{paused ? <IoPlay size={13} /> : <IoPause size={13} />}</button>}
        {auto && <button onClick={more} aria-label="Réplique suivante" title="Réplique suivante"><IoPlaySkipForward size={13} /></button>}
        {auto && paused && <span className="mono">EN PAUSE</span>}
      </div>}
      {!me && done && N.carte && <div className="eq-qcard" style={{ "--qt": TYPES_QUETE[N.carte.type]?.couleur }} data-testid="eq-qcard">
        <small style={{ color: TYPES_QUETE[N.carte.type]?.couleur }}>! QUÊTE · {(TYPES_QUETE[N.carte.type]?.nom || "").toUpperCase()}{N.carte.etape ? ` · ${N.carte.etape}` : ""}</small><b>{N.carte.titre}</b><p>{N.carte.resume}</p>
        {N.carte.temp && <p className="eq-qtemp">◷ {N.carte.temp}</p>}
        {N.carte.recompense && N.carte.recompense.type !== "aucune" && <div className="eq-qrec"><span>RÉCOMPENSE</span><em>{SORTES[N.carte.recompense.type]}</em><strong>{nomDe(N.carte.recompense)}</strong></div>}
      </div>}
      {!me && done && choices.length > 0 && <div className="eq-choices">
        {choices.map((c, i) => (plie && !deplie && i >= 4 && i < choices.length - 1) ? null : <button key={i} onClick={() => choose(c)} data-testid={`${testid}-c${i}`} className={c.elle ? "eq-ch-elle" : undefined} style={c.couleur ? { "--eqq": c.couleur } : undefined}><span aria-hidden="true">{c.elle ? "!" : "▸"}</span>{adapt(fn(c.me), who)}</button>).flatMap((b, i) => (plie && !deplie && i === choices.length - 1 ? [<button key="autre" className="eq-autre" onClick={() => setDeplie(true)} data-testid={`${testid}-autre`}><span aria-hidden="true">▸</span>Autre chose…</button>, b] : [b]))}

      </div>}
    </div>
  );
}
