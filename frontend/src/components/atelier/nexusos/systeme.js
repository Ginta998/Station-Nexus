import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { momentNX } from "@/lib/nx";
import { IoClose, IoMicOutline, IoCameraOutline, IoLinkOutline, IoMoonOutline, IoNotificationsOutline, IoTrashOutline, IoVolumeHighOutline } from "react-icons/io5";
import Visage from "@/components/equipe/Visage";
import { atelierApi, mediaFromUpload } from "@/lib/atelier";
import "./systeme.css";

// Le système de Nexus OS : les notifications (un seul tiroir, « Ne pas déranger »), la reprise de session,
// les mises en page selon l'heure, la capture express, la feuille des raccourcis, Rei qui propose au bon moment,
// les réactions de l'Équipe, l'accessibilité et les gestes du téléphone.

/* ---------- notifications ---------- */
const LSN = "nx-notifs"; const LSD = "nx-dnd";
const lireN = () => { try { return JSON.parse(localStorage.getItem(LSN) || "[]"); } catch (_) { return []; } };
const garderN = (L) => { try { localStorage.setItem(LSN, JSON.stringify(L.slice(0, 60))); } catch (_) { /* sans stockage */ } };
export const dnd = () => { try { return localStorage.getItem(LSD) === "1"; } catch (_) { return false; } };
export const setDnd = (v) => { try { localStorage.setItem(LSD, v ? "1" : "0"); } catch (_) { /* rien */ } window.dispatchEvent(new CustomEvent("nx-notif-maj")); };
// n'importe quelle partie de la Station peut prévenir : notifier({ titre, texte, qui, app, vue })
export function notifier(n) {
  const x = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: Date.now(), lu: false, ...n };
  const L = [x, ...lireN().filter((y) => !(n.cle && y.cle === n.cle))]; garderN(L);
  window.dispatchEvent(new CustomEvent("nx-notif", { detail: x }));
  return x;
}
export function useNotifs() {
  const [L, setL] = useState(lireN); const [calme, setCalme] = useState(dnd);
  useEffect(() => { const f = () => { setL(lireN()); setCalme(dnd()); }; window.addEventListener("nx-notif", f); window.addEventListener("nx-notif-maj", f); window.addEventListener("storage", f);
    return () => { window.removeEventListener("nx-notif", f); window.removeEventListener("nx-notif-maj", f); window.removeEventListener("storage", f); }; }, []);
  const toutLu = () => { const N = lireN().map((x) => ({ ...x, lu: true })); garderN(N); setL(N); };
  const effacer = (id) => { const N = id ? lireN().filter((x) => x.id !== id) : []; garderN(N); setL(N); };
  return { L, nonLus: L.filter((x) => !x.lu).length, calme, toutLu, effacer };
}
// la bannière : un petit mot en haut, sauf en « Ne pas déranger »
export function useBanniere(ouvrirApp) {
  useEffect(() => { const f = (e) => { const n = e.detail || {}; if (dnd() || n.silence) return;
    toast(n.titre || "Nexus OS", { description: [n.qui && n.qui + " ·", n.texte].filter(Boolean).join(" "), duration: 4200, action: n.app ? { label: "Ouvrir", onClick: () => ouvrirApp?.(n.app, n.vue) } : undefined }); };
    window.addEventListener("nx-notif", f); return () => window.removeEventListener("nx-notif", f); }, [ouvrirApp]);
}
const depuis = (t) => { const s = Math.round((Date.now() - t) / 1000); if (s < 60) return "à l'instant"; if (s < 3600) return `il y a ${Math.round(s / 60)} min`; if (s < 86400) return `il y a ${Math.round(s / 3600)} h`; return new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }); };
export function Tiroir({ onClose, ouvrirApp, heure }) {
  const { L, calme, toutLu, effacer } = useNotifs();
  useEffect(() => { const t = setTimeout(toutLu, 1200); const k = (e) => e.key === "Escape" && onClose(); window.addEventListener("keydown", k); return () => { clearTimeout(t); window.removeEventListener("keydown", k); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (<div className="nxt-voile" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
    <aside className="nxt" role="dialog" aria-label="Notifications" data-testid="nxos-tiroir">
      <header><div><b>{heure.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</b><small>{heure.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</small></div>
        <button className="nxt-x" onClick={onClose} aria-label="Fermer"><IoClose size={18} /></button></header>
      <div className="nxt-ctl">
        <button className={calme ? "on" : ""} onClick={() => setDnd(!calme)} aria-pressed={calme} data-testid="nxos-dnd"><IoMoonOutline size={16} />Ne pas déranger</button>
        {L.length > 0 && <button onClick={() => effacer()}><IoTrashOutline size={15} />Tout effacer</button>}
      </div>
      <div className="nxt-l">{L.length ? L.map((n) => (
        <article key={n.id} className={"nxt-n" + (n.lu ? "" : " neuf")} onClick={() => { if (n.app) { ouvrirApp?.(n.app, n.vue); onClose(); } }}>
          {n.visage ? <Visage who={n.visage} className="nxt-v" /> : <i><IoNotificationsOutline size={15} /></i>}
          <div><small>{[n.qui, depuis(n.at)].filter(Boolean).join(" · ")}</small><b>{n.titre}</b>{n.texte && <p>{n.texte}</p>}</div>
          <button aria-label="Retirer" onClick={(e) => { e.stopPropagation(); effacer(n.id); }}><IoClose size={14} /></button>
        </article>)) : <p className="nxt-vide">Rien de neuf. Tout est calme.</p>}</div>
    </aside></div>);
}

/* ---------- reprendre exactement où j'étais ---------- */
const LSS = "nx-session";
export const lireSession = () => { try { return JSON.parse(localStorage.getItem(LSS) || "null"); } catch (_) { return null; } };
export function garderSession(fens, plein, page) {
  try { localStorage.setItem(LSS, JSON.stringify({ at: Date.now(), page, plein: plein ? { k: plein.k, view: plein.view } : null,
    fens: fens.map((f) => ({ k: f.k, view: f.view, etat: f.etat, x: f.x, y: f.y, w: f.w, h: f.h, z: f.z, min: f.min })) })); } catch (_) { /* rien */ }
}
// la position dans chaque fenêtre (défilement), gardée au fil de l'eau
export function garderDefil(k, top) { try { const m = JSON.parse(localStorage.getItem("nx-defil") || "{}"); m[k] = Math.round(top); localStorage.setItem("nx-defil", JSON.stringify(m)); } catch (_) { /* rien */ } }
export function lireDefil(k) { try { return (JSON.parse(localStorage.getItem("nx-defil") || "{}"))[k] || 0; } catch (_) { return 0; } }

/* ---------- les mises en page selon l'heure ---------- */
export const MOMENTS = [["matin", "Matin", 5, 12], ["aprem", "Après-midi", 12, 18], ["soir", "Soir", 18, 23], ["nuit", "Nuit", 23, 5]];
export const momentDe = (h = new Date().getHours()) => (MOMENTS.find(([, , a, b]) => (a < b ? h >= a && h < b : h >= a || h < b)) || MOMENTS[0])[0];
export const miseAuto = (S) => (S.auto && S.auto[momentDe()]) || null;

/* ---------- la capture express : une idée, dite, photographiée ou collée, file dans l'Inbox ---------- */
export function Capture({ at, onClose }) {
  const [t, setT] = useState(""); const [ecoute, setEcoute] = useState(false); const [photo, setPhoto] = useState(null); const rec = useRef(null); const fi = useRef(null);
  const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
  useEffect(() => () => { try { rec.current?.stop(); } catch (_) { /* rien */ } }, []);
  const dicter = () => {
    if (ecoute) { rec.current?.stop(); return; }
    try { const r = new SR(); r.lang = "fr-FR"; r.interimResults = true; r.continuous = true; const base = t ? t + " " : "";
      r.onresult = (e) => setT(base + [...e.results].map((x) => x[0].transcript).join(" ")); r.onend = () => setEcoute(false); r.onerror = () => setEcoute(false); r.start(); rec.current = r; setEcoute(true); }
    catch (_) { toast("La dictée n'est pas disponible dans ce navigateur."); }
  };
  const garder = async () => {
    const txt = t.trim(); if (!txt && !photo) return;
    try {
      const lien = /^https?:\/\/\S+$/.test(txt);
      let media = [];
      if (photo) { const up = await atelierApi.upload(photo).catch(() => null); if (up?.url) media = [mediaFromUpload(up)]; }
      await at.createItem?.({ kind: media.length ? "file" : "note", title: (txt.split("\n")[0] || photo?.name || "Photo").slice(0, 80), content: txt, links: lien ? [txt] : [], media, universe_id: null, fields: { capture: true } });
      toast.success("Rangé dans l'Inbox"); onClose();
    } catch (_) { toast.error("La capture n'a pas pu être gardée."); }
  };
  return (<div className="nxt-voile c" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
    <div className="nxc" role="dialog" aria-label="Capture express" data-testid="nxos-capture">
      <header><b>Une idée, vite</b><small>Elle part dans l'Inbox · tu la trieras plus tard</small></header>
      <textarea autoFocus value={t} onChange={(e) => setT(e.target.value)} placeholder="Écris, colle un lien, ou dicte…" onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) garder(); if (e.key === "Escape") onClose(); }} />
      {photo && <p className="nxc-ph">Photo : {photo.name} <button onClick={() => setPhoto(null)}>Retirer</button></p>}
      <div className="nxc-act">
        {SR && <button className={ecoute ? "on" : ""} onClick={dicter} aria-pressed={ecoute}><IoMicOutline size={16} />{ecoute ? "J'écoute…" : "Dicter"}</button>}
        <button onClick={() => fi.current?.click()}><IoCameraOutline size={16} />Photo</button>
        <button onClick={async () => { try { const c = await navigator.clipboard.readText(); if (c) setT((x) => (x ? x + "\n" : "") + c); } catch (_) { toast("Colle avec Ctrl V dans la zone de texte."); } }}><IoLinkOutline size={16} />Coller</button>
        <span />
        <button className="go" onClick={garder} data-testid="nxos-capture-ok">Garder</button>
      </div>
      <input ref={fi} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { setPhoto(e.target.files?.[0] || null); e.target.value = ""; }} />
    </div></div>);
}

/* ---------- Rei propose, l'Équipe réagit ---------- */
const VISAGES = { Rei: "rei", Mina: "mina", "Élise": "elise", Sayuri: "sayuri", "Inès": "ines" };
const LIGNES = {
  publie: [["Mina", "C'est en ligne ! Je préviens tes abonnés ?"], ["Rei", "Publié. Ton univers vient de grandir."]],
  jeu: [["Inès", "Un nouveau jeu sur l'étagère. Une partie avant de reprendre ?"], ["Rei", "Installé. La console est prête."]],
  focus: [["Rei", "Séance terminée. Tu as tenu, bravo."], ["Élise", "Bien joué. Une pause, de l'eau, et on repart ?"]],
  livre: [["Élise", "Un livre de plus dans ta carte de lecteur."], ["Rei", "Terminé ! Note-toi ce que tu en gardes."]],
};
export function reagir(quoi, extra = {}) {
  if (quoi === "publie") momentNX("publie", { titre: extra.titre || "" }); // la touche NX scelle la publication (sans elle, rien)
  const L = LIGNES[quoi]; if (!L) return; const [qui, texte] = L[Math.floor(Math.random() * L.length)];
  notifier({ qui, texte, titre: extra.titre || "", visage: VISAGES[qui], ...extra });
}
// au démarrage (une fois toutes les 3 heures au plus) : Rei regarde et propose, sans jamais bloquer
export function useReiPropose(at) {
  useEffect(() => {
    const t = setTimeout(() => {
      try { const der = +localStorage.getItem("nx-rei-vu") || 0; if (Date.now() - der < 3 * 3600e3) return; localStorage.setItem("nx-rei-vu", String(Date.now())); } catch (_) { return; }
      const items = at.items || []; const jour = 86400e3;
      const ecrits = items.filter((i) => ["document", "manuscrit", "scenario", "note"].includes(i.kind)).map((i) => +new Date(i.updated_at || i.created_at || 0)).sort((a, b) => b - a);
      if (ecrits[0] && Date.now() - ecrits[0] > 3 * jour) notifier({ cle: "rei-ecrire", qui: "Rei", visage: VISAGES.Rei, titre: "Une séance de 25 minutes ?", texte: `Tu n'as pas écrit depuis ${Math.floor((Date.now() - ecrits[0]) / jour)} jours. Je lance le Focus si tu veux.`, app: "@focus" });
      const inbox = items.filter((i) => !i.universe_id && !i.fields?.folder_id && i.kind !== "folder" && i.kind !== "oeuvre");
      if (inbox.length >= 6) notifier({ cle: "rei-inbox", qui: "Rei", visage: VISAGES.Rei, titre: `${inbox.length} éléments attendent dans l'Inbox`, texte: "On les range ensemble ? Glisse-les vers un univers ou un dossier.", app: "inbox" });
    }, 15000);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}

/* ---------- accessibilité ---------- */
export function appliquerAcces(S) {
  const r = document.documentElement; const a = S.acces || {};
  r.style.setProperty("--nx-txt", String(a.txt || 1)); r.classList.toggle("nx-txt", (a.txt || 1) !== 1);
  r.classList.toggle("nx-contraste", !!a.contraste); r.classList.toggle("nx-calme", !!a.calme);
}
// le mode Calme (18 déc., test « Lou ») : un seul interrupteur qui coupe d'un coup tout ce qui bouge ou parle tout seul :
// animations, neige de saison, carrousel, Rei et les filles qui parlent d'elles-mêmes, bannières, pensées qui défilent.
// Ce qui était réglé avant est gardé, et revient quand on quitte le mode Calme.
const CALME_CLES = [["sx_eq_auto", "off"], ["nx-dnd", "1"], ["sx_saisons", "off"], ["nx-murmures", "0"]];
export function modeCalme(on) {
  try {
    if (on) { const avant = {}; CALME_CLES.forEach(([k, v]) => { avant[k] = localStorage.getItem(k); localStorage.setItem(k, v); }); localStorage.setItem("nx-calme-avant", JSON.stringify(avant)); }
    else { const avant = JSON.parse(localStorage.getItem("nx-calme-avant") || "{}"); CALME_CLES.forEach(([k]) => { if (avant[k] == null) localStorage.removeItem(k); else localStorage.setItem(k, avant[k]); }); localStorage.removeItem("nx-calme-avant"); }
    window.dispatchEvent(new Event("nx-saison"));
  } catch (_) { /* rien */ }
  window.dispatchEvent(new CustomEvent("nx-os-set", { detail: { acces: { ...((JSON.parse(localStorage.getItem("nx-os-1") || "{}").acces) || {}), calme: !!on } } }));
}
export const estCalme = () => typeof document !== "undefined" && document.documentElement.classList.contains("nx-calme");
export function lireAVoixHaute(el) {
  try { const synth = window.speechSynthesis; if (!synth) { toast("La lecture à voix haute n'est pas disponible ici."); return; }
    if (synth.speaking) { synth.cancel(); return; }
    const sel = String(window.getSelection?.() || "").trim(); const txt = (sel || el?.innerText || "").replace(/\s+/g, " ").slice(0, 6000); if (!txt) return;
    const u = new SpeechSynthesisUtterance(txt); u.lang = "fr-FR"; const v = synth.getVoices().find((x) => /^fr/i.test(x.lang)); if (v) u.voice = v; synth.speak(u);
    toast("Lecture à voix haute", { description: "Recommence pour l'arrêter.", icon: <IoVolumeHighOutline size={16} /> });
  } catch (_) { /* rien */ }
}

/* ---------- téléphone : le bord gauche pour revenir, le bas pour le bureau ---------- */
export function useGestesTel({ actif, onRetour, onBureau }) {
  useEffect(() => {
    // 20 déc. (gestes fluides) : l'appli suit le doigt elle-même (transform en ligne, une fois par image), sans variable posée sur
    // toute la page (elle faisait recalculer le style de chaque élément à chaque mouvement). On lâche : elle part, ou elle revient.
    if (!actif) return undefined; let s = null, raf = 0, but = null;
    const app = () => document.querySelector(".nxos .nxo-plein");
    const peindre = () => { raf = 0; const el = app(); if (!el || !but) return; el.style.transform = but; };
    const poser = (t) => { but = t; if (!raf) raf = requestAnimationFrame(peindre); };
    const lacher = (el, t, apres) => { if (raf) { cancelAnimationFrame(raf); raf = 0; } but = null; if (!el) { apres?.(); return; }
      el.style.transition = "transform .24s cubic-bezier(.2,.8,.2,1), opacity .24s"; el.style.transform = t.tr; if (t.op != null) el.style.opacity = t.op;
      const net = () => { el.style.transition = ""; el.style.transform = ""; el.style.opacity = ""; el.style.boxShadow = ""; el.style.willChange = ""; };
      setTimeout(() => { if (apres) { apres(); setTimeout(() => { if (el.isConnected) net(); }, 80); } else net(); }, 250); };
    const d = (e) => { const p = e.touches[0]; const t = Date.now();
      if (p.clientX < 22) s = { x: p.clientX, y: p.clientY, k: "bord", t, lx: p.clientX, lt: t, v: 0 };
      else if (p.clientY > window.innerHeight - 26) s = { x: p.clientX, y: p.clientY, k: "bas", t, ly: p.clientY, lt: t, v: 0 }; else s = null; };
    const m = (e) => { if (!s) return; const p = e.touches[0]; const dx = p.clientX - s.x, dy = p.clientY - s.y; const now = Date.now();
      if (!s.on) { if (s.k === "bord" && dx > 6 && Math.abs(dx) > Math.abs(dy)) s.on = true; else if (s.k === "bas" && dy < -6) s.on = true; else if (Math.hypot(dx, dy) > 14) { s = null; return; } else return;
        const el = app(); if (el) { el.style.transition = "none"; el.style.willChange = "transform"; if (s.k === "bord") el.style.boxShadow = "-18px 0 40px rgba(0,0,0,.28)"; } }
      if (s.k === "bord") { s.v = (p.clientX - s.lx) / Math.max(1, now - s.lt); s.lx = p.clientX; s.lt = now; poser(`translate3d(${Math.max(0, dx)}px,0,0)`); s.dx = dx; }
      else { s.v = (p.clientY - s.ly) / Math.max(1, now - s.lt); s.ly = p.clientY; s.lt = now; const k = Math.min(1, Math.max(0, -dy) / 420); poser(`translate3d(0,${Math.min(0, dy) * 0.35}px,0) scale(${(1 - k * 0.18).toFixed(4)})`); s.dy = dy; } };
    const u = () => { if (!s) return; const z = s; s = null; if (!z.on) return; const el = app();
      if (z.k === "bord") { if ((z.dx || 0) > window.innerWidth * 0.33 || z.v > 0.5) lacher(el, { tr: "translate3d(100%,0,0)" }, onRetour); else lacher(el, { tr: "translate3d(0,0,0)" }); }
      else if ((z.dy || 0) < -90 || z.v < -0.6) lacher(el, { tr: "translate3d(0,-6%,0) scale(.78)", op: 0 }, onBureau); else lacher(el, { tr: "translate3d(0,0,0) scale(1)" }); };
    window.addEventListener("touchstart", d, { passive: true }); window.addEventListener("touchmove", m, { passive: true }); window.addEventListener("touchend", u, { passive: true }); window.addEventListener("touchcancel", u, { passive: true });
    return () => { if (raf) cancelAnimationFrame(raf); window.removeEventListener("touchstart", d); window.removeEventListener("touchmove", m); window.removeEventListener("touchend", u); window.removeEventListener("touchcancel", u); };
  }, [actif, onRetour, onBureau]);
}

/* ---------- installer la Station comme une appli (écran d'accueil, plein écran) ---------- */
let invite = null;
if (typeof window !== "undefined") window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); invite = e; });
export const peutInstaller = () => !!invite;
export const dejaInstallee = () => { try { return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true; } catch (_) { return false; } };
export async function installerAppli() {
  if (dejaInstallee()) { toast("La Station est déjà installée sur cet appareil."); return; }
  if (invite) { invite.prompt(); try { await invite.userChoice; } catch (_) { /* rien */ } invite = null; return; }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  toast("Installer la Station", { description: ios ? "Touche le bouton Partager de Safari, puis « Sur l'écran d'accueil »." : "Dans le menu du navigateur, choisis « Installer l'application » ou « Ajouter à l'écran d'accueil ».", duration: 7000 });
}
