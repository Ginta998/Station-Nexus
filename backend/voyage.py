# L'artefact Voyage : les visas et les cartes de résident.
# Un artiste (un compte de la Station) demande un visa au guichet du spatioport, ou l'hôte l'invite.
# L'hôte (l'admin) accepte, refuse, change le niveau ou la durée, retire un visa à tout moment, et masque des endroits.
# Quatre niveaux, chacun contient les précédents :
#   regard    : voir l'Atelier, en lecture seule (mondes et fiches, sans les endroits masqués) ;
#   notes     : laisser des notes à l'hôte ;
#   coulisses : les brouillons (l'inbox) et les manuscrits ;
#   ensemble  : la table commune, où l'on écrit à plusieurs.
# Tout se vérifie ici, à chaque appel : sans visa actif, rien ne sort de l'Atelier.
import re
import uuid
from datetime import datetime, timedelta, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

NIVEAUX = ["regard", "notes", "coulisses", "ensemble"]
DUREES = {"24h": timedelta(hours=24), "7j": timedelta(days=7), "30j": timedelta(days=30), "resident": None}
SECTIONS = ["inbox", "manuscrits"]
TAG = re.compile(r"<[^>]+>")


def _now():
    return datetime.now(timezone.utc)


def _iso(d):
    return d.isoformat() if d else None


def _rang(n):
    return NIVEAUX.index(n) if n in NIVEAUX else -1


class DemandeIn(BaseModel):
    niveau: str = Field("regard", max_length=12)
    duree: str = Field("7j", max_length=10)
    message: str = Field("", max_length=500)


class InviteIn(DemandeIn):
    email: str = Field(min_length=3, max_length=200)


class ReglageIn(BaseModel):
    niveau: Optional[str] = Field(None, max_length=12)
    duree: Optional[str] = Field(None, max_length=10)


class MasquesIn(BaseModel):
    univers: List[str] = Field(default_factory=list, max_length=500)
    sections: List[str] = Field(default_factory=list, max_length=10)


class NoteIn(BaseModel):
    texte: str = Field(min_length=1, max_length=2000)
    cible: str = Field("", max_length=80)


class CommunIn(BaseModel):
    titre: str = Field(min_length=1, max_length=120)
    texte: str = Field("", max_length=20000)


def _valide(niveau, duree):
    if niveau not in NIVEAUX:
        raise HTTPException(422, "Niveau inconnu")
    if duree not in DUREES:
        raise HTTPException(422, "Durée inconnue")


def _plain(t, n):
    return TAG.sub(" ", str(t or "")).replace("&nbsp;", " ").strip()[:n]


def build_voyage(db, require_admin, get_current_user):
    r = APIRouter()

    def etat(v):
        """Le visa tel qu'on l'affiche : actif, expiré, en attente, refusé ou retiré."""
        s = v.get("statut")
        if s == "actif" and v.get("fin") and v["fin"] <= _iso(_now()):
            s = "expire"
        return {k: v.get(k) for k in ("id", "user_id", "user_name", "niveau", "duree", "origine", "message", "cree", "debut", "fin")} | {"statut": s}

    async def visa_actif(u):
        if u.get("is_admin"):
            return None
        now = _iso(_now())
        async for v in db.visas.find({"user_id": u["id"], "statut": "actif"}, {"_id": 0}):
            if not v.get("fin") or v["fin"] > now:
                return v
        return None

    async def exiger(u, niveau):
        await exiger_porte()
        v = await visa_actif(u)
        if not v:
            raise HTTPException(403, "Pas de visa en cours pour cet Atelier")
        if _rang(v["niveau"]) < _rang(niveau):
            raise HTTPException(403, "Ton visa ne va pas jusque-là")
        return v

    async def masques():
        c = await db.voyage_cfg.find_one({"id": "cfg"}, {"_id": 0}) or {}
        return {"univers": c.get("univers", []), "sections": c.get("sections", [])}

    async def porte_ouverte():
        """En essai : le guichet reste fermé tant que l'hôte ne l'a pas ouvert lui-même (banc d'essai de la tour)."""
        c = await db.voyage_cfg.find_one({"id": "cfg"}, {"_id": 0, "essai_ouvert": 1}) or {}
        return bool(c.get("essai_ouvert"))

    async def exiger_porte():
        if not await porte_ouverte():
            raise HTTPException(403, "Le spatioport de cette Station est fermé")

    # ---------- côté artiste en visite ----------
    @r.get("/voyage/ouvert")
    async def ouvert():
        """Le guichet n'existe que si l'hôte a installé l'artefact Voyage (rien d'autre ne sort de la configuration)."""
        return {"ouvert": await porte_ouverte()}

    @r.post("/voyage/demande")
    async def demande(body: DemandeIn, u=Depends(get_current_user)):
        await exiger_porte(); _valide(body.niveau, body.duree)
        if u.get("is_admin"):
            raise HTTPException(400, "C'est ta propre Station")
        if await db.visas.find_one({"user_id": u["id"], "statut": "demande"}):
            raise HTTPException(409, "Une demande attend déjà une réponse")
        v = {"id": uuid.uuid4().hex, "user_id": u["id"], "user_name": (u.get("name") or "Artiste")[:60], "niveau": body.niveau,
             "duree": body.duree, "origine": "demande", "message": body.message.strip(), "statut": "demande", "cree": _iso(_now()), "debut": None, "fin": None}
        await db.visas.insert_one(dict(v))
        return etat(v)

    @r.post("/voyage/prolonger")
    async def prolonger(body: DemandeIn, u=Depends(get_current_user)):
        """Un visa qui expire bientôt (moins de 48 heures) ou vient d'expirer : on redemande, au même niveau par défaut."""
        await exiger_porte(); _valide(body.niveau, body.duree)
        if await db.visas.find_one({"user_id": u["id"], "statut": "demande"}):
            raise HTTPException(409, "Une demande attend déjà une réponse")
        der = await db.visas.find_one({"user_id": u["id"], "statut": "actif"}, {"_id": 0}, sort=[("cree", -1)])
        if not der or not der.get("fin") or der["fin"] > _iso(_now() + timedelta(hours=48)):
            raise HTTPException(409, "Ton visa n'arrive pas encore à expiration")
        v = {"id": uuid.uuid4().hex, "user_id": u["id"], "user_name": (u.get("name") or "Artiste")[:60], "niveau": body.niveau, "duree": body.duree,
             "origine": "prolongation", "message": body.message.strip(), "statut": "demande", "cree": _iso(_now()), "debut": None, "fin": None}
        await db.visas.insert_one(dict(v))
        return etat(v)

    @r.get("/voyage/moi")
    async def moi(u=Depends(get_current_user)):
        L = [etat(v) async for v in db.visas.find({"user_id": u["id"]}, {"_id": 0}).sort("cree", -1).limit(20)]
        return {"visas": L, "actif": next((v for v in L if v["statut"] == "actif"), None)}

    @r.get("/voyage/atelier")
    async def atelier(u=Depends(get_current_user)):
        v = await exiger(u, "regard"); M = await masques(); rang = _rang(v["niveau"])
        uni = [x async for x in db.atelier_universes.find({"id": {"$nin": M["univers"]}}, {"_id": 0, "id": 1, "name": 1, "color": 1, "description": 1, "group": 1})]
        ids = [x["id"] for x in uni]
        cache = {"fields.template": {"$ne": True}, "fields.vision": {"$exists": False}, "fields.alexandrie": {"$exists": False}}
        def fiche(i):
            return {"id": i.get("id"), "title": i.get("title") or "Sans titre", "kind": i.get("kind"), "universe_id": i.get("universe_id"),
                    "tags": (i.get("tags") or [])[:10], "texte": _plain(i.get("content"), 4000), "maj": i.get("updated_at") or i.get("created_at")}
        q = {"universe_id": {"$in": ids}, "fields.manuscrit": {"$exists": False}, **cache}
        fiches = [fiche(i) async for i in db.atelier_items.find(q, {"_id": 0}).limit(800)]
        out = {"niveau": v["niveau"], "fin": v.get("fin"), "univers": uni, "fiches": fiches}
        if rang >= _rang("coulisses"):
            if "inbox" not in M["sections"]:
                out["inbox"] = [fiche(i) async for i in db.atelier_items.find({"universe_id": None, **cache, "fields.manuscrit": {"$exists": False}}, {"_id": 0}).limit(300)]
            if "manuscrits" not in M["sections"]:
                out["manuscrits"] = [fiche(i) async for i in db.atelier_items.find({"fields.manuscrit": {"$exists": True}, "universe_id": {"$nin": M["univers"]}}, {"_id": 0}).limit(100)]
        return out

    @r.post("/voyage/notes")
    async def note(body: NoteIn, u=Depends(get_current_user)):
        v = await exiger(u, "notes")
        n = {"id": uuid.uuid4().hex, "visa_id": v["id"], "user_id": u["id"], "user_name": v.get("user_name"), "texte": body.texte.strip(), "cible": body.cible, "cree": _iso(_now()), "lu": False}
        if await db.voyage_notes.count_documents({"user_id": u["id"], "cree": {"$gt": _iso(_now() - timedelta(hours=1))}}) >= 20:
            raise HTTPException(429, "Beaucoup de notes d'un coup : reviens dans un moment")
        await db.voyage_notes.insert_one(dict(n))
        return n

    @r.get("/voyage/commun")
    async def commun(u=Depends(get_current_user)):
        await exiger(u, "ensemble")
        return [x async for x in db.voyage_commun.find({}, {"_id": 0}).sort("maj", -1).limit(200)]

    @r.post("/voyage/commun")
    async def commun_ecrire(body: CommunIn, u=Depends(get_current_user)):
        if not u.get("is_admin"):
            await exiger(u, "ensemble")
        c = {"id": uuid.uuid4().hex, "titre": body.titre.strip(), "texte": body.texte, "auteur": (u.get("name") or "Artiste")[:60], "maj": _iso(_now())}
        await db.voyage_commun.insert_one(dict(c))
        return c

    @r.put("/voyage/commun/{cid}")
    async def commun_modif(cid: str, body: CommunIn, u=Depends(get_current_user)):
        if not u.get("is_admin"):
            await exiger(u, "ensemble")
        res = await db.voyage_commun.update_one({"id": cid}, {"$set": {"titre": body.titre.strip(), "texte": body.texte, "auteur": (u.get("name") or "Artiste")[:60], "maj": _iso(_now())}})
        if not res.matched_count:
            raise HTTPException(404, "Page introuvable")
        return {"ok": True}

    # ---------- côté hôte (l'artiste de la Station) ----------
    @r.get("/admin/voyage")
    async def tableau(_a=Depends(require_admin)):
        V = [etat(v) async for v in db.visas.find({}, {"_id": 0}).sort("cree", -1).limit(300)]
        N = [n async for n in db.voyage_notes.find({}, {"_id": 0}).sort("cree", -1).limit(200)]
        C = [c async for c in db.voyage_commun.find({}, {"_id": 0}).sort("maj", -1).limit(200)]
        U = [x async for x in db.atelier_universes.find({}, {"_id": 0, "id": 1, "name": 1, "color": 1})]
        return {"visas": V, "notes": N, "commun": C, "masques": await masques(), "univers": U, "essai_ouvert": await porte_ouverte()}

    async def un(vid):
        v = await db.visas.find_one({"id": vid}, {"_id": 0})
        if not v:
            raise HTTPException(404, "Visa introuvable")
        return v

    def ouvrir(duree, debut=None):
        d = debut or _now(); f = DUREES[duree]
        return {"debut": _iso(d), "fin": _iso(d + f) if f else None}

    @r.post("/admin/voyage/inviter")
    async def inviter(body: InviteIn, _a=Depends(require_admin)):
        _valide(body.niveau, body.duree)
        cible = await db.users.find_one({"email": body.email.strip().lower()}, {"_id": 0, "id": 1, "name": 1, "is_admin": 1})
        if not cible or cible.get("is_admin"):
            raise HTTPException(404, "Aucun compte de ce nom sur ta Station : l'artiste doit d'abord en créer un")
        await db.visas.update_many({"user_id": cible["id"], "statut": {"$in": ["actif", "demande"]}}, {"$set": {"statut": "revoque"}})
        v = {"id": uuid.uuid4().hex, "user_id": cible["id"], "user_name": (cible.get("name") or "Artiste")[:60], "niveau": body.niveau, "duree": body.duree,
             "origine": "invitation", "message": body.message.strip(), "statut": "actif", "cree": _iso(_now()), **ouvrir(body.duree)}
        await db.visas.insert_one(dict(v))
        return etat(v)

    @r.post("/admin/voyage/{vid}/accepter")
    async def accepter(vid: str, body: ReglageIn, _a=Depends(require_admin)):
        v = await un(vid)
        if v["statut"] != "demande":
            raise HTTPException(409, "Cette demande a déjà eu sa réponse")
        n = body.niveau or v["niveau"]; d = body.duree or v["duree"]; _valide(n, d)
        await db.visas.update_many({"user_id": v["user_id"], "statut": "actif"}, {"$set": {"statut": "revoque"}})
        await db.visas.update_one({"id": vid}, {"$set": {"statut": "actif", "niveau": n, "duree": d, **ouvrir(d)}})
        return etat(await un(vid))

    @r.post("/admin/voyage/{vid}/refuser")
    async def refuser(vid: str, _a=Depends(require_admin)):
        await un(vid); await db.visas.update_one({"id": vid, "statut": "demande"}, {"$set": {"statut": "refuse"}})
        return {"ok": True}

    @r.post("/admin/voyage/{vid}/retirer")
    async def retirer(vid: str, _a=Depends(require_admin)):
        await un(vid); await db.visas.update_one({"id": vid}, {"$set": {"statut": "revoque"}})
        return {"ok": True}

    @r.put("/admin/voyage/{vid}")
    async def regler(vid: str, body: ReglageIn, _a=Depends(require_admin)):
        v = await un(vid)
        if v["statut"] != "actif":
            raise HTTPException(409, "Seul un visa en cours se règle")
        n = body.niveau or v["niveau"]; d = body.duree or v["duree"]; _valide(n, d)
        upd = {"niveau": n}
        if d != v["duree"]:
            upd.update({"duree": d, **ouvrir(d)})
        await db.visas.update_one({"id": vid}, {"$set": upd})
        return etat(await un(vid))

    @r.put("/admin/voyage-essai")
    async def essai(body: dict, _a=Depends(require_admin)):
        await db.voyage_cfg.update_one({"id": "cfg"}, {"$set": {"id": "cfg", "essai_ouvert": bool(body.get("ouvert"))}}, upsert=True)
        return {"ouvert": await porte_ouverte()}

    @r.put("/admin/voyage-masques")
    async def regler_masques(body: MasquesIn, _a=Depends(require_admin)):
        sec = [x for x in body.sections if x in SECTIONS]
        await db.voyage_cfg.update_one({"id": "cfg"}, {"$set": {"id": "cfg", "univers": body.univers[:500], "sections": sec}}, upsert=True)
        return await masques()

    @r.post("/admin/voyage-notes/{nid}/lu")
    async def lu(nid: str, _a=Depends(require_admin)):
        await db.voyage_notes.update_one({"id": nid}, {"$set": {"lu": True}})
        return {"ok": True}

    @r.delete("/admin/voyage-notes/{nid}")
    async def effacer(nid: str, _a=Depends(require_admin)):
        await db.voyage_notes.delete_one({"id": nid})
        return {"ok": True}

    return r
