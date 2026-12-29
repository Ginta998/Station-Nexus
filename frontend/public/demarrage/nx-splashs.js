/* Les splashs NX de la salle des splashs (22 déc., validés par Brichel dans les Prototypes) :
   Allumage du Cœur, Constellation, Nébuleuse, Fente, Éclipse.
   Seuls transform et opacity bougent (fluides même sur téléphone). Toujours un espace sombre, même sur un thème clair :
   seul l'accent du thème est repris. Les fonds Espace et les éclats GlareFlare sont des assets privés : ils viennent de la
   Station (window.parent.NX_ESPACE, NX_PRIVES), jamais du dépôt ; sans eux, la scène se joue sur le noir. */
(() => {
  const CSS = `
.nxd{--R:min(44cqw,34cqh);position:absolute;inset:0;overflow:hidden;background:var(--bg);container-type:size;color:var(--clair)}
.nxd i,.nxd b{position:absolute;display:block}
.nxd .fond{inset:-3%;background:center/cover no-repeat;opacity:0;will-change:transform,opacity}
.nxd .voile{inset:0;background:radial-gradient(75% 65% at 50% 42%,transparent,color-mix(in srgb,var(--bg) 88%,transparent) 85%)}
.nxd .halo{left:50%;top:42%;width:calc(var(--R)*2.4);aspect-ratio:1;margin:calc(var(--R)*-1.2) 0 0 calc(var(--R)*-1.2);border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--acc) 42%,transparent),color-mix(in srgb,var(--acc) 12%,transparent) 55%,transparent);opacity:0;will-change:transform,opacity}
.nxd .bunny{position:absolute;left:50%;top:42%;width:calc(var(--R)*.78);aspect-ratio:560/576;margin:calc(var(--R)*-.4) 0 0 calc(var(--R)*-.39);opacity:0;will-change:transform,opacity}
.nxd .bunny img{position:absolute;inset:0;width:100%;height:100%}
.nxd .bunny .ev{opacity:0}
.nxd .eclat{left:50%;top:42%;translate:-50% -50%;background-color:color-mix(in srgb,var(--acc) 50%,#fff);-webkit-mask:center/contain no-repeat;mask:center/contain no-repeat;opacity:0;will-change:transform,opacity}
.nxd .eclat.etoile{width:calc(var(--R)*2.3);aspect-ratio:16/9}
.nxd .eclat.trainee{width:160cqw;aspect-ratio:16/9}
.nxd .titre{position:absolute;left:0;right:0;top:calc(42% + var(--R)*.62);text-align:center;font:400 clamp(18px,6cqw,54px)/1 Michroma,"Lexend",sans-serif;letter-spacing:.22em;padding-left:.22em;white-space:nowrap;opacity:0;will-change:transform,opacity}
.nxd .titre small{display:block;margin-top:1.1em;font:600 clamp(8px,1.5cqw,11px) "JetBrains Mono",monospace;letter-spacing:.5em;padding-left:.5em;color:color-mix(in srgb,var(--acc) 55%,var(--clair))}
.nxd.jouer .bunny .ev{animation:xO .4s var(--yeux,3s) ease-out forwards}
.nxd.jouer .titre{animation:xTitre 1.2s var(--tt,3.1s) cubic-bezier(.16,.84,.24,1) forwards}
@keyframes xO{to{opacity:1}}
@keyframes xOff{to{opacity:0}}
@keyframes xTitre{from{opacity:0;transform:translateY(14px) scale(1.04)}to{opacity:1;transform:none}}
@keyframes xFond{from{opacity:0;transform:scale(1.06)}to{opacity:1;transform:scale(1)}}
@keyframes xHalo{from{opacity:0;transform:scale(.35)}to{opacity:1;transform:scale(1)}}
@keyframes xBun{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}
@keyframes xEtoile{0%{opacity:0;transform:scale(.25) rotate(-8deg)}14%{opacity:1}100%{opacity:0;transform:scale(1.25) rotate(6deg)}}
@keyframes xTrainee{0%{opacity:0;transform:scaleX(.15)}16%{opacity:.85}100%{opacity:0;transform:scaleX(1.15)}}
@keyframes xF38{to{opacity:.38}}
/* Allumage du Cœur */
.nxd.coeur .fond{top:16%;height:112%;bottom:auto;-webkit-mask:linear-gradient(transparent,#000 26%);mask:linear-gradient(transparent,#000 26%)}
.nxd.coeur .anneau{position:absolute;left:50%;top:42%;width:var(--R);aspect-ratio:1;margin:calc(var(--R)*-.5) 0 0 calc(var(--R)*-.5)}
.nxd.coeur .seg{inset:0;border-radius:50%;border:calc(var(--R)*.011) solid transparent;border-top-color:#d8b46a;opacity:0}
.nxd.coeur .seg:nth-child(2){rotate:90deg}.nxd.coeur .seg:nth-child(3){rotate:180deg}.nxd.coeur .seg:nth-child(4){rotate:270deg}
.nxd.coeur .point{left:50%;top:50%;width:calc(var(--R)*.16);aspect-ratio:1;margin:calc(var(--R)*-.08) 0 0 calc(var(--R)*-.08);border-radius:50%;background:radial-gradient(closest-side,#fff,color-mix(in srgb,var(--acc) 70%,#fff) 30%,transparent);opacity:0}
.nxd.coeur .conduit{top:42%;height:1px;width:calc(50% - var(--R)*.55);background:linear-gradient(90deg,var(--acc),transparent);transform:scaleX(0);transform-origin:left;opacity:.9}
.nxd.coeur .conduit.g{right:calc(50% + var(--R)*.55);transform-origin:right;background:linear-gradient(270deg,var(--acc),transparent)}.nxd.coeur .conduit.d{left:calc(50% + var(--R)*.55)}
.nxd.coeur.jouer .fond{animation:xFond 5s cubic-bezier(.2,.6,.2,1) forwards}
.nxd.coeur.jouer .seg{animation:cSeg 1.1s cubic-bezier(.16,.84,.24,1) forwards}
.nxd.coeur.jouer .seg:nth-child(1){animation-delay:.2s}.nxd.coeur.jouer .seg:nth-child(2){animation-delay:.35s}.nxd.coeur.jouer .seg:nth-child(3){animation-delay:.5s}.nxd.coeur.jouer .seg:nth-child(4){animation-delay:.65s}
.nxd.coeur.jouer .point{animation:cPoint 1.6s 1s ease-in-out forwards}
.nxd.coeur.jouer .conduit{animation:cCond 1s 1.7s cubic-bezier(.5,0,.2,1) forwards}
.nxd.coeur.jouer .eclat.etoile{animation:xEtoile 1.4s 1.65s cubic-bezier(.2,.7,.2,1) forwards}
.nxd.coeur.jouer .eclat.trainee{animation:xTrainee 1.6s 1.7s cubic-bezier(.2,.7,.2,1) forwards}
.nxd.coeur.jouer .halo{animation:xHalo 2s 1.7s cubic-bezier(.2,.7,.2,1) forwards}
.nxd.coeur.jouer .bunny{animation:xBun 1.1s 2.05s cubic-bezier(.2,.7,.2,1) forwards}
.nxd.coeur.jouer .anneau{animation:cAnn 1.4s 2s cubic-bezier(.3,0,.2,1) forwards}
@keyframes cSeg{from{opacity:0;transform:scale(1.5) rotate(-70deg)}to{opacity:1;transform:none}}
@keyframes cPoint{0%{opacity:0;transform:scale(.3)}25%{opacity:.6;transform:scale(.7)}35%{transform:scale(.55)}48%{opacity:.8;transform:scale(.9)}58%{transform:scale(.7)}72%{opacity:1;transform:scale(1.5)}100%{opacity:0;transform:scale(2.2)}}
@keyframes cCond{to{transform:scaleX(1)}}
@keyframes cAnn{to{transform:scale(1.14)}}
/* Constellation */
.nxd.const .ciel{inset:0}
.nxd.const .ciel i{width:2px;height:2px;border-radius:50%;background:var(--clair)}
.nxd.const svg{position:absolute;left:50%;top:42%;width:calc(var(--R)*.78);aspect-ratio:560/576;margin:calc(var(--R)*-.4) 0 0 calc(var(--R)*-.39);overflow:visible}
.nxd.const polyline{fill:none;stroke:color-mix(in srgb,var(--acc) 60%,#fff);stroke-width:.35;stroke-dasharray:1;stroke-dashoffset:1;opacity:.8}
.nxd.const .et{fill:#fff;opacity:0;transform-box:fill-box;transform-origin:center}
.nxd.const.jouer .fond{animation:xF38 5s ease-out forwards}
.nxd.const.jouer polyline{animation:kL 1.8s .7s cubic-bezier(.45,0,.2,1) forwards,kLo .8s 2.5s ease-out forwards}
.nxd.const.jouer .et{animation:kE .5s ease-out forwards}
.nxd.const.jouer .bunny{animation:xBun 1s 2.3s cubic-bezier(.2,.7,.2,1) forwards}
.nxd.const.jouer .halo{animation:xHalo 1.8s 2.2s cubic-bezier(.2,.7,.2,1) forwards}
.nxd.const.jouer .eclat.etoile{animation:xEtoile 1.3s 2.85s cubic-bezier(.2,.7,.2,1) forwards}
@keyframes kL{to{stroke-dashoffset:0}}
@keyframes kLo{to{opacity:.25}}
@keyframes kE{0%{opacity:0;transform:scale(0)}60%{opacity:1;transform:scale(1.8)}100%{opacity:.9;transform:scale(1)}}
/* Nébuleuse */
.nxd.neb .voile{opacity:.6}
.nxd.neb .couche{inset:-10%;background:center/cover no-repeat;opacity:0;will-change:transform,opacity}
.nxd.neb.jouer .couche.nb1{animation:nC 2.6s 0s cubic-bezier(.4,0,.6,1) forwards}
.nxd.neb.jouer .couche.nb2{animation:nC 2.6s .7s cubic-bezier(.4,0,.6,1) forwards}
.nxd.neb.jouer .couche.nb3{animation:nFin 3.4s 1.3s cubic-bezier(.2,.6,.2,1) forwards}
.nxd.neb.jouer .halo{animation:xHalo 2s 2.1s cubic-bezier(.2,.7,.2,1) forwards}
.nxd.neb.jouer .bunny{animation:nBun 1.4s 2.3s cubic-bezier(.2,.7,.2,1) forwards}
.nxd.neb.jouer .eclat.etoile{animation:xEtoile 1.4s 2.4s cubic-bezier(.2,.7,.2,1) forwards}
@keyframes nC{0%{opacity:0;transform:scale(.8)}30%{opacity:.85}100%{opacity:0;transform:scale(2.6)}}
@keyframes nFin{0%{opacity:0;transform:scale(.75)}100%{opacity:1;transform:scale(1)}}
@keyframes nBun{from{opacity:0;transform:scale(.55)}to{opacity:1;transform:none}}
/* Fente */
.nxd.fente .colonne{left:50%;top:-10%;bottom:-10%;width:calc(var(--R)*1.2);margin-left:calc(var(--R)*-.6);background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--acc) 20%,transparent),transparent);opacity:0}
.nxd.fente .vg,.nxd.fente .vd{top:0;bottom:0;width:50.5%;background:#030304;z-index:3}
.nxd.fente .vg{left:0}.nxd.fente .vd{right:0}
.nxd.fente .ligne{left:50%;top:0;bottom:0;width:2px;margin-left:-1px;z-index:4;background:linear-gradient(transparent,color-mix(in srgb,var(--acc) 35%,#fff) 30%,color-mix(in srgb,var(--acc) 35%,#fff) 70%,transparent);box-shadow:0 0 18px 4px color-mix(in srgb,var(--acc) 55%,transparent);opacity:0;transform:scaleY(0)}
.nxd.fente.jouer .ligne{animation:fF 1.1s .15s cubic-bezier(.2,.8,.2,1) forwards,xOff .5s 1.9s ease-out forwards}
.nxd.fente.jouer .vg{animation:fVg 1.4s 1.05s cubic-bezier(.7,0,.2,1) forwards}
.nxd.fente.jouer .vd{animation:fVd 1.4s 1.05s cubic-bezier(.7,0,.2,1) forwards}
.nxd.fente.jouer .fond{animation:xFond 4s 1.1s cubic-bezier(.2,.6,.2,1) forwards}
.nxd.fente.jouer .colonne{animation:xO 1.4s 1.2s ease-out forwards}
.nxd.fente.jouer .halo{animation:xHalo 2s 1.7s cubic-bezier(.2,.7,.2,1) forwards}
.nxd.fente.jouer .bunny{animation:xBun 1.2s 1.95s cubic-bezier(.2,.7,.2,1) forwards}
.nxd.fente.jouer .eclat.etoile{animation:xEtoile 1.4s 1.9s cubic-bezier(.2,.7,.2,1) forwards}
@keyframes fF{0%{opacity:0;transform:scaleY(0)}40%{opacity:1}100%{opacity:1;transform:scaleY(1)}}
@keyframes fVg{to{transform:translateX(-101%)}}
@keyframes fVd{to{transform:translateX(101%)}}
/* Éclipse */
.nxd.eclipse .couronne{left:50%;top:42%;width:calc(var(--R)*1.5);aspect-ratio:1;margin:calc(var(--R)*-.75) 0 0 calc(var(--R)*-.75);border-radius:50%;background:radial-gradient(closest-side,transparent 52%,color-mix(in srgb,var(--acc) 60%,#fff) 54%,color-mix(in srgb,var(--acc) 30%,transparent) 60%,transparent 100%);opacity:0;will-change:transform,opacity}
.nxd.eclipse .astre{left:50%;top:42%;width:calc(var(--R)*.81);aspect-ratio:1;margin:calc(var(--R)*-.405) 0 0 calc(var(--R)*-.405);border-radius:50%;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--clair) 6%,var(--bg)),var(--bg) 70%);transform:translateX(calc(var(--R)*-1.4));will-change:transform,opacity}
.nxd.eclipse .eclat.croix{width:calc(var(--R)*1.8);aspect-ratio:16/9;left:calc(50% + var(--R)*.3);top:calc(42% - var(--R)*.27)}
.nxd.eclipse.jouer .fond{animation:eF 4s ease-out forwards}
.nxd.eclipse.jouer .couronne{animation:eC 3.6s .3s cubic-bezier(.2,.7,.2,1) forwards}
.nxd.eclipse.jouer .astre{animation:eA 3.2s .2s cubic-bezier(.45,0,.25,1) forwards}
.nxd.eclipse.jouer .eclat.croix{animation:xEtoile 1.3s 1.75s cubic-bezier(.2,.7,.2,1) forwards}
.nxd.eclipse.jouer .halo{animation:xHalo 2s 2.1s cubic-bezier(.2,.7,.2,1) forwards}
.nxd.eclipse.jouer .bunny{animation:xBun 1.2s 2.3s cubic-bezier(.2,.7,.2,1) forwards}
@keyframes eF{to{opacity:.55}}
@keyframes eC{0%{opacity:0;transform:scale(.9)}40%{opacity:.55}55%{opacity:1;transform:scale(1)}100%{opacity:.7;transform:scale(1.04)}}
@keyframes eA{0%{transform:translateX(calc(var(--R)*-1.4))}50%{transform:none;opacity:1}62%{transform:none;opacity:1}100%{transform:scale(.7);opacity:0}}
/* Sakura : un pétale tombe sur le nez de Bunny… atchoum */
.nxd.sakura{--pt:color-mix(in srgb,#f4a9bb 75%,var(--acc))}
.nxd.sakura .pluie{inset:0;overflow:hidden}
.nxd.sakura .pluie i{top:-6%;width:12px;height:9px;border-radius:70% 0 70% 0;background:var(--pt);opacity:0;animation:skFall 5s linear infinite}
.nxd.sakura .bunny{opacity:1}
.nxd.sakura .tete{position:absolute;inset:0}
.nxd.sakura .bunny img{opacity:0;transition:opacity .12s}
.nxd.sakura .bunny img.on{opacity:1}
.nxd.sakura .petale{left:49.8%;top:80%;width:16px;height:12px;margin:-6px 0 0 -8px;border-radius:70% 0 70% 0;background:var(--pt);z-index:3;opacity:0}
.nxd.sakura .gerbe{left:49.8%;top:80%;width:0;height:0}
.nxd.sakura .gerbe i{left:-7px;top:-5px;width:14px;height:10px;border-radius:70% 0 70% 0;background:var(--pt);opacity:0}
.nxd.sakura.jouer .bunny{animation:xO .5s ease-out both}
.nxd.sakura.jouer .halo{animation:xHalo 1.8s .1s cubic-bezier(.2,.7,.2,1) forwards}
.nxd.sakura.jouer .petale{animation:skOne 1.6s cubic-bezier(.45,0,.55,1) .25s forwards,xOff .15s ease 1.95s forwards}
.nxd.sakura.jouer .tete{animation:skAtchoum .7s ease-out 1.92s both}
.nxd.sakura.jouer .gerbe i{animation:skGerbe .95s cubic-bezier(.15,.8,.3,1) calc(1.97s + var(--d)) forwards}
@keyframes skFall{0%{opacity:0;transform:translate(0,0) rotate(0)}8%{opacity:.75}50%{transform:translate(28px,55cqh) rotate(200deg)}92%{opacity:.6}100%{opacity:0;transform:translate(-14px,112cqh) rotate(380deg)}}
@keyframes skOne{0%{opacity:0;transform:translate(-50px,-58cqh) rotate(0)}10%{opacity:1}30%{transform:translate(34px,-40cqh) rotate(130deg)}55%{transform:translate(-26px,-21cqh) rotate(230deg)}80%{transform:translate(10px,-6cqh) rotate(310deg)}100%{opacity:1;transform:translate(0,0) rotate(360deg)}}
@keyframes skAtchoum{0%{transform:none}18%{transform:translateY(2%) scale(.97)}38%{transform:translateY(-4%) scale(1.05) rotate(-2deg)}62%{transform:translateY(1%) scale(.99) rotate(1deg)}100%{transform:none}}
@keyframes skGerbe{0%{opacity:0;transform:rotate(var(--a)) translateY(0) rotate(0)}12%{opacity:1}100%{opacity:0;transform:rotate(var(--a)) translateY(calc(var(--R)*-.55)) rotate(260deg)}}
/* Nuancier : Bunny traverse les couleurs des thèmes de la Station */
.nxd.nuancier{transition:background-color .12s}
.nxd.nuancier .bunny{opacity:1}
.nxd.nuancier .bunny img{opacity:1}
.nxd.nuancier .bunny.bob{animation:nuBob .3s cubic-bezier(.3,1.6,.5,1)}
.nxd.nuancier .nom{position:absolute;left:0;right:0;top:calc(42% + var(--R)*.5);display:flex;justify-content:center;align-items:baseline;gap:.5em;font:400 clamp(16px,4.4cqw,38px) Michroma,"Lexend",sans-serif;letter-spacing:.06em;color:var(--acc)}
.nxd.nuancier .nom b{position:static;font-weight:400}
.nxd.nuancier .nom span{font-family:"Shippori Mincho",serif;font-size:.85em;opacity:.85}
.nxd.nuancier .nom.pop{animation:nuIn .22s ease-out}
.nxd.nuancier .compte{position:absolute;left:0;right:0;bottom:12%;text-align:center;font:500 12px "JetBrains Mono",monospace;letter-spacing:.3em;color:var(--clair);opacity:.6}
.nxd.nuancier.fin .nom,.nxd.nuancier.fin .compte{opacity:0;transition:opacity .25s}
@keyframes nuBob{0%{transform:scale(.9)}100%{transform:none}}
@keyframes nuIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.nxd.jouer *{animation-duration:.01s!important;animation-delay:0s!important}}`;
  const st = document.createElement("style"); st.textContent = CSS; document.head.append(st);

  // ---------- couleurs ----------
  const hexRGB = (h) => { const n = parseInt(String(h).replace("#", "").slice(0, 6), 16) || 0; return [n >> 16, (n >> 8) & 255, n & 255]; };
  const lumi = (c) => (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
  const teinte = (h) => { const [R, G, B] = hexRGB(h).map((v) => v / 255), mx = Math.max(R, G, B), mn = Math.min(R, G, B), d = mx - mn; if (!d) return 0; let t = mx === R ? ((G - B) / d) % 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4; return (t * 60 + 360) % 360; };
  const sat = (h) => { const c = hexRGB(h), mx = Math.max(...c), mn = Math.min(...c); return mx ? (mx - mn) / mx : 0; };
  const ecart = (a, b) => { let d = a - b; while (d > 180) d -= 360; while (d < -180) d += 360; return d; };

  // ---------- les assets privés, prêtés par la Station ----------
  const hote = () => { try { return window.parent && window.parent !== window ? window.parent : window; } catch (_) { return window; } };
  const espace = (id) => { try { const E = hote().NX_ESPACE; return (E && E[id]) || ""; } catch (_) { return ""; } };
  const prive = (n) => { try { const P = hote().NX_PRIVES; return (P && P.url(n)) || ""; } catch (_) { return ""; } };
  // teintes mesurées sur chaque fond Espace (moyenne des pixels colorés)
  const FONDS = { horizon: { "esp-12": 16, "esp-06": 37, "esp-05": 198, "esp-08": 202 }, nebuleuse: { "esp-13": 15, "esp-07": 30, "esp-01": 27, "esp-02": 261, "esp-03": 201, "esp-14": 180 }, astre: { "esp-15": 33, "esp-09": 192, "esp-10": 191, "esp-11": 167 } };
  function fonds(fam, acc, n = 1) { const h = teinte(acc), s = sat(acc);
    return Object.entries(FONDS[fam]).map(([f, fh]) => ({ f, d: ecart(h, fh) })).filter((x) => espace(x.f)).sort((a, b) => Math.abs(a.d) - Math.abs(b.d)).slice(0, n)
      .map(({ f, d }) => `background-image:url("${espace(f)}");filter:hue-rotate(${s < 0.2 ? 0 : Math.max(-45, Math.min(45, d))}deg) saturate(1.05)`); }
  const masque = (n) => { const u = prive(n); return u ? `-webkit-mask-image:url("${u}");mask-image:url("${u}")` : "display:none"; };

  // ---------- Bunny, composé à partir de ses pièces (celles de la salle), aux couleurs du thème ----------
  const IMG = {}; const charge = (src) => IMG[src] || (IMG[src] = new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; }));
  const BUN = {};
  function bunny(eyes, acc, clair) { const k = eyes + acc + clair; if (BUN[k]) return BUN[k]; const S = (typeof PW !== "undefined" && PW && PW.SRC) || (window.PW && window.PW.SRC) || {}; // PW est une constante du script de la salle (pas une propriété de window)
    return (BUN[k] = Promise.all(["p_earL", "p_earR", "p_head", "e_" + eyes].map((n) => (S[n] ? charge(S[n]) : null))).then((ims) => { try {
      const c = document.createElement("canvas"); c.width = 560; c.height = 576; const x = c.getContext("2d"); ims.forEach((im) => im && x.drawImage(im, 0, 0, 560, 576));
      const d = x.getImageData(0, 0, 560, 576), p = d.data, A = hexRGB(acc), L = hexRGB(clair);
      for (let j = 0; j < p.length; j += 4) { if (!p[j + 3]) continue; const l = (0.299 * p[j] + 0.587 * p[j + 1] + 0.114 * p[j + 2]) / 255, q = Math.min(1, Math.max(0, (l - 0.3) / 0.62)); p[j] = A[0] + (L[0] - A[0]) * q; p[j + 1] = A[1] + (L[1] - A[1]) * q; p[j + 2] = A[2] + (L[2] - A[2]) * q; }
      x.putImageData(d, 0, 0); return c.toDataURL(); } catch (_) { return ""; } })); }

  const rng = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const CONTOUR = [[50, 44.3], [57.1, 18.9], [70.2, 7.8], [80.7, 10.6], [65, 38.7], [63.7, 44.1], [63.6, 47.6], [67.3, 50.2], [71.2, 54.2], [81.4, 61.8], [82.1, 70], [76.8, 75.3], [71.8, 81.1], [66.2, 87.5], [58.4, 91], [50, 91.8], [41.2, 91.3], [33.6, 87.5], [27.7, 81.8], [20, 78.1], [18, 69.8], [26.1, 59.4], [28.9, 54], [32.9, 50.2], [31.6, 46.2], [27.3, 39.2], [20.2, 25.9], [19.3, 10.9], [31.2, 11.3], [48.4, 44.8]];
  const NU = [["Ville néon", "雨", "#3f86ff"], ["Grand Large", "夏", "#cf4f36"], ["Étang aux lanternes", "桜", "#ff8fb1"], ["Cosmos", "宙", "#c48bff"], ["Edo", "江", "#b3352b"], ["Akatsuki", "暁", "#c0302f"], ["Jardins de Vienne", "苑", "#8a64b4"], ["Hotaru", "蛍", "#3ddc84"], ["Orbite 1987", "軌", "#ff8a3d"], ["Citadelle de givre", "城", "#c9a24d"], ["Borne 8-bit", "遊", "#ff5ea8"], ["Nocturne", "月", "#e9cf8a"]];
  const NU_EXPR = ["doux", "sourire", "etoiles", "cool", "sourire", "etoiles", "focus", "sourire", "cool", "etoiles", "sourire", "etoiles"];
  const NU_DURS = [560, 470, 400, 340, 290, 250, 220, 200, 185, 170, 160, 150];
  const NU_PAS = []; let nuT = 250; NU.forEach((_, i) => { NU_PAS.push(nuT); nuT += NU_DURS[i]; }); const NU_FIN = nuT;
  const DUREE = { coeur: 4600, const: 4600, neb: 4700, fente: 4500, eclipse: 4700, sakura: 4700, nuancier: NU_FIN + 1750 };

  async function scene(kind, t) {
    const [dort, eveil] = await Promise.all([bunny("endormi", t.acc, t.clair), bunny("sourire", t.acc, t.clair)]);
    const bun = `<div class="bunny"><img src="${dort}" alt=""><img class="ev" src="${eveil}" alt=""></div>`, titre = `<div class="titre">STATION NEXUS<small>TECHNOLOGIE NX</small></div>`;
    const pretF = (L) => Promise.race([Promise.all(L.map((x) => { const u = (x.match(/url\("([^"]+)"\)/) || [])[1]; return u ? charge(u) : 0; })), new Promise((ok) => setTimeout(ok, 900))]); // le fond arrive avec la scène, jamais au milieu
    const fond = (fam) => { const f = fonds(fam, t.acc)[0]; return f ? `<i class="fond" style='${f}'></i>` : ""; };
    await pretF([...fonds({ coeur: "horizon", const: "astre", fente: "astre", neb: "nebuleuse", eclipse: "nebuleuse" }[kind] || "astre", t.acc, kind === "neb" ? 3 : kind === "sakura" || kind === "nuancier" ? 0 : 1), masque("glare-etoile.webp"), ...(kind === "coeur" ? [masque("glare-trainee.webp")] : [])]);
    let k = "", vars = "--yeux:3s;--tt:3.1s";
    if (kind === "coeur") { k = `${fond("horizon")}<i class="voile"></i><i class="halo"></i><i class="conduit g"></i><i class="conduit d"></i>${bun}<div class="anneau"><i class="seg"></i><i class="seg"></i><i class="seg"></i><i class="seg"></i><i class="point"></i></div><i class="eclat trainee" style='${masque("glare-trainee.webp")}'></i><i class="eclat etoile" style='${masque("glare-etoile.webp")}'></i>`; vars = "--yeux:3s;--tt:3.15s"; }
    if (kind === "const") { const r = rng(7), et = Array.from({ length: 70 }, () => `<i style="left:${(r() * 100).toFixed(1)}%;top:${(r() * 100).toFixed(1)}%;opacity:${(0.15 + r() * 0.5).toFixed(2)};transform:scale(${(0.5 + r()).toFixed(2)})"></i>`).join("");
      k = `${fond("astre")}<i class="voile"></i><div class="ciel" style="position:absolute">${et}</div><i class="halo"></i>${bun}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline pathLength="1" points="${[...CONTOUR, CONTOUR[0]].map((p) => p.join(",")).join(" ")}"/>${CONTOUR.map((p, i) => `<circle class="et" cx="${p[0]}" cy="${p[1]}" r=".9" style="animation-delay:${(0.35 + i * 0.06).toFixed(2)}s"/>`).join("")}</svg><i class="eclat etoile" style='${masque("glare-etoile.webp")}'></i>`; vars = "--yeux:2.95s;--tt:3.15s"; }
    if (kind === "neb") { const c = fonds("nebuleuse", t.acc, 3), cc = (i) => (c[i] ? ` style='${c[i]}'` : "");
      k = `<i class="couche nb1"${cc(1)}></i><i class="couche nb2"${cc(2)}></i><i class="couche nb3"${cc(0)}></i><i class="voile"></i><i class="halo"></i>${bun}<i class="eclat etoile" style='${masque("glare-etoile.webp")}'></i>`; vars = "--yeux:3.1s;--tt:3.2s"; }
    if (kind === "fente") { k = `${fond("astre")}<i class="voile"></i><i class="colonne"></i><i class="halo"></i>${bun}<i class="eclat etoile" style='${masque("glare-etoile.webp")}'></i><i class="vg"></i><i class="vd"></i><i class="ligne"></i>`; vars = "--yeux:3s;--tt:3.05s"; }
    if (kind === "eclipse") { const f = fonds("nebuleuse", t.acc)[0]; k = `${f ? `<i class="fond" style='${f}'></i>` : ""}<i class="voile"></i><i class="halo"></i><i class="couronne"></i>${bun}<i class="astre"></i><i class="eclat croix" style='${masque("glare-etoile.webp")}'></i>`; vars = "--yeux:3.15s;--tt:3.2s"; }
    let run = null;
    if (kind === "sakura") { const EX = ["doux", "etoiles", "focus", "endormi", "sourire", "clin"], im = await Promise.all(EX.map((e) => bunny(e, t.acc, t.clair)));
      const pl = Array.from({ length: 10 }, (_, i) => `<i style="left:${(i * 41 + 9) % 100}%;animation-delay:${(0.3 + i * 0.45).toFixed(2)}s"></i>`).join("");
      const ge = Array.from({ length: 9 }, (_, i) => `<i style="--a:${i * 40}deg;--d:${(i % 3) * 30}ms"></i>`).join("");
      k = `<i class="voile"></i><i class="halo"></i><div class="pluie" style="position:absolute">${pl}</div><div class="bunny"><div class="tete">${EX.map((e, i) => `<img data-e="${e}" src="${im[i]}" alt="">`).join("")}</div><i class="petale"></i><div class="gerbe" style="position:absolute">${ge}</div></div>`; vars = "--tt:2.5s";
      const SEQ = [[0, "doux"], [400, "etoiles"], [1700, "focus"], [1950, "endormi"], [2150, "sourire"], [2800, "clin"], [3300, "sourire"], [3800, "doux"]];
      run = (el, tm) => SEQ.forEach(([ms, e]) => tm.push(setTimeout(() => el.querySelectorAll(".tete img").forEach((x) => x.classList.toggle("on", x.dataset.e === e)), ms))); }
    if (kind === "nuancier") {
      const fonce = (c) => { const [r, g, b] = hexRGB(c); return `rgb(${Math.round(6 + r * 0.14)},${Math.round(7 + g * 0.14)},${Math.round(10 + b * 0.14)})`; };
      const im = await Promise.all(NU.map(([, , c], i) => bunny(NU_EXPR[i], c, "#f6efe3"))), fin = await Promise.all(["endormi", "etoiles", "clin", "doux"].map((e) => bunny(e, t.acc, t.clair)));
      k = `<i class="voile" style="opacity:.6"></i><div class="bunny"><img src="${fin[0]}" alt=""></div><div class="nom"></div><div class="compte"></div>`; vars = `--tt:${(NU_FIN + 150) / 1000}s`;
      run = (el, tm) => { const s0 = el.querySelector(".nxd"), img = s0.querySelector(".bunny img"), bun = s0.querySelector(".bunny"), nom = s0.querySelector(".nom"), cpt = s0.querySelector(".compte");
        NU.forEach(([n, kj, c], i) => tm.push(setTimeout(() => { s0.style.setProperty("--acc", c); s0.style.backgroundColor = fonce(c); img.src = im[i]; bun.classList.remove("bob"); void bun.offsetWidth; bun.classList.add("bob");
          nom.innerHTML = `<b>${n}</b><span>${kj}</span>`; nom.classList.remove("pop"); void nom.offsetWidth; nom.classList.add("pop"); cpt.textContent = `${String(i + 1).padStart(2, "0")} / ${NU.length}`; }, NU_PAS[i])));
        tm.push(setTimeout(() => { s0.classList.add("fin"); s0.style.setProperty("--acc", t.acc); s0.style.backgroundColor = t.bg; img.src = fin[1]; bun.classList.remove("bob"); void bun.offsetWidth; bun.classList.add("bob"); }, NU_FIN));
        tm.push(setTimeout(() => { img.src = fin[2]; }, NU_FIN + 600)); tm.push(setTimeout(() => { img.src = fin[3]; }, NU_FIN + 1050)); }; }
    return { html: `<div class="nxd ${kind}" style="--acc:${t.acc};--clair:${t.clair};--bg:${t.bg};${vars}">${k}${titre}</div>`, run };
  }

  // joue une scène dans el ; opts.delay retarde le départ (calage sur le son) ; renvoie de quoi l'arrêter
  function play(kind, el, opts = {}, done) {
    let fini = false, tm = [];
    const cs = getComputedStyle(el), lire = (v, d) => (cs.getPropertyValue(v) || "").trim() || d;
    let t = { acc: opts.acc || lire("--acc", "#e2453a"), bg: opts.bg || lire("--bg", "#0a0a0a"), clair: opts.clair || lire("--paper", "#f1ebe0") };
    // règle de Brichel : un splash reste toujours un espace sombre, même sur un thème clair
    if (lumi(hexRGB(t.bg)) > 0.5) t = { bg: "#06070a", clair: "#f1ebe0", acc: t.acc };
    if (lumi(hexRGB(t.clair)) < 0.5) t.clair = "#f1ebe0";
    scene(kind, t).then(({ html, run }) => { if (fini) return; el.insertAdjacentHTML("beforeend", html); const s = el.lastElementChild; opts.depart && opts.depart();
      tm.push(setTimeout(() => { void s.offsetWidth; s.classList.add("jouer"); if (run) run(el, tm); tm.push(setTimeout(() => { if (!fini) { fini = true; done && done(); } }, DUREE[kind] || 4600)); }, Math.max(0, opts.delay || 0))); });
    return () => { fini = true; tm.forEach(clearTimeout); };
  }
  // pour les essais : arrêter une scène à un instant donné
  const figer = (el, ms) => { const s = el.querySelector(".nxd"); if (s) s.getAnimations({ subtree: true }).forEach((a) => { a.pause(); a.currentTime = ms; }); };
  window.NXD = { play, figer, PAS: NU_PAS, SCENES: Object.keys(DUREE) };
})();
