// 20 déc. (Brichel : « vérifie tout ce qui peut être là que sur l'appareil et que je peux perdre »).
// Ce que le créateur fait et qui ne vivait que dans ce navigateur suit maintenant son compte, d'un appareil à l'autre :
// la mémoire de l'Équipe, ses lectures d'Alexandrie, ses signets, ses dossiers intelligents, ses envies du Shop…
// Chaque clé garde l'heure de son dernier changement ; la plus récente gagne. On relit en ouvrant et en revenant sur l'appareil.
// Ne suivent pas (exprès) : les jeux de l'Arcade et leurs parties (tes fichiers, lourds, sur l'appareil), les brouillons en cours,
// les positions de lecture des vidéos, les modes d'affichage.
import { atelierApi } from "@/lib/atelier";

export const CLES = [
  "sx_eq_mem", // l'Équipe : ce qu'elles savent de toi, les quêtes, les récompenses
  "nx-alex-progress", "nx-alex-fav", "nx-alex-wish", "nx-alex-shelf", // Alexandrie : où tu en es, tes favoris, tes envies, tes rayons
  "nx-nav-signets", "nx-nav-moteur", // Nexus Navigateur
  "nx-smart", // Nexus Drive : les dossiers intelligents
  "nx-shop-envies", "nx-shop-envies-dates", // Nexus Shop : ta liste d'envies
  "nexus-focus-jours", // Focus : tes minutes, jour par jour
  "nexus-salon-order", // la Vidéothèque : l'ordre de tes rayons
  "nx-coque-fav", // tes coques préférées
  "nx-veille-fond", "nx-veille-c", "nx-murmures", // la veille de Nexus OS
  "sx_theme", "sx_soundpack", "sx_theme_sfx", "sx_ambience", // ton thème et tes sons
];
const META = "nx-suivi-t"; // l'heure du dernier changement de chaque clé sur cet appareil
const MAX = 200000;
const lit = (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } };
const lireMeta = () => { try { return JSON.parse(lit(META) || "{}") || {}; } catch (_) { return {}; } };
const ecrireMeta = (m) => { try { localStorage.setItem(META, JSON.stringify(m)); } catch (_) { /* rien */ } };

// les lectures d'Alexandrie : livre par livre, la plus récente (on ne perd pas un livre lu sur la tablette en lisant un autre sur le téléphone)
const FUSION = {
  "nx-alex-progress": (a, b) => { try { const A = JSON.parse(a || "{}"), B = JSON.parse(b || "{}"); const R = { ...A }; Object.entries(B).forEach(([id, x]) => { if (!R[id] || (x?.at || 0) > (R[id]?.at || 0)) R[id] = x; }); return JSON.stringify(R); } catch (_) { return b; } },
};

let vu = {}; let demarre = false; let tPousse = 0; let enCours = false;
const instantane = () => { const o = {}; CLES.forEach((k) => { o[k] = lit(k); }); return o; };

async function relire() {
  if (enCours) return; enCours = true;
  try {
    const cfg = await atelierApi.config(); const S = cfg?.suivi || {}; const M = lireMeta(); let change = false; const aPousser = {};
    CLES.forEach((k) => { const srv = S[k]; const loc = lit(k); const tl = M[k] || 0;
      if (srv && typeof srv.v === "string" && srv.t > tl) {
        const v = FUSION[k] && loc ? FUSION[k](loc, srv.v) : srv.v;
        if (v !== loc) { try { localStorage.setItem(k, v); change = true; } catch (_) { /* rien */ } }
        M[k] = srv.t; if (FUSION[k] && v !== srv.v) aPousser[k] = true;
      } else if (loc != null && (!srv || tl > (srv.t || 0))) aPousser[k] = true; // cet appareil a plus récent (ou le compte ne l'a pas encore)
    });
    ecrireMeta(M); vu = instantane();
    if (change) window.dispatchEvent(new Event("nx-suivi-maj"));
    if (Object.keys(aPousser).length) await pousser(Object.keys(aPousser), S);
  } catch (_) { /* hors ligne : l'appareil garde sa copie, on réessaie au retour */ }
  enCours = false;
}

async function pousser(cles, S0) {
  const M = lireMeta(); const S = { ...(S0 || ((await atelierApi.config().catch(() => null))?.suivi) || {}) };
  cles.forEach((k) => { const v = lit(k); if (v == null || v.length > MAX) return; const t = M[k] || 1; if (!S[k] || t >= (S[k].t || 0)) S[k] = { v, t }; });
  await atelierApi.setConfig({ suivi: S }).catch(() => {});
}

// toutes les quelques secondes : ce qui a changé ici part sur le compte (une seule fois par changement)
function veiller() {
  const now = instantane(); const M = lireMeta(); const ch = CLES.filter((k) => now[k] !== vu[k] && now[k] != null);
  if (!ch.length) return; vu = now; ch.forEach((k) => { M[k] = Date.now(); }); ecrireMeta(M);
  clearTimeout(tPousse); tPousse = setTimeout(() => pousser(ch), 1200);
}

export function demarrerSuivi() {
  if (demarre || typeof window === "undefined") return; demarre = true;
  vu = instantane(); relire();
  setInterval(veiller, 4000);
  const retour = () => { if (!document.hidden) relire(); };
  document.addEventListener("visibilitychange", retour); window.addEventListener("focus", retour);
  window.addEventListener("pagehide", veiller);
}
