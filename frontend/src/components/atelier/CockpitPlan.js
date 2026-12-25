import { useQuery } from "@tanstack/react-query";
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

export const ckConf = (at) => at.config?.cockpit || {};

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



// ---- Calendrier : semaine en heures (glisser dans un créneau) et agenda jour par jour
const H0 = 7, H1 = 24, PH = 44;

