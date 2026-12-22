# YouTube dans la Station (22 décembre) : chercher, voir les vidéos d'une chaîne, suivre des chaînes, brancher ses abonnements.
#
# L'accès officiel (YouTube Data API v3), clé côté serveur : YOUTUBE_API_KEY. Son budget par défaut : 100 recherches par jour pour
# toute la plateforme, et 10 000 unités pour tout le reste (une page de vidéos = 1). On cherche donc le moins possible : les vidéos
# d'une chaîne et les nouveautés passent par le flux public de la chaîne (gratuit), les réponses sont gardées un moment.
# Depuis août 2023, YouTube ne donne plus de « vidéos liées » : « dans le même esprit » est notre propre choix, sans pistage.
# Les abonnements : lecture seule (youtube.readonly), demandés par l'artiste, clé rangée chiffrée, tout s'efface en débranchant.
import asyncio
import base64
import hashlib
import html
import os
import re
import secrets
import unicodedata
from datetime import datetime, timedelta, timezone
from typing import Any, Dict

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse

from tenancy import DEFAULT_STATION, STATION

API = "https://www.googleapis.com/youtube/v3/"
SCOPE = "https://www.googleapis.com/auth/youtube.readonly"
VID, CH = re.compile(r"[\w-]{11}"), re.compile(r"UC[\w-]{22}")
MAX_JOUR = 95  # recherches par jour, toute la plateforme ; puis par Station : l'artiste, les suggestions automatiques, ses visiteurs
MAX_QUI = {"artiste": 30, "auto": 8, "visiteur": 8}
_db = None


def cle() -> str:
    return os.environ.get("YOUTUBE_API_KEY", "").strip()


def _now():
    return datetime.now(timezone.utc)


# ---------- la mémoire partagée : une réponse de YouTube sert à toutes les Stations (rien de personnel dedans) ----------
async def _garde(k: str, heures: float, faire):
    d = await _db.yt_cache.find_one({"_id": k})
    if d and d.get("fin", "") > _now().isoformat():
        return d["v"]
    v = await faire()  # une réponse vide est gardée dix minutes seulement (YouTube a pu hoqueter)
    await _db.yt_cache.update_one({"_id": k}, {"$set": {"v": v, "fin": (_now() + timedelta(hours=heures if v else 1 / 6)).isoformat(), "at": _now()}}, upsert=True)
    return v


async def _api(chemin: str, params: Dict[str, Any], jeton: str = ""):
    h = {"Authorization": f"Bearer {jeton}"} if jeton else {"X-Goog-Api-Key": cle()}
    async with httpx.AsyncClient(timeout=12) as c:
        r = await c.get(API + chemin, params=params, headers=h)
    if r.status_code != 200:
        raise HTTPException(429 if r.status_code in (403, 429) else 502, "YouTube ne répond pas pour l'instant. Réessaie plus tard.")
    return r.json()


async def _compter(qui: str):
    """Une recherche de plus aujourd'hui ? Le jour de YouTube change à minuit, heure du Pacifique. L'artiste garde toujours sa part."""
    jour = (_now() - timedelta(hours=8)).strftime("%Y-%m-%d"); st = STATION.get()
    d = await _db.yt_compteur.find_one({"_id": jour}) or {}
    ici, toutes = ((d.get("s") or {}).get(st) or {}).get(qui, 0), d.get("n", 0)
    if toutes >= (MAX_JOUR if qui == "artiste" else MAX_JOUR // 2) or ici >= MAX_QUI[qui]:
        return False
    await _db.yt_compteur.update_one({"_id": jour}, {"$inc": {"n": 1, f"s.{st}.{qui}": 1}, "$set": {"at": _now()}}, upsert=True)
    return True


def _duree(t: str) -> str:
    m = re.fullmatch(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", t or "")
    if not m:
        return ""
    j, h, mi, s = (int(x or 0) for x in m.groups()); h += j * 24
    return f"{h}:{mi:02d}:{s:02d}" if h else f"{mi}:{s:02d}" if mi or s else "En direct"


def _vues(n) -> str:
    n = int(n or 0)
    return "" if not n else f"{n / 1e6:.1f}".replace(".", ",").replace(",0", "") + " M de vues" if n >= 1e6 else f"{n // 1000} k vues" if n >= 1000 else f"{n} vue{'s' if n > 1 else ''}"


def _video(v: Dict[str, Any]) -> Dict[str, Any]:
    s = v.get("snippet", {})
    return {"id": v["id"], "title": html.unescape(s.get("title", ""))[:200], "author": html.unescape(s.get("channelTitle", ""))[:120], "ch": s.get("channelId", ""),
            "le": s.get("publishedAt", ""), "length": _duree(v.get("contentDetails", {}).get("duration", "")), "views": _vues(v.get("statistics", {}).get("viewCount")),
            "cat": s.get("categoryId", ""), "tags": [str(t)[:40] for t in (s.get("tags") or [])[:8]]}


async def _details(ids):
    ids = [i for i in dict.fromkeys(ids) if VID.fullmatch(i)][:50]
    if not ids or not cle():
        return []
    d = await _api("videos", {"part": "snippet,contentDetails,statistics,status", "id": ",".join(ids), "maxResults": 50})
    ok = {v["id"]: _video(v) for v in d.get("items", []) if v.get("status", {}).get("embeddable", True)}
    return [ok[i] for i in ids if i in ok]


def _plat(t: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", (t or "").lower()) if unicodedata.category(c) != "Mn")


async def rechercher(q: str, qui: str = "artiste"):
    q = " ".join((q or "").split())[:120]
    if not q:
        return []

    async def faire():
        if not await _compter(qui):
            if qui == "auto":
                return []
            raise HTTPException(429, "Les recherches YouTube du jour sont épuisées. Tes chaînes et tes liens marchent toujours.")
        d = await _api("search", {"part": "id", "q": q, "type": "video", "videoEmbeddable": "true", "relevanceLanguage": "fr", "regionCode": "FR", "maxResults": 25})
        return await _details([x["id"].get("videoId", "") for x in d.get("items", [])])
    return await _garde("q:" + hashlib.sha256(_plat(q).encode()).hexdigest()[:40], 72, faire)


# ---------- une chaîne : son flux public d'abord (gratuit), l'accès officiel ensuite ----------
def lire_flux(xml: str):
    out = []
    for e in re.findall(r"<entry>(.*?)</entry>", xml or "", re.S):
        g = lambda p: html.unescape((re.search(p, e, re.S) or [None, ""])[1])  # noqa: E731
        v = g(r"<yt:videoId>([\w-]{11})</yt:videoId>")
        if v and "/shorts/" not in g(r'<link rel="alternate" href="([^"]*)"'):
            out.append({"id": v, "title": g(r"<title>([^<]*)</title>")[:200], "author": g(r"<name>([^<]*)</name>")[:120], "ch": g(r"<yt:channelId>([\w-]+)</yt:channelId>"),
                        "le": g(r"<published>([^<]*)</published>"), "length": "", "views": _vues(re.sub(r"\D", "", g(r'<media:statistics views="(\d+)"')) or 0)})
    return out


async def chaine(ch: str):
    if not CH.fullmatch(ch or ""):
        raise HTTPException(400, "Chaîne inconnue")

    async def faire():
        L = []
        try:
            async with httpx.AsyncClient(timeout=8) as c:
                r = await c.get("https://www.youtube.com/feeds/videos.xml", params={"channel_id": ch})
            L = lire_flux(r.text) if r.status_code == 200 else []
        except httpx.HTTPError:
            pass
        if not L and cle():
            try:
                d = await _api("playlistItems", {"part": "contentDetails", "playlistId": "UU" + ch[2:], "maxResults": 25})
                L = await _details([x["contentDetails"]["videoId"] for x in d.get("items", [])])
            except HTTPException:
                L = []
        elif L and cle():
            try:
                plus = {v["id"]: v for v in await _details([v["id"] for v in L])}
                L = [plus[v["id"]] for v in L if v["id"] in plus]
            except HTTPException:
                pass
        return L
    return await _garde("c:" + ch, 1, faire) or []


async def video(v: str):
    if not VID.fullmatch(v or ""):
        raise HTTPException(400, "Vidéo inconnue")
    if cle():
        L = await _garde("v:" + v, 24, lambda: _details([v]))
        return L[0] if L else {}
    try:  # sans clé : la carte publique de la vidéo (titre et chaîne, sans l'identifiant de la chaîne)
        async with httpx.AsyncClient(timeout=8) as c:
            d = (await c.get("https://www.youtube.com/oembed", params={"url": f"https://www.youtube.com/watch?v={v}", "format": "json"})).json()
        return {"id": v, "title": str(d.get("title", ""))[:200], "author": str(d.get("author_name", ""))[:120], "ch": ""}
    except Exception:
        return {}


VIDES = set("le la les un une des du de d l et ou a au aux en dans sur pour par avec sans ce cette ces mon ma mes ton ta tes son sa ses qui que quoi est sont the of and to in on for with by from is are my your official officiel officielle video clip audio lyrics paroles live hd 4k full version feat ft vs ep episode part partie how why what".split())


def mots_de(titre: str, auteur: str = ""):
    a = set(re.findall(r"\w+", _plat(auteur)))
    return [m for m in dict.fromkeys(re.findall(r"[a-z0-9]{3,}", _plat(titre))) if m not in VIDES and m not in a and not m.isdigit()]


async def esprit(v: Dict[str, Any], suivis, musique: bool = False):
    """D'autres créateurs, sur le même sujet : d'abord chez les chaînes suivies, puis une recherche (comptée), puis ce qui marche dans la même catégorie."""
    mots = mots_de(v.get("title", ""), v.get("author", "")) + [m for t in v.get("tags", []) for m in mots_de(t)]
    mots = list(dict.fromkeys(mots)); out = []
    for ch in [s["ch"] for s in suivis if s["ch"] != v.get("ch")][:40]:
        d = await _db.yt_cache.find_one({"_id": "c:" + ch})
        for x in (d or {}).get("v", []):
            n = len(set(mots_de(x["title"])) & set(mots[:12]))
            if n >= 2 or (n and len(mots) < 3):
                out.append((n, x))
    out = [x for _, x in sorted(out, key=lambda t: -t[0])][:6]
    if cle():
        q = " ".join(([v.get("author", "")] if musique else []) + (v.get("tags", [])[:2] if len(v.get("tags", [])) > 1 else mots[:4]))
        try:
            out += await rechercher((q + (" musique similaire" if musique else "")).strip(), "auto") if q.strip() else []
            if len(out) < 6:
                cat = "10" if musique else (v.get("cat") if re.fullmatch(r"\d{1,2}", v.get("cat") or "") else "")

                async def populaires():
                    d = await _api("videos", {"part": "snippet,contentDetails,statistics,status", "chart": "mostPopular", "regionCode": "FR", "maxResults": 25, **({"videoCategoryId": cat} if cat else {})})
                    return [_video(x) for x in d.get("items", []) if x.get("status", {}).get("embeddable", True)]
                out += await _garde("p:" + cat, 6, populaires) or []
        except HTTPException:
            pass
    vu, R, par = {v.get("id")}, [], {}
    for x in out:  # jamais la même chaîne, et pas plus de deux vidéos d'une même personne
        if x["id"] in vu or (v.get("ch") and x.get("ch") == v["ch"]) or (v.get("author") and x.get("author") == v["author"]) or par.get(x.get("author"), 0) >= 2:
            continue
        vu.add(x["id"]); par[x.get("author")] = par.get(x.get("author"), 0) + 1; R.append(x)
    return R[:14]


# ---------- le coffre : la clé de l'artiste ne dort jamais en clair dans la base ----------
def _coffre():
    from cryptography.fernet import Fernet
    s = os.environ.get("YOUTUBE_COFFRE") or os.environ.get("JWT_SECRET") or ""
    if len(s) < 16:
        raise HTTPException(503, "Le branchement YouTube n'est pas prêt sur le serveur.")
    return Fernet(base64.urlsafe_b64encode(hashlib.sha256(b"nx-youtube:" + s.encode()).digest()))


def _google():
    i, s = os.environ.get("GOOGLE_CLIENT_ID", ""), os.environ.get("GOOGLE_CLIENT_SECRET", "")
    return (i, s) if i and s else None


def build_youtube_router(db, require_admin) -> APIRouter:
    global _db
    _db = db
    r = APIRouter(); admin = [Depends(require_admin)]

    async def suivis():
        return await db.yt_suivis.find({}, {"_id": 0, "station": 0}).sort("nom", 1).to_list(600)

    @r.get("/atelier/yt/etat", dependencies=admin)
    async def etat():
        d = await db.yt_compte.find_one({"_id": "main"}) or {}
        return {"cle": bool(cle()), "google": bool(_google()), "branche": bool(d.get("jeton")), "importe": d.get("importe", "")}

    @r.get("/atelier/yt/chaine/{ch}", dependencies=admin)
    async def une_chaine(ch: str):
        L = await chaine(ch); s = await db.yt_suivis.find_one({"ch": ch})
        return {"ch": ch, "nom": (s or {}).get("nom") or (L[0]["author"] if L else ""), "suivie": bool(s), "videos": L}

    @r.get("/atelier/yt/autour", dependencies=admin)
    async def autour(v: str, ch: str = "", titre: str = "", auteur: str = "", musique: int = 0):
        d = await video(v) or {"id": v}
        d["title"] = d.get("title") or titre[:200]; d["author"] = d.get("author") or auteur[:120]
        if not d.get("ch") and CH.fullmatch(ch or ""):
            d["ch"] = ch
        S = await suivis()
        if not d.get("ch"):  # la chaîne est peut-être déjà suivie : on la reconnaît à son nom
            d["ch"] = next((s["ch"] for s in S if d["author"] and s["nom"] == d["author"]), "")
        A, B = await asyncio.gather(chaine(d["ch"]) if d["ch"] else asyncio.sleep(0, []), esprit(d, S, bool(musique)))
        return {"video": {k: d.get(k, "") for k in ("id", "title", "author", "ch", "views", "le")}, "suivie": any(s["ch"] == d["ch"] for s in S) if d["ch"] else False,
                "chaine": [x for x in A if x["id"] != v][:14], "esprit": B}

    @r.get("/atelier/yt/suivis", dependencies=admin)
    async def liste():
        return await suivis()

    @r.post("/atelier/yt/suivis", dependencies=admin)
    async def suivre(b: Dict[str, Any]):
        ch, nom, image = str(b.get("ch") or ""), " ".join(str(b.get("nom") or "").split())[:120], ""
        lien = str(b.get("lien") or "").strip()[:300]
        if lien and not ch:
            m = re.search(r"(UC[\w-]{22})", lien); ch = m.group(1) if m else ""
            h = re.search(r"@([\w.\-·]{2,60})", lien)
            if not ch and not h:
                raise HTTPException(400, "Colle le lien de la chaîne, ou son nom avec @.")
            if not ch and not cle():
                raise HTTPException(409, "Pour ajouter une chaîne par son nom, il manque la clé YouTube du serveur.")
            if cle():
                d = await _api("channels", {"part": "snippet", **({"id": ch} if ch else {"forHandle": "@" + h.group(1)})})
                if not d.get("items"):
                    raise HTTPException(404, "Je ne trouve pas cette chaîne.")
                x = d["items"][0]; ch, nom = x["id"], x["snippet"]["title"][:120]; image = x["snippet"].get("thumbnails", {}).get("default", {}).get("url", "")
        if not CH.fullmatch(ch):
            raise HTTPException(400, "Chaîne inconnue")
        if await db.yt_suivis.count_documents({}) >= 500:
            raise HTTPException(400, "500 chaînes suivies au plus.")
        if not nom:
            L = await chaine(ch); nom = L[0]["author"] if L else "Chaîne"
        await db.yt_suivis.update_one({"ch": ch}, {"$set": {"ch": ch, "nom": nom, "google": False, **({"image": image} if image.startswith("https://") else {})}}, upsert=True)
        return {"ch": ch, "nom": nom}

    @r.delete("/atelier/yt/suivis/{ch}", dependencies=admin)
    async def ne_plus_suivre(ch: str):
        if not CH.fullmatch(ch):
            raise HTTPException(400, "Chaîne inconnue")
        await db.yt_suivis.delete_one({"ch": ch})
        return {"ok": True}

    @r.get("/atelier/yt/nouveautes", dependencies=admin)
    async def nouveautes():
        try:
            await rafraichir()
        except HTTPException:
            pass
        S = await suivis(); feu = asyncio.Semaphore(8)

        async def une(s):
            async with feu:
                try:
                    return await chaine(s["ch"])
                except Exception:
                    return []
        T = [x for L in await asyncio.gather(*[une(s) for s in S[:120]]) for x in L[:6]]
        return sorted(T, key=lambda x: x.get("le", ""), reverse=True)[:60]

    # ---------- les abonnements de l'artiste (Google, lecture seule) ----------
    def _retour(req: Request) -> str:
        return f"https://{req.headers.get('x-forwarded-host') or req.headers.get('host')}"

    @r.get("/atelier/yt/brancher", dependencies=admin)
    async def brancher(req: Request):
        g = _google()
        if not g:
            raise HTTPException(409, "Le compte Google n'est pas encore branché côté serveur.")
        _coffre(); st = secrets.token_urlsafe(24)
        await db.yt_etats.insert_one({"_id": "e:" + st, "slug": STATION.get(), "fin": (_now() + timedelta(minutes=10)).isoformat(), "at": _now()})
        q = httpx.QueryParams({"client_id": g[0], "redirect_uri": _retour(req) + "/api/yt/callback", "response_type": "code", "scope": SCOPE, "access_type": "offline", "prompt": "consent", "state": st})
        return {"url": f"https://accounts.google.com/o/oauth2/v2/auth?{q}"}

    # une seule adresse de retour pour toute la plateforme ; la Station est retrouvée par le jeton à usage unique, jamais par l'adresse
    @r.get("/yt/callback")
    async def callback(req: Request, code: str = "", state: str = "", error: str = ""):
        d = await db.yt_etats.find_one_and_delete({"_id": "e:" + state[:80]}) if state else None
        slug = (d or {}).get("slug", DEFAULT_STATION); back = _retour(req) + ("" if slug == DEFAULT_STATION else f"/{slug}") + "/atelier"
        if error or not code or not d or d["fin"] < _now().isoformat() or not _google():
            return RedirectResponse(back + "?yt=erreur")
        # ce lien peut avoir été ouvert par quelqu'un d'autre que l'artiste : rien n'est branché ici. On remet un ticket à usage unique,
        # et seule l'artiste, connectée à cette même Station, peut le valider (POST /atelier/yt/finir)
        ticket = secrets.token_urlsafe(24)
        await db.yt_etats.insert_one({"_id": "t:" + ticket, "slug": slug, "code": _coffre().encrypt(code[:600].encode()).decode(), "retour": _retour(req) + "/api/yt/callback", "fin": (_now() + timedelta(minutes=5)).isoformat(), "at": _now()})
        return RedirectResponse(back + "?yt=" + ticket)

    @r.post("/atelier/yt/finir", dependencies=admin)
    async def finir(b: Dict[str, Any]):
        d = await db.yt_etats.find_one_and_delete({"_id": "t:" + str(b.get("ticket") or "")[:80], "slug": STATION.get()}); g = _google()
        if not d or d["fin"] < _now().isoformat() or not g:
            raise HTTPException(400, "Le branchement a expiré. Recommence.")
        async with httpx.AsyncClient(timeout=15) as c:
            res = await c.post("https://oauth2.googleapis.com/token", data={"code": _coffre().decrypt(d["code"].encode()).decode(), "client_id": g[0], "client_secret": g[1], "redirect_uri": d["retour"], "grant_type": "authorization_code"})
        t = res.json() if res.content else {}
        if "access_token" not in t or not t.get("refresh_token"):
            raise HTTPException(400, "YouTube n'a pas donné l'accès. Recommence.")
        await db.yt_compte.update_one({"_id": "main"}, {"$set": {"jeton": _coffre().encrypt(t["refresh_token"].encode()).decode()}}, upsert=True)
        return {"n": await importer(t["access_token"])}

    async def importer(jeton: str):
        L, page = {}, ""
        for _ in range(10):
            d = await _api("subscriptions", {"part": "snippet", "mine": "true", "maxResults": 50, "order": "alphabetical", **({"pageToken": page} if page else {})}, jeton)
            for x in d.get("items", []):
                s = x.get("snippet", {}); ch = s.get("resourceId", {}).get("channelId", "")
                if CH.fullmatch(ch):
                    im = s.get("thumbnails", {}).get("default", {}).get("url", "")
                    L[ch] = {"ch": ch, "nom": html.unescape(s.get("title", ""))[:120], "image": im if im.startswith("https://") else ""}
            page = d.get("nextPageToken", "")
            if not page:
                break
        # celles suivies à la main restent ; celles venues de Google suivent Google
        main = {s["ch"] for s in await suivis() if not s.get("google")}
        await db.yt_suivis.delete_many({"google": True})
        neuves = [{**x, "google": True} for ch, x in L.items() if ch not in main]
        if neuves:
            await db.yt_suivis.insert_many(neuves)
        await db.yt_compte.update_one({"_id": "main"}, {"$set": {"importe": _now().isoformat()}}, upsert=True)
        return len(L)

    async def jeton_neuf():
        d = await db.yt_compte.find_one({"_id": "main"}); g = _google()
        if not d or not d.get("jeton") or not g:
            raise HTTPException(409, "Ton compte YouTube n'est pas branché.")
        try:
            vieux = _coffre().decrypt(d["jeton"].encode()).decode()
        except Exception:
            vieux = ""
        async with httpx.AsyncClient(timeout=15) as c:
            res = await c.post("https://oauth2.googleapis.com/token", data={"client_id": g[0], "client_secret": g[1], "refresh_token": vieux, "grant_type": "refresh_token"})
        t = res.json() if res.content else {}
        if "access_token" not in t:
            if t.get("error") == "invalid_grant" or not vieux:  # l'accès a été retiré chez Google : on n'en garde rien
                await db.yt_suivis.delete_many({"google": True}); await db.yt_compte.delete_one({"_id": "main"})
            raise HTTPException(409, "La connexion à YouTube a expiré. Rebranche ton compte.")
        return t["access_token"]

    async def rafraichir(force: bool = False):
        d = await db.yt_compte.find_one({"_id": "main"})
        if d and d.get("jeton") and (force or d.get("importe", "") < (_now() - timedelta(hours=24)).isoformat()):
            return await importer(await jeton_neuf())
        return 0

    @r.post("/atelier/yt/importer", dependencies=admin)
    async def maintenant():
        return {"n": await rafraichir(True)}

    @r.delete("/atelier/yt/compte", dependencies=admin)
    async def debrancher():
        d = await db.yt_compte.find_one({"_id": "main"})
        if d and d.get("jeton"):
            try:
                async with httpx.AsyncClient(timeout=8) as c:
                    await c.post("https://oauth2.googleapis.com/revoke", data={"token": _coffre().decrypt(d["jeton"].encode()).decode()})
            except Exception:
                pass
        await db.yt_suivis.delete_many({"google": True}); await db.yt_compte.delete_one({"_id": "main"})
        return {"ok": True}

    return r
