/* Le pont des artefacts : un artefact du Nexus Shop, ouvert dans la Station (Atelier ou page publique), prend le thème
   de la Station (couleurs, polices, rayon, clair ou sombre), sans fond à lui, et garde ses données sur le serveur.
   Hors de la Station (fichier ouvert seul), il reste un aperçu : rien n'est gardé.
   window.NXPONT : { dansStation, mode, charger(id), garder(id, donnees), visage(qui, humeur) } */
(() => {
  const Q = new URLSearchParams(location.search);
  const PW = (() => { try { return parent !== window && parent.location.origin === location.origin ? parent : null; } catch (_) { return null; } })();
  const API = (() => { try { return PW && typeof PW.__NX_API === "string" && /^(https?:\/\/[^/?#]+)?\/api$/.test(PW.__NX_API) ? PW.__NX_API : ""; } catch (_) { return ""; } })();
  const mode = PW ? (/^(atelier|station|lecteur)$/.test(Q.get("mode") || "") ? Q.get("mode") : "atelier") : "apercu";
  const dansStation = !!PW;
  const R = document.documentElement;
  if (dansStation) R.classList.add("nx-dans-station");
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
    if (!PW) return; let P; try { P = PW.document.documentElement; } catch (_) { return; }
    const cs = PW.getComputedStyle(P); const g = (n) => cs.getPropertyValue(n).trim();
    const bg = g("--bg-primary") || "#0b0d12", bg2 = g("--bg-secondary") || bg, tx = g("--text-primary") || "#eaf1ff", tx2 = g("--text-secondary") || tx, br = g("--brand") || "#3f86ff", br2 = g("--brand-2") || br;
    const sombre = lum(bg) < .3; const st = R.style;
    const v = { "--bg": "transparent", "--bg2": `color-mix(in srgb,${bg2} 92%,transparent)`, "--acc": br, "--acc2": br2, "--ink": tx, "--ink2": tx2, "--hair": `color-mix(in srgb,${tx} 16%,transparent)`,
      "--glass": `color-mix(in srgb,${bg2} 86%,transparent)`, "--glass2": `color-mix(in srgb,${bg2} 94%,transparent)`, "--sky": "transparent", "--glow": `0 0 18px color-mix(in srgb,${br} 35%,transparent)`,
      "--on": lum(br) > .55 ? "#0b0d12" : "#fff", "--r": g("--radius-base") || "10px", "--brand": br, "--brand2": br2, "--panel": bg2, "--line": `color-mix(in srgb,${tx} 14%,transparent)`, "--onbrand": lum(br) > .55 ? "#0b0d12" : "#fff" };
    const fd = g("--font-display"), fb = g("--font-body"); if (fd) v["--fd"] = fd; if (fb) v["--fb"] = fb;
    Object.entries(v).forEach(([a, b]) => st.setProperty(a, b));
    st.colorScheme = sombre ? "dark" : "light"; R.setAttribute("data-th", "station"); R.dataset.sombre = sombre ? "1" : "0";
    polices([fd, fb]);
  }
  if (PW) {
    theme(); try { new PW.MutationObserver(theme).observe(PW.document.documentElement, { attributes: true, attributeFilter: ["style", "class", "data-theme", "data-pg-panneaux"] }); } catch (_) { /* rien */ }
    setTimeout(theme, 400);
  }
  // les données : une seule boîte par artefact et par Station, sur le serveur (le créateur seul)
  const tok = () => { try { const t = localStorage.getItem("sx_token"); return t ? { Authorization: "Bearer " + t } : {}; } catch (_) { return {}; } };
  async function charger(id) { if (!API) return null; try { const r = await fetch(`${API}/atelier/modules-data/${id}`, { headers: tok() }); if (!r.ok) return null; const j = await r.json(); return j && j.data ? j.data : null; } catch (_) { return null; } }
  let tG = 0;
  function garder(id, data) { if (!API) return; clearTimeout(tG); tG = setTimeout(async () => { try { await fetch(`${API}/atelier/modules-data/${id}`, { method: "PUT", headers: { ...tok(), "Content-Type": "application/json" }, body: JSON.stringify({ data }) }); } catch (_) { /* hors ligne : on réessaiera au prochain changement */ } }, 700); }
  const visage = (qui, h = "neutre") => `/portraits/equipe/${qui}/${h}.png`;
  // ce qu'un artefact signale à la Station (une création, un geste) : la Station décide
  const dire = (msg) => { try { PW && PW.postMessage({ nx: "module", ...msg }, location.origin); } catch (_) { /* rien */ } };
  // ---- la mémoire d'un artefact (les modules du Shop) : lue une fois au démarrage, gardée sur le serveur ----
  const CFG = window.NX_MODULE || null; let MEM = null;
  if (CFG && API) { try { const x = new XMLHttpRequest(); x.open("GET", `${API}/atelier/modules-data/${CFG.id}`, false); const h = tok(); if (h.Authorization) x.setRequestHeader("Authorization", h.Authorization); x.send(); if (x.status === 200) MEM = (JSON.parse(x.responseText) || {}).data || null; } catch (_) { MEM = null; } }
  MEM = MEM && typeof MEM === "object" ? MEM : {}; MEM.ls = MEM.ls || {}; MEM.etat = MEM.etat || null;
  let tM = 0; const sauve = () => { if (!CFG || !API) return; clearTimeout(tM); tM = setTimeout(() => { const body = JSON.stringify({ data: MEM }); if (body.length > 290000) { try { window.toast?.("C'est trop lourd pour être gardé : retire une grande image."); } catch (_) { /* rien */ } return; } fetch(`${API}/atelier/modules-data/${CFG.id}`, { method: "PUT", headers: { ...tok(), "Content-Type": "application/json" }, body }).catch(() => {}); }, 800); };
  // les clés du stockage local que l'artefact utilise pour ses données : elles vont sur le serveur, pas dans le navigateur
  if (CFG && API && Array.isArray(CFG.cles) && CFG.cles.length) {
    const P = Storage.prototype, og = P.getItem, os = P.setItem, orm = P.removeItem; const a = (k) => typeof k === "string" && CFG.cles.some((c) => k.startsWith(c));
    P.getItem = function (k) { if (this === window.localStorage && a(k)) return Object.prototype.hasOwnProperty.call(MEM.ls, k) ? MEM.ls[k] : null; return og.call(this, k); };
    P.setItem = function (k, v) { if (this === window.localStorage && a(k)) { MEM.ls[k] = String(v); sauve(); return; } return os.call(this, k, v); };
    P.removeItem = function (k) { if (this === window.localStorage && a(k)) { delete MEM.ls[k]; sauve(); return; } return orm.call(this, k); };
  }
  // l'état de l'artefact (ses listes, ses réglages) : relu, puis gardé à chaque changement
  const enc = (o) => JSON.stringify(o, function (k, v) { const x = this[k]; if (x instanceof Date) return { __d: x.toISOString() }; if (x instanceof Set) return { __s: [...x] }; if (x instanceof Map) return { __m: [...x] }; return v; });
  const dec = (t) => JSON.parse(t, (k, v) => (v && typeof v === "object" ? ("__d" in v ? new Date(v.__d) : "__s" in v ? new Set(v.__s) : "__m" in v ? new Map(v.__m) : v) : v));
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
  function oeuvres() {
    if (OEV) return OEV; let L = [];
    if (API) { try { const x = new XMLHttpRequest(); x.open("GET", `${API}/creations`, false); x.send(); if (x.status === 200) L = (JSON.parse(x.responseText) || []).filter((c) => c && c.has_poster).slice(0, 12).map((c) => ({ id: c.id, t: c.title || "", tag: c.tagline || "", type: c.category || "", img: `${API}/creations/${c.id}/poster?w=480` })); } catch (_) { L = []; } }
    if (!L.length) L = [["Ton œuvre", "#b3262b"], ["Ta prochaine", "#2b4fa8"], ["Un carnet", "#c0622b"], ["Une série", "#0f7f86"]].map(([t, c], i) => ({ id: "n" + i, t, tag: "", type: "", img: "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 300'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${c}'/><stop offset='1' stop-color='#0a0a0c'/></linearGradient></defs><rect width='200' height='300' fill='url(#g)'/><text x='16' y='260' font-family='Arial' font-weight='700' font-size='20' fill='#f3e9d6'>${t}</text></svg>`) }));
    while (L.length < 4) L = L.concat(L); OEV = L; return L;
  }
  window.NXPONT = { dansStation, mode, charger, garder, visage, dire, api: API, etat, oeuvres };
  // dans la Station : pas de chrome d'essai (sélecteur de thème, décor, son, l'Équipe d'essai : la vraie Équipe est dans la Station)
  if (dansStation) {
    const css = document.createElement("style");
    css.textContent = `#thsw,#scene,.reibtn,.reib,.essai,#haut,.perfb,.perfm{display:none!important}html,body{background:transparent!important}body::before,body::after{display:none!important}`;
    document.head.append(css);
  }
})();
