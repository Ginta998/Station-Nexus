import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getSettings, updateSettings } from "@/lib/api";
import { EQUIPE } from "@/data/equipe";
import Visage from "@/components/equipe/Visage";
import Dialogue from "@/components/equipe/Dialogue";
import { REI_ATELIER } from "@/data/equipe/rei";
import { INES_VISITEUR, INES_CREATEUR } from "@/data/equipe/ines";
import { MINA_VISITEUR, MINA_CREATEUR } from "@/data/equipe/mina";
import { SAYURI_PAGE, SAYURI_PUBLIC, SAYURI_TOUR } from "@/data/equipe/sayuri";
import { SECRETS } from "@/data/equipe/secrets";
import { EVENTS } from "@/data/equipe/events";
import { QUETES, POEMES_REI } from "@/data/equipe/quetes";
import { mem } from "@/components/equipe/memoire";
import TourRecompenses from "@/pages/TourRecompenses";
import "@/components/equipe/equipe.css";

// Tour de contrôle › Équipe : la présentation des cinq, leurs secrets et leurs events, et l'atelier d'écriture
// (chaque réplique peut être réécrite : elle remplace le texte d'origine partout, sans toucher au code).
const ORDRE = ["sayuri", "rei", "elise", "ines", "mina"];
const FICHE = {
  sayuri: { lieu: "Sécurité · Tour de contrôle", ligne: "« Bonjour. Tu as pris un café ? Moi, j'en suis au troisième. »", trait: "L'armure de sa mère, trop lourde, qui grince à l'épaule gauche. Elle ne s'assoit jamais dos à une porte." },
  rei: { lieu: "L'Atelier", ligne: "« *frappe deux coups sur la cloison* Bonjour ! Tout est prêt. Le café aussi. »", trait: "Une clé par Station rallumée. Une clé au ruban rouge qu'elle ne met jamais sur le trousseau." },
  elise: { lieu: "Nexus Shop", ligne: "« Prends ton temps, rien ne presse ici. »", trait: "Un pinceau sec dans la poche de poitrine. Un ciel inachevé sous une bâche, au fond du labo." },
  ines: { lieu: "Le Marketplace et les comptes", ligne: "« Votre prix est trop bas. »", trait: "Le registre ouvert, la plume. Elle tourne les pages par le coin, jamais par le milieu." },
  mina: { lieu: "L'accueil, les Stations, le Voyage", ligne: "« Bienvenue ! Je suis Mina, votre guide. »", trait: "Un album de tickets parfaitement rangé, tenu par un élastique. Un ticket noir, au milieu." },
};
const BASE = typeof process !== "undefined" ? process.env.PUBLIC_URL || "" : "";

// Élise et Inès parlent aussi dans le Shop et le Marketplace : on charge leurs fichiers pour pouvoir les lire et les réécrire ici
function useVanilla() {
  const [ok, setOk] = useState(!!window.NXEQ_ELISE && !!window.NXEQ_INES && !!window.NXEQ_HIST);
  useEffect(() => {
    if (ok) return undefined;
    const files = ["histoires", "elise", "ines"]; let n = 0;
    files.forEach((f) => { if (document.getElementById("nxeq-" + f)) { n += 1; return; } const s = document.createElement("script"); s.id = "nxeq-" + f; s.src = `${BASE}/equipe/${f}.js`; s.onload = s.onerror = () => { n += 1; if (n >= files.length) setOk(true); }; document.body.appendChild(s); });
    if (n >= files.length) setOk(true);
    return undefined;
  }, [ok]);
  return ok;
}

const DEMO = { h: 15, pseudo: "Brichel", nom: "", station: "Station Nexus", titre: "", taches: 3, inbox: 4, ms: "Mon livre", nb: 12, sansAffiche: 1, sansResume: 0, sansClasse: 2, n: 1, max: 2, att: 0, todo: 1, comptes: 120, sem: 4, sig: 1, sus: 1, inst: 5, dispo: 8, envies: 2, panier: 0, admin: true, creator: true, tip: "", pick: { id: "x", titre: "Born X Burn", accroche: "" } };
const texte = (say) => { try { const v = typeof say === "function" ? say(DEMO) : say; return Array.isArray(v) ? v.join(" | ") : String(v || ""); } catch (_) { return ""; } };

export function Lecteur({ who, nodes, start = "a", kp = "", onClose }) {
  // rejoue une scène (secret ou event) : « @start » ferme la bulle
  const script = useMemo(() => ({ start: () => start, nodes: Object.fromEntries(Object.entries(nodes).map(([k, n]) => [k, { ...n, _k: kp ? `${kp}.${k}` : undefined, next: n.next === "@start" ? null : n.next, choices: n.choices?.map((c) => ({ ...c, go: c.go === "@start" ? null : c.go, act: undefined })) }])) }), [nodes, start]);
  return createPortal(<div className="tq-ov" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}><div className="tq-play"><Dialogue who={who} script={script} ctx={DEMO} onClose={onClose} testid="tq-lecteur" /></div></div>, document.body);
}

export default function TourEquipe() {
  const qc = useQueryClient();
  const vanilla = useVanilla();
  const { data: settings, refetch } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const [m, setM] = useState(mem);
  const [play, setPlay] = useState(null);
  const [cible, setCible] = useState(() => { try { const c = sessionStorage.getItem("nx-tq-cible"); if (c) { sessionStorage.removeItem("nx-tq-cible"); setTimeout(() => document.querySelector(".tq-ed")?.scrollIntoView({ behavior: "smooth" }), 400); return c; } } catch (_) { /* rien */ } return "rei_atelier"; });
  const [draft, setDraft] = useState({});
  const [filtre, setFiltre] = useState("");
  useEffect(() => { setM(mem()); }, [play]);

  const H = vanilla ? window.NXEQ_HIST || { secrets: [], events: [] } : { secrets: [], events: [] };
  const scripts = useMemo(() => {
    const l = [
      { id: "rei_atelier", t: "Rei · l'Atelier", who: "rei", s: REI_ATELIER },
      { id: "mina_visiteur", t: "Mina · aux visiteurs", who: "mina", s: MINA_VISITEUR },
      { id: "mina_createur", t: "Mina · au créateur", who: "mina", s: MINA_CREATEUR },
      { id: "ines_visiteur", t: "Inès · aux visiteurs", who: "ines", s: INES_VISITEUR },
      { id: "ines_createur", t: "Inès · au créateur", who: "ines", s: INES_CREATEUR },
      { id: "sayuri_page", t: "Sayuri · page Sécurité", who: "sayuri", s: SAYURI_PAGE },
      { id: "sayuri_public", t: "Sayuri · Paramètres (tout le monde)", who: "sayuri", s: SAYURI_PUBLIC },
      { id: "sayuri_tour", t: "Sayuri · tour de contrôle", who: "sayuri", s: SAYURI_TOUR },
    ];
    if (vanilla && window.NXEQ_ELISE) l.push({ id: "elise_shop", t: "Élise · Nexus Shop", who: "elise", s: window.NXEQ_ELISE });
    if (vanilla && window.NXEQ_INES) l.push({ id: "ines_mkt", t: "Inès · Marketplace", who: "ines", s: window.NXEQ_INES });
    SECRETS.forEach((x) => l.push({ id: `sec_${x.id}`, t: `Secret · ${x.titre}`, who: x.who, s: { nodes: x.nodes } }));
    H.secrets.forEach((x) => l.push({ id: `sec_${x.id}`, t: `Secret · ${x.titre}`, who: x.who, s: { nodes: x.nodes } }));
    EVENTS.forEach((x) => l.push({ id: `ev_${x.id}`, t: `Event · ${x.titre || x.id.replace(/_/g, " ")}`, who: x.host, s: { nodes: x.nodes } }));
    H.events.forEach((x) => l.push({ id: `ev_${x.id}`, t: `Event · ${x.titre || x.id.replace(/_/g, " ")}`, who: x.host, s: { nodes: x.nodes } }));
    // les quêtes, étape par étape (les quêtes créées dans la tour se modifient dans l'onglet Quêtes)
    QUETES.filter((q) => !q._perso).forEach((q) => q.steps.forEach((st, i) => l.push({ id: `q_${q.id}_${i}`, t: `Quête · ${q.titre} · étape ${i + 1}`, who: st.who, s: { nodes: st.nodes } })));
    return l;
  }, [vanilla]); // eslint-disable-line react-hooks/exhaustive-deps

  const over = settings?.equipe_textes || {};
  const cur = scripts.find((x) => x.id === cible) || scripts[0];
  const save = async (k, v) => {
    const next = { ...over }; if (v && v.trim()) next[k] = v.trim(); else delete next[k];
    try { await updateSettings({ ...settings, equipe_textes: next }); await refetch(); qc.invalidateQueries({ queryKey: ["settings"] }); setDraft((d) => { const x = { ...d }; delete x[k]; return x; }); toast.success(v ? "Réplique enregistrée : elle remplace l'originale partout" : "Réplique d'origine rétablie"); }
    catch (e) { toast.error(e?.response?.data?.detail || "Enregistrement impossible"); }
  };
  const tous = [...SECRETS, ...H.secrets];
  const vus = tous.filter((x) => m.seen[x.id]).length;

  return (
    <div className="tq" data-testid="tour-equipe">
      <section className="tq-hero">
        <p className="tq-k">// L'ÉQUIPE NEXUS · AN 4026</p>
        <h2>Ici, une œuvre garde le nom de celle ou celui qui l'a faite.</h2>
        <p className="tq-lead">Cinq personnes veillent sur ta Station.</p>
        <div className="tq-stats"><span><b>{vus}</b>/{tous.length} secrets vus</span><span><b>{Object.values(m.talks || {}).reduce((a, b) => a + b, 0)}</b> conversations</span><span><b>{Object.keys(over).length}</b> répliques réécrites</span></div>
      </section>

      <div className="tq-grid">
        {ORDRE.map((id) => { const e = EQUIPE[id]; const f = FICHE[id]; const sec = tous.filter((x) => x.who === id); return (
          <article key={id} className="tq-card" style={{ "--eq": e.couleur }}>
            <div className="tq-por eq-face"><Visage who={id} expr="sourire" /></div>
            <div className="tq-info">
              <p className="tq-role">{e.role}</p>
              <h3>{e.nom}</h3>
              <p className="tq-lieu">{f.lieu}</p>
              <p className="tq-ligne">{f.ligne.replace(/\*[^*]+\*\s?/g, "")}</p>
              <p className="tq-trait">{f.trait}</p>
              <div className="tq-meta"><span>{m.talks?.[id] || 0} conversation{(m.talks?.[id] || 0) > 1 ? "s" : ""}</span><span>{sec.filter((x) => m.seen[x.id]).length}/{sec.length} secret{sec.length > 1 ? "s" : ""}</span></div>
            </div>
          </article>); })}
      </div>

      <h3 className="tq-h">Les secrets</h3>
      <p className="tq-sub">De courtes scènes qui se débloquent avec le temps. Ici, tu peux toutes les lire, même celles que personne n'a encore vues.</p>
      <div className="tq-list">{tous.map((x) => (
        <div key={x.id} className={"tq-row" + (m.seen[x.id] ? " vu" : "")} style={{ "--eq": EQUIPE[x.who]?.couleur }}>
          <span className="tq-dot" /><b>{x.titre}</b><small>{EQUIPE[x.who]?.nom.split(" ")[0]} · {x.quand || "avec le temps"}{x.createur ? " · créateur" : ""}</small>
          <em>{m.seen[x.id] ? `vu le ${m.seen[x.id]}` : "verrouillé"}</em>
          <button onClick={() => setPlay({ who: x.who, nodes: x.nodes, start: x.start || "a", kp: `sec_${x.id}` })}>Lire</button>
        </div>))}</div>

      <h3 className="tq-h">Les events croisés</h3>
      <p className="tq-sub">De temps en temps, une autre entre dans la bulle. Ils arrivent au hasard, plus souvent dans ta Station publique.</p>
      <div className="tq-list">{[...EVENTS, ...H.events].map((x) => { const invit = [...new Set(Object.values(x.nodes).map((n) => n.who).filter((w) => w && w !== x.host))]; return (
        <div key={x.id} className="tq-row" style={{ "--eq": EQUIPE[x.host]?.couleur }}>
          <span className="tq-dot" /><b>{x.titre || x.id.replace(/_/g, " ")}</b><small>chez {EQUIPE[x.host]?.nom.split(" ")[0]}{invit.length ? ` · avec ${invit.map((w) => EQUIPE[w]?.nom.split(" ")[0]).join(", ")}` : ""} · {x.where.join(", ")}</small>
          <em>{x.if ? "selon la situation" : x.visiteur ? "visiteurs" : x.createur ? "créateur" : "tout le monde"}</em>
          <button onClick={() => setPlay({ who: x.host, nodes: x.nodes, start: x.start || "a", kp: `ev_${x.id}` })}>Jouer</button>
        </div>); })}</div>

      <h3 className="tq-h">Les quêtes</h3>
      <p className="tq-sub">Un « ! » apparaît sur celle qui a besoin de toi. Une quête à la fois ; la suivante attend au moins une nuit. Chaque étape se joue chez une autre. Les plus longues demandent des choix : ils changent la suite, et on t'en reparle plus tard. Chaque quête est d'abord proposée (sa carte montre la récompense), puis acceptée ; on peut en mener trois à la fois, en pause ou non, et les suivre dans le journal des quêtes (menu). Toutes demandent d'être le créateur de la Station ; Rei tient le journal (« Mon journal de quêtes ? »).</p>
      <div className="tq-list">{QUETES.map((q) => { const st = (m.q || {})[q.id]; return (
        <div key={q.id} className={"tq-row" + (st === "fin" ? " vu" : "")} style={{ "--eq": EQUIPE[q.steps[0].who]?.couleur }}>
          <span className="tq-dot" /><b>{q.titre}{q.type === "secondaire" && <i className="tq-sec"> · secondaire</i>}</b><small>{q.resume}<br /><span className="tq-quand">Quand : {q.quand || "—"}{q.recompense && <> · Récompense : {[q.recompense.ticket && `ticket « ${q.recompense.ticket} »`, q.recompense.titre && `titre « ${q.recompense.titre} »`, q.recompense.theme && `thème ${q.recompense.theme}`].filter(Boolean).join(", ")}</>}</span></small>
          <em>{st === "fin" ? "finie" : typeof st === "number" ? `étape ${st + 1}/${q.steps.length}` : "pas commencée"}</em>
          <span className="tq-steps">{q.steps.map((s, i) => <button key={i} title={`Étape ${i + 1} · chez ${EQUIPE[s.who]?.nom.split(" ")[0]}`} onClick={() => setPlay({ who: s.who, nodes: s.nodes, start: "a", kp: `q_${q.id}_${i}` })}>{i + 1}</button>)}</span>
        </div>); })}</div>

      <h3 className="tq-h">Les récompenses des quêtes</h3>
      <TourRecompenses />

      <h3 className="tq-h">Le carnet de Rei</h3>
      <p className="tq-sub">Ses poèmes. Verrouillés au début : il faut une vraie relation avec elle, et la quête « Le carnet noir ». Ensuite, un de plus toutes les trois conversations. {m.seen.carnet ? `${Math.max(1, m.rp || 1)} lu${(m.rp || 1) > 1 ? "s" : ""} sur ${POEMES_REI.length}.` : "Pas encore ouvert."}</p>
      <div className="tq-list">{POEMES_REI.map((p, i) => (
        <div key={p.titre} className={"tq-row" + (m.seen.carnet && i < (m.rp || 1) ? " vu" : "")} style={{ "--eq": EQUIPE.rei.couleur }}>
          <span className="tq-dot" /><b>{p.titre}</b><small>{p.vers.split("\n")[0]}…</small>
          <em>{m.seen.carnet && i < (m.rp || 1) ? "lu" : "verrouillé"}</em>
          <button onClick={() => setPlay({ who: "rei", nodes: { a: { expr: "neutre", say: `« ${p.titre} »\n\n${p.vers}`, next: p.note ? "b" : null }, ...(p.note ? { b: { expr: "rougit", say: p.note, next: null } } : {}) }, start: "a", kp: `poeme_${i}` })}>Lire</button>
        </div>))}</div>

      <h3 className="tq-h">L'atelier d'écriture</h3>
      <p className="tq-sub">Réécris n'importe quelle réplique. Sépare les variantes par « | » (une est tirée au hasard). Les gestes s'écrivent entre astérisques : *pose sa tasse*. Les retours à la ligne sont des coupes. Vide le champ pour revenir au texte d'origine. Tutoiement ou vouvoiement : écris ⟨tu viens¦vous venez⟩, la bonne forme s'affiche selon ce que la personne a choisi (Rei et Inès le demandent ; Mina vouvoie toujours).</p>
      <div className="tq-ed">
        <div className="tq-ed-bar">
          <select value={cur?.id} onChange={(e) => setCible(e.target.value)} data-testid="tq-cible">{scripts.map((x) => <option key={x.id} value={x.id}>{x.t}</option>)}</select>
          <input value={filtre} onChange={(e) => setFiltre(e.target.value)} placeholder="Chercher un mot…" />
        </div>
        {cur && Object.entries(cur.s.nodes).filter(([k, n]) => { const t = texte(n.say); return !filtre || (t + " " + (over[`${cur.id}.${k}`] || "")).toLowerCase().includes(filtre.toLowerCase()); }).map(([k, n]) => {
          const key = `${cur.id}.${k}`; const orig = texte(n.say); const val = draft[key] ?? over[key] ?? "";
          const spk = n.who || cur.who;
          return (
            <div key={key} className={"tq-node" + (over[key] ? " mod" : "")} style={{ "--eq": EQUIPE[spk]?.couleur }}>
              <div className="tq-node-h"><span className="mono">{k}</span><small>{EQUIPE[spk]?.nom.split(" ")[0]}{typeof n.say === "function" ? " · s'adapte à la situation (exemple ci-dessous)" : ""}</small>{over[key] && <em>réécrite</em>}</div>
              <p className="tq-orig">{orig}</p>
              <textarea value={val} onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))} placeholder="Ta version (laisser vide = texte d'origine)" rows={Math.min(6, Math.max(2, Math.ceil((val || orig).length / 70)))} />
              <div className="tq-node-a">
                {(draft[key] !== undefined && draft[key] !== (over[key] || "")) && <button className="on" onClick={() => save(key, draft[key])}>Enregistrer</button>}
                {over[key] && <button onClick={() => save(key, "")}>Revenir à l'original</button>}
              </div>
            </div>); })}
      </div>
      {play && <Lecteur {...play} onClose={() => setPlay(null)} />}
    </div>
  );
}
