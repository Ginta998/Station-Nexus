# aucun titre coupé, dans tous les thèmes : téléphone en très grands textes, puis ordinateur
import sys,json; from playwright.sync_api import sync_playwright
TH=json.load(open('themes.json')); tel=sys.argv[1]=='t'; N=int(sys.argv[2])
with sync_playwright() as pw:
    b=pw.chromium.launch(); c=b.new_context(viewport={'width':386,'height':790} if tel else {'width':1440,'height':900},has_touch=tel,is_mobile=tel); c.add_init_script("localStorage.setItem('sx_textscale_mobile','max')"); g=c.new_page(); g.on('pageerror',lambda e:print('JS',str(e)[:200],flush=True)); g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('[data-testid=explorer]',timeout=30000); g.wait_for_timeout(9000)
    for k in TH[N::3]:
        g.evaluate("k=>{localStorage.setItem('sx_theme',k);dispatchEvent(new Event('nx-theme-compte'))}",k); g.wait_for_timeout(2200)
        r=g.evaluate("()=>{const o=[];document.querySelectorAll('.xp-d b').forEach(b=>{if(getComputedStyle(b).display==='none'||!b.offsetHeight)return;const r=document.createRange();r.selectNodeContents(b);const t=r.getBoundingClientRect(),q=b.getBoundingClientRect();if(getComputedStyle(b.closest('.xp')).getPropertyValue('x'),b.closest('.xp').dataset.ds==='nexus'&&(t.height>q.height+1||t.width>q.width+1))o.push(b.textContent)});return [[...new Set(o)],document.documentElement.scrollWidth-innerWidth]}")
        if r[0] or r[1]>1: print(k,r,flush=True)
print('fini',sys.argv[1],N)
