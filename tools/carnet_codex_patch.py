# Le Codex dans le Carnet : un nouveau format de carnet (écrin usiné, pages de verre), avec les sept matières du Codex.
# S'applique à modules/carnet/index.html (essai d'abord, puis le vrai Carnet). Lancer : python3 tools/carnet_codex_patch.py <index.html>
import sys
P = sys.argv[1]; s = open(P, encoding="utf-8").read()
def R(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:90], s.count(a)); s = s.replace(a, b)

CODEX = r'''
/* ================== le Codex : un écrin usiné, des pages de verre ==================
   Sept matières en deux familles. Lames (Lames, Lames fumées, Cristal) : chaque page est une lame de verre au cœur mat.
   Strates (Strates, Céramique, Holo, Circuit) : du verre fumé opaque, imprimé comme un tirage technique.
   Pas d'usure : un objet usiné se lit à sa lumière (reflet de studio, chanfrein poli, contre-jour froid, gravure minuscule). */
const CXT={
 lames:{n:"Lames",d:"Aluminium brossé, verre au cœur mat",fam:"lames",bg:["#50565f","#2b2f35","#1a1d21"],cap:"#c3c9d1",tint:"#8fd3bf",acc:"#9c5b18",ink:"#d3d7dd",glass:["rgba(150,205,185,.55)","rgba(110,165,150,.3)","#121a1a"],tone:"creme"},
 fume:{n:"Lames fumées",d:"Anodisé noir, verre graphite, cœur ivoire",fam:"lames",bg:["#2a2c33","#131418","#08090b"],cap:"#aeb6c4",tint:"#b0a6d8",acc:"#6a4d8c",ink:"#c9c1e0",glass:["rgba(150,155,175,.6)","rgba(46,48,58,.55)","#0c0d11"],tone:"vieilli"},
 cristal:{n:"Cristal",d:"Bloc de cristal, lames claires",fam:"lames",bg:["#2a3746","#111821","#080b10"],cap:"#dbe7f5",tint:"#9cc8f2",acc:"#2f6db3",ink:"#e8f1fb",glass:["rgba(225,238,250,.6)","rgba(150,175,200,.35)","#1a2330"],tone:"blanc"},
 strates:{n:"Strates",d:"Verre fumé opaque, tirage technique",fam:"strates",bg:["#1b1f26","#15181d","#101318"],cap:"#3a3f48",tint:"#e07a3c",acc:"#e07a3c",ink:"#f1f3f6",page:["#1b212a","#12161c","#0e1116"]},
 ceram:{n:"Céramique",d:"Porcelaine mate, aplats d'émail",fam:"strates",bg:["#3a5753","#2f4a46","#243b38"],cap:"#d9d2c4",tint:"#c2643d",acc:"#c2643d",ink:"#f4efe6",page:["#f1ede5","#ebe6dd","#e3ddd2"],light:true},
 holo:{n:"Holo",d:"Métal gravé, film holographique",fam:"strates",bg:["#1a1b21","#121318","#0d0e12"],cap:"#4a4f5a",tint:"#b9a6ff",acc:"#b9a6ff",ink:"#e4e7ec",page:["#24272e","#191b20","#131418"],holo:true},
 circuit:{n:"Circuit",d:"Pistes gravées, diodes",fam:"strates",bg:["#0f1826","#0a1019","#070c13"],cap:"#1d2a3a",tint:"#38d6ff",acc:"#38d6ff",ink:"#c6ecff",page:["#0f1a2b","#0b1422","#09101b"],circuit:true}};
const isCx=cv=>cv&&cv.mat==="codex";
const cxOf=cv=>CXT[cv&&cv.cxt]||CXT.lames;
const isGlass=t=>t==="lame"||t==="strate";
// la matière choisie décide du papier : des lames de verre (Lames) ou des strates de verre fumé (Strates)
function cxPaper(d){if(isCx(d.cover)){const T=cxOf(d.cover);d.paper.type=T.fam==="lames"?"lame":"strate";d.paper.tone=T.fam==="lames"?T.tone:(T.light?"blanc":"noir");d.paper.age=0;d.cover.usure=0}else if(isGlass(d.paper.type)){d.paper.type="standard";if(d.paper.tone==="noir")d.paper.tone="creme"}}
function holoGrad(x,X0,Y0,X1,Y1){const g=x.createLinearGradient(X0,Y0,X1,Y1);["#b9a6ff","#7fe0d6","#ffd58a","#ffb3c7","#b9a6ff"].forEach((c,i)=>g.addColorStop(i/4,c));return g}
function drawCodexCover(x,X,Y,W,H,cv,title){const T=cxOf(cv),u=W/300,R=seeded("cx"+title+cv.cxt);const acc=cv.acc&&cv.acc!=="#141414"&&cv.cxAcc?cv.acc:T.acc;
  x.save();roundRect(x,X,Y,W,H,[3*u,8*u,8*u,3*u]);x.clip();
  let g=x.createLinearGradient(X,Y,X+W*.6,Y+H);g.addColorStop(0,T.bg[0]);g.addColorStop(.48,T.bg[1]);g.addColorStop(1,T.bg[2]);x.fillStyle=g;x.fillRect(X,Y,W,H);
  // la matière : brossé (Lames), reflets de taille (Cristal), trame croisée (Strates, Holo), émail (Céramique), pistes (Circuit)
  if(T.fam==="lames"&&cv.cxt!=="cristal"){for(let i=0;i<W;i+=2*u){x.fillStyle=(i/(2*u)|0)%2?"rgba(255,255,255,.035)":"rgba(0,0,0,.04)";x.fillRect(X+i,Y,u,H)}}
  if(cv.cxt==="cristal"){[[.18,.1],[.58,.06]].forEach(([p,a])=>{const gg=x.createLinearGradient(X,Y,X+W,Y+H*.5);gg.addColorStop(Math.max(0,p-.05),"rgba(255,255,255,0)");gg.addColorStop(p,`rgba(255,255,255,${a})`);gg.addColorStop(p+.05,"rgba(255,255,255,0)");x.fillStyle=gg;x.fillRect(X,Y,W,H)})}
  if(T.fam==="strates"&&!T.light&&!T.circuit){x.save();x.globalAlpha=.06;x.strokeStyle="#fff";x.lineWidth=.8*u;for(let k=-H;k<W;k+=5*u){x.beginPath();x.moveTo(X+k,Y);x.lineTo(X+k+H,Y+H);x.stroke()}x.globalAlpha=.18;x.strokeStyle="#000";for(let k=-H;k<W+H;k+=5*u){x.beginPath();x.moveTo(X+k,Y);x.lineTo(X+k-H,Y+H);x.stroke()}x.restore()}
  if(T.light){const rg=x.createRadialGradient(X+W*.3,Y+H*.12,0,X+W*.3,Y+H*.12,W*.8);rg.addColorStop(0,"rgba(255,255,255,.22)");rg.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=rg;x.fillRect(X,Y,W,H)}
  if(T.circuit){x.save();x.strokeStyle="rgba(56,214,255,.22)";x.lineWidth=1*u;for(let i=0;i<9;i++){let px=X+R()*W,py=Y+R()*H;x.beginPath();x.moveTo(px,py);for(let k=0;k<4;k++){if(R()<.5)px+=(R()-.5)*90*u;else py+=(R()-.5)*90*u;x.lineTo(px,py)}x.stroke();x.fillStyle="rgba(56,214,255,.5)";x.beginPath();x.arc(px,py,1.8*u,0,6.29);x.fill()}x.restore()}
  // une image : elle prend tout le plat, sous le verre (comme une jaquette de VHS)
  const im=cv.art&&cv.art.src?imgCache.get(cv.art.src):null;const hasArt=!!(im&&im.complete&&im.naturalWidth);
  if(hasArt){const k=Math.max(W/im.naturalWidth,H/im.naturalHeight);x.drawImage(im,X+(W-im.naturalWidth*k)/2,Y+(H-im.naturalHeight*k)/2,im.naturalWidth*k,im.naturalHeight*k);
    const sh=x.createLinearGradient(0,Y,0,Y+H);sh.addColorStop(0,"rgba(0,0,0,.16)");sh.addColorStop(.22,"rgba(0,0,0,0)");sh.addColorStop(.5,"rgba(0,0,0,0)");sh.addColorStop(1,T.fam==="strates"?"rgba(6,8,12,.88)":"rgba(4,6,9,.6)");x.fillStyle=sh;x.fillRect(X,Y,W,H)}
  const ttl=(title||"").trim();const showT=cv.titre!=="aucun";
  if(T.fam==="lames"){
    // le cadre usiné, quatre coins de métal poli, une grille de ventilation
    x.strokeStyle="rgba(255,255,255,.18)";x.lineWidth=1*u;x.strokeRect(X+7*u,Y+7*u,W-14*u,H-14*u);x.strokeStyle="rgba(0,0,0,.45)";x.strokeRect(X+8*u,Y+8*u,W-16*u,H-16*u);
    if(cv.cxt!=="cristal"){const cs=30*u,cw=6.6*u;[[X,Y,1,1],[X+W,Y,-1,1],[X,Y+H,1,-1],[X+W,Y+H,-1,-1]].forEach(([a,b,sx,sy])=>{x.save();x.translate(a,b);x.scale(sx,sy);const mg=x.createLinearGradient(0,0,cs,cs);mg.addColorStop(0,"#e3e7ec");mg.addColorStop(.45,"#8a9099");mg.addColorStop(1,"#3a3e45");x.fillStyle=mg;x.beginPath();x.moveTo(0,0);x.lineTo(cs,0);x.lineTo(cs,cw);x.lineTo(cw,cw);x.lineTo(cw,cs);x.lineTo(0,cs);x.closePath();x.fill();x.restore()});
      if(!hasArt)for(let i=0;i<14;i++){x.fillStyle="rgba(10,11,14,.7)";x.fillRect(X+W*.35+i*W*.3/14,Y+H*.075,W*.3/14*.45,6*u)}}
    if(!hasArt&&ttl){fitText(x,ttl[0].toUpperCase(),X+W/2,Y+H*.4,W*.5,H*.24,"Space Grotesk",cv.cxt==="cristal"?"rgba(225,238,252,.45)":"rgba(10,12,16,.55)",false);
      x.save();x.globalAlpha=.25;fitText(x,ttl[0].toUpperCase(),X+W/2,Y+H*.4-1*u,W*.5,H*.24,"Space Grotesk","#ffffff",false);x.restore()}
    if(showT){const pw=W*.72,ph=H*.13,px=X+(W-pw)/2,py=Y+H*.74;x.save();x.shadowColor="rgba(0,0,0,.5)";x.shadowBlur=hasArt?10*u:0;x.fillStyle=cv.cxt==="cristal"?"rgba(16,24,34,.8)":"rgba(18,20,24,.92)";x.fillRect(px,py,pw,ph);x.restore();
      x.strokeStyle="rgba(255,255,255,.14)";x.lineWidth=1*u;x.strokeRect(px+.5*u,py+.5*u,pw-u,ph-u);
      fitText(x,ttl.toUpperCase(),X+W/2,py+ph*.42,pw*.86,ph*.36,"Space Grotesk",T.ink,false);
      x.fillStyle="rgba(150,158,170,.9)";x.font=`500 ${6.5*u}px "Space Mono",monospace`;x.textAlign="center";x.textBaseline="middle";x.fillText("CARNET · CODEX "+T.n.toUpperCase(),X+W/2,py+ph*.78)}
    x.fillStyle="rgba(255,255,255,.28)";x.font=`500 ${4.5*u}px "Space Mono",monospace`;x.textAlign="center";x.fillText("CODEX · STATION NEXUS",X+W/2,Y+H-6*u)
  }else{
    if(!hasArt&&ttl){x.save();x.font=`700 ${H*.26}px "Space Grotesk",sans-serif`;x.textBaseline="top";x.textAlign="left";x.strokeStyle=T.circuit?"rgba(56,214,255,.22)":T.light?"rgba(255,255,255,.2)":"rgba(255,255,255,.14)";x.lineWidth=1*u;x.strokeText(ttl.replace(/^(Le |La |Les |L')/i,"").slice(0,3).toUpperCase(),X-W*.04,Y+H*.05);x.restore()}
    x.fillStyle=hasArt?"#e9edf3":T.light?"#a8c0b9":"#8b93a0";x.font=`500 ${7.5*u}px "Space Mono",monospace`;x.textAlign="right";x.textBaseline="top";x.fillText("CODEX",X+W-12*u,Y+12*u);
    if(showT){const tx=X+16*u,ty=Y+H*.78;x.fillStyle=T.holo?holoGrad(x,tx,0,tx+34*u,0):acc;x.fillRect(tx,ty,34*u,2*u);
      x.save();x.textAlign="left";x.textBaseline="top";let fs=21*u;x.font=`700 ${fs}px "Space Grotesk",sans-serif`;while(x.measureText(ttl).width>W-32*u&&fs>11*u){fs-=1*u;x.font=`700 ${fs}px "Space Grotesk",sans-serif`}x.fillStyle=T.ink;x.fillText(ttl,tx,ty+8*u);
      x.fillStyle=hasArt?"#c3cad6":T.light?"#a8c0b9":"#8b93a0";x.font=`500 ${6.5*u}px "Space Mono",monospace`;x.fillText("CARNET · "+T.n.toUpperCase(),tx,ty+12*u+fs);x.restore()}
  }
  // la précision : le reflet d'une fenêtre de studio, le contre-jour froid à droite, le chanfrein poli
  const rf=x.createLinearGradient(X,Y,X+W,Y+H*.35);rf.addColorStop(.15,"rgba(255,255,255,0)");rf.addColorStop(.26,"rgba(255,255,255,.09)");rf.addColorStop(.31,"rgba(255,255,255,.14)");rf.addColorStop(.36,"rgba(255,255,255,.05)");rf.addColorStop(.46,"rgba(255,255,255,0)");x.fillStyle=rf;x.fillRect(X,Y,W,H);
  const rim=x.createLinearGradient(X+W,0,X+W-10*u,0);rim.addColorStop(0,"rgba(156,196,255,.32)");rim.addColorStop(.3,"rgba(156,196,255,.08)");rim.addColorStop(1,"rgba(156,196,255,0)");x.fillStyle=rim;x.fillRect(X+W-10*u,Y,10*u,H);
  x.restore();
  x.save();roundRect(x,X+1.2*u,Y+1.2*u,W-2.4*u,H-2.4*u,[3*u,8*u,8*u,3*u]);x.strokeStyle=cv.cxt==="cristal"?"rgba(255,255,255,.6)":"rgba(235,240,245,.42)";x.lineWidth=1*u;x.stroke();
  roundRect(x,X,Y,W,H,[3*u,8*u,8*u,3*u]);x.strokeStyle="rgba(0,0,0,.6)";x.lineWidth=1*u;x.stroke();x.restore()}
// la tranche des pages, vue de l'étagère : un bloc de lames régulières qui conduisent la lumière
function drawCodexBlock(x,X0,Y0,w,h,cv,scale){const T=cxOf(cv);x.fillStyle=T.fam==="lames"?"#2b3a37":"#1d2128";x.fillRect(X0,Y0,w,h);const st=Math.max(1.5,2.4*scale);
  for(let i=0;i<w;i+=st){x.fillStyle=(i/st|0)%2?"rgba(0,0,0,.35)":(T.fam==="lames"?rgba(T.tint,.55):"rgba(255,255,255,.22)");x.fillRect(X0+i,Y0,Math.max(.6,st*.35),h)}
  if(T.fam==="strates"){x.fillStyle=T.tint;x.fillRect(X0,Y0+h*.3,w,Math.max(1,scale));x.fillStyle="rgba(127,178,214,.8)";x.fillRect(X0,Y0+h*.62,w,Math.max(1,scale))}
  const gl=x.createLinearGradient(0,Y0,0,Y0+h);gl.addColorStop(.12,"rgba(255,255,255,0)");gl.addColorStop(.2,rgba(T.tint,.25));gl.addColorStop(.34,"rgba(255,255,255,0)");x.fillStyle=gl;x.fillRect(X0,Y0,w,h)}
'''
R('/* ================== couvertures ==================', CODEX + '\n/* ================== couvertures ==================')
R('const MATIERES={cuir:{n:"Cuir",d:"Grain, plis, reflets"},', 'const MATIERES={codex:{n:"Codex",d:"Écrin usiné, pages de verre"},cuir:{n:"Cuir",d:"Grain, plis, reflets"},')
R('function drawCover(x,X,Y,W,H,cv,title){cv=cv||baseCover();', 'function drawCover(x,X,Y,W,H,cv,title){cv=cv||baseCover();if(isCx(cv))return drawCodexCover(x,X,Y,W,H,cv,title);')
# l'étagère : le bloc de lames au lieu du papier, pas de ruban
R('''  x.fillStyle=TONES[c.paper?.tone]?.c==="#1c1b1d"?"#2b2a2c":"#ece4d2";roundRect(x,6*scale,4*scale,W+pad-6*scale,H-8*scale,[2,6*scale,6*scale,2]);x.fill();''',
  '''  if(isCx(c.cover)){x.fillStyle=cxOf(c.cover).bg[1];roundRect(x,6*scale,2*scale,W+pad-6*scale,H-4*scale,[3,8*scale,8*scale,3]);x.fill();drawCodexBlock(x,W-4*scale,6*scale,pad-2*scale,H-12*scale,c.cover,scale);drawCover(x,0,0,W,H,c.cover,c.title);return cv}
  x.fillStyle=TONES[c.paper?.tone]?.c==="#1c1b1d"?"#2b2a2c":"#ece4d2";roundRect(x,6*scale,4*scale,W+pad-6*scale,H-8*scale,[2,6*scale,6*scale,2]);x.fill();''')
# le papier : lames et strates
R('''  carton:{n:"Cartonné",d:"Rigide, la page claque",th:1.5,curl:3,dur:1.25,gl:0}};''',
  '''  carton:{n:"Cartonné",d:"Rigide, la page claque",th:1.5,curl:3,dur:1.25,gl:0},
  lame:{n:"Lame de verre",d:"Codex : un cœur mat serti de verre",th:.55,curl:5,dur:1.1,gl:.2},
  strate:{n:"Strate",d:"Codex : verre fumé opaque",th:.55,curl:5,dur:1.1,gl:.2}};''')
R('''const key=[P.tone,P.motif,type,P.age,cn.cover.rel,W,H].join("|");''', '''const key=[P.tone,P.motif,type,P.age,cn.cover.rel,cn.cover.cxt,W,H].join("|");''')
R('''const x=c.getContext("2d");const dark=P.tone==="noir";x.fillStyle=(TONES[P.tone]||TONES.creme).c;x.fillRect(0,0,W,H);const R=seeded(key);''',
  '''const x=c.getContext("2d");const T=isGlass(type)?cxOf(cn.cover):null;const dark=P.tone==="noir"||(type==="strate"&&!T.light);x.fillStyle=(TONES[P.tone]||TONES.creme).c;x.fillRect(0,0,W,H);const R=seeded(key);
  if(type==="lame"){// la lame : une bordure de verre épais (tranche verte du verre flotté), un cœur mat où vit le dessin
    const m=Math.round(W*.022);let g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,T.glass[0]);g.addColorStop(.03,T.glass[1]);g.addColorStop(.97,T.glass[1]);g.addColorStop(1,T.glass[0]);x.fillStyle=T.glass[2];x.fillRect(0,0,W,H);x.fillStyle=g;x.fillRect(0,0,W,H);
    const hl=x.createLinearGradient(0,0,0,H*.03);hl.addColorStop(0,"rgba(255,255,255,.35)");hl.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=hl;x.fillRect(0,0,W,H*.03);
    x.fillStyle=(TONES[P.tone]||TONES.creme).c;x.fillRect(m,m,W-2*m,H-2*m);x.strokeStyle="rgba(0,0,0,.35)";x.lineWidth=Math.max(1,scale*1.5);x.strokeRect(m,m,W-2*m,H-2*m)}
  if(type==="strate"){const P3=T.page;let g=x.createLinearGradient(0,0,W*.3,H);g.addColorStop(0,P3[0]);g.addColorStop(.6,P3[1]);g.addColorStop(1,P3[2]);x.fillStyle=g;x.fillRect(0,0,W,H);
    const hl=x.createLinearGradient(0,0,0,H*.02);hl.addColorStop(0,T.light?"rgba(255,255,255,.6)":"rgba(255,255,255,.12)");hl.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=hl;x.fillRect(0,0,W,H*.02);
    x.fillStyle=T.holo?holoGrad(x,0,0,W,0):T.tint;x.fillRect(0,0,Math.round(W*.012),H)}''')
R('''  const grainA={standard:.13,japonais:.08,glace:.03,aquarelle:.08,carton:.2}[type];''', '''  const grainA={standard:.13,japonais:.08,glace:.03,aquarelle:.08,carton:.2,lame:.04,strate:.05}[type];''')
R('''  const fib={standard:.5,japonais:1,glace:.1,aquarelle:.3,carton:.9}[type];''', '''  const fib={standard:.5,japonais:1,glace:.1,aquarelle:.3,carton:.9,lame:0,strate:0}[type];''')
R('''  const age=P.age??.3;if(!dark&&age>0){''', '''  const age=isGlass(type)?0:P.age??.3;if(!dark&&age>0){''')
# l'intérieur de la couverture
R('''const ix=ins.getContext("2d");if(V.cn.cover.mat==="marbre")''', '''const ix=ins.getContext("2d");if(isCx(V.cn.cover)){const T=cxOf(V.cn.cover);ix.fillStyle=T.bg[2];ix.fillRect(0,0,covW,covH);for(let i=0;i<covW;i+=3){ix.fillStyle="rgba(255,255,255,.025)";ix.fillRect(i,0,1,covH)}}else if(V.cn.cover.mat==="marbre")''')
# le son : le même geste que le papier, plus feutré, avec une touche futuriste très douce
R('''const SND={standard:{f:2600,g:1,q:.7},''', '''const SND={lame:{f:1700,g:.75,q:.55},strate:{f:1700,g:.75,q:.55},standard:{f:2600,g:1,q:.7},''')
R('''function rustle(k){if(!V.sound)return;const c=ac();if(!c)return;''', '''const glassy=()=>isGlass(V.cn?.paper?.type);
function hum(f0,f1,d,v){if(!V.sound||!glassy())return;const c=ac();if(!c)return;const t=c.currentTime;const os=c.createOscillator(),o2=c.createOscillator();os.type=o2.type="sine";os.frequency.setValueAtTime(f0,t);os.frequency.exponentialRampToValueAtTime(f1,t+d);o2.frequency.setValueAtTime(f0*1.5,t);o2.frequency.exponentialRampToValueAtTime(f1*1.5,t+d);
  const lp=c.createBiquadFilter();lp.type="lowpass";lp.frequency.value=1400;const g=c.createGain(),g2=c.createGain();g2.gain.value=.35;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+d*.35);g.gain.exponentialRampToValueAtTime(.0001,t+d);os.connect(g);o2.connect(g2).connect(g);g.connect(lp).connect(c.destination);os.start(t);o2.start(t);os.stop(t+d+.05);o2.stop(t+d+.05)}
function glide(k=1){const c=ac();if(!c)return;const t=c.currentTime;const s=c.createBufferSource();s.buffer=noiseBuf(c);const lp=c.createBiquadFilter();lp.type="lowpass";lp.Q.value=.4;lp.frequency.setValueAtTime(600,t);lp.frequency.exponentialRampToValueAtTime(2300,t+.2);lp.frequency.exponentialRampToValueAtTime(800,t+.48);
  const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.03*k,t+.12);g.gain.exponentialRampToValueAtTime(.0005,t+.5);s.connect(lp).connect(g).connect(c.destination);s.start(t);s.stop(t+.55);hum(300,520,.42,.022*k)}
function seat(){const c=ac();if(!c)return;const t=c.currentTime;const os=c.createOscillator();os.type="sine";os.frequency.setValueAtTime(170,t);os.frequency.exponentialRampToValueAtTime(92,t+.16);const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.07,t+.008);g.gain.exponentialRampToValueAtTime(.0005,t+.22);os.connect(g).connect(c.destination);os.start(t);os.stop(t+.26);
  const s=c.createBufferSource();s.buffer=noiseBuf(c);const bp=c.createBiquadFilter();bp.type="bandpass";bp.frequency.value=3200;bp.Q.value=2;const g2=c.createGain();g2.gain.setValueAtTime(.012,t);g2.gain.exponentialRampToValueAtTime(.0003,t+.02);s.connect(bp).connect(g2).connect(c.destination);s.start(t);s.stop(t+.04);hum(260,195,.5,.02)}
function rustle(k){if(!V.sound)return;if(glassy()){glide(k);return}const c=ac();if(!c)return;''')
R('''const bp=c.createBiquadFilter();bp.type="bandpass";bp.frequency.value=S.f;bp.Q.value=S.q;const hp=c.createBiquadFilter();hp.type="highpass";hp.frequency.value=600;''', '''const bp=c.createBiquadFilter();bp.type=glassy()?"lowpass":"bandpass";bp.frequency.value=S.f;bp.Q.value=S.q;const hp=c.createBiquadFilter();hp.type="highpass";hp.frequency.value=glassy()?300:600;''')
R('''const pageLand=()=>{const ty=V.cn?.paper?.type;thump(ty==="carton"?1.6:ty==="japonais"?.5:1)};''', '''const pageLand=()=>{const ty=V.cn?.paper?.type;if(isGlass(ty))return seat();thump(ty==="carton"?1.6:ty==="japonais"?.5:1)};''')
# l'atelier de reliure : les styles Codex, la matière du Codex, et rien d'inutile (pas de reliure, fermeture, décorations ni usure)
R('''  {n:"Moleskine",d:"Noir, élastique, ruban",''', '''  {n:"Codex · Lames",d:"Aluminium brossé, verre",v:{mat:"codex",cxt:"lames",color:"#2b2f35",rel:"simple",ferm:"aucune",acc:"#141414",titre:"plaque",police:"sans",art:null,decos:[],usure:0}},
  {n:"Codex · Strates",d:"Verre fumé, tirage technique",v:{mat:"codex",cxt:"strates",color:"#15181d",rel:"simple",ferm:"aucune",acc:"#141414",titre:"plaque",police:"sans",art:null,decos:[],usure:0}},
  {n:"Codex · Circuit",d:"Pistes gravées, diodes",v:{mat:"codex",cxt:"circuit",color:"#0a1019",rel:"simple",ferm:"aucune",acc:"#141414",titre:"plaque",police:"sans",art:null,decos:[],usure:0}},
  {n:"Moleskine",d:"Noir, élastique, ruban",''')
R('''PRESETS.map(p=>tile(p.n,p.d,p.v,false,()=>{d.cover=JSON.parse(JSON.stringify(p.v))}))''', '''PRESETS.map(p=>tile(p.n,p.d,p.v,false,()=>{d.cover=JSON.parse(JSON.stringify(p.v));cxPaper(d)}))''')
R('''Object.entries(MATIERES).map(([k,v])=>{const vv={mat:k};if(MAT_COLOR[k]&&d.cover.mat!==k)vv.color=MAT_COLOR[k];return tile(v.n,v.d,vv,d.cover.mat===k,()=>Object.assign(d.cover,vv))})''',
  '''Object.entries(MATIERES).map(([k,v])=>{const vv={mat:k};if(MAT_COLOR[k]&&d.cover.mat!==k)vv.color=MAT_COLOR[k];if(k==="codex")Object.assign(vv,{cxt:d.cover.cxt||"lames",titre:"plaque",ferm:"aucune",decos:[],usure:0});return tile(v.n,v.d,vv,d.cover.mat===k,()=>{Object.assign(d.cover,vv);cxPaper(d)})})''')
R('''    ["color","Couleurs",''', '''    ["cxt","Matière du Codex",()=>cxOf(d.cover).n,()=>el("div",{},el("p",{class:"m"},"Lames : chaque page est une lame de verre au cœur mat. Strates : du verre fumé opaque, imprimé comme un tirage technique."),el("div",{class:"tiles"},Object.entries(CXT).map(([k,v])=>tile(v.n,v.d,{cxt:k},d.cover.cxt===k,()=>{d.cover.cxt=k;cxPaper(d)}))))],
    ["color","Couleurs",''')
R('''Object.entries(PTYPES).map(([k,v])=>tile(v.n,v.d,{type:k},''', '''Object.entries(PTYPES).filter(([k])=>isGlass(k)===isCx(d.cover)).map(([k,v])=>tile(v.n,v.d,{type:k},''')
R('''for(const[k,label,sum,body,group]of sections){''', '''for(const[k,label,sum,body,group]of sections){if(isCx(d.cover)?["rel","ferm","decos","usure","color"].includes(k):k==="cxt")continue;''')
open(P, "w", encoding="utf-8").write(s); print("ok")
# deux carnets modèles en Codex (pour voir tout de suite le format)
s = open(P, encoding="utf-8").read()
A = '''mk("soutien",I("aq-capri",100,100,1200,{frame:"scotch"}),T("La version finale, pour les soutiens",120,930,{size:48,color:"#2d5fa8"}))]}];'''
assert s.count(A) == 1
s = s.replace(A, A[:-2] + ''',
   {title:"Journal de bord · Codex",cover:{mat:"codex",cxt:"lames",color:"#2b2f35",rel:"simple",ferm:"aucune",acc:"#141414",titre:"plaque",police:"sans",art:null,decos:[],usure:0},paper:{tone:"creme",motif:"ligne",type:"lame",age:0},pub:{on:false,journal:false,oeuvres:false,text:""},
    pages:[mk("prive",T("JOURNAL DE BORD",120,200,{size:90,font:"type",color:"#17191d"}),T("un carnet de verre : chaque page est une lame",130,330,{size:46,color:"#4b4f57"}),I("no-01",120,430,800,{frame:"scotch"}),T("02 h 14 — la station dort, j'écris",130,1120,{size:46,color:"#17191d"})),
     mk("prive",T("Idées",120,140,{size:80,font:"marker",color:"#9c5b18"}),T("- une scène entière dans la soute\\n- la lumière froide des écrans\\n- garder une page vierge pour le plan",130,280,{size:48,w:820,color:"#17191d"}),N(560,860,"tester la page en Strates aussi","#bcd3f5",.05,280))]},
   {title:"Circuit · repérages",cover:{mat:"codex",cxt:"circuit",color:"#0a1019",rel:"simple",ferm:"aucune",acc:"#141414",titre:"plaque",police:"sans",art:{src:"img/no-01.webp",mode:"pleine"},decos:[],usure:0},paper:{tone:"noir",motif:"quadrille",type:"strate",age:0},pub:{on:false,journal:false,oeuvres:false,text:""},
    pages:[mk("prive",T("REPÉRAGES",110,180,{size:96,font:"type",color:"#c6ecff"}),T("le port, la nuit — trois plans",120,310,{size:48,color:"#8fb7d8"}),I("no-01",110,420,820,{frame:"none"}),T("plan 1 : les lanternes dans l'eau",120,1100,{size:46,color:"#c6ecff"})),
     mk("prive",T("Palette",110,140,{size:80,font:"marker",color:"#38d6ff"}),wash(140,380,330,"#38d6ff",90),T("diodes",150,450,{size:40,color:"#c6ecff"}),wash(460,380,650,"#7dffb0",90),T("écrans",470,450,{size:40,color:"#c6ecff"}),wash(780,380,970,"#f2c84b",90),T("lanternes",790,450,{size:40,color:"#c6ecff"}),T("une seule couleur chaude par plan",120,700,{size:46,color:"#c6ecff"}))]}];''')
open(P, "w", encoding="utf-8").write(s); print("modèles ok")
