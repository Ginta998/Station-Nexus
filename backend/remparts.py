# Les remparts : les défenses qui complètent la Sentinelle.
#  - les en-têtes du navigateur (bouclier) sur toutes les réponses de l'API ;
#  - la détection d'aspiration (rythmes impossibles pour un humain, outils de copie) : ralentit, puis signale à la Sentinelle ;
#  - le journal des actions de l'admin (qui a supprimé, changé un prix, exporté, et quand) et des connexions ;
#  - la double clé (code TOTP à 6 chiffres + codes de secours) pour entrer en admin, et l'alerte « nouvel appareil » ;
#  - les liens éphémères (vidéos servies par des liens signés qui expirent, sans jeton de compte dans l'adresse) ;
#  - le filigrane invisible des textes (une marque propre à chaque lecteur, que l'admin peut retrouver) ;
#  - la question de secours : choisie à l'inscription, Sayuri la pose quand une connexion paraît suspecte (nouvel appareil,
#    échecs répétés, adresse déjà repérée). Trois mauvaises réponses : le compte et l'adresse passent en quarantaine,
#    jusqu'à ce que l'admin les lève (alerte rouge).
# Hors la question de secours, ces défenses ralentissent, notent et signalent ; l'admin décide.
import base64
import hashlib
import hmac
import os
import re
import secrets
import struct
import time
import uuid
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from tenancy import STATION


def _now():
    return datetime.now(timezone.utc).isoformat()


def _key(name: str) -> bytes:
    """Une clé dérivée du secret du serveur, différente pour chaque usage."""
    return hashlib.sha256((os.environ.get("JWT_SECRET", "") + "|" + name).encode()).digest()


# ---------------- Double clé : TOTP (RFC 6238), sans dépendance ----------------
def totp_secret() -> str:
    return base64.b32encode(secrets.token_bytes(20)).decode().rstrip("=")


def _hotp(secret: str, counter: int) -> str:
    key = base64.b32decode(secret + "=" * (-len(secret) % 8), casefold=True)
    h = hmac.new(key, struct.pack(">Q", counter), hashlib.sha1).digest()
    o = h[-1] & 0x0F
    return str((struct.unpack(">I", h[o:o + 4])[0] & 0x7FFFFFFF) % 1_000_000).zfill(6)


def totp_now(secret: str, t: Optional[float] = None) -> str:
    return _hotp(secret, int((t or time.time()) // 30))


def totp_check(secret: str, code: str, window: int = 1) -> Optional[int]:
    """Renvoie le pas de temps accepté (pour refuser un code déjà utilisé), ou None."""
    code = re.sub(r"\D", "", code or "")
    if len(code) != 6 or not secret:
        return None
    step = int(time.time() // 30)
    for d in range(-window, window + 1):
        if hmac.compare_digest(_hotp(secret, step + d), code):
            return step + d
    return None


def _hash_code(c: str) -> str:
    return hmac.new(_key("secours"), re.sub(r"[^A-Z0-9]", "", c.upper()).encode(), hashlib.sha256).hexdigest()


# ---------------- Liens éphémères ----------------
LINK_TTL = 3 * 3600  # le temps d'une séance : le lien meurt ensuite (copié ailleurs, il ne sert plus)


def sign_link(cid: str, kind: str, uid: str, ttl: int = LINK_TTL) -> str:
    exp = int(time.time()) + ttl
    msg = f"{cid}|{kind}|{uid}|{exp}".encode()
    sig = base64.urlsafe_b64encode(hmac.new(_key("lien"), msg, hashlib.sha256).digest()[:18]).decode().rstrip("=")
    u = base64.urlsafe_b64encode(uid.encode()).decode().rstrip("=")
    return f"{exp}.{u}.{sig}"


def check_link(cid: str, kind: str, token: str) -> Optional[str]:
    """Renvoie l'identifiant du compte porté par le lien, s'il est authentique et encore valable."""
    try:
        exp_s, u, sig = (token or "").split(".")
        exp = int(exp_s)
        uid = base64.urlsafe_b64decode(u + "=" * (-len(u) % 4)).decode()
    except Exception:
        return None
    if exp < time.time() or exp > time.time() + LINK_TTL + 60:
        return None
    msg = f"{cid}|{kind}|{uid}|{exp}".encode()
    good = base64.urlsafe_b64encode(hmac.new(_key("lien"), msg, hashlib.sha256).digest()[:18]).decode().rstrip("=")
    return uid if hmac.compare_digest(good, sig) else None


# ---------------- Filigrane invisible ----------------
# Une marque faite de caractères invisibles (espaces de largeur nulle), glissée au début de quelques paragraphes.
# Elle suit le texte quand on le copie-colle ; l'admin la retrouve dans un texte publié ailleurs.
ZW = {"0": "​", "1": "‌"}
ZW_EDGE = "⁠"
_MARK_RE = re.compile(ZW_EDGE + "([​‌]{24,64})" + ZW_EDGE)


def mark_code() -> str:
    return secrets.token_hex(4)  # 32 bits


def _encode(code: str) -> str:
    bits = bin(int(code, 16))[2:].zfill(len(code) * 4)
    return ZW_EDGE + "".join(ZW[b] for b in bits) + ZW_EDGE


def watermark_html(html: str, code: str, every: int = 3) -> str:
    """Pose la marque après l'ouverture d'un paragraphe sur trois (le texte visible ne change pas)."""
    if not html or not code:
        return html
    m = _encode(code)
    n = {"i": 0}

    def put(mo):
        n["i"] += 1
        return mo.group(0) + (m if (n["i"] - 1) % every == 0 else "")
    out = re.sub(r"<p(?:\s[^>]*)?>", put, html)
    return out if n["i"] else m + html


def find_marks(text: str) -> list:
    codes = []
    for g in _MARK_RE.findall(text or ""):
        bits = "".join("0" if ch == "​" else "1" for ch in g)
        codes.append(format(int(bits, 2), "x").zfill(len(bits) // 4))
    return sorted(set(codes))


# ---------------- Le reste : routes et middlewares ----------------
class TotpIn(BaseModel):
    code: str = Field(min_length=6, max_length=24)


class VerifyIn(BaseModel):
    ticket: str = Field(min_length=10, max_length=600)
    code: str = Field(min_length=6, max_length=24)


class SecoursIn(BaseModel):
    question: str = Field(min_length=6, max_length=140)
    reponse: str = Field(min_length=2, max_length=80)
    indice: str = Field("", max_length=140)
    password: str = Field("", max_length=200)


class SecoursVerifIn(BaseModel):
    ticket: str = Field(min_length=10, max_length=300)
    reponse: str = Field(min_length=1, max_length=80)


def _norme(t: str) -> str:
    """La réponse sans majuscules, accents, ponctuation ni espaces en trop : « Le Chat ! » = « le chat »."""
    import unicodedata
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return " ".join(re.sub(r"[^a-z0-9 ]", " ", t).split())


def secours_doc(question: str, reponse: str, indice: str) -> dict:
    sel = secrets.token_hex(16)
    h = hashlib.pbkdf2_hmac("sha256", _norme(reponse).encode(), bytes.fromhex(sel), 120_000).hex()
    return {"q": question.strip()[:140], "i": indice.strip()[:140], "sel": sel, "h": h, "le": _now()}


def secours_ok(doc: dict, reponse: str) -> bool:
    try:
        h = hashlib.pbkdf2_hmac("sha256", _norme(reponse).encode(), bytes.fromhex(doc["sel"]), 120_000).hex()
        return hmac.compare_digest(h, doc["h"])
    except Exception:  # noqa: BLE001
        return False


def appareil(uid: str, ua: str) -> str:
    """L'appareil, sans la version du navigateur (une mise à jour ne compte pas comme un nouvel appareil)."""
    ua = ua or ""
    os_ = next((k for k in ("iPhone", "iPad", "Android", "Windows", "Mac OS", "CrOS", "Linux") if k in ua), "?")
    nav = next((k for k in ("Firefox", "Edg", "OPR", "SamsungBrowser", "Chrome", "Safari") if k in ua), "?")
    return hashlib.sha256(f"{uid}|{os_}|{nav}".encode()).hexdigest()[:20]


ESSAIS = 3
PWD: dict = {}  # la vérification du mot de passe, prêtée par le serveur (server.py)


class DecodeIn(BaseModel):
    text: str = Field(min_length=1, max_length=400_000)


ASPI_PATHS = ("/api/creations", "/api/carnets", "/api/beta/", "/api/journal", "/api/shop")
ASPI_TOOLS = ("python", "curl", "wget", "scrapy", "httrack", "go-http", "httpx", "aiohttp", "node-fetch", "axios/", "java/", "libwww", "okhttp")


def build_remparts(app, db, require_admin, get_current_user, client_ip, admin_of, mint_token, rate_limit, public_user):
    seen: dict = {}

    # Un seul passage pour les trois remparts (moins de couches = des requêtes plus rapides, le Salon en direct compris) :
    #  1) l'aspiration : trop de pages de contenu en une minute (ou un outil de copie) → ralenti, et signalé à la Sentinelle ;
    #  2) le bouclier du navigateur : en-têtes sur toutes les réponses de l'API ;
    #  3) le journal : chaque modification faite en admin (méthode, adresse, résultat).
    @app.middleware("http")
    async def _remparts(request: Request, call_next):
        p = request.url.path
        if not p.startswith("/api/"):
            return await call_next(request)
        if request.method == "GET" and p.startswith(ASPI_PATHS):
            ua = (request.headers.get("user-agent") or "").lower()
            tool = not ua.strip() or any(t in ua for t in ASPI_TOOLS)
            # 25 déc. : les images d'une page ne sont pas des pages : un accueil bien rempli les comptait toutes, et la Station se fermait à son public
            image = p.endswith(("/poster", "/bg", "/affiche/image")) and not tool
            limit = 40 if tool else (1500 if image else 240)
            ip = client_ip(request) + ("|img" if image else "")
            now = time.time()
            hits = [t for t in seen.get(ip, []) if now - t < 60]
            hits.append(now)
            seen[ip] = hits
            if len(seen) > 20000:
                for k in [k for k, v in seen.items() if not v or now - v[-1] > 120]:
                    seen.pop(k, None)
            if len(hits) > limit and not await admin_of(request.headers.get("authorization")):
                if len(hits) == limit + 1 or len(hits) % 50 == 0:  # on note, sans remplir la base
                    await db.defense_hits.insert_one({"id": str(uuid.uuid4()), "ip": ip, "path": "aspiration · " + p[:80], "method": "GET",
                                                      "ua": (request.headers.get("user-agent") or "")[:240], "at": _now()})
                return JSONResponse({"detail": "Doucement : trop de pages d'un coup. Réessaie dans une minute."}, status_code=429, headers={"Retry-After": "60"})
        resp = await call_next(request)
        h = resp.headers
        h.setdefault("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
        h.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(self), usb=()")
        h.setdefault("Cross-Origin-Opener-Policy", "same-origin")
        if "json" in (h.get("content-type") or ""):
            h.setdefault("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'")
        if request.method in ("POST", "PUT", "PATCH", "DELETE") and not p.startswith(("/api/auth/", "/api/hit", "/api/admin/journal", "/api/chat/")):
            auth = request.headers.get("authorization")
            if auth and await admin_of(auth):
                try:
                    await db.admin_journal.insert_one({"id": str(uuid.uuid4()), "at": _now(), "kind": "action", "method": request.method,
                                                       "path": p[:200], "status": resp.status_code, "station": STATION.get(), "ip": client_ip(request),
                                                       "ua": (request.headers.get("user-agent") or "")[:200]})
                except Exception:  # noqa: BLE001 — le journal ne doit jamais casser une action
                    pass
        return resp

    async def note(kind: str, request: Request, **extra):
        try:
            await db.admin_journal.insert_one({"id": str(uuid.uuid4()), "at": _now(), "kind": kind, "ip": client_ip(request),
                                               "ua": (request.headers.get("user-agent") or "")[:200], **extra})
        except Exception:  # noqa: BLE001
            pass

    # la connexion : double clé si elle est activée, et l'alerte « nouvel appareil » pour l'admin
    fails: dict = {}  # email -> échecs récents (pour la question de secours)

    def ticket_for(uid: str) -> str:
        exp = int(time.time()) + 300
        msg = f"{uid}|{exp}".encode()
        sig = base64.urlsafe_b64encode(hmac.new(_key("ticket"), msg, hashlib.sha256).digest()[:18]).decode().rstrip("=")
        return f"{exp}.{base64.urlsafe_b64encode(uid.encode()).decode().rstrip('=')}.{sig}"

    def ticket_uid(t: str) -> Optional[str]:
        try:
            exp_s, u, sig = t.split(".")
            exp = int(exp_s)
            uid = base64.urlsafe_b64decode(u + "=" * (-len(u) % 4)).decode()
        except Exception:
            return None
        if exp < time.time():
            return None
        good = base64.urlsafe_b64encode(hmac.new(_key("ticket"), f"{uid}|{exp}".encode(), hashlib.sha256).digest()[:18]).decode().rstrip("=")
        return uid if hmac.compare_digest(good, sig) else None

    async def device_check(user: dict, request: Request):
        if not user.get("is_admin"):
            return
        ua = (request.headers.get("user-agent") or "")[:200]
        fp = hashlib.sha256((user["id"] + "|" + ua).encode()).hexdigest()[:24]
        known = await db.admin_devices.find_one({"fp": fp})
        if known:
            await db.admin_devices.update_one({"fp": fp}, {"$set": {"last": _now(), "ip": client_ip(request)}})
            await note("connexion", request, uid=user["id"])
        else:
            await db.admin_devices.insert_one({"fp": fp, "uid": user["id"], "ua": ua, "ip": client_ip(request), "first": _now(), "last": _now()})
            await note("nouvel_appareil", request, uid=user["id"])

    async def suspecte(user: dict, request: Request) -> bool:
        """Une connexion à vérifier : nouvel appareil, trois échecs dans l'heure, ou une adresse que Sayuri a déjà repérée."""
        ip = client_ip(request)
        if appareil(user["id"], request.headers.get("user-agent") or "") not in (user.get("appareils") or []):
            return True
        now = time.time()
        if len([t for t in fails.get(user.get("email") or "", []) if now - t < 3600]) >= 3:
            return True
        return bool(await db.defense_hits.find_one({"ip": ip, "dismissed": {"$ne": True}}, {"_id": 1}))

    async def retenir_appareil(uid: str, request: Request):
        fp = appareil(uid, request.headers.get("user-agent") or "")
        await db.users.update_one({"id": uid}, {"$addToSet": {"appareils": fp}})
        await db.users.update_one({"id": uid, "appareils.10": {"$exists": True}}, {"$pop": {"appareils": -1}})

    async def after_password(user: dict, request: Request):
        """Appelé par la connexion une fois le mot de passe (ou Google) vérifié. Renvoie la réponse de connexion."""
        if user.get("quarantaine"):
            raise HTTPException(403, "Ce compte est en quarantaine. Sayuri a prévenu le créateur de la Station : il le débloquera après vérification.")
        if not user.get("is_admin"):  # l'admin a la double clé ; la question est pour les membres
            sec = user.get("secours")
            if sec and await suspecte(user, request):
                await note("question_posee", request, uid=user["id"])
                return {"need_secours": True, "ticket": ticket_for(user["id"] + "#s"), "question": sec.get("q", ""),
                        "indice": sec.get("i", "") if (user.get("secours_essais") or 0) else "", "restants": ESSAIS - (user.get("secours_essais") or 0)}
            await retenir_appareil(user["id"], request)
        if user.get("totp_on"):
            return {"need_2fa": True, "ticket": ticket_for(user["id"])}
        await device_check(user, request)
        return None

    async def login_failed(email: str, request: Request):
        now = time.time()
        fails[email] = [t for t in fails.get(email, []) if now - t < 3600][-20:] + [now]
        if len(fails) > 20000:
            for k in [k for k, v in fails.items() if not v or now - v[-1] > 3600]:
                fails.pop(k, None)
        u = await db.users.find_one({"email": email}, {"_id": 0, "is_admin": 1, "id": 1})
        if u and u.get("is_admin"):
            await note("connexion_refusee", request, uid=u.get("id"))

    r = APIRouter()

    @r.post("/auth/2fa/verify")
    async def verify(body: VerifyIn, request: Request):
        rate_limit(request, "2fa", 10, 300)
        uid = ticket_uid(body.ticket)
        if not uid:
            raise HTTPException(401, "Délai dépassé : reconnecte-toi.")
        user = await db.users.find_one({"id": uid}, {"_id": 0})
        if not user or not user.get("totp_on"):
            raise HTTPException(401, "Délai dépassé : reconnecte-toi.")
        step = totp_check(user.get("totp_secret", ""), body.code)
        ok = step is not None and step != user.get("totp_last")
        if ok:
            await db.users.update_one({"id": uid}, {"$set": {"totp_last": step}})
        else:  # un code de secours, utilisable une seule fois
            hc = _hash_code(body.code)
            if hc in (user.get("totp_backup") or []):
                await db.users.update_one({"id": uid}, {"$pull": {"totp_backup": hc}})
                await note("code_secours", request, uid=uid)
                ok = True
        if not ok:
            await note("double_cle_refusee", request, uid=uid)
            raise HTTPException(401, "Code incorrect.")
        await device_check(user, request)
        return {"token": mint_token(user["id"], user.get("email", "")), "user": public_user(user)}

    # la question de secours : Sayuri la pose, le serveur juge (la réponse n'est jamais gardée en clair)
    @r.post("/auth/secours/verify")
    async def secours_verify(body: SecoursVerifIn, request: Request):
        rate_limit(request, "secours", 10, 600)
        t = ticket_uid(body.ticket) or ""
        if not t.endswith("#s"):
            raise HTTPException(401, "Délai dépassé : reconnecte-toi.")
        uid = t[:-2]
        user = await db.users.find_one({"id": uid}, {"_id": 0})
        if not user or not user.get("secours"):
            raise HTTPException(401, "Délai dépassé : reconnecte-toi.")
        if user.get("quarantaine"):
            raise HTTPException(403, "Ce compte est en quarantaine.")
        if secours_ok(user["secours"], body.reponse):
            await db.users.update_one({"id": uid}, {"$unset": {"secours_essais": ""}})
            await retenir_appareil(uid, request)
            await note("question_reussie", request, uid=uid)
            if user.get("totp_on"):
                return {"need_2fa": True, "ticket": ticket_for(uid)}
            return {"token": mint_token(uid, user.get("email", "")), "user": public_user(user)}
        n = (user.get("secours_essais") or 0) + 1
        if n >= ESSAIS:
            ip = client_ip(request)
            await db.users.update_one({"id": uid}, {"$set": {"quarantaine": {"at": _now(), "ip": ip, "raison": "trois mauvaises réponses à la question de secours"}},
                                                    "$unset": {"secours_essais": ""}})
            await note("compte_quarantaine", request, uid=uid)
            from sentinelle import CRI
            if CRI.get("alerte"):
                await CRI["alerte"]("compte", uid=uid, name=user.get("name") or "Membre", ip=ip, raison="trois mauvaises réponses à la question de secours")
            if CRI.get("bloquer"):
                await CRI["bloquer"](ip, "question de secours ratée trois fois (compte " + (user.get("name") or "membre")[:40] + ")", request.headers.get("user-agent") or "")
            return JSONResponse({"detail": "quarantaine", "quarantaine": True}, status_code=403)
        await db.users.update_one({"id": uid}, {"$set": {"secours_essais": n}})
        return JSONResponse({"detail": "faux", "restants": ESSAIS - n, "indice": user["secours"].get("i", "")}, status_code=401)

    @r.get("/auth/secours")
    async def secours_lire(user=Depends(get_current_user)):
        sec = user.get("secours") or {}
        return {"set": bool(sec), "question": sec.get("q", ""), "indice": sec.get("i", ""), "le": sec.get("le", "")}

    @r.put("/auth/secours")
    async def secours_poser(body: SecoursIn, request: Request, user=Depends(get_current_user)):
        rate_limit(request, "secours_set", 6, 3600)
        if user.get("secours") and user.get("password_hash"):  # la changer demande le mot de passe (un voleur ne la change pas)
            if not body.password or not PWD["verify"](body.password, user["password_hash"]):
                raise HTTPException(403, "Mot de passe incorrect.")
        await db.users.update_one({"id": user["id"]}, {"$set": {"secours": secours_doc(body.question, body.reponse, body.indice)}})
        await retenir_appareil(user["id"], request)
        await note("question_changee", request, uid=user["id"])
        return {"ok": True}

    @r.get("/auth/2fa")
    async def status_2fa(user=Depends(require_admin)):
        return {"on": bool(user.get("totp_on")), "backup_left": len(user.get("totp_backup") or [])}

    @r.post("/auth/2fa/setup")
    async def setup(request: Request, user=Depends(require_admin)):
        if user.get("totp_on"):
            raise HTTPException(400, "La double clé est déjà active.")
        sec = totp_secret()
        await db.users.update_one({"id": user["id"]}, {"$set": {"totp_pending": sec}})
        label = "Station Nexus:" + (user.get("email") or "admin")
        return {"secret": sec, "uri": f"otpauth://totp/{label}?secret={sec}&issuer=Station%20Nexus&digits=6&period=30"}

    @r.post("/auth/2fa/enable")
    async def enable(body: TotpIn, request: Request, user=Depends(require_admin)):
        sec = user.get("totp_pending")
        step = totp_check(sec or "", body.code)
        if not sec or step is None:
            raise HTTPException(400, "Code incorrect : vérifie l'heure de ton téléphone et réessaie.")
        codes = ["-".join(secrets.token_hex(2).upper() for _ in range(2)) for _ in range(10)]
        await db.users.update_one({"id": user["id"]}, {"$set": {"totp_on": True, "totp_secret": sec, "totp_last": step, "totp_backup": [_hash_code(c) for c in codes]},
                                                       "$unset": {"totp_pending": ""}})
        await note("double_cle_activee", request, uid=user["id"])
        return {"ok": True, "backup": codes}

    @r.post("/auth/2fa/disable")
    async def disable(body: TotpIn, request: Request, user=Depends(require_admin)):
        ok = totp_check(user.get("totp_secret", ""), body.code) is not None or _hash_code(body.code) in (user.get("totp_backup") or [])
        if not user.get("totp_on") or not ok:
            raise HTTPException(400, "Code incorrect.")
        await db.users.update_one({"id": user["id"]}, {"$unset": {"totp_on": "", "totp_secret": "", "totp_backup": "", "totp_last": ""}})
        await note("double_cle_retiree", request, uid=user["id"])
        return {"ok": True}

    @r.get("/admin/journal")
    async def journal(_a=Depends(require_admin)):
        # une collection commune à toutes les Stations : chacun n'y lit que ses propres actions et ses propres connexions
        if _a.get("plateforme"):
            q, qd = {"$or": [{"kind": {"$ne": "action"}}, {"station": STATION.get()}, {"station": {"$exists": False}}]}, {}
        else:
            q, qd = {"$or": [{"kind": "action", "station": STATION.get()}, {"uid": _a["id"]}]}, {"uid": _a["id"]}
        items = await db.admin_journal.find(q, {"_id": 0}).sort("at", -1).to_list(300)
        devices = await db.admin_devices.find(qd, {"_id": 0}).sort("last", -1).to_list(50)
        return {"items": items, "devices": devices}

    @r.delete("/admin/journal/devices/{fp}")
    async def forget_device(fp: str, request: Request, _a=Depends(require_admin)):
        await db.admin_devices.delete_one({"fp": fp[:40], **({} if _a.get("plateforme") else {"uid": _a["id"]})})
        await note("appareil_oublie", request, uid=_a["id"])
        return {"ok": True}

    @r.post("/admin/filigrane/decode")
    async def decode(body: DecodeIn, request: Request, _a=Depends(require_admin)):
        codes = find_marks(body.text)
        found = []
        for cd in codes[:20]:
            rec = await db.filigranes.find_one({"code": cd}, {"_id": 0})
            if rec and not _a.get("plateforme") and rec.get("station") != STATION.get():
                rec = None  # le lecteur d'une autre Station : ça ne le regarde pas
            found.append(rec or {"code": cd, "inconnu": True})
        await note("filigrane_recherche", request, uid=_a["id"], n=len(codes))
        return {"marks": found}

    async def reader_mark(viewer_id: Optional[str], request: Request, cid: str) -> str:
        """Le code du lecteur pour cette œuvre aujourd'hui (le même toute la journée, pour ne pas remplir la base)."""
        who = viewer_id or ("ip:" + client_ip(request))
        day = _now()[:10]
        rec = await db.filigranes.find_one({"who": who, "cid": cid, "day": day}, {"_id": 0, "code": 1})
        if rec:
            return rec["code"]
        code = mark_code()
        await db.filigranes.insert_one({"code": code, "who": who, "cid": cid, "day": day, "station": STATION.get(), "ip": client_ip(request), "at": _now()})
        return code

    return r, {"after_password": after_password, "login_failed": login_failed, "reader_mark": reader_mark, "note": note,
               "retenir_appareil": retenir_appareil}
