/* eslint-disable */
// Copie de la matérialisation du Marketplace (public/marketplace) : même moteur, mêmes cinq styles.
/* ===== Matérialisation : l'entrée dans une Station, en cinq styles au choix de l'artiste =====
   futur (synchronisation façon Animus) · peinture (coups de pinceau) · cozy (douceur, bulles, feuilles)
   fantasy (cercle de runes doré) · dark (braises, sceau, fissures). Touche l'écran pour passer. */
const NXMat=(()=>{
 const STYLES={futur:"Futuriste",peinture:"Peinture",cozy:"Cozy",fantasy:"Fantasy",dark:"Dark fantasy"};
 const DESC={futur:"Le monde se synchronise : éclats, grille, données qui s'assemblent.",peinture:"Des coups de pinceau peignent la Station sous tes yeux.",cozy:"Une bulle douce s'ouvre, des feuilles volent, tout est accueillant.",fantasy:"Un cercle de runes dorées s'allume et ouvre le passage.",dark:"Des braises, un sceau rouge, l'obscurité se fissure."};
 let ctx=null;const ac=()=>{try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();if(ctx.state==="suspended")ctx.resume()}catch(_){}return ctx};
 const on=()=>{try{return localStorage.getItem("nx_sfx")!=="0"&&(typeof sfxOn==="undefined"||sfxOn)}catch(_){return true}};
 function tone(f,{t=0,d=.4,g=.08,type="sine",to}={}){const c=ac();if(!c||!on())return;const o=c.createOscillator(),G=c.createGain(),s=c.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+d);G.gain.setValueAtTime(.0001,s);G.gain.exponentialRampToValueAtTime(g,s+.02);G.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(G).connect(c.destination);o.start(s);o.stop(s+d+.05)}
 function noise({t=0,d=.5,g=.05,f=2000,q=.8,type="bandpass",to}={}){const c=ac();if(!c||!on())return;const n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;const s=c.createBufferSource(),F=c.createBiquadFilter(),G=c.createGain(),st=c.currentTime+t;s.buffer=b;F.type=type;F.frequency.setValueAtTime(f,st);if(to)F.frequency.exponentialRampToValueAtTime(to,st+d);F.Q.value=q;G.gain.setValueAtTime(.0001,st);G.gain.exponentialRampToValueAtTime(g,st+.05);G.gain.exponentialRampToValueAtTime(.0001,st+d);s.connect(F).connect(G).connect(c.destination);s.start(st);s.stop(st+d+.05)}
 const SND={
  futur(){noise({d:1.4,g:.025,f:400,to:2400});tone(110,{d:1.6,g:.06,to:220});[0,1,2,3,4,5].forEach(i=>tone([1319,1568,1760,2093,2349,2637][i],{t:.3+i*.13,d:.25,g:.018}));tone(659,{t:1.5,d:1.2,g:.04,type:"triangle"});tone(988,{t:1.56,d:1,g:.025,type:"triangle"})},
  peinture(){[0,.35,.7,1.05,1.4].forEach((t,i)=>noise({t,d:.45,g:.06,f:1400+i*300,to:600,q:.6}));[392,494,587,784].forEach((f,i)=>tone(f,{t:1.9+i*.07,d:1.6,g:.045,type:"triangle"}))},
  cozy(){[0,.18,.36,.54].forEach((t,i)=>tone([660,784,880,1047][i],{t,d:.18,g:.06,to:[700,820,940,1100][i]}));[523,659,784,1047,1319].forEach((f,i)=>tone(f,{t:1+i*.11,d:.5,g:.05,type:"triangle"}));tone(1568,{t:2,d:.6,g:.04})},
  fantasy(){noise({d:2,g:.03,f:6000,q:.4});[392,523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,{t:.2+i*.16,d:1.2,g:.04,type:"triangle"}));tone(196,{t:2,d:1.6,g:.08});tone(2093,{t:2,d:.8,g:.03})},
  dark(){tone(44,{d:2.4,g:.14,type:"sawtooth",to:38});noise({d:2.2,g:.05,f:180,type:"lowpass"});[.6,1.2,1.6].forEach(t=>noise({t,d:.15,g:.09,f:3000}));tone(110,{t:2,d:.9,g:.12,to:55});noise({t:2,d:.6,g:.12,f:500,type:"lowpass"})}};
 const CSS=`
 #nxmat{position:fixed;inset:0;z-index:9999;overflow:hidden;cursor:pointer;font-family:"Space Mono",ui-monospace,monospace}
 #nxmat canvas{position:absolute;inset:0;width:100%;height:100%}
 #nxmat .art{position:absolute;inset:0;background-size:cover;background-position:center;opacity:0}
 #nxmat .art::after{content:"";position:absolute;left:0;right:0;bottom:0;height:45%;background:linear-gradient(transparent,rgba(0,0,0,.7))}
 #nxmat .cap{position:absolute;z-index:2;color:#fff!important;text-shadow:0 2px 14px rgba(0,0,0,.6);left:50%;bottom:12%;transform:translateX(-50%);text-align:center;opacity:0;white-space:nowrap}
 #nxmat .cap b{display:block;font-family:Michroma,sans-serif;font-weight:400;font-size:clamp(22px,5vw,40px);letter-spacing:.06em}
 #nxmat .cap small{font-size:11px;letter-spacing:.3em}
 #nxmat .skip{position:absolute;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));font-size:10px;letter-spacing:.2em;opacity:.55}
 #nxmat.out{animation:mtOut .5s ease forwards}@keyframes mtOut{to{opacity:0}}
 /* futur */
 #nxmat.futur{background:radial-gradient(circle at 50% 45%,#ffffff,#d7dbe0 70%,#aeb4bb);color:#1d2228}
 #nxmat.futur .art{opacity:0;clip-path:inset(50% 50% 50% 50%);filter:blur(14px);animation:mtFut 1.5s .9s cubic-bezier(.22,.8,.2,1) forwards}
 @keyframes mtFut{0%{opacity:0;clip-path:inset(46% 40% 46% 40%);filter:blur(14px)}40%{opacity:1}100%{opacity:1;clip-path:inset(0 0 0 0);filter:blur(0)}}
 #nxmat.futur .hud{z-index:2;transition:opacity .4s;position:absolute;left:24px;top:calc(24px + env(safe-area-inset-top));font-size:10px;letter-spacing:.22em;line-height:1.9}
 #nxmat.futur .scan{position:absolute;inset:0;background:repeating-linear-gradient(0deg,transparent 0 3px,rgba(0,0,0,.025) 3px 4px);pointer-events:none}
 #nxmat.futur .cap{animation:mtCap .6s 2.1s forwards}
 /* peinture */
 #nxmat.peinture{background:#efe6d2 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3'/%3E%3CfeColorMatrix values='0 0 0 0 .4 0 0 0 0 .32 0 0 0 0 .2 0 0 0 .18 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");color:#2b2118}
 #nxmat.peinture .art{opacity:1;-webkit-mask:var(--msk) center/cover no-repeat;mask:var(--msk) center/cover no-repeat}
 #nxmat.peinture .cap{animation:mtCap .6s 2s forwards;color:#2b2118}
 /* cozy */
 #nxmat.cozy{background:linear-gradient(180deg,#bfe6ff,#ffe9f3 60%,#fff6d8);color:#3b3350}
 #nxmat.cozy .art{opacity:1;clip-path:circle(0% at 50% 52%);animation:mtCozy 1.6s .8s cubic-bezier(.34,1.56,.64,1) forwards}
 @keyframes mtCozy{to{clip-path:circle(80% at 50% 52%)}}
 #nxmat.cozy .bub{position:absolute;left:50%;top:52%;width:120px;height:120px;margin:-60px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,rgba(255,255,255,.4) 40%,rgba(160,210,255,.35));box-shadow:0 10px 30px rgba(120,150,200,.35);animation:mtBub .9s cubic-bezier(.34,1.56,.64,1) both,mtBubOut .45s 1.3s ease forwards}
 @keyframes mtBubOut{to{transform:scale(3);opacity:0}}
 @keyframes mtBub{0%{transform:scale(0)}70%{transform:scale(1.15)}100%{transform:scale(1)}}
 #nxmat.cozy .cap{animation:mtCap .6s 2s forwards;color:#fff;text-shadow:0 2px 12px rgba(60,40,90,.5)}
 /* fantasy */
 #nxmat.fantasy{background:radial-gradient(circle at 50% 50%,#1b2a55,#070b1c 70%);color:#f3dfa2}
 #nxmat.fantasy .ring{position:absolute;left:50%;top:50%;width:min(78vmin,560px);aspect-ratio:1;transform:translate(-50%,-50%) scale(.6);opacity:0;animation:mtRing 2.4s cubic-bezier(.2,.8,.2,1) forwards}
 #nxmat.fantasy .ring svg{width:100%;height:100%;animation:mtSpin 6s linear infinite;filter:drop-shadow(0 0 10px #f3c96a)}
 @keyframes mtRing{0%{opacity:0;transform:translate(-50%,-50%) scale(.5)}30%{opacity:1}80%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-50%) scale(2.4)}}
 @keyframes mtSpin{to{transform:rotate(360deg)}}
 #nxmat.fantasy .art{animation:mtFade .8s 1.95s forwards}
 #nxmat.fantasy .flash{position:absolute;inset:0;background:radial-gradient(circle,rgba(255,246,214,.55),transparent 60%);opacity:0;animation:mtFlash 1.1s 1.8s ease-out}
 #nxmat.fantasy .cap{animation:mtCap .6s 2.1s forwards;text-shadow:0 0 18px #f3c96a}
 /* dark */
 #nxmat.dark{background:radial-gradient(circle at 50% 60%,#2a0b0b,#050203 70%);color:#ffb3a6}
 #nxmat.dark .sig{position:absolute;left:50%;top:48%;width:min(46vmin,320px);aspect-ratio:1;transform:translate(-50%,-50%);opacity:0;animation:mtSig 2.2s ease forwards}
 #nxmat.dark .sig svg{width:100%;height:100%;filter:drop-shadow(0 0 14px #ff2a1a)}
 @keyframes mtSig{0%{opacity:0;transform:translate(-50%,-50%) scale(.9)}30%{opacity:1}50%{opacity:.6}70%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) scale(1.3)}}
 #nxmat.dark .crk{position:absolute;inset:0;width:100%;height:100%}
 #nxmat.dark .crk path{fill:none;stroke:#ff4a2a;stroke-width:2;stroke-dasharray:1200;stroke-dashoffset:1200;filter:drop-shadow(0 0 6px #ff2a1a);animation:mtCrk 1s 1.1s ease-in forwards}
 @keyframes mtCrk{to{stroke-dashoffset:0}}
 #nxmat.dark .art{animation:mtShatter .7s 2.05s forwards}
 @keyframes mtShatter{0%{opacity:0;transform:scale(1.04);filter:blur(8px)}100%{opacity:1;transform:none;filter:none}}
 #nxmat.dark .cap{animation:mtCap .6s 2.2s forwards;text-shadow:0 0 16px #ff2a1a}
 @keyframes mtCap{from{opacity:0;transform:translate(-50%,8px)}to{opacity:1;transform:translate(-50%,0)}}
 @keyframes mtFade{to{opacity:1}}@keyframes mtFlash{0%{opacity:0}30%{opacity:1}100%{opacity:0}}
 @media(prefers-reduced-motion:reduce){#nxmat *{animation-duration:.01s!important;animation-delay:0s!important}}`;
 function css(){if(document.getElementById("nxmat-css"))return;const s=document.createElement("style");s.id="nxmat-css";s.textContent=CSS;document.head.appendChild(s)}
 /* masque de coups de pinceau, dessiné progressivement */
 function brushMask(el,ms){const c=document.createElement("canvas");c.width=480;c.height=320;const x=c.getContext("2d");const strokes=[];for(let i=0;i<9;i++){const y=20+i*36+Math.random()*10;strokes.push({y,w:46+Math.random()*26,dir:i%2?-1:1,wob:Math.random()*20})}const t0=performance.now();
  (function step(){const k=Math.min(1,(performance.now()-t0)/ms);x.clearRect(0,0,480,320);x.lineCap="round";x.strokeStyle="#000";strokes.forEach((s,i)=>{const p=Math.max(0,Math.min(1,k*strokes.length*.9-i*.7));if(p<=0)return;x.lineWidth=s.w;x.beginPath();const x0=s.dir>0?-30:510,x1=x0+s.dir*540*p;x.moveTo(x0,s.y);for(let xx=x0;s.dir>0?xx<=x1:xx>=x1;xx+=s.dir*20)x.lineTo(xx,s.y+Math.sin(xx/40+s.wob)*8);x.stroke()});if(k>.85){x.globalAlpha=(k-.85)/.15;x.fillRect(0,0,480,320);x.globalAlpha=1}el.style.setProperty("--msk",`url(${c.toDataURL()})`);if(k<1&&document.getElementById("nxmat"))requestAnimationFrame(step)})()}
 /* particules : éclats (futur), feuilles (cozy), étincelles (fantasy), braises (dark) */
 function particles(cv,style){const x=cv.getContext("2d");const R=()=>{cv.width=innerWidth*devicePixelRatio;cv.height=innerHeight*devicePixelRatio};R();const W=cv.width,H=cv.height,dp=devicePixelRatio;const P=[];const N={futur:70,cozy:40,fantasy:120,dark:90,peinture:24}[style];
  for(let i=0;i<N;i++){const a=Math.random()*Math.PI*2,r=Math.max(W,H)*(.6+Math.random()*.5);P.push({x:style==="futur"||style==="fantasy"?W/2+Math.cos(a)*r:Math.random()*W,y:style==="futur"||style==="fantasy"?H/2+Math.sin(a)*r:style==="dark"?H+Math.random()*H*.3:style==="cozy"?-Math.random()*H*.6:Math.random()*H,tx:W/2+(Math.random()-.5)*W*.5,ty:H/2+(Math.random()-.5)*H*.5,s:(2+Math.random()*5)*dp,r:Math.random()*6,v:.6+Math.random()*1.4,h:Math.random()})}
  const t0=performance.now();(function loop(){if(!document.getElementById("nxmat"))return;const t=(performance.now()-t0)/1000;x.clearRect(0,0,W,H);if(style==="futur"){const g=Math.min(1,t/1.1),a=.10*(1-Math.max(0,t-1.6));x.strokeStyle=`rgba(40,48,58,${a})`;x.lineWidth=dp;const step=56*dp;for(let gx=W/2%step;gx<W;gx+=step){const h=H*g;x.beginPath();x.moveTo(gx,H/2-h/2);x.lineTo(gx,H/2+h/2);x.stroke()}for(let gy=H/2%step;gy<H;gy+=step){const w=W*g;x.beginPath();x.moveTo(W/2-w/2,gy);x.lineTo(W/2+w/2,gy);x.stroke()}}
   P.forEach(p=>{if(style==="futur"){const k=Math.min(1,t/1.6);const e=1-Math.pow(1-k,3);const px=p.x+(p.tx-p.x)*e,py=p.y+(p.ty-p.y)*e;x.fillStyle=`rgba(60,70,82,${.28*(1-Math.max(0,t-1.4)*1.6)})`;x.save();x.translate(px,py);x.rotate(p.r+t*.6);x.beginPath();x.moveTo(0,-p.s);x.lineTo(p.s*.9,p.s*.6);x.lineTo(-p.s*.9,p.s*.6);x.closePath();x.fill();x.restore()}
    else if(style==="cozy"){p.y+=p.v*dp*1.6;p.x+=Math.sin(t*2+p.r)*dp;x.save();x.translate(p.x,p.y);x.rotate(t+p.r);x.fillStyle=["#9bd17a","#ffb3c7","#ffd36a","#8fd3ff"][Math.floor(p.h*4)];x.beginPath();x.ellipse(0,0,p.s*1.4,p.s*.7,0,0,Math.PI*2);x.fill();x.restore()}
    else if(style==="fantasy"){const k=Math.min(1,t/1.9);const px=p.x+(W/2-p.x)*k*k,py=p.y+(H/2-p.y)*k*k;x.fillStyle=`rgba(255,${200+p.h*55|0},${120+p.h*80|0},${.9*(1-k*.6)})`;x.beginPath();x.arc(px,py,p.s*.45,0,Math.PI*2);x.fill()}
    else if(style==="dark"){p.y-=p.v*dp*2.2;p.x+=Math.sin(t*3+p.r)*dp*.8;x.fillStyle=`rgba(255,${80+p.h*90|0},30,${.8*Math.min(1,t)})`;x.beginPath();x.arc(p.x,p.y,p.s*.35,0,Math.PI*2);x.fill()}
    else if(style==="peinture"){x.fillStyle=`rgba(60,40,25,${.08})`;x.beginPath();x.arc(p.x,p.y,p.s*(2+t*3),0,Math.PI*2);x.fill()}});requestAnimationFrame(loop)})()}
 const RUNES='<svg viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="#f3c96a" stroke-width="1.2"><circle cx="100" cy="100" r="96"/><circle cx="100" cy="100" r="82"/><circle cx="100" cy="100" r="52"/><polygon points="100,18 171,141 29,141"/><polygon points="100,182 29,59 171,59"/></g><g fill="#f3c96a" font-size="10" font-family="serif">'+[..."ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ"].map((r,i)=>{const a=i/24*Math.PI*2;return`<text x="${100+Math.cos(a)*89-3}" y="${100+Math.sin(a)*89+3}">${r}</text>`}).join("")+'</g></svg>';
 const SIGIL='<svg viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="#ff3a24" stroke-width="2"><circle cx="100" cy="100" r="88"/><path d="M100 14 L118 86 L186 100 L118 114 L100 186 L82 114 L14 100 L82 86Z"/><circle cx="100" cy="100" r="28"/><path d="M60 40 L140 160 M140 40 L60 160"/></g></svg>';
 const CRACKS='<svg class="crk" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 48 L38 30 L30 6 M50 48 L66 34 L80 10 M50 48 L70 58 L98 64 M50 48 L44 68 L36 98 M50 48 L26 54 L2 50 M66 34 L74 40 M38 30 L28 32"/></svg>';
 function play(style,o={},done){style=STYLES[style]?style:"futur";css();const old=document.getElementById("nxmat");if(old)old.remove();
  const el=document.createElement("div");el.id="nxmat";el.className=style;el.setAttribute("role","status");el.setAttribute("aria-label","Entrée dans "+(o.title||"la Station"));
  const art=`<div class="art" style="background-image:url('${o.img||""}')"></div>`;
  const cap=`<div class="cap"><small>${o.sub||"STATION"}</small><b>${(o.title||"").replace(/</g,"&lt;")}</b></div>`;
  const extra={futur:`<div class="scan"></div><div class="hud">SYNCHRONISATION<br><span class="pc">000</span> %<br>STATION · ${(o.title||"").toUpperCase().replace(/</g,"")}</div>`,peinture:"",cozy:`<div class="bub"></div>`,fantasy:`<div class="ring">${RUNES}</div><div class="flash"></div>`,dark:`<div class="sig">${SIGIL}</div>${CRACKS}`}[style];
  el.innerHTML=`<canvas></canvas>${style==="cozy"||style==="peinture"||style==="futur"?art+extra:extra+art}${cap}<span class="skip">TOUCHE POUR PASSER</span>`;
  document.body.appendChild(el);particles(el.querySelector("canvas"),style);if(style==="peinture")brushMask(el.querySelector(".art"),2000);
  if(style==="futur"){const pc=el.querySelector(".pc"),t0=performance.now();(function u(){const k=Math.min(1,(performance.now()-t0)/2300);if(pc)pc.textContent=String(Math.round(k*100)).padStart(3,"0");if(k<1&&document.getElementById("nxmat"))requestAnimationFrame(u)})()}
  try{SND[style]()}catch(_){}
  let ended=false;const end=()=>{if(ended)return;ended=true;el.classList.add("out");setTimeout(()=>{el.remove();done&&done()},480)};
  el.addEventListener("click",end);setTimeout(end,matchMedia("(prefers-reduced-motion: reduce)").matches?400:3300);return end}
 return{STYLES,DESC,play}})();

export default NXMat;
