import { toast } from "sonner";
import { api } from "@/lib/api";

// Les réactions du lapin de l'en-tête : la Station lui dit ce qui se passe, il réagit.
// bunnyReact("etoiles", 1600, "hop") — expression, durée, petit mouvement (hop, spin, shake).
const subs = new Set();
export const onBunnyMood = (f) => { subs.add(f); return () => subs.delete(f); };
export const bunnyReact = (expr, ms = 1600, anim = "") => subs.forEach((f) => f({ expr, ms, anim }));
const busySubs = new Set();
export const onBunnyBusy = (f) => { busySubs.add(f); return () => busySubs.delete(f); };

let installed = false;
export function installBunnyHooks() {
  if (installed || typeof window === "undefined") return; installed = true;
  // réussite → étoiles dans les yeux ; erreur → triste
  const ok = toast.success, ko = toast.error;
  toast.success = (...a) => { bunnyReact("etoiles", 1700, "hop"); return ok(...a); };
  toast.error = (...a) => { bunnyReact("triste", 2200, "shake"); return ko(...a); };
  // envoi en cours (enregistrer, publier, importer) → l'air décidé, s'il dure plus d'une demi-seconde
  let pending = 0, timer = 0;
  const emit = (b) => busySubs.forEach((f) => f(b));
  const start = (cfg) => {
    if (/^(post|put|patch|delete)$/i.test(cfg.method || "") && !/\/(chat\/ping|visit|stats|track)/.test(cfg.url || "")) {
      cfg.__busy = true; pending += 1; clearTimeout(timer); timer = setTimeout(() => pending > 0 && emit(true), 500);
    }
    return cfg;
  };
  const end = (cfg) => { if (cfg?.__busy) { pending = Math.max(0, pending - 1); if (!pending) { clearTimeout(timer); emit(false); } } };
  api.interceptors.request.use(start);
  api.interceptors.response.use((r) => { end(r.config); return r; }, (e) => { end(e?.config); return Promise.reject(e); });
}
