# tout ce que l'accueil charge, dans tous les thèmes
import sys,json; A=sys.argv[1]; sys.path.insert(0,'/home/claude/reel'); sys.argv=['x']
from base import *
TH=json.load(open('/home/claude/essai/themes.json')); S=[]; seen=set()
def f(r):
    p=r.url[len(U):].split('?')[0] if r.url.startswith(U) else ''
    if p and p not in seen: seen.add(p); S.append(p)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=ARGS); tel=A=='t'
    c=b.new_context(viewport={'width':390,'height':844} if tel else {'width':1440,'height':900},has_touch=tel,is_mobile=tel); c.add_init_script(INIT%f"localStorage.setItem('sx_token','{J['brichel']}')"); g=c.new_page(); g.on('request',f)
    g.goto(U+'/'); g.wait_for_selector('[data-testid=explorer]',timeout=40000); g.wait_for_timeout(3000)
    def save(): json.dump(S,open(f'/home/claude/essai/vu_{A}.json','w'))
    def bas():
        for i in range(6): g.evaluate("i=>scrollTo(0,i*innerHeight*1.5)",i); g.wait_for_timeout(160)
    bas(); save()
    for p in ('/oeuvre/d6feb459-4a35-4b8f-926b-16d0b30afe68','/parametres','/planning','/a-propos','/bibliotheque','/soutien','/journal','/membres','/contact'):
        if A=='o': g.goto(U+p); g.wait_for_timeout(2500)
    g.goto(U+'/'); g.wait_for_selector('[data-testid=explorer]',timeout=40000); g.wait_for_timeout(1500)
    for k in TH:
        g.evaluate("k=>{localStorage.setItem('sx_theme',k);dispatchEvent(new Event('nx-theme-compte'))}",k); g.wait_for_timeout(900)
        bas() if A=='t' else g.wait_for_timeout(300)
    save()
    for ev in ("nx-modifier",):
        g.evaluate("scrollTo(0,0)"); g.click('[data-testid=modifier-btn]'); g.wait_for_timeout(1500); g.keyboard.press('Escape'); g.wait_for_timeout(500)
    for sel in ('galerie','editer'):
        g.goto(U+'/'); g.wait_for_selector('[data-testid=explorer]',timeout=40000); g.wait_for_timeout(1500)
        g.evaluate("s=>dispatchEvent(new CustomEvent('nx-studio',{detail:s}))",sel); g.wait_for_timeout(2500)
        for i in range(g.locator('[data-testid^=theme-tab-]').count()):
            g.evaluate("i=>document.querySelectorAll('[data-testid^=theme-tab-]')[i].click()",i); g.wait_for_timeout(900)
            g.evaluate("()=>document.querySelectorAll('*').forEach(e=>{if(e.scrollHeight>e.clientHeight+80&&/auto|scroll/.test(getComputedStyle(e).overflowY))e.scrollTop=1e6})"); g.wait_for_timeout(500)
        save()
print(A,len(S),sum('/media/' in x for x in S),[x for x in S if '/media/' not in x and '/api/' not in x and '/static/' not in x][:60])
