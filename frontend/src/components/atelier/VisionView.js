import { useEffect, useMemo, useRef, useState } from "react";
import { IoChevronDown, IoAdd, IoGridOutline, IoAlbumsOutline, IoShuffle, IoPin, IoSparklesOutline } from "react-icons/io5";
import { toast } from "sonner";
import { stripHtml } from "@/lib/atelier";
import { pressMenu } from "@/components/atelier/ContextMenu";
import { labConfirm } from "@/components/atelier/LabDialog";
import { AXES, STATUTS, HORIZONS, SEEDS, SEED_V, CONSEILS, QUESTIONS, BOUSSOLE } from "@/data/vision";
import "@/components/atelier/vision.css";

// ============ Vision ============
// La boussole : un cap, trois horizons, et des pistes rangées par axe (Station, économie, carrière, mondes…).
// Chaque piste est une fiche de l'Atelier (champ fields.vision) : on l'ouvre dans l'éditeur pour la développer.
const AX = Object.fromEntries(AXES.map(([k, l, kj]) => [k, { l, kj }]));
const ST = Object.fromEntries(STATUTS);
const HZ = Object.fromEntries(HORIZONS);
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
let seeding = false;

export default function VisionView({ at, open }) {
  const all = useMemo(() => at.items.filter((i) => i.fields?.vision), [at.items]);
  const cap = all.find((i) => i.fields.vision.cap);
  const ideas = all.filter((i) => !i.fields.vision.cap);
  const [axe, setAxe] = useState(() => { try { return localStorage.getItem("nx-vision-axe") || ""; } catch (_) { return ""; } });
  const [mode, setMode] = useState(() => { try { return localStorage.getItem("nx-vision-mode") || "mur"; } catch (_) { return "mur"; } });
  const [txt, setTxt] = useState(""); const [newAxe, setNewAxe] = useState("station");
  const [q, setQ] = useState(() => QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)]);
  const [drag, setDrag] = useState(null);
  const pick = (k) => { setAxe(k); try { localStorage.setItem("nx-vision-axe", k); } catch (_) {} if (k) setNewAxe(k); };
  const view = (m) => { setMode(m); try { localStorage.setItem("nx-vision-mode", m); } catch (_) {} };

  // Premier passage (pas encore de cap) : la page se remplit des pistes de départ.
  // Quand les pistes de départ changent de version, celles que tu n'as jamais touchées sont remplacées.
  const capV = cap ? cap.fields.vision.seedV || 1 : 0;
  useEffect(() => {
    if (seeding || !at.data || capV >= SEED_V) return;
    seeding = true;
    (async () => {
      try {
        let c = cap;
        if (!c) c = await at.createItem({ kind: "note", title: "", content: "", tags: ["vision"], fields: { vision: { cap: true, h1: "", h3: "", h10: "" } } });
        for (const it of ideas.filter((i) => i.fields.vision.seed && !i.fields.vision.pin && (i.fields.vision.statut || "idee") === "idee")) await at.removeItem(it.id);
        for (const [a, title, html, horizon, impact] of SEEDS) {
          await at.createItem({ kind: "note", title, content: html, tags: ["vision"], fields: { vision: { axe: a, statut: "idee", horizon, impact, seed: true, seedV: SEED_V } } });
        }
        if (c) await at.saveItem({ ...c, fields: { ...c.fields, vision: { ...c.fields.vision, seedV: SEED_V } } });
        toast.success(`${SEEDS.length} pistes stratégiques ajoutées à ta vision`);
      } catch (_) { toast.error("Les pistes n'ont pas pu être créées"); }
      seeding = false;
    })();
  }, [capV, !!at.data]); // eslint-disable-line react-hooks/exhaustive-deps

  const setV = (it, p) => at.saveItem({ ...it, fields: { ...it.fields, vision: { ...it.fields.vision, ...p } } }).catch(() => toast.error("Pas enregistré"));
  const add = async (title, a = newAxe, body = "") => {
    const t = title.trim(); if (!t) return;
    const doc = await at.createItem({ kind: "note", title: t.slice(0, 140), content: body ? `<p>${esc(body)}</p>` : t.length > 140 ? `<p>${esc(t)}</p>` : "", tags: ["vision"], fields: { vision: { axe: a, statut: "idee", horizon: "now", impact: 2 } } });
    setTxt(""); toast.success("Noté dans ta vision"); return doc;
  };
  const remove = async (it) => { if (await labConfirm(`Retirer « ${it.title} » de ta vision ?`)) await at.removeItem(it.id); };
  const toTask = async (it) => { await at.saveTask({ title: it.title, notes: stripHtml(it.content).slice(0, 500), item_id: it.id }); toast.success("Ajouté au Cockpit"); };

  const menu = (it) => () => { const v = it.fields.vision; return { title: it.title, entries: [
    { label: "Ouvrir et développer", onClick: () => open(it.id) },
    { label: v.pin ? "Désépingler" : "Épingler en haut", icon: <IoPin size={14} />, onClick: () => setV(it, { pin: !v.pin }) },
    "-",
    ...STATUTS.map(([k, l]) => ({ label: `Statut · ${l}`, on: v.statut === k, onClick: () => setV(it, { statut: k }) })),
    "-",
    ...AXES.map(([k, l]) => ({ label: `Axe · ${l}`, on: v.axe === k, onClick: () => setV(it, { axe: k }) })),
    "-",
    ...HORIZONS.map(([k, l]) => ({ label: `Horizon · ${l}`, on: v.horizon === k, onClick: () => setV(it, { horizon: k }) })),
    ...[1, 2, 3].map((n) => ({ label: `Impact · ${"●".repeat(n)}${"○".repeat(3 - n)}`, on: (v.impact || 2) === n, onClick: () => setV(it, { impact: n }) })),
    "-",
    { label: "En faire une tâche du Cockpit", onClick: () => toTask(it) },
    { label: "Retirer de ma vision", danger: true, onClick: () => remove(it) },
  ] }; };

  const shown = ideas.filter((i) => !axe || i.fields.vision.axe === axe)
    // épinglées, puis tes propres notes (les plus récentes), puis les pistes de départ par impact, dans leur ordre
    .sort((a, b) => { const A = a.fields.vision, B = b.fields.vision; return (B.pin ? 1 : 0) - (A.pin ? 1 : 0) || (A.seed ? 1 : 0) - (B.seed ? 1 : 0)
      || (A.seed ? (B.impact || 2) - (A.impact || 2) || String(a.created_at).localeCompare(String(b.created_at)) : String(b.created_at).localeCompare(String(a.created_at))); });
  const count = (k) => ideas.filter((i) => i.fields.vision.axe === k).length;
  const done = ideas.filter((i) => i.fields.vision.statut === "acquis").length;

  const Card = ({ it }) => { const v = it.fields.vision; const x = stripHtml(it.content); return (
    <article className={"vi-card" + (v.pin ? " pin" : "") + (v.statut === "acquis" ? " ok" : "")} draggable onDragStart={() => setDrag(it.id)} onDragEnd={() => setDrag(null)}
      onClick={() => open(it.id)} {...pressMenu(menu(it))} data-testid={`vision-card-${it.id}`}>
      <p className="vi-k mono"><span className="kj">{AX[v.axe]?.kj}</span>{AX[v.axe]?.l || "—"}{v.pin && <IoPin size={11} />}{v.seed && <span className="vi-seed" title="Piste proposée au départ"><IoSparklesOutline size={10} /></span>}</p>
      <h3>{it.title || "Sans titre"}</h3>
      {x && <p className="vi-x">{x.slice(0, 300)}{x.length > 300 ? "…" : ""}</p>}
      <footer>
        <button type="button" className={"vi-st s-" + (v.statut || "idee")} title="Changer le statut" onClick={(e) => { e.stopPropagation(); const i = STATUTS.findIndex(([k]) => k === (v.statut || "idee")); setV(it, { statut: STATUTS[(i + 1) % STATUTS.length][0] }); }} data-testid={`vision-st-${it.id}`}>{ST[v.statut || "idee"]}</button>
        <span className="mono">{HZ[v.horizon] || ""}</span>
        <span className="vi-imp" title="Impact">{[1, 2, 3].map((n) => <i key={n} className={(v.impact || 2) >= n ? "on" : ""} />)}</span>
      </footer>
    </article>
  ); };

  return (
    <section className="at-view vi-root" data-testid="vision-page">
      <header className="at-head">
        <p className="at-eyebrow mono">// 志 BOUSSOLE</p>
        <h1>Vision</h1>
        <p className="at-sub">Ton cap, tes horizons, et toutes les pistes pour la Station, ton économie, ta carrière et tes mondes. Note ce qui te traverse, trie plus tard.</p>
      </header>

      <Boussole cap={cap} setV={setV} />

      <div className="vi-cap" data-testid="vision-cap">
        <label className="vi-cap-main"><span className="mono">MON CAP</span>
          <Field key={cap?.id + ":t"} value={cap?.title || ""} placeholder="Ce que je construis, en une phrase. Ex. : un lieu où l'art prend vie, et où les créateurs vivent de leurs mondes." onSave={(t) => cap && at.saveItem({ ...cap, title: t }).catch(() => {})} big testid="vision-cap-title" />
        </label>
        <div className="vi-hz">{[["h1", "DANS 1 AN"], ["h3", "DANS 3 ANS"], ["h10", "DANS 10 ANS"]].map(([k, l]) => (
          <label key={k}><span className="mono">{l}</span><Field key={cap?.id + k} value={cap?.fields?.vision?.[k] || ""} placeholder="À quoi ça ressemble…" onSave={(t) => cap && setV(cap, { [k]: t })} testid={`vision-${k}`} /></label>
        ))}</div>
        <div className="vi-stats mono"><span><b>{ideas.length}</b> pistes</span><span><b>{ideas.filter((i) => i.fields.vision.statut === "cours").length}</b> en cours</span><span><b>{done}</b> acquises</span></div>
      </div>

      <form className="vi-capture" onSubmit={(e) => { e.preventDefault(); add(txt); }} data-testid="vision-capture">
        <textarea value={txt} onChange={(e) => setTxt(e.target.value)} rows={1} placeholder="Ce qui me traverse… (Entrée pour noter)" onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); add(txt); } }} data-testid="vision-capture-text" />
        <select value={newAxe} onChange={(e) => setNewAxe(e.target.value)} data-testid="vision-capture-axe">{AXES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        <button className="at-btn" disabled={!txt.trim()} data-testid="vision-capture-add"><IoAdd size={15} /> Noter</button>
      </form>

      <div className="vi-bar">
        <div className="vi-axes" role="tablist">
          <button type="button" className={!axe ? "on" : ""} onClick={() => pick("")}>Tout<i>{ideas.length}</i></button>
          {AXES.map(([k, l, kj, hint]) => <button type="button" key={k} title={hint} className={axe === k ? "on" : ""} onClick={() => pick(k)} data-testid={`vision-axe-${k}`}><span className="kj">{kj}</span>{l}<i>{count(k)}</i></button>)}
        </div>
        <div className="vi-modes">
          <button type="button" className={mode === "tableau" ? "on" : ""} onClick={() => view("tableau")} title="Tableau par statut" data-testid="vision-mode-tableau"><IoAlbumsOutline size={15} /></button>
          <button type="button" className={mode === "mur" ? "on" : ""} onClick={() => view("mur")} title="Mur d'idées" data-testid="vision-mode-mur"><IoGridOutline size={15} /></button>
        </div>
      </div>

      {mode === "tableau" ? (
        <div className="vi-board">{STATUTS.map(([k, l]) => { const col = shown.filter((i) => (i.fields.vision.statut || "idee") === k); return (
          <div key={k} className={"vi-col" + (drag ? " drop" : "")} onDragOver={(e) => e.preventDefault()} onDrop={() => { const it = ideas.find((i) => i.id === drag); if (it && it.fields.vision.statut !== k) setV(it, { statut: k }); setDrag(null); }} data-testid={`vision-col-${k}`}>
            <h4 className="mono">{l.toUpperCase()}<i>{col.length}</i></h4>
            {col.map((it) => <Card key={it.id} it={it} />)}
            {!col.length && <p className="vi-empty">Glisse une piste ici.</p>}
          </div>); })}</div>
      ) : (
        <div className="vi-wall">{shown.map((it) => <Card key={it.id} it={it} />)}{!shown.length && <p className="vi-empty">Aucune piste ici pour l'instant.</p>}</div>
      )}

      <div className="vi-q" data-testid="vision-question">
        <span className="mono">UNE QUESTION POUR AVANCER</span>
        <p>{q}</p>
        <div className="vi-q-a">
          <button type="button" className="at-btn" onClick={async () => { const d = await add(q, axe || newAxe); if (d) open(d.id); }} data-testid="vision-question-answer">Y répondre</button>
          <button type="button" className="at-btn ghost" onClick={() => setQ((o) => { let n = o; while (n === o) n = QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)]; return n; })}><IoShuffle size={15} /> Une autre</button>
        </div>
      </div>

      <div className="vi-tips" data-testid="vision-conseils">
        <h2>Conseils de bord</h2>
        <div>{CONSEILS.map(([t, c], i) => (
          <figure key={i} {...pressMenu(() => ({ title: t, entries: [{ label: "Garder dans ma vision", onClick: () => add(c, axe || newAxe) }] }))}>
            <figcaption className="mono">{t.toUpperCase()}</figcaption><blockquote>{c}</blockquote>
          </figure>))}</div>
      </div>
    </section>
  );
}

// Un champ qui s'enregistre en quittant la saisie
function Field({ value, onSave, placeholder, big, testid }) {
  const [v, setV] = useState(value); const last = useRef(value); const ref = useRef(null);
  useEffect(() => { setV(value); last.current = value; }, [value]);
  useEffect(() => { const t = ref.current; if (t) { t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; } }, [v]);
  const save = () => { if (v !== last.current) { last.current = v; onSave(v.trim()); } };
  return <textarea ref={ref} className={"vi-field" + (big ? " big" : "")} rows={1} value={v} placeholder={placeholder} onChange={(e) => setV(e.target.value)} onBlur={save} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.blur(); } }} data-testid={testid} />;
}

// LA BOUSSOLE : le but de la Station. Texte de départ dans data/vision.js ; Brichel peut tout réécrire (gardé sur la fiche du cap).
const BKEYS = [["titre", "Titre", 1], ["phrase", "Le but, en une phrase", 3], ["inversion", "L'inversion", 4], ["decouverte", "Découvrir autrement", 4],
  ["verrou", "Notre verrou", 4], ["niche", "La première niche", 3], ["test", "La question à se poser avant chaque chantier", 2]];
function Boussole({ cap, setV }) {
  const mine = cap?.fields?.vision?.boussole || null;
  const B = { ...BOUSSOLE, ...(mine || {}) };
  const [ed, setEd] = useState(null);
  const [open, setOpen] = useState(() => { try { return localStorage.getItem("nx-vi-bous") === "1"; } catch (_) { return false; } });
  const tog = (o) => { setOpen(o); try { localStorage.setItem("nx-vi-bous", o ? "1" : "0"); } catch (_) {} };
  const edit = () => { tog(true); setEd({ ...B, piliers: B.piliers.map((x) => [...x]), pas: B.pas.join("\n") }); };
  const save = () => { if (!cap) return; const { pas, ...rest } = ed; setV(cap, { boussole: { ...rest, pas: pas.split("\n").map((x) => x.trim()).filter(Boolean) } }); setEd(null); toast.success("Boussole enregistrée"); };
  const reset = async () => { if (!cap || !(await labConfirm("Revenir au texte de départ de la Boussole ?"))) return; setV(cap, { boussole: null }); setEd(null); };
  const menu = () => ({ title: "La Boussole", entries: [{ label: "Modifier", onClick: edit }, ...(mine ? [{ label: "Revenir au texte de départ", onClick: reset }] : []), { label: open ? "Replier" : "Déplier", onClick: () => tog(!open) }] });
  return (
    <details className="vi-bous" data-testid="vision-boussole" open={open} onToggle={(e) => tog(e.currentTarget.open)} {...pressMenu(menu)}>
      <summary data-testid="vision-boussole-toggle">
        <span className="vi-bous-k mono">LE BUT DE LA STATION · 羅針</span>
        <b className="vi-bous-t">{B.titre}</b>
        <span className="vi-bous-s">{B.phrase}</span>
        <IoChevronDown className="vi-bous-chev" size={16} aria-hidden="true" />
      </summary>
      {ed ? (
        <div className="vi-bous-body vi-bous-ed" data-testid="vision-boussole-edit">
          {BKEYS.map(([k, l, r]) => <label key={k}><span className="mono">{l.toUpperCase()}</span>
            {r === 1 ? <input value={ed[k] || ""} onChange={(e) => setEd({ ...ed, [k]: e.target.value })} /> : <textarea rows={r} value={ed[k] || ""} onChange={(e) => setEd({ ...ed, [k]: e.target.value })} />}</label>)}
          <span className="mono vi-bous-lbl">LES TROIS PILIERS</span>
          <div className="vi-bous-pil">{ed.piliers.map(([t, d], i) => <div key={i}>
            <input value={t} onChange={(e) => { const p = ed.piliers.map((x) => [...x]); p[i][0] = e.target.value; setEd({ ...ed, piliers: p }); }} />
            <textarea rows={3} value={d} onChange={(e) => { const p = ed.piliers.map((x) => [...x]); p[i][1] = e.target.value; setEd({ ...ed, piliers: p }); }} /></div>)}</div>
          <label><span className="mono">CE QU'ON NE DEVIENT PAS (UNE IDÉE PAR LIGNE)</span><textarea rows={3} value={ed.pas} onChange={(e) => setEd({ ...ed, pas: e.target.value })} /></label>
          <div className="vi-bous-acts">
            <button type="button" className="at-btn" onClick={save} data-testid="vision-boussole-save">Enregistrer</button>
            <button type="button" className="at-btn ghost" onClick={() => setEd(null)}>Annuler</button>
            {mine && <button type="button" className="at-btn ghost" onClick={reset}>Texte de départ</button>}
          </div>
        </div>
      ) : (
        <div className="vi-bous-body">
          <p className="vi-bous-inv">{B.inversion}</p>
          {B.decouverte && <p className="vi-bous-inv"><b>Découvrir autrement.</b> {B.decouverte}</p>}
          <div className="vi-bous-pil">{B.piliers.map(([t, d]) => <div key={t}><b>{t}</b><span>{d}</span></div>)}</div>
          <p className="vi-bous-inv"><b>Notre verrou.</b> {B.verrou}</p>
          <p className="vi-bous-inv">{B.niche}</p>
          <p className="vi-bous-test"><span className="mono">AVANT CHAQUE CHANTIER</span>{B.test}</p>
          <p className="vi-bous-pas"><span className="mono">CE QU'ON NE DEVIENT PAS</span>{B.pas.join(" · ")}</p>
          <div className="vi-bous-acts"><button type="button" className="at-btn ghost" onClick={edit} data-testid="vision-boussole-modifier">Modifier la Boussole</button></div>
        </div>
      )}
    </details>
  );
}
