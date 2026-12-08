# Les remparts : les défenses qui complètent la Sentinelle.
#  - les en-têtes du navigateur (bouclier) sur toutes les réponses de l'API ;
#  - la détection d'aspiration (rythmes impossibles pour un humain, outils de copie) : ralentit, puis signale à la Sentinelle ;
#  - le journal des actions de l'admin (qui a supprimé, changé un prix, exporté, et quand) et des connexions ;
#  - la double clé (code TOTP à 6 chiffres + codes de secours) pour entrer en admin, et l'alerte « nouvel appareil » ;
#  - les liens éphémères (vidéos servies par des liens signés qui expirent, sans jeton de compte dans l'adresse) ;
#  - le filigrane invisible des textes (une marque propre à chaque lecteur, que l'admin peut retrouver).
# Aucune de ces défenses ne bloque d'elle-même un visiteur : elles ralentissent, notent et signalent ; l'admin décide.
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


class DecodeIn(BaseModel):
    text: str = Field(min_length=1, max_length=400_000)


ASPI_PATHS = ("/api/creations", "/api/carnets", "/api/beta/", "/api/journal", "/api/shop")
ASPI_TOOLS = ("python", "curl", "wget", "scrapy", "httrack", "go-http", "httpx", "aiohttp", "node-fetch", "axios/", "java/", "libwww", "okhttp")


def build_remparts(app, db, require_admin, get_current_user, client_ip, admin_of, mint_token, rate_limit, public_user):
    seen: dict = {}

    # 1) le bouclier du navigateur : en-têtes sur toutes les réponses de l'API
    @app.middleware("http")
    async def _bouclier(request: Request, call_next):
        resp = await call_next(request)
        if request.url.path.startswith("/api/"):
            h = resp.headers
            h.setdefault("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
            h.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(self), usb=()")
            h.setdefault("Cross-Origin-Opener-Policy", "same-origin")
            if "json" in (h.get("content-type") or ""):
                h.setdefault("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'")
        return resp

    # 2) l'aspiration : trop de pages de contenu en une minute (ou un outil de copie) → ralenti, et signalé à la Sentinelle
    @app.middleware("http")
    async def _aspiration(request: Request, call_next):
        p = request.url.path
        if request.method == "GET" and p.startswith(ASPI_PATHS):
            ua = (request.headers.get("user-agent") or "").lower()
            tool = not ua.strip() or any(t in ua for t in ASPI_TOOLS)
            limit = 40 if tool else 240
            ip = client_ip(request)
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
        return await call_next(request)

    # 3) le journal : chaque modification faite en admin (méthode, adresse, résultat), et les connexions
    @app.middleware("http")
    async def _journal(request: Request, call_next):
        resp = await call_next(request)
        p = request.url.path
        if request.method in ("POST", "PUT", "PATCH", "DELETE") and p.startswith("/api/") and not p.startswith(("/api/auth/", "/api/hit", "/api/admin/journal")):
            auth = request.headers.get("authorization")
            if auth and await admin_of(auth):
                try:
                    await db.admin_journal.insert_one({"id": str(uuid.uuid4()), "at": _now(), "kind": "action", "method": request.method,
                                                       "path": p[:200], "status": resp.status_code, "ip": client_ip(request),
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

    async def after_password(user: dict, request: Request):
        """Appelé par la connexion une fois le mot de passe (ou Google) vérifié. Renvoie la réponse de connexion."""
        if user.get("totp_on"):
            return {"need_2fa": True, "ticket": ticket_for(user["id"])}
        await device_check(user, request)
        return None

    async def login_failed(email: str, request: Request):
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
        items = await db.admin_journal.find({}, {"_id": 0}).sort("at", -1).to_list(300)
        devices = await db.admin_devices.find({}, {"_id": 0}).sort("last", -1).to_list(50)
        return {"items": items, "devices": devices}

    @r.delete("/admin/journal/devices/{fp}")
    async def forget_device(fp: str, request: Request, _a=Depends(require_admin)):
        await db.admin_devices.delete_one({"fp": fp[:40]})
        await note("appareil_oublie", request)
        return {"ok": True}

    @r.post("/admin/filigrane/decode")
    async def decode(body: DecodeIn, request: Request, _a=Depends(require_admin)):
        codes = find_marks(body.text)
        found = []
        for cd in codes[:20]:
            rec = await db.filigranes.find_one({"code": cd}, {"_id": 0})
            found.append(rec or {"code": cd, "inconnu": True})
        await note("filigrane_recherche", request, n=len(codes))
        return {"marks": found}

    async def reader_mark(viewer_id: Optional[str], request: Request, cid: str) -> str:
        """Le code du lecteur pour cette œuvre aujourd'hui (le même toute la journée, pour ne pas remplir la base)."""
        who = viewer_id or ("ip:" + client_ip(request))
        day = _now()[:10]
        rec = await db.filigranes.find_one({"who": who, "cid": cid, "day": day}, {"_id": 0, "code": 1})
        if rec:
            return rec["code"]
        code = mark_code()
        await db.filigranes.insert_one({"code": code, "who": who, "cid": cid, "day": day, "ip": client_ip(request), "at": _now()})
        return code

    return r, {"after_password": after_password, "login_failed": login_failed, "reader_mark": reader_mark, "note": note}
