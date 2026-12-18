import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { copierTexte } from "@/lib/copier";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { IoAdd, IoArrowBack, IoCheckmark, IoChevronBack, IoChevronForward, IoClose, IoCopyOutline, IoEyeOutline, IoHeartOutline, IoHelpCircleOutline, IoLockClosedOutline, IoChatbubbleOutline, IoTrashOutline, IoArrowRedo } from "react-icons/io5";
import { cleanHtml } from "@/lib/manuscrit";
import { cleanScript } from "@/lib/scenario";
import "@/components/atelier/manuscritBeta.css";

// ============ Notes, bêta-lecture et retours d'un manuscrit ============
// Les notes : privées, accrochées à un passage (la citation) et à un chapitre.
// La bêta-lecture : des lecteurs nommés, un lien privé chacun, révocable ; ils lisent sur la Station, leur nom en filigrane,
// sans téléchargement ni copie, et laissent des retours (remarque, question, « j'aime », avis de fin de chapitre).
// Les retours : un statut chacun (à traiter, corrigé, gardé tel quel), rangés par version (V1, V2…).

const KINDS = { note: ["Remarque", IoChatbubbleOutline], question: ["Question", IoHelpCircleOutline], aime: ["J'aime", IoHeartOutline], chapitre: ["Avis sur le chapitre", IoChatbubbleOutline] };
const STATUS = [["a_traiter", "À traiter"], ["corrige", "Corrigé"], ["garde", "Gardé tel quel"]];
const ago = (d) => { if (!d) return ""; const s = (Date.now() - new Date(d).getTime()) / 1000; if (s < 90) return "à l'instant"; if (s < 3600) return `il y a ${Math.round(s / 60)} min`; if (s < 86400) return `il y a ${Math.round(s / 3600)} h`; return new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }); };
const uid = () => Math.random().toString(36).slice(2, 10);

/* ---------- Le panneau dans le manuscrit ---------- */
export function RetoursPanel({ store, ms, getMs, saveMs, chs, ci, scr, quote, goTo, flush }) {
  const [tab, setTab] = useState("notes");
  const [data, setData] = useState({ invites: [], retours: [] }); const [loading, setLoading] = useState(true);
  const [txt, setTxt] = useState(""); const [q] = useState(() => quote()); const [name, setName] = useState(""); const [filt, setFilt] = useState("a_traiter");
  const [reading, setReading] = useState(null);
  const M = ms.fields.manuscrit; const notes = M.notes || [];
  // les retours de toutes les versions du même manuscrit (V1, V2…)
  const versions = useMemo(() => { const g = M.vgroup; return g ? store.list.filter((m) => (m.fields.manuscrit.vgroup || m.id) === g) : [ms]; }, [store.list, M.vgroup, ms]);
  const load = useCallback(async () => {
    if (!store.beta) { setLoading(false); return; }
    try { const all = await Promise.all(versions.map((v) => store.beta.list(v).then((r) => ({ ...r, v })).catch(() => ({ invites: [], retours: [], v }))));
      setData({ invites: all.find((x) => x.v.id === ms.id)?.invites || [], retours: all.flatMap((x) => x.retours.map((r) => ({ ...r, msId: x.v.id, cur: x.v.id === ms.id }))) });
    } finally { setLoading(false); } }, [store, versions, ms.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [load]);

  const addNote = async () => { const t = txt.trim(); if (!t) return; await saveMs({ notes: [{ id: uid(), text: t.slice(0, 4000), quote: q, ci, at: new Date().toISOString(), done: false }, ...notes] }); setTxt(""); toast("Note ajoutée"); };
  const setNote = (id, o) => saveMs({ notes: (getMs().fields.manuscrit.notes || []).map((n) => (n.id === id ? { ...n, ...o } : n)) });
  const delNote = (id) => saveMs({ notes: (getMs().fields.manuscrit.notes || []).filter((n) => n.id !== id) });
  const invite = async () => { const n = name.trim(); if (!n) return; try { await flush(); const i = await store.beta.invite(ms, n); setName(""); await load(); copy(i.token, n); } catch (e) { toast.error(e?.response?.data?.detail || "L'invitation n'a pas pu être créée"); } };
  const copy = async (token, who) => { const link = store.beta.link(token); try { await copierTexte(link); toast(`Lien de ${who} copié : envoie-le lui, à lui seul`); } catch (_) { window.prompt?.("Le lien privé", link); } };
  const revoke = async (i) => { await store.beta.revoke(ms, i.id); await load(); toast(`Le lien de ${i.name} ne fonctionne plus`); };
  const setSt = async (r, st) => { await store.beta.setRetour({ id: r.msId }, r.id, st); setData((d) => ({ ...d, retours: d.retours.map((x) => (x.id === r.id ? { ...x, status: st } : x)) })); };
  const delR = async (r) => { await store.beta.delRetour({ id: r.msId }, r.id); setData((d) => ({ ...d, retours: d.retours.filter((x) => x.id !== r.id) })); };
  const openAs = async (i) => { try { await flush(); setReading({ token: i.token, data: await store.beta.read(i.token) }); } catch (_) { toast.error("Ce lien n'est plus actif"); } };

  const rets = data.retours.filter((r) => filt === "tous" || (r.status || "a_traiter") === filt);
  const todo = data.retours.filter((r) => (r.status || "a_traiter") === "a_traiter").length;
  const active = data.invites.filter((i) => !i.revoked);
  const chT = (i) => (scr ? "" : chs[i]?.node.title ? `Ch. ${i + 1} · ${chs[i].node.title}` : `Ch. ${i + 1}`);
  return (
    <div className="btp">
      <nav className="btp-tabs" role="tablist">
        {[["notes", `Notes${notes.length ? ` · ${notes.filter((n) => !n.done).length}` : ""}`], ["lecteurs", `Bêta-lecteurs${active.length ? ` · ${active.length}` : ""}`], ["retours", `Retours${todo ? ` · ${todo}` : ""}`]].map(([k, n]) =>
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)} data-testid={`bt-tab-${k}`}>{n}</button>)}
      </nav>

      {tab === "notes" && <>
        <p className="msx-m">Tes notes de travail, visibles par toi seul. Sélectionne un passage avant d'ouvrir ce panneau : la note s'y accroche.</p>
        {q && <blockquote className="btp-q">« {q.length > 140 ? q.slice(0, 140) + "…" : q} »</blockquote>}
        <textarea className="ax-in btp-ta" rows={3} value={txt} maxLength={4000} onChange={(e) => setTxt(e.target.value)} placeholder={q ? "Ce que tu veux changer ici…" : "Une idée, une chose à vérifier, à réécrire…"} data-testid="bt-note-txt" />
        <button className="msx-pri msx-wide" onClick={addNote} disabled={!txt.trim()} data-testid="bt-note-add"><IoAdd size={15} /> Ajouter la note</button>
        {notes.map((n) => <div key={n.id} className={"btp-card" + (n.done ? " done" : "")}>
          <small className="mono">{scr ? "" : `CH. ${(n.ci ?? 0) + 1} · `}{ago(n.at).toUpperCase()}</small>
          {n.quote && <blockquote className="btp-q">« {n.quote.length > 120 ? n.quote.slice(0, 120) + "…" : n.quote} »</blockquote>}
          <p>{n.text}</p>
          <div className="btp-acts">{n.quote && <button onClick={() => goTo(n.ci, n.quote)}><IoArrowRedo size={13} /> Aller au passage</button>}<button onClick={() => setNote(n.id, { done: !n.done })}><IoCheckmark size={13} /> {n.done ? "À refaire" : "Fait"}</button><button onClick={() => delNote(n.id)} aria-label="Supprimer la note"><IoTrashOutline size={13} /></button></div>
        </div>)}
        {!notes.length && <p className="msx-m">Aucune note pour l'instant.</p>}
      </>}

      {tab === "lecteurs" && <>
        <p className="msx-m">Invite tes bêta-lecteurs un par un : chacun reçoit son propre lien privé, pour cette version ({M.vlabel || "V1"}). Tu peux couper un lien à tout moment.</p>
        <div className="btp-sec"><IoLockClosedOutline size={15} /><span>Ils lisent sur ta Station, sans compte. Pas de téléchargement, pas d'export, pas de copie ; leur nom est écrit en filigrane sur les pages.</span></div>
        <div className="btp-row"><input className="ax-in" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") invite(); }} placeholder="Le nom du lecteur (Étienne, Camila…)" data-testid="bt-name" /><button className="msx-pri" onClick={invite} disabled={!name.trim()} data-testid="bt-invite">Inviter</button></div>
        {loading && <p className="msx-m">…</p>}
        {data.invites.map((i) => <div key={i.id} className={"btp-card" + (i.revoked ? " done" : "")} data-testid={`bt-inv-${i.id}`}>
          <b>{i.name}</b><small className="mono">{i.revoked ? "LIEN COUPÉ" : i.seen ? `LU ${ago(i.seen).toUpperCase()}` : "PAS ENCORE OUVERT"} · {data.retours.filter((r) => r.invite_id === i.id).length} RETOUR(S)</small>
          {!i.revoked && <div className="btp-acts"><button onClick={() => copy(i.token, i.name)}><IoCopyOutline size={13} /> Copier son lien</button><button onClick={() => openAs(i)} data-testid={`bt-as-${i.id}`}><IoEyeOutline size={13} /> Voir comme {i.name.split(" ")[0]}</button><button onClick={() => revoke(i)}><IoClose size={13} /> Couper</button></div>}
        </div>)}
      </>}

      {tab === "retours" && <>
        <div className="msx-chips">{[...STATUS, ["tous", "Tous"]].map(([k, n]) => <button key={k} className={"msx-chip" + (filt === k ? " on" : "")} onClick={() => setFilt(k)}>{n} · {k === "tous" ? data.retours.length : data.retours.filter((r) => (r.status || "a_traiter") === k).length}</button>)}</div>
        {versions.length > 1 && <p className="msx-m">Les retours de toutes les versions sont ici : ceux d'une autre version portent son nom.</p>}
        {!rets.length && <p className="msx-m">{data.retours.length ? "Rien dans ce filtre." : "Pas encore de retour. Invite un bêta-lecteur dans l'onglet d'à côté."}</p>}
        {rets.map((r) => { const [kn, KI] = KINDS[r.kind] || KINDS.note; return (
          <div key={r.id} className={"btp-card k-" + r.kind} data-testid={`bt-ret-${r.id}`}>
            <small className="mono"><KI size={12} /> {kn.toUpperCase()} · {r.who}{!r.cur ? ` · ${r.version}` : ""}{chT(r.ci) ? ` · ${chT(r.ci).toUpperCase()}` : ""} · {ago(r.at).toUpperCase()}</small>
            {r.quote && <blockquote className="btp-q">« {r.quote.length > 160 ? r.quote.slice(0, 160) + "…" : r.quote} »</blockquote>}
            {r.text && <p>{r.text}</p>}
            <div className="btp-acts">{r.cur && r.quote && <button onClick={() => goTo(r.ci, r.quote)}><IoArrowRedo size={13} /> Aller au passage</button>}
              {STATUS.map(([k, n]) => <button key={k} className={(r.status || "a_traiter") === k ? "on" : ""} onClick={() => setSt(r, k)}>{n}</button>)}
              <button onClick={() => delR(r)} aria-label="Supprimer le retour"><IoTrashOutline size={13} /></button></div>
          </div>); })}
      </>}
      {reading && <BetaReader data={reading.data} preview onClose={() => { setReading(null); load(); }} onSend={(body) => store.beta.post(reading.token, body)} />}
    </div>
  );
}

/* ---------- La lecture d'un bêta-lecteur (la page publique, et « Voir comme lui ») ---------- */
export function BetaReader({ data, onSend, onClose = null, preview = false }) {
  const [ci, setCi] = useState(0); const [sel, setSel] = useState(null); const [form, setForm] = useState(null); const [sent, setSent] = useState(0); const [busy, setBusy] = useState(false);
  const body = useRef(null); const scr = data.kind === "scenario";
  const ch = data.chapters[ci] || { title: "", html: "" };
  // nettoyé encore ici (le serveur l'a déjà fait) : rien d'exécutable n'entre dans la page
  const html = useMemo(() => (scr ? cleanScript(ch.html) : cleanHtml(ch.html)), [ch.html, scr]);
  const stop = (e) => { e.preventDefault(); toast("Le texte reste sur la Station : il ne se copie pas"); };
  useEffect(() => { const on = () => { const s = window.getSelection(); if (!s.rangeCount || s.isCollapsed || !body.current?.contains(s.anchorNode)) { setSel(null); return; } const t = s.toString().replace(/\s+/g, " ").trim(); if (t.length < 2) { setSel(null); return; } const r = s.getRangeAt(0).getBoundingClientRect(); setSel({ t: t.slice(0, 400), x: r.left + r.width / 2, y: r.top }); };
    document.addEventListener("selectionchange", on); return () => document.removeEventListener("selectionchange", on); }, []);
  useEffect(() => { body.current?.scrollTo?.(0, 0); window.scrollTo?.(0, 0); }, [ci]);
  const send = async () => { if (busy) return; const f = form; if (!f.text.trim() && f.kind !== "aime") return; setBusy(true);
    try { await onSend({ kind: f.kind, text: f.text.trim(), quote: f.quote || "", ci }); setSent((n) => n + 1); setForm(null); setSel(null); window.getSelection().removeAllRanges(); toast("Envoyé à l'auteur, merci"); }
    catch (e) { toast.error(e?.response?.data?.detail || e?.message || "Le retour n'est pas parti"); } setBusy(false); };
  const marks = Array.from({ length: 36 });
  const node = (
    <div className={"btr" + (scr ? " is-sc" : "") + (preview ? " preview" : "")} onCopy={stop} onCut={stop} onContextMenu={(e) => e.preventDefault()} onDragStart={(e) => e.preventDefault()} data-testid="beta-reader">
      <header className="btr-top">
        {onClose && <button className="btr-ib" onClick={onClose} aria-label="Revenir"><IoArrowBack size={16} /></button>}
        <div className="btr-tt"><span className="mono">BÊTA-LECTURE · {data.version} · LU PAR {String(data.reader).toUpperCase()}</span><b>{data.title}</b></div>
        <span className="grow" />
        {!scr && data.chapters.length > 1 && <div className="btr-nav"><button className="btr-ib" disabled={ci === 0} onClick={() => setCi(ci - 1)} aria-label="Chapitre précédent"><IoChevronBack size={16} /></button><span className="mono">{ci + 1} / {data.chapters.length}</span><button className="btr-ib" disabled={ci >= data.chapters.length - 1} onClick={() => setCi(ci + 1)} aria-label="Chapitre suivant"><IoChevronForward size={16} /></button></div>}
      </header>
      {preview && <p className="btr-pv mono">TU VOIS EXACTEMENT CE QUE VOIT {String(data.reader).toUpperCase()} · LES RETOURS ENVOYÉS ICI ARRIVENT POUR DE VRAI</p>}
      <div className="btr-wm" aria-hidden="true">{marks.map((_, i) => <span key={i}>{data.reader} · bêta-lecture privée</span>)}</div>
      <article className="btr-page" ref={body}>
        {ci === 0 && <div className="btr-head"><h1>{data.title}</h1>{data.author && <p>{data.author}</p>}<small className="mono">Sélectionne un passage pour laisser une remarque, une question ou un « j'aime ».</small></div>}
        {!scr && ch.title && <h2 className="btr-ch">{ch.title}</h2>}
        <div className="btr-txt" dangerouslySetInnerHTML={{ __html: html }} />
        <div className="btr-end">
          <p className="mono">{scr ? "TON AVIS SUR LE SCÉNARIO" : `TON AVIS SUR CE CHAPITRE${data.chapters.length > 1 ? ` (${ci + 1})` : ""}`}</p>
          <button className="btr-pri" onClick={() => setForm({ kind: "chapitre", text: "", quote: "" })} data-testid="beta-avis">Écrire mon avis</button>
          {!scr && ci < data.chapters.length - 1 && <button className="btr-gh" onClick={() => setCi(ci + 1)}>Chapitre suivant <IoChevronForward size={14} /></button>}
          {sent > 0 && <small className="mono">{sent} RETOUR{sent > 1 ? "S" : ""} ENVOYÉ{sent > 1 ? "S" : ""} · MERCI</small>}
        </div>
      </article>
      {sel && !form && <div className="btr-bub" style={{ left: Math.max(90, Math.min(window.innerWidth - 90, sel.x)), top: Math.max(70, sel.y - 52) }} onMouseDown={(e) => e.preventDefault()}>
        <button onClick={() => setForm({ kind: "note", text: "", quote: sel.t })} data-testid="beta-comment"><IoChatbubbleOutline size={15} /> Remarque</button>
        <button onClick={() => setForm({ kind: "question", text: "", quote: sel.t })}><IoHelpCircleOutline size={15} /> Question</button>
        <button onClick={() => setForm({ kind: "aime", text: "", quote: sel.t })}><IoHeartOutline size={15} /> J'aime</button>
      </div>}
      {form && <div className="btr-form" role="dialog" aria-label="Ton retour">
        <div className="btr-fk">{["note", "question", "aime"].concat(form.kind === "chapitre" ? ["chapitre"] : []).filter((k) => form.kind === "chapitre" ? k === "chapitre" : true).map((k) => { const [n, I] = KINDS[k]; return <button key={k} className={form.kind === k ? "on" : ""} onClick={() => setForm({ ...form, kind: k })}><I size={14} /> {n}</button>; })}</div>
        {form.quote && <blockquote>« {form.quote.length > 160 ? form.quote.slice(0, 160) + "…" : form.quote} »</blockquote>}
        <textarea autoFocus rows={4} maxLength={2000} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} placeholder={form.kind === "aime" ? "Pourquoi ça te plaît (facultatif)" : form.kind === "question" ? "Ta question à l'auteur" : form.kind === "chapitre" ? "Ce que tu as ressenti, ce qui t'a perdu, ce qui t'a tenu…" : "Ta remarque sur ce passage"} data-testid="beta-text" />
        <div className="btr-fa"><button className="btr-gh" onClick={() => setForm(null)}>Annuler</button><button className="btr-pri" onClick={send} disabled={busy || (!form.text.trim() && form.kind !== "aime")} data-testid="beta-send">{busy ? "…" : "Envoyer à l'auteur"}</button></div>
      </div>}
    </div>
  );
  return preview ? createPortal(node, document.querySelector(".at-root") || document.body) : node;
}

/* ---------- La page publique : /beta/:token ---------- */
export default function BetaPage({ token, load, send }) {
  const [st, setSt] = useState({ loading: true });
  useEffect(() => { let ok = true; load(token).then((d) => ok && setSt({ data: d })).catch(() => ok && setSt({ err: true })); return () => { ok = false; }; }, [token, load]);
  if (st.loading) return <div className="btr-msg mono">OUVERTURE DU MANUSCRIT…</div>;
  if (st.err) return <div className="btr-msg"><IoLockClosedOutline size={22} /><b>Ce lien n'est plus actif</b><span>Demande à l'auteur de t'envoyer un nouveau lien.</span></div>;
  return <BetaReader data={st.data} onSend={(b) => send(token, b)} />;
}
