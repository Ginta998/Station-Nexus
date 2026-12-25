import { useMemo, useState, useEffect } from "react";
import LabHead from "@/components/LabHead";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  IoHome, IoArrowBack, IoCreateOutline, IoDownloadOutline, IoLogoGoogle, IoRocketOutline, IoChevronForward,
} from "react-icons/io5";
import { listRoadmap, listCreations, posterUrl, getSettings } from "@/lib/api";
import { versEtape } from "@/lib/versAtelier";
import { useApp } from "@/context/AppContext";
import MobileMenu from "@/components/MobileMenu";

const fs = { background: "var(--bg-primary)", color: "var(--text-primary)", borderColor: "var(--border-c)", borderRadius: "var(--radius-base)" };
const primary = { background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" };

const pad = (n) => String(n).padStart(2, "0");
const calDate = (e) => (e.date_type === "approx" ? e.approx_date : e.release_date);
const icsDay = (iso) => { const d = new Date(iso); return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`; };
const nextDay = (iso) => { const d = new Date(iso); d.setDate(d.getDate() + 1); return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`; };

function fmtDate(iso) {
  try { return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }); } catch { return ""; }
}
function relative(dt) {
  if (!dt) return "";
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const d = new Date(dt); d.setHours(0, 0, 0, 0);
  const days = Math.round((d - now) / 86400000);
  if (isNaN(days)) return "";
  if (days < 0) return "Déjà sorti ✓";
  if (days === 0) return "Aujourd'hui ! 🎉";
  if (days === 1) return "Demain";
  if (days < 30) return `Dans ${days} jours`;
  const months = Math.round(days / 30);
  if (months < 12) return `Dans ${months} mois`;
  const years = Math.round(days / 365);
  return `Dans ${years} an${years > 1 ? "s" : ""}`;
}
function downloadICS(e, title) {
  const dt = calDate(e); if (!dt) return toast.error("Cette sortie n'a pas de date pour l'agenda");
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Stationexus//Planning//FR", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT", `UID:${e.id}@stationexus`, `DTSTAMP:${icsDay(new Date().toISOString())}T000000Z`,
    `DTSTART;VALUE=DATE:${icsDay(dt)}`, `DTEND;VALUE=DATE:${nextDay(dt)}`,
    `SUMMARY:Sortie — ${title}`, (e.description || e.subtitle) ? `DESCRIPTION:${String(e.description || e.subtitle).replace(/\n/g, " ")}` : "",
    "END:VEVENT", "END:VCALENDAR",
  ].filter(Boolean).join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = `sortie-${title.replace(/\s+/g, "_")}.ics`; a.click();
  URL.revokeObjectURL(url);
  toast.success("Événement ajouté à ton agenda 📅");
}
function googleCal(e, title) {
  const dt = calDate(e); if (!dt) return "#";
  const params = new URLSearchParams({ action: "TEMPLATE", text: `Sortie — ${title}`, dates: `${icsDay(dt)}/${nextDay(dt)}`, details: e.description || e.subtitle || "Sortie sur Stationexus 🚀" });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export default function Planning() {
  const nav = useNavigate();
  const { sfx, isAdmin } = useApp();
  const { data: entries = [], isLoading } = useQuery({ queryKey: ["roadmap"], queryFn: listRoadmap });
  const { data: creations = [] } = useQuery({ queryKey: ["creations"], queryFn: () => listCreations() });
  const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const byId = useMemo(() => Object.fromEntries(creations.map((c) => [c.id, c])), [creations]);

  const [nowTs, setNowTs] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNowTs(Date.now()), 1000); return () => clearInterval(t); }, []);

  const title = settings?.planning_title || "Planning des sorties";
  const intro = settings?.planning_intro || "";

  const posterSrc = (e) => {
    if (e.poster && e.poster.length > 4) return e.poster;
    if (e.creation_id && byId[e.creation_id]) { const c = byId[e.creation_id]; return c.has_poster ? posterUrl(c.id, c.updated_at, 360) : null; }
    return null;
  };
  const entryTitle = (e) => e.title || (e.creation_id && byId[e.creation_id]?.title) || "Sortie à venir";
  const dateChip = (e) => (e.date_type === "approx" ? (e.approx_label || "À venir") : fmtDate(e.release_date));

  // Prochaine sortie + compte à rebours live
  const todayMid = new Date(); todayMid.setHours(0, 0, 0, 0);
  const nextEntry = entries.find((e) => { const d = calDate(e); return d && new Date(d).setHours(0, 0, 0, 0) >= todayMid.getTime(); });
  const cd = (() => {
    if (!nextEntry) return null;
    const diff = new Date(calDate(nextEntry)).setHours(0, 0, 0, 0) - nowTs;
    if (diff <= 0) return { days: 0, h: 0, m: 0, s: 0, now: true };
    return { days: Math.floor(diff / 86400000), h: Math.floor((diff % 86400000) / 3600000), m: Math.floor((diff % 3600000) / 60000), s: Math.floor((diff % 60000) / 1000) };
  })();

  const onGo = (e) => { if (e.creation_id && byId[e.creation_id]) { window.dispatchEvent(new CustomEvent("nx-start", { detail: { id: e.creation_id } })); } };
  const Dot = ({ today }) => (
    <div className="flex flex-col items-center self-stretch flex-none w-6">
      <div className={`rounded-full ${today ? "w-4 h-4" : "w-3.5 h-3.5"} mt-1.5`} style={{ background: "var(--brand)", boxShadow: today ? "0 0 0 5px color-mix(in srgb, var(--brand) 22%, transparent)" : "0 0 0 3px color-mix(in srgb, var(--brand) 15%, transparent)" }} />
      <div className="w-0.5 flex-1 mt-1" style={{ background: "var(--border-c)" }} />
    </div>
  );

  const Card = ({ e }) => {
    const src = posterSrc(e);
    const linked = !!(e.creation_id && byId[e.creation_id]);
    return (
      <div className="flex-1 min-w-0 pb-6" data-testid={`roadmap-card-${e.id}`}>
        <div className="flex gap-3 sm:gap-4 p-3 border" style={{ ...fs, background: "var(--bg-secondary)" }}>
          <button onClick={() => onGo(e)} className="relative flex-none w-24 sm:w-28 aspect-[2/3] overflow-hidden group" style={{ borderRadius: "var(--radius-base)", background: "var(--bg-primary)", cursor: linked ? "pointer" : "default" }} data-testid={`roadmap-poster-${e.id}`}>
            {src
              ? <img src={src} alt={entryTitle(e)} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              : <div className="w-full h-full flex items-center justify-center font-display text-4xl" style={{ color: "var(--brand)" }}>{entryTitle(e)[0]}</div>}
            {linked && <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 py-1 text-[10px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: "rgba(0,0,0,0.72)", color: "#fff" }}>Voir la fiche <IoChevronForward size={10} /></span>}
          </button>

          <div className="min-w-0 flex-1 flex flex-col">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              {relative(calDate(e)) && <span className="px-2.5 py-1 text-[11px] font-bold rounded-full" style={{ background: "var(--brand)", color: "var(--bg-primary)" }} data-testid={`roadmap-countdown-${e.id}`}>{relative(calDate(e))}</span>}
              <span className="text-[11px] uppercase tracking-widest" style={{ color: "var(--text-secondary)" }}>{dateChip(e)}</span>
            </div>
            <p className="font-display text-xl sm:text-2xl leading-tight" style={{ color: "var(--text-primary)" }} data-testid={`roadmap-title-${e.id}`}>{entryTitle(e)}</p>
            {e.subtitle && <p className="text-sm mt-0.5" style={{ color: "var(--brand)" }} data-testid={`roadmap-subtitle-${e.id}`}>{e.subtitle}</p>}
            {e.description && <p className="text-sm mt-2 leading-relaxed" style={{ color: "var(--text-secondary)" }} data-testid={`roadmap-desc-${e.id}`}>{e.description}</p>}

            {calDate(e) && <div className="mt-auto pt-3">
              <p className="text-[10px] uppercase tracking-widest mb-1.5" style={{ color: "var(--text-secondary)" }}>Ajouter à mon agenda</p>
              <div className="flex flex-wrap items-center gap-2">
                <button data-testid={`roadmap-ics-${e.id}`} onClick={() => downloadICS(e, entryTitle(e))} className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold transition-transform hover:scale-105" style={primary}>
                  <IoDownloadOutline size={16} /> .ics
                </button>
                <a data-testid={`roadmap-google-${e.id}`} href={googleCal(e, entryTitle(e))} target="_blank" rel="noopener noreferrer" onClick={() => sfx("nav")} className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold border transition-transform hover:scale-105" style={fs}>
                  <IoLogoGoogle size={16} style={{ color: "var(--brand)" }} /> Google
                </a>
              </div>
            </div>}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="relative min-h-screen w-full" style={{ background: "transparent" }} data-testid="planning-page">
      <div className="max-w-3xl mx-auto px-5 md:px-8 py-8">
        <div className="flex items-center justify-between gap-2 mb-8">
          <div className="flex items-center gap-2">
          <button data-testid="planning-back" onClick={() => { sfx("back"); nav(-1); }} className="flex items-center gap-2 px-3 py-2 border" style={fs}><IoArrowBack /> <span className="text-sm">Retour</span></button>
          <button data-testid="planning-home" onClick={() => { sfx("nav"); nav("/"); }} className="flex items-center gap-2 px-3 py-2 border" style={fs}><IoHome size={16} /> <span className="text-sm hidden sm:inline">Accueil</span></button>
          </div>
          <MobileMenu />
        </div>

          <div className="mb-8">
            <LabHead label="SORTIES" code="P-01" title={title} icon={<IoRocketOutline />} testid="planning-title" />
            {intro && <p className="max-w-2xl leading-relaxed" style={{ color: "var(--text-secondary)" }} data-testid="planning-intro">{intro}</p>}
            {isAdmin && <button data-testid="planning-regler" onClick={() => versEtape(nav, "publier", "planning")} className="mt-4 flex items-center gap-2 px-4 py-3 border text-sm font-semibold" style={fs}><IoCreateOutline size={17} /> Régler dans l'Atelier</button>}
          </div>

        {cd && nextEntry && (
          <div data-testid="planning-next" className="mb-8 p-4 sm:p-5 border relative overflow-hidden" style={{ ...fs, background: "var(--bg-secondary)" }}>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2.5 h-2.5 rounded-full animate-pulse" style={{ background: "var(--brand)", boxShadow: "0 0 8px var(--brand)" }} />
              <span className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--brand)" }}>Prochaine sortie · en direct</span>
            </div>
            <div className="flex gap-4 items-center">
              <button onClick={() => onGo(nextEntry)} className="flex-none w-16 sm:w-20 aspect-[2/3] overflow-hidden" style={{ borderRadius: "var(--radius-base)", background: "var(--bg-primary)" }} data-testid="planning-next-poster">
                {posterSrc(nextEntry)
                  ? <img src={posterSrc(nextEntry)} alt="" className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center font-display text-2xl" style={{ color: "var(--brand)" }}>{entryTitle(nextEntry)[0]}</div>}
              </button>
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg sm:text-xl leading-tight mb-1 truncate" style={{ color: "var(--text-primary)" }} data-testid="planning-next-title">{entryTitle(nextEntry)}</p>
                {cd.now ? (
                  <p className="font-display text-3xl" style={{ color: "var(--brand)" }} data-testid="planning-countdown">C'est aujourd'hui ! 🎉</p>
                ) : (
                  <div className="flex items-end gap-2" data-testid="planning-countdown">
                    <span className="font-display text-4xl sm:text-5xl leading-none" style={{ color: "var(--brand)" }}>J-{cd.days}</span>
                    <span className="text-sm sm:text-base font-mono tabular-nums mb-1" style={{ color: "var(--text-secondary)" }}>· {pad(cd.h)}h {pad(cd.m)}m <span style={{ color: "var(--brand)" }}>{pad(cd.s)}s</span></span>
                  </div>
                )}
                <p className="text-[11px] uppercase tracking-widest mt-1" style={{ color: "var(--text-secondary)" }}>{dateChip(nextEntry)}</p>
              </div>
            </div>
          </div>
        )}

        {isLoading ? (
          <p style={{ color: "var(--text-secondary)" }}>Chargement du planning…</p>
        ) : (
          <div data-testid="planning-timeline">
            {/* Aujourd'hui */}
            <div className="flex gap-3 sm:gap-4">
              <Dot today />
              <div className="flex-1 min-w-0 pb-6">
                <div className="inline-flex flex-col px-4 py-2.5 border" style={{ ...fs, background: "var(--bg-secondary)" }}>
                  <span className="text-[10px] uppercase tracking-widest" style={{ color: "var(--brand)" }}>Nous sommes le</span>
                  <span className="font-display text-lg" style={{ color: "var(--text-primary)" }} data-testid="planning-today">{new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</span>
                  <span className="text-[10px]" style={{ color: "var(--text-secondary)" }}>Les sorties à venir, dans l'ordre ↓</span>
                </div>
              </div>
            </div>

            {entries.map((e) => (
              <div key={e.id} className="flex gap-3 sm:gap-4">
                <Dot />
                <Card e={e} />
              </div>
            ))}

            {entries.length === 0 && (
              <p className="py-4 pl-9" style={{ color: "var(--text-secondary)" }} data-testid="planning-empty">Aucune sortie annoncée pour le moment. Reviens bientôt ! ✨</p>
            )}
          </div>
        )}
      </div>

    </div>
  );
}
