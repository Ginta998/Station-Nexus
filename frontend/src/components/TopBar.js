import Cadran from "@/components/nexus/Cadran";
import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { NxIcon } from "@/lib/icons";
import { useQuery } from "@tanstack/react-query";
import { IoPersonCircle, IoExpand, IoContract, IoNotificationsOutline, IoSettingsOutline } from "react-icons/io5";
import { useNotifs, ouvrirNotifs } from "@/components/NotifsCreateur";
import { useApp } from "@/context/AppContext";
import { TextSizeButton } from "@/components/TextSizeButton";
import { listAnnouncements } from "@/lib/api";
import StationMenu, { SoundBtn, ThemeBtn } from "@/components/StationMenu";
import { ModifierBtn } from "@/components/nexus/Modifier";
import { LiveBunny, StationWord } from "@/components/StationLogo";
import { bunnyReact } from "@/lib/bunnyMood";

export default function TopBar({ onAdd, onProfile }) {
  const nav = useNavigate();
  const { sfx, profile, seenAnnouncements, isAdmin } = useApp();
  const { n: notifsN } = useNotifs();
  const [isFs, setIsFs] = useState(typeof document !== "undefined" && !!document.fullscreenElement);
  useEffect(() => {
    const h = () => setIsFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", h);
    return () => document.removeEventListener("fullscreenchange", h);
  }, []);
  const toggleFs = () => {
    sfx("nav");
    try {
      if (document.fullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
      else { const el = document.documentElement; (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el); }
    } catch (_) {}
  };
  // Le lettrage ne s'affiche que s'il tient entre la tête et les boutons de droite (aucun chevauchement, quel que soit le thème)
  const hdr = useRef(null), right = useRef(null), mark = useRef(null);
  const [room, setRoom] = useState(false);
  useLayoutEffect(() => {
    const fit = () => {
      const h = hdr.current, r = right.current, m = mark.current; if (!h || !r || !m) return;
      const cs = getComputedStyle(h), W = window.innerWidth;
      const wordH = W >= 1280 ? 21 : W >= 768 ? 18 : 15;
      const avail = h.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - r.offsetWidth - 28;
      setRoom(avail >= m.offsetWidth + 12 + wordH * 13.62);
    };
    fit();
    const ro = new ResizeObserver(fit); [hdr.current, right.current].forEach((e) => e && ro.observe(e));
    return () => ro.disconnect();
  }, []);
  const { data: announcements = [] } = useQuery({ queryKey: ["announcements"], queryFn: listAnnouncements });
  const unread = announcements.filter((a) => !seenAnnouncements.includes(a.id)).length;
  // une nouvelle annonce → le lapin s'émerveille
  const prevUnread = useRef(null);
  useEffect(() => { if (prevUnread.current !== null && unread > prevUnread.current) bunnyReact("emerveille", 1800, "hop"); prevUnread.current = unread; }, [unread]);

  const btn = { borderColor: "rgba(255,255,255,0.25)", borderRadius: "var(--radius-base)", color: "var(--on-media)", background: "rgba(0,0,0,0.25)" };

  const Dot = ({ n }) => (n > 0 ? (
    <span data-testid="notif-badge" className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-bold rounded-full"
      style={{ background: "var(--brand)", color: "var(--bg-primary)", boxShadow: "0 0 8px var(--brand)" }}>{n > 9 ? "9+" : n}</span>
  ) : null);

  return (
    <header ref={hdr} className="sx-header relative z-20 flex items-center justify-between px-5 md:px-12 pt-6 md:pt-8">
      <button data-testid="logo-home" onClick={() => { sfx("select"); nav("/"); }} className={"sx-logo flex items-center gap-2.5 md:gap-3 outline-none" + (room ? " has-word" : "")} aria-label="Stationexus — accueil">
        <span ref={mark} className="sx-emblem" data-testid="logo-emblem" aria-hidden="true"><LiveBunny /></span>
        <span className="sx-word" data-testid="logo-word"><StationWord /></span>
      </button>

      <div ref={right} className="flex items-center gap-2 md:gap-3">
        {/* Toujours visibles : profil · son · agrandissement · Aa */}
        {onProfile && (
          <button data-testid="profile-btn" onClick={() => { sfx("nav"); onProfile(); }} title="Mon profil"
            className="relative hidden md:flex items-center gap-1.5 pl-1.5 pr-4 py-1.5 border transition-transform hover:scale-105 text-sm font-medium" style={btn}>
            {profile?.avatar
              ? <img src={profile.avatar} alt="" className="w-7 h-7 rounded-full object-cover" style={{ border: "1px solid var(--brand)" }} />
              : <NxIcon name="profil" size={24} style={{ color: profile ? "var(--brand)" : "var(--text-primary)" }}><IoPersonCircle size={24} style={{ color: profile ? "var(--brand)" : "var(--text-primary)" }} /></NxIcon>}
            <span className="hidden sm:inline max-w-[160px] truncate">{profile?.name || "Profil"}</span>
            <Dot n={unread} />
          </button>
        )}
        <Cadran />
        <SoundBtn btn={btn} />
        <ThemeBtn btn={btn} />
        <ModifierBtn btn={btn} />
        {/* les Paramètres, à côté des thèmes : un geste, sans ouvrir le menu */}
        <button data-testid="settings-top-btn" onClick={() => { sfx("nav"); nav("/parametres"); }} title="Paramètres" aria-label="Paramètres"
          className="p-2.5 border transition-colors" style={btn}>
          <NxIcon name="parametres"><IoSettingsOutline size={18} /></NxIcon>
        </button>
        {/* le créateur : ses notifications (commentaires, achats, abonnés) — l'icône suit le pack du thème */}
        {isAdmin && (
          <button data-testid="notifs-btn" onClick={() => { sfx("nav"); ouvrirNotifs(); }} title={notifsN ? `Notifications : ${notifsN} non lue${notifsN > 1 ? "s" : ""}` : "Notifications"} aria-label="Notifications"
            className="relative p-2.5 border transition-colors" style={{ ...btn, color: notifsN ? "var(--brand)" : "var(--on-media)" }}>
            <IoNotificationsOutline size={18} />
            <Dot n={notifsN} />
          </button>
        )}
        <button data-testid="fullscreen-toggle" onClick={toggleFs} title={isFs ? "Quitter le plein écran" : "Plein écran"}
          className="p-2.5 border transition-colors" style={{ ...btn, color: isFs ? "var(--brand)" : "var(--on-media)" }}>
          {isFs ? <NxIcon name="reduire"><IoContract size={18} /></NxIcon> : <NxIcon name="plein"><IoExpand size={18} /></NxIcon>}
        </button>
        <TextSizeButton btnStyle={btn} />

        {/* LE menu unique (bouton + tiroir) — identique partout */}
        <StationMenu onAdd={onAdd} onProfile={onProfile} />
      </div>
    </header>
  );
}
