// L'aperçu : la vraie Station (code du jour), avec une API d'exemple à la place du serveur.
(function () {
  const R = window.__R = new URL(".", document.baseURI).href, S = "https://station.essai";
  window.__NX_BACKEND = S; window.__NX_ROOT = R;
  const met = (o) => { try { for (const k in o) if (localStorage.getItem(k) === null) localStorage.setItem(k, o[k]); } catch (_) { /* rien */ } };
  met({ sx_token: "essai", sx_theme: "os-terres", sx_textscale_mobile: "xl", sx_tour_done: "1", sx_intro_off: "1", sx_eq_auto: "off", "nx-os-astuces": "1", "nx-bulle-mode": "messages",
    // un visiteur qui a déjà lu et aimé : les rangées du haut se voient remplies
    "sx_progress_d6feb459-4a35-4b8f-926b-16d0b30afe68": '{"chapter":1,"ratio":0.4}', "sx_progress_28d5fefc-58f0-4a61-8fc2-b022f6537689": '{"chapter":0,"ratio":0.7}', "sx_progress_a19096de-7bf8-4710-8ac6-93c586863754": '{"chapter":3,"ratio":0.2}', sx_recent: '["d6feb459-4a35-4b8f-926b-16d0b30afe68","28d5fefc-58f0-4a61-8fc2-b022f6537689","a19096de-7bf8-4710-8ac6-93c586863754"]', sx_favorites: '["f323f5f9-5b64-4659-9c1d-50bc92b29a4b","1d36d842-3b20-48fb-a204-bcabc40ee900"]', sx_wishlist: '["47d45577-c742-4f24-8275-ea0291c18cee"]' });
  try { sessionStorage.setItem("sx_entered", "1"); sessionStorage.setItem("nx-eq-hello", "1"); } catch (_) { /* rien */ }
  let B = {}, D = {}, fait = {}; const CLE = "nx_apercu_v2";
  try { fait = JSON.parse(localStorage.getItem(CLE) || "{}"); } catch (_) { /* rien */ }
  const garde = () => { try { localStorage.setItem(CLE, JSON.stringify(fait)); } catch (_) { /* trop gros : gardé pour cette visite */ } };
  const url64 = (s, t) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return URL.createObjectURL(new Blob([u], { type: t })); };
  const typ = (n) => ({ webp: "image/webp", png: "image/png", jpg: "image/jpeg", svg: "image/svg+xml", mp3: "audio/mpeg" })[n.split(".").pop()] || "image/webp";
  let B2 = false, PRET; const PLUS = new Promise((r) => { PRET = r; });
  const vide = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", faits = {};
  const lien = (k) => faits[k] || (B[k] ? (faits[k] = url64(B[k], typ(k))) : "");
  const GROS = new Set(window.__GROS || []);
  window.__M = (n) => (GROS.has(n) ? R + "m/" + n : lien(n) || (B2 ? vide : "nxm:" + n));
  window.__LIEN = lien; window.__FAITS = faits;
  window.__IM = (id, q) => lien(id + "/" + q + ".webp") || vide;
  // les images rangées à la racine du site (portraits…)
  const loin = /^\/(nexus-shop|marketplace|modules|demarrage|equipe|vitrine|alexandrie|essai)\//, O = location.origin + "/", court = (v) => (typeof v === "string" && v.startsWith(O) && !v.startsWith(R) ? v.slice(O.length - 1) : v), racine = (v) => { const c = court(v); return typeof c === "string" && loin.test(c) ? R + c.slice(1) : v; };
  const att = (n) => lien(n) || lien((window.__SEC || {})[n]) || vide;
  const im = (v0) => { const v = court(v0), m = typeof v === "string" && v.startsWith("/") && v.split("?")[0].slice(1); return (m && lien(m)) || (typeof v === "string" && v.startsWith(S) ? vide : v); };
  const P = HTMLImageElement.prototype, d = Object.getOwnPropertyDescriptor(P, "src"); Object.defineProperty(P, "src", { configurable: true, enumerable: true, get: d.get, set(v) { poseIm(this, v, (x) => d.set.call(this, x)); } });
  function poseIm(e, v, f) { if (typeof v === "string" && v.startsWith("nxm:")) { e.__nxm = v; f(vide); PLUS.then(() => { if (e.__nxm === v) f(att(v.slice(4))); }); } else { e.__nxm = 0; f(racine(im(v))); } }
  for (const [C, k] of [[HTMLIFrameElement, "src"], [HTMLScriptElement, "src"], [HTMLLinkElement, "href"]]) { const q = Object.getOwnPropertyDescriptor(C.prototype, k); Object.defineProperty(C.prototype, k, { configurable: true, enumerable: true, get: q.get, set(v) { q.set.call(this, racine(v)); } }); }
  const styl = (e) => { const c = e.getAttribute && e.getAttribute("style"); if (c && c.includes("nxm:")) PLUS.then(() => { const z = e.getAttribute("style") || ""; if (z.includes("nxm:")) sa.call(e, "style", z.replace(/nxm:([\w.-]+)/g, (_, n) => att(n))); }); };
  const feuille = (e) => { if (e.textContent.includes("nxm:")) PLUS.then(() => { if (e.textContent.includes("nxm:")) e.textContent = e.textContent.replace(/nxm:([\w.-]+)/g, (_, n) => att(n)); }); };
  new MutationObserver((L) => { for (const m of L) { if (m.type === "attributes") styl(m.target); else if (m.target.tagName === "STYLE") feuille(m.target); else for (const n of m.addedNodes) if (n.nodeType === 1) { styl(n); if (n.tagName === "STYLE") feuille(n); if (n.firstElementChild) n.querySelectorAll('[style*="nxm:"]').forEach(styl); } } }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["style"] });
  const sa = Element.prototype.setAttribute; Element.prototype.setAttribute = function (k, v) { const t = this.tagName; if (k === "src" && t === "IMG") return poseIm(this, v, (x) => sa.call(this, k, x)); return sa.call(this, k, k === "src" || k === "href" && t === "LINK" ? racine(v) : v); };
  const vrai = window.fetch.bind(window), rep = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { "Content-Type": "application/json" } });
  const themes = () => { const l = [...(D["/admin/themes"] || [])]; Object.values(fait.themes || {}).forEach((t) => { const i = l.findIndex((x) => x.key === t.key); if (i < 0) l.push(t); else l[i] = t; }); return l.filter((t) => !t._non); };
  const AF = {}; // les affiches composées ici : gardées le temps de la visite (trop lourdes pour le navigateur)
  const oeuvre = (o) => ({ ...o, ...((fait.oeuvres || {})[o.id] || {}), ...(AF[o.id] ? { affiche: AF[o.id].affiche, updated_at: AF[o.id].v, has_poster: true } : {}) });
  function api(m, p, b) {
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
    if (a.startsWith("nxm:")) { await SONS; await PLUS; const l = lien(a.slice(4)); return l ? vrai(l) : rep({}, 404); }
    if (a.startsWith(S + "/api")) {
      const m = String(o?.method || q?.method || "GET").toUpperCase(), p = a.slice(S.length + 4).split("?")[0]; let b = {};
      if (m !== "GET") { try { b = JSON.parse(typeof o?.body === "string" ? o.body : q ? await q.text() : "{}"); } catch (_) { b = {}; } }
      return api(m, p, b);
    }
    const s = a.match(/\/sons\/([^?#]+)/); if (s) { await SONS; const l = lien("sons/" + s[1]); return l ? vrai(l) : rep({}, 404); }
    return vrai(q ? u : racine(a), o);
  };
  try { window.XMLHttpRequest = undefined; navigator.sendBeacon = () => true; } catch (_) { /* rien */ }
  // le style d'une autre page arrive avec elle, depuis un seul fichier
  let CSS2 = {}; const pose = document.head.appendChild.bind(document.head);
  document.head.appendChild = (n) => { const k = n.tagName === "LINK" && String(n.href).split("/static/css/")[1]; if (!k || !CSS2[k]) return pose(n); const e = document.createElement("style"); e.textContent = CSS2[k].replace(/url\(M:([^)]+)\)/g, (_, x) => `url("${window.__M(x)}")`); pose(e); setTimeout(() => n.onload && n.onload({ type: "load" })); return n; };
  const barre = document.getElementById("barre"); let eu = 0;
  const lit = async (f, n) => { const r = await vrai(R + f), l = r.body.getReader(), c = []; for (;;) { const { done, value } = await l.read(); if (done) break; c.push(value); eu += value.length; if (n) barre.style.transform = `scaleX(${Math.min(1, eu / window.__POIDS)})`; } return new Blob(c).text(); };
  let SONS = new Promise(() => {});
  (async () => {
    const [i, j, c] = await Promise.all([lit("images.json", 1), lit("donnees.json", 1), lit("station.css", 1)]);
    B = JSON.parse(i); D = JSON.parse(j); Object.assign(D["/auth/me"].user.preferences, { sx_theme: localStorage.getItem("sx_theme") || "os-terres", sx_textscale_mobile: localStorage.getItem("sx_textscale_mobile") || "xl" });
    const st = document.createElement("style"); const mise = () => { st.textContent = c.replace(/url\(M:([^)]+)\)/g, (_, n) => `url("${B[n] || GROS.has(n) ? window.__M(n) : vide}")`); }; mise(); document.head.append(st); if (/url\(M:/.test(c)) PLUS.then(mise);
    try { history.replaceState(null, "", "/"); } catch (_) { /* rien */ }
    const js = document.createElement("script"); js.src = R + "station.js"; document.body.append(js);
    js.onload = () => { const z = document.createElement("script"); z.src = R + "suite.js"; lit("images2.json").then((t) => { Object.assign(B, JSON.parse(t)); }).catch(() => {}).then(() => { B2 = true; PRET(); document.body.append(z); }); lit("suite.json").then((t) => { CSS2 = JSON.parse(t); }).catch(() => {}); SONS = lit("sons.json").then((t) => { Object.assign(B, JSON.parse(t)); }).catch(() => {}); setTimeout(() => { const p = document.getElementById("nx-pre"); if (p) { p.style.opacity = 0; setTimeout(() => p.remove(), 500); } }, 1800); };
  })();
})();
