// L'aperçu : la vraie Station (code du jour), avec une API d'exemple à la place du serveur.
(function () {
  const R = window.__R = new URL(".", document.baseURI).href, S = "https://station.essai";
  window.__NX_BACKEND = S; window.__NX_ROOT = R;
  // l'adresse : les pages de la Station changent ici, jamais dans la vraie barre ; recharger rouvre toujours l'artefact
  const H = window.history, O0 = location.origin + "/"; let V = new URL(O0);
  for (const k of ["pushState", "replaceState"]) { const f = H[k].bind(H); H[k] = (s, t, u) => { if (u !== undefined && u !== null) V = new URL(String(u), V); f({ ...(s || {}), __v: V.href }, ""); }; }
  window.addEventListener("popstate", (e) => { V = new URL(e.state?.__v || O0); }, true);
  const aller = (u) => { const x = new URL(String(u), V); if (/^(mailto|sms|tel):/.test(x.protocol)) location.href = x.href; else if (x.origin !== V.origin) window.open(x.href, "_blank"); else { H.pushState({}, "", x.href); window.dispatchEvent(new PopStateEvent("popstate", { state: H.state })); } };
  window.__L = { assign: aller, replace: (u) => (new URL(String(u), V).pathname === "/" ? location.reload() : aller(u)), reload: () => location.reload(), toString: () => V.href, get href() { return V.href; }, set href(u) { aller(u); } };
  for (const k of ["pathname", "search", "hash", "origin", "host", "hostname", "protocol", "port"]) Object.defineProperty(window.__L, k, { get: () => V[k], set: (x) => { if (k === "hash") H.pushState(H.state, "", x || V.pathname + V.search); } });
  window.__W = { location: window.__L, history: H, document, addEventListener: window.addEventListener.bind(window), removeEventListener: window.removeEventListener.bind(window) };
  const met = (o) => { try { for (const k in o) if (localStorage.getItem(k) === null) localStorage.setItem(k, o[k]); } catch (_) { /* rien */ } };
  met({ sx_token: "essai", sx_theme: "os-terres", sx_textscale_mobile: "xl", sx_tour_done: "1", sx_intro_off: "1", sx_eq_auto: "off", "nx-os-astuces": "1", "nx-bulle-mode": "messages",
    // un visiteur qui a déjà lu et aimé : les rangées du haut se voient remplies
    "sx_progress_d6feb459-4a35-4b8f-926b-16d0b30afe68": '{"chapter":1,"ratio":0.4}', "sx_progress_28d5fefc-58f0-4a61-8fc2-b022f6537689": '{"chapter":0,"ratio":0.7}', "sx_progress_a19096de-7bf8-4710-8ac6-93c586863754": '{"chapter":3,"ratio":0.2}', sx_recent: '["d6feb459-4a35-4b8f-926b-16d0b30afe68","28d5fefc-58f0-4a61-8fc2-b022f6537689","a19096de-7bf8-4710-8ac6-93c586863754"]', sx_favorites: '["f323f5f9-5b64-4659-9c1d-50bc92b29a4b","1d36d842-3b20-48fb-a204-bcabc40ee900"]', sx_wishlist: '["47d45577-c742-4f24-8275-ea0291c18cee"]' });
  try { sessionStorage.setItem("sx_entered", "1"); sessionStorage.setItem("nx-eq-hello", "1"); } catch (_) { /* rien */ }
  let B = {}, D = {}, fait = {}; const CLE = "nx_apercu_v2";
  try { fait = JSON.parse(localStorage.getItem(CLE) || "{}"); } catch (_) { /* rien */ }
  const garde = () => { try { localStorage.setItem(CLE, JSON.stringify(fait)); } catch (_) { /* trop gros : gardé pour cette visite */ } };
  const url64 = (s, t) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return URL.createObjectURL(new Blob([u], { type: t })); };
  const typ = (n) => ({ webp: "image/webp", png: "image/png", jpg: "image/jpeg", svg: "image/svg+xml", mp3: "audio/mpeg", woff2: "font/woff2" })[n.split(".").pop()] || "image/webp";
  let B2 = false, PRET; const PLUS = new Promise((r) => { PRET = r; });
  const vide = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", faits = {};
  const lien = (k) => faits[k] || (B[k] ? (faits[k] = Array.isArray(B[k]) ? URL.createObjectURL(B[k][0].slice(B[k][1], B[k][1] + B[k][2], typ(k))) : url64(B[k], typ(k))) : "");
  const GROS = new Set(window.__GROS || []), DP = window.__DP || {}, DL = {}; // les grands décors : huit paquets, chacun demandé seulement quand on montre l'une de ses images
  const vu = [], besoin = (n) => { if (DP[n] && DP[n] !== "vignettes" && !vu.includes(n)) { vu.unshift(n); vu.length = Math.min(vu.length, 3); try { localStorage.setItem("nx_decor", JSON.stringify(vu)); } catch (_) { /* rien */ } } return besoin0(n); }, besoin0 = (n) => (B[n] || B[(window.__SEC || {})[n]] ? Promise.resolve() : n in DP ? (DL[DP[n]] = DL[DP[n]] || paquet(DP[n]).catch(() => { delete DL[DP[n]]; })) : PLUS), besoins = (c) => Promise.all([...c.matchAll(/nxm:([\w.-]+)/g)].map((m) => besoin(m[1])));
  window.__M = (n) => (GROS.has(n) ? R + "m/" + n : lien(n) || (B2 && !(n in DP) ? vide : "nxm:" + n));
  window.__LIEN = lien; window.__FAITS = faits;
  window.__IM = (id, q) => lien(id + "/" + q + ".webp") || vide;
  // les images rangées à la racine du site (portraits…)
  const loin = /^\/(nexus-shop|marketplace|modules|demarrage|equipe|vitrine|alexandrie|essai)\//, O = location.origin + "/", court = (v) => (typeof v === "string" && v.startsWith(O) && !v.startsWith(R) ? v.slice(O.length - 1) : v), racine = (v) => { const c = court(v); return typeof c === "string" && loin.test(c) ? R + c.slice(1) : v; };
  const att = (n) => lien(n) || lien((window.__SEC || {})[n]) || vide;
  const im = (v0) => { const v = court(v0), m = typeof v === "string" && v.startsWith("/") && v.split("?")[0].slice(1); return (m && lien(m)) || (typeof v === "string" && v.startsWith(S) ? vide : v); };
  const P = HTMLImageElement.prototype, d = Object.getOwnPropertyDescriptor(P, "src"); Object.defineProperty(P, "src", { configurable: true, enumerable: true, get: d.get, set(v) { poseIm(this, v, (x) => d.set.call(this, x)); } });
  const APRES = new Set(window.__APRES || []); // les portraits arrivent juste après la page
  function poseIm(e, v, f) { const k0 = typeof v === "string" ? court(v) : "", k1 = typeof k0 === "string" && k0[0] === "/" ? k0.split("?")[0].slice(1) : ""; if (k1 && APRES.has(k1) && !lien(k1)) v = "nxm:" + k1; if (typeof v === "string" && v.startsWith("nxm:")) { e.__nxm = v; f(vide); besoin(v.slice(4)).then(() => { if (e.__nxm === v) f(att(v.slice(4))); }); } else { e.__nxm = 0; f(racine(im(v))); } }
  for (const [C, k] of [[HTMLIFrameElement, "src"], [HTMLScriptElement, "src"], [HTMLLinkElement, "href"]]) { const q = Object.getOwnPropertyDescriptor(C.prototype, k); Object.defineProperty(C.prototype, k, { configurable: true, enumerable: true, get: q.get, set(v) { q.set.call(this, racine(v)); } }); }
  const styl = (e) => { const c = e.getAttribute && e.getAttribute("style"); if (c && c.includes("nxm:")) besoins(c).then(() => { const z = e.getAttribute("style") || ""; if (z.includes("nxm:")) sa.call(e, "style", z.replace(/nxm:([\w.-]+)/g, (_, n) => att(n))); }); };
  const feuille = (e) => { if (e.textContent.includes("nxm:")) besoins(e.textContent).then(() => { if (e.textContent.includes("nxm:")) e.textContent = e.textContent.replace(/nxm:([\w.-]+)/g, (_, n) => att(n)); }); };
  new MutationObserver((L) => { for (const m of L) { if (m.type === "attributes") styl(m.target); else if (m.target.tagName === "STYLE") feuille(m.target); else for (const n of m.addedNodes) if (n.nodeType === 1) { styl(n); if (n.tagName === "STYLE") feuille(n); if (n.firstElementChild) n.querySelectorAll('[style*="nxm:"]').forEach(styl); } } }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["style"] });
  const sa = Element.prototype.setAttribute; Element.prototype.setAttribute = function (k, v) { const t = this.tagName; if (k === "src" && t === "IMG") return poseIm(this, v, (x) => sa.call(this, k, x)); return sa.call(this, k, k === "src" || k === "href" && t === "LINK" ? racine(v) : v); };
  const vrai = window.fetch.bind(window), rep = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { "Content-Type": "application/json" } });
  const themes = () => { const l = [...(D["/admin/themes"] || [])]; Object.values(fait.themes || {}).forEach((t) => { const i = l.findIndex((x) => x.key === t.key); if (i < 0) l.push(t); else l[i] = t; }); return l.filter((t) => !t._non); };
  const AF = {}; // les affiches composées ici : gardées le temps de la visite (trop lourdes pour le navigateur)
  const oeuvre = (o) => ({ ...o, ...((fait.oeuvres || {})[o.id] || {}), ...(AF[o.id] ? { affiche: AF[o.id].affiche, updated_at: AF[o.id].v, has_poster: true } : {}) });
  let D2; const TARD = (k) => /^\/admin\/vision|\/affiche$/.test(k); // de longues listes que l'accueil n'utilise pas
  function api(m, p, b) {
    if (m === "GET" && TARD(p) && !(p in D)) return (D2 = D2 || vrai(R + "donnees2.json").then((r) => r.json()).then((x) => { for (const k in x) if (!(k in D)) D[k] = x[k]; }).catch(() => { D2 = null; })).then(() => api2(m, p, b)); return api2(m, p, b); }
  function api2(m, p, b) {
    let x;
    const at = p.match(/^\/atelier\/(universes|items|tasks|links|records)(?:\/([^/]+))?$/), md = p.match(/^\/atelier\/modules-data\/(.+)$/);
    if (p === "/atelier/bootstrap" && m === "GET") return rep({ ...D[p], ...fait.atelier, config: { ...D[p].config, ...fait.config } });
    if (p === "/atelier/config") { if (m !== "GET") { fait.config = { ...fait.config, ...b }; garde(); } return rep({ ...D[p], ...fait.config }); }
    if (md) { fait.mod = fait.mod || {}; if (m !== "GET") { fait.mod[md[1]] = { data: b.data !== undefined ? b.data : b, le: new Date().toISOString() }; garde(); } return rep(fait.mod[md[1]] || { data: null }); }
    const rc = p.match(/^\/atelier\/records\/([^/]+)(?:\/([^/]+))?$/);
    if (rc && m !== "GET") { const A = fait.atelier = { ...fait.atelier }, l = A.records || []; if (m === "DELETE") { A.records = l.filter((z) => z.id !== rc[2]); garde(); return rep({ ok: true }); }
      const o = { ...(rc[2] ? l.find((z) => z.id === rc[2]) : { id: "r" + Date.now().toString(36) + l.length, rk: rc[1], created_at: new Date().toISOString() }), ...b }; A.records = rc[2] ? l.map((z) => (z.id === rc[2] ? o : z)) : [...l, o]; garde(); return rep(o); }
    if (at) { const k = at[1], A = fait.atelier = { ...fait.atelier }, l = A[k] || []; if (m === "GET") return rep(at[2] ? l.find((z) => z.id === at[2]) || {} : l);
      if (m === "DELETE") { A[k] = l.filter((z) => z.id !== at[2]); garde(); return rep({ ok: true }); }
      const o = { ...(at[2] ? l.find((z) => z.id === at[2]) : { id: "a" + Date.now().toString(36) + l.length, created_at: new Date().toISOString() }), ...b, updated_at: new Date().toISOString() };
      A[k] = at[2] ? l.map((z) => (z.id === at[2] ? o : z)) : [...l, o]; garde(); return rep(o); }
    if ((x = p.match(/^\/creations\/([^/]+)\/affiche$/))) { const id = x[1]; if (m === "GET") return rep(AF[id] ? { creation_id: id, v: AF[id].v, reglages: AF[id].reglages, sources: AF[id].sources } : D[p] || { creation_id: id, reglages: null, sources: [] });
      const v = new Date().toISOString(), affiche = { v, titre: "", fond: b.reglages?.fond || "", une: true, fond_im: false }; AF[id] = { v, affiche, reglages: b.reglages, sources: b.sources }; faits[id + "/poster.webp"] = b.poster; faits[id + "/une.webp"] = b.une; return rep({ ok: true, affiche, updated_at: v }); }
    if (m === "GET") {
      if (p === "/settings") return rep({ ...D[p], ...fait.settings });
      if (p === "/admin/themes") return rep(themes());
      if (p === "/themes") { const t = themes(); return rep({ ...D[p], themes: t.filter((y) => y.enabled !== false), hidden: t.filter((y) => y.enabled === false).map((y) => y.key) }); }
      if (p === "/creations") return rep(D[p].map(oeuvre));
      if ((x = p.match(/^\/creations\/([^/]+)$/)) && D[p]) return rep(oeuvre(D[p]));
      if (D[p] !== undefined) return rep(D[p]);
      return /^\/(creations|shop|atelier|comments|journal)/.test(p) ? rep([]) : rep({});
    }
    if (p === "/settings") { fait.settings = { ...fait.settings, ...b }; garde(); return rep({ ...D[p], ...fait.settings }); }
    if ((x = p.match(/^\/admin\/themes\/(.+)$/))) { const k = decodeURIComponent(x[1]), t = m === "DELETE" ? { key: k, _non: 1 } : { enabled: true, ...b, key: k }; fait.themes = { ...fait.themes, [k]: t }; garde(); return rep(t); }
    if ((x = p.match(/^\/creations\/([^/]+)(\/.*)?$/)) && m === "PUT" && !x[2]) { fait.oeuvres = { ...fait.oeuvres, [x[1]]: { ...((fait.oeuvres || {})[x[1]] || {}), ...b } }; garde(); return rep(oeuvre(D["/creations/" + x[1]] || {})); }
    return rep({ ok: true });
  }
  window.fetch = async (u, o) => {
    const q = typeof u === "string" || u instanceof URL ? null : u; let a = String(q?.url || u); const k = court(a); if (/^\/api\//.test(k)) a = S + k;
    if (a.startsWith("nxm:")) { await (a.slice(4) in DP ? besoin(a.slice(4)) : SONS.then(() => PLUS)); const l = lien(a.slice(4)); return l ? vrai(l) : rep({}, 404); }
    if (a.startsWith(S + "/api")) {
      const m = String(o?.method || q?.method || "GET").toUpperCase(), p = a.slice(S.length + 4).split("?")[0]; let b = {};
      // une image envoyée : réduite, gardée dans ce navigateur
      const im = m === "POST" && p === "/journal-files" && (o?.body?.get ? o.body : await q?.formData?.().catch(() => null))?.get?.("file");
      if (im) { try { const c = await createImageBitmap(im), z = Math.min(1, 1100 / Math.max(c.width, c.height)), k = Object.assign(document.createElement("canvas"), { width: Math.round(c.width * z), height: Math.round(c.height * z) }); k.getContext("2d").drawImage(c, 0, 0, k.width, k.height); return rep({ url: k.toDataURL("image/webp", 0.8) }); } catch (_) { return rep({ detail: "Image illisible" }, 400); } }
      if (m !== "GET") { try { b = JSON.parse(typeof o?.body === "string" ? o.body : q ? await q.text() : "{}"); } catch (_) { b = {}; } }
      return api(m, p, b);
    }
    const s = a.match(/\/sons\/([^?#]+)/); if (s) { await SONS; const l = lien("sons/" + s[1]); return l ? vrai(l) : rep({}, 404); }
    return vrai(q ? u : racine(a), o);
  };
  try { window.XMLHttpRequest = undefined; navigator.sendBeacon = () => true; } catch (_) { /* rien */ }
  // le style d'une autre page arrive avec elle, depuis un seul fichier
  // une page ouverte avant la fin du chargement attend ses morceaux, au lieu d'échouer et de recharger
  let PAGES, SON, SONS_; const SUITE = new Promise((r) => { PAGES = r; }), SONS = new Promise((r) => { SON = r; });
  let CSS2; const STYLES = new Promise((r) => { CSS2 = r; }); const pose = document.head.appendChild.bind(document.head);
  // un morceau de page qui ne vient pas est redemandé, cinq fois
  const script = (f, k = 0) => new Promise((r) => { const z = document.createElement("script"); z.src = R + f; z.onload = () => r(1); z.onerror = () => { z.remove(); if (k < 4) setTimeout(() => script(f, k + 1).then(r), 500 + k * 900); else r(0); }; document.body.append(z); });
  const CK = {}; // les gros morceaux, chacun demandé une seule fois
  document.head.appendChild = (n) => {
    if (n.tagName === "SCRIPT" && /\/static\/js\//.test(n.src)) { const c = (n.src.split("/static/js/")[1] || "").split(".")[0], f = (window.__CK || {})[c]; (window.__DEM = window.__DEM || []).push(c);
      const ok = () => setTimeout(() => n.onload && n.onload({ type: "load", target: n }));
      if (f) (CK[f] = CK[f] || script(f).then((v) => { if (!v) delete CK[f]; return v; })).then((v) => (v ? ok() : n.onerror && n.onerror({ type: "error", target: n }))); else SUITE.then(ok); return n; }
    const k = n.tagName === "LINK" && String(n.href).split("/static/css/")[1]; if (!k) return pose(n);
    STYLES.then((T) => { if (T[k]) { const e = document.createElement("style"); e.textContent = T[k].replace(/url\(M:([^)]+)\)/g, (_, x) => `url("${window.__M(x)}")`); pose(e); } setTimeout(() => n.onload && n.onload({ type: "load" })); }); return n; };
  const barre = document.getElementById("barre"); let eu = 0;
  // un fichier qui ne vient pas est redemandé, jusqu'à cinq fois ; rien reçu pendant douze secondes compte comme une panne (1er janv., « la station ne s'ouvre pas »)
  const montre = () => { barre.style.transform = `scaleX(${Math.min(1, eu / window.__POIDS)})`; window.__RECU = Date.now(); }, pause = (t) => new Promise((r) => setTimeout(r, t));
  const lit = async (f, n) => { for (let k = 0; ; k++) { let ici = 0, garde; const A = new AbortController(), veille = () => { clearTimeout(garde); garde = setTimeout(() => A.abort(), 12000); };
    try { veille(); const r = await vrai(R + f, { signal: A.signal, ...(k ? { cache: "reload" } : {}) }); if (!r.ok) throw new Error(f + " " + r.status); const l = r.body.getReader(), c = []; for (;;) { const { done, value } = await l.read(); if (done) break; veille(); c.push(value); if (n) { ici += value.length; eu += value.length; montre(); } } clearTimeout(garde); return new Blob(c); }
    catch (e) { clearTimeout(garde); eu -= ici; if (k >= 4) { if (n) window.__PANNE && window.__PANNE(String(e.message || e)); throw e; } await pause(500 + k * 900); } } };
  const texte = (f, n) => lit(f, n).then((b) => b.text());
  // un paquet d'images : un sommaire, puis les images bout à bout. Rien n'est lu avant qu'on la regarde, le téléphone garde sa mémoire
  const paquet = async (f, n) => { const b = await lit(f + ".bin", n), d = new DataView(await b.slice(0, 4).arrayBuffer()).getUint32(0, true), s = JSON.parse(await b.slice(4, 4 + d).text()); for (const k in s) B[k] = [b, 4 + d + s[k][0], s[k][1]]; };
  (async () => {
    // les lettrages : d'abord ceux du thème qu'on avait, les autres suivent
    const FAM = window.__FAM || {}; let mes = ["Cinzel", "Lexend", "Anton", "Bebas Neue", "Cormorant Garamond", "JetBrains Mono"]; try { mes = JSON.parse(localStorage.getItem("nx_polices")) || mes; } catch (_) { /* rien */ }
    const pol = Promise.all(mes.filter((f) => FAM[f]).map((f) => paquet(FAM[f]).catch(() => {})));
    setInterval(() => { try { const v = [...new Set([...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replace(/["']/g, "")))].filter((f) => FAM[f]); if (v.length) localStorage.setItem("nx_polices", JSON.stringify(v.slice(0, 12))); } catch (_) { /* rien */ } }, 6000);
    DL.vignettes = paquet("vignettes").catch(() => { delete DL.vignettes; }); let der = []; try { der = JSON.parse(localStorage.getItem("nx_decor") || "[]"); } catch (_) { /* rien */ }
    new Set(der.map((n) => DP[n]).filter((p) => p && p !== "vignettes")).forEach((p) => { DL[p] = paquet(p).catch(() => { delete DL[p]; }); });
    const [, j, c] = await Promise.all([paquet("images", 1), texte("donnees.json", 1), texte("station.css", 1), pol]);
    D = JSON.parse(j); Object.assign(D["/auth/me"].user.preferences, { sx_theme: localStorage.getItem("sx_theme") || "os-terres", sx_textscale_mobile: localStorage.getItem("sx_textscale_mobile") || "xl" });
// la feuille de style n'est écrite qu'une fois : ce qui arrive après se pose règle par règle (la réécrire faisait clignoter la page)
    const st = document.createElement("style"), POLI = []; st.textContent = c.replace(/@font-face\s*{[^}]*}/g, (f) => { if (/url\(M:/.test(f) && ![...f.matchAll(/url\(M:([^)]+)\)/g)].every((m) => B[m[1]])) { POLI.push(f); return ""; } return f; }).replace(/url\(M:([^)]+)\)/g, (_, n) => `url("${B[n] || GROS.has(n) ? window.__M(n) : vide + "#M:" + n}")`); document.head.append(st);
    PLUS.then(() => { const f = document.createElement("style"); f.textContent = POLI.join("").replace(/url\(M:([^)]+)\)/g, (_, n) => `url("${window.__M(n)}")`); document.head.append(f);
      const va = (L) => { for (const r of L) { if (r.cssRules?.length && !r.style) va(r.cssRules); else if (r.style && r.cssText.includes("#M:")) for (const p of [...r.style]) { const v = r.style.getPropertyValue(p); if (v.includes("#M:")) r.style.setProperty(p, v.replace(/url\("[^"]*#M:([^"]+)"\)/g, (_, n) => `url("${att(n)}")`), r.style.getPropertyPriority(p)); } } }; try { va(st.sheet.cssRules); } catch (_) { /* rien */ } });
    texte("suite.json").then((t) => CSS2(JSON.parse(t))).catch(() => CSS2({}));
    const js = {}, lance = (k) => { const z = document.createElement("script"); z.src = R + "station.js"; z.onload = () => js.onload(); z.onerror = () => { z.remove(); if (k < 4) setTimeout(lance, 700, k + 1); else window.__PANNE && window.__PANNE("station.js"); }; document.body.append(z); }; lance(0);
    // le fond passe avant tout le reste (1er janv., « le fond prend énormément de temps ») : les vignettes et le décor du thème d'abord, puis les autres pages, puis les images de ces pages, puis les sons
    js.onload = () => { setTimeout(() => { const la = () => Promise.all(Object.values(DL)), fini = Promise.race([la().then(() => pause(60)).then(la), pause(6000)]);
      fini.then(() => { script("suite.js").then(PAGES); return paquet("polices").catch(() => {}); }).then(() => paquet("images2").catch(() => {})).then(() => { B2 = true; PRET(); }).then(() => { SONS_ = paquet("sons").catch(() => {}); SONS_.then(SON); }); }, 120);
const p = document.getElementById("nx-pre"), t0 = Date.now(), la = setInterval(() => { if (!document.querySelector(".hero,[data-bloc]") && Date.now() - t0 < 6000) return; clearInterval(la); if (p) { p.style.opacity = 0; setTimeout(() => p.remove(), 450); } }, 60); };
  })();
  // L'interrupteur « Normal / 90 » (prototype seulement, 1er janv. 2027, Brichel) : deux accueils, chacun gardé et modifiable, et tous les effets d'un coup
  const QV = [["une", "La une qui déborde"], ["fonds", "Une image derrière trois rangées"], ["ombre", "Ombres de cellulo"], ["cadence", "Douze images par seconde"], ["carton", "Titre de chapitre, « À suivre »"], ["trame", "Le grain du décor"], ["+fireflies", "Lucioles"], ["+embers", "Braises"], ["+particles", "Poussière dans la lumière"]], ATT = { ombre: "cellulo", cadence: "oui", carton: "oui", trame: 1 };
  const Q = (fait.q90 = { on: false, non: {}, fx: {}, gs: "points", gf: 25, gt: 2, ...(fait.q90 || {}) }), HT = document.documentElement;
  if (Q.v !== 2) { Q.v = 2; delete Q.neuf90; if (Q.on) { Q.on = false; fait.themes = { ...fait.themes, accueil: Q.normal }; if (!Q.normal) delete fait.themes.accueil; } }
  const VIDE = { key: "accueil", enabled: true, public: true, rangees: null, blocs: null, sorties: null, page: null, mod: {}, hab: {}, style: null };
  const poseAtt = () => { window.__NXFX = Q.on ? Q.fx : {}; if (Q.on) for (const [k, v] of [["--grf", String(Q.gf / 100)], ["--grt", String(Q.gt)]]) if (HT.style.getPropertyValue(k) !== v) HT.style.setProperty(k, v); for (const k in ATT) { const v = Q.on && !Q.non[k] && (k !== "trame" || Q.gf) ? (k === "trame" ? Q.gs : ATT[k]) : null, a = "data-" + k; if (v) { if (HT.getAttribute(a) !== v) HT.setAttribute(a, v); } else if (Q.on && HT.hasAttribute(a)) HT.removeAttribute(a); } };
  const DES = ["d:ville", "d:formes", "d:ete"], habille = (d) => { let i = 0; const hab = { ...d.hab }, rg = (d.rangees || []).map((r) => { const { st, ...x } = r, k = "r:" + r.id, n = /^g_/.test(r.id) && DES[i++]; if (n && !Q.non.fonds) hab[k] = { fond: "image", fi: n, ...(hab[k]?.fond === "image" ? hab[k] : {}) }; else if (DES.includes(hab[k]?.fi)) { const { fond, fi, fv, ...h } = hab[k]; hab[k] = h; } return /nuit95|chapitre|ete/.test(st?.sc || "") ? x : r; });
    const mod = { ...d.mod }; if (!Q.non.une) mod.une = "deborde"; else if (mod.une === "deborde") delete mod.une; return { ...VIDE, ...d, hab, rangees: rg, page: (d.page || []).filter((k) => k !== "generique"), mod }; };
  const garde90 = () => { fait.themes = { ...fait.themes, accueil: window.__NXP.doc() || VIDE }; garde(); };
  const ancre = (f) => { const b = [...document.querySelectorAll("[data-bloc]")].find((e) => e.getBoundingClientRect().bottom > 160), k = b?.dataset.bloc, y = b?.getBoundingClientRect().top, haut = scrollY < 40; f(); const cale = () => { const e = k && document.querySelector(`[data-bloc="${CSS.escape(k)}"]`); if (e && !haut) scrollBy(0, e.getBoundingClientRect().top - y); }; requestAnimationFrame(() => requestAnimationFrame(cale)); setTimeout(cale, 260); };
  const bascule = (on) => { const P = window.__NXP; if (!P || on === Q.on) return; const go = () => ancre(() => { const d = P.doc() || VIDE; Q.on = on; if (on) { Q.normal = d; const v = P.vu(); P.poser(Q.neuf90 || (v.page.length ? habille({ ...d, page: v.page, rangees: v.rangees }) : d)); Q.attend = !Q.neuf90 && !v.page.length; } else { if (!Q.attend) Q.neuf90 = d; P.poser(Q.normal || VIDE); for (const k in ATT) HT.removeAttribute("data-" + k); } poseAtt(); P.poser(P.doc()); garde90(); dessine(); });
    go(); };
  const SW = document.createElement("div"); SW.id = "sw90"; SW.innerHTML = `<style>#sw90{position:fixed;z-index:4000;left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));font:600 15px/1 system-ui,sans-serif;color:#fff;transition:transform .25s,opacity .25s}#sw90 .b{display:flex;width:max-content;align-items:stretch;background:#0d0c14;border:1px solid rgba(255,255,255,.28);border-radius:4px;overflow:hidden;position:relative}#sw90 button{border:0;background:none;color:inherit;font:inherit;min-height:42px;padding:0 13px;cursor:pointer;opacity:.62}#sw90 button.on{opacity:1}#sw90 .l{position:absolute;left:0;bottom:0;height:3px;background:#ff5a73;transform-origin:0 50%;transition:transform .28s cubic-bezier(.3,.9,.3,1);width:1px}#sw90 .r{border-left:1px solid rgba(255,255,255,.2);padding:0 12px}#sw90 .p{display:none;margin-bottom:8px;padding:6px 14px;background:#0d0c14;border:1px solid rgba(255,255,255,.28);border-radius:4px;width:min(300px,calc(100vw - 24px));box-sizing:border-box;max-height:min(62vh,560px);overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin}#sw90 .t{display:flex;gap:22px}#sw90 .t button{padding:0;opacity:1;color:#ff8c9d}#sw90.ou .p{display:block}#sw90 label{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:42px;font-weight:500;line-height:1.25;cursor:pointer}#sw90 label+label{border-top:1px solid rgba(255,255,255,.1)}#sw90 .g{padding:0 0 10px 14px}#sw90 .g label{border:0}#sw90 .g .t button:not(.on){color:#fff;opacity:.6}#sw90 input[type=range]{width:150px;height:30px}#sw90 input[type=checkbox]{width:20px;height:20px;accent-color:#ff5a73;flex:none}html[data-compo=oui] #sw90{bottom:calc(72px + env(safe-area-inset-bottom,0px))}html[data-compo=panneau] #sw90,body.lecture #sw90{transform:translate3d(-130%,0,0);opacity:0;pointer-events:none}</style><div class="p" role="group" aria-label="Effets 90"></div><div class="b"><button type="button" data-testid="proto-normal">Normal</button><button type="button" data-testid="proto-90">90</button><button type="button" class="r" data-testid="proto-regler" aria-label="Choisir les effets">Régler</button><span class="l"></span></div>`;
  const dessine = () => { const [a, b, r] = SW.querySelectorAll(".b button"), c = Q.on ? b : a; a.classList.toggle("on", !Q.on); b.classList.toggle("on", Q.on); r.style.display = Q.on ? "" : "none"; if (!Q.on) SW.classList.remove("ou"); SW.querySelector(".l").style.transform = `translate3d(${c.offsetLeft}px,0,0) scaleX(${c.offsetWidth})`;
    SW.querySelector(".p").innerHTML = `<div class="t"><button type="button" data-testid="proto-tout">Tout activer</button><button type="button" data-testid="proto-rien">Tout couper</button></div>` + QV.map(([k, n]) => `<label>${n}<input type="checkbox" data-k="${k}" ${(k[0] === "+" ? Q.fx[k.slice(1)] : !Q.non[k]) ? "checked" : ""}></label>${k === "trame" && !Q.non.trame ? `<div class="g"><div class="t">${[["points", "Points"], ["film", "Pellicule"]].map(([x, l]) => `<button type="button" data-g="${x}" class="${Q.gs === x ? "on" : ""}">${l}</button>`).join("")}</div><label>Force<input type="range" min="0" max="100" value="${Q.gf}" data-r="gf"></label><label>Taille<input type="range" min="1" max="5" step="0.5" value="${Q.gt}" data-r="gt"></label></div>` : ""}`).join(""); };
  const refait = () => { poseAtt(); ancre(() => window.__NXP.poser(habille(window.__NXP.doc() || VIDE))); garde90(); };
  SW.addEventListener("click", (e) => { const t = e.target.closest("button"); if (!t) return; if (t.dataset.g) { Q.gs = t.dataset.g; poseAtt(); garde(); dessine(); } else if (t.classList.contains("r")) SW.classList.toggle("ou"); else if (/tout|rien/.test(t.dataset.testid)) { const on = t.dataset.testid === "proto-tout"; Q.non = on ? {} : Object.fromEntries(QV.filter(([k]) => k[0] !== "+").map(([k]) => [k, 1])); Q.fx = {}; refait(); dessine(); } else bascule(t.dataset.testid === "proto-90"); });
  SW.addEventListener("input", (e) => { const r = e.target.dataset.r; if (r) { Q[r] = +e.target.value; poseAtt(); } });
  SW.addEventListener("change", (e) => { if (e.target.dataset.r) { garde(); return; } const k = e.target.dataset.k, oui = e.target.checked; if (k[0] === "+") { if (oui) Q.fx[k.slice(1)] = 55; else delete Q.fx[k.slice(1)]; } else if (oui) delete Q.non[k]; else Q.non[k] = 1; refait(); if (k === "trame") dessine(); });
  document.addEventListener("pointerdown", (e) => { if (!SW.contains(e.target)) SW.classList.remove("ou"); }, true);
  new MutationObserver(() => Q.on && poseAtt()).observe(HT, { attributes: true, attributeFilter: Object.keys(ATT).map((k) => "data-" + k) });
  setInterval(() => { const P = window.__NXP; if (!P || !document.body) return; if (!SW.isConnected && document.querySelector(".hero,[data-bloc],main")) { document.body.append(SW); poseAtt(); dessine(); } if (Q.on && Q.attend && P.vu().page.length) { Q.attend = false; const v = P.vu(); P.poser(habille({ ...(P.doc() || VIDE), page: v.page, rangees: v.rangees })); garde90(); } }, 300);
})();
