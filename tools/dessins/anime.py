import random,urllib.parse
def uri(s): return 'url("data:image/svg+xml,'+urllib.parse.quote(s,safe=" =:/;,()'+*@!$&?~.-_").replace('&','%26')+'")'
r=random.Random(95)
# --- Nuit 95 : une ville en aplats, tuile de 900 qui se répète
W,H=900,300; L=[]
def tour(x,w,h,face,cote,fen,pas=(9,13),dens=.55,toit=True):
    y=H-h; c=w*.24
    L.append(f'<path d="M{x} {y}h{w}v{h}h-{w}z" fill="{face}"/><path d="M{x+w-c:.0f} {y}h{c:.0f}v{h}h-{c:.0f}z" fill="{cote}"/><path d="M{x} {y}h{w}v5h-{w}z" fill="#04101c"/>')
    for j in range(int((h-20)/pas[1])):
        for i in range(int((w-c-8)/pas[0])):
            if r.random()<dens: L.append(f'<path d="M{x+5+i*pas[0]} {y+12+j*pas[1]}h5v{r.choice((4,6,8))}h-5z" fill="{r.choice(fen)}"/>')
    if toit:
        for _ in range(r.randint(2,4)):
            a=x+r.randint(4,max(5,w-14)); b=r.randint(6,20); L.append(f'<path d="M{a} {y-b}h{r.choice((3,7,10))}v{b}h-{r.choice((3,7))}z" fill="#04101c"/>')
for x,w,h in ((-10,90,150),(95,70,190),(180,110,130),(300,80,210),(395,100,160),(510,70,200),(590,120,140),(725,85,185),(820,90,150)): tour(x,w,h,'#12566a','#0b3b50',['#5fc4c0','#1d7c8b','#9be8d2'],dens=.4)
for x,w,h in ((20,80,105),(120,100,150),(245,75,120),(335,120,170),(480,85,110),(580,95,155),(700,110,120),(825,65,145)): tour(x,w,h,'#0a2c42','#061c2e',['#d9fff0','#7fdcd0','#2a8f9a','#ffe9a8'],(11,15),.5)
ville=f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" shape-rendering="crispEdges">'+''.join(L)+'</svg>'
feux='<svg xmlns="http://www.w3.org/2000/svg" width="900" height="300" viewBox="0 0 900 300">'+''.join(f'<circle cx="{x}" cy="{y}" r="9" fill="#ff2d3d" opacity=".28"/><circle cx="{x}" cy="{y}" r="3.2" fill="#ff5a5f"/>' for x,y in ((130,104),(340,84),(545,95),(768,110),(395,126),(628,140)))+'</svg>'
# --- Couverture de chapitre : trois formes, trait noir
form='<svg xmlns="http://www.w3.org/2000/svg" width="900" height="420" viewBox="0 0 900 420"><g stroke="#1b1a20" stroke-width="3" stroke-linejoin="round"><circle cx="300" cy="150" r="118" fill="#a58fd6"/><path d="M90 168h330v210H90z" fill="#f6c244"/><path d="M420 378 640 22l34 356z" fill="#8fcf3f"/><path d="M300 262h208v116H300z" fill="#f29cb0"/></g></svg>'
# --- Plein été : nuages découpés (tuile) et herbe au pinceau (tuile)
def nuage(x,y,k):
    b=[(0,0,34),(38,-20,40),(84,-34,48),(134,-16,42),(174,4,30)]; s=''.join(f'<circle cx="{x+a*k:.0f}" cy="{y+c*k:.0f}" r="{d*k:.0f}"/>' for a,c,d in b); base=f'<path d="M{x:.0f} {y:.0f}h{174*k:.0f}v{34*k:.0f}h-{174*k:.0f}z"/>'
    o=''.join(f'<circle cx="{x+a*k-5*k:.0f}" cy="{y+c*k-9*k:.0f}" r="{d*k*.9:.0f}"/>' for a,c,d in b)
    return f'<g fill="#9fd0ee">{s}{base}</g><g fill="#fff">{o}</g>'
ciel='<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="300" viewBox="0 0 1000 300">'+nuage(90,210,1.15)+nuage(470,250,.95)+nuage(740,190,.8)+''.join(f'<path d="M{x} {y}l{w} -{h} {w*.5:.0f} {h+5}-{w*.7:.0f} {h*.6:.0f}z" fill="#8fd6e6" opacity=".8"/>' for x,y,w,h in ((60,60,80,12),(330,40,110,15),(620,80,90,12),(830,50,70,10)))+'</svg>'
T=''.join(f'<path d="M{r.randint(0,590)} {r.randint(26,76)}h{r.randint(22,70)}l{r.randint(4,9)} 3h-{r.randint(20,50)}z" fill="{r.choice(("#1f7a45","#8fd05a","#17603a","#c9e27a"))}" opacity=".75"/>' for _ in range(60))
herbe='<svg xmlns="http://www.w3.org/2000/svg" width="640" height="80" viewBox="0 0 640 80"><path d="M0 16c80-14 160-14 320-2s240 12 320 2v64H0z" fill="#3ba455"/>'+T+'</svg>'
css=f'''/* Le côté anime des années 80 et 90 (1er janv. 2027, Brichel) : aplats, ombres nettes, peu de couleurs. Décors dessinés pour la Station, en vecteurs. */
/* Nuit 95 : la ville en bleu-vert, ses voyants rouges, le liseré rose */
.xp[data-sc=nuit95]{{--bg-primary:#06182a;--bg-secondary:#04101c;--text-primary:#e6fbf3;--text-secondary:#8fc9c6;--brand:#ff5a73;padding-bottom:92px!important}}
.xp[data-sc=nuit95]::before{{background:{uri(ville)} 50% 100%/auto max(84%,300px) repeat-x,linear-gradient(180deg,#05101f,#0a2f4a 46%,#1c7480 88%)}}
.xp[data-sc=nuit95]::after{{content:"";position:absolute;z-index:-1;inset:0 -100vw;pointer-events:none;background:{uri(feux)} 50% 100%/auto 84% repeat-x;animation:scVeille 3.6s steps(1) infinite}}@keyframes scVeille{{0%,54%{{opacity:1}}55%,100%{{opacity:.18}}}}
.xp[data-sc=nuit95] :is(.xp-cadre,.pr-af){{outline:2px solid #ff9db0;outline-offset:0}}
/* Couverture de chapitre */
.xp[data-sc=chapitre]{{--bg-primary:#a9dcc9;--bg-secondary:#8fcbb5;--text-primary:#1b1a20;--text-secondary:#3e4a48;--brand:#e0482f;padding-bottom:64px!important}}.xp:is([data-sc=chapitre],[data-sc=ete],[data-sc=nuit95]) :is(h3,.xp-so b){{text-shadow:none!important}}
.xp[data-sc=chapitre]::before{{background:{uri(form)} 50% 100%/auto 78% no-repeat,#a9dcc9}}
.xp[data-sc=chapitre] :is(.xp-cadre,.pr-af){{outline:3px solid #1b1a20}}
@media(min-width:900px){{.xp[data-sc=chapitre]::before{{background-position:calc(50% + min(36vw,560px)) 100%,0 0}}}}
/* Plein été */
.xp[data-sc=ete]{{--bg-primary:#1766c4;--bg-secondary:#0f4f9e;--text-primary:#fff;--text-secondary:#d6ecff;padding-bottom:112px!important}}
.xp[data-sc=ete]::before{{background:{uri(ciel)} 50% 100%/auto 300px repeat-x,linear-gradient(180deg,#0f4fb0 0 34%,#1f7ad6 34% 66%,#58aee6 66%)}}
.xp[data-sc=ete]::after{{content:"";position:absolute;z-index:-1;inset:auto -100vw 0;height:74px;pointer-events:none;background:{uri(herbe)} 50% 100%/auto 100% repeat-x}}
/* ---- Ombres de cellulo : trois tons francs, sans dégradé ---- */
html[data-ombre=cellulo]{{--ce-h:color-mix(in srgb,var(--brand) 52%,#fff);--ce-o:color-mix(in srgb,var(--brand) 66%,#14091f)}}
html[data-ombre=cellulo] :is(.sx-exp .btn.p,.xp-bt:not(.sec),.po .xp-bt:not(.sec),.sx-soutien:not(.stc) .s-cta,[data-testid=mobile-menu-btn],.wr-btn:not(.ghost)){{background:linear-gradient(180deg,var(--ce-h) 0 9%,var(--brand) 9% 84%,var(--ce-o) 84%)!important;border:2px solid #15121b!important;box-shadow:none!important}}
html[data-ombre=cellulo] .sx-exp .btn.s{{border:2px solid var(--text-primary)!important;background:linear-gradient(180deg,transparent 0 84%,color-mix(in srgb,var(--text-primary) 26%,transparent) 84%)!important}}
html[data-ombre=cellulo] .xp-ob .nx-box-front::after{{content:"";position:absolute;inset:0;z-index:6;pointer-events:none;background:linear-gradient(112deg,rgba(255,255,255,.26) 0 7%,transparent 7% 11%,rgba(255,255,255,.16) 11% 13%,transparent 13% 84%,rgba(10,4,24,.24) 84%)}}
html[data-ombre=cellulo] .xp-ob .nx-box-side::before{{background:linear-gradient(90deg,rgba(10,4,24,.5) 0 38%,rgba(10,4,24,.18) 38%)!important}}
html[data-ombre=cellulo] :is(.xp-cadre,.pr-af,.xp-ob .nx-box-front){{outline:2px solid #15121b}}
html[data-ombre=cellulo] .xp-ob::after{{background:#0a0418!important;opacity:.45;border-radius:50%;height:9px!important}}
html[data-ombre=cellulo] .pr-me{{background:linear-gradient(180deg,color-mix(in srgb,var(--text-primary) 24%,var(--bg-primary)) 0 30px,color-mix(in srgb,var(--text-primary) 9%,var(--bg-primary)) 30px 44px,transparent 44px),linear-gradient(180deg,transparent 46px,color-mix(in srgb,var(--bg-primary) 82%,#000) 46px)}}
/* ---- La trame d'imprimerie : sur le décor seulement, jamais sur une œuvre ni sous un texte ---- */
html[data-trame] .nx-tlayer::after{{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle,rgba(20,8,40,.5) .8px,transparent 1.15px) 0 0/4px 4px,radial-gradient(circle,rgba(20,8,40,.5) .8px,transparent 1.15px) 2px 2px/4px 4px;opacity:.13}}
/* ---- Cadence de dessin animé : les mouvements d'ambiance passent à douze images ---- */
html[data-cadence] :is(.xp-lu i,.pr-o,.pr-n,.crt-lum,.cpn-f i){{animation-timing-function:steps(12)!important}}html[data-cadence] :is(.xp-c .xp-v,.xp-ob,.pr-ob){{transition-timing-function:steps(4)!important}}
/* ---- La une qui déborde ---- */
.sx-exp .viewport.udb{{aspect-ratio:auto!important;height:auto!important;min-height:0!important;overflow:visible!important;background:none!important;display:grid;justify-items:center;padding:34px 0 14px;touch-action:pan-y}}.sx-exp .hero:has(.udb){{overflow:visible!important;background:none!important;border:0!important;box-shadow:none!important}}
.udb-c{{position:absolute;inset:74px 14px 34px;overflow:hidden;border:3px solid #1b1a20;background:{uri(form)} 50% 50%/cover no-repeat,#a9dcc9}}.udb.t1 .udb-c{{background:{uri(ciel)} 50% 80%/auto 90% repeat-x,linear-gradient(180deg,#0f4fb0 0 40%,#1f7ad6 40% 70%,#58aee6 70%)}}.udb.t2 .udb-c{{background:{uri(ville)} 50% 100%/auto 92% repeat-x,linear-gradient(180deg,#05101f,#0a2f4a 46%,#1c7480 88%)}}
.udb-i{{position:relative;display:block;padding:0;border:0;background:none;cursor:pointer;rotate:-2.2deg;animation:udbA .7s cubic-bezier(.2,1.3,.4,1) backwards}}.udb.t1 .udb-i{{rotate:2deg}}@keyframes udbA{{from{{opacity:0;transform:translate3d(0,46px,0) scale(.9)}}}}
.udb-i img{{display:block;max-width:min(62vw,420px);max-height:min(58vh,560px);width:auto;height:auto}}.udb-i.pl img{{outline:3px solid #1b1a20;outline-offset:-1px}}.udb-i.pl::after{{content:"";position:absolute;z-index:-1;inset:9px -9px -9px 9px;background:#1b1a20}}.udb .hdots{{z-index:4}}
@media(min-width:768px){{.sx-exp .viewport.udb{{padding:30px 0 20px}}.udb-c{{inset:96px 30px 54px}}.udb-i img{{max-width:380px;max-height:min(50vh,500px)}}}}
/* ---- Texte et image : l'image sort du cadre ---- */
.txb.v-deborde.im{{margin-top:54px;gap:0}}.txb.v-deborde .txb-t{{position:relative;padding:22px 20px 26px;border:3px solid #1b1a20;background:#f6c244;color:#1b1a20}}.txb.v-deborde .txb-t :is(h2,p,.txb-b){{color:#1b1a20}}.txb.v-deborde .txb-b{{border-color:#1b1a20}}
.txb.v-deborde.im .txb-t{{padding-top:64px}}.txb.v-deborde .txb-i{{position:relative;z-index:2;width:min(78%,460px);margin:0 0 -44px 22px;rotate:-1.6deg}}.txb.v-deborde .txb-i img{{outline:3px solid #1b1a20;outline-offset:-1px}}
@media(min-width:900px){{.txb.v-deborde.im:not(.seule){{grid-template-columns:40% 1fr;align-items:center}}.txb.v-deborde.im .txb-i{{width:auto;margin:-46px -70px -46px 40px}}.txb.v-deborde.im .txb-t{{padding:50px 50px 54px 110px}}}}
/* ---- Le générique ---- */
.gnq{{position:relative;height:min(92vw,420px);overflow:hidden;color:#fff4df;text-align:center;background:linear-gradient(180deg,#2a1f5c 0 22%,#6b3577 22% 44%,#c5536b 44% 66%,#f08a55 66% 84%,#f9c16b 84%)}}
.gnq::after{{content:"";position:absolute;inset:auto 0 -2px;height:66px;background:{uri(herbe.replace('#3ba455','#1c1433').replace('#1f7a45','#241a42').replace('#8fd05a','#31245a').replace('#17603a','#160f2a').replace('#c9e27a','#3a2b66'))} 50% 100%/auto 100% repeat-x}}
.gnq-d{{position:absolute;left:20px;right:20px;top:100%;animation:gnqM var(--gd,30s) -5s linear infinite}}@keyframes gnqM{{to{{transform:translate3d(0,calc(-100% - min(92vw,420px)),0)}}}}.gnq:active .gnq-d{{animation-play-state:paused}}.gnq:not(.vu) .gnq-d{{animation-play-state:paused}}
.gnq h2{{margin:0 0 40px;font:600 clamp(25px,7vw,40px)/1.1 var(--font-display);color:#fff4df}}.gnq-d{{text-shadow:1.5px 1.5px 0 #2a1f5c}}.gnq dt{{font:500 15px/1.3 var(--font-body);color:#ffdcae}}.gnq dd{{margin:3px 0 24px;font:600 20px/1.35 var(--font-body);color:#fff}}.gnq-f{{margin:30px 0 0;font:600 30px/1 var(--font-display)}}
.gnq.v-carton{{display:grid;place-content:center;padding:20px}}.gnq.v-carton .gnq-d{{position:static;animation:none}}.gnq.v-carton dl{{display:none}}
@media(prefers-reduced-motion:reduce){{.gnq-d{{position:static;animation:none;padding:40px 0 80px}}.gnq{{height:auto}}}}
/* ---- Le carton d'épisode et « À suivre » ---- */
.crt-ep{{position:fixed;inset:0;z-index:5000;display:grid;place-content:center;justify-items:center;gap:14px;padding:24px;border:0;text-align:center;color:#fff;background:#0b0a12;cursor:pointer;animation:cepF .3s ease-out both}}.crt-ep.part{{animation:cepP .32s ease-in both}}@keyframes cepF{{from{{opacity:0}}}}@keyframes cepP{{to{{opacity:0}}}}
.crt-ep i{{position:absolute;inset:0;background-size:cover;background-position:50% 24%;opacity:.55;filter:url(#nx-cel)}}.crt-ep.suivre i{{opacity:1}}.crt-ep i.aff{{background-size:auto 240%;background-position:50% 14%}}.crt-ep>:not(i,svg){{position:relative}}
.crt-ep small{{font:600 19px/1 var(--font-body);letter-spacing:.04em}}.crt-ep b{{max-width:16ch;font:700 clamp(32px,9vw,76px)/1.05 var(--font-display);text-wrap:balance;text-shadow:3px 3px 0 #0b0a12,-1px -1px 0 #0b0a12,1px -1px 0 #0b0a12,-1px 1px 0 #0b0a12}}.crt-ep small{{text-shadow:2px 2px 0 #0b0a12}}.crt-ep.suivre{{place-content:end;justify-items:end;padding:0 26px max(60px,env(safe-area-inset-bottom))}}.crt-ep.suivre b{{font-size:clamp(38px,11vw,84px)}}
.crt-ep::after{{content:"";position:absolute;left:0;bottom:0;height:5px;width:100%;background:#e0482f;transform-origin:0 50%;animation:cepT var(--ct,1.9s) linear both}}@keyframes cepT{{from{{transform:scaleX(0)}}}}
/* ---- Les autres écrans : aplats, trait franc, ombre décalée ---- */
html[data-ecrans]{{--an-t:color-mix(in srgb,var(--text-primary) 88%,var(--bg-primary));--an-o:color-mix(in srgb,var(--brand) 78%,var(--bg-primary))}}
html[data-ecrans] :is(div,section,article,li)[style*="background: var(--bg-secondary)"],html[data-ecrans] .jr-card{{background:linear-gradient(180deg,color-mix(in srgb,var(--bg-secondary) 90%,var(--text-primary)) 0 7px,var(--bg-secondary) 7px)!important;border:2px solid var(--an-t)!important;border-radius:3px!important;box-shadow:5px 5px 0 var(--an-o)!important;backdrop-filter:none!important}}
html[data-ecrans] main h1{{text-shadow:2px 2px 0 var(--an-o)}}
html[data-ecrans] .po-voile{{background:linear-gradient(180deg,transparent 0 30%,color-mix(in srgb,var(--bg-primary) 45%,transparent) 30% 46%,color-mix(in srgb,var(--bg-primary) 78%,transparent) 46% 62%,var(--bg-primary) 62%)!important}}
html[data-ecrans] .po :is(.po-t,h1){{text-shadow:3px 3px 0 var(--an-o)}}html[data-ecrans] .po .po-c img{{outline:3px solid var(--an-t);outline-offset:-1px}}
html[data-ecrans] .sx-header{{border-bottom:3px solid var(--an-o)!important;box-shadow:none!important}}
html[data-ecrans] .sx-menu{{border-left:3px solid var(--an-t)!important;box-shadow:-7px 0 0 var(--an-o)!important}}
html[data-ecrans] .sx-menu :is(.sx-menu-card,.sx-menu-profile,.sx-menu-list>*,.sx-menu-foot button){{border:2px solid color-mix(in srgb,var(--an-t) 70%,transparent)!important;border-radius:3px!important;box-shadow:none!important;background:linear-gradient(180deg,color-mix(in srgb,var(--text-primary) 11%,var(--bg-primary)) 0 88%,var(--an-o) 88%)!important}}
/* les modèles en petit */
.mb-une.v-deborde .im{{inset:20px 14px 14px;outline:2px solid #1b1a20}}.mb-une.v-deborde::after{{display:none}}.mb-une.v-deborde{{background:#a9dcc9}}.mb-une.v-deborde .im{{inset:8px auto 8px 50%;width:64px;margin-left:-32px;rotate:-4deg;z-index:2}}.mb-une.v-deborde::before{{content:"";position:absolute;z-index:1;inset:30px 16px 18px;background:#f6c244;border:2px solid #1b1a20}}.mb-une.v-deborde .tx{{display:none}}
.mb-texte.v-deborde{{position:relative;padding:14px}}.mb-texte.v-deborde .im{{flex:0 0 46px;z-index:2;align-self:center;height:72px;outline:2px solid #1b1a20;rotate:-3deg;margin-right:-22px}}.mb-texte.v-deborde .tx{{padding:12px 8px 12px 24px;background:#f6c244;color:#1b1a20;border:2px solid #1b1a20}}
.mb-generique{{display:block!important;text-align:center;color:#fff4df;background:linear-gradient(180deg,#2a1f5c 0 22%,#6b3577 22% 44%,#c5536b 44% 66%,#f08a55 66% 84%,#f9c16b 84%)}}.mb-generique b{{margin-top:22px;color:#fff4df!important}}.mb-generique .mb-li{{justify-items:center}}
.ts-anime{{display:grid;gap:6px;margin:0 0 20px}}.ts-anime p{{margin:0}}
'''
open('/home/claude/station-nexus/frontend/src/components/nexus/anime.css','w').write(css); print(len(css))
