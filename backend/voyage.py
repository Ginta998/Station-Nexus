# L'artefact Voyage : les visas et les cartes de résident.
# Un artiste (un compte de la Station) demande un visa au guichet du spatioport, ou l'hôte l'invite.
# L'hôte (l'admin) accepte, refuse, change le niveau ou la durée, retire un visa à tout moment, et masque des endroits.
# Quatre niveaux, chacun contient les précédents :
#   regard    : voir l'Atelier, en lecture seule (mondes et fiches, sans les endroits masqués) ;
#   notes     : laisser des notes à l'hôte ;
#   coulisses : les brouillons (l'inbox) et les manuscrits ;
#   ensemble  : la table commune, où l'on écrit à plusieurs.
# Tout se vérifie ici, à chaque appel : sans visa actif, rien ne sort de l'Atelier.
#
# Entre Stations (1.7.5) : un compte = un passeport. Le voyageur demande son visa, et visite, depuis n'importe quelle
# Station : les routes du voyageur prennent « ?station=slug » (la Station visée, vérifiée au registre), et tout se passe
# dans le cloisonnement de cette Station-là. Le passeport (photo, couverture, matière) est commun à toute la plateforme ;
# les sceaux sont les visas reçus, partout. L'hôte voit le journal de ses visiteurs, peut les bloquer, et choisit
# l'animation d'arrivée de sa Station.
#
# Le titre de séjour (24 déc. 2026) : un visa pour quelqu'un qui n'a pas de compte. L'hôte donne un prénom, la Station rend un lien
# à garder (« /voyage/v/<clé> »). La clé n'est pas dans la base : elle se recalcule (HMAC) à partir du numéro du visa, et « refaire
# le lien » éteint l'ancien. Le tampon ne se joue qu'une fois. Délivré par l'hôte lui-même, il marche même guichet fermé.
# Tout visa dit aussi (1) si l'on entre quand l'hôte est absent : « sonne » (il attend qu'on lui ouvre) ou « cles » (il entre quand
# il veut) ; (2) s'il n'ouvre qu'une seule œuvre de l'Atelier (« oeuvre »), et alors rien d'autre ne sort.
import base64
import hashlib
import io
import hmac
import re
import secrets
import time
import uuid
from datetime import datetime, timedelta, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, Field

from fastapi import Response

from tenancy import DEFAULT_STATION, STATION
from tenancy import SLUG as SLUG_STATION

NIVEAUX = ["regard", "notes", "coulisses", "ensemble"]
DUREES = {"24h": timedelta(hours=24), "7j": timedelta(days=7), "30j": timedelta(days=30), "resident": None}
SECTIONS = ["inbox", "manuscrits", "maquettes"]
ARRIVEES = ["futuriste", "pinceau", "cozy", "fantasy", "dark"]
MATIERES = ["lames", "fume", "cristal", "strates", "ceram", "holo", "circuit"]
MOTS = ["postit", "carnet", "kraft", "holo"]
ACCES = ["sonne", "cles"]
PORTE_OUVERTE = timedelta(hours=4)   # l'hôte a ouvert : on reste jusqu'à quatre heures sans re-sonner
SONNE_ATTENTE = timedelta(minutes=5)  # sans réponse au bout de cinq minutes, l'hôte n'est pas là
CLE = re.compile(r"^[a-f0-9]{36}$")   # douze signes pour le numéro, vingt-quatre pour la preuve
MAX_LIENS = 200
JOURNAL_PAUSE = timedelta(minutes=30)  # une entrée « a ouvert ton Atelier » au plus toutes les 30 minutes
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
    acces: str = Field("sonne", max_length=8)
    oeuvre: str = Field("", max_length=80)


class LienIn(DemandeIn):
    prenom: str = Field(min_length=1, max_length=60)
    acces: str = Field("sonne", max_length=8)
    oeuvre: str = Field("", max_length=80)


class PorteIn(BaseModel):
    ouvrir: bool


class ReglageIn(BaseModel):
    niveau: Optional[str] = Field(None, max_length=12)
    duree: Optional[str] = Field(None, max_length=10)
    acces: Optional[str] = Field(None, max_length=8)


class MasquesIn(BaseModel):
    univers: List[str] = Field(default_factory=list, max_length=500)
    sections: List[str] = Field(default_factory=list, max_length=10)


class NoteIn(BaseModel):
    texte: str = Field(min_length=1, max_length=2000)
    cible: str = Field("", max_length=80)
    style: str = Field("postit", max_length=8)          # post-it, page de carnet, kraft ou hologramme
    teinte: int = Field(0, ge=0, le=7)
    taille: str = Field("m", max_length=1)
    dessin: str = Field("", max_length=900_000)          # un petit dessin à la main (data: URL), réécrit en JPEG


class PasseportIn(BaseModel):
    matiere: Optional[str] = Field(None, max_length=12)
    suivies: Optional[List[str]] = Field(None, max_length=200)
    photo: Optional[str] = Field(None, max_length=900_000)  # image en data: URL, ou "" pour l'enlever
    couverture: Optional[str] = Field(None, max_length=900_000)


class MaStationIn(BaseModel):
    accroche: Optional[str] = Field(None, max_length=160)
    genres: Optional[List[str]] = Field(None, max_length=6)
    amies: Optional[List[str]] = Field(None, max_length=3)


FORMES = ("emboite", "droite", "diagonale", "leve")


class MaPorteIn(BaseModel):
    forme: str = Field("emboite", max_length=12)
    lumiere: int = Field(0, ge=0, le=7)
    plaque: str = Field("signe", max_length=8)     # signe (une lettre, un mot court) | image | rien
    signe: str = Field("", max_length=12)
    mot: str = Field("", max_length=90)
    decor: str = Field("", max_length=60)
    x: int = Field(50, ge=0, le=100)
    y: int = Field(50, ge=0, le=100)
    image: Optional[str] = Field(None, max_length=9_000_000)  # None : on n'y touche pas ; vide : on l'enlève
    logo: Optional[str] = Field(None, max_length=4_000_000)


class BanniereIn(BaseModel):
    image: str = Field("", max_length=2_500_000)  # data: URL, ou "" pour l'enlever


class BilletIn(BaseModel):
    station: str = Field(min_length=2, max_length=40)


class EchangeIn(BaseModel):
    billet: str = Field(min_length=10, max_length=2000)


class StyleIn(BaseModel):
    style: str = Field(max_length=12)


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


IMG = re.compile(r"^data:image/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$")


def _image(data_url, cote, brut=False, alpha=False):
    """Une image du passeport : seulement JPEG, PNG ou WebP, vérifiée, réduite et réécrite en JPEG (rien d'autre n'en sort)."""
    from PIL import Image
    m = IMG.match(data_url or "")
    if not m:
        raise HTTPException(422, "Image refusée : JPEG, PNG ou WebP seulement")
    try:
        octets = base64.b64decode(m.group(2), validate=True)
        Image.MAX_IMAGE_PIXELS = 40_000_000
        im = Image.open(io.BytesIO(octets)); im.verify()
        im = Image.open(io.BytesIO(octets)).convert("RGBA" if alpha else "RGB"); im.thumbnail((cote, cote))
        out = io.BytesIO(); im.save(out, **({"format": "WEBP", "quality": 88} if alpha else {"format": "JPEG", "quality": 85}))
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(422, "Image illisible")
    return out.getvalue() if brut else "data:image/jpeg;base64," + base64.b64encode(out.getvalue()).decode()


def n_passeport(uid):
    h = hashlib.sha256(("passeport:" + str(uid)).encode()).hexdigest()
    return f"NX-{int(h[:6], 16) % 9000 + 1000}-{int(h[6:10], 16) % 900 + 100}"


class _Chez:
    """Le temps d'une requête, se placer dans la Station visée (son cloisonnement)."""
    def __init__(self, st):
        self.st = st

    def __enter__(self):
        self.t = STATION.set(self.st) if self.st else None

    def __exit__(self, *a):
        if self.t is not None:
            STATION.reset(self.t)


BILLET_DUREE = timedelta(minutes=2)


DEHORS = 100  # secondes : au-delà, on n'est plus en train de visiter la Station
APPEL = timedelta(minutes=10)


def adresse_de(slug):
    """L'adresse d'une Station, en chemin (stationexus.store/ada), comme les pages des studios sur Steam : relative, donc
    valable quel que soit le domaine. La première Station répond aussi à la racine."""
    return f"/{slug}"


def build_voyage(db, require_admin, get_current_user, proprietaire=None, mint=None, secret=""):
    r = APIRouter()
    import jwt as _jwt
    CLE_BILLET = hashlib.sha256((str(secret) + ":billet-du-voyage").encode()).hexdigest()  # une clé à part : un billet n'est jamais une session

    CLE_LIEN = hashlib.sha256((str(secret) + ":titre-de-sejour").encode()).hexdigest().encode()

    def cle_de(v):
        """La clé d'un titre de séjour : son numéro, puis la preuve. Elle dépend de la Station : une clé ne sert que là où elle est née."""
        n = v.get("lien") or ""
        return n + hmac.new(CLE_LIEN, f"{STATION.get()}:{v['id']}:{n}".encode(), hashlib.sha256).hexdigest()[:24] if n else ""

    async def visa_de_cle(cle):
        if not CLE.match(cle or ""):
            raise HTTPException(404, "Ce visa n'est plus valable")
        v = await db.visas.find_one({"lien": cle[:12], "origine": "lien"}, {"_id": 0})
        if not v or not hmac.compare_digest(cle_de(v), cle) or v.get("statut") != "actif" or (v.get("fin") and v["fin"] <= _iso(_now())):
            raise HTTPException(404, "Ce visa n'est plus valable")
        return v

    async def voyageur(x_visa: str = Header(""), authorization: Optional[str] = Header(None)):
        """Celui qui voyage : un compte, ou le porteur d'un titre de séjour (l'en-tête X-Visa). Le visa se revérifie à chaque appel."""
        if x_visa:
            return {"id": "lien", "cle": x_visa, "name": "Invité"}
        return await get_current_user(authorization)

    async def visee(station):
        """La Station visée par le voyageur : vide = celle de l'adresse ; sinon elle doit exister et être ouverte au registre."""
        st = (station or "").strip().lower()
        if not st or st == STATION.get():
            return None
        if not SLUG_STATION.match(st):
            raise HTTPException(422, "Station invalide")
        if st != DEFAULT_STATION and not await db.stations.find_one({"slug": st, "ouverte": True}, {"_id": 1}):
            raise HTTPException(404, "Station inconnue")
        return st

    async def hote(u):
        """Le voyageur est-il chez lui ? (propriétaire de la Station où l'on se trouve, recalculé dans la Station visée)"""
        if u.get("cle"):
            return False
        if proprietaire is None:
            return bool(u.get("is_admin"))
        return await proprietaire({**u, "is_admin": bool(u.get("plateforme"))})

    async def createur(u):
        """Le Voyage est l'outil des créateurs : celui qui possède une Station (ou l'administrateur de la plateforme)."""
        return bool(u.get("plateforme")) or bool(await db.stations.find_one({"proprietaires": u["id"]}, {"_id": 1}))

    async def exiger_createur(u):
        if not await createur(u):
            raise HTTPException(403, "Le Voyage est réservé aux créateurs qui ont une Station")

    async def cfg():
        return await db.voyage_cfg.find_one({"id": "cfg"}, {"_id": 0}) or {}

    def _salle():
        from salle import salle_ici
        return salle_ici()

    async def journal(v, t, pause=None):
        if pause and await db.voyage_journal.find_one({"visa_id": v["id"], "t": t, "cree": {"$gt": _iso(_now() - pause)}}, {"_id": 1}):
            return
        await db.voyage_journal.insert_one({"id": uuid.uuid4().hex, "visa_id": v["id"], "user_id": v["user_id"], "t": t[:160], "cree": _iso(_now()), "vu": "hote" in _salle().presents})

    def acces_de(v):
        return v.get("acces") if v.get("acces") in ACCES else "cles"  # les visas d'avant le 24 décembre entraient librement

    def porte(v):
        """Où en est la porte pour ce visa : ouverte, fermee (à sonner), attente, non (pas maintenant), absent."""
        if acces_de(v) == "cles" or (v.get("porte_fin") or "") > _iso(_now()):
            return "ouverte"
        s = v.get("sonne") or ""
        if s and v.get("rep") == "non" and s > _iso(_now() - 2 * SONNE_ATTENTE):
            return "non"
        if s and not v.get("rep"):
            return "attente" if s > _iso(_now() - SONNE_ATTENTE) else "absent"
        return "fermee"

    def exiger_entree(v):
        if porte(v) != "ouverte":
            raise HTTPException(423, "Il faut sonner")

    async def sonner(v):
        p = porte(v)
        if p in ("ouverte", "attente"):
            return p
        if p == "non" and (v.get("sonne") or "") > _iso(_now() - timedelta(minutes=2)):
            raise HTTPException(429, "Laisse passer deux minutes avant de sonner encore")
        await db.visas.update_one({"id": v["id"]}, {"$set": {"sonne": _iso(_now()), "rep": None, "porte_fin": None}})
        await journal(v, "a sonné", timedelta(minutes=10))
        r.nx["avise_hote"](f"{v.get('user_name')} sonne à ta porte", "", "/atelier", "sonne-" + v["id"])
        from salle import salle_ici
        salle_ici().dire("sonne", {"id": v["id"], "nom": v.get("user_name")}, v["id"], "", ["hote"])
        return "attente"

    async def oeuvre_de(oid, niveau):
        """L'œuvre d'un visa « une seule œuvre » : une création de l'Atelier, choisie par l'hôte. On la lit, ou on y laisse un mot."""
        if not oid:
            return None
        if oid.startswith("mq:"):
            m = await db.maquettes.find_one({"id": oid[3:]}, {"_id": 0, "titre": 1})
            if not m:
                raise HTTPException(404, "Cette maquette n'existe plus")
            if _rang(niveau) > _rang("notes"):
                raise HTTPException(422, "Pour une seule œuvre : l'écouter, ou y laisser un mot")
            return {"id": oid, "titre": (m.get("titre") or "Sans titre")[:160]}
        i = await db.atelier_items.find_one({"id": oid, "fields.template": {"$ne": True}, "fields.vision": {"$exists": False}}, {"_id": 0, "id": 1, "title": 1})
        if not i:
            raise HTTPException(404, "Cette création n'est plus dans ton Atelier")
        if _rang(niveau) > _rang("notes"):
            raise HTTPException(422, "Pour une seule œuvre : la lire, ou y laisser un mot")
        return {"id": i["id"], "titre": (i.get("title") or "Sans titre")[:160]}

    async def lire_oeuvre(oid):
        """Le contenu de cette œuvre, nettoyé comme en bêta-lecture (liste blanche de balises)."""
        from beta import strict_html
        if oid.startswith("mq:"):
            m = await db.maquettes.find_one({"id": oid[3:]}, {"_id": 0, "titre": 1, "maj": 1})
            if not m:
                raise HTTPException(404, "Cette maquette n'existe plus")
            return {"id": oid, "titre": m.get("titre") or "Sans titre", "maj": m.get("maj"), "maquette": True, "parties": []}
        i = await db.atelier_items.find_one({"id": oid}, {"_id": 0})
        if not i:
            raise HTTPException(404, "Cette création n'est plus dans l'Atelier")
        M = (i.get("fields") or {}).get("manuscrit"); parties = []
        if M:
            ids = [n.get("id") for n in M.get("plan") or [] if n.get("type") == "scene"]
            S = {x["id"]: x async for x in db.atelier_items.find({"id": {"$in": ids}}, {"_id": 0, "id": 1, "content": 1})}
            for n in M.get("plan") or []:
                if n.get("type") == "chapter":
                    parties.append({"titre": _plain(n.get("title"), 200), "html": ""})
                elif n.get("type") == "scene":
                    if not parties:
                        parties.append({"titre": "", "html": ""})
                    parties[-1]["html"] += strict_html((S.get(n.get("id")) or {}).get("content", ""))
        else:
            parties = [{"titre": "", "html": strict_html(i.get("content", ""))}]
        return {"id": oid, "titre": (i.get("title") or "Sans titre")[:160], "maj": i.get("updated_at") or i.get("created_at"), "parties": parties}

    def etat(v):
        """Le visa tel qu'on l'affiche : actif, expiré, en attente, refusé ou retiré."""
        s = v.get("statut")
        if s == "actif" and v.get("fin") and v["fin"] <= _iso(_now()):
            s = "expire"
        return {k: v.get(k) for k in ("id", "user_id", "user_name", "niveau", "duree", "origine", "message", "cree", "debut", "fin")} | {"statut": s, "acces": acces_de(v), "oeuvre": v.get("oeuvre") or None}

    async def visa_actif(u):
        if await hote(u):
            return None
        now = _iso(_now())
        async for v in db.visas.find({"user_id": u["id"], "statut": "actif"}, {"_id": 0}):
            if not v.get("fin") or v["fin"] > now:
                return v
        return None

    async def exiger(u, niveau):
        if u.get("cle"):
            v = await visa_de_cle(u["cle"])  # délivré par l'hôte lui-même : il marche même guichet fermé
        else:
            v = await visa_actif(u)
            if not v or v.get("origine") != "invitation":
                await exiger_porte()  # une invitation vient de l'hôte lui-même : elle vaut même guichet fermé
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
    async def ouvert(station: str = ""):
        """Le guichet n'existe que si l'hôte a installé l'artefact Voyage (rien d'autre ne sort de la configuration)."""
        with _Chez(await visee(station)):
            c = await cfg()
            return {"ouvert": bool(c.get("essai_ouvert")), "arrivee": c.get("arrivee") if c.get("arrivee") in ARRIVEES else "futuriste"}

    async def exiger_pas_bloque(u):
        if any(b.get("user_id") == u["id"] for b in (await cfg()).get("bloques", [])):
            raise HTTPException(403, "Cette Station ne prend pas de demande de ta part")

    @r.post("/voyage/demande")
    async def demande(body: DemandeIn, station: str = "", u=Depends(get_current_user)):
        with _Chez(await visee(station)):
            return await _demande(body, u)

    async def _demande(body, u):
        await exiger_createur(u); await exiger_porte(); _valide(body.niveau, body.duree)
        if await hote(u):
            raise HTTPException(400, "C'est ta propre Station")
        await exiger_pas_bloque(u)
        if await db.visas.find_one({"user_id": u["id"], "statut": "demande"}):
            raise HTTPException(409, "Une demande attend déjà une réponse")
        v = {"id": uuid.uuid4().hex, "user_id": u["id"], "user_name": (u.get("name") or "Artiste")[:60], "niveau": body.niveau,
             "duree": body.duree, "origine": "demande", "message": body.message.strip(), "statut": "demande", "cree": _iso(_now()), "debut": None, "fin": None}
        await db.visas.insert_one(dict(v))
        r.nx["avise_hote"](f"{v['user_name']} voudrait venir dans ton Atelier", v["message"], "/atelier?etape=voyage/visiteurs", "visa-" + v["id"])
        return etat(v)

    @r.post("/voyage/prolonger")
    async def prolonger(body: DemandeIn, station: str = "", u=Depends(get_current_user)):
        with _Chez(await visee(station)):
            return await _prolonger(body, u)

    async def _prolonger(body, u):
        """Un visa qui expire bientôt (moins de 48 heures) ou vient d'expirer : on redemande, au même niveau par défaut."""
        await exiger_createur(u); await exiger_porte(); _valide(body.niveau, body.duree); await exiger_pas_bloque(u)
        if await db.visas.find_one({"user_id": u["id"], "statut": "demande"}):
            raise HTTPException(409, "Une demande attend déjà une réponse")
        der = await db.visas.find_one({"user_id": u["id"], "statut": "actif"}, {"_id": 0}, sort=[("cree", -1)])
        if not der or not der.get("fin") or der["fin"] > _iso(_now() + timedelta(hours=48)):
            raise HTTPException(409, "Ton visa n'arrive pas encore à expiration")
        v = {"id": uuid.uuid4().hex, "user_id": u["id"], "user_name": (u.get("name") or "Artiste")[:60], "niveau": body.niveau, "duree": body.duree,
             "origine": "prolongation", "message": body.message.strip(), "statut": "demande", "cree": _iso(_now()), "debut": None, "fin": None}
        await db.visas.insert_one(dict(v))
        r.nx["avise_hote"](f"{v['user_name']} voudrait revenir dans ton Atelier", v["message"], "/atelier?etape=voyage/visiteurs", "visa-" + v["id"])
        return etat(v)

    @r.get("/voyage/moi")
    async def moi(station: str = "", u=Depends(get_current_user)):
        with _Chez(await visee(station)):
            L = [etat(v) async for v in db.visas.find({"user_id": u["id"]}, {"_id": 0}).sort("cree", -1).limit(20)]
            return {"visas": L, "actif": next((v for v in L if v["statut"] == "actif"), None)}

    @r.post("/voyage/annuler")
    async def annuler(station: str = "", u=Depends(get_current_user)):
        """Le voyageur retire sa demande en attente."""
        with _Chez(await visee(station)):
            await db.visas.update_many({"user_id": u["id"], "statut": "demande"}, {"$set": {"statut": "annule"}})
            return {"ok": True}

    # ---------- le passeport : commun à toute la plateforme ----------
    @r.get("/voyage/passeport")
    async def passeport(u=Depends(get_current_user)):
        """Le passeport du compte : sa matière, sa photo, sa couverture, son numéro, et les sceaux (les visas reçus, partout)."""
        await exiger_createur(u)
        p = await db.passeports.find_one({"user_id": u["id"]}, {"_id": 0}) or {}
        brute = getattr(db, "brute", db)
        V = [x async for x in brute.visas.find({"user_id": u["id"]}, {"_id": 0}).sort("cree", -1).limit(300)]
        noms = {s["slug"]: s async for s in db.stations.find({}, {"_id": 0, "slug": 1, "nom": 1, "artiste": 1, "couleurs": 1, "embleme": 1})}
        visas, sceaux = {}, []
        for v in V:
            st = v.get("station") or DEFAULT_STATION
            e = etat(v) | {"station": st}
            visas.setdefault(st, e)  # le plus récent par Station
            if v.get("debut"):
                sceaux.append({"station": st, "niveau": v["niveau"], "debut": v["debut"], "nom": (noms.get(st) or {}).get("nom") or st, "embleme": (noms.get(st) or {}).get("embleme") or st[:1].upper()})
        sceaux.sort(key=lambda x: x["debut"])
        return {"numero": n_passeport(u["id"]), "nom": (u.get("name") or "Voyageur")[:60], "matiere": p.get("matiere") or "lames", "suivies": p.get("suivies") or [],
                "photo": p.get("photo") or "", "couverture": p.get("couverture") or "", "visas": visas, "sceaux": sceaux[-120:]}

    @r.put("/voyage/passeport")
    async def passeport_regler(body: PasseportIn, u=Depends(get_current_user)):
        await exiger_createur(u)
        upd = {}
        if body.matiere is not None:
            if body.matiere not in MATIERES:
                raise HTTPException(422, "Matière inconnue")
            upd["matiere"] = body.matiere
        if body.suivies is not None:
            upd["suivies"] = list(dict.fromkeys(x for x in body.suivies if SLUG_STATION.match(str(x))))[:200]
        if body.photo is not None:
            upd["photo"] = _image(body.photo, 400) if body.photo else ""
        if body.couverture is not None:
            upd["couverture"] = _image(body.couverture, 640) if body.couverture else ""
        if upd:
            await db.passeports.update_one({"user_id": u["id"]}, {"$set": {"user_id": u["id"], **upd, "maj": _iso(_now())}}, upsert=True)
        return {"ok": True}

    @r.get("/voyage/destinations")
    async def destinations(u=Depends(get_current_user)):
        """Les départs : les Stations du registre, si leur guichet est ouvert, et l'animation d'arrivée de chacune."""
        await exiger_createur(u)
        brute = getattr(db, "brute", db)
        C = {c.get("station") or DEFAULT_STATION: c async for c in brute.voyage_cfg.find({"id": "cfg"}, {"_id": 0, "station": 1, "essai_ouvert": 1, "arrivee": 1, "porte": 1})}
        ici = STATION.get(); out = []
        async for s in db.stations.find({"ouverte": True}, {"_id": 0, "slug": 1, "nom": 1, "artiste": 1, "theme": 1, "couleurs": 1, "embleme": 1, "accroche": 1, "genres": 1, "essai": 1, "proprietaires": 1, "banniere": 1}).sort("nom", 1).limit(200):
            c = C.get(s["slug"]) or {}; P = s.pop("proprietaires", None) or []
            chez_toi = u["id"] in P or (s["slug"] == DEFAULT_STATION and bool(u.get("plateforme")))  # les propriétaires ne sortent jamais
            out.append(s | {"guichet": bool(c.get("essai_ouvert")), "arrivee": c.get("arrivee") if c.get("arrivee") in ARRIVEES else "futuriste", "deco": deco(c), "ici": s["slug"] == ici, "chez_toi": chez_toi, "adresse": adresse_de(s["slug"])})
        return out

    @r.get("/voyage/atelier")
    async def atelier(station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            return await _atelier(u)

    async def _atelier(u):
        return await contenu(await exiger(u, "regard"))

    async def contenu(v):
        exiger_entree(v); M = await masques(); rang = _rang(v["niveau"])
        if v.get("oeuvre"):
            await journal(v, "a ouvert « " + v["oeuvre"]["titre"][:100] + " »", JOURNAL_PAUSE)
            return {"niveau": v["niveau"], "fin": v.get("fin"), "univers": [], "fiches": [], "oeuvre": await lire_oeuvre(v["oeuvre"]["id"])}
        await journal(v, "a ouvert ton Atelier", JOURNAL_PAUSE)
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
    async def note(body: NoteIn, station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            return await _note(body, u)

    async def _note(body, u):
        return await poser_note(body, await exiger(u, "notes"))

    def habit(body):
        return {"style": body.style if body.style in MOTS else "postit", "teinte": body.teinte, "taille": body.taille if body.taille in ("s", "m", "l") else "m", "dessin": _image(body.dessin, 640) if body.dessin else ""}

    async def poser_note(body, v):
        """Un mot se laisse même quand l'hôte est absent : pas besoin qu'il ouvre."""
        n = {"id": uuid.uuid4().hex, "visa_id": v["id"], "user_id": v["user_id"], "user_name": v.get("user_name"), "texte": body.texte.strip(), "cible": body.cible, "cree": _iso(_now()), "lu": False,
             **habit(body)}
        if await db.voyage_notes.count_documents({"user_id": v["user_id"], "cree": {"$gt": _iso(_now() - timedelta(hours=1))}}) >= 20:
            raise HTTPException(429, "Beaucoup de notes d'un coup : reviens dans un moment")
        await db.voyage_notes.insert_one(dict(n)); await journal(v, "t'a laissé un mot")
        r.nx["avise_hote"](f"{n['user_name']} t'a laissé un mot", n["texte"], "/atelier", "mot-" + v["id"])
        from salle import salle_ici
        salle_ici().dire("mot", {"nom": n["user_name"]}, v["id"], "", ["hote"])
        return n

    @r.get("/voyage/commun")
    async def commun(station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            if not await hote(u):
                exiger_entree(await exiger(u, "ensemble"))
            return [x async for x in db.voyage_commun.find({}, {"_id": 0}).sort("maj", -1).limit(200)]

    @r.post("/voyage/commun")
    async def commun_ecrire(body: CommunIn, station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            return await _commun_ecrire(body, u)

    async def _commun_ecrire(body, u):
        if not await hote(u):
            v = await exiger(u, "ensemble"); exiger_entree(v)
            await journal(v, "a écrit sur la table commune : " + body.titre.strip()); u = {**u, "name": v.get("user_name")}
        c = {"id": uuid.uuid4().hex, "titre": body.titre.strip(), "texte": body.texte, "auteur": (u.get("name") or "Artiste")[:60], "maj": _iso(_now())}
        await db.voyage_commun.insert_one(dict(c))
        return c

    @r.put("/voyage/commun/{cid}")
    async def commun_modif(cid: str, body: CommunIn, station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            return await _commun_modif(cid, body, u)

    async def _commun_modif(cid, body, u):
        if not await hote(u):
            v = await exiger(u, "ensemble"); exiger_entree(v); u = {**u, "name": v.get("user_name")}
        res = await db.voyage_commun.update_one({"id": cid}, {"$set": {"titre": body.titre.strip(), "texte": body.texte, "auteur": (u.get("name") or "Artiste")[:60], "maj": _iso(_now())}})
        if not res.matched_count:
            raise HTTPException(404, "Page introuvable")
        return {"ok": True}

    # ---------- l'affiche de la Station au registre (ce que voient les voyageurs) et ses Stations amies ----------
    PUBLIC = {"_id": 0, "slug": 1, "nom": 1, "artiste": 1, "couleurs": 1, "embleme": 1, "accroche": 1, "genres": 1, "banniere": 1}

    @r.get("/voyage/ma-station")
    async def ma_station(_a=Depends(require_admin)):
        f = await db.stations.find_one({"slug": STATION.get()}, {**PUBLIC, "amies": 1})
        return (f or {"slug": STATION.get()}) | {"inscrite": bool(f)}

    @r.put("/voyage/ma-station")
    async def ma_station_regler(body: MaStationIn, _a=Depends(require_admin)):
        st = STATION.get()
        if not await db.stations.find_one({"slug": st}, {"_id": 1}):
            raise HTTPException(409, "Ta Station n'est pas encore inscrite au registre")
        upd = {}
        if body.accroche is not None:
            upd["accroche"] = TAG.sub("", body.accroche).strip()[:160]
        if body.genres is not None:
            upd["genres"] = [TAG.sub("", g).strip()[:30] for g in body.genres if g.strip()][:6]
        if body.amies is not None:
            A = []
            for x in body.amies:
                x = str(x).strip().lower()
                if x != st and SLUG_STATION.match(x) and x not in A and await db.stations.find_one({"slug": x, "ouverte": True}, {"_id": 1}):
                    A.append(x)
            upd["amies"] = A[:3]
        if upd:
            await db.stations.update_one({"slug": st}, {"$set": upd})
        return await ma_station()

    @r.put("/voyage/ma-station/banniere")
    async def ma_banniere(body: BanniereIn, _a=Depends(require_admin)):
        st = STATION.get()
        if not await db.stations.find_one({"slug": st}, {"_id": 1}):
            raise HTTPException(409, "Ta Station n'est pas encore inscrite au registre")
        if not body.image:
            await db.bannieres.delete_one({"slug": st}); await db.stations.update_one({"slug": st}, {"$unset": {"banniere": ""}})
            return {"banniere": None}
        jpg = _image(body.image, 1600, brut=True); v = hashlib.sha256(jpg).hexdigest()[:12]
        await db.bannieres.update_one({"slug": st}, {"$set": {"slug": st, "jpg": jpg, "v": v}}, upsert=True)
        await db.stations.update_one({"slug": st}, {"$set": {"banniere": v}})
        return {"banniere": v}

    # ---------- ma porte : ce qu'on voit en arrivant devant mon Atelier ----------
    def deco(c):
        p = (c or {}).get("porte")
        return {k: p.get(k) for k in ("forme", "lumiere", "plaque", "signe", "mot", "decor", "x", "y", "img", "logo")} if isinstance(p, dict) else None

    @r.get("/voyage/ma-porte")
    async def ma_porte_lire(_a=Depends(require_admin)):
        return {"station": await station_ici()}

    @r.put("/voyage/ma-porte")
    async def ma_porte_regler(body: MaPorteIn, _a=Depends(require_admin)):
        if body.forme not in FORMES or body.plaque not in ("signe", "image", "rien") or (body.decor and not re.fullmatch(r"[a-z0-9][a-z0-9_-]{0,59}", body.decor)):
            raise HTTPException(422, "Porte inconnue")
        avant = (await cfg()).get("porte") or {}
        p = {"forme": body.forme, "lumiere": body.lumiere, "plaque": body.plaque, "signe": _plain(body.signe, 3), "mot": _plain(body.mot, 90), "decor": body.decor, "x": body.x, "y": body.y, "img": avant.get("img") or "", "logo": avant.get("logo") or ""}
        for champ, cle, cote in (("image", "img", 1920), ("logo", "logo", 480)):
            v = getattr(body, champ)
            if v is None:
                continue
            if v:
                o = _image(v, cote, brut=True, alpha=champ == "logo"); p[cle] = hashlib.sha256(o).hexdigest()[:12]
                await db.portes.update_one({"id": cle}, {"$set": {"id": cle, "o": o}}, upsert=True)
            else:
                p[cle] = ""; await db.portes.delete_one({"id": cle})
        await db.voyage_cfg.update_one({"id": "cfg"}, {"$set": {"id": "cfg", "porte": p}}, upsert=True)
        return {"station": await station_ici()}

    @r.get("/voyage/porte-image/{slug}/{quoi}")
    async def porte_image(slug: str, quoi: str):
        """L'image d'une porte, ou sa plaque : réécrites à l'envoi, rien d'autre ne sort."""
        if quoi not in ("img", "logo"):
            raise HTTPException(404, "Pas d'image")
        with _Chez(await visee(slug)):
            d = await db.portes.find_one({"id": quoi}, {"_id": 0, "o": 1})
        if not d:
            raise HTTPException(404, "Pas d'image")
        return Response(content=bytes(d["o"]), media_type="image/webp" if quoi == "logo" else "image/jpeg", headers={"Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff"})

    @r.get("/voyage/banniere/{slug}")
    async def banniere(slug: str):
        """La bannière d'une Station (publique : c'est son affiche). Réécrite en JPEG à l'envoi, rien d'autre ne sort."""
        if not SLUG_STATION.match(slug):
            raise HTTPException(404, "Pas de bannière")
        b = await db.bannieres.find_one({"slug": slug}, {"_id": 0, "jpg": 1})
        if not b:
            raise HTTPException(404, "Pas de bannière")
        return Response(content=bytes(b["jpg"]), media_type="image/jpeg", headers={"Cache-Control": "public, max-age=86400", "X-Content-Type-Options": "nosniff"})

    @r.get("/voyage/amies")
    async def amies():
        """Les Stations amies de celle-ci (choisies par son artiste) : le chemin des lecteurs d'une Station à l'autre."""
        f = await db.stations.find_one({"slug": STATION.get()}, {"_id": 0, "amies": 1}) or {}
        out = []
        for x in (f.get("amies") or [])[:3]:
            s = await db.stations.find_one({"slug": x, "ouverte": True}, PUBLIC)
            if s:
                out.append(s | {"adresse": adresse_de(x)})
        return out

    # ---------- le billet : la carte d'embarquement qui ouvre la vraie Station, à sa propre adresse, sans se reconnecter ----------
    @r.post("/voyage/billet")
    async def billet(body: BilletIn, u=Depends(get_current_user)):
        await exiger_createur(u)
        st = body.station.strip().lower()
        if not SLUG_STATION.match(st) or (st != DEFAULT_STATION and not await db.stations.find_one({"slug": st, "ouverte": True}, {"_id": 1})):
            raise HTTPException(404, "Station inconnue")
        jti = uuid.uuid4().hex; fin = _now() + BILLET_DUREE
        await db.billets.insert_one({"jti": jti, "user_id": u["id"], "station": st, "fin": _iso(fin), "utilise": False})
        jeton = _jwt.encode({"sub": u["id"], "aud": "billet:" + st, "jti": jti, "exp": int(fin.timestamp())}, CLE_BILLET, algorithm="HS256")
        return {"billet": jeton, "adresse": adresse_de(st), "url": f"{adresse_de(st)}?billet={jeton}"}

    @r.post("/voyage/billet/echange")
    async def echange(body: EchangeIn):
        """À l'arrivée : le billet (une seule fois, deux minutes, pour cette Station seulement) devient une session ici."""
        st = STATION.get()
        try:
            p = _jwt.decode(body.billet, CLE_BILLET, algorithms=["HS256"], audience="billet:" + st)
        except Exception:
            raise HTTPException(401, "Billet refusé")
        b = await db.billets.find_one_and_update({"jti": p.get("jti"), "station": st, "utilise": False, "fin": {"$gt": _iso(_now())}}, {"$set": {"utilise": True}})
        if not b or b.get("user_id") != p.get("sub"):
            raise HTTPException(401, "Billet déjà utilisé ou expiré")
        cible = await db.users.find_one({"id": p["sub"]}, {"_id": 0, "id": 1, "email": 1})
        if not cible or mint is None:
            raise HTTPException(401, "Billet refusé")
        return {"token": mint(cible["id"], cible.get("email") or "")}

    # ---------- le titre de séjour (sans compte) et la porte ----------
    async def station_ici():
        f = await db.stations.find_one({"slug": STATION.get()}, {**PUBLIC}) or {}
        if not f.get("nom"):
            st = await db.settings.find_one({"id": "main"}, {"_id": 0, "name": 1}) or {}
            f = {"slug": STATION.get(), "nom": st.get("name") or "Station", "artiste": "", "couleurs": [], "embleme": "", **f}
        c = await cfg()
        return f | {"arrivee": c.get("arrivee") if c.get("arrivee") in ARRIVEES else "futuriste", "deco": deco(c)}

    @r.get("/voyage/porte")
    async def ma_porte(station: str = "", ou: str = "", u=Depends(voyageur)):
        """Mon visa ici, la Station qui me reçoit et où en est la porte de l'Atelier. « ou=station » : je me promène dans la Station
        (ouverte à tous) ; l'hôte sait alors que je suis là, et peut m'inviter à entrer."""
        with _Chez(await visee(station)):
            v = await exiger(u, "regard"); S = _salle()
            if ou == "station":
                neuf = time.monotonic() - S.dehors.get(v["id"], (0, ""))[0] > DEHORS
                S.dehors[v["id"]] = (time.monotonic(), v.get("user_name") or "Invité")
                if neuf:
                    S.dire("dehors", {"id": v["id"], "nom": v.get("user_name") or "Invité"}, v["id"], "", ["hote"])
            mots = [{k: n.get(k) for k in ("id", "texte", "style", "teinte", "taille", "cree", "merci")} | {"pris": bool(n.get("pose") or n.get("lu")), "a_dessin": bool(n.get("dessin"))}
                    async for n in db.voyage_notes.find({"visa_id": v["id"]}, {"_id": 0}).sort("cree", -1).limit(8)]
            return {"visa": etat(v) | {"vu": bool(v.get("vu"))}, "porte": porte(v), "station": await station_ici(), "hote_la": "hote" in S.presents, "mots": mots,
                    "appel": v.get("appel") if (v.get("appel") or "") > _iso(_now() - APPEL) and porte(v) == "ouverte" else ""}

    @r.post("/voyage/tampon")
    async def tampon(u=Depends(voyageur)):
        """Le tampon a été vu : il ne se rejouera plus, sur aucun appareil."""
        v = await exiger(u, "regard")
        if not v.get("vu"):
            await db.visas.update_one({"id": v["id"]}, {"$set": {"vu": _iso(_now())}}); await journal(v, "a fait tamponner son visa")
        return {"ok": True}

    @r.post("/voyage/sonner")
    async def sonnette(station: str = "", u=Depends(voyageur)):
        with _Chez(await visee(station)):
            return {"porte": await sonner(await exiger(u, "regard"))}

    @r.get("/admin/voyage-porte")
    async def qui_sonne(_a=Depends(require_admin)):
        """Qui sonne en ce moment, et s'il y a seulement quelqu'un qui pourrait sonner (sinon la page espace ses questions)."""
        n = 0; L = []
        async for v in db.visas.find({"statut": "actif", "acces": "sonne", "demande": {"$exists": False}}, {"_id": 0}).limit(300):
            if v.get("fin") and v["fin"] <= _iso(_now()):
                continue
            n += 1
            if porte(v) == "attente":
                L.append({"id": v["id"], "nom": v.get("user_name"), "sonne": v.get("sonne"), "oeuvre": (v.get("oeuvre") or {}).get("titre")})
        actifs = await db.visas.count_documents({"statut": "actif", "demande": {"$exists": False}, "$or": [{"fin": None}, {"fin": {"$gt": _iso(_now())}}]})
        S = _salle(); t = time.monotonic()
        dehors = [{"id": k, "nom": nom} for k, (vu, nom) in S.dehors.items() if t - vu < DEHORS and k not in S.presents]
        return {"n": n, "actifs": actifs, "sonnent": L, "dehors": dehors[:20]}

    @r.post("/admin/voyage/{vid}/appeler")
    async def appeler(vid: str, _a=Depends(require_admin)):
        """Quelqu'un se promène dans la Station : l'hôte lui ouvre son Atelier sans attendre qu'il sonne."""
        v = await un(vid)
        if v["statut"] != "actif" or (v.get("fin") and v["fin"] <= _iso(_now())):
            raise HTTPException(409, "Ce visa n'est plus en cours")
        await db.visas.update_one({"id": vid}, {"$set": {"rep": "oui", "appel": _iso(_now()), "porte_fin": _iso(_now() + PORTE_OUVERTE)}})
        r.nx["avise_visiteur"](v, "t'ouvre sa porte", "", "/atelier?etape=voyage", "porte-" + vid)
        return {"ok": True}

    @r.get("/admin/voyage-passages")
    async def passages(_a=Depends(require_admin)):
        """Ce qui s'est passé pendant ton absence, personne par personne."""
        G = {}
        async for j in db.voyage_journal.find({"vu": False}, {"_id": 0}).sort("cree", -1).limit(120):
            g = G.setdefault(j["visa_id"], {"id": j["visa_id"], "nom": "", "cree": j["cree"], "faits": []})
            if j["t"] not in g["faits"] and len(g["faits"]) < 5:
                g["faits"].append(j["t"])
        async for v in db.visas.find({"id": {"$in": list(G)}}, {"_id": 0, "id": 1, "user_name": 1, "statut": 1}):
            G[v["id"]] |= {"nom": v.get("user_name") or "Invité", "actif": v.get("statut") == "actif"}
        return [g for g in G.values() if g["nom"]][:12]

    @r.post("/admin/voyage-passages/vu")
    async def passages_vus(_a=Depends(require_admin)):
        await db.voyage_journal.update_many({"vu": False}, {"$set": {"vu": True}}); return {"ok": True}

    @r.post("/admin/voyage/{vid}/porte")
    async def ouvrir_porte(vid: str, body: PorteIn, _a=Depends(require_admin)):
        v = await un(vid)
        if v["statut"] != "actif":
            raise HTTPException(409, "Ce visa n'est plus en cours")
        await db.visas.update_one({"id": vid}, {"$set": {"rep": "oui" if body.ouvrir else "non", "porte_fin": _iso(_now() + PORTE_OUVERTE) if body.ouvrir else None}})
        if body.ouvrir:
            await journal(v, "est entré : tu lui as ouvert", timedelta(minutes=5))
        return {"ok": True}

    @r.post("/admin/voyage-lien")
    async def titre_de_sejour(body: LienIn, _a=Depends(require_admin)):
        _valide(body.niveau, body.duree)
        if body.acces not in ACCES:
            raise HTTPException(422, "Entrée inconnue")
        nom = _plain(body.prenom, 60)
        if not nom:
            raise HTTPException(422, "Écris son prénom")
        if await db.visas.count_documents({"origine": "lien", "statut": "actif", "demande": {"$exists": False}}) >= MAX_LIENS:
            raise HTTPException(409, "Beaucoup de visas par lien sont ouverts : retires-en avant d'en délivrer")
        i = uuid.uuid4().hex
        v = {"id": i, "user_id": "lien:" + i, "user_name": nom, "niveau": body.niveau, "duree": body.duree, "acces": body.acces, "oeuvre": await oeuvre_de(body.oeuvre, body.niveau),
             "lien": secrets.token_hex(6), "origine": "lien", "message": body.message.strip(), "statut": "actif", "cree": _iso(_now()), **ouvrir(body.duree)}
        await db.visas.insert_one(dict(v))
        return etat(v) | {"cle": cle_de(v)}

    @r.post("/admin/voyage/{vid}/refaire-lien")
    async def refaire(vid: str, _a=Depends(require_admin)):
        """Un lien perdu ou parti trop loin : un nouveau, et l'ancien s'éteint."""
        v = await un(vid)
        if v.get("origine") != "lien" or v["statut"] != "actif":
            raise HTTPException(409, "Ce visa n'a pas de lien")
        await db.visas.update_one({"id": vid}, {"$set": {"lien": secrets.token_hex(6)}})
        return {"cle": cle_de(await un(vid))}

    # ---------- côté hôte (l'artiste de la Station) ----------
    @r.get("/admin/voyage")
    async def tableau(_a=Depends(require_admin)):
        V = [etat(v) | {"porte": porte(v), "cle": cle_de(v) if v.get("origine") == "lien" and v.get("statut") == "actif" else ""} async for v in db.visas.find({"demande": {"$exists": False}}, {"_id": 0}).sort("cree", -1).limit(300)]
        N = [n async for n in db.voyage_notes.find({"moi": {"$ne": True}}, {"_id": 0}).sort("cree", -1).limit(200)]
        C = [c async for c in db.voyage_commun.find({}, {"_id": 0}).sort("maj", -1).limit(200)]
        U = [x async for x in db.atelier_universes.find({}, {"_id": 0, "id": 1, "name": 1, "color": 1})]
        J = [j async for j in db.voyage_journal.find({}, {"_id": 0}).sort("cree", -1).limit(400)]
        c = await cfg()
        return {"visas": V, "notes": N, "commun": C, "masques": await masques(), "univers": U, "essai_ouvert": bool(c.get("essai_ouvert")),
                "journal": J, "bloques": c.get("bloques", []), "arrivee": c.get("arrivee") if c.get("arrivee") in ARRIVEES else "futuriste"}

    @r.post("/admin/voyage/{vid}/bloquer")
    async def bloquer(vid: str, _a=Depends(require_admin)):
        """Retire tout visa de cet artiste ici, et ses demandes ne t'arrivent plus."""
        v = await un(vid)
        await db.visas.update_many({"user_id": v["user_id"], "statut": {"$in": ["actif", "demande"]}}, {"$set": {"statut": "revoque"}})
        B = [b for b in (await cfg()).get("bloques", []) if b.get("user_id") != v["user_id"]] + [{"user_id": v["user_id"], "user_name": v.get("user_name") or "Artiste", "depuis": _iso(_now())}]
        await db.voyage_cfg.update_one({"id": "cfg"}, {"$set": {"id": "cfg", "bloques": B[-500:]}}, upsert=True)
        return {"ok": True}

    @r.delete("/admin/voyage-bloques/{uid}")
    async def debloquer(uid: str, _a=Depends(require_admin)):
        B = [b for b in (await cfg()).get("bloques", []) if b.get("user_id") != uid]
        await db.voyage_cfg.update_one({"id": "cfg"}, {"$set": {"id": "cfg", "bloques": B}}, upsert=True)
        return {"ok": True}

    @r.put("/admin/voyage-arrivee")
    async def arrivee(body: StyleIn, _a=Depends(require_admin)):
        """L'animation que voient les voyageurs en arrivant chez toi."""
        if body.style not in ARRIVEES:
            raise HTTPException(422, "Animation inconnue")
        await db.voyage_cfg.update_one({"id": "cfg"}, {"$set": {"id": "cfg", "arrivee": body.style}}, upsert=True)
        return {"arrivee": body.style}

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
        if body.acces not in ACCES:
            raise HTTPException(422, "Entrée inconnue")
        oeuvre = await oeuvre_de(body.oeuvre, body.niveau)
        cible = await db.users.find_one({"email": body.email.strip().lower()}, {"_id": 0, "id": 1, "name": 1, "is_admin": 1})
        if not cible or await hote({**cible, "plateforme": bool(cible.get("is_admin"))}):
            raise HTTPException(404, "Aucun créateur à cette adresse")
        if not await createur({**cible, "plateforme": bool(cible.get("is_admin"))}):
            raise HTTPException(404, "Aucun créateur à cette adresse : il lui faut d'abord sa Station")
        await db.visas.update_many({"user_id": cible["id"], "statut": {"$in": ["actif", "demande"]}}, {"$set": {"statut": "revoque"}})
        v = {"id": uuid.uuid4().hex, "user_id": cible["id"], "user_name": (cible.get("name") or "Artiste")[:60], "niveau": body.niveau, "duree": body.duree,
             "acces": body.acces, "oeuvre": oeuvre, "origine": "invitation", "message": body.message.strip(), "statut": "actif", "cree": _iso(_now()), **ouvrir(body.duree)}
        await db.visas.insert_one(dict(v))
        r.nx["avise_visiteur"](v, "t'ouvre son Atelier", v["message"], "/atelier?etape=voyage", "visa-" + v["id"])
        return etat(v)

    @r.post("/admin/voyage/{vid}/accepter")
    async def accepter(vid: str, body: ReglageIn, _a=Depends(require_admin)):
        v = await un(vid)
        if v["statut"] != "demande":
            raise HTTPException(409, "Cette demande a déjà eu sa réponse")
        n = body.niveau or v["niveau"]; d = body.duree or v["duree"]; _valide(n, d)
        await db.visas.update_many({"user_id": v["user_id"], "statut": "actif"}, {"$set": {"statut": "revoque"}})
        a = body.acces if body.acces in ACCES else "sonne"
        await db.visas.update_one({"id": vid}, {"$set": {"statut": "actif", "niveau": n, "duree": d, "acces": a, **ouvrir(d)}})
        await journal(v, "a reçu son visa")
        w = await un(vid); r.nx["avise_visiteur"](w, "accepte ton visa", "", "/atelier?etape=voyage", "visa-" + vid)
        return etat(w)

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
        if v.get("oeuvre") and _rang(n) > _rang("notes"):
            raise HTTPException(422, "Pour une seule œuvre : la lire, ou y laisser un mot")
        upd = {"niveau": n}
        if body.acces in ACCES:
            upd["acces"] = body.acces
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

    @r.get("/voyage/note/{nid}")
    async def une_note(nid: str, _a=Depends(require_admin)):
        """Un mot posé sur le bureau (le widget le relit ici)."""
        n = await db.voyage_notes.find_one({"id": nid}, {"_id": 0})
        if not n:
            raise HTTPException(404, "Ce mot n'est plus là")
        return n

    @r.post("/admin/voyage-notes/prendre")
    async def prendre(_a=Depends(require_admin)):
        """Les mots pas encore collés sur le bureau : chacun n'est donné qu'une fois, à l'appareil qui le demande en premier."""
        L = []
        while len(L) < 12:
            n = await db.voyage_notes.find_one_and_update({"pose": {"$ne": True}, "lu": {"$ne": True}, "moi": {"$ne": True}}, {"$set": {"pose": True}}, projection={"_id": 0}, sort=[("cree", 1)])
            if not n:
                break
            L.append({**n, "dessin": "", "a_dessin": bool(n.get("dessin"))})
        return L

    @r.post("/admin/voyage-notes")
    async def pour_moi(body: NoteIn, a=Depends(require_admin)):
        """Un mot à soi, sur son propre bureau."""
        n = {"id": uuid.uuid4().hex, "visa_id": "", "user_id": a["id"], "user_name": "", "texte": body.texte.strip(), "cible": "", "cree": _iso(_now()), "lu": True, "pose": True, "moi": True, **habit(body)}
        await db.voyage_notes.insert_one(dict(n))
        return {**n, "dessin": "", "a_dessin": bool(n["dessin"])}

    @r.post("/admin/voyage-notes/{nid}/lu")
    async def lu(nid: str, _a=Depends(require_admin)):
        await db.voyage_notes.update_one({"id": nid}, {"$set": {"lu": True}})
        return {"ok": True}

    @r.post("/admin/voyage-notes/{nid}/merci")
    async def merci(nid: str, _a=Depends(require_admin)):
        """Un geste, sans rien écrire : celui qui a laissé le mot le voit chez toi et sur ta Station."""
        n = await db.voyage_notes.find_one({"id": nid, "moi": {"$ne": True}}, {"_id": 0, "merci": 1, "visa_id": 1})
        if not n:
            raise HTTPException(404, "Ce mot n'est plus là")
        if not n.get("merci"):
            await db.voyage_notes.update_one({"id": nid}, {"$set": {"merci": _iso(_now())}}); _salle().dire("merci", {"id": nid}, "hote", "", [n["visa_id"]])
        return {"ok": True}

    @r.delete("/admin/voyage-notes/{nid}")
    async def effacer(nid: str, _a=Depends(require_admin)):
        await db.voyage_notes.delete_one({"id": nid})
        return {"ok": True}

    # la salle (salle.py) partage la même porte : qui est chez lui, qui a un visa, qui est entré
    r.nx = {"compte": get_current_user, "adresse_de": adresse_de, "visa_de_cle": visa_de_cle, "voyageur": voyageur, "visee": visee, "chez": _Chez, "hote": hote, "exiger": exiger, "porte": porte, "exiger_entree": exiger_entree, "masques": masques, "image": _image, "pause": JOURNAL_PAUSE, "journal": journal, "rang": _rang, "cle_de": cle_de}
    return r
