// 20 déc. (Brichel : « tout est important, sinon à chaque fois il faut le refaire »).
// Tout ce que le créateur règle ou fait dans ce navigateur suit son compte, d'un appareil à l'autre : modes d'affichage, tris,
// volumes, mémoire de l'Équipe, lectures d'Alexandrie, signets, dossiers du Drive, envies, positions de lecture des vidéos…
// Chaque clé garde l'heure de son dernier changement ; la plus récente gagne. On relit en ouvrant et en revenant sur l'appareil ;
// seules les clés qui ont changé partent au serveur (route /atelier/suivi).
// Ne partent jamais : la connexion et les codes (sx_token, sx_admin, empreinte de la tour, clé du portail), les caches qu'on refait seul,
// le bureau Nexus OS (il a déjà sa place dans la configuration) et les fenêtres ouvertes (leur place dépend de l'écran de chaque appareil).
// Les jeux de l'Arcade et leurs sauvegardes sont déjà sur le serveur (routes /arcade).
import { api } from "@/lib/api";

const SUIT = /^(nx-|nx_|sx_|nexus-|at_)/;
const JAMAIS = /^(sx_token|sx_admin|sx_auth|sx_visitor_id|sx_profile|sx_favorites|nx-suivi-t|nx-os-1|nx-os-sync|nx-session|nx-tour-h|nx-portal-key|nx-guest|nx-yt-titles|nx-pack-img|nx-preview|nx-mock|nx-at-view|nexus-base-import)/;
// et, quoi qu'il arrive (même une clé ajoutée plus tard) : rien dont le nom ressemble à un secret
const SECRET = /(cache|token|jeton|secret|passw|mot-?de-?passe|api.?key|[-_]key$|totp|2fa|otp|tour-h|sesame|bearer)/i;
const permis = (k) => SUIT.test(k) && !JAMAIS.test(k) && !SECRET.test(k);
const META = "nx-suivi-t"; // l'heure du dernier changement de chaque clé sur cet appareil
const MAX = 200000;
const enc = (k) => encodeURIComponent(k).replace(/\./g, "%2E");
const dec = (k) => { try { return decodeURIComponent(k); } catch (_) { return k; } };
const lit = (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } };
const lireMeta = () => { try { return JSON.parse(lit(META) || "{}") || {}; } catch (_) { return {}; } };
const ecrireMeta = (m) => { try { localStorage.setItem(META, JSON.stringify(m)); } catch (_) { /* rien */ } };
const cles = () => { const L = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && permis(k)) L.push(k); } } catch (_) { /* rien */ } return L; };
const instantane = () => { const o = {}; cles().forEach((k) => { o[k] = lit(k); }); return o; };

// les lectures d'Alexandrie : livre par livre, la plus récente (lire un livre sur la tablette n'efface pas celui lu sur le téléphone)
const FUSION = {
  "nx-alex-progress": (a, b) => { try { const A = JSON.parse(a || "{}"), B = JSON.parse(b || "{}"); const R = { ...A }; Object.entries(B).forEach(([id, x]) => { if (!R[id] || (x?.at || 0) > (R[id]?.at || 0)) R[id] = x; }); return JSON.stringify(R); } catch (_) { return b; } },
};

let vu = {}; let demarre = false; let tPousse = 0; let enCours = false; const enAttente = new Set();

async function envoyer(L) {
  const M = lireMeta(); const C = {};
  L.forEach((k) => { const v = lit(k); if (v == null || v.length > MAX || !permis(k)) return; C[enc(k)] = { v, t: M[k] || 1 }; });
  const ks = Object.keys(C); for (let i = 0; i < ks.length; i += 300) { const part = {}; ks.slice(i, i + 300).forEach((k) => { part[k] = C[k]; }); await api.put("/atelier/suivi", { cles: part }); }
}

let premiere = true;
async function relire() {
  if (enCours) return; enCours = true; const auDemarrage = premiere; premiere = false; const changees = [];
  try {
    const S = (await api.get("/atelier/suivi")).data?.suivi || {}; const M = lireMeta(); let change = false; const aPousser = new Set();
    Object.entries(S).forEach(([ke, srv]) => { const k = dec(ke); if (!permis(k) || !srv || typeof srv.v !== "string") return;
      const loc = lit(k); if (srv.t > (M[k] || 0)) { const v = FUSION[k] && loc ? FUSION[k](loc, srv.v) : srv.v;
        if (v !== loc) { try { localStorage.setItem(k, v); change = true; changees.push(k); } catch (_) { /* plein : on garde l'appareil */ } }
        M[k] = srv.t; if (v !== srv.v) aPousser.add(k); } });
    cles().forEach((k) => { const srv = S[enc(k)]; if (!srv || (M[k] || 0) > (srv.t || 0)) aPousser.add(k); }); // ce que le compte n'a pas encore, ou a plus ancien
    ecrireMeta(M); vu = instantane();
    if (change) window.dispatchEvent(new Event("nx-suivi-maj"));
    // à l'arrivée sur un appareil : si le thème, la taille du texte ou les sons du compte diffèrent, on recharge une fois (sous l'écran d'entrée)
    if (auDemarrage && changees.some((k) => k.startsWith("sx_")) && !sessionStorage.getItem("nx-suivi-recharge")) { try { sessionStorage.setItem("nx-suivi-recharge", "1"); } catch (_) { /* rien */ } if (aPousser.size) await envoyer([...aPousser]).catch(() => {}); window.location.reload(); return; }
    if (aPousser.size) await envoyer([...aPousser]);
  } catch (_) { /* hors ligne : l'appareil garde sa copie, on réessaie au retour */ }
  enCours = false;
}

// toutes les quelques secondes : ce qui a changé ici part sur le compte (une seule fois par changement)
function veiller() {
  const now = instantane(); const M = lireMeta(); const ch = Object.keys(now).filter((k) => now[k] !== vu[k] && now[k] != null);
  vu = now; if (!ch.length) return; ch.forEach((k) => { M[k] = Date.now(); enAttente.add(k); }); ecrireMeta(M);
  clearTimeout(tPousse); tPousse = setTimeout(() => { const L = [...enAttente]; enAttente.clear(); envoyer(L).catch(() => L.forEach((k) => enAttente.add(k))); }, 1500);
}

export function demarrerSuivi() {
  if (demarre || typeof window === "undefined") return; demarre = true;
  vu = instantane(); relire();
  setInterval(veiller, 4000);
  const retour = () => { if (document.hidden) veiller(); else relire(); };
  document.addEventListener("visibilitychange", retour); window.addEventListener("focus", retour);
  window.addEventListener("pagehide", veiller);
}

// à la déconnexion du créateur : ce qui n'est pas encore parti part, puis l'appareil oublie ses données personnelles
// (un appareil prêté ne garde rien de lui) ; le thème et les tailles d'affichage restent, ils ne disent rien de personnel
export async function quitterSuivi() {
  if (!demarre) return;
  try { veiller(); clearTimeout(tPousse); const L = [...enAttente, ...cles()]; enAttente.clear(); await envoyer(L); } catch (_) { /* hors ligne : on n'efface pas, pour ne rien perdre */ return; }
  try { cles().filter((k) => !k.startsWith("sx_") || k === "sx_eq_mem").forEach((k) => localStorage.removeItem(k)); localStorage.removeItem(META); localStorage.removeItem("nx-os-1"); localStorage.removeItem("nx-os-sync"); localStorage.removeItem("nx-session"); } catch (_) { /* rien */ }
  demarre = false; vu = {};
}
