# toute la Station : chaque page, ce qu'elle charge et ce que le serveur répond
import sys,json; A=sys.argv[1]; N=int(sys.argv[2]); sys.path.insert(0,'/home/claude/reel'); sys.argv=['x']
from base import *
S=[];D={};seen=set()
def f(r):
    if not r.url.startswith(U): return
    p=r.url[len(U):].split('?')[0]
    if p not in seen and '/api/' not in p: seen.add(p); S.append(p)
def h(r):
    if r.url.startswith(U+'/api/') and r.request.method=='GET' and r.status==200 and 'json' in r.headers.get('content-type',''):
        try: D.setdefault(r.url[len(U)+4:].split('?')[0],r.json())
        except Exception: pass
PG=['/atelier','/shop','/marketplace','/salon','/voyage','/tour','/services','/univers/USF','/partage','/journal/nouveau','/essai/alexandrie','/essai/manuscrit','/bibliotheque','/membres','/planning','/soutien','/contact','/a-propos','/parametres']
ET=['alexandrie','manuscrit','radio','cinema','salon','newsletter','stats','universes','inbox','tasks','arcade','comptes','carnet','vision','publier','reglages','artefacts','messages','affiche','galerie','detente','navigateur']
L=(PG+['/atelier?etape='+e for e in ET])[N::3]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=ARGS); tel=A=='t'; c=b.new_context(viewport={'width':390,'height':844} if tel else {'width':1440,'height':900},has_touch=tel,is_mobile=tel); c.add_init_script(INIT%f"localStorage.setItem('sx_token','{J['brichel']}')"); g=c.new_page(); g.on('request',f); g.on('response',h)
    for p in L:
        try: g.goto(U+p,timeout=20000); g.wait_for_timeout(4500)
        except Exception as e: print(p,str(e)[:80])
        json.dump([S,D],open(f'/home/claude/essai/v3_{A}{N}.json','w'))
print('ok',len(S),len(D))
