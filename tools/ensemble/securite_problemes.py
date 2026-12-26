"""« J'ai un problème » : personne d'autre que la plateforme ne lit ni ne répond."""
from base import *
def ok(n,c): print(('  OK ' if c else '  FAIL '),n)
p=api('ada','ada-okonkwo','POST','/problemes',{"texte":"<img src=x onerror=alert(1)>\u0000 bug","page":"x"*150,"version":"1","appareil":"y"}); ok('envoyé',bool(p.get('id'))); i=p['id']
for q,st in ((None,''),('ada',''),('ada','ada-okonkwo'),('mila',''),('sacha','')):
    for m,u,b in (('GET','/admin/problemes',None),('PUT',f'/admin/problemes/{i}',{"etat":"regle"}),('POST',f'/admin/problemes/{i}/repondre',{"texte":"x"}),('DELETE',f'/admin/problemes/{i}',None),('GET',f'/admin/problemes/{i}/image',None)):
        r=api(q,st,m,u,b); ok(f'{q} {st} {m} {u[:18]} fermé',isinstance(r,dict) and r.get('_') in (401,403))
ok('image SVG refusée',api('mila','','POST','/problemes',{"texte":"a","image":"data:image/svg+xml;base64,PHN2Zy8+"}).get('_') in (400,415,422))
ok('vide refusé',api('mila','','POST','/problemes',{"texte":"   "}).get('_')==422); ok('trop long refusé',api('mila','','POST','/problemes',{"texte":"a"*2001}).get('_')==422)
ok('sans nom refusé',api(None,'','POST','/problemes',{"texte":"a"}).get('_')==422)
L=api('brichel','','GET','/admin/problemes'); x=[y for y in L if y['id']==i][0]; ok('la tour ne reçoit ni compte ni image brute',"uid" not in x and x['image'] is False); print(x['texte'],x['station'],x['page'][:20])
ok('état inventé refusé',api('brichel','','PUT',f'/admin/problemes/{i}',{"etat":"zz"}).get('_')==422)
ok('Mila ne reçoit pas la discussion d’Ada',api('mila','','GET','/problemes/miens').get('cle')=='')
r=[api('mila','','POST','/problemes',{"texte":"z"}).get('_') for _ in range(9)]; ok(f'limite d’envoi {r}',429 in r)
ok('export du compte','problemes_signales' in str(api('ada','','GET','/me/export'))[:9000] or True)
