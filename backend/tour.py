# La tour de contrôle : diriger toute la Station d'un seul endroit (réservé à l'admin).
#  - le tableau de bord (comptes, œuvres, signalements, Sentinelle, journal) ;
#  - la liste des comptes ;
#  - la suppression totale de la Station, avec un délai de grâce : rien ne disparaît sur un faux geste.
import asyncio
import re
import time
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field

from tenancy import GLOBALES

GRACE_DAYS = 7
# les champs de l'identité légale (même liste que LEGAL_FIELDS dans frontend/src/lib/legal.js)
LEGAL_KEYS = ("editeur", "statut", "adresse", "siren", "siret", "rcs", "ape", "tva_num", "tva_regime", "directeur", "email", "email_rgpd",
              "telephone", "mediateur_nom", "mediateur_adresse", "mediateur_site", "hebergeur_nom", "hebergeur_adresse", "hebergeur_tel",
              "hebergeur_stockage", "mesure_audience")
# ce que la loi ou la sécurité imposent de garder, même après la suppression de la Station
KEEP = {"users", "payment_transactions", "purchases", "memberships", "withdrawals", "cancellations", "deleted_accounts",
        "admin_journal", "admin_devices", "defense_hits", "defense_blocks", "station_nuke", "filigranes",
        # ce qui appartient à tout le monde : supprimer une Station n'efface ni l'annuaire, ni les passeports, ni l'argent des autres
        "stations", "bannieres", "passeports", "billets", "credits_vivants", "push_subscriptions", "problemes", "eq_retours",
        "revenus", "finances_config", "finances_alertes", "legal_info",
        "licences", "licences_preuves"}  # les preuves de licence : ce qui protège la Station, même après


def _now():
    return datetime.now(timezone.utc)


class NukeIn(BaseModel):
    station: str = Field(min_length=1, max_length=200)   # le nom de la Station, tapé à la main
    phrase: str = Field(min_length=1, max_length=40)     # « SUPPRIMER TOUT »
    code: Optional[str] = Field(None, max_length=24)     # le code de la double clé, si elle est active


def build_tour(db, require_admin, note, client_ip):
    r = APIRouter()

    async def station_name() -> str:
        s = await db.settings.find_one({}, {"_id": 0, "name": 1, "site_name": 1}) or {}
        return (s.get("name") or s.get("site_name") or "Station Nexus").strip()

    # ---- L'identité légale de la plateforme : publique en lecture (elle remplit les pages légales), modifiable par la plateforme seule
    @r.get("/legal-info")
    async def legal_info():
        d = await db.legal_info.find_one({"_id": "plateforme"}, {"_id": 0}) or {}
        return {k: v for k, v in d.items() if k in LEGAL_KEYS or k == "updated_at"}

    @r.put("/legal-info")
    async def legal_info_save(body: dict, _a=Depends(require_admin)):
        if not isinstance(body, dict):
            raise HTTPException(422, "Format invalide")
        propre = {}
        for k in LEGAL_KEYS:
            v = body.get(k, "")
            if not isinstance(v, str):
                raise HTTPException(422, f"Champ invalide : {k}")
            v = re.sub(r"[\x00-\x1f<>]", "", v).strip()[:600]
            propre[k] = v
        if propre["tva_regime"] not in ("", "franchise", "assujetti"):
            raise HTTPException(422, "Régime de TVA inconnu")
        propre["updated_at"] = datetime.now(timezone.utc).isoformat()
        await db.legal_info.update_one({"_id": "plateforme"}, {"$set": propre}, upsert=True)
        return {k: v for k, v in propre.items()}

    # ---- « À remplir » : ce que la plateforme a coché (le reste est calculé par l'app)
    @r.get("/admin/tour/checklist")
    async def checklist(_a=Depends(require_admin)):
        d = await db.tour_checklist.find_one({"_id": "plateforme"}, {"_id": 0}) or {}
        return {"faits": d.get("faits") or {}}

    @r.put("/admin/tour/checklist")
    async def checklist_save(body: dict, _a=Depends(require_admin)):
        faits = (body or {}).get("faits")
        if not isinstance(faits, dict) or len(faits) > 100:
            raise HTTPException(422, "Format invalide")
        propre = {k: str(v)[:40] for k, v in faits.items() if isinstance(k, str) and re.fullmatch(r"[a-z0-9-]{1,40}", k) and v}
        await db.tour_checklist.update_one({"_id": "plateforme"}, {"$set": {"faits": propre}}, upsert=True)
        return {"faits": propre}

    @r.get("/admin/tour")
    async def overview(request: Request, _a=Depends(require_admin)):
        week = (_now() - timedelta(days=7)).isoformat()
        now = time.time()
        users = await db.users.count_documents({})
        return {
            "station": await station_name(),
            "comptes": users,
            "comptes_7j": await db.users.count_documents({"created_at": {"$gte": week}}),
            "admins": await db.users.count_documents({"is_admin": True}),
            "oeuvres": await db.creations.count_documents({}),
            "abonnes_news": await db.subscribers.count_documents({}),
            "commentaires": await db.comments.count_documents({}),  # la vie de la Station (l'emprise du Black Gate, côté Équipe)
            "signalements": await db.reports.count_documents({"status": {"$in": ["ouvert", "en_cours", None]}}),
            "problemes": await db.problemes.count_documents({"etat": "nouveau"}),
            "suspects": len(await db.defense_hits.distinct("ip", {"dismissed": {"$ne": True}})),
            "bloques": await db.defense_blocks.count_documents({"until": {"$gt": now}}),
            "journal": await db.admin_journal.find({}, {"_id": 0}).sort("at", -1).to_list(6),
            "nuke": await db.station_nuke.find_one({}, {"_id": 0}),
        }

    @r.get("/admin/tour/comptes")
    async def comptes(q: str = "", skip: int = 0, _a=Depends(require_admin)):
        f = {}
        q = q.strip()[:80]
        if q:
            rx = {"$regex": re.escape(q), "$options": "i"}
            f = {"$or": [{"email": rx}, {"name": rx}]}
        skip = max(0, min(skip, 100000))
        rows = await db.users.find(f, {"_id": 0, "id": 1, "email": 1, "name": 1, "created_at": 1, "is_admin": 1, "email_verified": 1, "birthdate": 1, "totp_on": 1}) \
            .sort("created_at", -1).skip(skip).to_list(50)
        out = []
        for u in rows:
            bd = u.pop("birthdate", None)
            minor = False
            if bd:
                try:
                    y, m, d = (int(x) for x in str(bd)[:10].split("-"))
                    t = _now().date()
                    minor = (t.year - y - ((t.month, t.day) < (m, d))) < 18
                except Exception:  # noqa: BLE001
                    minor = False
            out.append({**u, "mineur": minor})
        return {"total": await db.users.count_documents(f), "comptes": out}

    # ---------------- la suppression totale, avec délai de grâce ----------------
    @r.get("/admin/station/nuke")
    async def nuke_status(_a=Depends(require_admin)):
        return {"nuke": await db.station_nuke.find_one({}, {"_id": 0}), "grace_days": GRACE_DAYS, "station": await station_name()}

    @r.post("/admin/station/nuke")
    async def nuke(body: NukeIn, request: Request, user=Depends(require_admin)):
        name = await station_name()
        if body.station.strip().casefold() != name.casefold():
            raise HTTPException(400, f"Le nom ne correspond pas. Tape exactement : {name}")
        if body.phrase.strip().upper() != "SUPPRIMER TOUT":
            raise HTTPException(400, "Tape SUPPRIMER TOUT pour confirmer.")
        if user.get("totp_on"):
            from remparts import totp_check
            if totp_check(user.get("totp_secret", ""), body.code or "") is None:
                raise HTTPException(400, "Le code de ta double clé est demandé pour une suppression totale.")
        if await db.station_nuke.find_one({}):
            raise HTTPException(400, "Une suppression est déjà programmée.")
        at = _now() + timedelta(days=GRACE_DAYS)
        rec = {"asked": _now().isoformat(), "at": at.isoformat(), "by": user.get("id"), "ip": client_ip(request)}
        await db.station_nuke.insert_one(dict(rec))
        await note("suppression_programmee", request, uid=user.get("id"), at_=rec["at"])
        return {"nuke": rec}

    @r.delete("/admin/station/nuke")
    async def nuke_cancel(request: Request, user=Depends(require_admin)):
        res = await db.station_nuke.delete_many({})
        if res.deleted_count:
            await note("suppression_annulee", request, uid=user.get("id"))
        return {"ok": True}

    # Ce que pèse la Station : de quoi caler les quotas sur des chiffres réels, pas sur une estimation.
    NOMS = {"media": "Musiques d'ambiance", "media_assets": "Images importées", "creations": "Œuvres (textes, couvertures)",
            "journal_entries": "Journal de bord", "journal_files": "Fichiers du journal", "settings": "Réglages et décors",
            "atelier": "Atelier", "film_media": "Vidéos (fiches)", "affiches": "Affiches composées", "planches": "Planches (mangas, BD, webtoons)"}

    async def poids(nom):
        c = db[nom]
        try:
            g = await c.aggregate([{"$group": {"_id": None, "n": {"$sum": 1}, "o": {"$sum": {"$bsonSize": "$$ROOT"}}}}]).to_list(1)
            return (g[0]["n"], g[0]["o"]) if g else (0, 0)
        except Exception:  # noqa: BLE001  (base sans $bsonSize : on compte à la main, avec une limite)
            import bson
            n = o = 0
            async for d in c.find({}, {"_id": 0}).limit(20000):
                n += 1
                o += len(bson.encode(d))
            return n, o

    @r.get("/admin/tour/stockage")
    async def stockage(_a=Depends(require_admin)):
        lignes, total = [], 0
        for nom in sorted(await db.list_collection_names()):
            if nom.startswith("system.") or nom in GLOBALES:
                continue
            n, o = await poids(nom)
            if n:
                lignes.append({"nom": NOMS.get(nom, nom), "cle": nom, "docs": n, "octets": o})
                total += o
        lignes.sort(key=lambda x: -x["octets"])
        fichiers = sum([int(f.get("size") or 0) async for f in db.journal_files.find({}, {"_id": 0, "size": 1})])
        videos = [v async for v in db.film_media.find({}, {"_id": 0, "size": 1})]
        vo = sum(int(v.get("size") or 0) for v in videos)
        return {"base": total, "fichiers": fichiers + vo, "total": total + fichiers + vo, "videos": len(videos),
                "videos_sans_taille": sum(1 for v in videos if not v.get("size")), "lignes": lignes[:10],
                "formules": [{"nom": "Découverte", "octets": 500 * 2**20}, {"nom": "Artiste", "octets": 2 * 2**30}, {"nom": "Studio", "octets": 10 * 2**30}]}

    async def run_due():
        """Exécute une suppression arrivée à échéance. Garde les comptes, les preuves d'achat et le journal."""
        rec = await db.station_nuke.find_one({}, {"_id": 0})
        if not rec or rec.get("at", "") > _now().isoformat():
            return False
        for name in await db.list_collection_names():
            if name not in KEEP and not name.startswith("system."):
                await db[name].delete_many({})
        await db.admin_journal.insert_one({"at": _now().isoformat(), "kind": "station_supprimee", "ip": rec.get("ip", "")})
        await db.station_nuke.delete_many({})
        return True

    async def loop():
        while True:
            try:
                await run_due()
            except Exception:  # noqa: BLE001
                pass
            await asyncio.sleep(600)

    return r, run_due, loop
