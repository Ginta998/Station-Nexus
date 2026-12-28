"""La salle : être ensemble dans un Atelier, en direct (24 décembre 2026).

Une salle par Station. Y entrent l'hôte et ceux dont le visa ouvre la porte (voyage.py décide, à chaque appel).
- Présence, et petits événements (une main levée, une écoute commune, le clic de celui à qui l'hôte a passé la main) : gardés en mémoire.
- L'écran en direct : celui qui montre envoie sa page morceau par morceau (compressé) ; les autres la rejouent. Rien n'est écrit en base.
- La discussion, disponible tout le temps (même porte fermée) : un fil à deux par visa, et un fil « tous ensemble ». En base.
- Les pages à plusieurs : des blocs de texte ; un bloc est tenu par une personne à la fois, les autres le voient s'écrire.

Transport : attente longue et envois groupés (aucun WebSocket à ouvrir chez l'hébergeur). Un seul processus tient les salles.
"""
import asyncio
import base64
import hashlib
import os
import re
import time
import uuid
from datetime import datetime, timezone
from html.parser import HTMLParser
from typing import Any, Dict, List, Optional

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field

from beta import _Strict
from tenancy import DEFAULT_STATION, STATION

ATTENTE = 20.0          # secondes d'une attente longue
ABSENT = 45.0           # sans nouvelles depuis ce temps, la personne est partie
ECRAN_MAX = 9_000_000  # octets gardés pour l'écran en direct ; au-delà, on redemande une image entière
MORCEAU_MAX = 9_000_000
EVTS = {"curseur", "geste", "main", "main-demande", "clic", "touche", "ecoute", "video", "jeu", "signal", "vocal", "ou", "ecrit"}
VOCAL_MAX = 8           # chacun envoie sa voix à tous les autres, directement : au-delà, un téléphone peine
REACTIONS = ("❤️", "😂", "🔥", "👍", "😮", "🎉")  # les mêmes que le Salon a toujours eues
TURN = "https://rtc.live.cloudflare.com/v1/turn/keys"
SALLES: Dict[str, "Salle"] = {}
_DEBIT: Dict[str, List[float]] = {}


def reagir_a(avant, emoji, qui):
    """Une réaction par personne et par message : la même l'enlève, une autre la remplace."""
    R = {e: list(L) for e, L in (avant or {}).items() if L}
    if emoji not in REACTIONS and emoji not in R:
        raise HTTPException(422, "Réaction inconnue")
    deja = qui in R.get(emoji, [])
    R = {e: [x for x in L if x != qui] for e, L in R.items()}
    if not deja:
        R.setdefault(emoji, []).append(qui)
    return {e: L for e, L in R.items() if L}


def _iso():
    return datetime.now(timezone.utc).isoformat()


def debit(cle, n, fenetre):
    t = time.monotonic(); L = [x for x in _DEBIT.get(cle, []) if t - x < fenetre]
    if len(L) >= n:
        raise HTTPException(429, "Doucement, un instant")
    L.append(t); _DEBIT[cle] = L
    if len(_DEBIT) > 20000:
        for k in [k for k, v in _DEBIT.items() if not v or t - v[-1] > 600]:
            _DEBIT.pop(k, None)


class Salle:
    def __init__(self):
        self.evts: List[dict] = []; self.seq = 0; self.presents: Dict[str, dict] = {}
        self.dehors: Dict[str, tuple] = {}  # ceux qui visitent la Station, avec un visa, sans être entrés dans l'Atelier
        self.ecran: Optional[dict] = None; self.mains: List[str] = []; self.video: Optional[dict] = None; self.tient: Dict[str, dict] = {}
        self.vocal: Dict[str, dict] = {}  # qui est en vocal, et sur quel appareil (28 déc.). La voix elle-même ne passe jamais par ici
        self.ev = asyncio.Event(); self.vu = time.monotonic()

    def dire(self, t, d=None, de="", c="", a=None):
        self.seq += 1; self.evts.append({"seq": self.seq, "t": t, "d": d, "de": de, "c": c, "a": a})
        if len(self.evts) > 900:
            del self.evts[:300]
        self.reveiller()

    def reveiller(self):
        e, self.ev = self.ev, asyncio.Event(); e.set()

    def menage(self):
        t = time.monotonic(); self.vu = t
        partis = [k for k, p in self.presents.items() if t - p["vu"] > ABSENT]
        for k in partis:
            self.sortir(k)
        for k in [k for k, x in self.dehors.items() if t - x[0] > 600]:
            self.dehors.pop(k, None)

    def sortir(self, pid):
        p = self.presents.pop(pid, None)
        if not p:
            return
        if self.ecran and self.ecran["de"] == pid:
            self.fin_ecran()
        if pid in self.mains:
            self.mains.remove(pid)
        v = self.vocal.pop(pid, None)
        if v:
            self.dire("vocal", {"on": False, "nom": p["nom"], "c": v["c"]}, pid)
        for k in [k for k, x in self.tient.items() if x["pid"] == pid]:
            self.tient.pop(k, None)
        if not self.presents:
            self.video = None
        self.dire("presence", {"part": p["nom"]})

    def fin_ecran(self):
        self.ecran = None; self.mains = []; self.dire("ecran", {"fin": True})

    def liste(self):
        return [{"pid": k, "nom": p["nom"], "role": p["role"], "ou": p.get("ou", ""), "photo": p.get("photo", ""), "niveau": p.get("niveau", ""), "peut": p.get("peut", False)} for k, p in self.presents.items()]


def salle_ici() -> Salle:
    st = STATION.get()
    if len(SALLES) > 400:
        t = time.monotonic()
        for k in [k for k, s in SALLES.items() if t - s.vu > 600]:
            SALLES.pop(k, None)
    return SALLES.setdefault(st, Salle())


class EvtsIn(BaseModel):
    c: str = Field("", max_length=24)
    evts: List[Dict[str, Any]] = Field(max_length=60)


class MsgIn(BaseModel):
    fil: str = Field("", max_length=40)
    texte: str = Field("", max_length=2000)
    image: str = Field("", max_length=2_500_000)


class FermeIn(BaseModel):
    fil: str = Field("", max_length=40)


class ReagirIn(BaseModel):
    emoji: str = Field(max_length=16)


class OpIn(BaseModel):
    op: str = Field(max_length=10)
    bloc: str = Field("", max_length=24)
    html: str = Field("", max_length=60_000)
    apres: str = Field("", max_length=24)
    titre: str = Field("", max_length=160)
    c: str = Field("", max_length=24)


# ---------- les pages à plusieurs : des blocs ----------
class _Page(_Strict):
    OK = _Strict.OK | {"h1", "h2", "h4", "s", "code", "pre"}


def propre(h):
    p = _Page(); p.feed(str(h or "")[:200_000]); p.close()
    return "".join(p.out)


VIDES = {"br", "hr", "img", "input", "source", "col", "wbr", "embed", "area", "track", "link", "meta", "param", "base"}


class _Coupe(HTMLParser):
    """Découpe un texte HTML en blocs (les éléments du premier niveau), sans rien changer dedans."""
    def __init__(self, src):
        super().__init__(convert_charrefs=False); self.src = src; self.lignes = [0]
        for m in re.finditer("\n", src):
            self.lignes.append(m.end())
        self.prof = 0; self.debut = None; self.blocs = []; self.libre = None

    def _pos(self):
        l, c = self.getpos(); return self.lignes[l - 1] + c

    def _ferme_libre(self, fin):
        if self.libre is not None:
            t = self.src[self.libre:fin]; self.libre = None
            if t.strip():
                self.blocs.append(f"<p>{t.strip()}</p>")

    def handle_starttag(self, tag, attrs):
        i = self._pos()
        if self.prof == 0 and self.debut is None and tag in ("br", "b", "i", "em", "strong", "span", "a", "u", "s", "mark", "code"):
            if self.libre is None:
                self.libre = i
            if tag not in VIDES:
                self.prof += 1; self.debut = -1
            return
        if self.prof == 0:
            self._ferme_libre(i); self.debut = i
            if tag in VIDES:
                self.blocs.append(self.src[i:i + len(self.get_starttag_text())]); self.debut = None
                return
        if tag not in VIDES:
            self.prof += 1

    def handle_startendtag(self, tag, attrs):
        if self.prof == 0:
            i = self._pos(); self._ferme_libre(i); self.blocs.append(self.src[i:i + len(self.get_starttag_text())])

    def handle_endtag(self, tag):
        if tag in VIDES or self.prof == 0:
            return
        self.prof -= 1
        if self.prof == 0:
            fin = self.src.find(">", self._pos()) + 1
            if self.debut != -1:
                self.blocs.append(self.src[self.debut:fin])
            self.debut = None

    def _texte(self):
        if self.prof == 0 and self.libre is None:
            self.libre = self._pos()

    def handle_data(self, d):
        if d.strip():
            self._texte()

    def handle_entityref(self, n):
        self._texte()

    def handle_charref(self, n):
        self._texte()

    def tout(self):
        self.feed(self.src); self.close()
        if self.debut not in (None, -1):
            self.blocs.append(self.src[self.debut:])
        self._ferme_libre(len(self.src))
        return self.blocs


def couper(h):
    h = str(h or "")
    return _Coupe(h).tout() if h.strip() else []


def fixe(h):
    """Un bloc que l'on ne modifie pas à plusieurs : l'éditeur à blocs n'en garderait pas tout (image, tableau, couleurs, lien…)."""
    tags = {t.lower() for t in re.findall(r"<([a-zA-Z][a-zA-Z0-9]*)", h)}
    return bool(tags - (_Page.OK - {"img", "figure", "figcaption", "hr"})) or bool(re.search(r"\s(style|data-[a-z-]+)=", h))


def build_salle(db, nx):
    r = APIRouter(prefix="/salle")
    voyageur, visee, _Chez, hote, exiger = nx["voyageur"], nx["visee"], nx["chez"], nx["hote"], nx["exiger"]

    async def photo(uid):
        """Le portrait que la personne a choisi : celui de son passeport, sinon celui de son profil ou de son compte. Rien pour quelqu'un sans compte."""
        if not uid or str(uid).startswith("lien"):
            return ""
        p = ((await db.passeports.find_one({"user_id": uid}, {"_id": 0, "photo": 1})) or {}).get("photo") or ""
        return p or (await nx["portrait"](uid) if nx.get("portrait") else "")

    async def moi(u, entree=True, niveau="regard"):
        """Qui parle, ici : l'hôte, ou un visa (et sa porte ouverte, si on entre)."""
        if await hote(u):
            p = {"photo": await photo(u["id"])}
            return {"pid": "hote", "nom": (u.get("name") or "L'artiste")[:60], "role": "hote", "rang": 3, "visa": None, "photo": p.get("photo") or ""}
        # sans entrer dans l'Atelier (la discussion, les livraisons), un lien de « Travailler avec moi » suffit : le niveau « discussion » est sous tous les autres
        v = await exiger(u, niveau if entree else "discussion")
        if entree:
            nx["exiger_entree"](v)
        p = {"photo": await photo(v.get("membre") or v["user_id"])}
        return {"pid": v["id"], "nom": v.get("user_name") or "Invité", "role": "visiteur", "rang": nx["rang"](v["niveau"]), "visa": v, "photo": p.get("photo") or ""}

    # ---------- être là ----------
    @r.get("/attendre")
    async def attendre(depuis: int = -1, c: str = "", ou: str = "", station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            m = await moi(u); s = salle_ici(); s.menage()
            neuf = m["pid"] not in s.presents
            s.presents[m["pid"]] = {"nom": m["nom"], "role": m["role"], "vu": time.monotonic(), "ou": ou[:40], "photo": m["photo"], "niveau": (m["visa"] or {}).get("niveau", ""), "peut": m["rang"] >= 3 and not (m["visa"] or {}).get("oeuvre")}
            if neuf:
                s.dire("presence", {"arrive": m["nom"]}, m["pid"])
            if depuis < 0 or depuis > s.seq:
                return etat(s, [], m)
            fin = time.monotonic() + ATTENTE
            while True:
                L = [e for e in s.evts if e["seq"] > depuis and (not e["c"] or e["c"] != c) and (not e["a"] or m["pid"] in e["a"])]
                if L or time.monotonic() >= fin:
                    if m["pid"] in s.presents:
                        s.presents[m["pid"]]["vu"] = time.monotonic()
                    return etat(s, L, m)
                try:
                    await asyncio.wait_for(s.ev.wait(), timeout=max(0.05, min(5.0, fin - time.monotonic())))
                except asyncio.TimeoutError:
                    pass
                if m["visa"]:  # le visa retiré pendant l'attente ferme la salle tout de suite, et coupe sa voix
                    try:
                        m = await moi(u)
                    except HTTPException:
                        s.sortir(m["pid"]); raise

    def etat(s, L, m):
        E = s.ecran
        return {"seq": s.seq, "evts": L, "presents": s.liste(), "moi": m["pid"], "rang": m["rang"], "main": s.mains[0] if s.mains else None, "mains": list(s.mains),
                "vocal": None if (m["visa"] or {}).get("oeuvre") else {k: dict(x) for k, x in s.vocal.items()},
                "video": {**s.video, "age": round(time.monotonic() - s.video["at"], 2)} if s.video and not (m["visa"] or {}).get("oeuvre") else None,
                "ecran": {"de": E["de"], "nom": E["nom"], "serie": E["serie"], "quoi": E.get("quoi", "")} if E and not (m["visa"] or {}).get("oeuvre") else None}

    @r.post("/partir")
    async def partir(station: str = "", cle: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            m = await moi(u, entree=False); salle_ici().sortir(m["pid"])
            return {"ok": True}

    @r.post("/envoyer")
    async def envoyer(body: EvtsIn, station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            m = await moi(u); s = salle_ici(); debit("evt:" + STATION.get() + m["pid"], 150, 10)
            if m["pid"] not in s.presents:
                raise HTTPException(409, "Entre d'abord")
            for e in body.evts:
                t, d, a = e.get("t"), e.get("d"), e.get("a")
                if t not in EVTS or len(str(d)) > 40_000:
                    raise HTTPException(422, "Geste inconnu")
                montre = bool(s.ecran and s.ecran["de"] == m["pid"])
                if t == "main":  # seul celui qui montre son écran passe la main, à ceux dont le visa va jusque-là ; plusieurs peuvent l'avoir (28 déc.)
                    if not montre:
                        raise HTTPException(403, "C'est à celui qui montre son écran de passer la main")
                    qui = (d or {}).get("a") or None
                    if qui and qui not in s.presents:
                        raise HTTPException(404, "Il n'est plus là")
                    if qui and qui != "hote":
                        v = await db.visas.find_one({"id": qui, "statut": "actif"}, {"_id": 0, "niveau": 1, "oeuvre": 1})
                        if not v or v.get("oeuvre") or nx["rang"](v["niveau"]) < 3:
                            raise HTTPException(403, "Son visa ne va pas jusqu'à « Créer ensemble »")
                    on = (d or {}).get("on")
                    if on is None:  # l'ancienne façon : une seule personne, ou plus personne
                        s.mains = [qui] if qui else []
                    elif qui:
                        s.mains = [x for x in s.mains if x != qui] + ([qui] if on else [])
                    s.dire("main", {"a": qui, "on": on}, m["pid"]); continue
                if t in ("clic", "touche"):
                    if m["pid"] not in s.mains or not s.ecran:
                        raise HTTPException(403, "Tu n'as pas la main")
                    s.dire(t, d, m["pid"], body.c, [s.ecran["de"]]); continue
                if t == "video":  # la vidéo regardée ensemble : la salle s'en souvient, pour ceux qui arrivent en cours de route
                    if (m["visa"] or {}).get("oeuvre"):
                        raise HTTPException(403, "Ton visa ouvre une seule œuvre")
                    vid = str((d or {}).get("id") or "")
                    if vid and not re.match(r"^[\w-]{11}$", vid):
                        raise HTTPException(422, "Vidéo inconnue")
                    s.video = {"id": vid, "titre": str(d.get("titre") or "")[:160], "t": max(0.0, min(864000.0, float(d.get("t") or 0))), "joue": bool(d.get("joue")), "de": m["nom"], "at": time.monotonic()} if vid else None
                    s.dire("video", {k: v for k, v in (s.video or {"id": ""}).items() if k != "at"} | {"nom": m["nom"]}, m["pid"], body.c); continue
                if t in ("vocal", "signal") and (m["visa"] or {}).get("oeuvre"):
                    raise HTTPException(403, "Ton visa ouvre une seule œuvre")
                if t == "vocal":  # entrer, couper son micro, raccrocher. Un seul appareil par personne : le dernier arrivé
                    la = s.vocal.get(m["pid"])
                    if (d or {}).get("on"):
                        if not la and len(s.vocal) >= VOCAL_MAX:
                            raise HTTPException(409, f"Le vocal est complet : {VOCAL_MAX} personnes")
                        premier = not s.vocal
                        s.vocal[m["pid"]] = {"c": body.c, "muet": bool(d.get("muet"))}
                        s.dire("vocal", {"on": True, "nom": m["nom"], "neuf": not la, "premier": premier}, m["pid"], body.c)
                    elif la and la["c"] == body.c:
                        s.vocal.pop(m["pid"], None); s.dire("vocal", {"on": False, "nom": m["nom"]}, m["pid"], body.c)
                    continue
                if t == "signal":  # la mise en relation de deux appareils : seulement entre deux personnes qui sont en vocal
                    qui = a[0] if isinstance(a, list) and len(a) == 1 else None
                    if (s.vocal.get(m["pid"]) or {}).get("c") == body.c and qui in s.vocal and qui != m["pid"]:
                        s.dire("signal", d, m["pid"], body.c, [qui])
                    continue
                if t == "ecrit":  # « Lina écrit… » : seulement à ceux du même fil
                    f = str((d or {}).get("fil") or "")[:40]
                    if f != "tous":
                        f = f or m["pid"]
                        await fil_ok(m, f)
                    d = {"fil": f, "nom": m["nom"]}; a = None if f == "tous" else ["hote", f]
                if t == "main-demande":
                    if not s.ecran:
                        continue
                    a = [s.ecran["de"]]; d = {"nom": m["nom"]}
                s.dire(t, d, m["pid"], body.c, a if isinstance(a, list) else None)
            return {"ok": True}

    # ---------- le vocal : la voix va d'un appareil à l'autre, le serveur ne fait que les présenter ----------
    @r.get("/relais")
    async def relais(station: str = "", u=Depends(voyageur)):
        """De quoi se trouver l'un l'autre. Sans clé : le lien direct. Avec TURN_KEY_ID et TURN_KEY_TOKEN (Emergent) : un relais, quand un réseau refuse le direct."""
        with _Chez(await visee(station)):
            m = await moi(u)
            if (m["visa"] or {}).get("oeuvre"):
                raise HTTPException(403, "Ton visa ouvre une seule œuvre")
            debit("relais:" + STATION.get() + m["pid"], 12, 60)
            direct = [{"urls": ["stun:stun.cloudflare.com:3478"]}]
            i, k = os.environ.get("TURN_KEY_ID", ""), os.environ.get("TURN_KEY_TOKEN", "")
            if not (i and k):
                return {"glace": direct, "relais": False}
            try:
                async with httpx.AsyncClient(timeout=6) as c:
                    x = await c.post(f"{TURN}/{i}/credentials/generate-ice-servers", headers={"Authorization": f"Bearer {k}"}, json={"ttl": 21600})
                x.raise_for_status(); L = x.json()["iceServers"]
                return {"glace": L if isinstance(L, list) else [L], "relais": True}
            except Exception:  # noqa: BLE001 — le relais ne répond pas : le direct marche encore
                return {"glace": direct, "relais": False}

    # ---------- l'écran en direct ----------
    @r.post("/ecran")
    async def montrer(request: Request, debut: int = 0, serie: str = "", quoi: str = "", station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            m = await moi(u); s = salle_ici()
            if m["rang"] < 3 or (m["visa"] or {}).get("oeuvre"):
                raise HTTPException(403, "Ton visa ne va pas jusque-là")
            if m["pid"] not in s.presents:
                raise HTTPException(409, "Entre d'abord")
            taille = int(request.headers.get("content-length") or 0)
            if taille > MORCEAU_MAX:
                raise HTTPException(413, "Cet écran est trop lourd à montrer")
            data = await request.body()
            if len(data) > MORCEAU_MAX:
                raise HTTPException(413, "Cet écran est trop lourd à montrer")
            E = s.ecran
            if E and E["de"] != m["pid"]:
                raise HTTPException(409, f"{E['nom']} montre déjà son écran")
            if debut:
                neuf = not E
                s.ecran = E = {"de": m["pid"], "nom": m["nom"], "serie": uuid.uuid4().hex[:8], "n": 1, "morceaux": [data], "taille": len(data), "quoi": quoi[:60]}
                s.dire("ecran", {"debut": neuf, "nom": m["nom"], "serie": E["serie"]}, m["pid"])
                return {"serie": E["serie"]}
            if not E or E["serie"] != serie:
                raise HTTPException(409, "Recommence l'image entière")
            E["morceaux"].append(data); E["n"] += 1; E["taille"] += len(data); s.reveiller()
            return {"serie": serie, "refaire": E["taille"] > ECRAN_MAX}

    @r.get("/ecran")
    async def regarder(serie: str = "", depuis: int = 0, station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            m = await moi(u); s = salle_ici(); fin = time.monotonic() + ATTENTE
            if (m["visa"] or {}).get("oeuvre"):
                raise HTTPException(403, "Ton visa ouvre une seule œuvre")
            while True:
                E = s.ecran
                if not E:
                    return {"serie": "", "n": 0, "morceaux": []}
                i = depuis if E["serie"] == serie else 0
                if E["n"] > i:
                    L = []; t = 0
                    for x in E["morceaux"][i:]:
                        L.append(base64.b64encode(x).decode()); t += len(x)
                        if t > 6_000_000:
                            break
                    return {"serie": E["serie"], "n": i + len(L), "morceaux": L}
                if time.monotonic() >= fin:
                    return {"serie": E["serie"], "n": i, "morceaux": []}
                try:
                    await asyncio.wait_for(s.ev.wait(), timeout=max(0.05, min(5.0, fin - time.monotonic())))
                except asyncio.TimeoutError:
                    pass
                if m["visa"]:
                    m = await moi(u)

    @r.delete("/ecran")
    async def cacher(station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            m = await moi(u); s = salle_ici()
            if s.ecran and (s.ecran["de"] == m["pid"] or m["role"] == "hote"):
                s.fin_ecran()
            return {"ok": True}

    # ---------- la discussion : tout le temps ----------
    async def fil_ok(m, fil):
        if fil == "tous":
            if m["visa"] and m["visa"]["niveau"] == "discussion":  # quelqu'un qui demande un travail ne lit pas la discussion des invités
                raise HTTPException(404, "Discussion introuvable")
            return
        if m["role"] == "hote":
            if not await db.visas.find_one({"id": fil}, {"_id": 1}):
                raise HTTPException(404, "Discussion introuvable")
        elif fil != m["pid"]:
            raise HTTPException(404, "Discussion introuvable")

    nx["moi"], nx["fil_ok"] = moi, fil_ok  # les livraisons (envois.py) suivent les mêmes règles


    @r.get("/fils")
    async def fils(station: str = "", photos: int = 0, u=Depends(voyageur)):
        with _Chez(await visee(station)):
            m = await moi(u, entree=False); f = salle_ici(); ici = set(f.presents)
            L = [{"fil": "tous", "nom": "Les invités"}]; depuis = (m["visa"] or {}).get("debut") or ""
            if m["role"] == "hote":
                async for v in db.visas.find({"statut": "actif"}, {"_id": 0}).sort("cree", -1).limit(120):
                    if not v.get("fin") or v["fin"] > _iso():
                        L.append({"fil": v["id"], "nom": v.get("user_name") or "Invité", "la": v["id"] in ici, **({"lien": f"/demande/{nx['cle_de'](v)}" if v.get("demande") else f"/voyage/v/{nx['cle_de'](v)}"} if v.get("origine") == "lien" and not v.get("membre") else {}), **({"demande": {"titre": v["demande"].get("titre", "")}} if v.get("demande") else {}), **({"photo": await photo(v.get("membre") or v.get("user_id"))} if photos else {})})
            else:
                if m["visa"]["niveau"] == "discussion":
                    L = []
                h = f.presents.get("hote"); L.append({"fil": m["pid"], "nom": "", "la": bool(h), "hote": True})
                d = m["visa"].get("demande")  # une commande : la personne voit où elle en est, jamais les notes de l'artiste
                if d:
                    L[-1]["demande"] = {k: d.get(k) or "" for k in ("titre", "etat", "montant", "echeance")} | {"recu": round(sum(x["montant"] for x in d.get("reglements") or []), 2)}
                if photos:
                    st = await db.stations.find_one({"slug": STATION.get()}, {"_id": 0, "proprietaires": 1}) or {}
                    uid = (st.get("proprietaires") or [None])[0]
                    if not uid and STATION.get() == DEFAULT_STATION:  # la première Station : son administrateur
                        uid = (await db.users.find_one({"is_admin": True}, {"_id": 0, "id": 1}) or {}).get("id")
                    L[-1]["photo"] = await photo(uid)
            lus = {x["fil"]: x["at"] async for x in db.salle_lus.find({"pid": m["pid"]}, {"_id": 0})}
            if m["role"] == "hote":  # 26 déc. (Brichel : « les problèmes encombrent tes Messages ») : ils vivent dans la tour. La discussion n'arrive ici que si la personne y écrit vraiment
                pb = await db.salle_messages.distinct("fil", {"pb": True})
                vrais = set(await db.salle_messages.distinct("fil", {"fil": {"$in": pb}, "pb": {"$ne": True}})) if pb else set()
                L = [x for x in L if x["fil"] not in pb or x["fil"] in vrais]
            if m["role"] == "hote":  # a-t-il déjà ouvert son lien ? sinon, l'artiste sait qu'il doit encore le lui envoyer
                venus = {x["pid"] async for x in db.salle_lus.find({"pid": {"$in": [x["fil"] for x in L if x.get("lien")]}}, {"_id": 0, "pid": 1})}
                for x in L:
                    if x.get("lien"):
                        x["ouvert"] = x["fil"] in venus or bool(x.get("lien") and await db.salle_messages.find_one({"fil": x["fil"], "pid": x["fil"]}, {"_id": 1}))  # elle a écrit : elle a déjà son lien
            for x in L:
                q = {"fil": x["fil"], **({"cree": {"$gte": depuis}} if x["fil"] == "tous" and depuis else {})}
                d = await db.salle_messages.find_one(q, {"_id": 0}, sort=[("cree", -1)])
                x["dernier"] = {"texte": d["texte"][:80] or (f"Une livraison : {d['envoi']['titre']}"[:80] if d.get("envoi") else "Une image"), "nom": d["nom"], "cree": d["cree"], "moi": d["pid"] == m["pid"]} if d else None
                q2 = {"fil": x["fil"], "pid": {"$ne": m["pid"]}, **({"pb": {"$ne": True}} if m["role"] == "hote" else {}), "cree": {"$gt": max(lus.get(x["fil"], ""), depuis if x["fil"] == "tous" else "")}}
                x["neufs"] = await db.salle_messages.count_documents(q2)
            return {"moi": m["pid"], "nom": m["nom"], "fils": L, "presents": f.liste()}

    @r.get("/messages")
    async def messages(fil: str, avant: str = "", station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            m = await moi(u, entree=False); fil = fil or m["pid"]; await fil_ok(m, fil); q: Dict[str, Any] = {"fil": fil}; cr = {}
            if fil == "tous" and m["visa"]:
                cr["$gte"] = m["visa"].get("debut") or ""
            if avant:
                cr["$lt"] = avant
            if cr:
                q["cree"] = cr
            L = [x async for x in db.salle_messages.find(q, {"_id": 0}).sort("cree", -1).limit(60)]
            if not avant:
                await db.salle_lus.update_one({"pid": m["pid"], "fil": fil}, {"$set": {"pid": m["pid"], "fil": fil, "at": _iso(), "la": _iso()}}, upsert=True)
            autre = "hote" if m["role"] != "hote" else fil  # jusqu'où l'autre a lu (un fil à deux seulement)
            lu = await db.salle_lus.find_one({"pid": autre, "fil": fil}, {"_id": 0, "at": 1}) if fil != "tous" else None
            return {"moi": m["pid"], "messages": L[::-1], "plus": len(L) == 60, "vu": (lu or {}).get("at") or ""}

    @r.post("/messages")
    async def ecrire(body: MsgIn, station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            m = await moi(u, entree=False); fil = body.fil or m["pid"]; await fil_ok(m, fil); debit("msg:" + STATION.get() + m["pid"], 20, 20)
            t = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", body.texte).strip()
            if not t and not body.image:
                raise HTTPException(422, "Le message est vide")
            x = {"id": uuid.uuid4().hex, "fil": fil, "pid": m["pid"], "nom": m["nom"], "texte": t, "image": nx["image"](body.image, 1280) if body.image else "", "cree": _iso()}
            await db.salle_messages.insert_one(dict(x))
            await db.salle_lus.update_one({"pid": m["pid"], "fil": fil}, {"$set": {"pid": m["pid"], "fil": fil, "at": _iso()}}, upsert=True)
            salle_ici().dire("msg", {**x, "image": "", "a_image": bool(x["image"])}, m["pid"], "", None if fil == "tous" else ["hote", fil])
            if m["role"] == "hote" and fil != "tous" and nx.get("reponse"):
                await nx["reponse"](fil)
            nx["echange"](m, fil, "t'a écrit" if t else "t'a envoyé une image", t)
            return x

    @r.post("/ferme")
    async def ferme(body: FermeIn, station: str = "", u=Depends(voyageur)):
        """La page se cache ou se ferme : il n'a plus la discussion sous les yeux, la réponse le préviendra."""
        with _Chez(await visee(station)):
            m = await moi(u, entree=False); fil = body.fil or m["pid"]; await fil_ok(m, fil)
            await db.salle_lus.update_one({"pid": m["pid"], "fil": fil}, {"$set": {"la": ""}})
            return {"ok": True}

    @r.post("/messages/{mid}/reagir")
    async def reagir(mid: str, body: ReagirIn, station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            m = await moi(u, entree=False); x = await db.salle_messages.find_one({"id": mid}, {"_id": 0, "fil": 1, "reactions": 1})
            if not x:
                raise HTTPException(404, "Ce message n'est plus là")
            await fil_ok(m, x["fil"]); debit("reagi:" + STATION.get() + m["pid"], 30, 20)
            R = reagir_a(x.get("reactions"), body.emoji, m["pid"])
            await db.salle_messages.update_one({"id": mid}, {"$set": {"reactions": R}})
            salle_ici().dire("reagi", {"fil": x["fil"], "id": mid, "reactions": R}, m["pid"], "", None if x["fil"] == "tous" else ["hote", x["fil"]])
            return {"reactions": R}

    # ---------- écrire à plusieurs ----------
    def bloc(h, par=""):
        return {"id": uuid.uuid4().hex[:10], "html": h, "par": par}

    async def item_ok(m, oid):
        i = await db.atelier_items.find_one({"id": oid, "fields.template": {"$ne": True}, "fields.vision": {"$exists": False}, "fields.manuscrit": {"$exists": False}}, {"_id": 0, "id": 1, "title": 1, "content": 1, "universe_id": 1})
        if i and m["role"] != "hote":
            M = await nx["masques"]()
            if i.get("universe_id") in M["univers"] or (not i.get("universe_id") and "inbox" in M["sections"]):
                i = None
        if not i:
            raise HTTPException(404, "Page introuvable")
        return i

    def signe(h):
        return hashlib.sha256(str(h or "").encode()).hexdigest()

    async def page(m, pid):
        """La page et ses blocs. Une création de l'Atelier (« item:… ») garde son texte d'origine, mot pour mot, dans chaque bloc non touché."""
        if pid.startswith("item:"):
            i = await item_ok(m, pid[5:]); P = await db.voyage_pages.find_one({"id": pid}, {"_id": 0})
            if not P or P.get("joint") != signe(i.get("content")):
                P = {"id": pid, "blocs": [bloc(h) for h in couper(i.get("content"))] or [bloc("<p></p>")], "avant": i.get("content") or "", "joint": signe(i.get("content")), "maj": _iso()}
                await db.voyage_pages.update_one({"id": pid}, {"$set": P}, upsert=True)
            return {**P, "titre": i.get("title") or "Sans titre"}
        c = await db.voyage_commun.find_one({"id": pid}, {"_id": 0})
        if not c:
            raise HTTPException(404, "Page introuvable")
        if not c.get("blocs"):
            e = lambda t: t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
            c["blocs"] = [bloc(f"<p>{e(x)}</p>") for x in str(c.get("texte") or "").split("\n") if x.strip()] or [bloc("<p></p>")]
            await db.voyage_commun.update_one({"id": pid}, {"$set": {"blocs": c["blocs"]}})
        return c

    async def garder(pid, P, nom):
        if pid.startswith("item:"):
            h = "".join(b["html"] for b in P["blocs"])
            await db.atelier_items.update_one({"id": pid[5:]}, {"$set": {"content": h, "updated_at": _iso()}})
            await db.voyage_pages.update_one({"id": pid}, {"$set": {"blocs": P["blocs"], "joint": signe(h), "maj": _iso()}})
        else:
            t = "\n".join(re.sub(r"<[^>]+>", "", b["html"]).replace("&lt;", "<").replace("&gt;", ">").replace("&amp;", "&") for b in P["blocs"])
            await db.voyage_commun.update_one({"id": pid}, {"$set": {"blocs": P["blocs"], "titre": P["titre"], "texte": t[:20000], "auteur": nom, "maj": _iso()}})

    def vu(b, m):
        return {"id": b["id"], "html": b["html"] if m["role"] == "hote" else propre(b["html"]), "fixe": fixe(b["html"]), "par": b.get("par", "")}

    @r.get("/pages")
    async def pages(station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            await moi(u, niveau="ensemble")
            return [x async for x in db.voyage_commun.find({}, {"_id": 0, "id": 1, "titre": 1, "auteur": 1, "maj": 1, "texte": 1}).sort("maj", -1).limit(200)]

    @r.get("/page/{pid}")
    async def lire(pid: str, station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            m = await moi(u, niveau="ensemble"); P = await page(m, pid); s = salle_ici()
            return {"id": pid, "titre": P["titre"], "moi": m["pid"], "blocs": [vu(b, m) for b in P["blocs"]], "tient": {k.split("|")[1]: {"pid": x["pid"], "nom": x["nom"]} for k, x in s.tient.items() if k.startswith(pid + "|")}}

    @r.post("/page/{pid}")
    async def op(pid: str, body: OpIn, station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            m = await moi(u, niveau="ensemble"); s = salle_ici(); debit("page:" + STATION.get() + m["pid"], 120, 10); cle = f"{pid}|{body.bloc}"
            T = s.tient.get(cle)
            if T and (time.monotonic() - T["vu"] > 12 or T["pid"] == m["pid"]):
                T = None
            if T and body.op in ("tenir", "ecrire", "retirer"):
                raise HTTPException(409, f"{T['nom']} écrit ici")
            d: Dict[str, Any] = {"page": pid, "op": body.op, "bloc": body.bloc, "nom": m["nom"], "pid": m["pid"]}
            if body.op == "tenir":
                for k in [k for k, x in s.tient.items() if x["pid"] == m["pid"]]:
                    s.tient.pop(k, None)
                s.tient[cle] = {"pid": m["pid"], "nom": m["nom"], "vu": time.monotonic()}; s.dire("page", d, m["pid"], body.c); return {"ok": True}
            if body.op == "lacher":
                if s.tient.get(cle, {}).get("pid") == m["pid"]:
                    s.tient.pop(cle, None)
                s.dire("page", d, m["pid"], body.c); return {"ok": True}
            P = await page(m, pid); d["titre"] = P["titre"]; B = P["blocs"]; i = next((k for k, b in enumerate(B) if b["id"] == body.bloc), -1); rep: Dict[str, Any] = {"ok": True}
            if body.op == "ecrire":
                if i < 0:
                    raise HTTPException(404, "Ce passage n'est plus là")
                if fixe(B[i]["html"]):
                    raise HTTPException(409, "Ce passage se modifie dans l'Atelier")
                B[i]["html"] = d["html"] = propre(body.html) or "<p></p>"; B[i]["par"] = m["nom"]
                s.tient[cle] = {"pid": m["pid"], "nom": m["nom"], "vu": time.monotonic()}
            elif body.op == "ajouter":
                if len(B) >= 3000:
                    raise HTTPException(409, "Cette page est très longue : commence une nouvelle page")
                b = bloc(propre(body.html) or "<p></p>", m["nom"]); k = next((k for k, x in enumerate(B) if x["id"] == body.apres), len(B) - 1); B.insert(k + 1, b)
                d.update(neuf=vu(b, m), apres=body.apres); rep["bloc"] = vu(b, m)
            elif body.op == "retirer":
                if i >= 0 and len(B) > 1:
                    if fixe(B[i]["html"]):
                        raise HTTPException(409, "Ce passage se modifie dans l'Atelier")
                    B.pop(i)
            elif body.op == "titre" and not pid.startswith("item:"):
                P["titre"] = d["titre"] = body.titre.strip()[:120] or "Sans titre"
            else:
                raise HTTPException(422, "Geste inconnu")
            await garder(pid, P, m["nom"]); s.dire("page", d, m["pid"], body.c)
            if m["visa"]:
                await nx["journal"](m["visa"], "a écrit avec toi : " + P["titre"][:100], nx["pause"])
            return rep

    return r
