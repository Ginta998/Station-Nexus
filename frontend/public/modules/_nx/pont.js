/* Le pont des artefacts : un artefact du Nexus Shop, ouvert dans la Station (Atelier ou page publique), prend le thème
   de la Station (couleurs, polices, rayon, clair ou sombre), sans fond à lui, et garde ses données sur le serveur.
   Hors de la Station (fichier ouvert seul), il reste un aperçu : rien n'est gardé.
   window.NXPONT : { dansStation, mode, charger(id), garder(id, donnees), visage(qui, humeur) } */
(() => {
  // les erreurs de l'artefact sont notées : Élise les lit quand elle l'essaie (atelier d'Élise, dans le Nexus Shop)
  try { window.__nxErreurs = []; addEventListener("error", (e) => { window.__nxErreurs.push(String(e.message || "erreur").slice(0, 140)); }); addEventListener("unhandledrejection", (e) => { window.__nxErreurs.push(String((e.reason && e.reason.message) || e.reason || "promesse rejetée").slice(0, 140)); }); } catch (_) { /* rien */ }
  const Q = new URLSearchParams(location.search);
  const PW = (() => { try { return parent !== window && parent.location.origin === location.origin ? parent : null; } catch (_) { return null; } })();
  const API = (() => { try { return PW && Q.get("mode") !== "essai" && typeof PW.__NX_API === "string" && /^(https?:\/\/[^/?#]+)?\/api(\/~[a-z0-9-]{2,40})?$/.test(PW.__NX_API) ? PW.__NX_API : ""; } catch (_) { return ""; } })();
  // l'essai depuis le Nexus Shop : le thème du Shop, rien n'est gardé, un bouton pour fermer et un pour installer
  const essai = Q.get("mode") === "essai";
  const mode = essai ? "essai" : PW ? (/^(atelier|station|lecteur)$/.test(Q.get("mode") || "") ? Q.get("mode") : "atelier") : "apercu";
  const dansStation = !!PW && !essai;
  const R = document.documentElement;
  if (dansStation) R.classList.add("nx-dans-station");
  const BOITE = (() => { try { return dansStation && PW.NX_STORE && typeof PW.NX_STORE.lire === "function" ? PW.NX_STORE : null; } catch (_) { return null; } })();
  const lum = (h) => { const m = String(h).match(/#([0-9a-f]{6})/i); if (!m) return .5; const n = parseInt(m[1], 16); const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  // le thème : lu dans la Station à chaque changement
  const copies = new Set();
  function polices(list) {
    let sheets; try { sheets = [...PW.document.styleSheets]; } catch (_) { return; }
    const want = list.join(" "); const out = [];
    for (const sh of sheets) { let rules; try { rules = sh.cssRules; } catch (_) { continue; }
      for (const ru of rules) { if (!(ru instanceof PW.CSSFontFaceRule)) continue; const fam = (ru.style.getPropertyValue("font-family") || "").replace(/["']/g, ""); if (!fam || !want.includes(fam)) continue;
        const t = ru.cssText.replace(/url\((['"]?)([^'")]+)\1\)/g, (m, q, u) => { try { return `url("${new URL(u, sh.href || PW.location.href).href}")`; } catch (_) { return m; } });
        if (!copies.has(t)) { copies.add(t); out.push(t); } } }
    if (out.length) { const s = document.createElement("style"); s.textContent = out.join("\n"); document.head.append(s); }
  }
  function theme() {
    if (!PW) return; let P, S; try { P = PW.document.documentElement; S = PW.document.body.classList.contains("nx-tour-open") && PW.document.querySelector(".tc") || P; } catch (_) { return; }
    // dans la tour de contrôle, l'artefact (la carte) prend les couleurs et les polices de la tour, pas celles de la Station
    const tour = S !== P; R.classList.toggle("nx-dans-tour", tour);
    if (tour && !document.getElementById("nx-tour-fonts")) { const l = document.createElement("link"); l.id = "nx-tour-fonts"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Michroma&family=Lexend:wght@300;400;500;600&family=JetBrains+Mono:wght@500;700&display=swap"; document.head.append(l); }
    const cs = PW.getComputedStyle(S); const g = (n) => cs.getPropertyValue(n).trim();
    const bg = g("--bg-primary") || g("--bg") || "#0b0d12", bg2 = g("--bg-secondary") || g("--bg2") || bg, tx = g("--text-primary") || g("--ink") || "#eaf1ff", tx2 = g("--text-secondary") || g("--ink2") || tx, br = g("--brand") || g("--acc") || "#3f86ff", br2 = (tour ? "" : g("--brand-2")) || br;
    const sombre = lum(bg) < .3; const st = R.style;
    const v = { "--bg": "transparent", "--bg2": `color-mix(in srgb,${bg2} 92%,transparent)`, "--acc": br, "--acc2": br2, "--ink": tx, "--ink2": tx2, "--hair": `color-mix(in srgb,${tx} 16%,transparent)`,
      "--glass": `color-mix(in srgb,${bg2} 86%,transparent)`, "--glass2": `color-mix(in srgb,${bg2} 94%,transparent)`, "--sky": "transparent", "--glow": `0 0 18px color-mix(in srgb,${br} 35%,transparent)`,
      "--on": lum(br) > .55 ? "#0b0d12" : "#fff", "--r": g("--radius-base") || "10px", "--brand": br, "--brand2": br2, "--panel": bg2, "--line": `color-mix(in srgb,${tx} 14%,transparent)`, "--onbrand": lum(br) > .55 ? "#0b0d12" : "#fff" };
    // certaines polices de titre (Michroma) dessinent l'euro comme un zéro : l'euro seul vient d'une police lisible
    if (!document.getElementById("nx-euro")) { const e = document.createElement("style"); e.id = "nx-euro"; e.textContent = '@font-face{font-family:"NX Euro";src:local("Arial"),local("Helvetica Neue"),local("Helvetica"),local("Roboto"),local("DejaVu Sans");unicode-range:U+20AC}'; document.head.append(e); }
    const fd = g("--font-display"), fb = g("--font-body") || (tour ? '"Lexend",system-ui,sans-serif' : ""); if (fd) v["--fd"] = `"NX Euro",${fd}`; if (fb) v["--fb"] = fb;
    Object.entries(v).forEach(([a, b]) => st.setProperty(a, b));
    st.colorScheme = sombre ? "dark" : "light"; try { frameElement.style.colorScheme = st.colorScheme; } catch (_) { /* rien */ } // sinon le navigateur peint un fond opaque : le « cadre d'une autre couleur »
    R.setAttribute("data-th", "station"); R.dataset.sombre = sombre ? "1" : "0";
    polices([fd, fb]);
  }
  if (PW) {
    theme(); try { new PW.MutationObserver(theme).observe(PW.document.documentElement, { attributes: true, attributeFilter: ["style", "class", "data-theme", "data-pg-panneaux"] }); new PW.MutationObserver(theme).observe(PW.document.body, { attributes: true, attributeFilter: ["class", "data-tc-pal", "data-tc-clair"] }); } catch (_) { /* rien */ }
    setTimeout(theme, 400);
  }
  // les données : une seule boîte par artefact et par Station, sur le serveur (le créateur seul)
  const tok = () => { try { const t = localStorage.getItem("sx_token"); return t ? { Authorization: "Bearer " + t } : {}; } catch (_) { return {}; } };
  // hors ligne : la dernière version est gardée sur l'appareil et part au retour de la connexion (même file que la Station, lib/horsLigne.js)
  const AK = (id) => `nx-att:mod:${API}:${id}`;
  const enAttenteMod = (id) => { try { const x = localStorage.getItem(AK(id)); return x ? JSON.parse(x).v : null; } catch (_) { return null; } };
  let prev = false;
  async function envoyer(id, data) {
    const body = JSON.stringify({ data });
    try { localStorage.setItem(AK(id), JSON.stringify({ t: Date.now(), v: data })); } catch (_) { /* trop lourd pour l'appareil : on tente quand même le réseau */ }
    try { const r = await fetch(`${API}/atelier/modules-data/${id}`, { method: "PUT", headers: { ...tok(), "Content-Type": "application/json" }, body });
      if (r.ok || (r.status >= 400 && r.status < 500)) { try { localStorage.removeItem(AK(id)); } catch (_) { /* rien */ } } }
    catch (_) { if (!prev) { prev = true; try { window.toast?.("Pas de connexion : c'est gardé sur ton appareil, et ça part dès qu'elle revient."); } catch (_) { /* rien */ } } }
  }
  const vider = () => { if (!API || navigator.onLine === false) return; try { const P = `nx-att:mod:${API}:`; for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k && k.startsWith(P)) { const v = JSON.parse(localStorage.getItem(k)).v; envoyer(k.slice(P.length), v); } } } catch (_) { /* rien */ } prev = false; };
  if (API) { addEventListener("online", vider); setTimeout(vider, 2000); }
  async function charger(id) { if (BOITE) return BOITE.lire(id); if (!API) return null; const a = enAttenteMod(id); if (a) return a; try { const r = await fetch(`${API}/atelier/modules-data/${id}`, { headers: tok() }); if (!r.ok) return null; const j = await r.json(); return j && j.data ? j.data : null; } catch (_) { return null; } }
  let tG = 0;
  function garder(id, data) { if (BOITE) { BOITE.ecrire(id, data); return; } if (!API) return; clearTimeout(tG); tG = setTimeout(() => envoyer(id, data), 700); }
  const visage = (qui, h = "neutre") => `/portraits/equipe/${qui}/${h}.png`;
  // ce qu'un artefact signale à la Station (une création, un geste) : la Station décide
  const dire = (msg) => { try { PW && PW.postMessage({ nx: "module", ...msg }, location.origin); } catch (_) { /* rien */ } };
  // ---- la mémoire d'un artefact (les modules du Shop) : lue une fois au démarrage, gardée sur le serveur ----
  // 25 déc. : l'Atelier a déjà tout lu avant d'ouvrir la page (ModuleFrame). Avant, elle le demandait elle-même en bloquant toute la Station :
  // tant que le serveur ne répondait pas, plus aucun bouton ne marchait.
  const PRE = (() => { try { return (dansStation && PW.__nxPre) || null; } catch (_) { return null; } })();
  const CFG = window.NX_MODULE || null; let MEM = null;
  if (CFG && BOITE) MEM = BOITE.lire(CFG.id); else if (CFG && API && enAttenteMod(CFG.id)) MEM = enAttenteMod(CFG.id); else if (CFG && PRE && CFG.id in PRE) { MEM = PRE[CFG.id]; delete PRE[CFG.id]; } else if (CFG && API) { try { const x = new XMLHttpRequest(); x.open("GET", `${API}/atelier/modules-data/${CFG.id}`, false); const h = tok(); if (h.Authorization) x.setRequestHeader("Authorization", h.Authorization); x.send(); if (x.status === 200) MEM = (JSON.parse(x.responseText) || {}).data || null; } catch (_) { MEM = null; } }
  MEM = MEM && typeof MEM === "object" ? MEM : {}; MEM.ls = MEM.ls || {}; MEM.etat = MEM.etat || null;
  let tM = 0; const sauve = () => { if (CFG && BOITE) { clearTimeout(tM); tM = setTimeout(() => BOITE.ecrire(CFG.id, MEM), 500); return; } if (!CFG || !API) return; clearTimeout(tM); tM = setTimeout(() => { const body = JSON.stringify({ data: MEM }); if (body.length > (CFG.id === "calques" ? 3900000 : 290000)) { try { window.toast?.("C'est trop lourd pour être gardé : retire une grande image."); } catch (_) { /* rien */ } return; } envoyer(CFG.id, MEM); }, 800); };
  // les clés du stockage local que l'artefact utilise pour ses données : elles vont sur le serveur, pas dans le navigateur
  if (CFG && (API || BOITE) && Array.isArray(CFG.cles) && CFG.cles.length) {
    const P = Storage.prototype, og = P.getItem, os = P.setItem, orm = P.removeItem; const a = (k) => typeof k === "string" && CFG.cles.some((c) => k.startsWith(c));
    P.getItem = function (k) { if (this === window.localStorage && a(k)) return Object.prototype.hasOwnProperty.call(MEM.ls, k) ? MEM.ls[k] : null; return og.call(this, k); };
    P.setItem = function (k, v) { if (this === window.localStorage && a(k)) { MEM.ls[k] = String(v); sauve(); return; } return os.call(this, k, v); };
    P.removeItem = function (k) { if (this === window.localStorage && a(k)) { delete MEM.ls[k]; sauve(); return; } return orm.call(this, k); };
  }
  // l'état de l'artefact (ses listes, ses réglages) : relu, puis gardé à chaque changement
  // un dessin (canvas) se garde en image, une seule fois par dessin tant qu'il ne change pas
  const CVC = new WeakMap(); let CVV = 0;
  ["pointerup", "change", "drop", "keyup"].forEach((e) => addEventListener(e, () => { CVV++; }, true));
  const cvEnc = (c) => { let u = ""; try { u = c.toDataURL("image/webp", 0.82); } catch (_) { /* rien */ } return { __cv: u, w: c.width, h: c.height }; };
  const cvDec = (v) => { const c = document.createElement("canvas"); c.width = v.w || 1; c.height = v.h || 1; if (v.__cv) { const i = new Image(); i.onload = () => { c.getContext("2d").drawImage(i, 0, 0); try { window.dispatchEvent(new Event("nx-cv-pret")); } catch (_) { /* rien */ } }; i.src = v.__cv; } return c; };
  const enc = (o) => JSON.stringify(o, function (k, v) { const x = this[k]; if (typeof HTMLCanvasElement !== "undefined" && x instanceof HTMLCanvasElement) { const m = CVC.get(x); if (m && m.v === CVV) return m.r; const r = cvEnc(x); CVC.set(x, { v: CVV, r }); return r; } if (x instanceof Date) return { __d: x.toISOString() }; if (x instanceof Set) return { __s: [...x] }; if (x instanceof Map) return { __m: [...x] }; return v; });
  const dec = (t) => JSON.parse(t, (k, v) => (v && typeof v === "object" ? ("__cv" in v ? cvDec(v) : "__d" in v ? new Date(v.__d) : "__s" in v ? new Set(v.__s) : "__m" in v ? new Map(v.__m) : v) : v));
  function etat(id, o) {
    if (!dansStation || !CFG) return;
    try { if (MEM.etat) { const d = dec(MEM.etat); const objs = o.objets ? o.objets() : {};
        Object.entries(d.objets || {}).forEach(([k, v]) => { const t = objs[k]; if (!t) return; if (Array.isArray(t) && Array.isArray(v)) t.splice(0, t.length, ...v); else if (t instanceof Set && v instanceof Set) { t.clear(); v.forEach((x) => t.add(x)); } else if (t && typeof t === "object" && v && typeof v === "object") { Object.keys(t).forEach((x) => delete t[x]); Object.assign(t, v); } });
        if (o.lets && d.lets) o.lets.set(d.lets); o.rendre && o.rendre(); } } catch (_) { /* un état illisible : on garde l'artefact tel quel */ }
    const snap = () => enc({ objets: o.objets ? o.objets() : {}, lets: o.lets ? o.lets.get() : {} });
    let last = snap(); setInterval(() => { let n; try { n = snap(); } catch (_) { return; } if (n !== last) { last = n; MEM.etat = n; sauve(); } }, 1500);
  }
  // les œuvres de la Station (pour les affiches des artefacts) ; sinon des affiches neutres
  let OEV = null;
  // une adresse d'image sûre même sans guillemets dans url(…) : parenthèses et apostrophes encodées aussi
  const enc2 = (t) => encodeURIComponent(t).replace(/[()']/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());
  const vignettes = (L) => (L || []).filter((c) => c && c.has_poster && !c.brouillon).slice(0, 12).map((c) => ({ id: c.id, t: c.title || "", tag: c.tagline || "", type: c.category || "", img: `${API}/creations/${c.id}/poster?w=480` }));
  function oeuvres() {
    if (OEV) return OEV; let L = [];
    if (BOITE && BOITE.oeuvres) L = BOITE.oeuvres() || []; else if (PRE && PRE.__oeuvres) L = vignettes(PRE.__oeuvres); else if (API) { try { const x = new XMLHttpRequest(); x.open("GET", `${API}/creations`, false); x.send(); if (x.status === 200) L = vignettes(JSON.parse(x.responseText)); } catch (_) { L = []; } }
    if (!L.length) L = [["Ton œuvre", "#b3262b"], ["Ta prochaine", "#2b4fa8"], ["Un carnet", "#c0622b"], ["Une série", "#0f7f86"]].map(([t, c], i) => ({ id: "n" + i, t, tag: "", type: "", img: "data:image/svg+xml;utf8," + enc2(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 300'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${c}'/><stop offset='1' stop-color='#0a0a0c'/></linearGradient></defs><rect width='200' height='300' fill='url(#g)'/><text x='16' y='260' font-family='Arial' font-weight='700' font-size='20' fill='#f3e9d6'>${t}</text></svg>`) }));
    while (L.length < 4) L = L.concat(L); OEV = L; return L;
  }
  // les vrais membres de la Station (prénom, couleur, avatar s'il est une image) ; vide hors de la Station : l'artefact garde ses exemples
  let MBR = null;
  const nommes = (L) => (L || []).filter((p) => p && p.name).slice(0, 24).map((p) => ({ k: String(p.id).slice(0, 40), n: String(p.name).split(" ")[0].slice(0, 24), av: /^(https:\/\/|\/|data:image\/(png|jpe?g|webp);)/.test(p.avatar || "") && String(p.avatar).length < 200000 ? p.avatar : "" }));
  function membres() {
    if (MBR) return MBR; let L = [];
    if (BOITE && BOITE.membres) L = BOITE.membres() || []; else if (dansStation && API) { if (PRE && PRE.__membres) L = nommes(PRE.__membres); else try { const x = new XMLHttpRequest(); x.open("GET", `${API}/profiles`, false); x.send(); if (x.status === 200) L = nommes(JSON.parse(x.responseText)); } catch (_) { L = []; } }
    const teinte = (t) => { let h = 0; for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) % 360; return `hsl(${h} 42% 42%)`; };
    MBR = L.map((m) => ({ ...m, c: m.c || teinte(m.k + m.n), on: 0, z: "" })); return MBR;
  }
  // un état déjà gardé pour cet artefact ? (pour ne pas écraser l'œuvre de l'artiste par la démonstration)
  const dejaGarde = () => !!(dansStation && CFG && MEM && MEM.etat);
  window.NXPONT = { dansStation, mode, charger, garder, visage, dire, api: API, jeton: tok, etat, oeuvres, membres, dejaGarde, adresse: (() => { try { const m = /~([a-z0-9-]+)$/.exec(API); return PW ? PW.location.host + (m ? "/" + m[1] : "") : ""; } catch (_) { return ""; } })() };
  // dans la Station : pas de chrome d'essai (sélecteur de thème, décor, son, l'Équipe d'essai : la vraie Équipe est dans la Station)
  if (essai && PW) {
    const css = document.createElement("style");
    css.textContent = `#thsw,#scene,.reibtn,.reib,.essai,#haut,.perfb,.perfm{display:none!important}html,body{background:transparent!important}body::before,body::after{display:none!important}
.nx-essai-bar{position:fixed;z-index:99999;right:max(12px,env(safe-area-inset-right,0px));bottom:max(12px,env(safe-area-inset-bottom,0px));display:flex;gap:8px;font:600 12px/1 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase}
.nx-essai-bar button{cursor:pointer;padding:11px 16px;border:1px solid var(--ink,#fff);background:var(--bg2,#111);color:var(--ink,#fff);clip-path:polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)}
.nx-essai-bar button.i{background:var(--acc,#3f86ff);border-color:var(--acc,#3f86ff);color:var(--on,#fff)}`;
    document.head.append(css);
    const go = () => { const b = document.createElement("div"); b.className = "nx-essai-bar"; b.innerHTML = '<button type="button" class="f">Fermer l’essai</button><button type="button" class="i">Installer</button>';
      b.querySelector(".f").onclick = () => { try { PW.postMessage({ nx: "essai-close" }, location.origin); } catch (_) { /* rien */ } };
      b.querySelector(".i").onclick = () => { try { PW.postMessage({ nx: "essai-install" }, location.origin); } catch (_) { /* rien */ } };
      document.body.append(b); };
    document.body ? go() : addEventListener("DOMContentLoaded", go);
  }
  if (dansStation) {
    const css = document.createElement("style");
    css.textContent = `#thsw,#scene,.reibtn,.reib,.essai,#haut,.perfb,.perfm{display:none!important}html,body{background:transparent!important}body::before,body::after{display:none!important}`;
    document.head.append(css);
  }
  // Jamais de pilules dans un artefact : tout ce qui a la forme d'une gélule (coins ronds sur toute la hauteur,
  // plus large que haut) reçoit des coins nets. Les ronds (avatars, pastilles, points) restent ronds.
  const sansPilules = (root) => {
    const els = (root || document).querySelectorAll("button,a,span,label,div,li,input,select,small,b,em,i");
    for (const e of els) {
      if (e.dataset.nxRond) continue;
      const r = parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0; if (r < 8) continue;
      const w = e.offsetWidth, h = e.offsetHeight; if (!h || !w) continue;
      if (w > h * 1.4 && r >= h / 2 - 2) e.style.setProperty("border-radius", "2px", "important");
    }
    // ni cadre ni bordure sur les boutons dans la Station : un bouton « fantôme » (fond transparent, juste un trait) reçoit un fond léger à la place du trait
    const CHOISI = '.on,.actif,.active,.sel,[aria-pressed="true"],[aria-selected="true"],[aria-checked="true"]';
    if (dansStation) for (const e of (root || document).querySelectorAll("button")) {
      if (e.dataset.nxCadre) continue; e.dataset.nxCadre = "1"; const cs = getComputedStyle(e);
      if ((parseFloat(cs.borderTopWidth) || 0) < 1 || cs.borderTopStyle === "none") continue;
      const fond = cs.backgroundColor; const vide = fond === "transparent" || /rgba\([^)]*,\s*0\)$/.test(fond);
      e.style.setProperty("border-color", "transparent", "important");
      // 22 déc. : posé en dur, ce fond restait quand le bouton devenait « choisi » (texte blanc sur fond pâle : illisible). Il vit maintenant dans une règle qui s'efface alors.
      if (vide || e.matches(CHOISI)) e.dataset.nxFond = "1";
    }
    if (dansStation && !document.getElementById("nx-fonds")) { const f = document.createElement("style"); f.id = "nx-fonds"; f.textContent = `button[data-nx-fond]:not(${CHOISI}){background-color:color-mix(in srgb,currentColor 9%,transparent)!important}`; (document.head || document.documentElement).append(f); }
    // 18 déc. : ni cadre sur les cartes et les champs non plus ; et un seul style de titre (le mot coloré dans le titre redevient du titre)
    if (dansStation) for (const e of (root || document).querySelectorAll("div,article,section,label,li,input,select,textarea")) {
      if (e.dataset.nxCadre) continue; e.dataset.nxCadre = "1"; const cs = getComputedStyle(e);
      const b = parseFloat(cs.borderTopWidth) || 0, l = parseFloat(cs.borderLeftWidth) || 0;
      if (b < 1 || l < 1 || cs.borderTopStyle === "none" || cs.borderLeftStyle === "none" || b > 2) continue;
      const fond = cs.backgroundColor; const vide = fond === "transparent" || /rgba\([^)]*,\s*0\)$/.test(fond);
      e.style.setProperty("border-color", "transparent", "important");
      if (vide) e.style.setProperty("background-color", "color-mix(in srgb, currentColor 6%, transparent)", "important");
    }
  };
  if (dansStation) { const t = document.createElement("style"); t.textContent = "h1 em,h2 em{color:inherit!important;font-style:inherit!important}"; document.head.append(t); }
  let attente = 0;
  const relancer = () => { if (attente) return; attente = setTimeout(() => { attente = 0; sansPilules(); }, 500); };
  const lancer = () => { sansPilules(); try { new MutationObserver(relancer).observe(document.body, { childList: true, subtree: true }); } catch (_) { /* rien */ } };
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", lancer) : lancer();
})();
