import "./publicPath";
import { ESSAI } from "@/lib/essai/boot"; // en premier : l'essai d'un Artefact isole le stockage et coupe le serveur
import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@/lib/localFonts";
import "@/lib/prives"; // 21 déc. : les packs achetés, exposés aux artefacts (window.NX_PRIVES)
import { chargerKusanagi } from "@/lib/marque";
import "@/index.css";
import "@/themes-new.css";
import "@/themes-labo.css";
import "@/themes-laboclair-atelier.css";
import App from "@/App";
import { Garde } from "@/components/garde/Garde";
import { guardHost } from "@/lib/defense";

// 27 déc. : une toile dont le téléphone a coupé le dessin (mémoire) est peinte en blanc par le navigateur. On la cache, et elle revient si le dessin revient.
["webglcontextlost", "contextlost"].forEach((e) => window.addEventListener(e, (x) => { if (x.target?.style) x.target.style.visibility = "hidden"; }, true));
["webglcontextrestored", "contextrestored"].forEach((e) => window.addEventListener(e, (x) => { if (x.target?.style) x.target.style.visibility = ""; }, true));


// 19 déc. : un morceau de l'ancienne version introuvable après une mise à jour : on recharge une seule fois (voir Garde)
try { window.addEventListener("unhandledrejection", (e) => { const m = String(e?.reason?.message || e?.reason || ""); if (/Loading (CSS )?chunk|ChunkLoadError|Failed to fetch dynamically imported module/i.test(m)) { const k = "nx_chunk_reload", t = +sessionStorage.getItem(k) || 0; if (Date.now() - t > 60000) { sessionStorage.setItem(k, String(Date.now())); window.location.reload(); } } }); } catch (_) { /* rien */ }

chargerKusanagi(); // la police de la marque (Shop, Marketplace, artefacts)

guardHost();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      retry: 4,
      retryDelay: (attempt) => Math.min(800 * 2 ** attempt, 6000),
    },
  },
});

// 24 déc. : les réglages n'ont qu'une copie. Un choix la met à jour tout de suite ; si l'enregistrement échoue, on relit le serveur.
window.addEventListener("nx-reglages", (e) => { const k = ["settings"]; if (!queryClient.getQueryData(k)) return;
  if (e.detail) { queryClient.cancelQueries({ queryKey: k }); queryClient.setQueryData(k, (o) => ({ ...o, ...e.detail })); } else queryClient.invalidateQueries({ queryKey: k }); });

const root = ReactDOM.createRoot(document.getElementById("root"));
const render = () => root.render(
  <QueryClientProvider client={queryClient}>
    <Garde nom="STATION"><App /></Garde>
  </QueryClientProvider>
);
// l'essai attend l'API d'exemple avant la première requête
if (ESSAI) import("@/lib/essai/mock").then((m) => Promise.race([m.ready, new Promise((r) => setTimeout(r, 2500))])).then(render, render); else render();

if (process.env.NODE_ENV === "production" && !ESSAI) {
  // Production uniquement : on active le service worker (mode hors-ligne / cache)
  if ("serviceWorker" in navigator) {
    // 26 déc. : le lanceur charge la Station en deux temps ; « load » est souvent déjà passé, et l'installation n'avait jamais lieu (pas de notifications)
    const poser = () => navigator.serviceWorker.register("/service-worker.js").catch(() => {});
    if (document.readyState === "complete") poser(); else window.addEventListener("load", poser);
  }
} else if ("serviceWorker" in navigator) {
  // Développement : on purge tout service worker + cache pour toujours voir les derniers changements
  navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister())).catch(() => {});
  if (window.caches) caches.keys().then((ks) => ks.forEach((k) => caches.delete(k))).catch(() => {});
}
