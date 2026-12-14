/* ================== MANUSCRIT : le carnet de ceux qui écrivent ==================
   Un manuscrit est un carnet (même couverture, même reliure, même papier) avec c.ms : ses chapitres.
   On écrit directement dans les pages : le texte coule de page en page, la page tourne toute seule quand elle est pleine. */
const MSI=(p)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const MSP={plan:'<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/>',
  papier:'<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 12h7M9 16h7"/>',
  texte:'<path d="M4 7V5h11v2M9.5 5v14M7 19h5"/><path d="M14 13v-1.5h7V13M17.5 11.5V19M16 19h3"/>',
  musique:'<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  images:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  publier:'<path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
  lire:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  ecrire:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  imm:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',close:'<path d="M6 6l12 12M18 6L6 18"/>',
  undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
  b:'<path d="M7 4h6a4 4 0 0 1 0 8H7zM7 12h7a4 4 0 0 1 0 8H7z" stroke-width="2.4"/>',i:'<path d="M14 4h-4M14 20h-4M14.5 4l-5 16" stroke-width="2"/>',u:'<path d="M7 4v7a5 5 0 0 0 10 0V4M5 20h14" stroke-width="2"/>',
  scene:'<path d="M4 6h16M4 12h10M4 18h7"/>',sep:'<circle cx="7" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="17" cy="12" r="1.3" fill="currentColor"/>',
  quote:'<path d="M7 7h4v4c0 3-2 5-4 6M15 7h4v4c0 3-2 5-4 6"/>',hl:'<path d="M9 11l-5 5v4h4l5-5"/><path d="M14 6l4 4-6 6-4-4z"/><path d="M14 20h7"/>',
  fix:'<path d="M4 20l7-7"/><path d="M14 4l1.5 3L19 8.5 15.5 10 14 13l-1.5-3L9 8.5 12.5 7z"/>',illu:'<rect x="3" y="5" width="13" height="13" rx="2"/><path d="M3 15l4-4 5 5"/><path d="M19 3v6M16 6h6"/>',
  yt:'<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.3v5.4l4.6-2.7z" fill="currentColor"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>',down:'<path d="M12 5v14M6 13l6 6 6-6"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',swap:'<path d="M4 7h13l-3-3M20 17H7l3 3"/>',cap:'<path d="M4 6h16M4 10h16M4 14h10"/><path d="M14 18h6"/>',
  done:'<path d="M5 12l5 5 9-10"/>',prev:'<path d="M14 6l-6 6 6 6"/>',next:'<path d="M10 6l6 6-6 6"/>',start:'<path d="M6 5v14M18 6l-7 6 7 6"/>',back:'<path d="M15 5l-7 7 7 7"/>',
  rain:'<path d="M7 16a4 4 0 1 1 .7-7.9A6 6 0 0 1 19 10a3.5 3.5 0 0 1-1 6.9"/><path d="M8 19l-1 2M12 18l-1 3M16 19l-1 2"/>',fire:'<path d="M12 21c-4 0-6-2.6-6-6 0-4 4-6 4-10 2.5 1.5 4 4 4 6 1-1 1.5-2 1.5-3 2 1.6 3.5 4.3 3.5 7 0 3.4-2.6 6-7 6z"/>',
  wind:'<path d="M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3M3 12h7"/>',off:'<circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',plus:'<path d="M12 5v14M5 12h14"/>',reliure:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
  station:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',book:'<path d="M4 5.5C7 4 10 4 12 6c2-2 5-2 8-.5V19c-3-1.5-6-1.5-8 .5-2-2-5-2-8-.5z"/><path d="M12 6v13.5"/>',
  min:'<path d="M5 12h14"/>',left:'<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>',just:'<path d="M4 6h16M4 10h16M4 14h16M4 18h16"/>',list:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1" fill="currentColor"/><circle cx="4.5" cy="12" r="1" fill="currentColor"/><circle cx="4.5" cy="18" r="1" fill="currentColor"/>'};
const msEsc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const MSF={literata:{n:"Littéraire",d:"Literata, faite pour les longs textes",f:'"Literata",Georgia,serif'},garamond:{n:"Garamond",d:"Le classique des romans",f:'"EB Garamond",Garamond,Georgia,serif'},sans:{n:"Moderne",d:"Sans empattement, nette",f:'Inter,system-ui,sans-serif'},machine:{n:"Machine à écrire",d:"Chaque lettre frappée",f:'"Courier Prime","Special Elite",monospace'}};
const MSSTATE={brouillon:"Brouillon",station:"Sur ta Station",soutien:"Soutiens"};
const MS={c:null,ci:0,pg:0,pc:1,nv:2,pw:0,ph:0,m:{l:0,r:0,t:0,b:0},tw:0,th:0,lh:28,read:false,leaf:null,saveT:0,lift:0,panel:null,dirty:false,raf:0,fig:null,lastSel:null};
const msFlow=()=>$("#msFlow");
const msCh=()=>MS.c.ms.chapters[MS.ci];
const msDef=(title="Chapitre premier")=>({chapters:[msNewCh(title)],size:LS.get("ms-size",19),font:"literata",lh:1.6,align:"justify",indent:true,typing:false});
function msNewCh(title){return{id:uid(),title,html:`<h1 class="ms-ch">${msEsc(title)}</h1><p><br></p>`,state:"brouillon",pc:1,words:0}}
const msText=html=>{const d=document.createElement("div");d.innerHTML=html;d.querySelectorAll("h1.ms-ch,figure").forEach(x=>x.remove());return d.textContent||""};
const msWords=html=>(msText(html).match(/[\p{L}\p{N}’'-]+/gu)||[]).length;
const msFmtN=n=>n.toLocaleString("fr-FR");

/* ---------- ouvrir ---------- */
async function openMs(c,{read=false}={}){if(!c.ms)c.ms=msDef();MS.c=c;V.cn=c;MS.read=read;MS.panel=null;MS.lift=0;
  MS.ci=clamp(c.ms.last?.ci??0,0,c.ms.chapters.length-1);
  show("#vMs");document.body.classList.add("ms-on");
  $("#msTitle").textContent=c.title;msRail();msPanelClose();
  try{await Promise.race([Promise.all(Object.values(MSF).map(f=>document.fonts.load(`400 20px ${f.f.split(",")[0]}`))),new Promise(r=>setTimeout(r,1500))])}catch(_){}
  msLayout();msLoadCh(MS.ci,c.ms.last?.pg||0);msSetRead(read);msMeasureAll();thump(.5,true)}
function msClose(){msSaveNow();msPanelClose();msHideTools();ambStop();document.body.classList.remove("ms-on");$("#vMs").classList.remove("imm","writing");MS.c=null;show("#vLib");renderShelf()}

/* ---------- mise en page : la taille des pages, les marges, l'interligne ---------- */
function msVars(){const c=MS.c,ms=c.ms,root=$("#vMs");const P=c.paper;const dark=P.tone==="noir"||(P.type==="strate"&&!(cxOf(c.cover)||{}).light);
  MS.lh=Math.max(10,Math.round(ms.size*ms.lh));
  root.style.setProperty("--msz",ms.size+"px");root.style.setProperty("--lh",MS.lh+"px");root.style.setProperty("--mf",(MSF[ms.font]||MSF.literata).f);root.style.setProperty("--malign",ms.align==="left"?"left":"justify");
  const tone=(TONES[P.tone]||TONES.creme).c;root.style.setProperty("--ptone",dark&&P.type==="strate"?"#14171c":tone);
  root.style.setProperty("--mink",dark?"#ece6d9":P.type==="lame"?"#17191d":"#221d18");root.style.setProperty("--ink3",dark?"rgba(236,230,217,.55)":"rgba(34,29,24,.5)");
  root.style.setProperty("--rule",dark?"rgba(200,220,255,.22)":P.motif==="ligne"?"rgba(70,110,170,.38)":"rgba(70,90,120,.26)");root.style.setProperty("--caret",dark?"#9fd0ff":"var(--brand)");
  root.classList.toggle("ms-indent",!!ms.indent);root.classList.toggle("ms-read",MS.read);MS.dark=dark}
function msLayout(){const c=MS.c;if(!c)return;msVars();const body=$("#msBody"),root=$("#vMs");const phone=innerWidth<760;MS.nv=phone?1:2;root.classList.toggle("ms-one",phone);
  const rail=$("#msRail");const railW=phone?0:rail.offsetWidth+20;root.style.setProperty("--railw",railW+"px");if(phone)root.style.setProperty("--railh",rail.offsetHeight+"px");
  const bcs=getComputedStyle(body);const W=body.clientWidth-(phone?0:railW),H=body.clientHeight-(parseFloat(bcs.paddingBottom)||0)-(parseFloat(bcs.paddingTop)||0);const F=FORMATS[c.format]||FORMATS.portrait;const tabw=phone?20:28;root.style.setProperty("--tabw",tabw+"px");
  let pw,ph;if(phone){pw=W-14-tabw;ph=Math.min(H-16,pw*1.9)}else{const aw=W-2*58-tabw,ah=H-28;pw=Math.min(aw/2,ah*F.w/F.h);ph=pw*F.h/F.w;if(pw<260){pw=Math.min(aw/2,260);ph=pw*F.h/F.w}}
  pw=Math.floor(pw);ph=Math.floor(ph);MS.pw=pw;MS.ph=ph;
  const mx=Math.round(pw*(phone?.085:.105)),mt=Math.round(Math.max(30,ph*.075)),mb=Math.round(Math.max(32,ph*.08));
  const lines=Math.max(3,Math.floor((ph-mt-mb)/MS.lh));const th=lines*MS.lh;const extra=ph-mt-mb-th;MS.m={l:mx,r:mx,t:mt+Math.floor(extra/2),b:mb+Math.ceil(extra/2)};MS.tw=pw-2*mx;MS.th=th;
  const book=$("#msBook");book.style.width=pw*MS.nv+"px";book.style.height=ph+"px";root.style.setProperty("--th",th+"px");
  const fl=msFlow();Object.assign(fl.style,{left:mx+"px",top:MS.m.t+"px",width:MS.tw+"px",height:th+"px",columnGap:2*mx+"px"});
  const mf=$("#msMeasure .ms-flow");Object.assign(mf.style,{position:"absolute",left:mx+"px",top:"0px",width:MS.tw+"px",height:th+"px",columnGap:2*mx+"px"});
  MS.paperURL=null;msPaginate(true)}
// le papier du carnet, rendu à la taille exacte de la page (les lignes sont dessinées à part : elles suivent la taille du texte)
function msPaper(){if(MS.paperURL)return MS.paperURL;const c=MS.c;const k=Math.min(1,(MS.pw*(devicePixelRatio>1?1.6:1))/1000);FORMATS._ms={n:"",w:1000,h:Math.round(1000*MS.ph/MS.pw)};
  try{const cv=paperCanvas({format:"_ms",paper:{...c.paper,motif:"uni"},cover:c.cover},k);MS.paperURL=cv.toDataURL("image/jpeg",.86)}catch(_){MS.paperURL=""}return MS.paperURL}
function msCount(fl){const r=document.createRange();r.selectNodeContents(fl);const b=r.getBoundingClientRect();const L=fl.getBoundingClientRect().left-MS.m.l;if(!b.width&&!b.height)return 1;return Math.max(1,Math.floor((b.right-1-L-MS.m.l)/MS.pw)+1)}
function msPaginate(force){const fl=msFlow();const n=msCount(fl);if(!force&&n===MS.pc)return;MS.pc=n;const ch=msCh();if(ch)ch.pc=n;
  const tot=Math.ceil(n/MS.nv)*MS.nv;const pap=$("#msPapers");const url=msPaper();const motif=MS.c.paper.motif;const showLines=["ligne","quadrille","points"].includes(motif);
  if(force||pap.childElementCount!==tot){pap.innerHTML="";for(let i=0;i<tot;i++){const pg=el("div",{class:"ms-pg "+(MS.nv===2?(i%2?"r":"l"):""),style:`left:${i*MS.pw}px;width:${MS.pw}px;${url?`background-image:url(${url})`:""}`});
      if(showLines){const sz=MS.c.ms.size,sh=Math.round((MS.lh-sz)/2+sz*.22);pg.append(el("div",{class:"ms-lines "+motif,style:`left:${MS.m.l-6}px;right:${MS.m.r-6}px;top:${MS.m.t-sh}px;height:${MS.th}px`}))}
      pg.append(el("div",{class:"ms-head",style:`top:${Math.round(MS.m.t*.42)}px`}),el("div",{class:"ms-foot",style:`bottom:${Math.round(MS.m.b*.36)}px`}));pap.append(pg)}}
  $("#msInner").style.width=tot*MS.pw+"px";msHeads();msNum()}
function msOff(ci){let o=0;for(let i=0;i<ci;i++)o+=Math.ceil((MS.c.ms.chapters[i].pc||1)/MS.nv)*MS.nv;return o}
function msHeads(){const ch=msCh();if(!ch)return;const off=msOff(MS.ci);[...$("#msPapers").children].forEach((pg,i)=>{const h=pg.querySelector(".ms-head"),f=pg.querySelector(".ms-foot");h.textContent=i===0?"":(MS.nv===2&&i%2===0)?MS.c.title:ch.title;f.textContent=i<MS.pc?String(off+i+1):""})}
function msTotal(){return MS.c.ms.chapters.reduce((n,ch)=>n+Math.ceil((ch.pc||1)/MS.nv)*MS.nv,0)}
function msNum(){const off=msOff(MS.ci),a=off+MS.pg+1,b=Math.min(off+MS.pg+MS.nv,off+MS.pc);$("#msNum").textContent=(MS.nv===2&&b>a?`p. ${a}–${b}`:`p. ${a}`)+` / ${msTotal()}`;
  const last=MS.ci===MS.c.ms.chapters.length-1;$("#msPrev").disabled=$("#msEdgeL").disabled=MS.pg===0&&MS.ci===0;$("#msNext").disabled=$("#msEdgeR").disabled=MS.pg+MS.nv>=MS.pc&&last;
  $("#msKick").textContent=innerWidth<760?`${MS.read?"Lecture":"Ch."} ${MS.ci+1}/${MS.c.ms.chapters.length}`:`${MS.read?"Lecture":"Manuscrit"} · Chapitre ${MS.ci+1} / ${MS.c.ms.chapters.length}`}
function msSetPg(p){MS.pg=Math.max(0,Math.floor(p/MS.nv)*MS.nv);$("#msInner").style.transform=`translateX(${-MS.pg*MS.pw}px)`;msNum()}
// toutes les pages des autres chapitres, pour numéroter le livre entier
function msMeasureAll(){const mf=$("#msMeasure .ms-flow");MS.c.ms.chapters.forEach((ch,i)=>{if(i===MS.ci)return;mf.innerHTML=ch.html;const L=mf.getBoundingClientRect().left;const r=document.createRange();r.selectNodeContents(mf);const b=r.getBoundingClientRect();ch.pc=b.width?Math.max(1,Math.floor((b.right-1-L)/MS.pw)+1):1;ch.words=msWords(ch.html)});mf.innerHTML="";msHeads();msNum();msTabs()}

/* ---------- chapitres ---------- */
function msLoadCh(ci,pg=0){const c=MS.c;MS.ci=clamp(ci,0,c.ms.chapters.length-1);const ch=msCh();const fl=msFlow();fl.innerHTML=ch.html||"";msFixDom();MS.pc=0;msPaginate(true);msSetPg(Math.min(pg,MS.pc-1));msTabs();c.ms.last={ci:MS.ci,pg:MS.pg}}
function msFixDom(){const fl=msFlow();let h=fl.querySelector("h1.ms-ch");if(!h){h=el("h1",{class:"ms-ch"},msCh().title||"Chapitre");fl.prepend(h)}h.dataset.kick="Chapitre "+(MS.ci+1);if(!h.nextElementSibling)fl.append(el("p",{},el("br")));
  fl.querySelectorAll("figure").forEach(f=>{f.contentEditable="false";const cap=f.querySelector("figcaption");if(cap)cap.contentEditable=MS.read?"false":"true"})}
async function msGoCh(ci,pg=0,{end=false}={}){if(ci<0||ci>=MS.c.ms.chapters.length)return;msSaveNow();const b=$("#msBook");b.classList.add("fade");rustle(.8);await new Promise(r=>setTimeout(r,200));msLoadCh(ci,end?1e6:pg);b.classList.remove("fade");setTimeout(pageLand,160);if(MS.panel)msPanel(MS.panel,true)}
function msTabs(){const t=$("#msTabs");t.innerHTML="";const L=MS.c.ms.chapters;L.forEach((ch,i)=>{const b=el("button",{class:"ms-tab"+(i===MS.ci?" on":""),role:"tab","aria-selected":String(i===MS.ci),"aria-label":`Chapitre ${i+1} : ${ch.title}`,"data-t":ch.title,onclick:()=>i!==MS.ci&&msGoCh(i)},String(i+1));t.append(b)});
  if(!MS.read)t.append(el("button",{class:"ms-tab add",title:"Nouveau chapitre","aria-label":"Nouveau chapitre",onclick:()=>msAddCh()},"+"))}
function msAddCh(){msSaveNow();const L=MS.c.ms.chapters;const ch=msNewCh(`Chapitre ${L.length+1}`);L.push(ch);saveCarnet(MS.c);msGoCh(L.length-1).then(()=>{const h=msFlow().querySelector("h1.ms-ch");msFlow().focus();const r=document.createRange();r.selectNodeContents(h);const s=getSelection();s.removeAllRanges();s.addRange(r)});toast("Nouveau chapitre : tape son titre")}

/* ---------- tourner la page ---------- */
function msClone(idx){const f=el("div",{class:"ms-face"});const cl=$("#msInner").cloneNode(true);cl.removeAttribute("id");cl.querySelectorAll("[id]").forEach(x=>x.removeAttribute("id"));cl.querySelectorAll("[contenteditable]").forEach(x=>x.removeAttribute("contenteditable"));cl.style.transform=`translateX(${-idx*MS.pw}px)`;f.append(cl);return f}
function msBlank(){const f=el("div",{class:"ms-face"});const u=msPaper();if(u)f.style.cssText=`background-image:url(${u});background-size:100% 100%;transform:rotateY(180deg) scaleX(-1)`;return f}
// une feuille entre deux états ; p de 0 (rien) à 1 (tournée)
function msLeaf(dir){if(MS.leaf)return null;const nv=MS.nv,pw=MS.pw,old=MS.pg,neu=old+dir*nv;if(neu<0||neu>=Math.max(MS.pc,1))return null;const book=$("#msBook");
  let slot,origin,front,back,under=null,moveFirst=true;
  if(nv===2){if(dir>0){slot=1;origin="left";front=msClone(old+1);back=msClone(neu);under=[0,old]}else{slot=0;origin="right";front=msClone(old);back=msClone(neu+1);under=[1,old+1]}}
  else if(dir>0){slot=0;origin="left";front=msClone(old);back=msBlank()}else{slot=0;origin="left";front=msClone(neu);back=msBlank();moveFirst=false}
  back.classList.add("b");const leaf=el("div",{class:"ms-leaf",style:`left:${slot*pw}px;width:${pw}px;transform-origin:${origin} center`},front,back);
  let uEl=null;if(under){uEl=el("div",{class:"ms-under",style:`left:${under[0]*pw}px;width:${pw}px`});const f=msClone(under[1]);f.style.backfaceVisibility="visible";uEl.append(f)}
  const cast=el("div",{class:"ms-cast",style:`left:${(nv===2?(dir>0?1:0):0)*pw}px;width:${pw}px`});
  if(uEl)book.append(uEl);book.append(cast,leaf);if(moveFirst)msSetPg(neu);
  const set=p=>{p=clamp(p,0,1);const a=nv===2?(dir>0?-180*p:180*p):(dir>0?-180*p:-180*(1-p));leaf.style.transform=`rotateY(${a}deg)`;const sh=Math.sin(p*Math.PI)*.38;front.style.setProperty("--sh",sh);back.style.setProperty("--sh",sh);cast.style.setProperty("--cast",String(Math.sin(p*Math.PI)*.9));if(nv===1&&dir>0)cast.style.opacity=String(1-p);L.p=p};
  const L={p:0,dir,set,done:false,end(commit){if(L.done)return;L.done=true;leaf.remove();cast.remove();uEl&&uEl.remove();if(commit){if(!moveFirst)msSetPg(neu)}else if(moveFirst)msSetPg(old);MS.leaf=null;const ch=msCh();if(ch)MS.c.ms.last={ci:MS.ci,pg:MS.pg}}};
  set(dir>0||nv===2?0:0);MS.leaf=L;return L}
function msAnim(L,to,dur,cb){const from=L.p,t0=performance.now();const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;const step=now=>{const t=Math.min(1,(now-t0)/dur);L.set(from+(to-from)*ease(t));if(t<1)requestAnimationFrame(step);else cb&&cb()};requestAnimationFrame(step)}
function msTurn(dir,{silent=false}={}){if(MS.leaf)return false;const neu=MS.pg+dir*MS.nv;
  if(neu<0){if(MS.ci>0){msGoCh(MS.ci-1,0,{end:true});return true}return false}
  if(neu>=MS.pc){if(MS.ci<MS.c.ms.chapters.length-1){msGoCh(MS.ci+1,0);return true}return false}
  const L=msLeaf(dir);if(!L)return false;if(!silent)rustle(.9);msAnim(L,1,MS.nv===2?620:520,()=>{L.end(true);pageLand()});return true}
function msJump(pg){pg=Math.floor(pg/MS.nv)*MS.nv;if(pg===MS.pg)return;const d=pg-MS.pg;if(Math.abs(d)===MS.nv)return msTurn(Math.sign(d));const b=$("#msBook");b.classList.add("fade");rustle(.6);setTimeout(()=>{msSetPg(pg);b.classList.remove("fade")},180)}

/* ---------- le curseur : la page suit ce qu'on écrit ---------- */
function msCaretRect(){const s=getSelection();if(!s.rangeCount)return null;const fl=msFlow();if(!fl.contains(s.focusNode))return null;const r=document.createRange();try{r.setStart(s.focusNode,s.focusOffset);r.collapse(true)}catch(_){return null}
  let rc=r.getClientRects()[0];if(!rc||(!rc.height&&!rc.width&&!rc.left)){const n=s.focusNode.nodeType===1?(s.focusNode.childNodes[s.focusOffset]||s.focusNode):s.focusNode.parentElement;const e=n&&n.nodeType===1?n:n&&n.parentElement;if(!e)return null;const rr=e.getClientRects()[0];rc=rr||e.getBoundingClientRect()}return rc}
function msFollow(){cancelAnimationFrame(MS.raf);MS.raf=requestAnimationFrame(()=>{if(!MS.c||MS.leaf)return;msPaginate();const rc=msCaretRect();if(!rc)return;const L=$("#msInner").getBoundingClientRect().left;const pg=Math.floor((rc.left+1-L)/MS.pw);
  if(pg<MS.pg||pg>=MS.pg+MS.nv){const d=Math.floor(pg/MS.nv)*MS.nv-MS.pg;if(Math.abs(d)===MS.nv)msTurn(Math.sign(d));else msJump(pg)}msLiftCheck()})}
// clavier du téléphone ouvert : la ligne qu'on écrit reste au-dessus de la barre d'outils
function msKb(){const vv=window.visualViewport;return!!vv&&innerWidth<760&&vv.height<innerHeight-120}
function msLiftCheck(){const st=$("#msStage");if(!msKb()){if(MS.lift){MS.lift=0;st.style.transform=""}return}const vv=visualViewport;const rc=msCaretRect();if(!rc)return;const fmt=$("#msFmt");const lim=vv.offsetTop+vv.height-(fmt.hidden?0:fmt.offsetHeight)-14;const top=$("#msTop").getBoundingClientRect().bottom+8;
  let lift=MS.lift;if(rc.bottom>lim)lift+=rc.bottom-lim;else if(rc.top<top)lift=Math.max(0,lift-(top-rc.top));if(lift!==MS.lift){MS.lift=lift;st.style.transform=`translateY(${-lift}px)`}}

/* ---------- enregistrer ---------- */
function msDirty(){if(!MS.c)return;MS.dirty=true;$("#msSaved").textContent="…";clearTimeout(MS.saveT);MS.saveT=setTimeout(msSaveNow,700)}
function msSaveNow(){if(!MS.c||!MS.dirty&&!MS.c.ms.last)return;const ch=msCh();if(ch){const fl=msFlow().cloneNode(true);fl.querySelectorAll(".sel").forEach(x=>x.classList.remove("sel"));fl.querySelectorAll("figure,figcaption").forEach(x=>x.removeAttribute("contenteditable"));ch.html=fl.innerHTML;const h=fl.querySelector("h1.ms-ch");ch.title=(h&&h.textContent.trim())||ch.title||"Sans titre";ch.words=msWords(ch.html);ch.pc=MS.pc}
  MS.c.ms.last={ci:MS.ci,pg:MS.pg};const was=MS.dirty;MS.dirty=false;clearTimeout(MS.saveT);saveCarnet(MS.c);if(was){$("#msSaved").textContent="Enregistré";msTabsTitles()}}
function msTabsTitles(){[...$("#msTabs").children].forEach((b,i)=>{const ch=MS.c.ms.chapters[i];if(ch){b.dataset.t=ch.title;b.setAttribute("aria-label",`Chapitre ${i+1} : ${ch.title}`)}})}

/* ---------- lire / écrire ---------- */
function msSetRead(on){MS.read=on;const fl=msFlow();fl.contentEditable=on?"false":"true";msFixDom();msVars();msRail();msTabs();msNum();if(on){fl.blur();msHideTools()}}

/* ---------- le rail ---------- */
function msRail(){const r=$("#msRail");r.innerHTML="";const B=(k,label,fn,icon)=>{const b=el("button",{"data-k":k,class:MS.panel===k?"on":"",title:label,onclick:fn});b.innerHTML=MSI(MSP[icon||k])+`<span>${label}</span>`;r.append(b);return b};
  B("plan","Plan",()=>msPanel("plan"));B("papier","Papier",()=>msPanel("papier"));B("texte","Texte",()=>msPanel("texte"));B("musique","Musique",()=>msPanel("musique"));
  if(!MS.read)B("images","Images",()=>msPanel("images"));B("publier","Publier",()=>msPanel("publier"));if(innerWidth>=760)r.append(el("hr"));
  B("lire",MS.read?"Écrire":"Lire",()=>{msPanelClose();msSetRead(!MS.read);toast(MS.read?"Lecture : la page comme tes lecteurs la verront":"De retour à l'écriture")},MS.read?"ecrire":"lire")}

/* ---------- panneaux ---------- */
function msPanelClose(){MS.panel=null;const p=$("#msPanel");p.hidden=true;p.innerHTML="";$("#msRail").querySelectorAll("button").forEach(b=>b.classList.remove("on"))}
function msPanel(k,keep){if(MS.panel===k&&!keep){msPanelClose();return}msSaveNow();if(!keep){$("#msFmt").hidden=true;$("#msBub").hidden=true;$("#vMs").classList.remove("writing")}MS.panel=k;const p=$("#msPanel");p.hidden=false;p.innerHTML="";const titles={plan:"Plan du manuscrit",papier:"Papier et reliure",texte:"Texte",musique:"Musique",images:"Images et vidéos",publier:"Publier"};
  const x=el("button",{class:"ico","aria-label":"Fermer",onclick:msPanelClose});x.innerHTML=MSI(MSP.close);const body=el("div",{class:"ms-pb"});p.append(el("div",{class:"ms-ph"},el("h3",{},titles[k]),x),body);
  $("#msRail").querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.k===k));({plan:msPPlan,papier:msPPapier,texte:msPTexte,musique:msPMusique,images:msPImages,publier:msPPublier})[k](body)}
const msLab=t=>el("div",{class:"lab"},t);
const msChip=(label,on,fn,icon)=>{const b=el("button",{class:"ms-chip"+(on?" on":""),onclick:fn});if(icon)b.innerHTML=MSI(MSP[icon]);b.append(label);return b};

function msPPlan(b){const L=MS.c.ms.chapters;const words=L.reduce((n,ch)=>n+(ch.words||0),0);
  const q=el("input",{class:"ms-q",type:"search",placeholder:"Chercher dans tout le manuscrit","aria-label":"Chercher dans tout le manuscrit"});const res=el("div");b.append(q,res,el("p",{class:"m",style:"margin-top:12px"},`${L.length} chapitre${L.length>1?"s":""} · ${msFmtN(words)} mots · ${msTotal()} pages`));
  let t;q.oninput=()=>{clearTimeout(t);t=setTimeout(()=>msSearch(q.value,res),150)};
  const list=el("div");b.append(list);
  L.forEach((ch,i)=>{const row=el("div",{class:"ms-ch-row"+(i===MS.ci?" on":""),onclick:e=>{if(e.target.closest(".acts"))return;if(i!==MS.ci)msGoCh(i);else msJump(0)}},el("span",{class:"n"},String(i+1)),el("span",{},el("b",{},ch.title),el("small",{},`${msFmtN(ch.words||0)} mots · ${ch.pc||1} p. `,el("span",{class:"ms-st "+ch.state},MSSTATE[ch.state]||"Brouillon"))));
    const acts=el("span",{class:"acts"});const ab=(icon,label,fn,dis)=>{const x=el("button",{title:label,"aria-label":label,onclick:fn});x.innerHTML=MSI(MSP[icon]);if(dis)x.disabled=true,x.style.opacity=".25";acts.append(x)};
    if(!MS.read){ab("up","Monter",()=>msMoveCh(i,-1),i===0);ab("down","Descendre",()=>msMoveCh(i,1),i===L.length-1);ab("trash","Supprimer",()=>msDelCh(i,row),L.length<2)}row.append(acts);list.append(row);
    if(i===MS.ci){const fl=msFlow();fl.querySelectorAll("h2").forEach(h=>list.append(el("button",{class:"ms-scn",onclick:()=>msReveal(h)},h.textContent||"Scène")))}});
  if(!MS.read){const add=el("button",{class:"btn ms-btn",onclick:()=>{msPanelClose();msAddCh()}});add.innerHTML=MSI(MSP.plus)+"<span>Nouveau chapitre</span>";b.append(add,el("p",{class:"m",style:"margin-top:12px"},"Le titre d'un chapitre s'écrit directement sur sa première page. Une scène : le bouton « Scène » de la barre d'écriture."))}}
function msMoveCh(i,d){msSaveNow();const L=MS.c.ms.chapters;const j=i+d;if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];if(MS.ci===i)MS.ci=j;else if(MS.ci===j)MS.ci=i;saveCarnet(MS.c);msFixDom();msTabs();msHeads();msNum();msPanel("plan",true)}
function msDelCh(i,row){const ch=MS.c.ms.chapters[i];const box=el("div",{class:"ms-confirm"},el("p",{},`Supprimer « ${ch.title} » et ses ${msFmtN(ch.words||0)} mots ? Ce n'est pas annulable.`),el("div",{class:"ms-row"},el("button",{class:"btn",onclick:()=>box.remove()},"Garder"),el("button",{class:"btn pri",onclick:()=>{MS.c.ms.chapters.splice(i,1);MS.dirty=false;saveCarnet(MS.c);msLoadCh(Math.min(MS.ci>i?MS.ci-1:MS.ci,MS.c.ms.chapters.length-1),0);msMeasureAll();msPanel("plan",true);toast("Chapitre supprimé")}},"Supprimer")));row.after(box)}
function msSearch(qs,res){res.innerHTML="";qs=qs.trim();if(qs.length<2)return;msSaveNow();const ql=qs.toLocaleLowerCase("fr");let n=0;
  MS.c.ms.chapters.forEach((ch,ci)=>{const t=msText(ch.html);const tl=t.toLocaleLowerCase("fr");let k=tl.indexOf(ql),seen=0;while(k>=0&&seen<4&&n<30){const a=Math.max(0,k-40),z=Math.min(t.length,k+ql.length+60);const hit=el("button",{class:"ms-hit",onclick:()=>msGoText(ci,qs,seen0)},el("small",{},`Chapitre ${ci+1} · ${ch.title}`));const seen0=seen;
      hit.append((a?"…":"")+t.slice(a,k),el("mark",{},t.slice(k,k+ql.length)),t.slice(k+ql.length,z)+(z<t.length?"…":""));res.append(hit);n++;seen++;k=tl.indexOf(ql,k+ql.length)}});
  if(!n)res.append(el("p",{class:"m",style:"margin-top:10px"},"Rien trouvé."))}
async function msGoText(ci,qs,nth){if(ci!==MS.ci)await msGoCh(ci);const fl=msFlow();const ql=qs.toLocaleLowerCase("fr");const w=document.createTreeWalker(fl,NodeFilter.SHOW_TEXT);let n,k=0;
  while(n=w.nextNode()){if(n.parentElement.closest("h1.ms-ch,figure"))continue;const tl=n.data.toLocaleLowerCase("fr");let i=tl.indexOf(ql);while(i>=0){if(k++===nth){const r=document.createRange();r.setStart(n,i);r.setEnd(n,i+qs.length);const s=getSelection();s.removeAllRanges();s.addRange(r);if(innerWidth<760)msPanelClose();msReveal(r);return}i=tl.indexOf(ql,i+1)}}}
function msReveal(target){const rc=(target.getClientRects?target.getClientRects()[0]:null)||target.getBoundingClientRect();const L=$("#msInner").getBoundingClientRect().left;const pg=Math.floor((rc.left+1-L)/MS.pw);msJump(pg)}

function msPPapier(b){const c=MS.c;const set=async(p)=>{Object.assign(c.paper,p);MS.paperURL=null;await saveCarnet(c);msLayout();msPanel("papier",true)};const cx=isCx(c.cover);
  b.append(el("p",{class:"m"},"Le papier de ton manuscrit, comme celui d'un carnet. Tout se change quand tu veux : le texte reste à sa place."));
  if(!cx){b.append(msLab("Couleur"));const row=el("div",{class:"ms-row"});for(const[k,v]of Object.entries(TONES)){const pc=paperCanvas({format:"portrait",paper:{...c.paper,tone:k,motif:"uni"},cover:c.cover},.06);const t=el("button",{class:"ms-ptile"+(c.paper.tone===k?" on":""),style:`background-image:url(${pc.toDataURL("image/jpeg",.7)})`,onclick:()=>set({tone:k})},el("span",{},v.n));row.append(t)}b.append(row)}
  b.append(msLab("Réglure"),el("div",{class:"ms-row"},[["uni","Uni"],["ligne","Ligné"],["quadrille","Quadrillé"],["points","Pointillé"]].map(([k,n])=>msChip(n,c.paper.motif===k||(k==="uni"&&!["ligne","quadrille","points"].includes(c.paper.motif)),()=>set({motif:k})))),el("p",{class:"m",style:"margin-top:8px"},"Les lignes suivent la taille de ton texte."));
  b.append(msLab("Grain"),el("div",{class:"ms-row"},Object.entries(PTYPES).filter(([k])=>isGlass(k)===cx).map(([k,v])=>msChip(v.n,c.paper.type===k,()=>set({type:k})))));
  b.append(msLab("Âge"),el("div",{class:"ms-row"},[["Neuf",0],["Un peu jauni",.35],["Ancien",.75]].map(([n,v])=>msChip(n,Math.abs((c.paper.age??.3)-v)<.18,()=>set({age:v})))));
  const rel=el("button",{class:"btn pri ms-btn",onclick:()=>{msPanelClose();openCustom(c)}});rel.innerHTML=MSI(MSP.reliure)+"<span>L'atelier de reliure</span>";b.append(msLab("Couverture"),el("p",{class:"m"},"Couverture, matière, titre, illustration, Codex : tout l'atelier, comme pour un carnet."),rel)}

function msPTexte(b){const ms=MS.c.ms;const re=(o)=>{const keep=MS.pg/(MS.pc||1);Object.assign(ms,o);saveCarnet(MS.c);msLayout();msMeasureAll();msSetPg(Math.round(keep*MS.pc));msPanel("texte",true)};
  const val=el("b",{},ms.size+" px");const rg=el("input",{type:"range",min:"10",max:"48",step:"1",value:String(ms.size),"aria-label":"Taille du texte"});let t;rg.oninput=()=>{val.textContent=rg.value+" px";clearTimeout(t);t=setTimeout(()=>{LS.set("ms-size",+rg.value);re({size:+rg.value})},120)};
  const mb=(icon,d)=>{const x=el("button",{class:"ico","aria-label":d<0?"Plus petit":"Plus grand",onclick:()=>{const v=clamp(ms.size+d,10,48);LS.set("ms-size",v);re({size:v})}});x.innerHTML=d<0?'<span style="font:700 12px/1 serif">A</span>':'<span style="font:700 20px/1 serif">A</span>';return x};
  b.append(msLab("Taille du texte"),el("div",{class:"ms-big"},mb(0,-1),rg,mb(0,1),val),el("p",{class:"m",style:"margin-top:8px"},"De 10 à 48 px pour tout le livre. Pour un seul passage : sélectionne-le, la bulle a sa propre taille."));
  b.append(msLab("Police"));for(const[k,v]of Object.entries(MSF)){const p=el("button",{class:"ms-fontp"+(ms.font===k?" on":""),onclick:()=>re({font:k})},el("b",{style:`font-family:${v.f}`},v.n),el("small",{},v.d));b.append(p)}
  b.append(msLab("Interligne"),el("div",{class:"ms-row"},[["Serré",1.35],["Normal",1.6],["Aéré",1.9]].map(([n,v])=>msChip(n,Math.abs(ms.lh-v)<.05,()=>re({lh:v})))));
  b.append(msLab("Alignement"),el("div",{class:"ms-row"},msChip("Justifié",ms.align!=="left",()=>re({align:"justify"}),"just"),msChip("À gauche",ms.align==="left",()=>re({align:"left"}),"left"),msChip("Retrait des paragraphes",!!ms.indent,()=>re({indent:!ms.indent}))));
  b.append(msLab("Son de frappe"),el("div",{class:"ms-row"},msChip("Silencieux",!ms.typing,()=>re({typing:false})),msChip("Machine à écrire",!!ms.typing,()=>{re({typing:true});msKey("a")})),el("p",{class:"m",style:"margin-top:8px"},"Un petit bruit de touche à chaque lettre, et la cloche en fin de ligne."));
  if(!MS.read){const fx=el("button",{class:"btn ms-btn",onclick:()=>msFix(true)});fx.innerHTML=MSI(MSP.fix)+"<span>Corriger la typographie du chapitre</span>";b.append(msLab("Corriger"),fx,el("p",{class:"m",style:"margin-top:8px"},"Espaces avant ; : ! ?, apostrophes et guillemets français, points de suspension, doubles espaces."))}}

function msPMusique(b){b.append(el("p",{class:"m"},"La musique continue quand tu tournes les pages et quand tu changes de chapitre."));
  b.append(msLab("Ambiances"));const amb=el("div",{class:"ms-amb"},[["pluie","Pluie","rain"],["feu","Feu de bois","fire"],["vent","Vent","wind"]].map(([k,n,ic])=>{const x=el("button",{class:SON.cur===k?"on":"",onclick:()=>{ambPlay(SON.cur===k?null:k);msPanel("musique",true)}});x.innerHTML=MSI(MSP[ic]);x.append(n);return x}));b.append(amb);
  const vol=el("input",{type:"range",min:"0",max:"1",step:".05",value:String(SON.vol),"aria-label":"Volume"});vol.oninput=()=>ambVol(+vol.value);b.append(el("div",{class:"ms-big",style:"margin-top:10px"},el("span",{style:"font-size:12px;color:var(--ink2)"},"Volume"),vol));
  b.append(msLab("La Radio de ta Station"));const R=[["lofi","Atelier lo-fi","Pour les longues séances","#5d7f9a"],["piano","Piano & pluie","Calme, sans paroles","#8e6b4a"],["ost","Bandes originales","Pour les scènes d'action","#7a3b46"]];
  for(const[k,n,d,col]of R){const on=MS.radio===k;const x=el("button",{class:"ms-radio"+(on?" on":""),style:`--c:${col}`,onclick:()=>msRadio(on?null:k,n)},el("span",{class:"disc"}),el("span",{},el("b",{},n),el("small",{},on?"En cours dans ta Station":d)));b.append(x)}
  b.append(msLab("YouTube"));const q=el("input",{class:"ms-q",type:"search",placeholder:"Chercher une musique sur YouTube","aria-label":"Chercher une musique sur YouTube"});const go=el("button",{class:"btn ms-btn",onclick:()=>msYtSearch(q.value)});go.innerHTML=MSI(MSP.yt)+"<span>Écouter en écrivant</span>";q.onkeydown=e=>{if(e.key==="Enter")msYtSearch(q.value)};b.append(q,go)}
function msRadio(k,n){MS.radio=k;if(PARW){try{parent.postMessage({nx:"radio",cmd:k?"play":"stop",ch:k},location.origin)}catch(_){}toast(k?`Radio : ${n}`:"Radio coupée")}else toast(k?"Dans ta Station, la Radio jouera ici. L'essai n'a que les ambiances.":"Radio coupée");msPanel("musique",true)}
function msYtSearch(q){q=String(q||"").trim();if(!q)return;if(PARW){try{parent.postMessage({nx:"yt-play",q},location.origin)}catch(_){}toast("YouTube : « "+q+" »")}else toast("Dans ta Station, la recherche ouvre le lecteur YouTube sans quitter la page.")}

function msPImages(b){const fl=msFlow();const add=el("button",{class:"btn pri ms-btn",onclick:()=>msPickImg()});add.innerHTML=MSI(MSP.images)+"<span>Ajouter une image ici</span>";
  const yt=el("button",{class:"btn ms-btn",onclick:()=>msYtBox(b)});yt.innerHTML=MSI(MSP.yt)+"<span>Insérer une vidéo YouTube</span>";
  b.append(el("p",{class:"m"},"L'image se pose là où est ton curseur, entre deux paragraphes. Touche-la pour la redimensionner, la remplacer ou la retirer."),add,yt);
  b.append(msLab("Illustrer avec ton Nexus Drive"));const dv=el("div",{class:"ms-drive"});for(const[,list]of DRIVE)for(const n of list.slice(0,3)){const src="img/"+n+".webp";dv.append(el("button",{"aria-label":"Insérer cette image",onclick:()=>msInsertFig(src)},el("img",{src,alt:"",loading:"lazy"})))}b.append(dv);
  const figs=[...fl.querySelectorAll("figure")];b.append(msLab(`Dans ce chapitre (${figs.length})`));if(!figs.length)b.append(el("p",{class:"m"},"Aucune image pour l'instant."));
  const g=el("div",{class:"ms-imgs"});figs.forEach(f=>{const im=f.querySelector("img");const th=im?el("img",{src:im.src,alt:""}):el("div",{class:"ms-ytm"});if(!im)th.innerHTML=MSI(MSP.yt);
    g.append(el("div",{class:"it"},th,el("div",{},el("button",{onclick:()=>msReveal(f)},"Voir"),im?el("button",{onclick:()=>msPickImg(f)},"Remplacer"):null,el("button",{onclick:()=>{msRemoveFig(f);msPanel("images",true)}},"Retirer"))))});b.append(g)}
function msYtBox(b){const q=el("input",{class:"ms-q",placeholder:"Colle le lien de la vidéo","aria-label":"Lien YouTube"});const ok=el("button",{class:"btn pri",onclick:()=>{const id=msYtId(q.value);if(!id){toast("Ce lien n'est pas une vidéo YouTube");return}msInsertYt(id);msPanel("images",true)}},"Insérer");b.prepend(el("div",{class:"ms-confirm",style:"margin:0 0 12px"},el("p",{},"Le lien d'une vidéo YouTube : elle se lira dans la page, sur ta Station."),q,el("div",{class:"ms-row",style:"margin-top:8px"},ok)));q.focus()}
const msYtId=u=>{const m=String(u).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);return m?m[1]:null};

function msPPublier(b){const c=MS.c,L=c.ms.chapters;b.append(el("p",{class:"m"},"Publie ton histoire chapitre après chapitre, pendant que tu l'écris. Tes lecteurs la suivent sur ta Station ; les brouillons restent à toi."));
  L.forEach((ch,i)=>{const seg=el("div",{class:"seg"},Object.entries(MSSTATE).map(([k,n])=>el("button",{class:ch.state===k?"on":"",onclick:()=>{ch.state=k;if(k!=="brouillon"&&!ch.at)ch.at=Date.now();saveCarnet(c);msPanel("publier",true);toast(k==="brouillon"?"Chapitre repassé en brouillon":k==="station"?"Chapitre publié sur ta Station":"Chapitre réservé à tes soutiens")}},n)));
    b.append(el("div",{class:"ms-pubrow"},el("b",{},`${i+1}. ${ch.title}`),seg))});
  const pub=L.filter(ch=>ch.state!=="brouillon").length;b.append(msLab("Sortir le livre"));
  if(c.ms.out){const cv=notebookCanvas(c,.3);b.append(el("div",{class:"ms-out"},cv,el("div",{},el("b",{},"Le livre est sorti"),el("p",{class:"m",style:"margin:4px 0 0"},`Le ${new Date(c.ms.out).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})}, dans Alexandrie, avec sa couverture.`))));return}
  b.append(el("p",{class:"m"},`Quand l'histoire est finie : tous les chapitres deviennent un livre, avec sa couverture, rangé dans Alexandrie sur ta Station. ${pub}/${L.length} chapitre${L.length>1?"s":""} déjà publié${pub>1?"s":""}.`));
  const go=el("button",{class:"btn pri ms-btn",onclick:()=>{const dr=L.length-pub;const box=el("div",{class:"ms-confirm"},el("p",{},`Sortir « ${c.title} » : ${L.length} chapitre${L.length>1?"s":""}, ${msFmtN(L.reduce((n,ch)=>n+(ch.words||0),0))} mots.${dr?` Les ${dr} brouillon${dr>1?"s":""} seront publiés aussi.`:""}`),el("div",{class:"ms-row"},el("button",{class:"btn",onclick:()=>box.remove()},"Pas encore"),el("button",{class:"btn pri",onclick:()=>{L.forEach(ch=>{if(ch.state==="brouillon"){ch.state="station";ch.at=Date.now()}});c.ms.out=Date.now();c.pub={...(c.pub||{}),on:true};saveCarnet(c);msPanel("publier",true);toast("Ton livre est sorti : il est dans Alexandrie")}},"Sortir le livre")));go.after(box)}});
  go.innerHTML=MSI(MSP.book)+"<span>Sortir le livre</span>";b.append(go)}

/* ---------- images et vidéos dans le texte ---------- */
function msAtBlock(){const s=getSelection();const fl=msFlow();if(s.rangeCount&&fl.contains(s.anchorNode)){MS.lastRange=s.getRangeAt(0).cloneRange();let n=s.anchorNode;while(n&&n.parentNode!==fl)n=n.parentNode;if(n)return n}return MS.lastBlock&&fl.contains(MS.lastBlock)?MS.lastBlock:fl.lastElementChild}
function msPlace(node){const fl=msFlow();let at=msAtBlock();if(at&&at.matches&&at.matches("h1.ms-ch"))at=at.nextElementSibling||at;if(at)at.after(node);else fl.append(node);if(!node.nextElementSibling||node.nextElementSibling.tagName==="FIGURE")node.after(el("p",{},el("br")));msFixDom();msDirty();msPaginate();setTimeout(()=>msReveal(node),60)}
function msFigEl(src){const f=el("figure",{class:"m",contenteditable:"false"},el("img",{src:resolveSrc(src),"data-src":src,alt:""}),el("figcaption",{contenteditable:"true"}));return f}
async function msInsertFig(src){if(MS.read)return;const f=msFigEl(src);msPlace(f);if(innerWidth<760)msPanelClose();else if(MS.panel==="images")setTimeout(()=>msPanel("images",true),80)}
function msInsertYt(id){const f=el("figure",{class:"l ms-ytf",contenteditable:"false","data-yt":id});const card=el("div",{class:"ms-yt"});card.innerHTML=MSI(MSP.yt)+`<span>Vidéo YouTube</span><small>youtu.be/${msEsc(id)}</small>`;f.append(card,el("figcaption",{contenteditable:"true"}));msPlace(f)}
function msPickImg(replace){pickImage(async src=>{try{src=await uploadData(src,"manuscrit.webp")}catch(_){toast("L'image n'a pas pu être envoyée");return}if(replace){const im=replace.querySelector("img");if(im){im.src=resolveSrc(src);im.dataset.src=src}msDirty();msPaginate();if(MS.panel==="images")msPanel("images",true);toast("Image remplacée")}else msInsertFig(src)})}
function msRemoveFig(f){const n=f.nextElementSibling;f.remove();if(n&&n.tagName==="P"&&!n.textContent.trim()&&n.previousElementSibling&&n.previousElementSibling.tagName==="P"&&!n.previousElementSibling.textContent.trim())n.remove();msHideFig();msDirty();msPaginate(true);toast("Image retirée")}
function msShowFig(f){if(MS.read)return;msHideFig();MS.fig=f;f.classList.add("sel");const bar=$("#msFig");bar.innerHTML="";const im=f.querySelector("img");
  const B=(label,on,fn,icon)=>{const x=el("button",{class:on?"on":"",title:label,onclick:e=>{e.stopPropagation();fn()}});if(icon)x.innerHTML=MSI(MSP[icon]);x.append(label);bar.append(x);return x};
  for(const[k,n]of[["s","Petite"],["m","Moyenne"],["l","Pleine largeur"]])B(n,f.classList.contains(k),()=>{f.classList.remove("s","m","l");f.classList.add(k);msDirty();msPaginate(true);msShowFig(f)});
  bar.append(el("i"));B("Légende",false,()=>{const cap=f.querySelector("figcaption");cap.textContent=cap.textContent||"Légende";msHideFig();const r=document.createRange();r.selectNodeContents(cap);const s=getSelection();s.removeAllRanges();s.addRange(r);cap.focus()},"cap");
  if(im)B("Remplacer",false,()=>{msHideFig();msPickImg(f)},"swap");B("Retirer",false,()=>msRemoveFig(f),"trash");
  bar.hidden=false;const r=f.getBoundingClientRect(),br=bar.getBoundingClientRect();bar.style.left=clamp(r.left+r.width/2-br.width/2,8,innerWidth-br.width-8)+"px";bar.style.top=Math.max(64,r.top-br.height-10)+"px"}
function msHideFig(){$("#msFig").hidden=true;if(MS.fig){MS.fig.classList.remove("sel");MS.fig=null}}

/* ---------- la barre d'écriture (au-dessus du clavier) et la bulle de sélection ---------- */
function msExec(cmd,val){msFlow().focus();try{document.execCommand("styleWithCSS",false,cmd==="hiliteColor")}catch(_){}document.execCommand(cmd,false,val);msDirty();msFollow();msState()}
function msBlock(tag){const s=getSelection();if(!s.rangeCount)return;let n=s.anchorNode;const fl=msFlow();while(n&&n.parentNode!==fl)n=n.parentNode;if(n&&n.matches&&n.matches("h1.ms-ch"))return;const cur=n&&n.tagName;msExec("formatBlock",cur===tag.toUpperCase()?"P":tag)}
function msSep(){const s=getSelection();if(!s.rangeCount)return;msFlow().focus();document.execCommand("insertHTML",false,"<hr><p><br></p>");msDirty();msFollow()}
// la taille d'un passage, au pixel près, comme dans un traitement de texte
function msCurSize(){const s=getSelection();if(!s.rangeCount)return MS.c.ms.size;let n=s.anchorNode;if(n&&n.nodeType===1&&n.childNodes[s.anchorOffset])n=n.childNodes[s.anchorOffset];if(n&&n.nodeType===3)n=n.parentElement;return n&&msFlow().contains(n)?Math.round(parseFloat(getComputedStyle(n).fontSize)):MS.c.ms.size}
function msSize(px){px=clamp(Math.round(px),8,96);const s=getSelection();const fl=msFlow();if((!s.rangeCount||!fl.contains(s.anchorNode))&&MS.lastRange){s.removeAllRanges();s.addRange(MS.lastRange)}if(!s.rangeCount)return;fl.focus();
  if(s.isCollapsed){let n=s.anchorNode;while(n&&n.parentNode!==fl)n=n.parentNode;if(!n||n.nodeType!==1)return;const r=document.createRange();r.selectNodeContents(n);s.removeAllRanges();s.addRange(r)}
  try{document.execCommand("styleWithCSS",false,false)}catch(_){}document.execCommand("fontSize",false,"7");const made=[];fl.querySelectorAll('font[size="7"]').forEach(f=>{const sp=el("span",{style:`font-size:${px}px`});while(f.firstChild)sp.append(f.firstChild);f.replaceWith(sp);made.push(sp);sp.querySelectorAll("span[style*='font-size']").forEach(x=>{x.style.fontSize="";if(!x.getAttribute("style"))x.replaceWith(...x.childNodes)})});
  // la sélection reste sur le passage : on peut cliquer plusieurs fois sur A+
  if(made.length){const r=document.createRange();r.setStartBefore(made[0]);r.setEndAfter(made[made.length-1]);s.removeAllRanges();s.addRange(r);MS.lastRange=r.cloneRange()}
  msDirty();msPaginate();msState();msFollow()}
function msSizeCtl(){const inp=el("input",{type:"number",min:"8",max:"96",value:String(msCurSize()),"aria-label":"Taille du passage en pixels",class:"ms-szv"});inp.onchange=()=>msSize(+inp.value);inp.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();msSize(+inp.value)}};
  const m=el("button",{title:"Plus petit","aria-label":"Plus petit",onmousedown:e=>e.preventDefault(),onclick:()=>msSize(msCurSize()-2)},"A−"),p=el("button",{title:"Plus grand","aria-label":"Plus grand",onmousedown:e=>e.preventDefault(),onclick:()=>msSize(msCurSize()+2)},"A+");return el("span",{class:"ms-size"},m,inp,p)}
function msBtn(bar,k,label,fn,{txt,cls}={}){const x=el("button",{"data-k":k,title:label,"aria-label":label,class:cls||"",onmousedown:e=>e.preventDefault(),onclick:fn});x.innerHTML=MSP[k]?MSI(MSP[k]):"";if(txt)x.append(txt);bar.append(x);return x}
function msFmtBar(){const bar=$("#msFmt");bar.innerHTML="";const ph=innerWidth<760;
  msBtn(bar,"undo","Annuler",()=>msExec("undo"));msBtn(bar,"redo","Rétablir",()=>msExec("redo"));bar.append(el("i"));
  msBtn(bar,"b","Gras",()=>msExec("bold"));msBtn(bar,"i","Italique",()=>msExec("italic"));msBtn(bar,"u","Souligné",()=>msExec("underline"));bar.append(el("i"),msSizeCtl(),el("i"));
  msBtn(bar,"scene","Titre de scène",()=>msBlock("h2"),{txt:ph?"":"Scène"});msBtn(bar,"sep","Saut de scène ⁂",()=>msSep());msBtn(bar,"quote","Citation",()=>msBlock("blockquote"));msBtn(bar,"list","Liste",()=>msExec("insertUnorderedList"));bar.append(el("i"));
  msBtn(bar,"images","Image",()=>msPickImg());msBtn(bar,"done","Terminé",()=>{msFlow().blur();getSelection().removeAllRanges();msHideTools()},{txt:"Terminé",cls:"ms-done"})}
function msBubble(){const s=getSelection();const fl=msFlow();const bub=$("#msBub");if(bub.contains(document.activeElement))return;if(MS.read||!s.rangeCount||s.isCollapsed||!fl.contains(s.anchorNode)||!fl.contains(s.focusNode)||MS.leaf){bub.hidden=true;return}
  if(bub.hidden||bub.dataset.k!==String(s.toString().length)){bub.innerHTML="";bub.dataset.k=String(s.toString().length);
    msBtn(bub,"b","Gras",()=>msExec("bold"));msBtn(bub,"i","Italique",()=>msExec("italic"));msBtn(bub,"u","Souligné",()=>msExec("underline"));msBtn(bub,"hl","Surligner",()=>msExec("hiliteColor","rgba(242,200,75,.55)"));bub.append(el("i"),msSizeCtl(),el("i"));
    msBtn(bub,"fix","Corriger",()=>msFix(false),{txt:"Corriger"});msBtn(bub,"illu","Illustrer",()=>{msPanel("images");},{txt:"Illustrer"})}
  bub.hidden=false;const r=s.getRangeAt(0).getBoundingClientRect();const br=bub.getBoundingClientRect();
  if(innerWidth<760){bub.style.top=($("#msTop").getBoundingClientRect().bottom+6)+"px";bub.style.left="8px"}else{bub.style.left=clamp(r.left+r.width/2-br.width/2,8,innerWidth-br.width-8)+"px";bub.style.top=(r.top-br.height-10<64?r.bottom+10:r.top-br.height-10)+"px"}}
function msState(){const q=k=>{try{return document.queryCommandState(k)}catch(_){return false}};for(const bar of[$("#msFmt"),$("#msBub")]){bar.querySelectorAll("[data-k]").forEach(b=>{const k=b.dataset.k;if(k==="b")b.classList.toggle("on",q("bold"));if(k==="i")b.classList.toggle("on",q("italic"));if(k==="u")b.classList.toggle("on",q("underline"))});const v=bar.querySelector(".ms-szv");if(v&&document.activeElement!==v)v.value=String(msCurSize())}}
function msPlaceFmt(){const bar=$("#msFmt");if(bar.hidden)return;if(innerWidth<760){const vv=window.visualViewport;const h=bar.offsetHeight;bar.style.top=((vv?vv.offsetTop+vv.height:innerHeight)-h)+"px";bar.style.bottom="auto"}else{bar.style.top="";bar.style.bottom="16px"}}
function msShowTools(){if(MS.read)return;const v=$("#vMs");v.classList.add("writing");const bar=$("#msFmt");if(bar.hidden){msFmtBar();bar.hidden=false}msPlaceFmt();if(innerWidth<760&&MS.panel)msPanelClose()}
function msHideTools(){$("#vMs").classList.remove("writing");$("#msFmt").hidden=true;$("#msBub").hidden=true;msHideFig();if(MS.lift){MS.lift=0;$("#msStage").style.transform=""}}

/* ---------- corriger : la typographie française ---------- */
function msTypo(t){let n=0;const r=(re,to)=>{t=t.replace(re,(...a)=>{n++;return typeof to==="function"?to(...a):a[0].replace(re,to)})};
  r(/([A-Za-zÀ-ÖØ-öø-ÿ])'([A-Za-zÀ-ÖØ-öø-ÿ])/g,"$1’$2");r(/\.{3}/g,"…");r(/ {2,}/g," ");r(/ +,/g,",");
  r(/"([^"\n]{1,400})"/g,"« $1 »");r(/« ?([^ ])/g,(m,a)=>m==="« "+a?m:"« "+a);r(/([^  ]) ?»/g,(m,a)=>m===a+" »"?m:a+" »");
  r(/([^\s  !?;:/«(])[  ]?([;!?])(?=\s|$|»|\)|[!?])/g,(m,a,b)=>m===a+" "+b?m:a+" "+b);
  r(/([^\s \d/:«(])[  ]?:(?=\s|$)/g,(m,a)=>m===a+" :"?m:a+" :");return[t,n]}
function msFix(all){if(MS.read)return;const fl=msFlow();const s=getSelection();const rng=!all&&s.rangeCount&&!s.isCollapsed?s.getRangeAt(0):null;const w=document.createTreeWalker(fl,NodeFilter.SHOW_TEXT);let tot=0,nd;
  while(nd=w.nextNode()){if(rng&&!rng.intersectsNode(nd))continue;if(nd.parentElement.closest("figure"))continue;const[t,n]=msTypo(nd.data);if(t!==nd.data){nd.data=t;tot+=n}}
  msDirty();msPaginate();$("#msBub").hidden=true;toast(tot?`${tot} correction${tot>1?"s":""} : espaces, apostrophes, guillemets`:"Rien à corriger, la typographie est propre")}

/* ---------- le son de la machine à écrire ---------- */
let msCol=0;function msKey(k){if(!MS.c?.ms.typing||!V.sound)return;const c=ac();if(!c)return;const t=c.currentTime;const s=c.createBufferSource();s.buffer=noiseBuf(c);const bp=c.createBiquadFilter();bp.type="bandpass";bp.frequency.value=k==="Enter"?900:1700+Math.random()*900;bp.Q.value=1.4;const g=c.createGain();g.gain.setValueAtTime(k===" "?.05:.08,t);g.gain.exponentialRampToValueAtTime(.0004,t+.045);s.connect(bp).connect(g).connect(c.destination);s.start(t,Math.random());s.stop(t+.06);
  const o=c.createOscillator();o.frequency.value=140;const og=c.createGain();og.gain.setValueAtTime(.05,t);og.gain.exponentialRampToValueAtTime(.0003,t+.05);o.connect(og).connect(c.destination);o.start(t);o.stop(t+.06);
  if(k==="Enter"||++msCol>62){msCol=0;const b=c.createOscillator(),bg=c.createGain();b.frequency.value=2350;b.type="sine";bg.gain.setValueAtTime(.025,t+.06);bg.gain.exponentialRampToValueAtTime(.0002,t+.9);b.connect(bg).connect(c.destination);b.start(t+.06);b.stop(t+.95)}}

/* ---------- ambiances (aussi dans le Carnet) ---------- */
const SON={cur:null,vol:LS.get("ambvol",.5),g:null,nodes:[],timer:0};
let ambBuf=null;function ambNoise(c){if(ambBuf)return ambBuf;const n=c.sampleRate*4,b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;l=(l+.02*w)/1.02;d[i]=l*3.2+w*.08}}return ambBuf=b}
function ambStop(){clearInterval(SON.timer);SON.timer=0;if(SON.g&&AC){const g=SON.g,ns=SON.nodes;g.gain.setTargetAtTime(0,AC.currentTime,.4);setTimeout(()=>{ns.forEach(n=>{try{n.stop()}catch(_){}});try{g.disconnect()}catch(_){}},1500)}SON.g=null;SON.nodes=[];SON.cur=null}
function ambVol(v){SON.vol=v;LS.set("ambvol",v);if(SON.g&&AC)SON.g.gain.setTargetAtTime(v*.9,AC.currentTime,.1)}
function ambPlay(k){ambStop();if(!k)return;const c=ac();if(!c)return;SON.cur=k;const t=c.currentTime;const G=c.createGain();G.gain.setValueAtTime(0,t);G.gain.linearRampToValueAtTime(SON.vol*.9,t+2);G.connect(c.destination);SON.g=G;
  const bed=(type,f,q,gain)=>{const s=c.createBufferSource();s.buffer=ambNoise(c);s.loop=true;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=c.createGain();g.gain.value=gain;s.connect(fl).connect(g).connect(G);s.start(t,Math.random()*3);SON.nodes.push(s);return{fl,g}};
  const tick=(f,q,v,d,type="bandpass")=>{if(!SON.g)return;const tt=c.currentTime;const s=c.createBufferSource();s.buffer=noiseBuf(c);const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=c.createGain();g.gain.setValueAtTime(v,tt);g.gain.exponentialRampToValueAtTime(.0002,tt+d);s.connect(fl).connect(g).connect(G);s.start(tt,Math.random());s.stop(tt+d+.02)};
  if(k==="pluie"){bed("highpass",500,.5,.22);bed("lowpass",1200,.4,.35);SON.timer=setInterval(()=>{for(let i=0;i<3;i++)if(Math.random()<.7)setTimeout(()=>tick(2500+Math.random()*4000,6,.02+Math.random()*.05,.03),Math.random()*120)},120)}
  if(k==="feu"){bed("lowpass",260,.7,.9);bed("bandpass",900,.6,.05);SON.timer=setInterval(()=>{if(Math.random()<.55)tick(1800+Math.random()*3000,1.2,.05+Math.random()*.18,.012+Math.random()*.03,"highpass");if(Math.random()<.08)for(let i=0;i<4;i++)setTimeout(()=>tick(2500,1,.08,.01,"highpass"),i*25)},70)}
  if(k==="vent"){const a=bed("bandpass",420,.9,.9);const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=.07;lg.gain.value=260;lfo.connect(lg).connect(a.fl.frequency);lfo.start();SON.nodes.push(lfo);const l2=c.createOscillator(),l2g=c.createGain();l2.frequency.value=.11;l2g.gain.value=.4;l2.connect(l2g).connect(a.g.gain);l2.start();SON.nodes.push(l2);bed("lowpass",180,.5,.5)}}

/* ---------- les gestes ---------- */
(function msWire(){const fl=msFlow();$("#msBack").innerHTML=MSI(MSP.back);$("#msPrev").innerHTML=MSI(MSP.prev);$("#msNext").innerHTML=MSI(MSP.next);$("#msStart").innerHTML=MSI(MSP.start);$("#msImm").innerHTML=MSI(MSP.imm);$("#msImmOut").innerHTML=MSI(MSP.close);$("#msEdgeL").innerHTML=MSI(MSP.prev);$("#msEdgeR").innerHTML=MSI(MSP.next);
  $("#msBack").onclick=msClose;$("#msPrev").onclick=$("#msEdgeL").onclick=()=>msTurn(-1);$("#msNext").onclick=$("#msEdgeR").onclick=()=>msTurn(1);
  $("#msStart").onclick=()=>{if(MS.pg===0&&MS.read&&MS.ci>0)msGoCh(0);else msJump(0)};
  const imm=on=>{$("#vMs").classList.toggle("imm",on);msPanelClose();msHideTools()};$("#msImm").onclick=()=>imm(true);$("#msImmOut").onclick=()=>imm(false);
  fl.addEventListener("input",()=>{msDirty();msFollow();if($("#msFmt").hidden&&!MS.read)msShowTools()});
  fl.addEventListener("focus",()=>msShowTools());
  fl.addEventListener("blur",()=>setTimeout(()=>{const a=document.activeElement;if(!fl.contains(a)&&!$("#msFmt").contains(a)&&!$("#msBub").contains(a))msHideTools()},180));
  fl.addEventListener("keydown",e=>{if(e.key==="PageDown"){e.preventDefault();msTurn(1)}else if(e.key==="PageUp"){e.preventDefault();msTurn(-1)}else if(e.key.length===1||e.key==="Enter"||e.key==="Backspace")msKey(e.key)});
  // coller : du texte seulement, jamais de code venu d'ailleurs
  fl.addEventListener("paste",e=>{e.preventDefault();const t=(e.clipboardData||window.clipboardData).getData("text/plain")||"";const paras=t.replace(/\r/g,"").split(/\n{2,}|\n/);const html=paras.map((p,i)=>i===0?msEsc(p):`<p>${msEsc(p)||"<br>"}</p>`).join("");document.execCommand("insertHTML",false,html);msDirty();msFollow()});
  fl.addEventListener("drop",e=>e.preventDefault());
  fl.addEventListener("click",e=>{const f=e.target.closest("figure");if(f&&!e.target.closest("figcaption")){e.preventDefault();msShowFig(f)}else msHideFig()});
  document.addEventListener("selectionchange",()=>{if(!MS.c||$("#vMs").hidden)return;const s=getSelection();if(s.rangeCount&&fl.contains(s.anchorNode)){MS.lastRange=s.getRangeAt(0).cloneRange();let n=s.anchorNode;while(n&&n.parentNode!==fl)n=n.parentNode;if(n)MS.lastBlock=n;msFollow()}msBubble();msState()});
  addEventListener("keydown",e=>{if(!MS.c||$("#vMs").hidden)return;if(e.key==="Escape"){if($("#vMs").classList.contains("imm"))imm(false);else if(MS.panel)msPanelClose();else msHideFig()}if(document.activeElement!==fl&&!e.target.closest("input,textarea")){if(e.key==="ArrowRight"||e.key==="PageDown")msTurn(1);if(e.key==="ArrowLeft"||e.key==="PageUp")msTurn(-1)}});
  // le doigt tourne la page, comme dans le Carnet : la feuille suit le doigt
  const book=$("#msBook");let T=null;
  book.addEventListener("touchstart",e=>{if(e.touches.length!==1||MS.leaf)return;const s=getSelection();if(s.rangeCount&&!s.isCollapsed&&fl.contains(s.anchorNode))return;const t=e.touches[0];T={x:t.clientX,y:t.clientY,t:performance.now(),L:null,dead:false}},{passive:true});
  book.addEventListener("touchmove",e=>{if(!T||T.dead)return;const t=e.touches[0];const dx=t.clientX-T.x,dy=t.clientY-T.y;
    if(!T.L){if(Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx)){T.dead=true;return}if(Math.abs(dx)<16)return;const dir=dx<0?1:-1;const neu=MS.pg+dir*MS.nv;if(neu<0||neu>=MS.pc){T.dead=true;return}T.L=msLeaf(dir);if(!T.L){T.dead=true;return}startRustle()}
    e.preventDefault();const p=clamp(Math.abs(dx)/(MS.pw*(MS.nv===2?1.1:.8)),0,1);T.L.set(p);setRustle(Math.min(1,Math.abs(dx-(T.px||0))/12));T.px=dx},{passive:false});
  const tend=e=>{if(!T)return;const L=T.L;const t=e.changedTouches&&e.changedTouches[0];stopRustle();if(L){const dx=t?t.clientX-T.x:0;const v=Math.abs(dx)/Math.max(1,performance.now()-T.t);const go=L.p>.33||v>.5;if(go){rustle(.5);msAnim(L,1,(1-L.p)*480+120,()=>{L.end(true);pageLand()})}else msAnim(L,0,L.p*360+80,()=>L.end(false))}else if(t&&!T.dead&&MS.read){const dx=t.clientX-T.x,dy=t.clientY-T.y;if(Math.abs(dx)<8&&Math.abs(dy)<8){const r=book.getBoundingClientRect();msTurn(t.clientX>r.left+r.width/2?1:-1)}}T=null};
  book.addEventListener("touchend",tend);book.addEventListener("touchcancel",tend);
  // lecture à la souris : un clic sur la moitié droite tourne la page
  book.addEventListener("click",e=>{if(!MS.read||e.sourceCapabilities?.firesTouchEvents)return;const r=book.getBoundingClientRect();msTurn(e.clientX>r.left+r.width/2?1:-1)});
  let rt;addEventListener("resize",()=>{if(!MS.c||$("#vMs").hidden)return;msPlaceFmt();if(msKb()){msLiftCheck();return}clearTimeout(rt);rt=setTimeout(()=>{const keep=MS.pg/(MS.pc||1);msLayout();msMeasureAll();msSetPg(Math.round(keep*MS.pc));msRail()},180)});
  if(window.visualViewport){visualViewport.addEventListener("resize",()=>{if(!MS.c)return;msPlaceFmt();msLiftCheck()});visualViewport.addEventListener("scroll",()=>{if(MS.c)msPlaceFmt()})}})();

/* ---------- l'étagère des manuscrits ---------- */
function msCtx(c,x,y){closeCtx();const m=el("div",{class:"ctx",role:"menu"},el("button",{onclick:()=>{closeCtx();openMs(c)}},svgEl(MSP.ecrire),"Écrire"),el("button",{onclick:()=>{closeCtx();openMs(c,{read:true})}},svgEl(IC.book),"Lire"),el("button",{onclick:()=>{closeCtx();openCustom(c)}},svgEl(IC.gear),"Relier : couverture et papier"),el("button",{onclick:()=>{closeCtx();duplicate(c)}},svgEl(IC.copy),"Dupliquer"),el("button",{class:"danger",onclick:()=>{closeCtx();confirmDelete(c)}},svgEl(IC.trash),"Supprimer"));
  document.body.append(m);const r=m.getBoundingClientRect();m.style.left=clamp(x,8,innerWidth-r.width-8)+"px";m.style.top=clamp(y,8,innerHeight-r.height-8)+"px";ctxOpen=m}
const msMeta=c=>{const L=c.ms?.chapters||[];const w=L.reduce((n,ch)=>n+(ch.words||msWords(ch.html||"")),0);return`${L.length} chapitre${L.length>1?"s":""} · ${msFmtN(w)} mots`+(c.ms?.out?" · sorti":"")};
function msApp(){document.body.classList.add("ms-app");const h=$("#vLib .lib-head");if(h){h.querySelector(".kick").textContent="Atelier › Manuscrits";h.querySelector("h2").textContent="Tes manuscrits";h.querySelector("p").textContent="Un manuscrit est un livre qu'on écrit : choisis sa couverture et son papier, puis écris directement dans ses pages. Appui long ou clic droit pour le relier."}
  const t=$("#vLib .tt h1");if(t)t.textContent="Manuscrit";const k=$("#vLib .kick-demo");if(k)k.textContent="Essai · le Carnet de ceux qui écrivent";document.title="Manuscrit · essai"}

/* ---------- les manuscrits d'exemple ---------- */
function msP(...a){return a.map(t=>`<p>${t}</p>`).join("")}
async function msSeed(){const mk=(title,cover,paper,ms,chs)=>({title,cover,paper,ms:{...msDef(),...ms,chapters:chs.map(([t,html,state])=>({id:uid(),title:t,html:`<h1 class="ms-ch">${msEsc(t)}</h1>`+html,state:state||"brouillon",pc:1,words:msWords(html)}))}});
  const M=[mk("La Ville basse",{mat:"cuir",color:"#24365e",rel:"cousu",ferm:"elastique",acc:"#c9a77c",titre:"dore",police:"serif",art:{src:"img/no-01.webp",mode:"pleine"},decos:["ruban"],usure:.3},{tone:"creme",motif:"uni",type:"standard",age:.3},{font:"literata"},[
    ["En approche",`<h2>La pluie</h2>`+msP("La pluie tombait depuis trois jours sur la ville basse. Les gouttières débordaient, les néons des enseignes se dédoublaient dans les flaques, et personne ne levait plus les yeux.","Mara attendait sous l'abri du tram, les mains dans les poches de sa veste trop grande. Le dernier passage était annoncé à minuit douze. À minuit vingt, le panneau affichait toujours la même phrase : <em>en approche</em>.","Elle avait appris à se méfier des choses qui étaient en approche. Les augmentations, les beaux jours, les lettres de sa mère. Tout ce qui était en approche finissait par passer ailleurs, sur une autre ligne, pour quelqu'un d'autre.","Une voiture ralentit à sa hauteur, hésita, repartit. Ses feux arrière laissèrent deux traînées rouges sur le bitume mouillé, comme un trait de crayon qu'on aurait voulu effacer trop vite.","Elle compta les secondes entre deux rafales. Elle comptait toujours quelque chose, quand elle attendait : les fenêtres allumées, les pas des passants, les mots qu'elle n'avait pas dits.")+`<hr>`+`<h2>Le carnet</h2>`+msP("Sur le banc, quelqu'un avait laissé un carnet. Couverture noire, élastique usé, le genre d'objet qu'on ne perd pas par hasard.","Elle ne voulait pas l'ouvrir. Elle l'ouvrit quand même.","À la première page, d'une écriture serrée qu'elle ne connaissait pas, il y avait son nom. Et en dessous, une date : celle de demain.","Mara referma le carnet d'un coup sec, comme on referme une porte sur un courant d'air. Elle regarda autour d'elle. La rue était vide. L'abri était vide. Le panneau, imperturbable, annonçait toujours le tram en approche.","Elle rouvrit le carnet. Les pages suivantes étaient couvertes de la même écriture, minuscule, régulière, sans une rature. Des heures, des lieux, des noms de rues qu'elle connaissait par cœur. La boulangerie de la rue Haute. Le pont de la Darse. La laverie de nuit.","Et à chaque fois, en marge, un petit dessin : un œil ouvert.","— C'est une blague, dit-elle à voix haute, et sa voix lui parut étrangère, trop mince pour la nuit."),"station"],
    ["La voie sept",`<h2>Le gardien</h2>`+msP("Au dépôt nord, Ilyes faisait sa ronde comme chaque nuit, une lampe dans une main, un thermos dans l'autre.","Il connaissait chaque rame par son numéro. Il connaissait leurs bruits, leurs manies, la 118 qui grinçait dans les virages, la 140 dont la porte arrière s'ouvrait toute seule par temps froid. Trente-deux ans de nuits, ça vous apprend à écouter les machines comme on écoute des chiens endormis.","C'est pour ça qu'il s'arrêta net devant la voie sept : la 214 était là, phares allumés.","La 214 avait été démontée il y a onze ans. Il avait assisté au découpage, il avait gardé une poignée en souvenir, elle était encore dans le tiroir de sa cuisine, entre les piles et les élastiques.","Il éteignit sa lampe. Dans le noir, les phares de la 214 ne faisaient aucune ombre.","— Qui est là ? demanda-t-il, et personne ne répondit, mais quelque chose, à l'intérieur de la rame, tourna lentement une page."),"station"],
    ["La laverie",`<h2>Les Veilleurs</h2>`+msP("Ils étaient six, assis en cercle dans l'arrière-salle d'une laverie fermée. Six carnets posés sur leurs genoux. Six dates de demain.","— On s'appelle les Veilleurs, dit la plus âgée. Pas parce qu'on l'a choisi. Parce qu'on ne dort plus.","Les machines tournaient à vide derrière la cloison, un ronronnement continu qui couvrait le bruit de la pluie. Quelqu'un avait posé une bouilloire sur une chaise. Personne ne buvait.","Mara serra son carnet contre elle. Elle n'avait pas encore décidé si elle était venue pour comprendre ou pour qu'on lui dise qu'elle était folle. Les deux, peut-être. Les deux, c'était souvent ce qu'on venait chercher dans les arrière-salles.")]]),
   mk("Journal de bord",{mat:"codex",cxt:"lames",color:"#2b2f35",rel:"simple",ferm:"aucune",acc:"#141414",titre:"plaque",police:"sans",art:null,decos:[],usure:0},{tone:"creme",motif:"ligne",type:"lame",age:0},{font:"sans",size:17},[
    ["Jour 1",msP("La station dort. Je suis le seul à veiller, avec les écrans et le bourdonnement des pompes.","J'ai décidé de tenir ce journal sur une lame : on dit que le verre garde mieux les mots que le papier. On verra.","Ce soir, le hublot donne sur la face sombre. Pas une lumière, pas un repère. Juste le reflet de mon visage dans la vitre, et derrière, le vide qui a l'air de respirer.")]]),
   mk("Nouvelles d'hiver",{mat:"kraft",color:"#c9a77c",rel:"spirale",ferm:"aucune",acc:"#141414",titre:"papier",police:"type",art:null,decos:["cafe"],usure:.4},{tone:"blanc",motif:"ligne",type:"standard",age:.1},{font:"machine",size:17,typing:true},[
    ["La neige à Troyes",msP("Il neigeait sur les maisons à pans de bois, et les poutres faisaient des rayures sombres dans tout ce blanc, comme les lignes d'un cahier.","Je suis arrivé par le train de 7 h 12. Personne ne m'attendait, ce qui me convenait.")]])];
  for(const m of M.reverse()){const c={id:uid(),title:m.title,format:"portrait",cover:m.cover,paper:m.paper,pages:[],ms:m.ms,pub:{on:false,journal:false,oeuvres:false,text:""},sale:{on:false,price:12,pdf:true,print:false,licence:"perso"},created:Date.now(),updated:Date.now()};await saveCarnet(c);carnets.unshift(c)}}

/* ---------- la musique dans le Carnet aussi ---------- */
function openAmbSheet(){sheet(s=>{s.append(el("h3",{},"Musique"),el("p",{class:"sub"},"Une ambiance pendant que tu dessines. Elle continue quand tu tournes les pages."));const box=el("div");const fill=()=>{box.innerHTML="";msPMusique(box);box.querySelectorAll(".ms-amb button").forEach((b,i)=>{b.onclick=()=>{const k=["pluie","feu","vent"][i];ambPlay(SON.cur===k?null:k);fill()}});box.querySelectorAll(".ms-radio").forEach((b,i)=>{b.onclick=()=>{const R=["lofi","piano","ost"];MS.radio=MS.radio===R[i]?null:R[i];if(PARW){try{parent.postMessage({nx:"radio",cmd:MS.radio?"play":"stop",ch:MS.radio},location.origin)}catch(_){}}else toast("Dans ta Station, la Radio jouera ici. L'essai n'a que les ambiances.");fill()}})};fill();s.append(box,el("div",{class:"sheet-foot"},el("button",{class:"btn",onclick:closeSheet},"Fermer")))})}
