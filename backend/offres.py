"""« Travailler avec moi » : la page publique où l'on demande un travail à l'artiste (25 décembre 2026).

L'artiste écrit ses offres et ouvre sa page. Quelqu'un en choisit une et raconte son projet : la demande est une vraie discussion
(la même que partout, salle.py), sans compte à créer. Son lien ne donne accès qu'à cette discussion, jamais à l'Atelier :
le niveau « discussion » est sous tous les autres. Le travail repart par les livraisons (envois.py).
"""
import re
import secrets
import uuid
from datetime import datetime, timedelta, timezone
from html import escape
from typing import List

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field

import garde
MAX_OFFRES, MAX_DEMANDES = 12, 400
ETATS = ("nouvelle", "encours", "faite")
MAIL = re.compile(r"^[^@\s<>\"']{1,64}@[^@\s<>\"']{1,120}\.[a-zA-Z]{2,24}$")


def _iso(d=None):
    return (d or datetime.now(timezone.utc)).isoformat()


def _t(v, n, lignes=False):
    v = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", str(v or ""))
    return (v if lignes else re.sub(r"\s+", " ", v)).strip()[:n]


class Offre(BaseModel):
    id: str = Field("", max_length=32)
    titre: str = Field("", max_length=80)
    texte: str = Field("", max_length=600)
    prix: str = Field("", max_length=40)      # écrit par l'artiste : « 80 € », « à partir de 200 € », « sur devis »
    delai: str = Field("", max_length=40)


class PageIn(BaseModel):
    ouvert: bool = False
    mot: str = Field("", max_length=600)
    offres: List[Offre] = Field(default_factory=list, max_length=MAX_OFFRES)


class DemandeIn(BaseModel):
    offre: str = Field("", max_length=32)
    nom: str = Field(min_length=1, max_length=60)
    message: str = Field(min_length=1, max_length=2000)
    mail: str = Field("", max_length=200)


class EtatIn(BaseModel):
    etat: str = Field(max_length=12)


def build_offres(db, nx, require_admin, rate_limit, prevenir, send_email, mail_html, base_ici):
    r = APIRouter()

    async def page():
        d = await db.offres.find_one({"id": "page"}, {"_id": 0}) or {}
        return {"ouvert": bool(d.get("ouvert")), "mot": d.get("mot") or "", "offres": d.get("offres") or []}

    @r.get("/offres")
    async def publique():
        p = await page()
        return p if p["ouvert"] else {"ouvert": False, "mot": "", "offres": []}

    @r.post("/offres/demandes", status_code=201)
    async def demander(body: DemandeIn, request: Request):
        rate_limit(request, "demande", 5, 3600)
        garde.verifier(request)
        p = await page()
        if not p["ouvert"]:
            raise HTTPException(409, "L'artiste ne prend pas de demandes en ce moment")
        nom, texte, mail = _t(body.nom, 60), _t(body.message, 2000, True), _t(body.mail, 200)
        if not nom or not texte:
            raise HTTPException(422, "Écris ton prénom et ton projet")
        if mail and not MAIL.match(mail):
            raise HTTPException(422, "Cette adresse mail n'est pas valide")
        o = next((x for x in p["offres"] if x["id"] == body.offre), None)
        if await db.visas.count_documents({"demande": {"$exists": True}, "statut": "actif"}) >= MAX_DEMANDES:
            raise HTTPException(409, "L'artiste a trop de demandes en attente. Réessaie plus tard")
        i, now = uuid.uuid4().hex, _iso()
        v = {"id": i, "user_id": "lien:" + i, "user_name": nom, "niveau": "discussion", "duree": "resident", "acces": "sonne", "lien": secrets.token_hex(6), "origine": "lien",
             "message": "", "statut": "actif", "cree": now, "debut": now, "fin": None, "mail": mail,
             "demande": {"offre": (o or {}).get("id", ""), "titre": (o or {}).get("titre") or "Autre chose", "prix": (o or {}).get("prix", ""), "etat": "nouvelle"}}
        await db.visas.insert_one(dict(v))
        await db.salle_messages.insert_one({"id": uuid.uuid4().hex, "fil": i, "pid": i, "nom": nom, "texte": texte, "image": "", "cree": now})
        from salle import salle_ici
        salle_ici().dire("msg", {"id": "", "fil": i, "nom": nom, "texte": texte, "cree": now}, i, "", ["hote"])
        await prevenir("demande", f"{nom} veut travailler avec toi", f"{v['demande']['titre']} : {texte[:180]}", "/atelier", "")
        return {"cle": nx["cle_de"](v)}

    # ---------- côté artiste ----------
    @r.get("/admin/offres")
    async def tout(_a=Depends(require_admin)):
        L = []
        async for v in db.visas.find({"demande": {"$exists": True}, "statut": "actif"}, {"_id": 0}).sort("cree", -1).limit(MAX_DEMANDES):
            lu = (await db.salle_lus.find_one({"pid": "hote", "fil": v["id"]}, {"_id": 0, "at": 1}) or {}).get("at") or ""
            un = await db.salle_messages.find_one({"fil": v["id"]}, {"_id": 0, "texte": 1}, sort=[("cree", 1)]) or {}
            L.append({"id": v["id"], "nom": v["user_name"], "cree": v["cree"], "message": (un.get("texte") or "")[:300], **v["demande"],
                      "neufs": await db.salle_messages.count_documents({"fil": v["id"], "pid": {"$ne": "hote"}, "cree": {"$gt": lu}})})
        return {"page": await page(), "demandes": L}

    @r.put("/admin/offres")
    async def ecrire(body: PageIn, _a=Depends(require_admin)):
        O = []
        for o in body.offres:
            if not _t(o.titre, 80):
                continue
            O.append({"id": o.id if re.fullmatch(r"[a-f0-9]{8,32}", o.id) else uuid.uuid4().hex[:12], "titre": _t(o.titre, 80), "texte": _t(o.texte, 600, True), "prix": _t(o.prix, 40), "delai": _t(o.delai, 40)})
        await db.offres.update_one({"id": "page"}, {"$set": {"id": "page", "ouvert": body.ouvert, "mot": _t(body.mot, 600, True), "offres": O, "maj": _iso()}}, upsert=True)
        return await page()

    @r.put("/admin/offres/demandes/{vid}")
    async def etat(vid: str, body: EtatIn, _a=Depends(require_admin)):
        if body.etat not in ETATS:
            raise HTTPException(422, "État inconnu")
        x = await db.visas.update_one({"id": vid, "demande": {"$exists": True}}, {"$set": {"demande.etat": body.etat}})
        if not x.matched_count:
            raise HTTPException(404, "Cette demande n'est plus là")
        return {"ok": True}

    @r.delete("/admin/offres/demandes/{vid}")
    async def retirer(vid: str, _a=Depends(require_admin)):
        """La demande quitte la liste et son lien s'éteint."""
        x = await db.visas.update_one({"id": vid, "demande": {"$exists": True}}, {"$set": {"statut": "revoque"}})
        if not x.matched_count:
            raise HTTPException(404, "Cette demande n'est plus là")
        return {"ok": True}

    async def reponse(fil, quoi="t'a répondu"):
        """L'artiste a répondu à une demande : si la personne a laissé son mail et n'est pas là, elle est prévenue (une fois par heure au plus)."""
        v = await db.visas.find_one({"id": fil, "statut": "actif", "demande": {"$exists": True}}, {"_id": 0})
        if not v:
            return
        if v["demande"].get("etat") == "nouvelle":
            await db.visas.update_one({"id": fil}, {"$set": {"demande.etat": "encours"}})
        now = datetime.now(timezone.utc)
        lu = await db.salle_lus.find_one({"pid": fil, "fil": fil}, {"_id": 0, "at": 1}) or {}
        if not v.get("mail") or (lu.get("at") or "") > _iso(now - timedelta(minutes=2)) or (v.get("mail_le") or "") > _iso(now - timedelta(hours=1)):
            return
        await db.visas.update_one({"id": fil}, {"$set": {"mail_le": _iso(now)}})
        s = await db.settings.find_one({"key": "site"}, {"_id": 0, "name": 1}) or {}
        qui = _t(s.get("name"), 60) or "L'artiste"
        await send_email(v["mail"], f"{qui} {quoi}", mail_html(f"{qui} {quoi}", f"<p>Bonjour {escape(v['user_name'])},</p><p>{escape(qui)} {quoi} à propos de « {escape(v['demande']['titre'])} ».</p>"
                         f"<p><a href=\"{base_ici()}/demande/{nx['cle_de'](v)}\" style=\"color:#9ecbff\">Ouvrir la discussion</a></p><p style=\"color:#999\">Ce lien est à toi : garde-le pour revenir.</p>"))

    nx["reponse"] = reponse
    return r
