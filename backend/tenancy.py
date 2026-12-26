# Héberger toutes les Stations sur une même plateforme : la Station courante et le cloisonnement des données.
#
# Chaque requête sait dans quelle Station elle se passe (par son adresse : brichel.stationexus.store, ou
# l'en-tête X-Station si on l'autorise en développement). La base est enveloppée : chaque collection propre
# à une Station ne voit que les documents de la Station courante (un champ « station » ajouté aux filtres,
# aux insertions et aux agrégations). Aucune route n'a à y penser, et aucune ne peut l'oublier.
# Les collections communes à toute la plateforme (les comptes, le registre, la défense…) restent partagées.
#
# La première Station (DEFAULT_STATION, « brichel ») garde ses identifiants fixes tels quels (ex. _id « main ») ;
# les autres Stations reçoivent des identifiants fixes préfixés (« ada-okonkwo:main »), pour ne jamais se croiser.
# La migration (migrer_station) pose le champ « station » sur les données existantes, sans rien effacer.
import os
import re
from contextvars import ContextVar

DEFAULT_STATION = os.environ.get("DEFAULT_STATION", "brichel")
DOMAINE = os.environ.get("STATION_DOMAINE", "stationexus.store")
STATION: ContextVar[str] = ContextVar("station", default=DEFAULT_STATION)
SLUG = re.compile(r"^[a-z0-9][a-z0-9-]{1,39}$")

# communes à toute la plateforme (un compte = un passeport ; la défense et le registre sont uniques)
GLOBALES = {
    "users", "deleted_accounts", "stations", "push_subscriptions",
    "defense_hits", "defense_blocks", "admin_devices", "admin_journal",
    "licences", "licences_preuves", "filigranes", "vision_docs", "vision_medias", "prives",
    "passeports",  # le passeport du Voyage : un par compte, valable partout
    "credits_vivants",  # qui est crédité où : le registre commun des crédits entre Stations
    "bannieres", "billets",  # l'affiche de chaque Station au registre ; les billets d'embarquement d'une Station à l'autre
    "legal_info", "tour_checklist",  # l'identité légale de la plateforme (une seule) ; la liste « À remplir » de la tour
    "problemes",  # « J'ai un problème » : une seule liste, lue dans la tour
    "eq_retours",  # ce qu'on nous dit à travers l'Équipe (anonyme, compté par jour)
    "yt_cache", "yt_compteur", "yt_etats",  # YouTube : réponses publiques gardées, recherches du jour, branchements en cours (jetons à usage unique)
    "revenus", "finances_config", "finances_alertes",  # les revenus de la plateforme (toutes Stations), ses réglages et ses alertes
}


# les mots pris par l'app (ses pages) : aucune Station ne peut porter ces noms, sinon son adresse stationexus.store/<nom> se confondrait
RESERVES = {
    "a-propos", "atelier", "beta", "carnet", "contact", "d", "essai", "etagere", "journal", "legal", "marketplace", "membres",
    "nouveautes", "oeuvre", "parametres", "partage", "partager", "payment", "planning", "resiliation", "retractation", "revenus",
    "salon", "shop", "soutien", "services", "travailler", "demande", "bibliotheque", "tour", "univers", "voyage", "api", "static", "portraits", "favicons", "modules", "equipe",
    "nexus-shop", "alexandrie", "cosmic-bunny", "marque", "admin", "aide", "connexion", "inscription", "compte", "www", "app", "s",
}


def station_de(host: str, entete: str = "", chemin: str = "") -> str:
    """La Station d'une requête : le sous-domaine (brichel.stationexus.store), sinon le chemin (stationexus.store/ada, dont l'app
    appelle /api/~ada), sinon l'en-tête de développement, sinon la première."""
    h = (host or "").split(":")[0].lower().strip()
    suffixe = "." + DOMAINE
    if h.endswith(suffixe):
        s = h[: -len(suffixe)]
        if s and s != "www" and SLUG.match(s):
            return s
    c = (chemin or "").lower().strip()
    if c and SLUG.match(c) and c not in RESERVES:
        return c
    e = (entete or "").lower().strip()
    if e and SLUG.match(e) and os.environ.get("STATION_ENTETE") == "1":
        return e
    return DEFAULT_STATION


def _ici(f=None):
    st = STATION.get(); f = dict(f or {})
    i = f.get("_id")
    if isinstance(i, str) and st != DEFAULT_STATION and not i.startswith(st + ":"):
        f["_id"] = f"{st}:{i}"
    f["station"] = st
    return f


def _doc(d):
    d = dict(d); st = STATION.get(); d["station"] = st
    i = d.get("_id")
    if isinstance(i, str) and st != DEFAULT_STATION and not i.startswith(st + ":"):
        d["_id"] = f"{st}:{i}"
    return d


class Cloison:
    """Une collection vue depuis la Station courante."""

    def __init__(self, col):
        self._c = col

    def __getattr__(self, k):
        return getattr(self._c, k)

    def find(self, filter=None, *a, **kw): return self._c.find(_ici(filter), *a, **kw)
    async def find_one(self, filter=None, *a, **kw): return await self._c.find_one(_ici(filter), *a, **kw)
    async def count_documents(self, filter=None, *a, **kw): return await self._c.count_documents(_ici(filter), *a, **kw)
    async def update_one(self, filter, *a, **kw): return await self._c.update_one(_ici(filter), *a, **kw)
    async def update_many(self, filter, *a, **kw): return await self._c.update_many(_ici(filter), *a, **kw)
    async def replace_one(self, filter, doc, *a, **kw): return await self._c.replace_one(_ici(filter), _doc(doc), *a, **kw)
    async def delete_one(self, filter, *a, **kw): return await self._c.delete_one(_ici(filter), *a, **kw)
    async def delete_many(self, filter, *a, **kw): return await self._c.delete_many(_ici(filter), *a, **kw)
    async def find_one_and_delete(self, filter, *a, **kw): return await self._c.find_one_and_delete(_ici(filter), *a, **kw)
    async def find_one_and_update(self, filter, *a, **kw): return await self._c.find_one_and_update(_ici(filter), *a, **kw)
    async def distinct(self, key, filter=None, *a, **kw): return await self._c.distinct(key, _ici(filter), *a, **kw)
    async def insert_many(self, docs, *a, **kw): return await self._c.insert_many([_doc(d) for d in docs], *a, **kw)

    async def insert_one(self, doc, *a, **kw):
        d = _doc(doc); res = await self._c.insert_one(d, *a, **kw)
        if isinstance(doc, dict) and "_id" in d:
            doc["_id"] = d["_id"]  # comme pymongo : l'identifiant posé revient sur le document d'origine
        return res

    def aggregate(self, pipeline, *a, **kw):
        return self._c.aggregate([{"$match": {"station": STATION.get()}}, *list(pipeline)], *a, **kw)


class BaseCloisonnee:
    """La base vue depuis la Station courante : les collections communes passent telles quelles."""

    def __init__(self, db):
        self._db = db

    def _col(self, nom):
        c = self._db[nom]
        return c if nom in GLOBALES or nom.startswith("system.") else Cloison(c)

    def __getattr__(self, nom):
        if nom.startswith("_") or nom in ("list_collection_names", "command", "client", "name", "drop_collection", "get_collection"):
            return getattr(self._db, nom)
        return self._col(nom)

    def __getitem__(self, nom):
        return self._col(nom)

    @property
    def brute(self):
        """La base sans cloison : seulement pour la migration et les tâches de la plateforme."""
        return self._db


async def migrer_station(db_brute, slug: str = DEFAULT_STATION) -> dict:
    """Pose le champ « station » sur les documents qui n'en ont pas (les données d'avant la plateforme). Ne supprime rien."""
    faits = {}
    for nom in await db_brute.list_collection_names():
        if nom in GLOBALES or nom.startswith("system."):
            continue
        r = await db_brute[nom].update_many({"station": {"$exists": False}}, {"$set": {"station": slug}})
        if r.modified_count:
            faits[nom] = r.modified_count
    return faits
