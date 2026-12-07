import { useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoCheckmark } from "react-icons/io5";
import { todayStr, TASK_CATS, taskCat } from "@/lib/atelier";
import { api } from "@/lib/api";

/*
  Le Cockpit qui s'adapte à la personne :
  - trois façons de travailler (tout en même temps / échéances / sessions), choisies au premier passage ;
  - la bande « Aujourd'hui » épinglée en haut de chaque vue ;
  - les couleurs par univers ou par catégorie ;
  - le lien avec Google Agenda (les événements Google s'affichent, les tâches datées peuvent y partir).
*/
export const iso = (d) => d.toLocaleDateString("sv-SE");
export const addDays = (s, n) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return iso(d); };
export const fday = (s) => (s ? new Date(s + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" }) : "");
const pad = (n) => String(n).padStart(2, "0");
const toMin = (hm) => { const [h, m] = (hm || "0:0").split(":").map(Number); return h * 60 + m; };
const toHM = (m) => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;

export const PROFILES = [
  { k: "univers", t: "Tout en même temps", d: "Plusieurs projets ouverts. Un tableau par univers, pour voir où chacun en est.", kj: "並", tab: "univers" },
  { k: "echeances", t: "Par échéances", d: "Des dates qui comptent. Une frise : ce qui tombe quand, les sorties au-dessus.", kj: "期", tab: "frise" },
  { k: "sessions", t: "Par sessions", d: "Des blocs de temps. Une semaine en heures, on glisse les tâches dans les créneaux.", kj: "刻", tab: "calendar" },
];
export const ckConf = (at) => at.config?.cockpit || {};
export const saveCk = (at, patch) => at.saveConfig({ cockpit: { ...ckConf(at), ...patch } });

// la couleur d'une tâche : celle de son univers, ou de sa catégorie
export function colorOf(at, t) {
  if (ckConf(at).colorBy === "cat") { const c = taskCat(t); return c ? TASK_CATS[c].color : ""; }
  return at.universes.find((u) => u.id === t.universe_id)?.color || "";
}
export const subsOf = (t) => (Array.isArray(t.subs) ? t.subs : []);
export const progOf = (t) => { const s = subsOf(t); return s.length ? s.filter((x) => x.d).length / s.length : t.done ? 1 : t.status === "doing" ? 0.5 : 0; };

// ---- Google Agenda : l'état et les événements d'une période (rien si non connecté)
export function useGcal(from, to) {
  const { data: st } = useQuery({ queryKey: ["gcal", "status"], queryFn: () => api.get("/atelier/calendar/status").then((r) => r.data), staleTime: 60000, retry: false });
  const on = !!st?.connected;
  const { data: evs = [] } = useQuery({ queryKey: ["gcal", "ck", from, to], enabled: on, retry: false, staleTime: 30000,
    queryFn: () => api.get("/atelier/calendar/events", { params: { start: new Date(from + "T00:00:00").toISOString(), end: new Date(to + "T23:59:59").toISOString() } }).then((r) => r.data).catch(() => []) });
  return { on, evs: on ? evs : [] };
}
const gBody = (t) => {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (!t.time) return { title: t.title, description: t.notes?.replace(/^cat:\w+\n?/, "") || "", allDay: true, tz, start: t.due, end: addDays(t.due, 1) };
  const end = toMin(t.time) + (t.dur || 60);
  return { title: t.title, description: t.notes?.replace(/^cat:\w+\n?/, "") || "", allDay: false, tz, start: `${t.due}T${t.time}:00`, end: `${end >= 1440 ? addDays(t.due, 1) : t.due}T${toHM(Math.min(end, 2879) % 1440)}:00` };
};
// enregistre la tâche, et la garde en phase avec son événement Google s'il y en a un (ou si on le demande)
export async function saveTaskSync(at, t, want) {
  let gcal = t.gcal || "";
  const keep = want === undefined ? !!gcal : want;
  try {
    if (keep && t.due) {
      if (gcal) await api.patch(`/atelier/calendar/events/${gcal}`, gBody(t));
      else gcal = (await api.post("/atelier/calendar/events", gBody(t))).data?.id || "";
    } else if (gcal) { await api.delete(`/atelier/calendar/events/${gcal}`).catch(() => {}); gcal = ""; }
  } catch (e) { if (e?.response?.status !== 409) toast.error(e?.response?.data?.detail || "Google Agenda ne répond pas"); }
  return at.saveTask({ ...t, gcal });
}
export const moveGEvent = async (qc, ev, day, startMin) => {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  let b;
  if (ev.allDay || startMin === null) b = { title: ev.title, location: ev.location, description: ev.description, allDay: true, tz, start: day, end: addDays(day, 1) };
  else {
    const len = ev.allDay ? 60 : Math.max(15, Math.round((new Date(ev.end) - new Date(ev.start)) / 60000));
    const e = startMin + len;
    b = { title: ev.title, location: ev.location, description: ev.description, allDay: false, tz, start: `${day}T${toHM(startMin)}:00`, end: `${e >= 1440 ? addDays(day, 1) : day}T${toHM(e % 1440)}:00` };
  }
  try { await api.patch(`/atelier/calendar/events/${ev.id}`, b); qc.invalidateQueries({ queryKey: ["gcal"] }); } catch (x) { toast.error(x?.response?.data?.detail || "Google Agenda ne répond pas"); }
};

// ---- le premier passage : comment tu travailles ?
export function ProfilePicker({ at, onPick, onClose }) {
  const cur = ckConf(at).profile;
  const pick = async (p) => { await saveCk(at, { profile: p.k }); onPick(p); };
  return (
    <div className="ck-prof" data-testid="cockpit-profile">
      <p className="mono ck-k">{cur ? "TA FAÇON DE TRAVAILLER" : "AVANT DE COMMENCER"}</p>
      <h2>Comment tu avances, d'habitude ?</h2>
      <p className="ck-prof-sub">Le Cockpit s'organise autour de ta réponse. Tu pourras changer quand tu veux.</p>
      <div className="ck-prof-g">
        {PROFILES.map((p) => (
          <button key={p.k} className={"ck-prof-c" + (cur === p.k ? " on" : "")} onClick={() => pick(p)} data-testid={`cockpit-profile-${p.k}`}>
            <span className="kj">{p.kj}</span><b>{p.t}</b><small>{p.d}</small>{cur === p.k && <em className="mono">ACTUEL</em>}
          </button>
        ))}
      </div>
      <button className="at-btn ghost" onClick={async () => { if (!cur) await saveCk(at, { profile: "libre" }); onClose(); }} data-testid="cockpit-profile-skip">{cur ? "Fermer" : "Je verrai plus tard"}</button>
    </div>
  );
}

// ---- la bande « Aujourd'hui », épinglée en haut des vues
export function TodayStrip({ at, onEdit }) {
  const today = todayStr();
  const now = at.tasks.filter((t) => !t.done && t.due === today).sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));
  const back = at.tasks.filter((t) => !t.done && t.due && t.due < today);
  const doneToday = at.tasks.filter((t) => t.done && t.due === today).length;
  const toggle = (t) => at.saveTask({ ...t, done: true, status: "done" });
  if (!now.length && !back.length && !doneToday) return null;
  return (
    <div className="ck-strip" data-testid="cockpit-strip">
      <p className="mono">AUJOURD'HUI{doneToday ? <i> · {doneToday} FAIT{doneToday > 1 ? "S" : ""}</i> : null}</p>
      <div className="ck-strip-l">
        {now.map((t) => <StripChip key={t.id} at={at} t={t} onEdit={onEdit} toggle={toggle} />)}
        {back.length > 0 && <span className="ck-strip-sep mono">À REPRENDRE</span>}
        {back.slice(0, 6).map((t) => <StripChip key={t.id} at={at} t={t} onEdit={onEdit} toggle={toggle} soft />)}
        {back.length > 6 && <small className="mono">+{back.length - 6}</small>}
        {!now.length && !back.length && <span className="ck-strip-calm">Tout ce qui était prévu est fait.</span>}
      </div>
    </div>
  );
}
function StripChip({ at, t, onEdit, toggle, soft }) {
  const c = colorOf(at, t);
  return (
    <span className={"ck-chip" + (soft ? " soft" : "")} style={c ? { "--c": c } : undefined}>
      <button className="ck-chip-cb" onClick={() => toggle(t)} aria-label="C'est fait"><IoCheckmark /></button>
      <button className="ck-chip-t" onClick={() => onEdit(t)}>{t.time && <i className="mono">{t.time}</i>}{t.title}</button>
    </span>
  );
}

// ---- une carte de tâche : couleur, avancement, sous-tâches
export function TaskCard({ at, t, onEdit, menu }) {
  const c = colorOf(at, t); const s = subsOf(t); const p = progOf(t);
  const u = at.universes.find((x) => x.id === t.universe_id);
  const soft = t.due && t.due < todayStr() && !t.done;
  return (
    <div className={"ck-card" + (soft ? " soft" : "")} style={c ? { "--c": c } : undefined} draggable onDragStart={(e) => e.dataTransfer.setData("text/ck-task", t.id)} {...(menu || {})} onClick={() => onEdit(t)} data-testid={`cockpit-card-${t.id}`}>
      <b>{t.title}</b>
      <small className="mono">{[u?.name, t.group, t.due && fday(t.due) + (t.time ? " · " + t.time : "")].filter(Boolean).join(" · ")}{soft && <em> · À REPRENDRE</em>}</small>
      {(s.length > 0 || t.status === "doing") && <div className="ck-prog"><span style={{ width: `${Math.round(p * 100)}%` }} />{s.length > 0 && <i className="mono">{s.filter((x) => x.d).length}/{s.length}</i>}</div>}
    </div>
  );
}

// ---- « Tout en même temps » : un tableau par univers
export function CockpitUnivers({ at, onEdit }) {
  const [showDone, setShowDone] = useState(false);
  const cols = [...at.universes.map((u) => ({ id: u.id, name: u.name, color: u.color, kj: u.kanji })), { id: "", name: "Sans univers", color: "" }];
  const drop = (uid) => (e) => { const t = at.tasks.find((x) => x.id === e.dataTransfer.getData("text/ck-task")); if (t && (t.universe_id || "") !== uid) at.saveTask({ ...t, universe_id: uid || null }); };
  const of = (uid) => at.tasks.filter((t) => (t.universe_id || "") === uid);
  const shown = cols.filter((c) => of(c.id).length || c.id);
  return (
    <div className="ck-uv" data-testid="cockpit-univers">
      <div className="ck-uv-h"><div className="ck-seg"><button className={showDone ? "" : "on"} onClick={() => setShowDone(false)}>En cours</button><button className={showDone ? "on" : ""} onClick={() => setShowDone(true)}>Avec ce qui est fait</button></div></div>
      <div className="ck-uv-g">
        {shown.map((c) => { const all = of(c.id); const open = all.filter((t) => !t.done).sort((a, b) => (a.due || "9").localeCompare(b.due || "9")); const done = all.length - open.length; return (
          <div key={c.id || "none"} className="ck-uv-c" style={c.color ? { "--c": c.color } : undefined} onDragOver={(e) => e.preventDefault()} onDrop={drop(c.id)} data-testid={`cockpit-uv-${c.id || "none"}`}>
            <header>{c.kj && <span className="kj">{c.kj}</span>}<b>{c.name}</b><i className="mono">{done}/{all.length}</i></header>
            <div className="ck-prog big"><span style={{ width: all.length ? `${(done / all.length) * 100}%` : 0 }} /></div>
            {open.map((t) => <TaskCard key={t.id} at={at} t={t} onEdit={onEdit} />)}
            {showDone && all.filter((t) => t.done).slice(-8).map((t) => <TaskCard key={t.id} at={at} t={t} onEdit={onEdit} />)}
            <button className="ck-add" onClick={() => onEdit({ title: "", due: "", status: "todo", universe_id: c.id || null })}>＋ Ajouter</button>
          </div>); })}
      </div>
      {!at.universes.length && <p className="at-empty">Crée un univers dans l'Atelier pour ranger tes tâches par projet.</p>}
    </div>
  );
}

// ---- « Par échéances » : la frise (une ligne par lot, les sorties au-dessus)
const DW = 34;
export function CockpitFrise({ at, onEdit }) {
  const today = todayStr();
  const [from, setFrom] = useState(() => addDays(today, -7));
  const N = 56; const days = Array.from({ length: N }, (_, i) => addDays(from, i)); const to = days[N - 1];
  const { evs } = useGcal(from, to);
  const scroller = useRef(null);
  const rels = at.items.flatMap((it) => [it.fields?.published].filter((p) => p?.release_at).map((p) => ({ it, d: iso(new Date(p.release_at)) }))).filter((r) => r.d >= from && r.d <= to);
  const ts = at.tasks.filter((t) => t.due && t.due >= from && t.due <= to && (!t.done || t.due >= today));
  const lots = {}; ts.forEach((t) => { (lots[t.group || ""] = lots[t.group || ""] || []).push(t); });
  const rows = Object.entries(lots).sort((a, b) => (a[0] ? 0 : 1) - (b[0] ? 0 : 1) || Math.min(...a[1].map((t) => +t.due.replace(/-/g, ""))) - Math.min(...b[1].map((t) => +t.due.replace(/-/g, ""))));
  const x = (d) => days.indexOf(d) * DW;
  // chaque tâche prend la première ligne libre : les étiquettes ne se chevauchent jamais
  const place = (list) => { const ends = []; return list.map((t) => { const a = x(t.due); const w = Math.min(190, 26 + t.title.length * 6.6); let lvl = ends.findIndex((e) => e <= a); if (lvl < 0) { lvl = ends.length; ends.push(0); } ends[lvl] = a + w + 6; return { t, lvl }; }); };
  const dropOn = (e) => { const r = e.currentTarget.getBoundingClientRect(); const i = Math.max(0, Math.min(N - 1, Math.floor((e.clientX - r.left) / DW))); const t = at.tasks.find((q) => q.id === e.dataTransfer.getData("text/ck-task")); if (t) saveTaskSync(at, { ...t, due: days[i] }); };
  return (
    <div className="ck-fr" data-testid="cockpit-frise">
      <div className="ck-cal-h"><button className="at-btn ghost" onClick={() => setFrom(addDays(from, -28))}>‹ 4 semaines</button><button className="at-btn ghost" onClick={() => setFrom(addDays(today, -7))}>Aujourd'hui</button><button className="at-btn ghost" onClick={() => setFrom(addDays(from, 28))}>4 semaines ›</button></div>
      <div className="ck-fr-w" ref={scroller}>
        <div className="ck-fr-in" style={{ width: N * DW + 170 }}>
          <div className="ck-fr-row head"><span className="ck-fr-l" />
            <div className="ck-fr-track">{days.map((d) => <span key={d} className={"ck-fr-d mono" + (d === today ? " now" : "") + ([0, 6].includes(new Date(d + "T12:00:00").getDay()) ? " we" : "")} style={{ left: x(d), width: DW }}>{d.slice(8) === "01" || d === from ? new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { month: "short" }).toUpperCase() : ""}<b>{+d.slice(8)}</b></span>)}</div>
          </div>
          {(rels.length > 0 || evs.length > 0) && <div className="ck-fr-row"><span className="ck-fr-l mono">SORTIES · RDV</span>
            <div className="ck-fr-track" style={{ height: 30 }}>
              <span className="ck-fr-now" style={{ left: x(today) + DW / 2 }} />
              {rels.map((r) => <span key={r.it.id} className="ck-fr-rel" style={{ left: x(r.d) }} title={r.it.title}>▶ {r.it.title}</span>)}
              {evs.filter((e) => days.includes(e.start.slice(0, 10))).map((e) => <span key={e.id} className="ck-fr-ev" style={{ left: x(e.start.slice(0, 10)) }} title={e.title}>{e.title}</span>)}
            </div></div>}
          {rows.map(([g, list]) => { const pl = place(list.sort((a, b) => a.due.localeCompare(b.due))); const h = Math.max(...pl.map((p) => p.lvl)) * 26 + 34; const xs = list.map((t) => x(t.due)); return (
            <div key={g || "none"} className="ck-fr-row"><span className="ck-fr-l"><b>{g || "Sans lot"}</b><i className="mono">{list.filter((t) => t.done).length}/{list.length}</i></span>
              <div className="ck-fr-track" style={{ height: h }} onDragOver={(e) => e.preventDefault()} onDrop={dropOn}>
                <span className="ck-fr-now" style={{ left: x(today) + DW / 2 }} />
                {g && list.length > 1 && <span className="ck-fr-span" style={{ left: Math.min(...xs) + DW / 2, width: Math.max(...xs) - Math.min(...xs) }} />}
                {pl.map(({ t, lvl }) => { const c = colorOf(at, t); return (
                  <button key={t.id} className={"ck-fr-t" + (t.done ? " done" : "") + (t.due < today && !t.done ? " soft" : "")} style={{ left: x(t.due) + 3, top: 4 + lvl * 26, ...(c ? { "--c": c } : {}) }} draggable onDragStart={(e) => e.dataTransfer.setData("text/ck-task", t.id)} onClick={() => onEdit(t)} title={`${t.title} · ${fday(t.due)}`}>
                    <i />{t.title}
                  </button>); })}
              </div></div>); })}
          {!rows.length && <p className="at-empty" style={{ marginLeft: 170 }}>Aucune échéance sur ces huit semaines. Lance un modèle : les étapes se placent toutes seules.</p>}
        </div>
      </div>
      <p className="ck-hint mono">GLISSER UNE TÂCHE LE LONG DE LA FRISE : CHANGER SA DATE</p>
    </div>
  );
}

// ---- Calendrier : semaine en heures (glisser dans un créneau) et agenda jour par jour
const H0 = 7, H1 = 24, PH = 44;
export function CalWeek({ at, onEdit, anchor, setAnchor }) {
  const qc = useQueryClient();
  const today = todayStr();
  const mon = useMemo(() => { const d = new Date(anchor + "T12:00:00"); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); }, [anchor]);
  const days = Array.from({ length: 7 }, (_, i) => addDays(mon, i));
  const { on, evs } = useGcal(days[0], days[6]);
  const rels = at.items.flatMap((it) => [it.fields?.published].filter((p) => p?.release_at).map((p) => ({ it, d: iso(new Date(p.release_at)), hm: new Date(p.release_at).toTimeString().slice(0, 5) })));
  const recs = at.records.filter((r) => r.rk === "events");
  const minAt = (e) => { const r = e.currentTarget.getBoundingClientRect(); return Math.max(H0 * 60, Math.min(H1 * 60 - 30, H0 * 60 + Math.round(((e.clientY - r.top) / PH) * 2) * 30)); };
  const drop = (d, timed) => (e) => {
    e.preventDefault();
    const m = timed ? minAt(e) : null;
    const gid = e.dataTransfer.getData("text/ck-gev");
    if (gid) { const ev = evs.find((x) => x.id === gid); if (ev) moveGEvent(qc, ev, d, m); return; }
    const t = at.tasks.find((x) => x.id === e.dataTransfer.getData("text/ck-task")); if (!t) return;
    saveTaskSync(at, { ...t, due: d, time: m === null ? "" : toHM(m) });
  };
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  const top = (hm) => ((toMin(hm) - H0 * 60) / 60) * PH;
  return (
    <div className="ck-wk" data-testid="cockpit-week">
      <div className="ck-cal-h"><button className="at-btn ghost" onClick={() => setAnchor(addDays(mon, -7))}>‹</button><b className="wk">Semaine du {new Date(mon + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}</b><button className="at-btn ghost" onClick={() => setAnchor(addDays(mon, 7))}>›</button><button className="at-btn ghost" onClick={() => setAnchor(today)}>Aujourd'hui</button></div>
      <div className="ck-wk-w">
        <div className="ck-wk-g">
          <span />
          {days.map((d) => <p key={d} className={"mono ck-wk-dh" + (d === today ? " now" : "")}>{new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "short" }).toUpperCase()} <b>{+d.slice(8)}</b></p>)}
          <span className="mono ck-wk-ad">JOURNÉE</span>
          {days.map((d) => (
            <div key={d} className="ck-wk-all" onDragOver={(e) => e.preventDefault()} onDrop={drop(d, false)} onDoubleClick={() => onEdit({ title: "", due: d, status: "todo" })}>
              {rels.filter((r) => r.d === d).map((r) => <span key={r.it.id} className="ck-rel">▶ {r.it.title}</span>)}
              {recs.filter((r) => r.date === d && !r.time).map((r) => <span key={r.id} className="ck-ev">{r.title}</span>)}
              {evs.filter((e) => e.allDay && e.start === d).map((e) => <span key={e.id} className="ck-gev" draggable onDragStart={(x) => x.dataTransfer.setData("text/ck-gev", e.id)} title="Google Agenda">{e.title}</span>)}
              {at.tasks.filter((t) => t.due === d && !t.time).map((t) => { const c = colorOf(at, t); return <button key={t.id} className={"ck-t" + (t.done ? " done" : "")} style={c ? { "--c": c } : undefined} draggable onDragStart={(e) => e.dataTransfer.setData("text/ck-task", t.id)} onClick={() => onEdit(t)}>{t.title}</button>; })}
            </div>))}
          <div className="ck-wk-hours">{Array.from({ length: H1 - H0 }, (_, i) => <span key={i} className="mono" style={{ height: PH }}>{pad(H0 + i)}:00</span>)}</div>
          {days.map((d) => (
            <div key={d} className={"ck-wk-col" + (d === today ? " now" : "")} style={{ height: (H1 - H0) * PH }} onDragOver={(e) => e.preventDefault()} onDrop={drop(d, true)}
              onDoubleClick={(e) => { if (e.target !== e.currentTarget) return; onEdit({ title: "", due: d, time: toHM(minAt(e)), dur: 60, status: "todo" }); }}>
              {d === today && nowMin >= H0 * 60 && <span className="ck-wk-now" style={{ top: ((nowMin - H0 * 60) / 60) * PH }} />}
              {recs.filter((r) => r.date === d && r.time).map((r) => <span key={r.id} className="ck-wk-b ev" style={{ top: top(r.time), height: PH - 2 }}><i className="mono">{r.time}</i>{r.title}</span>)}
              {rels.filter((r) => r.d === d && r.hm !== "00:00").map((r) => <span key={r.it.id} className="ck-wk-b rel" style={{ top: top(r.hm), height: 24 }}>▶ {r.it.title}</span>)}
              {evs.filter((e) => !e.allDay && e.start.slice(0, 10) === d).map((e) => { const s = new Date(e.start); const en = new Date(e.end); const sm = s.getHours() * 60 + s.getMinutes(); const len = Math.max(20, (en - s) / 60000); return (
                <span key={e.id} className="ck-wk-b g" style={{ top: ((sm - H0 * 60) / 60) * PH, height: (len / 60) * PH - 2 }} draggable onDragStart={(x) => x.dataTransfer.setData("text/ck-gev", e.id)} title="Google Agenda"><i className="mono">{toHM(sm)}</i>{e.title}</span>); })}
              {at.tasks.filter((t) => t.due === d && t.time).map((t) => { const c = colorOf(at, t); return (
                <button key={t.id} className={"ck-wk-b task" + (t.done ? " done" : "")} style={{ top: top(t.time), height: ((t.dur || 60) / 60) * PH - 2, ...(c ? { "--c": c } : {}) }} draggable onDragStart={(e) => e.dataTransfer.setData("text/ck-task", t.id)} onClick={() => onEdit(t)} data-testid={`cockpit-wk-${t.id}`}>
                  <i className="mono">{t.time}{t.gcal ? " · G" : ""}</i>{t.title}
                </button>); })}
            </div>))}
        </div>
      </div>
      <p className="ck-hint mono">GLISSER UNE TÂCHE DANS UN CRÉNEAU : LUI DONNER UNE HEURE · DOUBLE-CLIC : NOUVELLE SESSION{on ? " · LES ÉVÉNEMENTS GOOGLE SE DÉPLACENT AUSSI" : ""}</p>
    </div>
  );
}

export function CalAgenda({ at, onEdit }) {
  const today = todayStr();
  const [span, setSpan] = useState(30);
  const days = Array.from({ length: span }, (_, i) => addDays(today, i));
  const { evs } = useGcal(today, days[span - 1]);
  const rels = at.items.flatMap((it) => [it.fields?.published].filter((p) => p?.release_at).map((p) => ({ it, d: iso(new Date(p.release_at)) })));
  const back = at.tasks.filter((t) => !t.done && t.due && t.due < today);
  const rows = days.map((d) => {
    const ts = at.tasks.filter((t) => t.due === d).sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));
    const ev = at.records.filter((r) => r.rk === "events" && r.date === d);
    const ge = evs.filter((e) => e.start.slice(0, 10) === d);
    const rs = rels.filter((r) => r.d === d);
    return { d, ts, ev, ge, rs, n: ts.length + ev.length + ge.length + rs.length };
  }).filter((r) => r.n || r.d === today);
  return (
    <div className="ck-ag" data-testid="cockpit-agenda">
      {back.length > 0 && <div className="ck-ag-d soft"><p className="mono">À REPRENDRE <i>sans pression</i></p>{back.map((t) => <AgRow key={t.id} at={at} t={t} onEdit={onEdit} />)}</div>}
      {rows.map(({ d, ts, ev, ge, rs }) => (
        <div key={d} className={"ck-ag-d" + (d === today ? " now" : "")}>
          <p className="mono">{d === today ? "AUJOURD'HUI · " : d === addDays(today, 1) ? "DEMAIN · " : ""}{new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }).toUpperCase()}</p>
          {rs.map((r) => <div key={r.it.id} className="ck-ag-r rel"><i className="mono">SORTIE</i><b>▶ {r.it.title}</b></div>)}
          {ev.map((r) => <div key={r.id} className="ck-ag-r ev"><i className="mono">{r.time || "RDV"}</i><b>{r.title}</b>{r.place && <small>{r.place}</small>}</div>)}
          {ge.map((e) => <div key={e.id} className="ck-ag-r g"><i className="mono">{e.allDay ? "GOOGLE" : new Date(e.start).toTimeString().slice(0, 5)}</i><b>{e.title}</b>{e.location && <small>{e.location}</small>}</div>)}
          {ts.map((t) => <AgRow key={t.id} at={at} t={t} onEdit={onEdit} />)}
          {d === today && !ts.length && !ev.length && !ge.length && !rs.length && <div className="ck-ag-r calm"><b>Rien de prévu. Journée libre.</b></div>}
        </div>))}
      <button className="at-btn ghost" onClick={() => setSpan(span + 30)}>Voir 30 jours de plus</button>
    </div>
  );
}
function AgRow({ at, t, onEdit }) {
  const c = colorOf(at, t); const s = subsOf(t);
  return (
    <div className={"ck-ag-r task" + (t.done ? " done" : "")} style={c ? { "--c": c } : undefined}>
      <button className="ck-cb" onClick={() => at.saveTask({ ...t, done: !t.done, status: t.done ? "todo" : "done" })} aria-label="Fait">{t.done && <IoCheckmark />}</button>
      <i className="mono">{t.time || "—"}</i>
      <button className="ck-rt" onClick={() => onEdit(t)}><b>{t.title}</b>{t.group && <small>{t.group}</small>}</button>
      {s.length > 0 && <small className="mono">{s.filter((x) => x.d).length}/{s.length}</small>}
    </div>
  );
}
