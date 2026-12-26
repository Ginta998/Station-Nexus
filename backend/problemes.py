"""« J'ai un problème » : la personne l'écrit à Mina, avec ses mots, et ça arrive dans la tour de contrôle (26 décembre, Brichel).

Une seule liste pour toute la plateforme, d'où que ça vienne. La réponse passe par une vraie discussion :
- quelqu'un qui a un compte la retrouve dans ses Messages, et reçoit un mail ;
- quelqu'un sans compte garde son lien (et un mail, s'il l'a donné).
Ce qui part avec le message est montré avant l'envoi : la page, la version, l'appareil. Rien d'autre, jamais l'adresse IP.
"""
import re
import uuid
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, Depends, Header, HTTPException, Request
from pydantic import BaseModel, Field

import garde
from tenancy import DEFAULT_STATION, STATION

ETATS = ("nouveau", "encours", "regle")
MAX_OUVERTS, GARDE_JOURS = 500, 180
MAIL = re.compile(r"^[^\s@<>\"']{1,64}@[^\s@<>\"']{1,180}\.[A-Za-z]{2,24}$")


def _iso(t=None):
    return (t or datetime.now(timezone.utc)).isoformat()


def _t(v, n, lignes=False):
    v = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", str(v or ""))
    return (re.sub(r"\n{3,}", "\n\n", v).strip() if lignes else " ".join(v.split()))[:n]


class ProblemeIn(BaseModel):
    texte: str = Field(min_length=1, max_length=2000)
    image: str = Field("", max_length=6_000_000)
    nom: str = Field("", max_length=60)
    mail: str = Field("", max_length=200)
    page: str = Field("", max_length=200)
    version: str = Field("", max_length=60)
    appareil: str = Field("", max_length=120)


class EtatIn(BaseModel):
    etat: str = Field(max_length=12)


class ReponseIn(BaseModel):
    texte: str = Field(min_length=1, max_length=2000)


def build_problemes(db, nx, optional_user, get_current_user, require_plateforme, rate_limit, prevenir):
    r = APIRouter()
    chez = nx["chez"]

    async def qui(authorization: Optional[str] = Header(None)):
        return await optional_user(authorization)

    async def au_fil(fil, pid, nom, texte, image=""):
        """Un message dans la discussion, chez la plateforme."""
        m = {"id": uuid.uuid4().hex, "fil": fil, "pid": pid, "nom": nom, "texte": texte, "image": image, "cree": _iso(), "pb": True}  # pb : vit dans la tour ; la personne le voit dans sa discussion (salle.py)
        await db.salle_messages.insert_one(dict(m))
        from salle import salle_ici
        salle_ici().dire("msg", {**m, "image": "", "a_image": bool(image)}, pid, "", ["hote", fil])
        return m

    async def cle_du_fil(fil):
        v = await db.visas.find_one({"id": fil, "statut": "actif"}, {"_id": 0}) if fil else None
        return nx["cle_de"](v) if v else ""

    @r.post("/problemes", status_code=201)
    async def dire(body: ProblemeIn, request: Request, u: Optional[dict] = Depends(qui)):
        rate_limit(request, "probleme", 6, 3600)
        garde.verifier(request)
        texte, mail = _t(body.texte, 2000, True), _t(body.mail, 200)
        nom = _t((u or {}).get("name") or body.nom, 60)
        if not texte:
            raise HTTPException(422, "Écris ce qui ne va pas")
        if mail and not MAIL.match(mail):
            raise HTTPException(422, "Cette adresse mail n'est pas valide")
        if not u and not nom:
            raise HTTPException(422, "Écris ton prénom")
        image = nx["image"](body.image, 1280) if body.image else ""
        ici, brute = STATION.get(), getattr(db, "brute", db)
        with chez(DEFAULT_STATION):
            await brute.problemes.delete_many({"etat": "regle", "maj": {"$lt": _iso(datetime.now(timezone.utc) - timedelta(days=GARDE_JOURS))}})
            if await brute.problemes.count_documents({"etat": {"$ne": "regle"}}) >= MAX_OUVERTS:
                raise HTTPException(409, "Trop de messages en attente. Réessaie un peu plus tard")
            fil = ""
            if u and not u.get("plateforme"):
                fil = (await nx["fil_membre"](u["id"], nom or "Membre"))["fil"]
            elif not u:
                fil = (await nx["fil_neuf"](nom, mail=mail))["fil"]
            p = {"id": uuid.uuid4().hex, "texte": texte, "image": image, "nom": nom or "Toi", "uid": (u or {}).get("id") or "", "mail": bool(mail or (u or {}).get("email")),
                 "station": ici, "page": _t(body.page, 200), "version": _t(body.version, 60), "appareil": _t(body.appareil, 120), "fil": fil, "etat": "nouveau", "cree": _iso(), "maj": _iso()}
            await brute.problemes.insert_one(dict(p))
            if fil:
                await au_fil(fil, fil, p["nom"], "J'ai un problème : " + texte, image)
            await prevenir("probleme", f"{p['nom']} a un problème", texte[:180], "/tour?onglet=problemes", p["uid"])
            return {"id": p["id"], "cle": await cle_du_fil(fil), "station": DEFAULT_STATION}

    @r.get("/problemes/miens")
    async def miens(u=Depends(get_current_user)):
        """La discussion où la réponse arrivera, pour la retrouver sur tous ses appareils."""
        p = await getattr(db, "brute", db).problemes.find_one({"uid": u["id"], "fil": {"$ne": ""}}, {"_id": 0, "fil": 1}, sort=[("cree", -1)])
        with chez(DEFAULT_STATION):
            return {"cle": await cle_du_fil((p or {}).get("fil")), "station": DEFAULT_STATION}

    @r.get("/admin/problemes")
    async def liste(_a=Depends(require_plateforme)):
        L = []
        with chez(DEFAULT_STATION):
            async for p in getattr(db, "brute", db).problemes.find({}, {"_id": 0, "uid": 0}).sort("cree", -1).limit(300):
                d = await db.salle_messages.find_one({"fil": p["fil"], "cree": {"$gt": p["cree"]}, "$or": [{"pb": {"$ne": True}}, {"pid": "hote"}]}, {"_id": 0, "texte": 1, "pid": 1, "cree": 1}, sort=[("cree", -1)]) if p.get("fil") else None
                L.append({**p, "image": bool(p.get("image")), "dernier": {"texte": d["texte"][:160], "moi": d["pid"] == "hote", "cree": d["cree"]} if d else None})
        return L

    async def un(pid):
        p = await getattr(db, "brute", db).problemes.find_one({"id": pid}, {"_id": 0})
        if not p:
            raise HTTPException(404, "Ce problème n'est plus là")
        return p

    @r.get("/admin/problemes/{pid}/image")
    async def capture(pid: str, _a=Depends(require_plateforme)):
        return {"image": (await un(pid)).get("image") or ""}

    @r.put("/admin/problemes/{pid}")
    async def ranger(pid: str, body: EtatIn, _a=Depends(require_plateforme)):
        if body.etat not in ETATS:
            raise HTTPException(422, "État inconnu")
        await un(pid)
        await getattr(db, "brute", db).problemes.update_one({"id": pid}, {"$set": {"etat": body.etat, "maj": _iso()}})
        return {"ok": True, "etat": body.etat}

    @r.post("/admin/problemes/{pid}/repondre")
    async def repondre(pid: str, body: ReponseIn, a=Depends(require_plateforme)):
        p, texte = await un(pid), _t(body.texte, 2000, True)
        if not texte:
            raise HTTPException(422, "La réponse est vide")
        with chez(DEFAULT_STATION):
            v = await db.visas.find_one({"id": p.get("fil"), "statut": "actif"}, {"_id": 0}) if p.get("fil") else None
            if not v:
                raise HTTPException(409, "Cette discussion est fermée : la réponse ne peut plus lui parvenir")
            m = await au_fil(p["fil"], "hote", _t(a.get("name"), 60) or "Station Nexus", texte)
            if nx.get("reponse"):
                await nx["reponse"](p["fil"])
            nx["echange"]({"role": "hote", "nom": m["nom"], "pid": "hote"}, p["fil"], "t'a répondu", texte)
        if p["etat"] == "nouveau":
            await getattr(db, "brute", db).problemes.update_one({"id": pid}, {"$set": {"etat": "encours", "maj": _iso()}})
        return {"ok": True}

    @r.delete("/admin/problemes/{pid}")
    async def effacer(pid: str, _a=Depends(require_plateforme)):
        await un(pid)
        await getattr(db, "brute", db).problemes.delete_one({"id": pid})
        return {"ok": True}

    return r
