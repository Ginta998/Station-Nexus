import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { IoAdd, IoChevronDown, IoChevronForward, IoPersonOutline, IoLocationOutline, IoDocumentTextOutline, IoGitCompareOutline, IoClose } from "react-icons/io5";
import { BUILTIN_TEMPLATES, templateToHtml } from "@/lib/templates";
import { cleanHtml, fmtN, words } from "@/lib/manuscrit";

// ============ EN MARGE DU MANUSCRIT ============
// Les fiches (personnages, lieux) et les trames du roman, à côté du texte, sans quitter la page.
// La note du chapitre : ce qu'on veut se rappeler en l'écrivant (le public ne la voit jamais).
// Les versions d'une scène : garder un état, en essayer un autre, comparer mot à mot, revenir.

const plain = (h) => String(h || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/\s+/g, " ").trim();
const tpl = (id) => BUILTIN_TEMPLATES.find((t) => t.id === id);
// les templates du roman, intégrés ici : ceux qui servent quand on écrit un livre
export const MODELES = {
  character: [["personnage-express", "Personnage express", "L'essentiel en 6 champs"], ["fiche-personnage", "Fiche personnage complète", "Identité, apparence, passé"]],
  place: [["fiche-lieu", "Fiche lieu", "Un lieu qui raconte quelque chose"], ["fiche-monde", "Fiche monde", "Le socle de ton univers"]],
  note: [["kit-narratif", "Kit narratif", "L'ADN de l'histoire en 7 lignes"], ["structure-3-actes", "Structure en 3 actes", "Mise en place, confrontation, résolution"], ["beat-sheet", "Beat sheet", "Les battements clés"], ["arc-personnage", "Arc de personnage", "La transformation du héros"], ["voix-dialogue", "Voix et dialogue", "Comment un personnage parle"]],
};
const GROUPES = [["character", "Personnages", IoPersonOutline], ["place", "Lieux", IoLocationOutline], ["note", "Trames", IoDocumentTextOutline]];

/* ---------- Le panneau « En marge » ---------- */
export function FichesPanel({ store, ms, ch, chText, saveMs, read }) {
  const [, force] = useState(0);
  const list = store.fiches ? store.fiches(ms) : [];
  const [open, setOpen] = useState(null); const [edit, setEdit] = useState(null); const [neuf, setNeuf] = useState(null); const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(ch?.node.note || ""); // le panneau est recréé à chaque chapitre (key), la note suit
  const edR = useRef(null);
  const txt = (chText() || "").toLocaleLowerCase("fr");
  const cite = (f) => { const n = String(f.title || "").trim().toLocaleLowerCase("fr"); if (n.length < 2 || !txt) return 0; let k = 0, i = txt.indexOf(n); while (i >= 0 && k < 99) { k++; i = txt.indexOf(n, i + n.length); } return k; };

  const saveNote = async () => {
    const plan = (ms.fields.manuscrit.plan || []).map((n) => (n.id === ch.node.id ? { ...n, note: note.trim().slice(0, 4000) || undefined } : n));
    await saveMs({ plan }); toast("Note du chapitre enregistrée");
  };
  const creer = async (kind, id) => {
    const t = tpl(id); const nom = String(neuf?.nom || "").trim() || (kind === "character" ? "Nouveau personnage" : kind === "place" ? "Nouveau lieu" : t?.name || "Trame");
    if (busy) return; setBusy(true);
    try { const it = await store.createFiche(ms, { kind, title: nom, content: t ? templateToHtml(t) : "<p></p>" }); setNeuf(null); setOpen(it.id); force((n) => n + 1); toast(`« ${nom} » est dans tes fiches`); }
    catch (_) { toast.error("La fiche n'a pas pu être créée"); }
    setBusy(false);
  };
  const enregistrer = async (f) => {
    const html = cleanHtml(edR.current?.innerHTML || ""); if (busy) return; setBusy(true);
    try { await store.saveFiche({ ...f, content: html }); setEdit(null); force((n) => n + 1); toast("Fiche enregistrée"); }
    catch (_) { toast.error("La fiche n'a pas pu être enregistrée"); }
    setBusy(false);
  };

  return (
    <div className="mf" data-testid="ms-fiches">
      {ch && <section className="mf-note">
        <p className="mono msx-lab" style={{ marginTop: 0 }}>// NOTE DU CHAPITRE · {String(ch.node.title || "").toLocaleUpperCase("fr")}</p>
        <textarea className="ax-in mf-ta" rows={4} value={note} maxLength={4000} disabled={read} onChange={(e) => setNote(e.target.value)} placeholder="Ce que tu veux te rappeler en l'écrivant : l'enjeu, un détail à placer, une question. Tes lecteurs ne la voient jamais." data-testid="ms-note" />
        {(note.trim() !== (ch.node.note || "").trim()) && <button className="msx-pri msx-wide" onClick={saveNote} data-testid="ms-note-ok">Enregistrer la note</button>}
      </section>}

      {GROUPES.map(([kind, titre, Ic]) => { const L = list.filter((f) => f.kind === kind); return (
        <section key={kind} className="mf-gr">
          <p className="mono msx-lab">// {titre.toLocaleUpperCase("fr")} {L.length ? `· ${L.length}` : ""}</p>
          {!L.length && <p className="msx-m">{kind === "note" ? "Une trame aide à tenir l'histoire : choisis-en une plus bas." : `Pas encore de fiche. ${kind === "character" ? "Un personnage" : "Un lieu"} en deux lignes suffit pour commencer.`}</p>}
          {L.map((f) => { const n = kind === "note" ? 0 : cite(f); const on = open === f.id; return (
            <div key={f.id} className={"mf-f" + (on ? " on" : "")}>
              <button className="mf-fh" onClick={() => { setOpen(on ? null : f.id); setEdit(null); }} aria-expanded={on} data-testid={`ms-fiche-${f.id}`}>
                <Ic size={15} /><b>{f.title || "Sans nom"}</b>{n > 0 && <em className="mono" title="Nombre de fois où son nom apparaît dans ce chapitre">{n}× ici</em>}{on ? <IoChevronDown size={14} /> : <IoChevronForward size={14} />}
              </button>
              {on && (edit === f.id
                ? <><div ref={edR} className="mf-body mf-edit" contentEditable suppressContentEditableWarning dangerouslySetInnerHTML={{ __html: cleanHtml(f.content || "") || "<p><br></p>" }} data-testid="ms-fiche-edit" />
                    <div className="msx-rowb"><button className="ax-ghost" onClick={() => setEdit(null)}>Annuler</button><button className="msx-pri" onClick={() => enregistrer(f)} disabled={busy} data-testid="ms-fiche-ok">Enregistrer</button></div></>
                : <><div className="mf-body" dangerouslySetInnerHTML={{ __html: cleanHtml(f.content || "") || "<p><em>Vide pour l'instant.</em></p>" }} />
                    {!read && <button className="ax-ghost msx-wide" onClick={() => setEdit(f.id)} data-testid="ms-fiche-mod">Modifier la fiche</button>}</>)}
            </div>); })}
          {!read && (neuf?.kind === kind
            ? <div className="mf-new" data-testid={`ms-fiche-new-${kind}`}>
                {kind !== "note" && <input className="ax-in" autoFocus maxLength={80} value={neuf.nom || ""} onChange={(e) => setNeuf({ ...neuf, nom: e.target.value })} placeholder={kind === "character" ? "Son nom" : "Le nom du lieu"} aria-label="Nom" data-testid="ms-fiche-nom" />}
                <p className="mono msx-lab" style={{ margin: "8px 0 4px" }}>PARTIR D'UN MODÈLE</p>
                {MODELES[kind].map(([id, nom, d]) => <button key={id} className="mf-tpl" onClick={() => creer(kind, id)} disabled={busy} data-testid={`ms-tpl-${id}`}><b>{nom}</b><small>{d}</small></button>)}
                {kind !== "note" && <button className="mf-tpl" onClick={() => creer(kind, null)} disabled={busy}><b>Page blanche</b><small>Juste le nom, tu écris le reste</small></button>}
                <button className="ax-ghost msx-wide" onClick={() => setNeuf(null)}>Annuler</button>
              </div>
            : <button className="mf-add" onClick={() => setNeuf({ kind, nom: "" })} data-testid={`ms-fiche-add-${kind}`}><IoAdd size={14} /> {kind === "character" ? "Un personnage" : kind === "place" ? "Un lieu" : "Une trame"}</button>)}
        </section>); })}
      <p className="msx-m mf-pied">Les fiches sont rangées avec ce livre{ms.universe_id ? " et son univers" : ""} dans ton Nexus Drive. Les lecteurs ne les voient pas.</p>
    </div>
  );
}

/* ---------- La comparaison mot à mot ---------- */
const toks = (s) => plain(s).match(/\s+|[^\s]+/g) || [];
export function diffMots(a, b) {
  const A = toks(a), B = toks(b); let p = 0; while (p < A.length && p < B.length && A[p] === B[p]) p++;
  let s = 0; while (s < A.length - p && s < B.length - p && A[A.length - 1 - s] === B[B.length - 1 - s]) s++;
  const a2 = A.slice(p, A.length - s), b2 = B.slice(p, B.length - s); const out = [];
  if (p) out.push(["=", A.slice(0, p).join("")]);
  if (a2.length * b2.length > 4e6) { if (a2.length) out.push(["-", a2.join("")]); if (b2.length) out.push(["+", b2.join("")]); }
  else {
    const n = a2.length, m = b2.length; const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a2[i] === b2[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    let i = 0, j = 0; const add = (k, t) => { const l = out[out.length - 1]; if (l && l[0] === k) l[1] += t; else out.push([k, t]); };
    while (i < n && j < m) { if (a2[i] === b2[j]) { add("=", a2[i]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) { add("-", a2[i]); i++; } else { add("+", b2[j]); j++; } }
    while (i < n) add("-", a2[i++]); while (j < m) add("+", b2[j++]);
  }
  if (s) { const l = out[out.length - 1], t = A.slice(A.length - s).join(""); if (l && l[0] === "=") l[1] += t; else out.push(["=", t]); }
  return out;
}
export function Comparaison({ avant, apres, labA, labB, onClose }) {
  const d = useMemo(() => diffMots(avant, apres), [avant, apres]);
  const plus = d.filter((x) => x[0] === "+").reduce((n, x) => n + words(x[1]), 0), moins = d.filter((x) => x[0] === "-").reduce((n, x) => n + words(x[1]), 0);
  // les longs passages identiques se replient : on voit d'abord ce qui change
  const court = (t) => (t.length > 420 ? <>{t.slice(0, 160)}<span className="mf-cut"> […] </span>{t.slice(-160)}</> : t);
  return (
    <div className="mf-cmp" data-testid="ms-cmp">
      <div className="mf-cmph"><p className="mono msx-lab" style={{ margin: 0 }}><IoGitCompareOutline size={12} /> {labA} → {labB}</p>{onClose && <button className="ax-rb msx-ib" onClick={onClose} aria-label="Fermer la comparaison"><IoClose size={15} /></button>}</div>
      <p className="msx-m mf-leg">{plus > 0 && <ins>+{fmtN(plus)} mot{plus > 1 ? "s" : ""}</ins>} {moins > 0 && <del>−{fmtN(moins)} mot{moins > 1 ? "s" : ""}</del>}{!plus && !moins ? "Aucune différence de mots" : ""}</p>
      <div className="mf-cmpb">{d.map(([k, t], i) => (k === "=" ? <span key={i}>{court(t)}</span> : k === "+" ? <ins key={i}>{t}</ins> : <del key={i}>{t}</del>))}</div>
    </div>
  );
}

/* ---------- Les versions d'une scène ---------- */
const MAXV = 12;
export function VersionsScene({ store, getStore, flush, chScenes, onRestored, demo }) {
  const S = () => (getStore ? getStore() : store);
  const sc0 = chScenes(); const [sid, setSid] = useState(sc0[0]?.id || ""); const [lab, setLab] = useState(""); const [cmp, setCmp] = useState(null); const [ask, setAsk] = useState(null); const [busy, setBusy] = useState(false); const [, force] = useState(0);
  const sc = store.scenes.get(sid); const vs = (sc?.fields?.variantes || []);
  if (!sc0.length) return null;
  const garder = async () => { if (busy || !sc) return; setBusy(true);
    try { await flush(); await new Promise((r) => setTimeout(r, 60)); const cur = S().scenes.get(sid) || sc; const v = { id: "v" + Date.now().toString(36), label: lab.trim().slice(0, 40) || `Version ${vs.length + 1}`, at: new Date().toISOString(), content: cur.content || "" };
      await S().saveScene({ ...cur, fields: { ...(cur.fields || {}), variantes: [v, ...(cur.fields?.variantes || [])].slice(0, MAXV) } }); setLab(""); force((n) => n + 1); toast(`« ${v.label} » gardée : tu peux réécrire la scène sans la perdre`); }
    catch (_) { toast.error("La version n'a pas pu être gardée"); } setBusy(false); };
  const revenir = async (v) => { if (busy) return; setBusy(true);
    try { await flush(); await new Promise((r) => setTimeout(r, 60)); const cur = S().scenes.get(sid) || sc; const avant = { id: "v" + Date.now().toString(36), label: "Avant le retour à « " + v.label + " »", at: new Date().toISOString(), content: cur.content || "" };
      await S().saveScene({ ...cur, content: v.content, fields: { ...(cur.fields || {}), variantes: [avant, ...(cur.fields?.variantes || [])].slice(0, MAXV) } }); setAsk(null); setCmp(null); toast(`Scène revenue à « ${v.label} » : l'état d'avant est gardé dans la liste`); onRestored && onRestored(); }
    catch (_) { toast.error("Le retour n'a pas pu se faire"); } setBusy(false); };
  const suppr = async (v) => { const cur = S().scenes.get(sid) || sc; await S().saveScene({ ...cur, fields: { ...(cur.fields || {}), variantes: (cur.fields?.variantes || []).filter((x) => x.id !== v.id) } }); force((n) => n + 1); };
  return (
    <div className="msx-hist mf-vs" data-testid="ms-vscene">
      <p className="mono msx-lab">LES VERSIONS D'UNE SCÈNE</p>
      {sc0.length > 1 && <select className="ax-in" value={sid} onChange={(e) => { setSid(e.target.value); setCmp(null); setAsk(null); }} aria-label="La scène" data-testid="ms-vscene-sel">{sc0.map((n) => <option key={n.id} value={n.id}>{n.title || "Scène"}</option>)}</select>}
      <p className="msx-m">Garde l'état de la scène avant d'essayer autre chose (une fin plus sombre, un autre point de vue). Tu compares mot à mot et tu reviens quand tu veux.</p>
      <div className="mf-garder"><input className="ax-in" value={lab} maxLength={40} onChange={(e) => setLab(e.target.value)} placeholder={`Version ${vs.length + 1}`} aria-label="Nom de la version" data-testid="ms-vscene-nom" /><button className="msx-pri" onClick={garder} disabled={busy || !sc} data-testid="ms-vscene-garder">Garder</button></div>
      {vs.map((v) => (
        <div key={v.id} className="msx-hrow mf-vrow">
          <span><b>{v.label}</b><small>{new Date(v.at).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · {fmtN(words(v.content))} mots</small></span>
          {ask === v.id ? <span className="msx-rowb"><button className="ax-ghost" onClick={() => setAsk(null)}>Non</button><button className="msx-pri" onClick={() => revenir(v)} disabled={busy} data-testid="ms-vscene-go">Revenir</button></span>
            : <span className="mf-vact"><button className="msx-vmini" onClick={() => setCmp(cmp?.id === v.id ? null : v)} data-testid={`ms-vscene-cmp-${v.id}`}>Comparer</button><button className="msx-vmini" onClick={() => setAsk(v.id)}>Revenir</button><button className="msx-vmini" onClick={() => suppr(v)} aria-label={`Supprimer ${v.label}`}>×</button></span>}
          {cmp?.id === v.id && <Comparaison avant={v.content} apres={(store.scenes.get(sid) || sc)?.content || ""} labA={v.label} labB="aujourd'hui" onClose={() => setCmp(null)} />}
        </div>))}
      {demo && !vs.length && <p className="msx-m">Dans l'essai, les versions restent le temps de la visite.</p>}
    </div>
  );
}
