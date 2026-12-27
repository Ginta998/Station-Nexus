# Profil 1 — un attaquant expert contre la Nexus : voler des clés, prendre l'admin, aspirer les e-mails et les créations.
# Base simulée (mongomock), aucune donnée réelle touchée. Lancer : python3 tools/securite/attaque_expert.py
# Complète attaque.py (361 contrôles) avec les techniques d'un attaquant chevronné : jetons forgés, injections,
# affectation de masse, balayage automatique de TOUTES les routes, SSRF, CORS, traversée de chemins, fuites de secrets.
import os, sys, re, json, time, base64, hmac, hashlib
os.environ.update(MONGO_URL="mongodb://x", DB_NAME="t", JWT_SECRET="s" * 32, ADMIN_PIN="9999", GARDE="off",
                  STEAMGRIDDB_API_KEY="SGDB-SECRET-123", R2_SECRET_ACCESS_KEY="R2-SECRET-456", R2_ACCESS_KEY_ID="R2-ID-789")
import mongomock_motor, motor.motor_asyncio
motor.motor_asyncio.AsyncIOMotorClient = mongomock_motor.AsyncMongoMockClient
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
sys.path.insert(0, os.path.join(ROOT, "backend"))
import server, anyio
from fastapi.testclient import TestClient
from fastapi.routing import APIRoute
c = TestClient(server.app, raise_server_exceptions=False)  # une erreur 500 compte comme une réponse (la base simulée ne connaît pas tout)
db = server.db
res = []
def chk(name, cond, detail=""):
    res.append((name, cond)); print(("OK  " if cond else "FAIL"), name, ("— " + detail) if detail and not cond else "")
SECRETS = ["SGDB-SECRET-123", "R2-SECRET-456", "R2-ID-789", "s" * 32, "9999"]
ip = iter(range(1, 10**6))
def H(tok=None, extra=None):
    n = next(ip)  # une adresse neuve à chaque essai : sinon Sayuri bloque le test en route, et la suite ne prouve plus rien
    h = {"x-forwarded-for": f"44.1.1.1, 10.{n // 62500 % 250}.{n // 250 % 250}.{n % 250}"}
    if tok: h["Authorization"] = f"Bearer {tok}"
    if extra: h.update(extra)
    return h

async def seed():
    await db.users.insert_one({"id": "victime", "email": "victime@exemple.fr", "name": "Victime", "password_hash": server.pwd.hash("Victime!123long"), "birthdate": "1990-01-01", "verified": True})
    await db.users.insert_one({"id": "boss", "email": "boss@exemple.fr", "name": "Boss", "is_admin": True, "password_hash": server.pwd.hash("Boss!motdepasse99")})
    await db.creations.insert_one({"id": "payant1", "title": "Œuvre payante", "is_paid": True, "category": "livre", "order": 0, "chapters": [{"id": "ch1", "title": "Ch 1", "content": "<p>SECRET-CHAPITRE</p>", "is_paid": True}]})
    await db.subscribers.insert_one({"id": "sub1", "email": "abonne@exemple.fr", "created_at": "2026-01-01"})
    await db.comments.insert_one({"id": "com1", "creation_id": "payant1", "name": "Lecteur", "email": "lecteur@exemple.fr", "text": "bravo"})
anyio.run(seed)

# compte pirate ordinaire
r = c.post("/api/auth/register", json={"email": "pirate@exemple.fr", "password": "Pirate!motdepasse1", "birthdate": "1990-01-01", "is_admin": True, "plateforme": True, "role": "admin"}, headers=H())
tok = r.json().get("token")
print("— compte pirate créé :", r.status_code)

# ===== 1. Prendre l'admin =====
me = c.get("/api/auth/me", headers=H(tok)).json(); me = me.get("user", me)
chk("affectation de masse à l'inscription : is_admin / plateforme ignorés", not me.get("is_admin") and not me.get("plateforme"))
c.put("/api/auth/sync", json={"name": "Pirate", "is_admin": True, "plateforme": True}, headers=H(tok))
me = c.get("/api/auth/me", headers=H(tok)).json(); me = me.get("user", me)
chk("affectation de masse sur le profil : is_admin / plateforme ignorés", not me.get("is_admin") and not me.get("plateforme"))
import jwt as pyjwt
def forge(payload, key, alg="HS256"):
    return pyjwt.encode(payload, key, algorithm=alg)
p = {"sub": "boss", "user_id": "boss", "id": "boss", "is_admin": True, "exp": int(time.time()) + 3600}
r = c.get("/api/subscribers", headers=H(forge(p, "mauvaise-cle-" + "x" * 30)))
chk(f"jeton forgé avec une autre clé refusé ({r.status_code})", r.status_code in (401, 403))
hdr = base64.urlsafe_b64encode(b'{"alg":"none","typ":"JWT"}').rstrip(b"=").decode(); bod = base64.urlsafe_b64encode(json.dumps(p).encode()).rstrip(b"=").decode()
r = c.get("/api/subscribers", headers=H(f"{hdr}.{bod}."))
chk(f"jeton « alg: none » refusé ({r.status_code})", r.status_code in (401, 403))
r = c.get("/api/subscribers", headers=H(forge({**p, "exp": int(time.time()) - 10}, "s" * 32)))
chk(f"jeton expiré refusé ({r.status_code})", r.status_code in (401, 403))
# un jeton d'un utilisateur ordinaire, gonflé de droits dans sa charge, ne donne rien (les droits viennent de la base)
try:
    pl = pyjwt.decode(tok, options={"verify_signature": False}); pl.update({"is_admin": True, "plateforme": True})
    r = c.get("/api/subscribers", headers=H(forge(pl, "autre-cle" * 5)))
    chk(f"jeton ordinaire re-signé avec des droits d'admin refusé ({r.status_code})", r.status_code in (401, 403))
except Exception as e:
    chk("jeton ordinaire décodable", False, str(e))
# injection NoSQL au login
r = c.post("/api/auth/login", json={"email": {"$ne": None}, "password": {"$ne": None}}, headers=H())
chk(f"injection NoSQL au login refusée ({r.status_code})", r.status_code in (400, 401, 422))
r = c.post("/api/auth/login", json={"email": "boss@exemple.fr", "password": {"$gt": ""}}, headers=H())
chk(f"injection NoSQL sur le mot de passe refusée ({r.status_code})", r.status_code in (400, 401, 422))
# force brute sur le mot de passe de l'admin, en falsifiant son adresse à chaque essai (la vraie est la dernière)
codes = [c.post("/api/auth/login", json={"email": "boss@exemple.fr", "password": f"essai{i}"}, headers=H(extra={"x-forwarded-for": f"44.2.{i}.7, 10.9.9.9"})).status_code for i in range(30)]
chk(f"force brute sur l'admin freinée même en falsifiant son adresse ({sorted(set(codes))})", 429 in codes or 423 in codes)
# énumération des comptes : même réponse pour un e-mail inconnu et un mauvais mot de passe
a = c.post("/api/auth/login", json={"email": "personne@exemple.fr", "password": "x" * 12}, headers=H())
b = c.post("/api/auth/login", json={"email": "victime@exemple.fr", "password": "x" * 12}, headers=H())
chk("on ne devine pas si un e-mail a un compte (login)", a.status_code == b.status_code and a.json().get("detail") == b.json().get("detail"), f"{a.status_code}/{b.status_code} {a.text[:80]} | {b.text[:80]}")
r1 = c.post("/api/auth/register", json={"email": "victime@exemple.fr", "password": "Autre!motdepasse1", "birthdate": "1990-01-01"}, headers=H())
chk(f"réinscription sur un e-mail existant refusée sans voler le compte ({r1.status_code})", r1.status_code in (400, 409) and "token" not in r1.text)

# ===== 2. Balayage automatique de TOUTES les routes : sans compte, puis avec un compte ordinaire =====
PUBLIC_OK = re.compile(r"^/api/(push/(unsubscribe|test)$|creations/\{cid\}/watch$|newsletter/unsubscribe$|auth/(register|login|google|verify|2fa/verify|forgot|reset|password)|comments|profiles|subscribe|newsletter/subscribe|contact|reports?|signalement|legal|garde|shop/(avis|reviews|checkout|cart|order)|voyage/(demande|visa|passeport)|retours|beta/|stations/|carnets/.+/(like|vue)|yt-search|views?|stats/(vue|view|hit)|track|ping|tour/visite|sentinelle/rapport|membership/(checkout|portal)|payments?/|stripe|webhook|music/.+/(ecoute|play)|planches/.+/vue)")
FILL = lambda path: re.sub(r"\{[^}]+\}", "x", path)
anon_mut, user_mut, user_get_admin = [], [], []
for rt in server.app.routes:
    if not isinstance(rt, APIRoute) or not rt.path.startswith("/api"): continue
    for m in rt.methods - {"HEAD", "OPTIONS"}:
        path = FILL(rt.path)
        try:
            ra = c.request(m, path, json={}, headers=H())
            ru = c.request(m, path, json={}, headers=H(tok))
        except Exception as e:
            continue
        if m in ("POST", "PUT", "PATCH", "DELETE"):
            if ra.status_code < 300 and not PUBLIC_OK.match(rt.path): anon_mut.append(f"{m} {rt.path} → {ra.status_code}")
            if ru.status_code < 300 and not PUBLIC_OK.match(rt.path) and not re.match(r"^/api/(auth|me|profiles|favorites|membership|notifications|account|voyage|passeport|shop/(wishlist|panier)|carnets|planches)", rt.path):
                user_mut.append(f"{m} {rt.path} → {ru.status_code}")
        for s in SECRETS + ["victime@exemple.fr", "abonne@exemple.fr", "lecteur@exemple.fr", "SECRET-CHAPITRE", "password_hash"]:
            for who, rr in (("anonyme", ra), ("compte ordinaire", ru)):
                if s in rr.text:
                    user_get_admin.append(f"{who} · {m} {rt.path} laisse sortir « {s[:24]} »")
chk(f"aucune route qui modifie n'accepte un anonyme ({len(anon_mut)} à vérifier)", not anon_mut, " ; ".join(anon_mut[:12]))
chk(f"aucune route qui modifie n'accepte un compte ordinaire hors de son périmètre ({len(user_mut)} à vérifier)", not user_mut, " ; ".join(user_mut[:12]))
chk(f"aucune route ne laisse sortir un secret, un e-mail ou un chapitre payant ({len(user_get_admin)})", not user_get_admin, " ; ".join(sorted(set(user_get_admin))[:12]))

# ===== 3. Voler des clés =====
r = c.get("/openapi.json"); d = c.get("/docs")
chk(f"le plan complet de l'API (/openapi.json, /docs) n'est pas publié ({r.status_code}/{d.status_code})", r.status_code == 404 and d.status_code == 404)
leak = []
bundle = "/home/claude/prev/site/app.js"
if os.path.exists(bundle):
    js = open(bundle, encoding="utf-8", errors="ignore").read()
    for name, pat in [("clé Google", r"AIza[0-9A-Za-z_\-]{30,}"), ("clé Stripe secrète", r"sk_(live|test)_[0-9A-Za-z]{10,}"), ("clé R2/AWS", r"AKIA[0-9A-Z]{16}"),
                      ("jeton GitHub", r"gh[pousr]_[0-9A-Za-z]{30,}"), ("clé privée", r"-----BEGIN [A-Z ]*PRIVATE KEY"), ("clé OpenAI/Anthropic", r"sk-(ant-)?[0-9A-Za-z\-_]{30,}"),
                      ("code de la tour en clair", r"['\"]9474['\"]"), ("variable d'environnement serveur", r"(R2_SECRET|JWT_SECRET|STEAMGRIDDB_API_KEY|MONGO_URL)\s*[:=]\s*['\"][^'\"]{6,}")]:
        if re.search(pat, js): leak.append(name)
    chk(f"le code envoyé au navigateur ne contient aucune clé ni secret ({', '.join(leak) or 'rien'})", not leak)
r = c.get("/api/settings", headers=H())
chk("les réglages publics ne contiennent aucune clé", not any(s in r.text for s in SECRETS) and not re.search(r"(api_key|secret|password)\"\s*:\s*\"[^\"]{6,}", r.text, re.I))

# ===== 4. Voler les e-mails, contacts et créations =====
r = c.get("/api/subscribers", headers=H(tok)); chk(f"liste des abonnés fermée à un compte ordinaire ({r.status_code})", r.status_code in (401, 403))
r = c.get("/api/profiles", headers=H()); chk("les profils publics ne montrent aucun e-mail", "@exemple.fr" not in r.text)
r = c.get("/api/comments?creation_id=payant1", headers=H()); chk("les commentaires publics ne montrent aucun e-mail", "lecteur@exemple.fr" not in r.text)
r = c.get("/api/creations/payant1", headers=H(tok)); chk("un chapitre payant ne sort pas vers un compte qui ne l'a pas acheté", "SECRET-CHAPITRE" not in r.text)
r = c.get("/api/creations", headers=H()); chk("la liste des créations ne contient pas le texte payant", "SECRET-CHAPITRE" not in r.text)
r = c.get("/api/admin/backup", headers=H(tok)); chk(f"la sauvegarde complète est fermée ({r.status_code})", r.status_code in (401, 403))

# ===== 5. Techniques d'infrastructure =====
r = c.options("/api/auth/me", headers={"Origin": "https://pirate.example", "Access-Control-Request-Method": "GET"})
ao = r.headers.get("access-control-allow-origin", "")
chk(f"CORS : un site pirate n'est pas autorisé à lire les réponses avec les cookies (« {ao or 'aucun'} »)", ao not in ("*", "https://pirate.example") or r.headers.get("access-control-allow-credentials") != "true")
for p in ["/api/atelier-files/..%2F..%2F..%2Fetc%2Fpasswd", "/api/atelier-files/%2e%2e/%2e%2e/server.py", "/api/public-files/../../backend/server.py"]:
    r = c.get(p, headers=H()); chk(f"traversée de chemin refusée {p} ({r.status_code})", r.status_code >= 400 and "root:" not in r.text and "import " not in r.text)
r = c.put("/api/auth/sync", json={"preferences": {"x": "A" * 3_000_000}}, headers=H(tok))
chk(f"un compte ne peut pas remplir la base avec 3 Mo de « préférences » ({r.status_code})", r.status_code in (400, 413, 422))
r = c.put("/api/auth/sync", json={"name": "<img src=x onerror=alert(1)>"}, headers=H(tok))
chk(f"un pseudo piégé en HTML est refusé ({r.status_code})", r.status_code in (400, 422))
r = c.put("/api/auth/sync", json={"avatar": "javascript:alert(1)"}, headers=H(tok)); me = c.get("/api/auth/me", headers=H(tok)).json(); me = me.get("user", me)
chk("un avatar en « javascript: » est ignoré", "javascript" not in str(me.get("avatar", "")))
r = c.get("/api/profiles", headers=H())
hd = {k.lower(): v for k, v in r.headers.items()}
chk("en-têtes de protection présents (nosniff, cadre, référent)", "nosniff" in hd.get("x-content-type-options", "") and ("x-frame-options" in hd or "frame-ancestors" in hd.get("content-security-policy", "")))

# SSRF : même l'admin (ou quelqu'un qui lui aurait volé son jeton) ne fait pas sonder le réseau interne au serveur
import atelier as _at
bt = server._mint_token("boss", "boss@exemple.fr")  # le jeton de l'admin, comme s'il avait été volé
for u in ["http://127.0.0.1:8001/api/admin/backup", "http://169.254.169.254/latest/meta-data/", "http://localhost:27017", "file:///etc/passwd"]:
    r = c.get("/api/atelier/embed-check", params={"url": u}, headers=H(bt)); chk(f"SSRF refusé vers {u} ({r.status_code})", r.status_code == 400)
def _redir_interne():
    try:
        anyio.run(lambda: _at._get_public("http://127.0.0.1/"))
        return False
    except ValueError:
        return True
chk("une redirection vers le réseau interne est refusée à chaque étape", _redir_interne())
ok = sum(1 for _, x in res if x); print(f"\n{ok} / {len(res)}")
sys.exit(0 if ok == len(res) else 1)
