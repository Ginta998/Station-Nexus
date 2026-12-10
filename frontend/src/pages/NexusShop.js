import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { holdAmbient } from "@/lib/ambient";
import { useQueryClient } from "@tanstack/react-query";
import { atelierApi } from "@/lib/atelier";
import { alexCatalog } from "@/lib/alexLive";
import { jouerEntree } from "@/lib/entree";
import { api, getSettings } from "@/lib/api";
import { QUETES } from "@/data/equipe/quetes";
import { recompenseDe } from "@/lib/recompenses";
import { mem } from "@/components/equipe/memoire";
import { useAuth } from "@/context/AuthContext";
import { pseudoInterdit } from "@/lib/pseudos";
import { ALBUMS, albumOf, playable, trackUrls, albumCover } from "@/lib/albums";

// Le Nexus Shop : une page à part entière (public/nexus-shop), ouverte en plein écran depuis la Station.
// Il a sa propre musique, ses sons et son Bunny : la musique et l'ambiance de la Station se taisent pendant la visite.
// Les modules réels (le Carnet…) s'installent vraiment : le Shop demande, la Station enregistre dans la config de l'Atelier
// (modules installés, prix réglés par l'admin). Sans compte admin, le Shop reste une vitrine.
export default function NexusShop() {
  const nav = useNavigate(); const loc = useLocation();
  const { enterMediaMode, exitMediaMode } = useApp();
  const qc = useQueryClient();
  const { user, openAuth } = useAuth() || {};
  const authR = useRef(openAuth); authR.current = openAuth;
  const userR = useRef(user); userR.current = user;
  useEffect(() => {
    enterMediaMode?.(); holdAmbient(true); document.body.classList.add("nx-shop-open");
    // l'ouverture : la même matérialisation futuriste que l'entrée dans une Station, jouée par-dessus le vrai Shop qui se charge derrière
    // le voile ne s'ouvre qu'une fois le Shop prêt derrière (sinon on verrait la page se construire après la cinématique)
    let shopReady = null; const ready = new Promise((r) => { shopReady = r; });
    try { if (!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) jouerEntree("futur", { title: "Nexus Shop", sub: "Artefacts · Thèmes · Nouveautés", wait: ready }); } catch (_) { /* on entre sans cinématique */ }
    let cfg = null; let pub = null; const fresh = []; // modules installés pendant la visite : Bunny les annonce au retour sur la Station
    // le Shop reçoit : ce qui est installé et si l'on est l'admin (config de l'Atelier), et pour tout le monde la vitrine réglée par l'admin (/api/shop)
    let quetes = {}; // les artefacts promis à une quête pas encore finie : le Shop les montre « récompense de quête », pas en vente
    const lireQuetes = async () => { try { const st = await getSettings(); const m = mem(); quetes = {}; QUETES.forEach((Q) => { const r = recompenseDe(Q, st); if (r && r.type === "artefact" && (m.q || {})[Q.id] !== "fin") quetes[r.id] = Q.titre; }); } catch (_) { quetes = {}; } };
    // l'album du Shop : la liste (pour l'admin) et les liens d'écoute de celui qui est choisi
    const pistesDe = async (key) => { const a = key && albumOf(key); if (!a) return undefined; try { if (!(await playable(a))) return undefined; const u = await trackUrls(a.tracks.map((t) => t.file)); return a.tracks.map((t, i) => ({ n: t.title, f: u[i] })).filter((x) => x.f); } catch (_) { return undefined; } };
    const albums = ALBUMS.map((a) => { let c = ""; try { c = albumCover(a) || ""; if (c && !/^(data:image|https:\/\/)/.test(c)) { const u = new URL(c, window.location.href); c = u.origin === window.location.origin ? u.pathname : ""; } } catch (_) { c = ""; } return { key: a.key, t: a.title, by: a.by || "", c }; });
    const reply = async (src) => { const shop = cfg?.shop || pub || null; const pistes = await pistesDe(shop?.album);
      src?.postMessage({ nx: "shop-state", quetes, albums: cfg ? albums : undefined, pistes, admin: !!cfg, installed: cfg?.modules || [], prices: { ...(pub?.prices || {}), ...(cfg?.shop_prices || {}) },
      books: cfg ? (alexCatalog().books || []).map((b) => ({ id: b.id, t: String(b.title || "").slice(0, 60), r: b.room || "" })) : undefined,
      shop, user: userR.current ? { name: (() => { const n = String(userR.current.name || "").split(" ")[0].slice(0, 30); return n && !pseudoInterdit(n) ? n : "Créateur"; })() } : null }, window.location.origin); };
    const save = async (src, patch) => {
      try { cfg = await atelierApi.setConfig(patch); qc.setQueryData(["atelier"], (d) => (d ? { ...d, config: cfg } : d)); } catch (_) { /* hors ligne ou pas admin : le Shop retrouve l'état réel */ }
      reply(src);
    };
    const onMsg = async (e) => {
      if (e.origin !== window.location.origin) return;
      const d = e?.data || {};
      // l'admin essaie un album pour le Shop : on le lui fait entendre tout de suite (enregistré avec le reste)
      if (d.nx === "shop-album" && cfg) { const pistes = await pistesDe(typeof d.key === "string" ? d.key : ""); e.source?.postMessage({ nx: "shop-pistes", pistes: pistes || [] }, window.location.origin); return; }
      if (d.nx === "shop-back") { if (loc.key && loc.key !== "default") nav(-1); else nav("/"); return; }
      if (d.nx === "shop-ready") { setTimeout(() => shopReady?.(), 350); await lireQuetes(); try { pub = (await api.get("/shop")).data; } catch (_) { pub = null; } try { cfg = await atelierApi.config(); } catch (_) { cfg = null; } reply(e.source); return; }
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
      if (!cfg || typeof d.id !== "string" || !/^[a-z0-9-]{2,24}$/.test(d.id)) return;
      const mods = cfg.modules || [];
      if (d.nx === "shop-install" && !mods.includes(d.id)) { fresh.push(typeof d.n === "string" ? d.n.slice(0, 40) : d.id); save(e.source, { modules: [...mods, d.id] }); }
      if (d.nx === "shop-uninstall") save(e.source, { modules: mods.filter((m) => m !== d.id) });
      if (d.nx === "shop-price" && Number.isFinite(d.pr) && d.pr >= 0 && d.pr < 1000) save(e.source, { shop_prices: { ...(cfg.shop_prices || {}), [d.id]: Math.round(d.pr * 100) / 100 } });
    };
    window.addEventListener("message", onMsg);
    return () => {
      exitMediaMode?.(); holdAmbient(false); document.body.classList.remove("nx-shop-open"); window.removeEventListener("message", onMsg);
      if (fresh.length) {
        const names = fresh.join(", "); const one = fresh.length === 1;
        setTimeout(() => window.dispatchEvent(new CustomEvent("sx-cb-say", { detail: { text: `${names} ${one ? "est installé" : "sont installés"} dans ta Station ! Tu ${one ? "le" : "les"} retrouves dans ton Atelier.`, cta: { label: "Ouvrir mon Atelier", to: "/atelier" } } })), 900);
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // un essai depuis la tour peut ouvrir le Shop directement sur une vue (ex. « gerer », l'atelier d'Élise)
  const [vue] = useState(() => { try { const v = sessionStorage.getItem("nx-shop-vue"); sessionStorage.removeItem("nx-shop-vue"); return /^[a-z-]{2,30}$/.test(v || "") ? v : ""; } catch (_) { return ""; } });
  const src = `${process.env.PUBLIC_URL || ""}/nexus-shop/index.html${vue ? "#" + vue : ""}`;
  return (
    <div className="nx-shop-page" data-testid="nexus-shop">
      <iframe title="Nexus Shop" src={src} allow="autoplay; fullscreen" />
    </div>
  );
}
