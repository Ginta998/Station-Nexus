import "./publicPath";
import { ESSAI } from "@/lib/essai/boot"; // en premier : l'essai d'un Artefact isole le stockage et coupe le serveur
import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@/lib/localFonts";
import { chargerKusanagi } from "@/lib/marque";
import "@/index.css";
import "@/themes-new.css";
import "@/themes-labo.css";
import "@/themes-laboclair-atelier.css";
import App from "@/App";
import { Garde } from "@/components/garde/Garde";
import { guardHost } from "@/lib/defense";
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
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/service-worker.js").catch(() => {});
    });
  }
} else if ("serviceWorker" in navigator) {
  // Développement : on purge tout service worker + cache pour toujours voir les derniers changements
  navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister())).catch(() => {});
  if (window.caches) caches.keys().then((ks) => ks.forEach((k) => caches.delete(k))).catch(() => {});
}
