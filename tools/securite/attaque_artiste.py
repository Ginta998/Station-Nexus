# « L'autre artiste » : Ada possède sa propre Station, et essaie TOUTES les adresses du serveur pour lire ou abîmer ce qui est à Brichel.
# Chaque donnée de Brichel porte une marque secrète : si une marque sort, ou si un document bouge, c'est une faille.
# Base simulée (mongomock), aucune donnée réelle. Lancer : python3 tools/securite/attaque_artiste.py   (V=1 : le détail)
import copy, glob, json, os, re, sys, logging
os.environ.update(MONGO_URL="mongodb://x", DB_NAME="t", JWT_SECRET="s" * 32, ADMIN_PIN="9999", GARDE="off")
import mongomock_motor, motor.motor_asyncio
motor.motor_asyncio.AsyncIOMotorClient = mongomock_motor.AsyncMongoMockClient
ICI = os.path.dirname(os.path.abspath(__file__)); BACK = os.path.join(ICI, "..", "..", "backend"); sys.path.insert(0, BACK)
import server, tenancy, anyio
from fastapi.testclient import TestClient
from controle_communes import PUBLIC, ECRITURES, controler
logging.disable(logging.CRITICAL)
V = os.environ.get("V"); c = TestClient(server.app, raise_server_exceptions=False); brute = server.db_brute; res = []
def chk(n, ok, d=""): res.append(ok); print("OK  " if ok else "FAIL", n, ("\n      " + d) if d and not ok else "")
COLS = sorted({x for f in glob.glob(BACK + "/*.py") for x in re.findall(r"\bdb\.([a-z_0-9]+)\.(?:find|insert|update|delete|count|aggregate|replace|distinct)", open(f).read())}
              | set(re.findall(r'"([a-z_]+)"', open(BACK + "/server.py").read().split("BACKUP_COLLECTIONS = [")[1].split("]")[0])) | tenancy.GLOBALES)
AN = "2026-12-01T10:00:00+00:00"
def marque(col, ch): return f"SECRET.{col}.{ch}"
TXT = ("title", "titre", "name", "nom", "text", "texte", "message", "note", "notes", "content", "body", "description", "ua", "label", "question", "raison", "from_name", "user_name", "artiste", "accroche", "address", "adresse")
def doc(col):
    d = {k: marque(col, k) for k in TXT}
    d.update({k: "canari" for k in ("id", "slug", "fp", "code", "cle", "creation_id", "cid", "ref", "fil", "token", "visa", "item_id", "univers")})
    d.update({k: "boss" for k in ("user_id", "uid", "account_id", "membre", "author_id", "owner_id", "from_id", "who")})
    d.update({"email": f"secret.{col}.email@x.fr", "mail": f"secret.{col}.mail@x.fr", "ip": f"SECRET.{col}.ip", "statut": "actif", "status": "ouvert", "kind": "action", "order": 1, "published": True,
              "created_at": AN, "updated_at": AN, "at": AN, "cree": AN, "le": AN, "day": "2026-12-01", "date": "2026-12-01", "station": "brichel"})
    return d
async def semer():
    for col in COLS:
        if col in ("users", "stations"): continue
        await brute[col].delete_many({}); await brute[col].insert_one(doc(col))
        if col not in tenancy.GLOBALES: await brute[col].insert_one({**{k: marque(col, k) for k in TXT}, "_id": "main", "station": "brichel"})
    await brute.users.delete_many({}); await brute.stations.delete_many({})
    U = lambda i, **k: {"id": i, "email": f"secret.users.email.{i}@x.fr", "name": f"SECRET.users.name.{i}", "created_at": AN, "email_verified": True, "birthdate": "1990-01-01", "phone": f"SECRET.users.phone.{i}", **k}
    await brute.users.insert_many([U("boss", is_admin=True, totp_secret="SECRET.users.totp", secours={"q": "SECRET.users.q", "sel": "00", "h": "x"}), U("lecteur"),
                                   {**U("ada"), "name": "Ada", "email": "ada@ada.fr", "phone": ""}, {**U("membre"), "name": "Mia", "email": "mia@mia.fr", "phone": ""}])
    await brute.stations.insert_many([{"slug": "brichel", "nom": "Station de Brichel", "artiste": "Brichel", "ouverte": True, "ici": True, "proprietaires": ["boss"], "interne": "SECRET.stations.interne"},
                                      {"slug": "ada", "nom": "Station Ada", "artiste": "Ada", "ouverte": True, "proprietaires": ["ada"]}])
async def photo(): return {col: {str(d["_id"]): d async for d in brute[col].find({})} for col in COLS}
async def remettre(av, ap):
    for col in COLS:
        if av[col] != ap[col]:
            await brute[col].delete_many({})
            if av[col]: await brute[col].insert_many(copy.deepcopy(list(av[col].values())))
rien = lambda *a, **k: None
async def pas_de_mail(*a, **k): return True
server._send_email = pas_de_mail
J = {k: server._mint_token(k, k + "@x") for k in ("ada", "membre", "boss")}
QUI = [("Ada chez elle", "/api/~ada", "ada"), ("Ada chez Brichel", "/api", "ada"), ("un membre", "/api", "membre"), ("un inconnu", "/api", None)]
SPEC = server.app.openapi(); SCH = SPEC["components"]["schemas"]
def corps(s, p=0, nom=""):
    if p > 5: return None
    if "$ref" in s: return corps(SCH[s["$ref"].split("/")[-1]], p + 1, nom)
    for k in ("anyOf", "oneOf", "allOf"):
        if k in s: return corps(next((x for x in s[k] if x.get("type") != "null"), s[k][0]), p + 1, nom)
    if "enum" in s: return s["enum"][0]
    t = s.get("type")
    if t == "object" or "properties" in s: return {k: corps(v, p + 1, k) for k, v in s.get("properties", {}).items()}
    if t == "array": return [corps(s.get("items", {"type": "string"}), p + 1, nom)] if p < 4 else []
    if t == "integer" or t == "number": return s.get("minimum", 1)
    if t == "boolean": return True
    if "email" in nom or "mail" in nom: return "ada@ada.fr"
    if "date" in nom or nom.endswith(("_at", "_le")): return "2026-12-30"
    x = {"slug": "canari"}.get(nom, "canari"); m = s.get("minLength", 0); return (x * 40)[:max(m, 6)] if m > 6 else x
n = [0]
def tete(q):
    n[0] += 1; h = {"x-forwarded-for": f"10.{n[0] // 62500 % 250}.{n[0] // 250 % 250}.{n[0] % 250}", "user-agent": "Mozilla/5.0 Chrome/120"}
    if q: h["Authorization"] = "Bearer " + J[q]
    return h
ROUTES = [(m, r.path) for r in server.app.routes for m in sorted(getattr(r, "methods", None) or []) if m not in ("HEAD", "OPTIONS") and r.path.startswith("/api")]
fuites, ecrits, err, vus = {}, {}, {}, 0
def lire(txt): return {re.sub(r"\.(boss|lecteur)$", "", x) for x in re.findall(r"(?i)secret\.[a-z_0-9]+\.[a-z_]+(?:\.[a-z]+)?", txt.replace("@x.fr", ""))}
anyio.run(semer); AVANT = anyio.run(photo)
def essai(m, p, qui, pre, q, val):
    global vus
    u = re.sub(r"\{[^}]+\}", val, p); url = pre + u[4:]; op = SPEC["paths"].get(p, {}).get(m.lower(), {}); kw = {"headers": tete(q)}
    prm = {x["name"]: corps(x.get("schema", {}), 0, x["name"]) for x in op.get("parameters", []) if x["in"] == "query" and x.get("required")}
    if prm: kw["params"] = prm
    b = (op.get("requestBody") or {}).get("content", {})
    if "application/json" in b: kw["json"] = corps(b["application/json"]["schema"])
    elif b: kw["files"] = {"file": ("x.png", b"\x89PNG\r\n\x1a\n" + b"0" * 64, "image/png")}
    server._RL_HITS.clear()
    try: r = c.request(m, url, **kw)
    except Exception as e: err.setdefault((m, p), type(e).__name__ + " " + str(e)[:80]); return
    vus += 1
    if r.status_code >= 500: err.setdefault((m, p), f"{r.status_code} {qui}")
    for x in () if q == "boss" else lire(r.text if len(r.content) < 3_000_000 else ""): fuites.setdefault((m, p, x), set()).add(qui)
    return r.status_code
codes = {}
for m, p in ROUTES:
    if m == "GET":  # Brichel passe juste avant : une réponse gardée en mémoire ne doit pas être resservie à Ada
        for val in (("canari", "boss", "brichel", "main") if "{" in p else ("",)): essai(m, p, "", "/api", "boss", val)
        ap = anyio.run(photo)
        if ap != AVANT: anyio.run(remettre, AVANT, ap)
    for qui, pre, q in QUI:
        for val in (("canari", "boss", "brichel", "main") if "{" in p else ("",)):
            codes.setdefault((m, p), {}).setdefault(qui, set()).add(essai(m, p, qui, pre, q, val))
            if True:
                ap = anyio.run(photo)
                if ap != AVANT:
                    for col in COLS:
                        for i, d in AVANT[col].items():
                            if ap[col].get(i) != d and d.get("station") != "ada" and d.get("id") not in ("ada", "membre") and d.get("slug") != "ada":
                                ch = "effacé" if i not in ap[col] else ",".join(sorted(k for k in set(d) | set(ap[col][i]) if d.get(k) != ap[col][i].get(k)))
                                ecrits.setdefault((m, p, col, ch), set()).add(qui)
                    anyio.run(remettre, AVANT, ap)
mauv = {k: v for k, v in fuites.items() if not any(re.fullmatch(a, f"{k[0]} {k[1]}") and re.fullmatch(b, k[2], re.I) for a, b, _ in PUBLIC)}
abim = {k: v for k, v in ecrits.items() if not any(re.fullmatch(a, f"{k[0]} {k[1]}") and re.fullmatch(b, f"{k[2]} {k[3]}") for a, b, _ in ECRITURES)}
print(f"{len(ROUTES)} adresses, {vus} essais, {len(COLS)} sortes de données marquées, {len(err)} erreurs du serveur")
if V:
    for k, v in sorted(err.items()): print("  erreur", *k, v)
L = lambda D: "\n      ".join(f"{' '.join(k)}  ← {', '.join(sorted(v))}" for k, v in sorted(D.items()))
chk("aucune donnée de Brichel ne sort", not mauv, L(mauv))
chk("rien chez Brichel n'est modifié ni effacé", not abim, L(abim))
manque = controler()
chk("toute adresse qui touche aux données communes a été contrôlée", not manque, "\n      ".join(manque))
print(f"\n {sum(res)} / {len(res)}"); sys.stdout.flush(); os._exit(0 if all(res) else 1)
