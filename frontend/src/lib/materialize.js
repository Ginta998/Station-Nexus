/* ===== Matérialisation : l'entrée dans une Station, en cinq styles au choix de l'artiste =====
   Tout est peint sur un canvas, comme un plan de cinéma : bandes noires, léger travelling, grain, vignette.
   futur : la Station se résout de la mosaïque à l'image nette · peinture : l'aquarelle s'étend et révèle l'image
   cozy : une bulle feutrée s'ouvre dans des lumières douces · fantasy : des lucioles d'or ouvrent une fente de lumière
   dark : dans le noir, une flamme vacillante éclaire peu à peu la Station. Touche l'écran pour passer. */
const NXMat=window.NXMat=(()=>{
 const STYLES={futur:"Futuriste",peinture:"Peinture",cozy:"Cozy",fantasy:"Fantasy",dark:"Dark fantasy"};
 const DESC={futur:"La Station se résout, de la mosaïque à l'image nette.",peinture:"L'aquarelle s'étend sur le papier et révèle la Station.",cozy:"Une bulle feutrée s'ouvre dans des lumières douces.",fantasy:"Des lucioles d'or ouvrent une fente de lumière.",dark:"Dans le noir, une flamme éclaire peu à peu la Station."};
 const DUR=3000;
 let ac=null;const A=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==="suspended")ac.resume()}catch(_){}return ac};
 const on=()=>{try{return localStorage.getItem("nx_sfx")!=="0"&&(typeof sfxOn==="undefined"||sfxOn)}catch(_){return true}};
 function tone(f,{t=0,d=.5,g=.05,type="sine",to}={}){const c=A();if(!c||!on())return;const o=c.createOscillator(),G=c.createGain(),s=c.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+d);G.gain.setValueAtTime(.0001,s);G.gain.exponentialRampToValueAtTime(g,s+Math.min(.25,d/3));G.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(G).connect(c.destination);o.start(s);o.stop(s+d+.05)}
 function air({t=0,d=1.5,g=.03,f=800,to,type="lowpass"}={}){const c=A();if(!c||!on())return;const n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=(l+.02*(Math.random()*2-1))/1.02;a[i]=l*3.5}const s=c.createBufferSource(),F=c.createBiquadFilter(),G=c.createGain(),st=c.currentTime+t;s.buffer=b;F.type=type;F.frequency.setValueAtTime(f,st);if(to)F.frequency.exponentialRampToValueAtTime(to,st+d);G.gain.setValueAtTime(.0001,st);G.gain.exponentialRampToValueAtTime(g,st+d*.4);G.gain.exponentialRampToValueAtTime(.0001,st+d);s.connect(F).connect(G).connect(c.destination);s.start(st);s.stop(st+d+.05)}
 const SND={
  futur(){air({d:2,g:.04,f:300,to:2200,type:"bandpass"});tone(220,{d:2.4,g:.035,to:330});[0,1,2,3].forEach(i=>tone([880,1175,1319,1760][i],{t:.5+i*.28,d:.5,g:.012}));tone(523,{t:1.9,d:1.6,g:.03,type:"triangle"});tone(784,{t:1.95,d:1.4,g:.02,type:"triangle"})},
  peinture(){air({d:2.6,g:.035,f:1800,to:900,type:"bandpass"});[392,494,587,740].forEach((f,i)=>tone(f,{t:1.2+i*.12,d:1.8,g:.022,type:"triangle"}))},
  cozy(){[659,784,988,1175].forEach((f,i)=>tone(f,{t:.3+i*.16,d:.9,g:.025,type:"triangle"}));air({d:2.4,g:.015,f:1200});tone(1319,{t:1.6,d:1.4,g:.018})},
  fantasy(){air({d:2.6,g:.02,f:5000,to:2500,type:"bandpass"});[523,659,784,1047,1319].forEach((f,i)=>tone(f,{t:.4+i*.2,d:1.6,g:.02,type:"triangle"}));tone(262,{t:1.7,d:2,g:.04});tone(392,{t:1.7,d:2,g:.025})},
  dark(){tone(55,{d:3,g:.06,to:52});tone(82,{d:3,g:.025,type:"triangle"});air({d:3,g:.05,f:240,to:420});air({t:1.4,d:.9,g:.04,f:900,type:"bandpass"});tone(110,{t:1.9,d:1.8,g:.035})}};
 const CSS=`#nxmat{position:fixed;inset:0;z-index:9999;overflow:hidden;cursor:pointer;background:#000}
 #nxmat canvas{position:absolute;inset:0;width:100%;height:100%}
 #nxmat .cap{position:absolute;left:0;right:0;bottom:13%;text-align:center;color:#fff;opacity:0;pointer-events:none;text-shadow:0 2px 18px rgba(0,0,0,.55)}
 #nxmat .cap small{display:block;font:500 10px/1 "Space Mono",ui-monospace,monospace;letter-spacing:.42em;opacity:.8;margin-bottom:10px}
 #nxmat .cap b{display:block;font-family:Michroma,sans-serif;font-weight:400;font-size:clamp(22px,5vw,42px);letter-spacing:.3em;transition:letter-spacing 1.4s cubic-bezier(.2,.8,.2,1)}
 #nxmat.cap-on .cap{opacity:1;transition:opacity .9s ease}#nxmat.cap-on .cap b{letter-spacing:.06em}
 #nxmat .skip{position:absolute;right:16px;bottom:calc(14px + env(safe-area-inset-bottom));font:500 9px/1 "Space Mono",monospace;letter-spacing:.24em;color:#fff;opacity:.4}
 #nxmat.out{opacity:0;transition:opacity .6s ease}#nxmat.live{background:transparent}`;
 function css(){if(document.getElementById("nxmat-css"))return;const s=document.createElement("style");s.id="nxmat-css";s.textContent=CSS;document.head.appendChild(s)}
 const ease=t=>t<0?0:t>1?1:1-Math.pow(1-t,3),inout=t=>t<0?0:t>1?1:t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,cl=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
 function grainTile(){const g=document.createElement("canvas");g.width=g.height=160;const x=g.getContext("2d"),d=x.createImageData(160,160);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);return g}
 function play(style,o={},done){style=STYLES[style]?style:"futur";css();const old=document.getElementById("nxmat");if(old)old.remove();
  const el=document.createElement("div");el.id="nxmat";if(o.live)el.classList.add("live");el.setAttribute("role","status");el.setAttribute("aria-label","Entrée dans "+(o.title||"la Station"));
  el.innerHTML=`<canvas></canvas><div class="cap"><small>${String(o.sub||"STATION").replace(/</g,"&lt;")}</small><b>${String(o.title||"").replace(/</g,"&lt;")}</b></div><span class="skip">TOUCHE POUR PASSER</span>`;
  document.body.appendChild(el);const cv=el.querySelector("canvas"),x=cv.getContext("2d");const dp=Math.min(2,devicePixelRatio||1);let W,H;const R=()=>{W=cv.width=innerWidth*dp;H=cv.height=innerHeight*dp};R();
  const img=new Image();let ok=false;img.onload=()=>{ok=true};if(o.img)img.src=o.img;const grain=grainTile();const small=document.createElement("canvas"),sx=small.getContext("2d");const mask=document.createElement("canvas"),mx=mask.getContext("2d");
  const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(7);
  const P=Array.from({length:90},()=>({x:rnd(),y:rnd(),r:rnd(),s:rnd(),a:rnd()*6.28}));
  const blots=Array.from({length:34},()=>({x:rnd(),y:rnd(),d:rnd(),r:.1+rnd()*.2}));
  function cover(c,zoom=1){if(!ok)return;const s=Math.max(W/img.width,H/img.height)*zoom,w=img.width*s,h=img.height*s;c.drawImage(img,(W-w)/2,(H-h)/2,w,h)}
  function fallback(c,col){const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,col[0]);g.addColorStop(1,col[1]);c.fillStyle=g;c.fillRect(0,0,W,H)}
  function photo(c,t,zoom){if(ok)cover(c,zoom);else fallback(c,["#2a3346","#0d1018"])}
  function toSmall(zoom,fill){small.width=W;small.height=H;sx.globalCompositeOperation="source-over";sx.clearRect(0,0,W,H);if(ok){const s=Math.max(W/img.width,H/img.height)*zoom,w=img.width*s,h=img.height*s;sx.drawImage(img,(W-w)/2,(H-h)/2,w,h)}else{sx.fillStyle=fill;sx.fillRect(0,0,W,H)}}
  function finish(t){if(o.live&&t>2.8)return;const v=x.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.75);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,.5)");x.fillStyle=v;x.fillRect(0,0,W,H);
   x.globalAlpha=.06;x.globalCompositeOperation="overlay";x.fillStyle=x.createPattern(grain,"repeat");x.save();x.translate(-(Math.random()*160|0),-(Math.random()*160|0));x.fillRect(0,0,W+160,H+160);x.restore();x.globalAlpha=1;x.globalCompositeOperation="source-over";
   const lb=H*.07*(1-ease(cl(t,2.3,3)));x.fillStyle="#000";x.fillRect(0,0,W,lb);x.fillRect(0,H-lb,W,lb)}
  /* Chaque style = un fond, un masque de révélation (blanc = révélé) et des décors par-dessus.
     Mode image : le masque découpe l'image. Mode « live » : le masque perce le voile, la vraie Station apparaît derrière. */
  const edge=[];const tiles=[];{const n=14;for(let i=0;i<n*24;i++)tiles.push(rnd())}
  const ST={
   futur:{bg(t){x.fillStyle="#e7eaee";x.fillRect(0,0,W,H);const g=ease(cl(t,0,1));x.strokeStyle=`rgba(30,38,48,${.12*(1-cl(t,1.8,2.4))})`;x.lineWidth=dp;const s=64*dp;for(let i=W/2%s;i<W;i+=s){x.beginPath();x.moveTo(i,H/2-H*g/2);x.lineTo(i,H/2+H*g/2);x.stroke()}for(let j=H/2%s;j<H;j+=s){x.beginPath();x.moveTo(W/2-W*g/2,j);x.lineTo(W/2+W*g/2,j);x.stroke()}},
    mask(c,t){edge.length=0;const s=64*dp,cols=Math.ceil(W/s)+1,rows=Math.ceil(H/s)+1,k=cl(t,.9,2.5);c.fillStyle="#fff";let i=0;for(let a=0;a<cols;a++)for(let b=0;b<rows;b++){const cx=a*s-((s-W/2%s)%s),cy=b*s-((s-H/2%s)%s);const d=Math.hypot(cx-W/2,cy-H/2)/Math.hypot(W/2,H/2);const th=d*.6+tiles[i++%tiles.length]*.4;const p=cl(k,th*.85,th*.85+.15);if(p>0){const m=s*p;c.globalAlpha=Math.min(1,p*1.4);c.fillRect(cx+(s-m)/2,cy+(s-m)/2,m,m)}if(p>0&&p<1)edge.push([cx,cy,s,p])}c.globalAlpha=1},
    deco(t){
     // un anneau d'allumage, une ligne de scan qui balaie l'écran, puis chaque tuile qui s'allume dans un éclat cyan
     const r0=cl(t,.05,.7);if(r0>0&&r0<1){x.strokeStyle=`rgba(80,220,255,${.8*(1-r0)})`;x.lineWidth=2*dp;x.beginPath();x.arc(W/2,H/2,Math.max(W,H)*.6*ease(r0),0,6.29);x.stroke()}
     const sc=cl(t,.25,1.1);if(sc>0&&sc<1){const y=H*inout(sc);const g=x.createLinearGradient(0,y-60*dp,0,y+4*dp);g.addColorStop(0,"rgba(80,220,255,0)");g.addColorStop(1,"rgba(120,235,255,.55)");x.fillStyle=g;x.fillRect(0,y-60*dp,W,64*dp);x.fillStyle="rgba(200,250,255,.9)";x.fillRect(0,y,W,1.5*dp)}
     edge.forEach(([cx,cy,s,p])=>{const a=Math.sin(p*Math.PI);x.strokeStyle=`rgba(110,230,255,${.9*a})`;x.lineWidth=1.5*dp;x.strokeRect(cx+1,cy+1,s-2,s-2);x.fillStyle=`rgba(160,240,255,${.25*a})`;x.fillRect(cx,cy,s,s)});
     const hud=1-cl(t,2.2,2.7);if(hud>0){x.strokeStyle=`rgba(30,38,48,${.55*hud})`;x.lineWidth=1.5*dp;const m=22*dp,L=26*dp;[[m,m,1,1],[W-m,m,-1,1],[m,H-m,1,-1],[W-m,H-m,-1,-1]].forEach(([a,b,u,v])=>{x.beginPath();x.moveTo(a,b+L*v);x.lineTo(a,b);x.lineTo(a+L*u,b);x.stroke()})}
     x.fillStyle=`rgba(30,38,48,${.7*(1-cl(t,2,2.5))})`;x.font=`${10*dp}px "Space Mono",monospace`;x.fillText("SYNCHRONISATION  "+String(Math.round(ease(cl(t,.2,2.5))*100)).padStart(3,"0")+" %",24*dp,40*dp)}},
   peinture:{bg(t){x.fillStyle="#efe8d8";x.fillRect(0,0,W,H);x.globalAlpha=.22;x.globalCompositeOperation="multiply";x.fillStyle=x.createPattern(grain,"repeat");x.fillRect(0,0,W,H);x.globalCompositeOperation="source-over";x.globalAlpha=1},
    mask(c,t){const M=Math.max(W,H);blots.forEach(b=>{const k=inout(cl(t,.4+b.d*1.6,1.3+b.d*1.6));if(k<=0)return;const r=b.r*M*k,cx=b.x*W,cy=b.y*H;const g=c.createRadialGradient(cx,cy,r*.35,cx,cy,r);g.addColorStop(0,"#fff");g.addColorStop(.75,"rgba(255,255,255,.85)");g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.beginPath();c.arc(cx,cy,r,0,6.29);c.fill()});if(t>2.3){c.fillStyle=`rgba(255,255,255,${ease(cl(t,2.3,2.9))})`;c.fillRect(0,0,W,H)}},deco(){}},
   cozy:{bg(t){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#ffd9c2");g.addColorStop(1,"#fff1dc");x.fillStyle=g;x.fillRect(0,0,W,H)},
    mask(c,t){const k=inout(cl(t,.8,2.6));const rr=Math.max(W,H)*.9*k;if(rr<1)return;const g=c.createRadialGradient(W/2,H*.48,rr*.8,W/2,H*.48,rr);g.addColorStop(0,"#fff");g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.beginPath();c.arc(W/2,H*.48,rr,0,6.29);c.fill()},
    deco(t){P.slice(0,26).forEach(p=>{const yy=((p.y*H-t*30*dp*(.4+p.s))%H+H)%H,r=(18+p.r*46)*dp;const gg=x.createRadialGradient(p.x*W,yy,0,p.x*W,yy,r);gg.addColorStop(0,`rgba(255,255,255,${.4*(1-cl(t,2,2.8))})`);gg.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=gg;x.beginPath();x.arc(p.x*W,yy,r,0,6.29);x.fill()})}},
   fantasy:{bg(t){x.fillStyle="#060a1a";x.fillRect(0,0,W,H)},
    mask(c,t){const k=inout(cl(t,1.5,2.6));if(k<=0)return;const w=W*k;const g=c.createLinearGradient(W/2-w/2-20*dp,0,W/2+w/2+20*dp,0);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.06,"#fff");g.addColorStop(.94,"#fff");g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.fillRect(W/2-w/2-20*dp,0,w+40*dp,H)},
    deco(t){const k1=ease(cl(t,0,1.3));P.forEach(p=>{const a=p.a+t*(.6+p.s),rad=Math.max(W,H)*(.55+p.r*.3)*(1-k1)+8*dp,px=W/2+Math.cos(a)*rad,py=H/2+Math.sin(a)*rad*.7;x.fillStyle=`rgba(255,${210+p.s*40|0},140,${.85*(1-cl(t,1.5,1.9))})`;x.beginPath();x.arc(px,py,(1+p.r*2)*dp,0,6.29);x.fill()});
     const star=cl(t,1.1,1.5)*(1-cl(t,1.6,2));if(star>0){const sg=x.createRadialGradient(W/2,H/2,0,W/2,H/2,90*dp);sg.addColorStop(0,`rgba(255,240,200,${star})`);sg.addColorStop(1,"rgba(255,240,200,0)");x.fillStyle=sg;x.fillRect(0,0,W,H)}
     const k2=inout(cl(t,1.5,2.6));if(k2>0&&k2<1){const w=W*k2,e=Math.max(2*dp,26*dp*(1-k2));[W/2-w/2,W/2+w/2].forEach(ex=>{const lg=x.createLinearGradient(ex-e*3,0,ex+e*3,0);lg.addColorStop(0,"rgba(255,230,170,0)");lg.addColorStop(.5,`rgba(255,236,190,${.9*(1-cl(t,2.4,2.9))})`);lg.addColorStop(1,"rgba(255,230,170,0)");x.fillStyle=lg;x.fillRect(ex-e*3,0,e*6,H)})}}},
   dark:{bg(t){x.fillStyle="#040203";x.fillRect(0,0,W,H);for(let i=0;i<5;i++){const p=P[i];const yy=H*(.9-((t*.05*(1+p.s)+p.y)%1)*.5),r=Math.max(W,H)*(.25+p.r*.2);const sm=x.createRadialGradient(p.x*W,yy,0,p.x*W,yy,r);sm.addColorStop(0,"rgba(60,50,48,.2)");sm.addColorStop(1,"rgba(60,50,48,0)");x.fillStyle=sm;x.fillRect(0,0,W,H)}},
    mask(c,t){const k=inout(cl(t,.6,2.7));const fl=.92+.08*Math.sin(t*23)+.05*Math.sin(t*41+1.3);const rad=Math.max(W,H)*(.07+.95*k)*fl;const g=c.createRadialGradient(W/2,H*.62,rad*.15,W/2,H*.62,rad);g.addColorStop(0,"#fff");g.addColorStop(.6,"rgba(255,255,255,.8)");g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.fillRect(0,0,W,H);if(t>2.4){c.fillStyle=`rgba(255,255,255,${ease(cl(t,2.4,2.95))})`;c.fillRect(0,0,W,H)}},
    deco(t){const k=cl(t,.7,2.6);x.fillStyle=`rgba(255,110,30,${.12*(1-cl(t,2.2,2.9))*k})`;x.fillRect(0,0,W,H);P.slice(0,60).forEach(p=>{const yy=H-((t*(40+p.s*80)*dp+p.y*H)%H),xx=p.x*W+Math.sin(t*2+p.a)*14*dp;x.fillStyle=`rgba(255,${120+p.r*90|0},40,${(.35+p.s*.5)*(1-cl(t,2.5,3))})`;x.beginPath();x.arc(xx,yy,(.6+p.r*1.6)*dp,0,6.29);x.fill()})}}};
  function frame(t){const S=ST[style];S.bg(t);mask.width=W;mask.height=H;mx.clearRect(0,0,W,H);S.mask(mx,t);
   if(o.live){x.globalCompositeOperation="destination-out";x.drawImage(mask,0,0);x.globalCompositeOperation="source-over"}
   else{toSmall(1.08-.08*ease(cl(t,.8,2.8)),"#2a3346");sx.globalCompositeOperation="destination-in";sx.drawImage(mask,0,0);sx.globalCompositeOperation="source-over";x.drawImage(small,0,0)}
   S.deco(t)}
  try{if(o.sound)o.sound(style);else SND[style]()}catch(_){}
  let t0=performance.now();let raf=0,ended=false,capped=false;
  /* en mode live, le voile attend que la Station derrière soit dessinée (deux images calmes, 900 ms au plus) avant de lancer l'horloge */
  let hold=o.live?performance.now():0,calm=0,last=performance.now();
  (function loop(){const now=performance.now();if(hold){calm=now-last<40?calm+1:0;last=now;if(calm>=2&&now-hold>250||now-hold>900){hold=0;t0=now}else t0=now}
   const t=window.__NXMAT_T!=null?window.__NXMAT_T:(now-t0)/1000;x.save();x.clearRect(0,0,W,H);try{frame(t)}catch(_){}x.restore();finish(t);if(!capped&&t>1.9){capped=true;el.classList.add("cap-on")}if(!ended)raf=requestAnimationFrame(loop)})();
  const end=()=>{if(ended)return;ended=true;el.classList.add("out");setTimeout(()=>{cancelAnimationFrame(raf);el.remove();done&&done()},600)};
  el.addEventListener("click",end);addEventListener("resize",R,{once:true});setTimeout(end,matchMedia("(prefers-reduced-motion: reduce)").matches?500:DUR+(o.live?1800:900));return end}
 return{STYLES,DESC,play}})();
export default NXMat;
