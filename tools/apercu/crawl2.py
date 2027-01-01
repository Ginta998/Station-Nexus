import sys,json; sys.path.insert(0,'/home/claude/reel'); sys.argv=['x']
from base import *
p='/home/claude/essai/vu_t.json'; S=json.load(open(p)); seen=set(S); n0=len(S)
def f(r):
    q=r.url[len(U):].split('?')[0] if r.url.startswith(U) else ''
    if q and q not in seen and '/static/' in q: seen.add(q); S.append(q)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=ARGS); c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True); c.add_init_script(INIT%f"localStorage.setItem('sx_token','{J['brichel']}')"); g=c.new_page(); g.on('request',f)
    def H(): g.goto(U+'/'); g.wait_for_selector('[data-testid=explorer]',timeout=40000); g.wait_for_timeout(1500)
    H(); g.click('[data-testid=modifier-btn]'); g.wait_for_timeout(1200); L=g.evaluate("()=>[...document.querySelectorAll('[data-testid^=mdf-]')].map(e=>e.dataset.testid)"); print(L)
    for t in L:
        if t in('mdf-fermer',): continue
        H(); g.click('[data-testid=modifier-btn]'); g.wait_for_timeout(1000)
        try: g.click(f'[data-testid={t}]',timeout=3000); g.wait_for_timeout(1800)
        except Exception as e: print(t,'non')
    H(); g.evaluate("()=>document.querySelector('[data-testid=mobile-menu-btn]').click()"); g.wait_for_timeout(1000)
    H(); g.evaluate("()=>document.querySelector('.xp-c').click()"); g.wait_for_timeout(1500)
json.dump(S,open(p,'w')); print(n0,S[n0:])
