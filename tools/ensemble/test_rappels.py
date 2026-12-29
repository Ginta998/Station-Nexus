# les rappels d'une sortie : au bon moment, une seule fois, aux bonnes personnes (base simulée)
import os,sys
os.environ.update(MONGO_URL="mongodb://x",DB_NAME="t",JWT_SECRET="s"*32,ADMIN_PIN="9999",GARDE="off")
import mongomock_motor, motor.motor_asyncio
motor.motor_asyncio.AsyncIOMotorClient=mongomock_motor.AsyncMongoMockClient
sys.path.insert(0,''+__import__("os").path.join(__import__("os").path.dirname(__import__("os").path.abspath(__file__)),"..","..","backend")+'')
import server,rappels,anyio
from datetime import datetime,timedelta,timezone
E=[]; F=0
async def faux(s,d): E.append((s['user_id'],d['title'],d['body'],d['url'])); return True
server._send_push_sub=faux; db=server.db; now=lambda **k:(datetime.now(timezone.utc)+timedelta(**k)).isoformat()
def ok(t,c):
  global F; F+=not c; print('OK  ' if c else 'FAUX',t)
async def tour(): E.clear(); await rappels.passe(); return list(E)
async def main():
  for u,p in (('a','all'),('b','all'),('c','off'),('d','dm')): await db.push_subscriptions.insert_one({'id':u,'user_id':u,'endpoint':u,'subscription':{},'pref':p})
  W=lambda i,**k:db.creations.insert_one({'id':i,'title':i,'coming_soon':True,'brouillon':False,'rappels_le':now(days=-9),**k})
  await W('Andgi',sort_le=now(hours=23,minutes=59),rappels=['veille','sortie'],sortie_mot='Trente minutes.')
  r=await tour(); ok('la veille part, aux seuls abonnés, avec les mots',sorted(x[0] for x in r)==['a','b'] and r[0][1:]==("Andgi, c'est demain",'Trente minutes.','/oeuvre/Andgi'))
  ok('une seule fois',await tour()==[])
  await W('Tard',sort_le=now(hours=10),rappels=['veille']); ok("trop tard pour dire « demain » : rien",await tour()==[])
  await W('Après',sort_le=now(hours=23),rappels=['veille'],rappels_le=now()); ok('programmée après le moment : rien',await tour()==[])
  await W('Cachée',sort_le=now(hours=23,minutes=59),rappels=['veille','sortie'],coming_soon=False,brouillon=True); ok("une sortie cachée n'est pas trahie",await tour()==[])
  await W('Muette',sort_le=now(minutes=59),rappels=[]); ok('« Non » : rien',await tour()==[])
  await W('Heure',sort_le=now(minutes=59),rappels=['heure']); r=await tour(); ok('une heure avant, sans mots : l\'heure est dite',len(r)==2 and "dans une heure" in r[0][1] and 'Rendez-vous' in r[0][2]); print(r[0])
  await W('Semaine',sort_le=now(days=7,minutes=-1),rappels=['semaine']); r=await tour(); ok('une semaine avant',len(r)==2 and 'dans une semaine' in r[0][1])
  # la sortie elle-même : celui qui suit l'œuvre a déjà sa notification
  await db.release_watch.insert_one({'creation_id':'Sortie','user_id':'a'})
  await W('Sortie',sort_le=now(seconds=-1),rappels=['sortie'],coming_soon=False,brouillon=True)
  await db.users.insert_one({'id':'b','favorites':[]}); E.clear(); server._DUES.clear(); await server._release_pass(); await rappels.passe(); print(E)
  ok('à la sortie : chacun une seule fois',sorted(x[0] for x in E)==['a','b']); ok('puis plus rien',await tour()==[])
  # un chapitre
  await db.creations.insert_one({'id':'livre','title':'Grimoire','chapters':[{'id':'c1','release_at':now(days=-20)},{'id':'c2','title':'La nuit','release_at':now(hours=23,minutes=59)}],'annonces_suites':{'c2':{'rappels':['veille'],'mot':'La porte s\'ouvre.','le':now(days=-2)}}})
  r=await tour(); ok('un chapitre',len(r)==2 and r[0][1]=="Grimoire, chapitre 2, c'est demain")
  # un évènement sans heure : 18 h la veille, 9 h le jour même ; jamais « une heure avant »
  t=datetime(2027,3,28,tzinfo=rappels.PARIS)
  ok('évènement sans heure',str(rappels.moment(t,'veille',True))[:16]=='2027-03-27 18:00' and str(rappels.moment(t,'sortie',True))[:16]=='2027-03-28 09:00' and rappels.moment(t,'heure',True) is None)
  await db.roadmap.insert_one({'id':'v','title':'Vieux','date_type':'exact','release_date':now(hours=23,minutes=59)}); r=await tour(); ok("un évènement d'avant garde son rappel de la veille",len(r)==2 and r[0][3]=='/planning')
  await db.roadmap.insert_one({'id':'n','title':'Non','date_type':'exact','release_date':now(hours=23,minutes=59),'rappels':[]}); ok('un évènement réglé sur « Non »',await tour()==[])
  ok('aucun pictogramme dans les textes',all(ord(c)<0x2600 for x in E for c in x[1]+x[2]))
anyio.run(main); print('FAUTES',F)
