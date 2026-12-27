import { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import { toast } from "sonner";
import { api, authRegister, authLogin, authGoogleSession, authMe, authSync, authClaimAdmin, upsertProfile, listProfiles, auth2faVerify } from "@/lib/api";
import DoubleCle from "@/components/DoubleCle";
import { setPlateforme } from "@/lib/plateforme";
import { demarrerSuivi, quitterSuivi } from "@/lib/suitCompte";
import { SecoursQuestion } from "@/components/equipe/SayuriGarde";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

// localStorage keys that follow the account across devices (NOT admin/pin/session)
const PREF_KEYS = [
  "sx_theme", "sx_radius", "sx_motion", "sx_cardtagline",
  "sx_musicvolume", "sx_uivolume", "sx_mute", "sx_soundpack", "sx_theme_sfx", "sx_customsounds", "sx_ambience",
  "sx_postersize", "sx_postersize_desktop", "sx_postersize_mobile", "sx_layout",
  "sx_textscale", "sx_textscale_desktop", "sx_textscale_mobile",
  "sx_reader_font", "sx_reader_size", "sx_reader_line", "sx_reader_width", "sx_reader_dropcap",
  "sx_profile", "sx_visitor_id", "sx_wishlist", "sx_wish_seen", "sx_eq_mem",
];

const buildPrefs = () => {
  const o = {};
  PREF_KEYS.forEach((k) => { const v = localStorage.getItem(k); if (v !== null) o[k] = v; });
  return o;
};
const applyPrefs = (prefs) => {
  if (!prefs) return;
  Object.entries(prefs).forEach(([k, v]) => { if (PREF_KEYS.includes(k) && typeof v === "string") localStorage.setItem(k, v); });
};
const readFavorites = () => { try { return JSON.parse(localStorage.getItem("sx_favorites") || "[]"); } catch { return []; } };
const snapshot = () => JSON.stringify({ p: buildPrefs(), f: readFavorites() });

// 27 déc. (Brichel : « les choix sont liés et enregistrés avec le compte ») : le choix de chacun suit SON compte, d'un appareil à l'autre.
// Pour chaque réglage, l'appareil retient ce que le compte avait la dernière fois. S'il a changé ici, il part vers le compte ; s'il a changé
// ailleurs, c'est celui du compte qui arrive ici. Le créateur de la plateforme a déjà son suivi, plus complet (lib/suitCompte.js).
const BASE = "sx_auth_base"; // { u: le compte, h: { réglage: empreinte } }
const RESTE_ICI = ["sx_textscale", "sx_postersize", "sx_layout", "sx_profile", "sx_visitor_id"]; // la taille dépend de l'écran ; le profil a son propre chemin
const empreinte = (v) => { if (v == null) return ""; let h = 5381; for (let i = 0; i < v.length; i++) h = ((h * 33) ^ v.charCodeAt(i)) >>> 0; return v.length + "." + h; };
const lireBase = (uid) => { try { const b = JSON.parse(localStorage.getItem(BASE) || "null"); return b && b.u === uid ? b.h : null; } catch (_) { return null; } };
const poserBase = (uid, p, fav = readFavorites()) => { const h = {}; Object.entries(p || {}).forEach(([k, v]) => { h[k] = empreinte(v); }); h._fav = empreinte(JSON.stringify(fav)); try { localStorage.setItem(BASE, JSON.stringify({ u: uid, h })); } catch (_) { /* rien */ } };
const accorder = (u) => {
  const S = u?.preferences || {}, B = lireBase(u.id); let theme = false;
  PREF_KEYS.forEach((k) => {
    if (RESTE_ICI.includes(k) || typeof S[k] !== "string") return;
    const L = localStorage.getItem(k); if (L === S[k]) return;
    if (B && empreinte(L) !== (B[k] || "")) return; // changé ici depuis : c'est ce choix qui partira
    localStorage.setItem(k, S[k]); if (k === "sx_theme") theme = true;
  });
  // les favoris : ajoutés ici et ailleurs, ils se rejoignent
  const F = Array.isArray(u?.favorites) ? u.favorites : [], l = readFavorites(), ici = JSON.stringify(l);
  if (ici !== JSON.stringify(F)) {
    const n = !B || empreinte(ici) === (B._fav || "") ? F : [...new Set([...F, ...l])];
    if (JSON.stringify(n) !== ici) { localStorage.setItem("sx_favorites", JSON.stringify(n)); window.dispatchEvent(new Event("nx-favoris-compte")); }
  }
  poserBase(u.id, S, F); // dès maintenant : le premier choix fait sur un appareil neuf doit gagner
  if (theme) window.dispatchEvent(new Event("nx-theme-compte"));
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  useEffect(() => { setPlateforme(!!user?.plateforme); }, [user]); // la voix de l'Équipe pour son créateur
  useEffect(() => { if (user?.plateforme) demarrerSuivi(); }, [user?.plateforme]); // 20 déc. : ce que le créateur fait sur un appareil suit son compte (lib/suitCompte.js)
  const [ready, setReady] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const lastSync = useRef("");
  const garderRef = useRef(null);
  const [twoFa, setTwoFa] = useState(null); // { ticket, greet, resolve } : la double clé attend son code
  const [secours, setSecours] = useState(null); // { ticket, question, indice, restants, greet, resolve } : Sayuri pose la question de secours

  const setToken = (t) => { if (t) localStorage.setItem("sx_token", t); else localStorage.removeItem("sx_token"); };

  // Apply server data to this device (returning user on a new device) then reload once
  const applyAccountAndReload = (u) => {
    const hasData = (u.preferences && Object.keys(u.preferences).length) || (u.favorites && u.favorites.length);
    if (hasData) {
      if (!(u.preferences || {}).sx_eq_mem) { try { localStorage.removeItem("sx_eq_mem"); } catch (_) { /* rien */ } } // sa propre mémoire, pas celle du compte d'avant
      applyPrefs(u.preferences); poserBase(u.id, u.preferences);
      if (Array.isArray(u.favorites)) localStorage.setItem("sx_favorites", JSON.stringify(u.favorites));
      sessionStorage.setItem("sx_auth_applied", "1");
      window.location.reload();
    }
  };

  const finishAuth = useCallback(async (res, greet) => {
    // double clé : le serveur demande le code avant de donner le jeton
    if (res && res.need_2fa) { setAuthOpen(false); return new Promise((resolve) => setTwoFa({ ticket: res.ticket, greet, resolve })); }
    // connexion suspecte : Sayuri coupe la parole et pose la question de secours ; rien ne s'ouvre avant la bonne réponse
    if (res && res.need_secours) { setAuthOpen(false); return new Promise((resolve) => setSecours({ ...res, greet, resolve })); }
    setToken(res.token);
    const u = res.user;
    const empty = !(u.preferences && Object.keys(u.preferences).length) && !(u.favorites && u.favorites.length);
    if (empty) {
      // 19 déc. : un nouveau compte ne reprend pas la mémoire de l'Équipe d'un autre compte de cet appareil
      // (sinon Inès lui dit « ça faisait longtemps » alors qu'elle ne l'a jamais vu)
      try { localStorage.removeItem("sx_eq_mem"); } catch (_) { /* rien */ }
      // first time on account -> push this device's data up
      try {
        const p0 = buildPrefs(); const up = await authSync({ favorites: readFavorites(), preferences: p0, name: u.name, avatar: u.avatar });
        poserBase(u.id, p0); setUser(up.user);
      } catch { setUser(u); }
      lastSync.current = snapshot();
      
      setAuthOpen(false);
      if (greet) toast.success(greet);
      // parcours compte -> profil : si aucun profil local, on invite à en créer un dans la foulée
      let hasProfile = false;
      try { hasProfile = !!JSON.parse(localStorage.getItem("sx_profile") || "null"); } catch { hasProfile = false; }
      if (!hasProfile) {
        // le compte a peut-être déjà un profil lié côté serveur (autre appareil) -> on l'hydrate
        try {
          const all = await listProfiles();
          const mine = all.find((p) => p.account_id === u.id);
          if (mine) { localStorage.setItem("sx_profile", JSON.stringify(mine)); window.dispatchEvent(new CustomEvent("sx-hydrate-profile")); hasProfile = true; }
        } catch { /* ignore */ }
      }
      if (!hasProfile) setTimeout(() => window.dispatchEvent(new CustomEvent("sx-open-profile")), 350);
    } else {
      
      setUser(u);
      setAuthOpen(false);
      if (greet) toast.success(greet);
      applyAccountAndReload(u); // reloads if server has data
    }
  }, []);

  const register = useCallback(async (email, password, name, birthdate, newsletter = false, sec = {}) => {
    const res = await authRegister({ email, password, name, birthdate, newsletter, secours_q: sec.q || "", secours_r: sec.r || "", secours_i: sec.i || "" });
    await finishAuth(res, "Compte créé — tes favoris te suivront partout ! 🐰");
  }, [finishAuth]);

  const login = useCallback(async (email, password) => {
    const res = await authLogin({ email, password });
    await finishAuth(res, "Content de te revoir !");
  }, [finishAuth]);

  const startGoogle = useCallback(() => {
    const redirect = window.location.origin + window.location.pathname;
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirect)}`;
  }, []);

  const logout = useCallback(async () => {
    if (user?.plateforme) await quitterSuivi(); // 20 déc. : ses réglages partent sur son compte, puis l'appareil les oublie
    // ses choix partent sur son compte, puis l'appareil les oublie : la personne d'après ne reprend ni son thème ni ses favoris
    let parti = false; try { await authSync({ favorites: readFavorites(), preferences: buildPrefs() }); parti = true; } catch (e) { parti = e?.response?.status === 401; /* compte supprimé : tout s'efface ; hors ligne : rien n'est effacé, pour ne rien perdre */ }
    setToken(null); setUser(null); lastSync.current = "";
    // compte = profil : se déconnecter déconnecte aussi le profil
    localStorage.removeItem("sx_profile"); localStorage.removeItem("sx_visitor_id");
    window.dispatchEvent(new CustomEvent("sx-clear-profile"));
    toast.success("Déconnecté·e");
    if (parti) { [...PREF_KEYS, "sx_favorites", BASE].forEach((k) => localStorage.removeItem(k)); setTimeout(() => window.location.reload(), 700); }
  }, [user?.plateforme]);

  const claimAdmin = useCallback(async (pin) => {
    const res = await authClaimAdmin(pin);
    setUser(res.user);
    localStorage.setItem("sx_admin", "1");
    return res.user;
  }, []);

  // Initial load: handle Google redirect (#session_id=) then restore session via token
  useEffect(() => {
    (async () => {
      const hash = window.location.hash || "";
      const m = hash.match(/session_id=([^&]+)/);
      if (m) {
        try {
          const res = await authGoogleSession(decodeURIComponent(m[1]));
          window.history.replaceState(null, "", window.location.pathname + window.location.search);
          await finishAuth(res, "Connecté·e avec Google !");
          setReady(true);
          return;
        } catch {
          toast.error("Connexion Google échouée");
        }
      }
      if (sessionStorage.getItem("sx_auth_applied")) sessionStorage.removeItem("sx_auth_applied");
      // arrivée par le Voyage : le billet (une fois, deux minutes, pour cette Station) ouvre la session du voyageur ici
      try {
        const q = new URLSearchParams(window.location.search); const billet = q.get("billet");
        if (billet) {
          q.delete("billet"); window.history.replaceState(null, "", window.location.pathname + (q.toString() ? "?" + q : "") + window.location.hash); // le billet ne reste pas dans l'adresse
          const r = await api.post("/voyage/billet/echange", { billet }); if (r?.data?.token) setToken(r.data.token);
        }
      } catch (_) { toast.error("Ce billet n'est plus valable : connecte-toi pour entrer"); }
      if (localStorage.getItem("sx_token")) {
        try { const d = await authMe(); setUser(d.user); if (!d.user?.plateforme) accorder(d.user); lastSync.current = JSON.stringify({ p: d.user?.preferences || {}, f: d.user?.favorites || [] }); }
        catch (e) { if (e?.response?.status === 401) setToken(null); }
      }
      setReady(true);
    })();
    // eslint-disable-next-line
  }, []);

  // Autosave favorites/preferences to the account while logged in
  useEffect(() => {
    if (!user) return;
    let enCours = false, encore = false;
    const garder = async () => {
      if (snapshot() === lastSync.current) return;
      if (enCours) { encore = true; return; } enCours = true;
      try {
        // un autre appareil a pu changer quelque chose entre-temps : son choix n'est pas écrasé par le vieux réglage d'ici
        if (!user.plateforme) { const d = await authMe(); if (d.user?.id === user.id) accorder(d.user); }
        const snap = snapshot(), p = buildPrefs();
        await authSync({ favorites: readFavorites(), preferences: p }); lastSync.current = snap; poserBase(user.id, p);
      } catch { /* hors ligne : on réessaie au prochain passage */ }
      enCours = false; if (encore) { encore = false; garder(); }
    };
    garderRef.current = garder;
    const id = setInterval(garder, 6000);
    let t = 0; const vite = () => { clearTimeout(t); t = setTimeout(garder, 150); }; // un choix visible part tout de suite, même si la page se ferme
    const vue = () => { if (document.hidden) garder(); else if (!user.plateforme) authMe().then((d) => { if (d.user?.id === user.id) accorder(d.user); }).catch(() => {}); };
    window.addEventListener("nx-prefs-maj", vite); document.addEventListener("visibilitychange", vue);
    return () => { clearInterval(id); clearTimeout(t); garderRef.current = null; window.removeEventListener("nx-prefs-maj", vite); document.removeEventListener("visibilitychange", vue); };
  }, [user]);

  // Link the local profile to this account (for public subscription-tier display) or hydrate it from the server
  useEffect(() => {
    if (!user) return;
    (async () => {
      let p = null;
      try { p = JSON.parse(localStorage.getItem("sx_profile") || "null"); } catch { p = null; }
      // Le profil du compte vit sur le serveur : à chaque connexion, cet appareil reprend la version du serveur
      // (portrait, nom…). Sinon un vieil appareil gardait l'ancienne photo et la renvoyait au prochain enregistrement.
      let mine = null;
      try { const all = await listProfiles(); mine = all.find((x) => x.account_id === user.id) || null; } catch { mine = null; }
      if (mine) {
        if (JSON.stringify(mine) !== JSON.stringify(p)) { localStorage.setItem("sx_profile", JSON.stringify(mine)); window.dispatchEvent(new CustomEvent("sx-hydrate-profile")); }
      } else if (p && p.id) {
        const linked = { ...p, account_id: user.id };
        localStorage.setItem("sx_profile", JSON.stringify(linked));
        upsertProfile(linked).catch(() => {});
        window.dispatchEvent(new CustomEvent("sx-hydrate-profile"));
      }
    })();
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, ready, authOpen, authMode, openAuth: (m) => { setAuthMode(m === "register" ? "register" : "login"); setAuthOpen(true); }, closeAuth: () => setAuthOpen(false), updateUser: setUser, register, login, startGoogle, logout, claimAdmin }}>
      {twoFa && <DoubleCle onCancel={() => { twoFa.resolve(); setTwoFa(null); }} onCode={async (code) => {
        const res = await auth2faVerify(twoFa.ticket, code); const t = twoFa; setTwoFa(null); await finishAuth(res, t.greet); t.resolve(); }} />}
      {secours && <SecoursQuestion data={secours} onClose={() => { secours.resolve(); setSecours(null); }} onToken={async (res) => { const t = secours; setSecours(null); await finishAuth(res, t.greet); t.resolve(); }} />}
      {children}
    </AuthContext.Provider>
  );
}
