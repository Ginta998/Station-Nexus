#!/usr/bin/env python3
"""Manuscrit : le Carnet de ceux qui écrivent.
Ajoute au module Carnet (frontend/public/modules/carnet/index.html) la vue d'écriture des manuscrits,
la musique (ambiances, Radio) et l'étagère des manuscrits (?app=manuscrit).
Usage : manuscrit_patch.py <carnet/index.html> <sortie.html> [--essai]
--essai : la sortie démarre directement en Manuscrit (window.__NX_MS)."""
import sys, pathlib
HERE = pathlib.Path(__file__).parent / "manuscrit"
src, out = sys.argv[1], sys.argv[2]
essai = "--essai" in sys.argv
h = open(src, encoding="utf-8").read()

def rep(a, b, count=1):
    global h
    n = h.count(a)
    if n != count:
        sys.exit(f"motif trouvé {n} fois (attendu {count}) : {a[:90]!r}")
    h = h.replace(a, b)

css = (HERE / "ms.css").read_text(encoding="utf-8")
html = (HERE / "ms.html").read_text(encoding="utf-8")
js = (HERE / "ms.js").read_text(encoding="utf-8")

rep("&family=Cinzel:wght@600&display=swap", "&family=Cinzel:wght@600&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;1,7..72,400&family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=Courier+Prime:ital,wght@0,400;0,700;1,400&display=swap")
i = h.index('<section class="view" id="vLib">')
j = h.rindex("</style>", 0, i)
h = h[:j] + css + h[j:]
rep('<div class="toast" id="toast"></div>', html + '<div class="toast" id="toast"></div>')
rep('(()=>{"use strict";', '(()=>{"use strict";\nconst MSAPP=window.__NX_MS===true||new URLSearchParams(location.search).get("app")==="manuscrit";')
rep('indexedDB.open("nx-carnet-v4",1)', 'indexedDB.open(MSAPP?"nx-manuscrit-v1":"nx-carnet-v4",1)')
rep('for(const v of ["#vLib","#vEd","#vView","#vStation","#vWhere"])', 'for(const v of ["#vLib","#vEd","#vView","#vStation","#vWhere","#vMs"])')
# l'étagère : un manuscrit s'ouvre pour écrire
rep('openViewer(c,null,{drop:true})},230)};', 'MSAPP?openMs(c):openViewer(c,null,{drop:true})},230)};')
rep('el("b",{},"Nouveau carnet"),el("div",{style:"font-size:12px;margin-top:4px"},"Couverture, reliure, papier")', 'el("b",{},MSAPP?"Nouveau manuscrit":"Nouveau carnet"),el("div",{style:"font-size:12px;margin-top:4px"},"Couverture, reliure, papier")')
rep('el("div",{class:"nb-meta"},`${c.pages.length} pages · ${PTYPES[c.paper.type||"standard"].n} · ${RELIURES[c.cover.rel]?.n||""}`)', 'el("div",{class:"nb-meta"},c.ms?msMeta(c):`${c.pages.length} pages · ${PTYPES[c.paper.type||"standard"].n} · ${RELIURES[c.cover.rel]?.n||""}`)')
rep('function ctxMenu(c,x,y){closeCtx();', 'function ctxMenu(c,x,y){if(MSAPP)return msCtx(c,x,y);closeCtx();')
rep('async function seedModels(){', 'async function seedModels(){if(MSAPP)return msSeed();')
# l'atelier de reliure : un nouveau manuscrit s'ouvre pour écrire ; un manuscrit ouvert reprend son nouveau papier
rep('title:"Mon carnet",format:"portrait"', 'title:MSAPP?"Mon manuscrit":"Mon carnet",format:"portrait"')
rep('isNew?"Nouveau carnet":"Personnaliser"', 'isNew?(MSAPP?"Nouveau manuscrit":"Nouveau carnet"):(MSAPP?"Relier":"Personnaliser")')
rep('const nc=await createCarnet({title:d.title,format:d.format,cover:d.cover,paper:d.paper});wrapEl.remove();renderShelf();openEditor(nc,0)',
    'const nc=await createCarnet({title:d.title,format:d.format,cover:d.cover,paper:d.paper,...(MSAPP?{ms:msDef()}:{})});wrapEl.remove();renderShelf();MSAPP?openMs(nc):openEditor(nc,0)')
rep('wrapEl.remove();renderShelf();toast("Carnet mis à jour")}', 'wrapEl.remove();renderShelf();if(MS.c===c&&!$("#vMs").hidden){MS.paperURL=null;$("#msTitle").textContent=c.title;msLayout();msMeasureAll();toast("Manuscrit relié à neuf")}else toast(c.ms?"Manuscrit mis à jour":"Carnet mis à jour")}')
# la musique dans le Carnet
rep('<button class="ico gbtn" title="Guide" aria-label="Guide"></button>\n  </div>\n  <div class="ed-body">', '<button class="ico" id="edMus" title="Musique pendant que tu dessines" aria-label="Musique"></button><button class="ico gbtn" title="Guide" aria-label="Guide"></button>\n  </div>\n  <div class="ed-body">')
rep('<button class="ico" id="vwAmb" title="Ambiance de lecture" aria-label="Ambiance de lecture"></button>', '<button class="ico" id="vwAmb" title="Ambiance de lecture" aria-label="Ambiance de lecture"></button><button class="ico" id="vwMus" title="Musique" aria-label="Musique"></button>')
boot = '(async()=>{if(MODE==="lecteur"){await fontsReady();openPublic();return}'
rep(boot, js + '\nfor(const id of ["#edMus","#vwMus"]){const b=$(id);if(b){b.innerHTML=MSI(MSP.musique);b.onclick=openAmbSheet}}\nif(MSAPP)msApp();\n' + boot)
if essai:
    rep('<script>\n(()=>{"use strict";', '<script>window.__NX_MS=true</script>\n<script>\n(()=>{"use strict";')
open(out, "w", encoding="utf-8").write(h)
print("ok", out, len(h))
