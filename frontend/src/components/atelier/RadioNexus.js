import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useApp } from "@/context/AppContext";
import { ALBUMS_TOUS, albumCover, albumKeyOf, isAlbumId, hasTrack } from "@/lib/albums";
import { useMusicStatus, useAlbumsMeta } from "@/components/AlbumBrowser";
import { pressMenu } from "@/components/atelier/ContextMenu";
import { atelierApi } from "@/lib/atelier";
import "@/components/atelier/radioNexus.css";

// La Radio de la Station (19 déc., validée par Brichel sur l'artefact « Radio Nexus ») :
// l'appareil NX·RADIO toujours visible (à gauche sur PC, une tranche en bas sur téléphone), tes disques à côté,
// un seul défilement, Accueil · Bibliothèque · Favoris, la recherche, l'ajout d'une playlist, l'intérieur d'un disque (une seule liste,
// même pour 100 titres), l'écran de l'appareil (Clip d'abord, Pochette, Pistes) et le plein écran en scène de cinéma.
// Deux moteurs : la Radio YouTube (useRadio) et les albums de la Station (le lecteur ♪). Le clip YouTube reste visible, jamais sous 200 × 200, rien par-dessus.

// les polices de l'appareil (afficheur, étiquettes), chargées une fois
if (typeof document !== "undefined" && !document.getElementById("rn-polices")) { const l = document.createElement("link"); l.id = "rn-polices"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600;700&family=Share+Tech+Mono&family=Shippori+Mincho:wght@800&display=swap"; document.head.append(l); }
const mmss = (s) => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const hm = (s) => { const m = Math.round((s || 0) / 60); return m >= 60 ? `${Math.floor(m / 60)} H ${String(m % 60).padStart(2, "0")}` : `${m} MIN`; };
const lire = (k, v) => { try { const x = localStorage.getItem("nx-rn-" + k); return x ? JSON.parse(x) : v; } catch (_) { return v; } };
const garder = (k, v) => { try { localStorage.setItem("nx-rn-" + k, JSON.stringify(v)); } catch (_) { /* rien */ } };
const norm = (s = "") => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const FORMES = { vinyle: "VINYLE", cd: "CD GRAVÉ", album: "ALBUM" };
const KANJI = "音夏街雪影未祈宙和猫藍砂撃百光夜風";
const kanjiDe = (id = "") => KANJI[[...String(id)].reduce((n, c) => n + c.charCodeAt(0), 0) % KANJI.length];

const P = {
  play: "M8 5l11 7-11 7z", pause: "M7 5h4v14H7zM13 5h4v14h-4z", prev: "M6 5h2v14H6zM20 5v14L9 12z", next: "M16 5h2v14h-2zM4 5v14l11-7z",
  moins: "M12 5V1L6 6l6 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z", plus: "M12 5V1l6 5-6 5V7a6 6 0 1 0 6 6h2a8 8 0 1 1-8-8z",
  alea: "M16 3h5v5l-1.8-1.8-4 4-1.4-1.4 4-4zM3 4.4 4.4 3 21 19.6 19.6 21zM14.6 13.2l1.4-1.4 3.2 3.2L21 13.2V21h-7.8l1.8-1.8z",
  station: "M18.6 6.6c-1.5 0-2.9.6-4 1.7L12 10.6 9.4 8.3a5.6 5.6 0 1 0 0 7.4l2.6-2.3 2.6 2.3a5.6 5.6 0 1 0 4-9.1zM8 14.2a3.2 3.2 0 1 1 0-4.4l2.5 2.2zm8 0L13.5 12 16 9.8a3.2 3.2 0 1 1 0 4.4z",
  coeur: "M12 21 10.6 19.7C5.4 15 2 11.9 2 8.1 2 5 4.4 2.6 7.5 2.6c1.7 0 3.4.8 4.5 2.1 1.1-1.3 2.8-2.1 4.5-2.1C19.6 2.6 22 5 22 8.1c0 3.8-3.4 6.9-8.6 11.6z",
  pistes: "M3 5h12v2H3zm0 6h12v2H3zm0 6h8v2H3zm14-6v7.2A3 3 0 1 0 19 21v-8h3v-2z", ecran: "M3 4h18v13H3zm2 2v9h14V6zM8 19h8v2H8z",
  vol: "M3 9v6h4l5 5V4L7 9zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4z",
  yt: "M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9l5.8 3.1z",
  maison: "M3 11 12 3l9 8v10h-6v-6H9v6H3z", biblio: "M4 3h3v18H4zM9 3h3v18H9zM14.5 4.2l2.9-.8 4.6 17-2.9.8z", ajout: "M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z",
};
// une pochette vide (pas d'image, ou une image qui ne charge pas) : une vraie pochette dessinée, aux couleurs du disque, avec son nom et son kanji
const teinte = (id = "") => [...String(id)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 360, 7);
const degrade = (d) => { const h = teinte(d?.id); return `radial-gradient(70% 60% at 72% 25%,hsl(${(h + 20) % 360} 85% 72% / .55),transparent 70%),linear-gradient(135deg,hsl(${h} 58% 46%),hsl(${(h + 40) % 360} 52% 16%))`; };
const fondLab = (d, img) => (img ? `url("${img}") center/cover, ${degrade(d)}` : degrade(d));
const ph = (d, titre = true) => <span className="ph" style={{ background: degrade(d) }} aria-hidden="true">{titre && <b>{d.t}</b>}<i>{kanjiDe(d.id)}</i></span>;
const cache = (e) => { e.currentTarget.style.display = "none"; };
const Ic = ({ d, className }) => <svg viewBox="0 0 24 24" className={className} aria-hidden="true"><path d={d} /></svg>;

export default function RadioNexus({ r, at, coverOf, thumb, vidOf, idsOf, titles, loadTitles, onEdit, onRemove }) {
  const app = useApp(); useMusicStatus(); const metaAlb = useAlbumsMeta();
  const { playAlbum, albumTrack, ambienceId, appPlaying, muted, muteMusic, toggleMusic } = app;
  const root = useRef(null); const bay = useRef(null); const discEl = useRef(null); const dev = useRef(null); const scan = useRef(null); const ledsEl = useRef(null);
  const crt = useRef(null); const scM = useRef(null); const scMil = useRef(null); const qEl = useRef(null);
  const [tel, setTel] = useState(false); const [devOuvert, setDevOuvert] = useState(false);
  const [route, setRoute] = useState({ vue: "accueil" }); const pile = useRef([]);
  const [q, setQ] = useState(""); const [res, setRes] = useState(null); const [cherche, setCherche] = useState(false); const [filtre, setFiltre] = useState("tout");
  const [holo, setHolo] = useState(false); const [sv, setSv] = useState("clip"); const [plein, setPlein] = useState(false); const [ss, setSs] = useState("clip"); const [calme, setCalme] = useState(false);
  const [restant, setRestant] = useState(() => lire("restant", false));
  const [ajout, setAjout] = useState(null); const [toastTxt, setToastTxt] = useState(""); const [, force] = useState(0);
  const [pistes, setPistes] = useState({}); const [recents, setRecents] = useState(() => lire("recents", []));
  const [flt, setFlt] = useState(""); const [montre, setMontre] = useState(30);
  const toastT = useRef(0); const toast = (m) => { setToastTxt(m); clearTimeout(toastT.current); toastT.current = setTimeout(() => setToastTxt(""), 1900); };

  /* ——— les disques : tes playlists YouTube et les albums de la Station ——— */
  const ytDiscs = useMemo(() => r.list.map((p) => ({ id: p.id, kind: "yt", p, t: p.title || "Playlist", a: p.cat || (p.vids?.length ? "CD gravé" : "Playlist YouTube"), f: p.forme === "cd" ? "cd" : "vinyle", img: coverOf(p), fav: !!p.fav, color: p.color })), [r.list, coverOf]);
  const alDiscs = useMemo(() => ALBUMS_TOUS.map((a) => ({ id: "al:" + a.key, kind: "al", al: a, t: a.title, a: a.by, f: "album", img: albumCover(a), fav: false, color: "", pistes: a.tracks.map((x) => ({ t: x.title, a: a.by, d: x.dur, ok: hasTrack(x.file) })) })), [app.ambienceId, metaAlb]); // eslint-disable-line
  const D = useMemo(() => [...ytDiscs, ...alDiscs], [ytDiscs, alDiscs]);
  const parId = (id) => D.find((d) => d.id === id);

  // les titres d'une playlist YouTube : ceux du lecteur pour le disque en cours, sinon demandés au serveur (et gardés)
  const chargerPistes = async (d) => {
    if (!d || d.kind !== "yt" || pistes[d.id]) return;
    let ids = d.p.vids?.length ? d.p.vids : (r.pl?.id === d.id && r.info.ids?.length ? r.info.ids : null);
    try { if (!ids) ids = await idsOf(d.p); } catch (_) { ids = []; }
    ids = ids || []; setPistes((o) => ({ ...o, [d.id]: ids }));
    if (ids.length) { await loadTitles(ids.slice(0, 300)); force((x) => x + 1); }
  };
  const pistesDe = (d) => {
    if (!d) return [];
    if (d.kind === "al") return d.pistes;
    const ids = (r.pl?.id === d.id && !d.p.vids?.length && r.info.ids?.length) ? r.info.ids : pistes[d.id] || [];
    return ids.map((v) => ({ t: titles[v]?.title || "…", a: titles[v]?.author || "", d: 0, vid: v }));
  };

  /* ——— ce qui joue ——— */
  const alKey = isAlbumId(ambienceId) ? albumKeyOf(ambienceId) : "";
  const alJoue = !!alKey && appPlaying && !muted && !muteMusic;
  const cur = r.pl ? (parId(r.pl.id) || { id: r.pl.id, kind: "yt", p: r.pl, t: r.pl.title || "YouTube", a: "YouTube", f: "vinyle", img: coverOf(r.pl), fav: false })
    : alKey ? parId("al:" + alKey) : null;
  const joue = cur?.kind === "yt" ? r.playing : cur?.kind === "al" ? alJoue : false;
  const idx = !cur ? 0 : cur.kind === "al" ? (albumTrack?.i || 0) : cur.p.vids?.length ? ((r.pl?.off || 0) + (r.info.i || 0)) % cur.p.vids.length : (r.info.i || 0);
  const lesPistes = pistesDe(cur);
  const n = cur?.kind === "al" ? cur.pistes.length : (cur?.p?.vids?.length || r.info.n || lesPistes.length || 0);
  // le temps d'un album : le lecteur de la Station ne le donne pas, on le compte
  const [alT, setAlT] = useState(0);
  useEffect(() => { setAlT(0); }, [alKey, albumTrack?.i]);
  useEffect(() => { if (!alJoue) return undefined; const t = setInterval(() => setAlT((x) => x + 1), 1000); return () => clearInterval(t); }, [alJoue]);
  const t = cur?.kind === "yt" ? (r.info.t || 0) : alT;
  const dur = cur?.kind === "yt" ? (r.info.d || 0) : (cur?.pistes?.[idx]?.d || 0);
  const titre = !cur ? "Choisis un disque" : cur.kind === "yt" ? (r.info.title || lesPistes[idx]?.t || cur.t) : (cur.pistes[idx]?.t || cur.t);
  const auteur = !cur ? "" : cur.kind === "yt" ? (r.info.author || lesPistes[idx]?.a || "") : cur.a;
  const art = cur ? (cur.kind === "yt" && r.info.vid && !cur.p.cover ? thumb(r.info.vid) : cur.img) : "";
  const disqueN = cur ? D.findIndex((d) => d.id === cur.id) + 1 : 1;

  useEffect(() => { document.body.classList.add("rn-ouverte"); return () => document.body.classList.remove("rn-ouverte"); }, []);
  /* ——— mesurer la place : téléphone ou PC, et la hauteur de la fenêtre qui défile ——— */
  useLayoutEffect(() => {
    const el = root.current; if (!el) return undefined;
    let hote = el.parentElement; while (hote && hote !== document.body) { const o = getComputedStyle(hote).overflowY; if (o === "auto" || o === "scroll") break; hote = hote.parentElement; }
    const mesure = () => { setTel(el.clientWidth < 900); const vrai = hote && hote !== document.body; const pad = vrai ? parseFloat(getComputedStyle(hote).paddingTop) || 0 : 0;
      const h = vrai ? hote.clientHeight - pad - (parseFloat(getComputedStyle(hote).paddingBottom) || 0) : window.innerHeight; el.style.setProperty("--rn-h", h + "px"); el.style.setProperty("--rn-top", -pad + "px"); };
    let dernierY = 0; // 20 déc. : la barre s'efface quand on descend, revient dès qu'on remonte
    const defil = () => { const y = hote && hote !== document.body ? hote.scrollTop : window.scrollY; el.classList.toggle("defile", y > 6);
      if (y > dernierY + 6 && y > 140) el.classList.add("cache-barre"); else if (y < dernierY - 6 || y < 60) el.classList.remove("cache-barre"); if (Math.abs(y - dernierY) > 6) dernierY = y; };
    (hote && hote !== document.body ? hote : window).addEventListener("scroll", defil, { passive: true }); defil();
    mesure(); const ro = new ResizeObserver(mesure); ro.observe(el); if (hote && hote !== document.body) ro.observe(hote); window.addEventListener("resize", mesure);
    return () => { ro.disconnect(); window.removeEventListener("resize", mesure); (hote && hote !== document.body ? hote : window).removeEventListener("scroll", defil); };
  }, []);
  const hoteDefil = () => { let h = root.current?.parentElement; while (h && h !== document.body) { const o = getComputedStyle(h).overflowY; if (o === "auto" || o === "scroll") return h; h = h.parentElement; } return null; };
  const enHaut = () => { const h = hoteDefil(); if (h) h.scrollTo({ top: 0 }); else window.scrollTo({ top: 0 }); };

  /* ——— la navigation ——— */
  const aller = (vue, id) => { pile.current.push(route); setRoute({ vue, id, de: vue === "disque" ? (route.vue === "disque" ? route.de : route.vue) : undefined }); setQ(""); setRes(null); setFlt(""); setMontre(30); enHaut(); };
  const retour = () => { const p = pile.current.pop() || { vue: "accueil" }; setRoute(p); setFlt(""); setMontre(30); enHaut(); };
  const ouvrir = (d) => { aller("disque", d.id); chargerPistes(d); };
  useEffect(() => { if (route.vue === "disque") chargerPistes(parId(route.id)); }, [route.id]); // eslint-disable-line
  useEffect(() => { if (cur?.kind === "yt" && cur.p.vids?.length) chargerPistes(cur); }, [cur?.id]); // eslint-disable-line
  useEffect(() => { if (cur?.kind === "yt" && r.info.ids?.length && !cur.p.vids?.length) { loadTitles(r.info.ids.slice(0, 300)).then(() => force((x) => x + 1)); } }, [cur?.id, r.info.ids?.length]); // eslint-disable-line

  /* ——— charger un disque : il vole jusqu'à la baie, la plaque s'ouvre, l'ancien sort, le nouveau se pose ——— */
  const enCours = useRef(false);
  const lancer = (d, i) => {
    if (d.kind === "yt") { if (r.pl?.id === d.id) { const nn = d.p.vids?.length; r.jump(nn ? ((i - (r.pl.off || 0)) % nn + nn) % nn : i); } else if (i) r.playAt(d.p, i); else r.play(d.p); }
    else { r.stop(); playAlbum(d.al.key, i || 0); }
    const rc = [d.id, ...recents.filter((x) => x !== d.id)].slice(0, 12); setRecents(rc); garder("recents", rc);
  };
  const poser = (d, i) => {
    const b = bay.current, c = discEl.current; if (!b || !c) { lancer(d, i); enCours.current = false; return; }
    b.classList.add("ouvert"); c.classList.add("rx-sort");
    setTimeout(() => {
      lancer(d, i); c.classList.remove("rx-sort"); dev.current?.classList.remove("clac"); void dev.current?.offsetWidth; dev.current?.classList.add("clac");
      scan.current?.animate?.([{ top: "0%", opacity: 1 }, { top: "100%", opacity: 0 }], { duration: 700, easing: "ease-out" }); balaye();
      setTimeout(() => { b.classList.remove("ouvert"); enCours.current = false; }, 420);
    }, 340);
  };
  const charger = (d, i = 0, de) => {
    if (!d) return;
    if (cur?.id === d.id) { if (i === idx && joue) return; lancer(d, i); balaye(); return; }
    if (enCours.current) return; enCours.current = true;
    const cible = tel && !devOuvert ? root.current?.querySelector(".dock .baie") : bay.current;
    const b = cible?.getBoundingClientRect(); const a0 = de?.getBoundingClientRect?.();
    if (!b || !a0 || !a0.width || !b.width || b.bottom < 0 || b.top > window.innerHeight) { poser(d, i); return; }
    const m = Math.min(a0.width, a0.height); const ax = a0.left + (a0.width - m) / 2, ay = a0.top + (a0.height - m) / 2;
    const w = document.createElement("div"); w.className = "rn rn-port" + (tel ? " tel" : "");
    const v = document.createElement("div"); v.className = "vol" + (d.f === "cd" ? " cd" : ""); const lab = document.createElement("i"); lab.style.background = fondLab(d, d.img); v.append(lab);
    Object.assign(v.style, { left: ax + "px", top: ay + "px", width: m + "px", height: m + "px" }); w.append(v); document.body.append(w);
    const tgt = Math.min(b.width, b.height) * (cible === bay.current ? 0.9 : 0.88); const sc = tgt / m;
    const tx = b.left + b.width / 2 - (ax + m / 2), ty = b.top + (cible === bay.current ? b.height * 0.49 : b.height / 2) - (ay + m / 2);
    requestAnimationFrame(() => requestAnimationFrame(() => { v.style.transform = `translate(${tx}px,${ty}px) scale(${sc}) rotate(360deg)`; v.style.opacity = "0"; }));
    setTimeout(() => { w.remove(); poser(d, i); }, 640);
  };
  const balaye = () => { const L = ledsEl.current; if (!L) return; L.classList.remove("balaye"); void L.offsetWidth; L.classList.add("balaye"); };

  /* ——— les touches ——— */
  const basculer = () => { if (!cur) { charger(D[0], 0); return; } if (cur.kind === "yt") r.toggle(); else toggleMusic(); };
  const suivant = () => { if (!cur) return; if (cur.kind === "yt") r.next(); else if (idx + 1 < cur.pistes.length) playAlbum(cur.al.key, idx + 1); balaye(); };
  const precedent = () => { if (!cur) return; if (cur.kind === "yt") r.prev(); else if (alT > 3) playAlbum(cur.al.key, idx); else playAlbum(cur.al.key, Math.max(0, idx - 1)); balaye(); };
  const chercher = (pas, frac) => { if (cur?.kind !== "yt" || !dur) return; r.seek(frac == null ? Math.max(0, Math.min(dur - 1, t + pas)) : frac * dur); };
  const basculerFav = (d) => { if (!d || d.kind !== "yt") return; const on = !d.fav; r.save(r.list.map((x) => (x.id === d.id ? { ...x, fav: on } : x))); toast(on ? "Ajouté à tes favoris" : "Retiré de tes favoris"); };
  const ouvrirEcran = (v) => { setHolo(true); setSv(v); };
  const T = { prev: precedent, next: suivant, lec: basculer, moins: () => chercher(-10), plus: () => chercher(10),
    alea: () => { r.setShuffle(!r.shuffle); toast(!r.shuffle ? "Aléatoire" : "Dans l'ordre"); },
    station: () => { r.setStation(!r.station); toast(!r.station ? "Mode Station : les disques s'enchaînent" : "Mode Station coupé"); },
    fav: () => basculerFav(cur), ecran: () => (holo && sv !== "pistes" ? setHolo(false) : ouvrirEcran("clip")), pistes: () => (holo && sv === "pistes" ? setHolo(false) : ouvrirEcran("pistes")) };
  const touche = (k) => (e) => { const b = e.currentTarget; b.classList.remove("flash"); void b.offsetWidth; b.classList.add("flash"); setTimeout(() => b.classList.remove("flash"), 220); T[k](); };
  const glisser = (f) => (e) => { const el = e.currentTarget; const go = (x) => { const b = el.getBoundingClientRect(); f(Math.max(0, Math.min(1, (x - b.left) / b.width))); };
    go(e.clientX); const mv = (ev) => go(ev.clientX); const up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); }; window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); };
  const [vol, setVol] = useState(r.vol ?? 80); useEffect(() => setVol(r.vol ?? 80), [r.vol]);
  const tempsTxt = restant ? "-" + mmss(Math.max(0, dur - t)) : mmss(t);
  const basculerTemps = (e) => { e.stopPropagation(); const v = !restant; setRestant(v); garder("restant", v); };
  const frac = dur ? Math.min(1, t / dur) : 0;

  /* ——— le clip : le lecteur YouTube vient se poser sur l'écran (ou sur la scène), visible, jamais sous 200 × 200 ——— */
  const clipEcran = holo && sv === "clip" && cur?.kind === "yt" && !plein;
  const clipScene = plein && ss === "clip" && cur?.kind === "yt";
  useEffect(() => {
    const doc = document.documentElement; const off = () => document.body.classList.remove("rd-clip");
    if (!clipEcran) { off(); return undefined; }
    let raf = 0; const suivre = () => { const el = crt.current; if (el) { const b = el.getBoundingClientRect(); const ok = b.width >= 200 && b.height >= 200 && b.top >= 0 && b.bottom <= window.innerHeight;
      document.body.classList.toggle("rd-clip", ok); if (ok) { doc.style.setProperty("--rdx", b.left + "px"); doc.style.setProperty("--rdy", b.top + "px"); doc.style.setProperty("--rdw", b.width + "px"); doc.style.setProperty("--rdh", b.height + "px"); } }
      raf = requestAnimationFrame(suivre); };
    suivre(); return () => { cancelAnimationFrame(raf); off(); };
  }, [clipEcran]);
  useEffect(() => {
    const doc = document.documentElement; const off = () => document.body.classList.remove("rd-fullyt");
    if (!clipScene) { off(); return undefined; }
    let raf = 0; const suivre = () => { const el = scM.current; if (el) { const b = el.getBoundingClientRect(); const ok = b.width >= 200 && b.height >= 200;
      document.body.classList.toggle("rd-fullyt", ok); if (ok) { doc.style.setProperty("--rfx", b.left + "px"); doc.style.setProperty("--rfy", b.top + "px"); doc.style.setProperty("--rfw", b.width + "px"); doc.style.setProperty("--rfh", b.height + "px"); } }
      raf = requestAnimationFrame(suivre); };
    suivre(); return () => { cancelAnimationFrame(raf); off(); };
  }, [clipScene]);

  /* ——— plein écran : la scène, le clip en 16:9 aussi grand que possible ——— */
  const [large, setLarge] = useState(false); const [taille, setTaille] = useState({ w: 0, h: 0 });
  const tailler = () => { const M = scMil.current?.getBoundingClientRect(); if (!M) return; const lg = window.innerWidth >= 1500; setLarge(lg);
    const dW = M.width - 56 - (lg ? Math.min(420, Math.max(300, window.innerWidth * 0.18)) + 48 : 0), dH = M.height - 20; const ratio = ss === "poch" || cur?.kind !== "yt" ? 1 : 16 / 9;
    let w = dW, h = w / ratio; if (h > dH) { h = dH; w = h * ratio; } setTaille({ w: Math.floor(w), h: Math.floor(h) }); };
  useLayoutEffect(() => { if (!plein) return undefined; tailler(); window.addEventListener("resize", tailler); return () => window.removeEventListener("resize", tailler); }, [plein, ss, cur?.kind]); // eslint-disable-line
  const calmeT = useRef(0); const reveil = () => { setCalme(false); clearTimeout(calmeT.current); calmeT.current = setTimeout(() => setCalme(true), 3000); };
  const ouvrirPlein = () => { setPlein(true); setSs("clip"); setHolo(false); reveil(); try { document.documentElement.requestFullscreen?.().catch(() => {}); } catch (_) { /* rien */ } };
  const fermerPlein = () => { setPlein(false); if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); };
  useEffect(() => { const f = () => { if (!document.fullscreenElement) setPlein(false); }; document.addEventListener("fullscreenchange", f); return () => document.removeEventListener("fullscreenchange", f); }, []);

  /* ——— le clavier, quand la Radio a la main ——— */
  const onKey = (e) => {
    if (e.target.matches("input,textarea")) { if (e.key === "Escape") e.target.blur(); return; }
    if (e.key === "/") { e.preventDefault(); qEl.current?.focus(); }
    else if (e.key === " " && !e.target.closest("button,[role=slider]")) { e.preventDefault(); basculer(); }
    else if (e.key === "ArrowRight" && !e.target.closest("[role=slider]")) (e.shiftKey ? suivant() : chercher(5));
    else if (e.key === "ArrowLeft" && !e.target.closest("[role=slider]")) (e.shiftKey ? precedent() : chercher(-5));
    else if (e.key === "Escape") { if (ajout) setAjout(null); else if (plein) fermerPlein(); else if (holo) setHolo(false); else if (devOuvert) setDevOuvert(false); else if (route.vue === "disque") retour(); }
  };

  /* ——— la recherche ——— */
  const nq = norm(q.trim());
  const lancerRecherche = async () => { const v = q.trim(); if (!v) return; if (/youtu/.test(v)) { setAjout({ lien: v, nom: "", f: "vinyle" }); setQ(""); return; }
    setCherche(true); try { setRes(await atelierApi.ytSearch(v)); } catch (_) { toast("Recherche YouTube impossible"); } setCherche(false); };
  const ajouterYt = (v) => { if (r.list.some((x) => vidOf(x.url) === v.id && !/list=/.test(x.url || ""))) return; r.save([...r.list, { id: Date.now().toString(36), url: `https://www.youtube.com/watch?v=${v.id}`, title: v.title, thumb: thumb(v.id) }]); toast("Gravé sur un vinyle, dans ta bibliothèque"); };

  /* ——— 22 déc. : ce qui va avec le titre en cours (même artiste, même ambiance) ——— */
  const vidCur = r.pl ? r.info.vid || "" : ""; const [autour, setAutour] = useState(null);
  useEffect(() => { setAutour(null); if (!vidCur || !r.info.title) return undefined; let v = true; const t0 = setTimeout(() => atelierApi.ytAutour({ v: vidCur, titre: r.info.title, auteur: r.info.author, musique: 1 }).then((x) => v && setAutour(x?.chaine ? x : null), () => {}), 1500); return () => { v = false; clearTimeout(t0); }; }, [vidCur, r.info.title]); // eslint-disable-line
  const videos = (L) => <div className="rn-vids">{L.map((v) => { const fait = r.list.some((x) => vidOf(x.url) === v.id); return <div key={v.id}><button className="v" onClick={() => r.jouerVideo(v)} aria-label={`Écouter ${v.title}`}><img src={v.img || thumb(v.id)} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} /><Ic d={P.play} /></button><b>{v.title}</b><small>{v.author}</small><button className="a" disabled={fait} onClick={() => ajouterYt(v)}>{fait ? "Dans ta radio" : "Ajouter"}</button></div>; })}</div>;

  /* ——— ajouter une playlist ——— */
  const lienOk = (v) => /^(https?:\/\/)?(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\//i.test(v || "") && (/[?&]list=/.test(v) || !!vidOf(v));
  const graver = () => { const a = ajout; if (!a || !lienOk(a.lien)) return; const d = { id: Date.now().toString(36), url: a.lien.trim(), title: a.nom.trim() || "Ma playlist", forme: a.f, cat: "" };
    r.save([...r.list, d]); setAjout(null); toast(`« ${d.title} » est gravé sur ${a.f === "cd" ? "un CD" : "un vinyle"}`); pile.current.push(route); setRoute({ vue: "disque", id: d.id, de: "biblio" }); enHaut(); };

  /* ——— les morceaux d'interface ——— */
  const poch = (d, onClick) => (
    <button className="poch" onClick={onClick} aria-label={`Ouvrir ${d.t}`} style={{ "--dc": d.color || "var(--brand)" }}>
      {ph(d)}{d.img && <img src={d.img} alt="" loading="lazy" onError={cache} />}
    </button>);
  const menuDe = (d) => (e) => { if (d.kind !== "yt") return; pressMenu(e, [
    { label: cur?.id === d.id ? "Dans la radio" : "Mettre dans la radio", onClick: () => charger(d, 0) },
    { label: d.fav ? "Retirer des favoris" : "Ajouter aux favoris", onClick: () => basculerFav(d) },
    { label: "Modifier (pochette, nom, catégorie…)", onClick: () => onEdit?.(d.p) }, "-",
    { label: "Retirer de la radio", danger: true, onClick: () => onRemove?.(d.p) }]); };
  // des fonctions de rendu (pas des composants) : les pochettes ne sont pas recréées à chaque battement du lecteur
  const item = (d) => { const ici = cur?.id === d.id;
    const go = (e) => { if (ici) { basculer(); return; } const dq = e.currentTarget.closest(".it")?.querySelector(".dq"); if (dq) dq.style.opacity = "0"; charger(d, 0, dq); };
    return (
      <div key={d.id} className={"it" + (d.f === "cd" ? " cd" : "") + (ici ? " ici" : "") + (joue ? "" : " pause")} style={{ "--dc": d.color || "var(--brand)", "--lab": fondLab(d, d.img) }} onContextMenu={menuDe(d)} data-testid={`rn-it-${d.id}`}>
        <span className="vp"><button className="dq" onClick={go} aria-label={`Charger ${d.t} dans la radio`} ref={(el) => { if (el && !ici) el.style.opacity = ""; }} />
          {poch(d, () => ouvrir(d))}
          <button className="charger" onClick={go}><Ic d={ici && joue ? P.pause : P.play} /><span>{ici ? (joue ? "DANS LA RADIO" : "REPRENDRE") : "CHARGER"}</span></button></span>
        <span className="cap"><b onClick={() => ouvrir(d)} style={{ cursor: "pointer" }}>{d.t}</b><small>{d.a}{d.kind === "al" ? ` · ${d.pistes.length} titres` : d.p.vids?.length ? ` · ${d.p.vids.length} titres` : ""}</small>
          <span className="tag"><span>{FORMES[d.f]}</span>{d.kind === "yt" ? <span className="yt">YOUTUBE</span> : <span>STATION</span>}</span></span>
      </div>); };
  const grille = (L) => <div className="rack">{L.map(item)}</div>;
  const rangee = (L) => <div className="rangee">{L.map(item)}</div>;
  const bloc = (titre, voir, children) => <section className="bloc"><div className="bloc-h"><h2>{titre}</h2>{voir && <button onClick={voir[1]}>{voir[0]} →</button>}</div>{children}</section>;
  const ligne = (d, i, x, avecDisque) => { const on = cur?.id === d.id && idx === i;
    return (
      <button key={d.id + ":" + i} className={"pi" + (on ? " ici" : "") + (joue ? "" : " pause")} disabled={x.ok === false} onClick={(e) => (on ? basculer() : charger(d, i, root.current?.querySelector(".manche .dq") || e.currentTarget))}>
        <span className="n"><span>{String(i + 1).padStart(2, "0")}</span><Ic d={P.play} /><span className="eq"><i /><i /><i /></span></span>
        <span style={{ minWidth: 0 }}><b>{x.t}</b><small>{x.a}{avecDisque ? " · " + d.t : ""}</small></span><span className="d">{x.d ? mmss(x.d) : ""}</span>
      </button>); };

  /* ——— les pages ——— */
  const vue = q.trim() ? "recherche" : route.vue;
  const L_fav = D.filter((d) => d.fav);
  const page = () => {
    if (vue === "recherche") {
      const Ld = D.filter((d) => norm(d.t + " " + d.a).includes(nq)); const Lp = [];
      D.forEach((d) => pistesDe(d).forEach((x, i) => { if (Lp.length < 40 && norm(x.t + " " + x.a).includes(nq)) Lp.push([d, i, x]); }));
      return <>
        <div className="tete-rack"><div><h1>« {q.trim()} »</h1><p>{Ld.length} disque{Ld.length > 1 ? "s" : ""} · {Lp.length} titre{Lp.length > 1 ? "s" : ""} dans ta radio · Entrée cherche sur YouTube.</p></div></div>
        {Lp.length > 0 && bloc("Titres", null, <div className="liste"><div className="liste-h"><b>TITRES · TOUCHE POUR ÉCOUTER</b></div>{Lp.slice(0, 12).map(([d, i, x]) => ligne(d, i, x, true))}</div>)}
        {Ld.length > 0 && bloc("Disques", null, grille(Ld))}
        <section className="yt-res bloc"><div className="bloc-h"><h2>Sur YouTube</h2>{!res && <button onClick={lancerRecherche}>{cherche ? "…" : "Chercher « " + q.trim() + " »"} →</button>}</div>
          {res && <div className="yt-l">{res.map((v) => { const fait = r.list.some((x) => vidOf(x.url) === v.id);
            return <div className="yt-r" key={v.id}><span className="mini"><img src={thumb(v.id)} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></span><span style={{ minWidth: 0 }}><b>{v.title}</b><small>{v.author || v.channel || "YouTube"}</small></span>
              <span style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><button className="btn" onClick={() => r.play({ id: "yt" + v.id, url: `https://www.youtube.com/watch?v=${v.id}`, title: v.title, thumb: thumb(v.id) })}><Ic d={P.play} />Écouter</button><button className="btn" disabled={fait} onClick={() => ajouterYt(v)}>{fait ? "✓ Dans ta radio" : "+ Ajouter à ta radio"}</button></span></div>; })}</div>}
        </section></>;
    }
    if (vue === "biblio") { const L = D.filter((d) => filtre === "tout" || d.f === filtre);
      return <>
        <div className="tete-rack"><div><h1>Bibliothèque</h1><p>Tous tes disques. Touche le disque qui dépasse pour le charger, la pochette pour l'ouvrir.</p></div>
          <nav className="onglets">{[["tout", "Tout"], ["vinyle", "Vinyles"], ["cd", "CD gravés"], ["album", "Albums"]].map(([k, l]) => <button key={k} className={filtre === k ? "on" : ""} onClick={() => setFiltre(k)}>{l}</button>)}</nav></div>
        <div className="rx-h"><span>RACK · {L.length} DISQUE{L.length > 1 ? "S" : ""}</span><span>LE DISQUE QUI DÉPASSE : CHARGER</span></div>
        {L.length ? grille(L) : <p className="vide">Rien ici pour l'instant : « Ajouter une playlist », en haut.</p>}</>; }
    if (vue === "favoris") return <>
      <div className="tete-rack"><div><h1>Favoris</h1><p>Le cœur de la radio, ou celui d'un disque, l'ajoute ici.</p></div></div>
      {L_fav.length ? grille(L_fav) : <p className="vide">Pas encore de favori.</p>}</>;
    if (vue === "disque") { const d = parId(route.id); if (!d) return <p className="vide">Ce disque n'est plus dans ta radio.</p>;
      const ici = cur?.id === d.id; const L = pistesDe(d); const nn = d.kind === "al" ? L.length : (d.p.vids?.length || L.length);
      const tot = L.reduce((s, x) => s + (x.d || 0), 0); const idxs = L.map((_, i) => i).filter((i) => !flt || norm(L[i].t + " " + L[i].a).includes(norm(flt)));
      const lim = Math.max(montre, ici ? idx + 6 : 0);
      return <>
        <button className="retour" onClick={retour}><svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6" /></svg>{{ accueil: "Accueil", biblio: "Bibliothèque", favoris: "Favoris" }[route.de] || "Retour"}</button>
        <section className="disque" style={{ "--dc": d.color || "var(--brand)" }}>
          <div className="ouvre"><div className="flou">{d.img && <img src={d.img} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}</div><span className="kanji">{kanjiDe(d.id)}</span>
            <div className={"manche" + (d.f === "cd" ? " cd" : "") + (ici ? " vide" : "")}><button className="dq" onClick={(e) => charger(d, 0, e.currentTarget)} aria-label="Charger ce disque dans la radio"><i style={{ background: fondLab(d, d.img) }} /></button>
              <div className="poch">{ph(d)}{d.img && <img src={d.img} alt="" onError={cache} />}</div></div>
            <div className="fiche"><div className="sur">{FORMES[d.f]} · {d.kind === "yt" ? "PLAYLIST YOUTUBE" : "ALBUM DE LA STATION"}</div><h1>{d.t}</h1><div className="par">{d.a}</div>
              <div className="acts"><button className="btn prim" onClick={(e) => (ici ? basculer() : charger(d, 0, root.current?.querySelector(".manche .dq") || e.currentTarget))}><Ic d={ici && joue ? P.pause : P.play} />{ici ? (joue ? "Pause" : "Reprendre") : "Charger dans la radio"}</button>
                {d.kind === "yt" && <button className="btn" onClick={() => { r.setShuffle(true); charger(d, nn ? Math.floor(Math.random() * nn) : 0, root.current?.querySelector(".manche .dq")); }}><Ic d={P.alea} />Aléatoire</button>}
                {d.kind === "yt" && <button className={"btn ico" + (d.fav ? " on" : "")} onClick={() => basculerFav(d)} aria-label="Favori"><Ic d={P.coeur} /></button>}</div>
              <div className="etat">{ici && <><i />DANS LA RADIO · TITRE {idx + 1}/{n || nn} · {joue ? "LECTURE" : "PAUSE"}</>}</div>
              <div className="cred2">{nn > 0 && <span><b>{nn}</b> TITRES</span>}{tot > 0 && <span><b>{hm(tot)}</b></span>}<span>{d.kind === "yt" ? <>SYNCHRO <b>ACTIVE</b></> : <>CRÉDITS <b>{d.a.toUpperCase()}</b></>}</span></div></div></div>
          <div className="liste" style={{ marginTop: 22 }}><div className="liste-h"><b>{nn ? `${nn} TITRES · TOUCHE UN TITRE POUR L'ÉCOUTER` : "LES TITRES ARRIVENT DE YOUTUBE…"}</b>
            {L.length > 12 && <label className="fl"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg><input value={flt} onChange={(e) => setFlt(e.target.value)} placeholder="Chercher dans ce disque" autoComplete="off" /></label>}</div>
            {idxs.slice(0, flt ? 300 : lim).map((i) => ligne(d, i, L[i]))}
            {!flt && idxs.length > lim && <button className="plus" onClick={() => setMontre(lim + 30)}>Afficher la suite · {Math.min(30, idxs.length - lim)} sur {idxs.length - lim} restants</button>}
            {flt && !idxs.length && <p className="vide" style={{ padding: 16 }}>Aucun titre ne correspond.</p>}</div>
          {bloc("Dans le même bac", null, grille(D.filter((x) => x.id !== d.id).sort((a, b) => (b.f === d.f) - (a.f === d.f)).slice(0, 4)))}
        </section></>; }
    // l'accueil
    const h = new Date().getHours(); const rc = recents.map(parId).filter((x) => x && x.id !== cur?.id);
    return <>
      <div className="salut"><h1>{h < 6 ? "Bonne nuit" : h < 18 ? "Bonjour" : "Bonsoir"}</h1><p>{D.length} disques dans ta radio · touche un disque pour le charger, une pochette pour l'ouvrir.</p></div>
      {cur && <section className="reprise" style={{ "--dc": cur.color || "var(--brand)" }}>{poch(cur, () => ouvrir(cur))}
        <div style={{ minWidth: 0 }}><div className="sur">{joue ? "EN CE MOMENT DANS LA RADIO" : "PRÊT DANS LA RADIO"}</div><h2>{cur.t}</h2><div className="par">{titre}{auteur ? " · " + auteur : ""}</div>
          <div className="acts"><button className="btn prim" onClick={basculer}><Ic d={joue ? P.pause : P.play} />{joue ? "Pause" : "Reprendre"}</button><button className="btn" onClick={() => ouvrir(cur)}>Voir les titres</button></div></div></section>}
      {autour?.chaine?.length > 0 && bloc("Du même artiste", null, videos(autour.chaine.slice(0, 10)))}
      {autour?.esprit?.length > 0 && bloc("Dans la même ambiance", null, videos(autour.esprit.slice(0, 10)))}
      {(autour?.chaine?.length > 0 || autour?.esprit?.length > 0) && <button className="rn-suite" role="switch" aria-checked={r.suite} onClick={() => r.setSuite(!r.suite)} data-testid="rn-suite"><i />La radio continue toute seule après un titre</button>}
      {rc.length > 0 && bloc("Écoutés récemment", null, rangee(rc.slice(0, 8)))}
      {L_fav.length > 0 && bloc("Tes favoris", ["Tout voir", () => aller("favoris")], rangee(L_fav))}
      {ytDiscs.length > 0 ? bloc("Tes playlists YouTube", ["Bibliothèque", () => aller("biblio")], rangee(ytDiscs))
        : bloc("Tes playlists YouTube", null, <p className="vide">Ajoute une playlist (le bouton rouge, en haut) : elle devient un disque dans ta radio.</p>)}
      {bloc("Les albums de la Station", null, rangee(alDiscs))}</>;
  };

  const navOn = (k) => vue === k || (vue === "disque" && route.de === k);
  const file = (() => { if (!cur) return []; const L = []; const lp = lesPistes; for (let j = idx + 1; j < lp.length && L.length < 9; j++) L.push([cur, j, lp[j]]); let k = D.findIndex((x) => x.id === cur.id); let garde = 0;
    while (L.length < 9 && garde++ < D.length) { k = (k + 1) % D.length; const d = D[k]; if (d.id === cur.id) break; const p0 = pistesDe(d)[0]; L.push([d, 0, p0 || { t: d.t, a: d.a, d: 0 }]); } return L; })();
  const ledsN = Math.round(frac * 24);
  const classesRx = "rx" + (joue ? " joue tourne" : "") + (holo ? " holo" : "");
  const port = (el) => createPortal(<div className={"rn rn-port" + (tel ? " tel" : "")}>{el}</div>, document.body);

  return (
    <div className={"rn" + (tel ? " tel" : "")} ref={root} onKeyDown={onKey} tabIndex={-1} style={{ "--c1": cur?.color || "var(--brand)" }} data-testid="radio-nexus">
      <div className="fond"><i /></div>
      <div className={"app" + (devOuvert ? " dev-ouvert" : "")}>
        <aside className="dev-col" aria-label="La radio">
          <div className="dev-poignee"><button onClick={() => { setDevOuvert(false); setHolo(false); }}><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>Tes disques</button><button onClick={ouvrirPlein}>Plein écran</button></div>
          <div className={classesRx}>
            <section className="rx-dev" ref={dev}><div className="rx-mod"><i className="rx-vis a" /><i className="rx-vis b" />
              <div className="rx-hd"><b className="rx-brand">NX<i>·</i>RADIO</b><span className="rx-grav">MOD.R/03 · DISC {String(disqueN).padStart(2, "0")}</span><span className={"rx-led " + (!cur ? "stop" : joue ? "lecture" : "pause")}>{!cur ? "STOP" : joue ? "LECTURE" : "PAUSE"}</span></div>
              <div className="rx-emet" aria-hidden="true" />
              <div className="rx-scene">
                <div className="rx-pis" aria-hidden="true">{Array.from({ length: Math.min(12, n || 1) }, (_, j) => <i key={j} className={j === idx % 12 ? "on" : ""} />)}</div>
                <div className="rx-cadre"><div className="rx-bay" ref={bay} role="button" tabIndex={0} aria-label="Ouvrir l'écran de la radio" onClick={() => ouvrirEcran("clip")} onKeyDown={(e) => { if (e.key === "Enter") ouvrirEcran("clip"); }}><i className="ev g" /><i className="ev d" />
                  <div className={"rx-disc" + (cur?.f === "cd" ? " cd" : "")} ref={discEl}><i className="tr" /><i className="lab" style={cur ? { background: fondLab(cur, art) } : undefined} /></div>
                  <i className="rx-scan" ref={scan} /><i className="re" />
                  <div className="rx-plq"><small><span>{cur ? FORMES[cur.f] : "RADIO"}</span><span>ÉCRAN ▸</span></small><b>{cur ? cur.t : "Ta radio"}</b><em>{cur ? String(cur.a).toUpperCase() : ""}</em></div></div><i className="rx-loquet" aria-hidden="true" /></div>
                <div className="rx-ligne"><b>{titre}</b><button className="tps" onClick={basculerTemps} aria-label="Temps passé ou restant">{tempsTxt}</button>
                  <div className="rx-leds" ref={ledsEl} role="slider" tabIndex={0} aria-label="Position dans le son" aria-valuenow={Math.round(frac * 100)} onPointerDown={glisser((x) => chercher(0, x))}
                    onKeyDown={(e) => { if (e.key === "ArrowRight") chercher(5); if (e.key === "ArrowLeft") chercher(-5); }}>{Array.from({ length: 24 }, (_, k) => <i key={k} className={k < ledsN ? "on" : ""} />)}</div></div>
                <div className="rx-holo" aria-hidden={!holo}>
                  <div className="rx-crt"><div className="vue" ref={crt}>
                    {sv === "pistes" ? <div className="hp">{lesPistes.map((x, i) => <button key={i} className={i === idx ? "ici" : ""} onClick={() => charger(cur, i)}><span>{String(i + 1).padStart(2, "0")}</span><span style={{ minWidth: 0, color: "inherit" }}><b>{x.t}</b><em>{x.a}</em></span><span>{x.d ? mmss(x.d) : ""}</span></button>)}{!lesPistes.length && <p style={{ padding: 14, color: "rgba(233,251,244,.6)", font: "600 12px var(--fm)" }}>LES TITRES ARRIVENT…</p>}</div>
                      : (sv === "poch" || cur?.kind !== "yt") && cur ? <><span className="ph-c">{ph(cur)}</span>{art && <img src={art} alt="" onError={cache} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }} />}</> : null}
                  </div></div>
                  <div className="bd"><div><b>{titre}</b><small>{auteur}{cur ? " · " + cur.t : ""}</small><div className="ch">{cur && <><span>{FORMES[cur.f]}</span>{cur.kind === "yt" ? <span className="yt">YOUTUBE</span> : <span>STATION</span>}{n > 0 && <span>PISTE {idx + 1}/{n}</span>}</>}</div></div>
                    <div className="r"><b>{tempsTxt}</b><span>{restant ? mmss(t) : "/ " + mmss(dur)}</span></div></div>
                  <div className="vues">{[["clip", "CLIP"], ["poch", "POCHETTE"], ["pistes", "PISTES"]].map(([k, l]) => <button key={k} className={sv === k ? "on" : ""} onClick={() => setSv(k)}>{l}</button>)}
                    <button className="pl" onClick={ouvrirPlein}><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>PLEIN ÉCRAN</button><button className="fermer" onClick={(e) => { e.stopPropagation(); setHolo(false); }}>✕ FERMER</button></div>
                </div>
              </div>
              <div className="rx-pad">
                <div className="rg">
                  <button className="rx-t" onClick={touche("prev")} aria-label="Précédent"><Ic d={P.prev} /></button>
                  <button className="rx-t" onClick={touche("moins")} aria-label="Reculer de 10 secondes"><Ic d={P.moins} /><small>10 S</small></button>
                  <button className="rx-t lec" onClick={touche("lec")} aria-label={joue ? "Pause" : "Lecture"} data-testid="rn-lec"><Ic d={joue ? P.pause : P.play} /></button>
                  <button className="rx-t" onClick={touche("plus")} aria-label="Avancer de 10 secondes"><Ic d={P.plus} /><small>10 S</small></button>
                  <button className="rx-t" onClick={touche("next")} aria-label="Suivant"><Ic d={P.next} /></button>
                </div>
                <div className="rg">
                  <button className={"rx-t" + (r.shuffle ? " on" : "")} onClick={touche("alea")} aria-label="Aléatoire"><Ic d={P.alea} /><small>ALÉA</small></button>
                  <button className={"rx-t" + (r.station ? " on" : "")} onClick={touche("station")} aria-label="Mode Station : enchaîne tes disques"><Ic d={P.station} /><small>STATION</small></button>
                  <button className={"rx-t" + (cur?.fav ? " on" : "")} onClick={touche("fav")} disabled={cur?.kind !== "yt"} aria-label="Favori"><Ic d={P.coeur} /><small>FAVORI</small></button>
                  <button className={"rx-t" + (holo && sv === "pistes" ? " on" : "")} onClick={touche("pistes")} aria-label="Les pistes du disque"><Ic d={P.pistes} /><small>PISTES</small></button>
                  <button className={"rx-t" + (holo && sv !== "pistes" ? " on" : "")} onClick={touche("ecran")} aria-label="Écran"><Ic d={P.ecran} /><small>ÉCRAN</small></button>
                  <div className="rx-volb" role="slider" tabIndex={0} aria-label="Volume" aria-valuenow={vol} onPointerDown={glisser((x) => { const v = Math.round(x * 100); setVol(v); r.setVol(v); })}
                    onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const v = Math.max(0, Math.min(100, vol + (e.key === "ArrowRight" ? 5 : -5))); setVol(v); r.setVol(v); } }}>
                    <Ic d={P.vol} /><span>{Array.from({ length: 14 }, (_, k) => <i key={k} className={k < Math.round(vol / 100 * 14) ? "on" : ""} style={{ height: `${30 + k * 5}%` }} />)}</span><b>{vol}</b></div>
                </div>
              </div>
            </div></section>
          </div>
          <p className="astuce"><b>TOUCHE UNE POCHETTE</b> POUR L'OUVRIR · <b>LE DISQUE</b> POUR LE CHARGER</p>
          <div className="file"><h3><span>À SUIVRE</span><span>{cur ? String(cur.t).toUpperCase() : ""}</span></h3>
            {file.slice(0, 4).map(([d, j, x], k) => <button key={k} className="p" onClick={() => charger(d, j)}><span className="mini-c">{ph(d, false)}{d.img && <img src={d.img} alt="" onError={cache} />}</span><span style={{ minWidth: 0 }}><b>{x.t}</b><small>{x.a}{d.id !== cur.id ? " · " + d.t : ""}</small></span><span className="d">{x.d ? mmss(x.d) : ""}</span></button>)}</div>
        </aside>

        <main>
          <div className="top">
            <nav className="nav" aria-label="Navigation">{[["accueil", "Accueil", P.maison], ["biblio", "Bibliothèque", P.biblio], ["favoris", "Favoris", P.coeur]].map(([k, l, ic]) => <button key={k} className={navOn(k) ? "on" : ""} onClick={() => aller(k)}><Ic d={ic} /><span>{l}</span></button>)}</nav>
            <div className="cherche"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <input ref={qEl} value={q} onChange={(e) => { setQ(e.target.value); setRes(null); }} onKeyDown={(e) => { if (e.key === "Enter") lancerRecherche(); }} type="text" placeholder={tel ? "Rechercher" : "Rechercher un son, un disque…"} autoComplete="off" spellCheck={false} aria-label="Rechercher" data-testid="rn-q" />
              {q && <button className="vider" onClick={() => { setQ(""); setRes(null); qEl.current?.focus(); }} aria-label="Effacer">✕</button>}<kbd>/</kbd></div>
            <button className="btn prim" id="ajouter" onClick={() => setAjout({ lien: "", nom: "", f: "vinyle" })} data-testid="rn-ajouter"><Ic d={P.ajout} /><span>Ajouter une playlist</span></button>
          </div>
          <div id="vue">{page()}</div>
        </main>

        <div className="pied">
          <div className={"dock" + (joue ? " tourne" : "")} role="button" tabIndex={0} aria-label="Ouvrir la radio" onClick={(e) => { if (e.target.closest(".lec")) return; const h = hoteDefil(); const top = h ? Math.max(0, h.getBoundingClientRect().top) : 0; root.current?.style.setProperty("--rn-feuille", top + "px"); setDevOuvert(true); }}>
            <div className="baie"><div className={"rx-disc" + (cur?.f === "cd" ? " cd" : "")}><i className="tr" /><i className="lab" style={cur ? { background: fondLab(cur, art) } : undefined} /></div></div>
            <div className="ecr"><div><b>{titre}{auteur ? " · " + auteur : ""}</b><span>{tempsTxt}</span></div><div className="leds">{Array.from({ length: 24 }, (_, k) => <i key={k} className={k < ledsN ? "on" : ""} />)}</div></div>
            <button className="lec" onClick={basculer} aria-label={joue ? "Pause" : "Lecture"}><Ic d={joue ? P.pause : P.play} /></button>
          </div>
          <nav className="tabs" aria-label="Navigation">{[["accueil", "Accueil", P.maison], ["biblio", "Bibliothèque", P.biblio], ["favoris", "Favoris", P.coeur]].map(([k, l, ic]) => <button key={k} className={navOn(k) ? "on" : ""} onClick={() => aller(k)}><Ic d={ic} />{l}</button>)}</nav>
        </div>
      </div>

      {ajout && port(
        <div className="voile" onClick={(e) => { if (e.target === e.currentTarget) setAjout(null); }}><div className="panneau" role="dialog" aria-modal="true" aria-label="Ajouter une playlist">
          <div className="pn-t"><div><b>Ajouter une playlist</b><small>Elle devient un disque dans ta radio.</small></div><button className="x" onClick={() => setAjout(null)} aria-label="Fermer">✕</button></div>
          <label className="champ"><span>LIEN DE LA PLAYLIST (OU DE LA VIDÉO) YOUTUBE</span><div className="lien"><Ic d={P.yt} /><input autoFocus value={ajout.lien} onChange={(e) => setAjout({ ...ajout, lien: e.target.value })} placeholder="https://youtube.com/playlist?list=…" autoComplete="off" spellCheck={false} data-testid="rn-aj-lien" />
            <button type="button" onClick={async () => { try { const v = await navigator.clipboard.readText(); if (v) setAjout({ ...ajout, lien: v }); } catch (_) { toast("Colle le lien avec Ctrl+V"); } }}>Coller</button></div>
            <em>{ajout.lien && !lienOk(ajout.lien) ? "Ce n'est pas un lien YouTube : une playlist (« list= ») ou une vidéo." : ""}</em></label>
          {lienOk(ajout.lien) && <div className="apercu">
            <div className={"ap-dq" + (ajout.f === "cd" ? " cd" : "")}><i style={vidOf(ajout.lien) ? { backgroundImage: `url("${thumb(vidOf(ajout.lien))}")` } : undefined} /></div>
            <div className="ap-f"><label className="champ"><span>NOM DU DISQUE</span><input value={ajout.nom} onChange={(e) => setAjout({ ...ajout, nom: e.target.value })} placeholder="Ma playlist" data-testid="rn-aj-nom" /></label>
              <div className="seg"><span>GRAVÉ SUR</span>{[["vinyle", "Vinyle"], ["cd", "CD gravé"]].map(([k, l]) => <button key={k} className={ajout.f === k ? "on" : ""} onClick={() => setAjout({ ...ajout, f: k })}>{l}</button>)}</div>
              <small>Les titres arrivent de YouTube et restent synchronisés. La pochette se change ensuite d'un clic droit sur le disque.</small></div></div>}
          <div className="pn-b"><button className="btn" onClick={() => setAjout(null)}>Annuler</button><button className="btn prim" disabled={!lienOk(ajout.lien)} onClick={graver} data-testid="rn-aj-ok"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#fff" strokeWidth="2" /><circle cx="12" cy="12" r="2.5" /></svg>Graver le disque</button></div>
        </div></div>)}

      {plein && port(
        <div className={"scene" + (large ? " large" : "") + (calme && joue ? " calme" : "")} role="dialog" aria-label="Plein écran" onPointerMove={reveil} onPointerDown={reveil}>
          <div className="sc-fond">{art && <img src={art} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} style={{ position: "absolute", inset: "-10%", width: "120%", height: "120%", objectFit: "cover", filter: "blur(60px) saturate(1.5) brightness(.55)" }} />}</div>
          <div className="sc-haut"><b className="rx-brand">NX<i>·</i>RADIO</b><span className="sc-disc">{cur ? `${FORMES[cur.f]} · ${String(cur.t).toUpperCase()} · TITRE ${idx + 1}/${n || 1}` : ""}</span>
            <div className="sc-vues">{cur?.kind === "yt" && [["clip", "Clip"], ["poch", "Pochette"]].map(([k, l]) => <button key={k} className={ss === k ? "on" : ""} onClick={() => setSs(k)}>{l}</button>)}</div><button className="sc-x" onClick={fermerPlein}>✕ Quitter</button></div>
          <div className="sc-milieu" ref={scMil}><div className="sc-media" ref={scM} style={{ width: taille.w, height: taille.h }}>{!clipScene && cur && <span className="ph-c">{ph(cur)}</span>}{!clipScene && art && <img src={art} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}</div>
            {large && <aside className="sc-file"><h3>À SUIVRE</h3>{file.map(([d, j, x], k) => <button key={k} onClick={() => charger(d, j)}><span className="mini-c">{ph(d, false)}{d.img && <img src={d.img} alt="" onError={cache} />}</span><span style={{ minWidth: 0 }}><b>{x.t}</b><small>{x.a}</small></span><span className="d">{x.d ? mmss(x.d) : ""}</span></button>)}</aside>}</div>
          <div className="sc-bas"><div className="sc-titre"><b>{titre}</b><small>{auteur}{cur ? " · " + cur.t : ""}</small></div>
            <div className="sc-ligne"><span>{mmss(t)}</span><div className="sc-leds" role="slider" tabIndex={0} aria-label="Position dans le son" onPointerDown={glisser((x) => chercher(0, x))}>{Array.from({ length: 48 }, (_, k) => <i key={k} className={k < Math.round(frac * 48) ? "on" : ""} />)}</div><button className="tps" onClick={basculerTemps}>{restant ? "-" + mmss(Math.max(0, dur - t)) : mmss(dur)}</button></div>
            <div className="sc-pad">
              <button className={"rx-t" + (r.shuffle ? " on" : "")} onClick={touche("alea")} aria-label="Aléatoire"><Ic d={P.alea} /></button>
              <button className="rx-t" onClick={touche("prev")} aria-label="Précédent"><Ic d={P.prev} /></button>
              <button className="rx-t lec" onClick={touche("lec")} aria-label={joue ? "Pause" : "Lecture"}><Ic d={joue ? P.pause : P.play} /></button>
              <button className="rx-t" onClick={touche("next")} aria-label="Suivant"><Ic d={P.next} /></button>
              <button className={"rx-t" + (r.station ? " on" : "")} onClick={touche("station")} aria-label="Mode Station"><Ic d={P.station} /></button>
              <button className={"rx-t" + (cur?.fav ? " on" : "")} onClick={touche("fav")} disabled={cur?.kind !== "yt"} aria-label="Favori"><Ic d={P.coeur} /></button>
            </div></div>
        </div>)}

      {port(<div className={"toast" + (toastTxt ? " on" : "")} role="status">{toastTxt}</div>)}
    </div>
  );
}
