import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { momentNX } from "@/lib/nx";
import { useApp } from "@/context/AppContext";
import { holdAmbient } from "@/lib/ambient";
import { useQueryClient } from "@tanstack/react-query";
import { atelierApi } from "@/lib/atelier";
import { chargerLivres, alexCatalog } from "@/lib/alexLive";
import { jouerEntree } from "@/lib/entree";
import { api, getSettings, listCreations, listCategories } from "@/lib/api";
import { sansBrouillon } from "@/lib/versAtelier";
import { fmtOfCreation } from "@/components/nexus/NexusHome";
import { launchFormatOf, getLaunchSound, setStationLaunchSounds } from "@/lib/launchSound";
import { QUETES } from "@/data/equipe/quetes";
import { recompenseDe } from "@/lib/recompenses";
import { mem } from "@/components/equipe/memoire";
import { useAuth } from "@/context/AuthContext";
import { pseudoInterdit } from "@/lib/pseudos";
import { ALBUMS, albumOf, playable, trackUrls, albumCover } from "@/lib/albums";
import { SHOP_SONS } from "@/data/demarrage";
import { prechargerSon } from "@/lib/sound";

// Le Nexus Shop : une page à part entière (public/nexus-shop), ouverte en plein écran depuis la Station.
// Il a sa propre musique, ses sons et son Bunny : la musique et l'ambiance de la Station se taisent pendant la visite.
// Les modules réels (le Carnet…) s'installent vraiment : le Shop demande, la Station enregistre dans la config de l'Atelier
// (modules installés, prix réglés par l'admin). Sans compte admin, le Shop reste une vitrine.
// le Shop en fenêtre prend les couleurs du thème de la Station (fond, encre, accent), sans rien changer d'autre
function habillerShop(fr) {
  try { const d = fr.contentDocument; if (!d || !d.head) return; const cs = getComputedStyle(document.documentElement); const g = (k, x) => (cs.getPropertyValue(k) || "").trim() || x;
    const bg = g("--bg-primary", "#0a0a0a"), bg2 = g("--bg-secondary", "#121212"), ink = g("--text-primary", "#f1ebe0"), ink2 = g("--text-secondary", "#9c968c"), acc = g("--brand", "#e2453a");
    const lum = (() => { const c = d.createElement("canvas").getContext("2d"); c.fillStyle = bg; const h = c.fillStyle; const n = parseInt(h.slice(1), 16); return isNaN(n) ? 0 : (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255; })();
    let st = d.getElementById("nx-theme-station"); if (!st) { st = d.createElement("style"); st.id = "nx-theme-station"; } d.head.append(st); /* toujours en dernier */
    st.textContent = `body,body.clair{background:${bg}!important}body #k,body.clair #k,body[class*=pal-] #k{--bg:${bg};--bg2:${bg2};--bg3:color-mix(in srgb,${bg2} 80%,${ink} 8%);--ink:${ink};--ink2:${ink2};--acc:${acc};--acc2:${ink};--on-acc:#fff;--hair:color-mix(in srgb,${ink} 10%,transparent);--hair2:color-mix(in srgb,${ink} 26%,transparent)}`;
    d.documentElement.style.colorScheme = lum > 0.55 ? "light" : "dark";
  } catch (_) { /* rien */ }
}
// 18 déc. : le même Shop peut s'ouvrir en fenêtre dans Nexus OS (fenetre) : sans cinématique, sans quitter l'Atelier, aux couleurs du thème
export default function NexusShop({ fenetre = false, onFermer } = {}) {
  const ferR = useRef(onFermer); ferR.current = onFermer;
  // 22 déc. : la page du Shop s'habille elle-même dès sa première ligne (voir <body> dans public/nexus-shop)
  useState(() => { if (fenetre) window.__nxShopFen = (doc) => habillerShop({ contentDocument: doc }); return 0; });
  useEffect(() => { if (!fenetre) return undefined; const f = (doc) => habillerShop({ contentDocument: doc }); window.__nxShopFen = f; return () => { if (window.__nxShopFen === f) delete window.__nxShopFen; }; }, [fenetre]);
  const nav = useNavigate(); const loc = useLocation();
  const { enterMediaMode, exitMediaMode } = useApp();
  const qc = useQueryClient();
  const { user, openAuth } = useAuth() || {};
  const authR = useRef(openAuth); authR.current = openAuth;
  const userR = useRef(user); userR.current = user;
  useEffect(() => {
    if (!fenetre) { enterMediaMode?.(); holdAmbient(true); document.body.classList.add("nx-shop-open"); }
    // l'ouverture : la même matérialisation futuriste que l'entrée dans une Station, jouée par-dessus le vrai Shop qui se charge derrière
    // le voile ne s'ouvre qu'une fois le Shop prêt derrière (sinon on verrait la page se construire après la cinématique)
    let shopReady = null; const pret = new Promise((r) => { shopReady = r; });
    // le Shop (un gros fichier qui occupe le fil principal en se construisant) ne commence à se charger qu'une fois la cinématique
    // arrivée à son palier d'attente : à ce moment l'image est presque immobile et l'anneau d'attente tourne sans le fil principal
    const charger = () => window.dispatchEvent(new Event("nx-shop-charger"));
    // le son du Shop est chargé avant la cinématique : il part pile à l'ouverture
    const sonShop = (qc.getQueryData(["settings"]) || {}).demarrage?.shop_son || SHOP_SONS[0]; prechargerSon(sonShop);
    charger(); try { if (!fenetre && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) jouerEntree("futur", { title: "Nexus Shop", sub: "Artefacts · Thèmes · Nouveautés", fast: true, prep: pret, son: sonShop }); } catch (_) { /* rien */ }
    let cfg = null; let pub = null; const fresh = []; // modules installés pendant la visite : Bunny les annonce au retour sur la Station
    // le Shop reçoit : ce qui est installé et si l'on est l'admin (config de l'Atelier), et pour tout le monde la vitrine réglée par l'admin (/api/shop)
    let quetes = {}; // les artefacts promis à une quête pas encore finie : le Shop les montre « récompense de quête », pas en vente
    const lireQuetes = async () => { try { const st = await getSettings(); const m = mem(); quetes = {}; QUETES.forEach((Q) => { const r = recompenseDe(Q, st); if (r && r.type === "artefact" && (m.q || {})[Q.id] !== "fin") quetes[r.id] = Q.titre; }); } catch (_) { quetes = {}; } };
    // l'album du Shop : la liste (pour l'admin) et les liens d'écoute de celui qui est choisi
    const pistesDe = async (key) => { const a = key && albumOf(key); if (!a) return undefined; try { if (!(await playable(a))) return undefined; const u = await trackUrls(a.tracks.map((t) => t.file)); return a.tracks.map((t, i) => ({ n: t.title, f: u[i] })).filter((x) => x.f); } catch (_) { return undefined; } };
    const albums = ALBUMS.map((a) => { let c = ""; try { c = albumCover(a) || ""; if (c && !/^(data:image|https:\/\/)/.test(c)) { const u = new URL(c, window.location.href); c = u.origin === window.location.origin ? u.pathname : ""; } } catch (_) { c = ""; } return { key: a.key, t: a.title, by: a.by || "", c }; });
    const reply = async (src) => { if (cfg) await chargerLivres(); const shop = cfg?.shop || pub || null; const pistes = await pistesDe(shop?.album);
      src?.postMessage({ nx: "shop-state", quetes, albums: cfg ? albums : undefined, pistes, admin: !!cfg, installed: cfg?.modules || [], prices: { ...(pub?.prices || {}), ...(cfg?.shop_prices || {}) },
      books: cfg ? (alexCatalog().books || []).map((b) => ({ id: b.id, t: String(b.title || "").slice(0, 60), r: b.room || "" })) : undefined,
      shop, obs: cfg ? cfg.observations || [] : undefined, elise: cfg ? cfg.elise || { vu: {} } : undefined, user: userR.current ? { name: (() => { const n = String(userR.current.name || "").split(" ")[0].slice(0, 30); return n && !pseudoInterdit(n) ? n : "Créateur"; })() } : null }, window.location.origin); };
    const save = async (src, patch) => {
      try { cfg = await atelierApi.setConfig(patch); qc.setQueryData(["atelier"], (d) => (d ? { ...d, config: cfg } : d)); qc.setQueryData(["atelier-config-mods"], cfg); } catch (_) { /* hors ligne ou pas admin : le Shop retrouve l'état réel */ }
      reply(src);
    };
    const onMsg = async (e) => {
      if (e.origin !== window.location.origin) return;
      const d = e?.data || {};
      // l'admin essaie un album pour le Shop : on le lui fait entendre tout de suite (enregistré avec le reste)
      if (d.nx === "shop-album" && cfg) { const pistes = await pistesDe(typeof d.key === "string" ? d.key : ""); e.source?.postMessage({ nx: "shop-pistes", pistes: pistes || [] }, window.location.origin); return; }
      if (d.nx === "shop-back") { if (fenetre) { ferR.current?.(); return; } if (loc.key && loc.key !== "default") nav(-1); else nav("/"); return; }
      if (d.nx === "shop-ready") { shopReady?.(); await lireQuetes(); try { pub = (await api.get("/shop")).data; } catch (_) { pub = null; } try { cfg = await atelierApi.config(); } catch (_) { cfg = null; } reply(e.source); return; }
      // les avis : lus par tous, écrits avec un compte (le serveur vérifie)
      if (d.nx === "shop-reviews" && typeof d.item === "string" && /^[a-z0-9-]{2,24}$/.test(d.item)) {
        try { const list = (await api.get("/shop/reviews", { params: { item: d.item } })).data; e.source?.postMessage({ nx: "shop-reviews", item: d.item, list }, window.location.origin); } catch (_) { /* rien */ }
        return;
      }
      if (d.nx === "shop-review-post" && typeof d.item === "string") {
        let ok = false; try { await api.post("/shop/reviews", { item: d.item, rating: Math.max(1, Math.min(5, Number(d.rating) || 5)), text: String(d.text || "").slice(0, 600) }); ok = true; } catch (_) { ok = false; }
        let list = []; try { list = (await api.get("/shop/reviews", { params: { item: d.item } })).data; } catch (_) { /* rien */ }
        e.source?.postMessage({ nx: "shop-reviews", item: d.item, list, posted: ok }, window.location.origin);
        return;
      }
      if (d.nx === "shop-reviews-sum") {
        try { const sum = (await api.get("/shop/reviews/summary")).data; e.source?.postMessage({ nx: "shop-reviews-sum", sum }, window.location.origin); } catch (_) { /* rien */ }
        return;
      }
      // une image pour la fiche d'un artefact (atelier d'Élise) : le Shop l'a réduite, la Station l'envoie dans les fichiers de l'admin
      if (d.nx === "shop-upload" && cfg && typeof d.data === "string" && /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(d.data) && d.data.length < 1500000) {
        let url = "";
        try { const b = await (await fetch(d.data)).blob(); const f = new File([b], "fiche.webp", { type: b.type || "image/webp" }); const r = await atelierApi.upload(f); url = r?.url || (r?.id ? `/api/atelier-files/${r.id}` : ""); } catch (_) { url = ""; }
        e.source?.postMessage({ nx: "shop-uploaded", id: typeof d.id === "string" ? d.id.slice(0, 24) : "", url }, window.location.origin); return;
      }
      if (d.nx === "shop-login") { try { authR.current?.("login"); } catch (_) { /* rien */ } return; }
      if (d.nx === "shop-config" && cfg && d.shop && typeof d.shop === "object") {
        // la vitrine et les prix partent ensemble : un seul enregistrement, pas de prix perdu entre deux envois
        const pr = { ...(cfg.shop_prices || {}) };
        Object.entries(d.prices && typeof d.prices === "object" ? d.prices : {}).forEach(([k, v]) => { if (/^[a-z0-9-]{2,24}$/.test(k) && Number.isFinite(v) && v >= 0 && v < 1000) pr[k] = Math.round(v * 100) / 100; });
        save(e.source, { shop: d.shop, shop_prices: pr }); return;
      }
      // les observations de l'admin (correctifs, améliorations) et ce qu'Élise a déjà proposé : un seul enregistrement, nettoyé par le serveur
      // P13 (la salle des splashs) : l'admin teste l'ouverture d'une vraie œuvre d'un format, avec le son choisi dans l'essai (pour cette fois seulement)
      if (d.nx === "shop-lancer" && cfg) {
        const fmt = ["livre", "codex", "vhs", "vinyle"].includes(d.fmt) ? d.fmt : "livre";
        try {
          const [all, cats] = await Promise.all([listCreations().then(sansBrouillon), listCategories()]);
          const lab = Object.fromEntries((cats || []).map((c) => [c.key, c.label]));
          const it = (all || []).find((c) => launchFormatOf(fmtOfCreation(c, lab[c.category])) === fmt) || (all || [])[0];
          if (!it) return;
          const avant = Object.fromEntries(["livre", "codex", "vhs", "vinyle"].map((f) => [f, getLaunchSound(f)]));
          if (typeof d.son === "string" && /^(?:none|[sc]\d{2,3}|o:[a-z]+\/[a-z]+\d*)$/.test(d.son)) setStationLaunchSounds({ ...avant, [fmt]: d.son });
          document.body.classList.add("nx-lancer-essai"); setTimeout(() => { setStationLaunchSounds(avant); document.body.classList.remove("nx-lancer-essai"); }, 9000);
          let rect = null; if (Array.isArray(d.rect) && d.rect.length === 4 && d.rect.every(Number.isFinite)) { const fr = document.querySelector(".nx-shop-page iframe"); const o = fr ? fr.getBoundingClientRect() : { left: 0, top: 0 }; rect = [d.rect[0] + o.left, d.rect[1] + o.top, Math.max(80, d.rect[2]), Math.max(80, d.rect[3])]; }
          window.dispatchEvent(new CustomEvent("nx-start", { detail: { id: it.id, essai: true, rect } }));
        } catch (_) { /* rien à lancer */ }
        return;
      }
      if (d.nx === "shop-obs" && cfg && Array.isArray(d.obs)) { const patch = { observations: d.obs.slice(0, 500) }; if (d.elise && typeof d.elise === "object") patch.elise = d.elise; save(e.source, patch); return; }
      if (!cfg || typeof d.id !== "string" || !/^[a-z0-9-]{2,24}$/.test(d.id)) return;
      const mods = cfg.modules || [];
      if (d.nx === "shop-install" && !mods.includes(d.id)) { fresh.push(typeof d.n === "string" ? d.n.slice(0, 40) : d.id); save(e.source, { modules: [...mods, d.id] });
        try { if (!localStorage.getItem("nx-premier-achat")) { localStorage.setItem("nx-premier-achat", "1"); momentNX("achat", { titre: typeof d.n === "string" ? d.n.slice(0, 40) : "" }); } } catch (_) { /* rien */ } }
      if (d.nx === "shop-uninstall") save(e.source, { modules: mods.filter((m) => m !== d.id) });
      if (d.nx === "shop-price" && Number.isFinite(d.pr) && d.pr >= 0 && d.pr < 1000) save(e.source, { shop_prices: { ...(cfg.shop_prices || {}), [d.id]: Math.round(d.pr * 100) / 100 } });
    };
    window.addEventListener("message", onMsg);
    return () => {
      if (!fenetre) { exitMediaMode?.(); holdAmbient(false); document.body.classList.remove("nx-shop-open"); } window.removeEventListener("message", onMsg);
      if (fresh.length) {
        const names = fresh.join(", "); const one = fresh.length === 1;
        setTimeout(() => window.dispatchEvent(new CustomEvent("sx-cb-say", { detail: { text: `${names} ${one ? "est installé" : "sont installés"} dans ta Station ! Tu ${one ? "le" : "les"} retrouves dans ton Atelier.`, cta: { label: "Ouvrir mon Atelier", to: "/atelier" } } })), 900);
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // un essai depuis la tour peut ouvrir le Shop directement sur une vue (ex. « gerer », l'atelier d'Élise)
  const [vue] = useState(() => { try { const v = sessionStorage.getItem("nx-shop-vue"); return /^[a-z0-9-]{2,30}$/.test(v || "") ? v : ""; } catch (_) { return ""; } });
  useEffect(() => { try { sessionStorage.removeItem("nx-shop-vue"); } catch (_) { /* rien */ } }, []); // effacée une fois le Shop en place : un premier rendu abandonné perdait la fiche demandée
  const src = `${process.env.PUBLIC_URL || ""}/nexus-shop/index.html${vue ? "#" + vue : ""}`;
  // le Shop (un gros fichier) se construit sur le même fil que la cinématique : on le charge une fois la matérialisation lancée,
  // pour qu'elle démarre tout de suite et reste fluide (elle attend de toute façon que le Shop soit prêt pour s'ouvrir)
  const [charge, setCharge] = useState(false);
  useEffect(() => { const go = () => setCharge(true); window.addEventListener("nx-shop-charger", go); const t = setTimeout(go, 0); return () => { clearTimeout(t); window.removeEventListener("nx-shop-charger", go); }; }, []); // le Shop se charge presque tout de suite, pendant la cinématique (au plus vite, sans attendre son palier)
  return (
    <div className={"nx-shop-page" + (fenetre ? " fen" : "")} data-testid="nexus-shop">
      <iframe title="Nexus Shop" src={charge ? src : "about:blank"} allow="autoplay; fullscreen" onLoad={fenetre ? (e) => habillerShop(e.currentTarget) : undefined} />
    </div>
  );
}
