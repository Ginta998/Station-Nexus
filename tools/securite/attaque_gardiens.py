# Les gardiens à l'épreuve : Punk (la garde anti-robot) et Sayuri (la Sentinelle), attaqués au maximum.
# Base simulée (mongomock), aucune donnée réelle. Lancer : python3 tools/securite/attaque_gardiens.py
import os, sys, json, time, base64, hashlib
os.environ.update(MONGO_URL="mongodb://x", DB_NAME="t", JWT_SECRET="s" * 32, ADMIN_PIN="9999", GARDE="on")
import mongomock_motor, motor.motor_asyncio
motor.motor_asyncio.AsyncIOMotorClient = mongomock_motor.AsyncMongoMockClient
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "backend"))
import server, garde, anyio
from fastapi.testclient import TestClient
c = TestClient(server.app, raise_server_exceptions=False)
db = server.db
res = []
def chk(name, cond, detail=""):
    res.append((name, cond)); print(("OK  " if cond else "FAIL"), name, ("— " + detail) if detail and not cond else "")
n_ip = [0]
def IP():
    n_ip[0] += 1; return f"77.{n_ip[0] // 250 % 250}.{n_ip[0] % 250}.{n_ip[0] % 200}"
def H(ip=None, ua="Mozilla/5.0 (Windows NT 10.0) Chrome/120", tok=None, g=None):
    h = {"x-forwarded-for": f"203.0.113.9, {ip or IP()}", "user-agent": ua}  # la vraie adresse est la dernière (celle que notre proxy ajoute)
    if tok: h["Authorization"] = f"Bearer {tok}"
    if g is not None: h["x-garde"] = g
    return h
def resoudre(d):
    n = 0
    while True:
        h = hashlib.sha256(f"{d['salt']}{n}".encode()).digest()
        if garde._zeros(h) >= d["diff"]: return str(n)
        n += 1
def preuve(d, nonce=None, hp=False):
    return base64.b64encode(json.dumps({**d, "nonce": nonce if nonce is not None else resoudre(d), **({"hp": "http://spam"} if hp else {})}).encode()).decode()
async def seed():
    await db.creations.insert_one({"id": "free1", "title": "Libre", "is_paid": False, "order": 1})
    await db.users.insert_one({"id": "plat", "email": "plat@exemple.fr", "is_admin": True, "plateforme": True, "password_hash": "x"})
anyio.run(seed)
ADM = server._mint_token("plat", "plat@exemple.fr")
FORMS = [("POST", "/api/comments", {"creation_id": "free1", "name": "x", "text": "y"}), ("POST", "/api/subscribers", {"email": "z@exemple.fr"}),
         ("POST", "/api/auth/register", {"email": "r@exemple.fr", "password": "Motdepasse!long1", "birthdate": "1990-01-01"}),
         ("POST", "/api/auth/login", {"email": "r@exemple.fr", "password": "Motdepasse!long1"}), ("POST", "/api/reports", {"target_type": "autre", "reason": "spam", "details": "x", "email": "s@exemple.fr", "good_faith": True})]

print("=== PUNK · la garde anti-robot ===")
for m, p, body in FORMS:
    r = c.request(m, p, json=body, headers=H()); chk(f"Punk arrête un robot sans preuve sur {p} ({r.status_code})", r.status_code == 403)
r = c.post("/api/comments", json=FORMS[0][2], headers=H(g="n'importe-quoi")); chk(f"preuve illisible refusée ({r.status_code})", r.status_code == 403)
faux = {"salt": "a" * 24, "at": int(time.time()) - 30, "diff": garde.DIFF, "sig": "0" * 64}
r = c.post("/api/comments", json=FORMS[0][2], headers=H(g=preuve(faux))); chk(f"défi inventé (signature fausse) refusé ({r.status_code})", r.status_code == 403)
d = c.get("/api/garde/defi", headers=H()).json()
facile = {**d, "diff": 1}
r = c.post("/api/comments", json=FORMS[0][2], headers=H(g=preuve(facile))); chk(f"baisser la difficulté soi-même refusé ({r.status_code})", r.status_code == 403)
d = c.get("/api/garde/defi", headers=H()).json()
r = c.post("/api/comments", json=FORMS[0][2], headers=H(g=preuve(d))); chk(f"trop rapide (moins de 2 s) refusé ({r.status_code})", r.status_code == 403)
vieux = {"salt": "b" * 24, "at": int(time.time()) - 20 * 60, "diff": garde.DIFF}; vieux["sig"] = garde._sig(vieux["salt"], vieux["at"], vieux["diff"])
r = c.post("/api/comments", json=FORMS[0][2], headers=H(g=preuve(vieux))); chk(f"défi périmé (20 min) refusé ({r.status_code})", r.status_code == 403)
pret = {"salt": "c" * 24, "at": int(time.time()) - 5, "diff": garde.DIFF}; pret["sig"] = garde._sig(pret["salt"], pret["at"], pret["diff"])
r = c.post("/api/comments", json=FORMS[0][2], headers=H(g=preuve(pret, nonce="0"))); chk(f"preuve de travail fausse refusée ({r.status_code})", r.status_code == 403)
r = c.post("/api/comments", json=FORMS[0][2], headers=H(g=preuve(pret, nonce="9" * 40))); chk(f"nombre géant (débordement) refusé ({r.status_code})", r.status_code == 403)
r = c.post("/api/comments", json=FORMS[0][2], headers=H(g=preuve(pret, hp=True))); chk(f"champ piège rempli = robot ({r.status_code})", r.status_code == 403)
g = preuve(pret)
r = c.post("/api/comments", json=FORMS[0][2], headers=H(g=g)); chk(f"une vraie preuve passe ({r.status_code})", r.status_code in (200, 201))
r = c.post("/api/comments", json=FORMS[0][2], headers=H(g=g)); chk(f"rejouer la même preuve refusé ({r.status_code})", r.status_code == 403)
# l'économie du robot : combien coûte une preuve à la difficulté normale, puis quand il insiste
t0 = time.time(); [resoudre({"salt": f"s{i}", "diff": garde.DIFF}) for i in range(5)]; cout = (time.time() - t0) / 5
print(f"     · une preuve normale coûte {cout * 1000:.0f} ms à un robot en Python")
ipr = IP(); diffs = [c.get("/api/garde/defi", headers=H(ip=ipr)).json().get("diff") for _ in range(60)]
chk(f"Punk se méfie : un robot qui enchaîne les défis reçoit des énigmes plus dures ({diffs[0]} → {diffs[-1]} bits)", diffs[-1] >= garde.DIFF + 4 and diffs[0] == garde.DIFF)
print(f"     · à {diffs[-1]} bits, chaque essai coûte environ {cout * 2 ** (diffs[-1] - garde.DIFF):.1f} s au robot")
codes = [c.get("/api/garde/defi", headers=H(ip=ipr)).status_code for _ in range(80)]
chk(f"au-delà de 120 défis en 10 minutes, Punk ne répond plus ({codes[-1]})", 429 in codes)
autre = IP(); chk("un visiteur normal garde l'énigme facile", c.get("/api/garde/defi", headers=H(ip=autre)).json().get("diff") == garde.DIFF)
# même avec des preuves valides, la force brute bute sur la limite de connexion
ipb = IP(); codes = []
for i in range(14):
    dd = {"salt": f"brut{i:020d}", "at": int(time.time()) - 5, "diff": garde.DIFF}; dd["sig"] = garde._sig(dd["salt"], dd["at"], dd["diff"])
    codes.append(c.post("/api/auth/login", json={"email": "r@exemple.fr", "password": f"faux{i}"}, headers=H(ip=ipb, g=preuve(dd))).status_code)
chk(f"un robot qui paie chaque preuve bute quand même sur la limite de connexion ({sorted(set(codes))})", 429 in codes)

print("=== SAYURI · la Sentinelle ===")
import sentinelle
async def nb_hits(ip): return await db.defense_hits.count_documents({"ip": ip})
ipc = IP(); r = c.get("/api/internal/keys", headers=H(ip=ipc))
chk(f"un piège répond comme une adresse qui n'existe pas ({r.status_code})", r.status_code == 404 and "keys" not in r.text.lower())
chk("…mais Sayuri a noté la visite", anyio.run(nb_hits, ipc) == 1)
nouvelles = ["/.env", "/.git/config", "/wp-login.php", "/phpmyadmin", "/actuator/env", "/swagger.json", "/openapi.json", "/graphql", "/.aws/credentials"]
ok_n = 0
for p in nouvelles:  # un navigateur ordinaire, une porte chacun : chaque porte est bien piégée et notée
    ipx = IP(); r = c.get("/api" + p, headers=H(ip=ipx)); ok_n += r.status_code == 404 and anyio.run(nb_hits, ipx) == 1
chk(f"les portes classiques des scanners sont piégées ({ok_n}/{len(nouvelles)} notées)", ok_n == len(nouvelles))
ips = IP()
for p in nouvelles[:3]: c.get("/api" + p, headers=H(ip=ips, ua="Mozilla/5.0 zgrab/0.x"))
dfn = c.get("/api/admin/defense", headers=H(tok=ADM)).json()
lv = {x.get("ip"): x.get("level") for x in (dfn.get("suspects") or dfn.get("items") or dfn.get("ips") or [])} if isinstance(dfn, dict) else {}
chk(f"un scanner est classé « Attaque » (niveau 3) ({lv.get(ips)})", lv.get(ips) == 3, json.dumps(dfn)[:200])
chk(f"un curieux qui touche une seule porte reste « Curieux » ({lv.get(ipc)})", lv.get(ipc) == 1)
# la vraie attaque : Sayuri met en quarantaine tout de suite, sonne l'alerte, et la personne peut écrire
r = c.get("/api/profiles", headers=H(ip=ips)); chk(f"une vraie attaque est mise en quarantaine tout de suite ({r.status_code})", r.status_code == 403 and r.json().get("quarantaine") is True)
r = c.get("/api/profiles", headers=H(ip=ipc)); chk(f"un simple curieux n'est pas bloqué ({r.status_code})", r.status_code == 200)
al = c.get("/api/admin/defense/alerte", headers=H(tok=ADM)).json(); chk(f"l'alerte rouge attend le Capitaine ({al.get('n')})", al.get("n", 0) >= 1 and any(x.get("ip") == ips for x in al.get("items", [])))
r = c.post("/api/quarantaine/message", json={"texte": "C'est une erreur, je suis lectrice"}, headers=H(ip=ips)); chk(f"le message de déblocage sans preuve de Punk est refusé ({r.status_code})", r.status_code == 403 and not r.json().get("quarantaine"))
dq = c.get("/api/garde/defi", headers=H(ip=ips)); chk(f"même bloquée, l'adresse reçoit l'énigme de Punk ({dq.status_code})", dq.status_code == 200)
pq = {"salt": "q" * 24, "at": int(time.time()) - 5, "diff": garde.DIFF}; pq["sig"] = garde._sig(pq["salt"], pq["at"], pq["diff"])
r = c.post("/api/quarantaine/message", json={"texte": "C'est une erreur, je suis lectrice", "contact": "insta @lectrice"}, headers=H(ip=ips, g=preuve(pq))); chk(f"avec la preuve, le message part au Capitaine ({r.status_code})", r.status_code == 200)
r = c.post("/api/quarantaine/message", json={"texte": "pas bloquée"}, headers=H(ip=ipc)); chk(f"une adresse libre ne peut pas écrire par là ({r.status_code})", r.status_code == 400)
c.post("/api/admin/defense/alerte/vu", headers=H(tok=ADM)); chk("l'alerte vue ne revient plus", c.get("/api/admin/defense/alerte", headers=H(tok=ADM)).json().get("n") == 0)
c.delete(f"/api/admin/defense/blocks/{ips}", headers=H(tok=ADM)); r = c.get("/api/profiles", headers=H(ip=ips)); chk(f"le Capitaine lève la quarantaine : l'adresse revient ({r.status_code})", r.status_code == 200)
# l'énumération (ffuf, gobuster) : des dizaines de routes inexistantes
ipe = IP()
for i in range(30): c.get(f"/api/route-imaginaire-{i}", headers=H(ip=ipe, ua="Fuzz Faster U Fool v2"))
chk("l'énumération de routes est repérée (ffuf, gobuster…)", anyio.run(nb_hits, ipe) >= 1)
ipn = IP()
for i in range(30): c.get("/api/creations/inexistante", headers=H(ip=ipn))
chk("une œuvre introuvable plusieurs fois n'est pas prise pour une attaque", anyio.run(nb_hits, ipn) == 0)
# la mise en quarantaine, et toutes les façons de la contourner
ipq = IP()
r = c.post("/api/admin/defense/blocks", json={"ip": ipq, "days": 1, "reason": "test"}, headers=H(tok=ADM))
chk(f"Sayuri bloque une adresse sur décision de l'admin ({r.status_code})", r.status_code in (200, 201))
r = c.get("/api/profiles", headers=H(ip=ipq)); chk(f"l'adresse bloquée n'a plus accès ({r.status_code})", r.status_code == 403)
r = c.get("/api/profiles", headers={"x-forwarded-for": f"1.2.3.4, 5.6.7.8, {ipq}", "user-agent": "Mozilla/5.0"}); chk(f"contourner en ajoutant une fausse IP devant : refusé ({r.status_code})", r.status_code == 403)
r = c.get("/api/profiles", headers=H(ip=ipq, ua="Googlebot/2.1")); chk(f"contourner en se faisant passer pour Google : refusé ({r.status_code})", r.status_code == 403)
r = c.get("/api/profiles", headers=H(ip=ipq, tok="faux.jeton.admin")); chk(f"contourner avec un faux jeton d'admin : refusé ({r.status_code})", r.status_code == 403)
r = c.get("/api/profiles", headers=H(ip=ipq, tok=ADM)); chk(f"l'admin, lui, passe toujours (pour ne jamais s'enfermer dehors) ({r.status_code})", r.status_code == 200)
# Sayuri ne se laisse pas noyer : une attaque distribuée sur des milliers d'adresses ne remplit pas la base
avant = anyio.run(lambda: db.defense_hits.count_documents({}))
for i in range(700): c.get("/api/debug/env", headers=H())
apres = anyio.run(lambda: db.defense_hits.count_documents({}))
chk(f"700 adresses différentes sur un piège : la base n'est pas noyée ({apres - avant} traces gardées, plafond {sentinelle.BAIT_GLOBAL})", apres - avant <= sentinelle.BAIT_GLOBAL)
r = c.get("/api/debug/env", headers=H(ua="x" * 5000)); ua = anyio.run(lambda: db.defense_hits.find_one({}, sort=[("at", -1)])) or {}
chk("un navigateur au nom géant est tronqué dans le journal", len(ua.get("ua", "")) <= 240)
# les commandes de Sayuri sont à l'admin de la plateforme, à personne d'autre
r = c.post("/api/auth/register", json={"email": "curieux@exemple.fr", "password": "Motdepasse!long2", "birthdate": "1990-01-01"}, headers={**H(), "x-garde": preuve({**(dd := {"salt": "d" * 24, "at": int(time.time()) - 5, "diff": garde.DIFF}), "sig": garde._sig(dd["salt"], dd["at"], dd["diff"])})})
tu = r.json().get("token")
for m, p in [("GET", "/api/admin/defense"), ("POST", "/api/admin/defense/blocks"), ("DELETE", f"/api/admin/defense/blocks/{ipq}"), ("POST", f"/api/admin/defense/dismiss/{ipq}")]:
    r = c.request(m, p, json={"ip": "1.1.1.1", "days": 1}, headers=H(tok=tu)); chk(f"un compte ordinaire ne commande pas Sayuri : {m} {p} ({r.status_code})", r.status_code in (401, 403))
# l'aspiration : copier la vitrine page par page, même en changeant de déguisement
ipa = IP(); codes = []
for i in range(260): codes.append(c.get("/api/creations", headers=H(ip=ipa, ua=["Mozilla/5.0 Chrome", "Mozilla/5.0 Firefox", "Mozilla/5.0 Safari"][i % 3])).status_code)
chk(f"aspirer la vitrine en changeant de navigateur : ralenti ({codes.count(429)} refus)", 429 in codes)
ipt = IP(); codes = [c.get("/api/creations", headers=H(ip=ipt, ua="python-requests/2.31")).status_code for _ in range(50)]
chk(f"un outil de copie déclaré est ralenti bien plus tôt ({codes.index(429) if 429 in codes else 'jamais'})", 429 in codes and codes.index(429) <= 41)

print("=== SAYURI · la question de secours ===")
def proof(tag):
    d = {"salt": (tag * 24)[:24], "at": int(time.time()) - 5, "diff": garde.DIFF}; d["sig"] = garde._sig(d["salt"], d["at"], d["diff"]); return preuve(d)
ipu = IP(); UA1 = "Mozilla/5.0 (Windows NT 10.0) Chrome/120"; UA2 = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Safari/604"
r = c.post("/api/auth/register", json={"email": "lou@exemple.fr", "password": "Motdepasse!long3", "birthdate": "1990-01-01", "secours_q": "Le nom de mon premier chat ?",
                                        "secours_r": "Mistigri", "secours_i": "Un nom de dessin animé"}, headers=H(ip=ipu, ua=UA1, g=proof("u")))
chk(f"à l'inscription, la question de secours est enregistrée ({r.status_code})", r.status_code == 200 and r.json()["user"].get("secours_set") is True)
r = c.post("/api/auth/login", json={"email": "lou@exemple.fr", "password": "Motdepasse!long3"}, headers=H(ip=ipu, ua=UA1, g=proof("v")))
chk("même appareil : connexion directe, pas de question", r.status_code == 200 and "token" in r.json())
r = c.post("/api/auth/login", json={"email": "lou@exemple.fr", "password": "Motdepasse!long3"}, headers=H(ip=IP(), ua=UA2, g=proof("w"))); j = r.json()
chk("nouvel appareil : Sayuri pose la question, pas de jeton", j.get("need_secours") and "token" not in j and j.get("question") == "Le nom de mon premier chat ?" and not j.get("indice"))
r = c.post("/api/auth/secours/verify", json={"ticket": j["ticket"], "reponse": "Garfield"}, headers=H(ua=UA2)); chk(f"mauvaise réponse : « non, ce n'est pas ça », avec l'indice ({r.status_code})", r.status_code == 401 and r.json().get("indice") and r.json().get("restants") == 2)
r = c.post("/api/auth/secours/verify", json={"ticket": j["ticket"], "reponse": "  mistigri ! "}, headers=H(ua=UA2)); chk(f"la bonne réponse, sans tenir compte des majuscules ni de la ponctuation ({r.status_code})", r.status_code == 200 and "token" in r.json())
r = c.post("/api/auth/2fa/verify", json={"ticket": j["ticket"], "code": "123456"}); chk(f"le ticket de la question n'ouvre pas la double clé ({r.status_code})", r.status_code == 401)
r = c.post("/api/auth/login", json={"email": "lou@exemple.fr", "password": "Motdepasse!long3"}, headers=H(ip=IP(), ua=UA2, g=proof("x")))
chk("l'appareil validé est retenu : plus de question", "token" in r.json())
UA3 = "Mozilla/5.0 (Linux; Android 14) Firefox/120"; ipv = IP()
r = c.post("/api/auth/login", json={"email": "lou@exemple.fr", "password": "Motdepasse!long3"}, headers=H(ip=ipv, ua=UA3, g=proof("y"))); t = r.json()["ticket"]
codes = [c.post("/api/auth/secours/verify", json={"ticket": t, "reponse": f"faux{i}"}, headers=H(ip=ipv)).status_code for i in range(3)]
chk(f"trois mauvaises réponses : quarantaine ({codes})", codes[-1] == 403)
r = c.post("/api/auth/login", json={"email": "lou@exemple.fr", "password": "Motdepasse!long3"}, headers=H(ip=IP(), ua=UA1, g=proof("z")))
chk(f"le compte en quarantaine ne se connecte plus, même depuis son appareil ({r.status_code})", r.status_code == 403)
al = c.get("/api/admin/defense/alerte", headers=H(tok=ADM)).json(); chk("l'alerte rouge annonce le compte bloqué", any(x.get("kind") == "compte" for x in al.get("items", [])))
dfn = c.get("/api/admin/defense", headers=H(tok=ADM)).json(); uid = (dfn.get("comptes") or [{}])[0].get("id")
chk("le compte apparaît dans le rapport, sans son email", bool(uid) and "email" not in json.dumps(dfn.get("comptes")))
r = c.post(f"/api/admin/defense/comptes/{uid}/lever", headers=H(tok=TU if False else "x")); chk(f"seul le Capitaine lève une quarantaine ({r.status_code})", r.status_code in (401, 403))
c.post(f"/api/admin/defense/comptes/{uid}/lever", headers=H(tok=ADM)); c.delete(f"/api/admin/defense/blocks/{ipv}", headers=H(tok=ADM))
r = c.post("/api/auth/login", json={"email": "lou@exemple.fr", "password": "Motdepasse!long3"}, headers=H(ip=IP(), ua=UA1, g=proof("a1")))
chk(f"levée par le Capitaine : le compte revient ({r.status_code})", r.status_code == 200 and "token" in r.json())
tok = r.json()["token"]
r = c.put("/api/auth/secours", json={"question": "Ma ville natale ?", "reponse": "Champigny"}, headers=H(tok=tok)); chk(f"changer la question demande le mot de passe ({r.status_code})", r.status_code == 403)
r = c.put("/api/auth/secours", json={"question": "Ma ville natale ?", "reponse": "Champigny", "password": "Motdepasse!long3"}, headers=H(tok=tok)); chk(f"…avec le mot de passe, c'est fait ({r.status_code})", r.status_code == 200)
bk = c.get("/api/admin/backup", headers=H(tok=ADM)); chk("la sauvegarde ne contient pas la réponse de secours", bk.status_code != 200 or '"sel"' not in bk.text)

ok = sum(1 for _, x in res if x); print(f"\n{ok} / {len(res)}")
sys.exit(0 if ok == len(res) else 1)
