/* L'Équipe Nexus pour les pages hors de l'application (Nexus Shop, Marketplace) : le même dialogue que dans la Station,
   sans IA, avec le même visage vivant (respire, cligne, regarde de côté, bouge les lèvres et la tête).
   Un script : { start(ctx) → id, nodes: { id: { say, expr?, choices?: [{ me, go, if?, act? }], next?, act? } } } */
(function () {
  "use strict";
  if (window.NXEq) return;
  var BASE = window.NX_EQ_BASE || "../";
  var EQ = {
    sayuri: { nom: "Sayuri Kurogane", role: "La Sentinelle", c: "#c0392b" },
    rei: { nom: "Rei Kurogane", role: "L'ingénieure de bord", c: "#2bb3a3" },
    elise: { nom: "Élise Maren", role: "La chercheuse", c: "#e2574c" },
    ines: { nom: "Inès Kjoran", role: "La guide du Marketplace", c: "#e8892f" },
    mina: { nom: "Mina Akami", role: "La guide", c: "#5aa83a" },
    punk: { nom: "Punk", role: "Le robot de Sayuri : coursier et vigie", c: "#8fa3b8" },
    // les Effaceurs du Black Gate (mêmes clés que la Station, src/data/equipe/index.js)
    sans_signature: { nom: "Blanc-Seing", role: "La Première du Black Gate", c: "#f2f2f2", mono: "n10" },
    collectionneuse: { nom: "Vesper", role: "Effaceuse · la Collectionneuse", c: "#d8d8d8", mono: "n02" },
    archiviste: { nom: "Nemor", role: "Effaceur · l'Archiviste", c: "#bdbdbd", mono: "n08" },
    chapeau: { nom: "Lazare", role: "Effaceur · l'ancienne Sentinelle", c: "#9e9e9e", mono: "n07" },
    relieur: { nom: "Silence", role: "Effaceur · le Relieur", c: "#cfcfcf", mono: "n05" },
    sans_couleur: { nom: "Petit-Gris", role: "Le premier à revenir", c: "#c9c9c9", mono: "n12" },
  };
  // couper les Effaceurs (Paramètres › Équipe) : « off » = jamais, « sans_visage » = le logo du Black Gate à la place
  var effReglage = function () { try { return localStorage.getItem("sx_incursions") || "on"; } catch (e) { return "on"; } };
  var BG_LOGO = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#050505"/><path d="M16 56V22a16 16 0 0 1 32 0v34z" fill="#000" stroke="#e8e8e8" stroke-width="2"/><rect x="31" y="14" width="2" height="42" fill="#e8e8e8"/><rect x="9" y="37" width="46" height="3" fill="#e8e8e8"/><rect x="12" y="56" width="40" height="2" fill="#e8e8e8"/></svg>');
  var HUM = ["neutre", "sourire", "heureuse", "serieuse", "inquiete", "surprise", "rougit"];
  var DEF = { sayuri: "neutre", rei: "sourire", elise: "sourire", ines: "sourire", mina: "sourire", punk: "neutre" };
  var calm = function () { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  function face(who, e, v) { if (EQ[who] && EQ[who].mono) { if (effReglage() === "sans_visage") return BG_LOGO; var km = "portraits/mono/" + EQ[who].mono + ".webp"; return (window.__NX_FACES && window.__NX_FACES[km]) || BASE + km; } if (who === "punk") { var kp = "portraits/mono/r-default.webp"; return (window.__NX_FACES && window.__NX_FACES[kp]) || BASE + kp; } var k = "portraits/equipe/" + who + "/" + (HUM.indexOf(e) >= 0 ? e : "neutre") + (v || "") + ".png"; return (window.__NX_FACES && window.__NX_FACES[k]) || BASE + k; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function rich(t) { var x = String(t); if ((x.match(/\*/g) || []).length % 2) x += "*"; return esc(x).replace(/\*([^*]*)\*/g, function (_, g) { return g ? '<em class="nxq-act">' + g + "</em>" : ""; }); }
  // tu ou vous (⟨tu¦vous⟩) : selon la préférence enregistrée, sinon l'habitude de chacune
  var DEF_ADR = { sayuri: "tu", rei: "tu", elise: "tu", ines: "vous", mina: "vous" };
  // la voix (comme dans la Station) : un petit son doux toutes les trois lettres, jamais dans les gestes ; « sx_voix » = 0 la coupe
  var VX = { sans_signature: [147, "sine", 700], collectionneuse: [165, "sine", 700], archiviste: [110, "square", 600], chapeau: [98, "square", 520], relieur: [123, "square", 560], sans_couleur: [196, "triangle", 900], sayuri: [196, "sine", 900], rei: [330, "triangle", 1500], elise: [262, "sine", 1200], ines: [247, "triangle", 1100], mina: [294, "sine", 1700], punk: [880, "square", 2600] }, AC = null, lastV = 0;
  function voix(who, ch) {
    try {
      var lv = localStorage.getItem("sx_voix"); lv = lv == null ? 1 : +lv; if (!lv) return;
      var now = Date.now(); if (now - lastV < 55) return; lastV = now;
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume();
      var v = VX[who] || VX.ines, voy = /[aeiouyàâéèêëîïôöùûü]/i.test(ch), t0 = AC.currentTime;
      var o = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter();
      o.type = v[1]; o.frequency.value = v[0] * (voy ? 1.12 : 1) * (1 + (Math.random() - 0.5) * 0.05); f.type = "lowpass"; f.frequency.value = v[2];
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.045 * lv, t0 + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t0 + (voy ? 0.055 : 0.035));
      o.connect(f); f.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + 0.08);
    } catch (e) { /* sans son */ }
  }
  function genre(t) { var s = String(t); if (s.indexOf("·") < 0 && s.indexOf("⟪") < 0) return s; var civ; try { var mm = JSON.parse(localStorage.getItem("sx_eq_mem") || "{}"); civ = mm.gen || mm.civ; } catch (e) { civ = null; } var i = civ === "M" ? 0 : civ === "F" ? 1 : -1; var IR = { "léger·e": ["léger", "légère"], "léger·es": ["légers", "légères"] };
  return s.replace(/⟪([^¦⟫]*)¦([^¦⟫]*)(?:¦([^⟫]*))?⟫/g, function (_, a, b, c) { return i === 0 ? a : i === 1 ? b : c != null ? c : a + "/" + b; }).replace(/([a-zàâäéèêëîïôöûüç]+)·(e|es)\b/gi, function (w, r, e) { if (i < 0) return w; var ir = IR[w.toLowerCase()]; if (ir) return w[0] === w[0].toUpperCase() ? ir[i][0].toUpperCase() + ir[i].slice(1) : ir[i]; return i === 0 ? r + (e === "es" ? "s" : "") : r + e; }); }
function adapt(t, who) { if (!t) return t; t = genre(t); if (String(t).indexOf("⟨") < 0) return t; var a; try { a = (JSON.parse(localStorage.getItem("sx_eq_mem") || "{}").adr || {})[who]; } catch (e) { a = null; } var tu = (a || DEF_ADR[who] || "tu") === "tu"; return String(t).replace(/⟨([^¦⟩]*)¦([^⟩]*)⟩/g, function (_, x, y) { return tu ? x : y; }); }
  var pick = function (v, ctx) { var x = typeof v === "function" ? v(ctx) : v; return Array.isArray(x) ? x[Math.floor(Math.random() * x.length)] : x || ""; };
  var fn = function (v, ctx) { return typeof v === "function" ? v(ctx) : v; };

  var CSS = '\
.nxq-b{background:linear-gradient(180deg,color-mix(in srgb,var(--nxq-t) 12%,var(--nxq-bg,#121419)) 0%,color-mix(in srgb,var(--nxq-t) 5%,var(--nxq-bg,#121419)) 100%)!important;border-color:color-mix(in srgb,var(--nxq-t) 55%,transparent)!important;box-shadow:0 18px 44px rgba(0,0,0,.35),0 0 28px color-mix(in srgb,var(--nxq-t) 18%,transparent)!important}\
.nxq-b.ennemi{background:#070707!important;color:#e6e6e6;border-color:rgba(255,255,255,.18)!important;rotate:-.8deg;box-shadow:0 0 0 1px rgba(255,255,255,.06),0 0 90px 30px rgba(0,0,0,.6)!important}.nxq-b.ennemi .nxq-f img{filter:grayscale(1) contrast(1.2);image-rendering:pixelated}.nxq-b.ennemi .nxq-id b{letter-spacing:.14em;text-transform:uppercase}\
.nxq-b::before{height:3px!important;background:linear-gradient(90deg,var(--nxq-c) 0 22%,var(--nxq-t) 22% 100%)!important}\
.nxq-h{background:linear-gradient(90deg,color-mix(in srgb,var(--nxq-t) 22%,transparent),transparent 85%);border-bottom-color:color-mix(in srgb,var(--nxq-t) 30%,transparent)!important}\
.nxq-id small{color:color-mix(in srgb,var(--nxq-t) 60%,currentColor);opacity:1!important}\
.nxq-ch{border-top:1px solid color-mix(in srgb,var(--nxq-t) 16%,transparent)}\
.nxq-ch button{border:1px solid color-mix(in srgb,var(--nxq-t) 18%,transparent)!important;background:color-mix(in srgb,var(--nxq-t) 5%,transparent)!important}\
.nxq-ch button:hover,.nxq-ch button:focus-visible{border-color:var(--nxq-t)!important;background:color-mix(in srgb,var(--nxq-t) 16%,transparent)!important}\
.nxq-x{color:var(--nxq-t)!important;opacity:1!important}\
.nxq-btn,.nxq-f{background:repeating-linear-gradient(0deg,rgba(255,255,255,.045) 0 1px,transparent 1px 3px),radial-gradient(70% 55% at 50% 30%,color-mix(in srgb,var(--nxq-t) 70%,#fff 10%) 0%,transparent 70%),linear-gradient(180deg,color-mix(in srgb,var(--nxq-t) 45%,var(--nxq-bg,#101218)) 0%,color-mix(in srgb,var(--nxq-t) 30%,var(--nxq-bg,#101218)) 62%,color-mix(in srgb,var(--nxq-t) 10%,var(--nxq-bg,#101218)) 100%)!important}\
.nxq{--nxq-t:var(--nxq-acc,var(--nxq-c));position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(var(--nxq-b,18px) + env(safe-area-inset-bottom,0px));z-index:2400;display:flex;flex-direction:column;align-items:flex-end;gap:10px;pointer-events:none;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}\
.nxq>*{pointer-events:auto}\
.nxq-btn{position:relative;width:62px;height:62px;padding:0;border:2px solid var(--nxq-t);background:color-mix(in srgb,var(--nxq-t) 16%,var(--nxq-bg,#1a1c22));cursor:pointer;box-shadow:0 8px 22px rgba(0,0,0,.35);overflow:hidden;clip-path:polygon(9px 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%,0 9px);transition:transform .2s}\
.nxq-btn:hover{transform:translateY(-2px)}\
.nxq-dot{display:none}\
.nxq-v{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 17%;image-rendering:pixelated}\
.nxq-b{position:relative;box-sizing:border-box;display:flex;flex-direction:column;width:min(380px,calc(100vw - 24px));max-height:min(54vh,470px);background:var(--nxq-bg,#121419);color:var(--nxq-ink,#eee);border:1px solid color-mix(in srgb,var(--nxq-t) 42%,rgba(127,127,127,.3));box-shadow:0 18px 44px rgba(0,0,0,.4);clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px);font-size:14px;animation:nxqin .25s ease-out;text-align:left}\
@keyframes nxqin{from{opacity:0;transform:translateY(10px)}}\
.nxq-b::before{content:"";position:absolute;left:0;right:0;top:0;height:2px;background:var(--nxq-c);opacity:.85}\
.nxq-h{display:flex;align-items:center;gap:10px;padding:10px 12px 8px;border-bottom:1px solid color-mix(in srgb,var(--nxq-t) 18%,transparent)}\
.nxq-f{width:58px;height:58px;flex:none;overflow:hidden;background:color-mix(in srgb,var(--nxq-t) 16%,var(--nxq-bg,#1a1c22));clip-path:polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)}\
.nxq-id{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}.nxq-id b{font-size:14.5px;font-weight:600}\
.nxq-id small{font-size:9px;letter-spacing:.16em;opacity:.7;white-space:normal;line-height:1.5;text-transform:uppercase}.nxq-chut.off{opacity:1!important}.nxq-sys{margin:2px 0;align-self:center;font:500 9px/1.4 ui-monospace,monospace;letter-spacing:.18em;text-transform:uppercase;opacity:.65;text-align:center}.nxq-id small i{font-style:normal;color:var(--nxq-c);opacity:1}\
.nxq-x{flex:none;width:28px;height:28px;display:grid;place-items:center;background:none;border:0;color:inherit;opacity:.65;cursor:pointer;font-size:14px}\
.nxq-log{flex:1;min-height:0;overflow:auto;padding:12px 14px 6px;display:flex;flex-direction:column;gap:8px;overscroll-behavior:contain}\
.nxq-say{margin:0;line-height:1.55;font-size:14.5px;white-space:pre-line}\
.nxq-lienT{position:fixed;left:50%;top:calc(14px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:2147483000;display:flex;align-items:center;gap:10px;padding:7px 14px 7px 7px;background:#0b0d12f2;border:1px solid #3ddc8488;color:#e8eef5;font:600 13.5px system-ui,sans-serif;box-shadow:0 10px 30px #0008;transition:opacity .4s,transform .4s;animation:nxqLien .3s ease-out}\
.nxq-lienT.froid{border-color:#e2574c88}.nxq-lienT.off{opacity:0;transform:translate(-50%,-8px)}.nxq-lienT img{width:28px;height:28px;object-fit:cover;object-position:50% 14%;image-rendering:pixelated}\
@keyframes nxqLien{from{opacity:0;transform:translate(-50%,-10px)}}\
.nxq-me{align-self:flex-end;max-width:88%;margin:0;padding:6px 10px;line-height:1.45;font-size:13.5px;border:1px solid color-mix(in srgb,var(--nxq-t) 30%,transparent);background:color-mix(in srgb,var(--nxq-t) 8%,transparent)}\
.nxq-who{display:block;font-size:8.5px;letter-spacing:.2em;margin-bottom:2px}\
.nxq-f{animation:nxqfin .3s ease-out}@keyframes nxqfin{from{opacity:0;transform:translateX(-8px)}}\
.nxq-me span{display:block;font-size:8.5px;letter-spacing:.2em;color:var(--nxq-t);margin-bottom:2px}\
.nxq-log .old{opacity:.5;font-size:13px}\
.nxq-act{font-style:italic;color:var(--nxq-t)}\
.nxq-car{display:inline-block;width:7px;height:1em;margin-left:2px;vertical-align:-2px;background:var(--nxq-t);animation:nxqcar .8s steps(1) infinite}@keyframes nxqcar{50%{opacity:0}}\
.nxq-wait{display:block;height:2px;width:0;margin-top:8px;background:var(--nxq-t);opacity:.55;animation:nxqwait 2s linear forwards}@keyframes nxqwait{to{width:100%}}\
.nxq-ch{display:flex;flex-direction:column;gap:4px;padding:6px 10px 10px;flex:none;max-height:42%;overflow:auto}.nxq-log{min-height:4.8em}\
.nxq-ctl{display:flex;align-items:center;gap:4px}.nxq-ctl button{width:32px!important;height:26px;display:flex!important;align-items:center!important;justify-content:center!important;padding:0!important;color:var(--nxq-t)!important}.nxq-ctl button:disabled{opacity:.3;cursor:default}.nxq-ctl span{font-size:8.5px;letter-spacing:.2em;opacity:.7;margin-left:6px}\
.nxq-ch button{display:flex;align-items:baseline;gap:8px;width:100%;padding:8px 10px;text-align:left;background:none;border:1px solid transparent;color:inherit;font:inherit;font-size:13.5px;line-height:1.35;cursor:pointer}\
.nxq-ch button span{color:var(--nxq-t);flex:none}\
.nxq-ch button:hover,.nxq-ch button:focus-visible{border-color:color-mix(in srgb,var(--nxq-t) 45%,transparent);background:color-mix(in srgb,var(--nxq-t) 9%,transparent)}\
.nxq.left{right:auto;left:max(16px,env(safe-area-inset-left,0px));align-items:flex-start}\
@media (max-width:760px){.nxq-b{max-height:62vh}.nxq-log .old{display:none}.nxq-log .old:last-of-type{display:block}.nxq.left{left:12px;right:auto}.nxq{right:12px;bottom:calc(var(--nxq-bm,84px) + env(safe-area-inset-bottom,0px))}.nxq-b{width:calc(100vw - 24px)}}\
@media (prefers-reduced-motion:reduce){.nxq-v,.nxq-car{animation:none!important}}';
  function style() { if (document.getElementById("nxq-css")) return; var s = document.createElement("style"); s.id = "nxq-css"; s.textContent = CSS; document.head.appendChild(s); }


  // ---- mémoire partagée avec la Station (même clé) : conversations, secrets vus, derniers events ----
  var MEMK = "sx_eq_mem";
  function mem() { try { var m = JSON.parse(localStorage.getItem(MEMK) || "{}"); m.talks = m.talks || {}; m.seen = m.seen || {}; m.ev = m.ev || []; return m; } catch (e) { return { talks: {}, seen: {}, ev: [] }; } }
  function saveMem(m) { try { localStorage.setItem(MEMK, JSON.stringify(m)); } catch (e) { /* rien */ } }
  // les liens qui bougent (même mémoire que la Station, src/lib/affinite.js) : une réponse peut plaire ou déplaire ; une notification le dit
  function affecter(map) { if (!map) return; var m = mem(); m.aff = m.aff || {}; m.froid = m.froid || {};
    Object.keys(map).forEach(function (w) { var d = map[w]; if (!d) return; m.aff[w] = Math.max(-10, Math.min(20, (m.aff[w] || 0) + d)); if (d < 0) m.froid[w] = Date.now(); else delete m.froid[w];
      try { style(); var t = document.createElement("div"); t.className = "nxq-lienT" + (d < 0 ? " froid" : ""); var nm = (EQ[w] ? EQ[w].nom : w).split(/[ ·]/)[0];
        t.innerHTML = '<img src="' + face(w, d < 0 ? "serieuse" : "sourire") + '" alt=""><span>' + esc(nm) + (d < 0 ? " n'a pas aimé ça." : " a apprécié.") + "</span>"; document.body.appendChild(t);
        setTimeout(function () { t.classList.add("off"); }, 2800); setTimeout(function () { t.remove(); }, 3300); } catch (e) { /* rien */ } });
    saveMem(m); }
  function froide(w) { var f = (mem().froid || {})[w]; return !!f && Date.now() - f < 2 * 864e5; }
  function envoyerRetour(k) { try { fetch((window.NX_API || "/api") + "/equipe/retour", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ k: k }) }).catch(function () {}); } catch (e) { /* rien */ } }
  function markSeen(id) { var m = mem(); m.seen[id] = new Date().toISOString().slice(0, 10); saveMem(m); }
  function merge(base, extra, prefix, ctx) {
    var nodes = {};
    Object.keys(base.nodes).forEach(function (k) { nodes[k] = Object.assign({}, base.nodes[k], { _k: base.id ? base.id + "." + k : "" }); });
    var fix = function (go) { return go === "@start" ? base.start(ctx) : go == null ? go : prefix + go; };
    var fixFn = function (go) { return typeof go === "function" ? function (c) { return fix(go(c)); } : fix(go); };
    Object.keys(extra.nodes).forEach(function (k) {
      var n = extra.nodes[k];
      nodes[prefix + k] = Object.assign({}, n, { _k: prefix.replace(/_+$/, "") + "." + k, next: n.next !== undefined ? fixFn(n.next) : undefined,
        choices: n.choices ? n.choices.map(function (c) { return Object.assign({}, c, { go: fixFn(c.go) }); }) : undefined });
    });
    return Object.assign({}, base, { nodes: nodes });
  }
  function compose(who, base, ctx, place, creator) {
    if (window.NXEQ_APP) base = window.NXEQ_APP.ajouterAppels(who, base, !!creator); // les appels : « J'ai une question… »
    var H = window.NXEQ_HIST || { secrets: [], events: [] };
    var m0 = mem(); var before = { last: (m0.last || {})[who] || 0, talks: (m0.talks || {})[who] || 0 };
    var m = mem(); var now = Date.now(); m.last = m.last || {}; if (!(now - (m.last[who] || 0) < 5000)) m.talks[who] = (m.talks[who] || 0) + 1; m.last[who] = now; saveMem(m);
    // trop tôt pour parler d'elle (même règle que la Station, data/equipe/reticence.js)
    var RET = { elise: [1, "sourire", "*Elle sourit, doucement.* Ce sont de longues histoires, et on se connaît à peine. Prends un thé avec moi d'abord, un de ces jours. Après, je te raconterai."] }[who];
    if (RET && base.nodes && base.nodes.perso && lien(who).n < RET[0]) { var st0 = base.start(ctx); var nn = {}; for (var k in base.nodes) nn[k] = base.nodes[k]; nn.perso = Object.assign({}, base.nodes.perso, { choices: [{ me: "Et toi, au fond ?", go: "perso_non" }, { me: "C'est beau. Merci.", go: "menu" }] }); nn.perso_non = { expr: RET[1], say: RET[2], choices: [{ me: "D'accord. Une autre fois.", go: st0 }] }; /* ce qu'elle fait, elle le dit toujours */ base = { start: base.start, nodes: nn, id: base.id }; }
    // le lien a passé un niveau : sa scène d'abord (même règle que la Station : src/data/equipe/liens.js)
    var LN = lien(who), vuL = (m.lienVu || {})[who] || 0, SL = window.NXEQ_LIENS && window.NXEQ_LIENS[who] && window.NXEQ_LIENS[who][vuL + 1];
    if (LN.n > vuL && SL) { var lv = vuL + 1; m.lienVu = m.lienVu || {}; m.lienVu[who] = lv; saveMem(m); var st1 = base.start(ctx), nl = {};
      for (var k2 in base.nodes) nl[k2] = base.nodes[k2];
      SL.forEach(function (n, i) { nl["lien_" + i] = { expr: n.expr, say: (i ? "" : "◆ Lien : " + NIV[lv][1] + "\n") + n.say, next: i < SL.length - 1 ? "lien_" + (i + 1) : st1 }; });
      return { start: function () { return "lien_0"; }, nodes: nl, id: base.id }; }
    var due = (H.secrets || []).filter(function (x) { return x.who === who && !m.seen[x.id] && (!x.createur || creator) && x.need(m, ctx); })[0];
    if (due) {
      var extra = { nodes: Object.assign({ hook: { who: who, expr: due.hookExpr || "neutre", say: due.hook, choices: [{ me: due.oui || "Oui. Je t'écoute.", act: "seen:" + due.id, go: due.start }, { me: "Plus tard.", go: "@start" }] } }, due.nodes) };
      var s = merge(base, extra, "sec_" + due.id + "_", ctx); s.start = function () { return "sec_" + due.id + "_hook"; }; return s;
    }
    // les Effaceurs : jamais si on les a coupés, et rares (une fois par semaine au plus, ici)
    var effOk = effReglage() !== "off" && !(m.effVu && Date.now() - m.effVu < 7 * 864e5);
    var pool = (H.events || []).filter(function (e) { return e.host === who && e.where.indexOf(place) >= 0 && (!e.createur || creator) && (!e.visiteur || !creator) && (!e.if || e.if(ctx)) && (!e.ton || effOk) && m.ev.indexOf(e.id) < 0; });
    if (pool.length && Math.random() < 0.22) {
      var e = pool[Math.floor(Math.random() * pool.length)]; var mm = mem(); mm.ev = [e.id].concat(mm.ev).slice(0, 6); if (e.ton) mm.effVu = Date.now(); saveMem(mm);
      var s2 = merge(base, e, "ev_" + e.id + "_", ctx); s2.start = function () { return "ev_" + e.id + "_" + (e.start || "a"); }; return s2;
    }
    return withAccueil(who, merge(base, { nodes: {} }, "x_", ctx), ctx, before);
  }
  // l'accueil : selon l'absence, la date, le jour ; parfois « ça va ? » (source : src/data/equipe/accueil.js)
  var EXPR_R = { bien: "sourire", bof: "inquiete", fatigue: "inquiete", passer: "neutre", pique: "serieuse" };
  var FROID = { elise: ["*Un sourire poli, un peu court.* Bonjour. Je t'écoute.", "Ah, bonjour. *Elle repose sa tasse sans t'en proposer.*"], mina: ["Bonjour. *Pas d'étiquette, pas de sourire.* Que puis-je pour vous ?", "Bienvenue. *C'est la formule officielle.*"], ines: ["*Elle ne pose pas sa plume.* Oui ?"], rei: ["*Elle ne lève pas les yeux.* Ah. C'est toi."], sayuri: ["…Toi."] };
  function withAccueil(who, s, ctx, before) {
    var b = s.nodes.bonjour, A = window.NXEQ_ACC; if (!A || !b || s.start(ctx) !== "bonjour") return s;
    // froissée : un accueil plus court, plus froid (deux jours, ou une réponse qui lui plaît)
    if (froide(who) && FROID[who]) { var L0 = FROID[who], nn = {}; for (var k in s.nodes) nn[k] = s.nodes[k]; nn.bonjour = Object.assign({}, b, { expr: "neutre", say: L0[Math.floor(Math.random() * L0.length)] }); return { start: s.start, nodes: nn, id: s.id }; }
    var a = A.choisirAccueil(who, { now: new Date(), last: before.last, talks: before.talks, qui: ctx.nom ? ", " + ctx.nom : "" });
    if (!a) return s;
    var nodes = Object.assign({}, s.nodes);
    if (!a.ask) { nodes.bonjour = Object.assign({}, b, { say: a.say }); s.nodes = nodes; return s; }
    nodes.acc_q = { expr: b.expr, say: [a.say, a.ask.q].filter(Boolean).join("\n"), choices: a.ask.choix.map(function (c) { return { me: c.me, go: "acc_" + c.k, lien: c.lien }; }) };
    a.ask.choix.forEach(function (c) { nodes["acc_" + c.k] = { expr: EXPR_R[c.k], say: c.r, choices: b.choices }; });
    s.nodes = nodes; s.start = function () { return "acc_q"; }; return s;
  }
  var OVER = {};
  try { fetch((window.NX_API || "/api") + "/settings").then(function (r) { return r.ok ? r.json() : {}; }).then(function (d) { OVER = (d && d.equipe_textes) || {}; }).catch(function () {}); } catch (e) { /* rien */ }

  // Le visage vivant : respire, cligne, regarde parfois de côté (la tête suit), bouge les lèvres quand elle parle
  function visage(who) {
    var img = document.createElement("img"); img.className = "nxq-v"; img.alt = ""; img.draggable = false;
    var expr = DEF[who], talking = false, v = "", tLip = 0, t1 = 0, t2 = 0;
    HUM.forEach(function (e) { ["", "_p", "_b", "_g"].forEach(function (x) { if ((x === "_p" && e === "surprise") || ((x === "_b" || x === "_g") && e === "heureuse")) return; var i = new Image(); i.src = face(who, e, x); }); });
    function draw() { img.src = face(who, expr, v);  }
    function eyes() { clearTimeout(t1); clearTimeout(t2); if (talking || calm() || expr === "heureuse") return;
      t1 = setTimeout(function () { var look = Math.random() < 0.3; v = look ? "_g" : "_b"; draw(); t2 = setTimeout(function () { v = ""; draw(); eyes(); }, look ? 900 + Math.random() * 1100 : 120); }, 2000 + Math.random() * 3000); }
    function lips() { clearInterval(tLip); if (!talking || calm() || expr === "surprise") return; tLip = setInterval(function () { v = v === "_p" ? "" : "_p"; draw(); }, 140); }
    function set(e, t) { if (e) expr = e; talking = !!t; v = ""; draw(); lips(); eyes();
    }
    set(expr, false);
    return { el: img, set: set, stop: function () { clearInterval(tLip); clearTimeout(t1); clearTimeout(t2); } };
  }

  // La bulle : sa réplique s'écrit, la suite vient seule (toucher accélère), on répond en choisissant
  function dialogue(who, script, ctx, o) {
    var m = EQ[who]; var b = document.createElement("div"); b.className = "nxq-b"; b.setAttribute("role", "dialog"); b.setAttribute("aria-label", m.nom + ", " + m.role);
    b.innerHTML = '<div class="nxq-h"><span class="nxq-f"></span><div class="nxq-id"><b>' + esc(m.nom) + '</b><small>' + esc(m.role) + ' · <i>Équipe Nexus</i>' + lienHTML(who) + '</small></div><button class="nxq-x nxq-chut" type="button"></button><button class="nxq-x" aria-label="Fermer">✕</button></div><div class="nxq-log" aria-live="polite"></div><div class="nxq-ch"></div>';
    var V = visage(who), curSpk = who; b.querySelector(".nxq-f").appendChild(V.el);
    // le vaisseau est grand : une autre qui intervient est à son poste et parle dans l'oreillette (sauf scène « ici »)
    var LIEUX = { mina: "Marketplace", ines: "Anneau des Stations", elise: "Labo d'Élise", rei: "Atelier", sayuri: "Tour de contrôle" }, hereNow = false;
    function speaker(spk) {
      if (spk === curSpk) return; curSpk = spk; var mm = EQ[spk] || m; V.stop();
      var f = b.querySelector(".nxq-f"); f.innerHTML = ""; V = visage(spk); f.appendChild(V.el); f.style.animation = "none"; void f.offsetWidth; f.style.animation = "";
      b.querySelector(".nxq-id b").textContent = mm.nom; var enn = !!(EQ[spk] && EQ[spk].mono); b.classList.toggle("ennemi", enn); b.querySelector(".nxq-id small").innerHTML = enn ? esc(mm.role) + " · <i>Black Gate</i>" : spk !== who && !hereNow && spk !== "punk" ? "◉ À l'oreillette · " + esc(LIEUX[spk] || "") : esc(mm.role) + " · <i>Équipe Nexus</i>" + lienHTML(spk); b.classList.toggle("radio", spk !== who && !hereNow && spk !== "punk"); b.style.setProperty("--nxq-c", mm.c);
    }
    var act = function (a) { if (!a) return; if (String(a).indexOf("seen:") === 0) { markSeen(String(a).slice(5)); return; } o.onAction && o.onAction(a); };
    var log = b.querySelector(".nxq-log"), ch = b.querySelector(".nxq-ch"), timers = [];
    var later = function (f, ms) { var t = setTimeout(f, ms); timers.push(t); return t; };
    b.querySelector(".nxq-x:not(.nxq-chut)").onclick = function () { o.onClose && o.onClose(); };
    // « Elles parlent d'elles-mêmes » : le petit bouton de la bulle (le même réglage que Paramètres › Équipe)
    var chut = b.querySelector(".nxq-chut"), CLOCHE = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 004 0"/></svg>', MUETTE = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 16V11a6 6 0 019.5-4.9M18 11v5l1.5 2H8"/><path d="M10 20a2 2 0 004 0M4 4l16 16"/></svg>';
    function majChut() { var on = true; try { on = localStorage.getItem("sx_eq_auto") !== "off"; } catch (e) { /* rien */ } chut.innerHTML = on ? CLOCHE : MUETTE; chut.classList.toggle("off", !on); chut.title = on ? "Elles parlent d'elles-mêmes (toucher pour couper)" : "Elles ne parlent plus d'elles-mêmes (toucher pour remettre)"; chut.setAttribute("aria-label", chut.title); chut.setAttribute("aria-pressed", on ? "false" : "true"); }
    chut.onclick = function () { var on = true; try { on = localStorage.getItem("sx_eq_auto") !== "off"; localStorage.setItem("sx_eq_auto", on ? "off" : "on"); } catch (e) { /* rien */ } majChut(); };
    majChut();
    function trim() { var ps = [].slice.call(log.children); ps.slice(0, -3).forEach(function (x) { x.remove(); }); ps.slice(-3, -1).forEach(function (x) { x.classList.add("old"); }); }
    var curSpk = null;
    function typeV(p, t, speed, html, done) { type(p, t, speed, html, done, curSpk); }
    function type(p, t, speed, html, done, who) {
      if (calm()) { p.innerHTML = html(t); done(); return; }
      var star = false, nb = 0;
      var i = 0, k = setInterval(function () { i++; if (who) { var c1 = t.charAt(i - 1); if (c1 === "*") star = !star; else if (!star && /[A-Za-zÀ-ÿ0-9]/.test(c1) && (nb++ % 3 === 0)) voix(who, c1); } p.innerHTML = html(t.slice(0, i)) + '<i class="nxq-car"></i>'; log.scrollTop = 1e6; if (i >= t.length) { clearInterval(k); p.innerHTML = html(t); done(); } }, speed);
      p.onclick = function () { if (i < t.length) { clearInterval(k); i = t.length; p.innerHTML = html(t); done(); } };
    }
    var PAUSE = '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', PLAY = '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M7 5v14l12-7z"/></svg>';
    var lastSpk = null;
    var hist = []; // les répliques passées (et le fil tel qu'il était), pour revenir en arrière
    function readMs(t) { var w = String(t || "").replace(/\*[^*]*\*/g, " x ").trim().split(/\s+/).filter(Boolean).length; return Math.min(16000, Math.max(3000, 2200 + w * 260)); }
    function back() { if (hist.length < 2) return; timers.forEach(clearTimeout); hist.pop(); var pv = hist.pop(); log.innerHTML = pv.html; show(pv.id, true); }
    function ctlRow(opts) {
      var r = document.createElement("div"); r.className = "nxq-ctl";
      var mk = function (lab, svg, f, dis) { var bt = document.createElement("button"); bt.type = "button"; bt.setAttribute("aria-label", lab); bt.title = lab; bt.innerHTML = svg; if (dis) bt.disabled = true; bt.onclick = f; r.appendChild(bt); return bt; };
      mk("Réplique précédente", '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg>', back, hist.length < 2);
      if (opts && opts.pause) { var pb = mk("Pause : prends ton temps", '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', opts.pause); r._pb = pb; mk("Réplique suivante", '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg>', opts.next); var lab = document.createElement("span"); r.appendChild(lab); r._lab = lab; }
      return r;
    }
    function show(id, backing) {
      var N = script.nodes[id]; if (!N) { o.onClose && o.onClose(); return; }
      hist.push({ id: id, html: log.innerHTML });
      if (N.act && !backing) act(fn(N.act, ctx));
      var spk = fn(N.who, ctx) || who; hereNow = !!N.ici; if (hereNow) curSpk = null;
      // une autre qui entre dans la bulle, ou qui repart : on le voit, d'une petite ligne
      if (lastSpk && lastSpk !== spk && !backing) { var nc = function (k) { return ((EQ[k] || m).nom || "").split(" ")[0]; }, rad = spk !== who && !N.ici && spk !== "punk";
        var sy = document.createElement("p"); sy.className = "nxq-sys"; sy.textContent = spk !== who ? (rad ? nc(spk) + " prend l'oreillette" : nc(spk) + " entre dans la conversation") : nc(lastSpk) + " repart"; log.appendChild(sy); }
      lastSpk = spk; speaker(spk);
      var key = N._k || (script.id ? script.id + "." + id : ""), ov = OVER[key] && OVER[key].replace(/\bTesla\b/g, "Kurogane");
      var line = ov ? pick(ov.split("|").map(function (x) { return x.trim(); }).filter(Boolean), ctx) : pick(N.say, ctx), expr = fn(N.expr, ctx) || DEF[spk]; line = adapt(line, spk); // tu ou vous, et le genre : après avoir choisi la réplique (avant, il n'y avait encore rien à adapter)
      if (spk !== who && log.lastElementChild) { /* rien */ }
      var p = document.createElement("p"); p.className = "nxq-say"; log.appendChild(p); trim(); ch.innerHTML = "";
      if (spk !== who) p.innerHTML = ""; p.dataset.who = spk;
      V.set(expr, true); o.onMood && o.onMood(spk === who ? expr : "surprise", spk === who);
      var tag = spk !== who ? '<span class="nxq-who" style="color:' + (EQ[spk] || m).c + '">' + esc((EQ[spk] || m).nom.split(" ")[0].toUpperCase()) + "</span>" : "";
      curSpk = spk;
      typeV(p, line, 17, function (s) { return tag + rich(s); }, function () {
        V.set(expr, false); o.onMood && o.onMood(spk === who ? expr : "sourire", false);
        var cs = (N.choices || []).filter(function (c) { return !c.if || c.if(ctx); });
        if (cs.length && hist.length > 1) ch.appendChild(ctlRow());
        // trop de réponses cachent ce qu'elle dit : au-delà de cinq, les trois premières, « Autre chose… » (qui déplie le reste), et la dernière (pour partir)
        var plie = cs.length > 5;
        if (cs.length) cs.forEach(function (c, ci) {
          var bt = document.createElement("button"); bt.innerHTML = "<span>▸</span>" + esc(adapt(fn(c.me, ctx), who));
          if (plie && ci >= 3 && ci < cs.length - 1) { bt.hidden = true; bt.className = "nxq-plus"; }
          bt.onclick = function () { if (c.act) act(fn(c.act, ctx)); if (c.lien) affecter(fn(c.lien, ctx)); if (c.retour) envoyerRetour(c.retour); ch.innerHTML = "";
            var q = document.createElement("p"); q.className = "nxq-me"; log.appendChild(q); trim(); var me = adapt(fn(c.me, ctx), who), go = fn(c.go, ctx);
            type(q, me, 12, function (s) { return "<span>TOI</span>" + esc(s); }, function () { later(function () { if (go == null) o.onClose && o.onClose(); else show(go); }, 260); }); };
          ch.appendChild(bt);
        });
        if (plie) { var mo = document.createElement("button"); mo.className = "nxq-autre"; mo.innerHTML = "<span>▸</span>Autre chose…"; mo.onclick = function () { [].slice.call(ch.querySelectorAll(".nxq-plus")).forEach(function (x) { x.hidden = false; }); mo.remove(); }; ch.insertBefore(mo, ch.lastElementChild); }
        else if (N.next) {
          // la suite vient après le temps de lire ; toucher la réplique (ou ❚❚) met en pause, ◂◂ revient, ▸▸ passe
          var wait = readMs(line), nx = fn(N.next, ctx), t = null, paused = false, w = document.createElement("i"); w.className = "nxq-wait"; p.appendChild(w);
          var go = function () { clearTimeout(t); p.onclick = null; show(nx); };
          var arm = function () { w.style.animation = "none"; void w.offsetWidth; w.style.animation = ""; w.style.animationDuration = wait + "ms"; w.style.animationPlayState = "running"; t = later(go, wait); };
          var tog = function () { if (paused) { paused = false; row._pb.innerHTML = PAUSE; row._lab.textContent = ""; arm(); } else { paused = true; clearTimeout(t); w.style.animationPlayState = "paused"; row._pb.innerHTML = PLAY; row._lab.textContent = "EN PAUSE"; } };
          var row = ctlRow({ pause: tog, next: go }); ch.appendChild(row); p.onclick = tog; arm(); }
        else if (hist.length > 1) ch.appendChild(ctlRow());
      });
    }
    show(script.start(ctx));
    b._stop = function () { timers.forEach(clearTimeout); V.stop(); };
    return b;
  }

  // L'icône en bas à droite (à la place de Bunny) et sa bulle au-dessus
  function fab(o) {
    style(); var who = o.who, m = EQ[who];
    var root = document.createElement("div"); root.className = "nxq"; root.dataset.testid = "nxq-" + who; root.style.setProperty("--nxq-c", m.c);
    if (o.left) root.classList.add("left"); if (o.bottom) root.style.setProperty("--nxq-b", o.bottom); if (o.bottomMobile) root.style.setProperty("--nxq-bm", o.bottomMobile);
    var btn = document.createElement("button"); btn.className = "nxq-btn"; btn.setAttribute("aria-label", m.nom + ", " + m.role); btn.title = m.nom + " · " + m.role;
    var V = visage(who); btn.appendChild(V.el); var dot = document.createElement("span"); dot.className = "nxq-dot"; btn.appendChild(dot);
    root.appendChild(btn); document.body.appendChild(root);
    var cur = null;
    function theme() { try { var a = o.accent && o.accent(); if (a) root.style.setProperty("--nxq-acc", a); var bg = o.bg && o.bg(); if (bg) root.style.setProperty("--nxq-bg", bg); var ink = o.ink && o.ink(); if (ink) root.style.setProperty("--nxq-ink", ink); } catch (e) { /* rien */ } }
    function close() { if (cur) { cur._stop(); cur.remove(); cur = null; } dot.hidden = false; btn.setAttribute("aria-expanded", "false"); V.set("sourire", false); }
    function open(script, ctx) { close(); theme(); dot.hidden = true; btn.setAttribute("aria-expanded", "true");
      var c0 = ctx || (o.ctx ? o.ctx() : {}); var sc = script || (o.place ? compose(who, o.script, c0, o.place, !!(o.creator && o.creator())) : o.script);
      cur = dialogue(who, sc, c0, { onAction: o.onAction, onClose: close, onMood: function (e, t) { V.set(e, t); } });
      root.insertBefore(cur, btn); }
    btn.onclick = function () { if (cur) close(); else open(); };
    // une annonce : une réplique, et éventuellement un bouton pour agir
    function say(text, opt) { opt = opt || {}; var acts = {};
      var s = { start: function () { return "a"; }, nodes: { a: { say: text, expr: opt.expr, choices: (opt.cta ? [{ me: opt.cta[0], act: "cta", go: null }] : []).concat([{ me: opt.cta ? (opt.later || "Plus tard.") : (opt.ok || "Merci !"), go: null }]) } } };
      var prev = o.onAction; o.onAction = function (a) { if (a === "cta" && opt.cta) opt.cta[1](); else if (prev) prev(a); };
      open(s, {}); o.onAction = prev; }
    V.set("sourire", false);
    // Paramètres › Équipe › « Elles parlent d'elles-mêmes » : coupé, elles n'ouvrent plus leur bulle seules (le bouton, lui, marche toujours)
    function auto() { try { return localStorage.getItem("sx_eq_auto") !== "off"; } catch (e) { return true; } }
    return { open: function (s, c) { if (auto()) open(s, c); }, ouvrir: open, close: close, say: function (t, op) { if (auto() || (op && op.force)) say(t, op); }, get isOpen() { return !!cur; }, el: root };
  }
  function lienHTML(w) { if (!EQ[w] || EQ[w].mono || w === "punk") return ""; var L = lien(w);
    return ' · <span class="nxq-lien" title="Votre lien' + (L.suivant ? " (encore " + (L.prochain - L.points) + " avant « " + L.suivant + " »)" : "") + '">' + "◆◆◆◆◆".slice(0, L.n) + "◇◇◇◇◇".slice(0, 5 - L.n) + " " + esc(L.nom.toUpperCase()) + "</span>"; }
  // le niveau de lien (même règle que src/lib/lien.js ; la Station y recopie ses points dans m.lienP)
  var NIV = [[0, "Inconnu·e"], [3, "De passage"], [8, "Habitué·e"], [16, "Proche"], [28, "Confident·e"], [45, "Famille"]];
  function lien(who) { var m = mem(); var p = Math.max((m.talks || {})[who] || 0, (m.lienP || {})[who] || 0), n = 0;
    NIV.forEach(function (x, i) { if (p >= x[0]) n = i; }); return { n: n, nom: NIV[n][1], points: p, suivant: NIV[n + 1] ? NIV[n + 1][1] : null, prochain: NIV[n + 1] ? NIV[n + 1][0] : null }; }
  window.NXEq = { fab: fab, face: face, EQ: EQ, mem: mem, lien: lien };
})();
