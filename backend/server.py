from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Form, BackgroundTasks, Header, Depends, Request
from fastapi.responses import Response, RedirectResponse, JSONResponse, HTMLResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import base64
import io
import logging
import re
import asyncio
import resend
from pathlib import Path
from pydantic import BaseModel, Field, field_validator, model_validator
from typing import List, Optional, Dict, Any
import uuid
from zoneinfo import ZoneInfo
import time
from datetime import datetime, timezone, timedelta
import jwt
import httpx
import stripe
import json
import secrets
import html as _html
from pwdlib import PasswordHash
from sentinelle import build_sentinel
from planches import build_planches  # noqa: E402
from remparts import build_remparts, sign_link, check_link, watermark_html
from tour import build_tour
import garde
import affiche_api  # l'affiche composée d'une œuvre
from legal_api import build_legal_router, check_birthdate, is_minor as _bd_is_minor
from pywebpush import webpush, WebPushException


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
from tenancy import BaseCloisonnee, STATION, DEFAULT_STATION, station_de, migrer_station  # noqa: E402
import finances as fin  # noqa: E402
db_brute = client[os.environ['DB_NAME']]
db = BaseCloisonnee(db_brute)  # chaque Station ne voit que ses données (tenancy.py) ; les comptes et le registre sont communs

# le plan complet de l'API (/docs, /openapi.json) ne se publie pas : il guiderait un attaquant route par route.
# En développement seulement : API_DOCS=1.
_docs = os.environ.get("API_DOCS") == "1"
app = FastAPI(title="Stationexus API", docs_url="/docs" if _docs else None, redoc_url="/redoc" if _docs else None, openapi_url="/openapi.json" if _docs else None)
api_router = APIRouter(prefix="/api")

MAX_AUDIO_BYTES = 12 * 1024 * 1024
MAX_VIDEO_BYTES = 200 * 1024 * 1024

# ---------------- Web Push (notifications OS/système) ----------------
VAPID_PRIVATE_KEY = os.environ.get('VAPID_PRIVATE_KEY', '')
VAPID_PUBLIC_KEY = os.environ.get('VAPID_PUBLIC_KEY', '')
VAPID_SUBJECT = os.environ.get('VAPID_SUBJECT', 'mailto:admin@stationexus.app')

# ---------------- Emergent Object Storage (video uploads) ----------------
OBJ_STORAGE_URL = "https://integrations.emergentagent.com/objstore/api/v1/storage"
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')
OBJ_APP_NAME = "stationexus"
_storage_key = None


async def _storage_init(force=False):
    global _storage_key
    if _storage_key and not force:
        return _storage_key
    async with httpx.AsyncClient(timeout=30) as hc:
        r = await hc.post(f"{OBJ_STORAGE_URL}/init", json={"emergent_key": EMERGENT_LLM_KEY})
        r.raise_for_status()
        _storage_key = r.json()["storage_key"]
    return _storage_key


async def _storage_put(path, data, content_type):
    if STATION.get() != DEFAULT_STATION:
        path = f"stations/{STATION.get()}/{path}"  # les fichiers de chaque Station dans son propre rayon
    key = await _storage_init()
    async with httpx.AsyncClient(timeout=600) as hc:
        r = await hc.put(f"{OBJ_STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": key, "Content-Type": content_type}, content=data)
        if r.status_code == 403:
            key = await _storage_init(force=True)
            r = await hc.put(f"{OBJ_STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": key, "Content-Type": content_type}, content=data)
        r.raise_for_status()
        return r.json()


async def _storage_get(path):
    key = await _storage_init()
    async with httpx.AsyncClient(timeout=120) as hc:
        r = await hc.get(f"{OBJ_STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": key})
        if r.status_code == 403:
            key = await _storage_init(force=True)
            r = await hc.get(f"{OBJ_STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": key})
        # 25 déc. : sur une Station hébergée, le fichier est rangé dans son rayon, mais plusieurs routes gardaient l'adresse d'avant :
        # ses images et ses fichiers ne s'affichaient jamais
        if r.status_code == 404 and STATION.get() != DEFAULT_STATION and not path.startswith("stations/"):
            r = await hc.get(f"{OBJ_STORAGE_URL}/objects/stations/{STATION.get()}/{path}", headers={"X-Storage-Key": key})
        r.raise_for_status()
        return r.content, r.headers.get("Content-Type", "application/octet-stream")


def ranged(request: Optional[Request], content: bytes, ct: str, headers: Optional[dict] = None) -> Response:
    """Fichier audio ou vidéo avec lecture par morceaux (Range) : sans elle, avancer dans une musique
    la fait repartir du début dans la plupart des navigateurs."""
    total = len(content)
    h = {"Accept-Ranges": "bytes", **(headers or {})}
    rh = request.headers.get("range") if request is not None else None
    if rh:
        m = re.match(r"bytes=(\d*)-(\d*)", rh.strip())
        if m and (m.group(1) or m.group(2)):
            if m.group(1):
                start = int(m.group(1)); end = int(m.group(2)) if m.group(2) else total - 1
            else:  # « bytes=-500 » : les 500 derniers octets
                start = max(0, total - int(m.group(2))); end = total - 1
            end = min(end, total - 1)
            if start >= total or start > end:
                return Response(status_code=416, headers={"Content-Range": f"bytes */{total}", **h})
            return Response(content=content[start:end + 1], status_code=206, media_type=ct,
                            headers={**h, "Content-Range": f"bytes {start}-{end}/{total}", "Content-Length": str(end - start + 1)})
    return Response(content=content, media_type=ct, headers=h)


RESEND_API_KEY = os.environ.get('RESEND_API_KEY')
SENDER_EMAIL = os.environ.get('SENDER_EMAIL', 'onboarding@resend.dev')
REPLY_TO_EMAIL = os.environ.get('REPLY_TO_EMAIL')
if RESEND_API_KEY:
    resend.api_key = RESEND_API_KEY


def now_iso():
    return datetime.now(timezone.utc).isoformat()


async def require_admin(authorization: Optional[str] = Header(None)):
    """Toute modification d'administration exige l'artiste de cette Station (son propriétaire)."""
    user = await get_current_user(authorization)
    if not user.get("is_admin"):
        raise HTTPException(403, "Réservé à l'administrateur")
    return user


async def require_plateforme(authorization: Optional[str] = Header(None)):
    """La plateforme elle-même (tour de contrôle, défense, registre, documents) : son administrateur seul."""
    user = await get_current_user(authorization)
    if not user.get("plateforme"):
        raise HTTPException(403, "Réservé à l'administrateur de la plateforme")
    return user


async def _proprietaire_ici(u: dict) -> bool:
    """Le rôle dans la Station courante : dans la première, l'admin historique ; ailleurs, les propriétaires inscrits au registre."""
    st = STATION.get()
    if st == DEFAULT_STATION:
        return bool(u.get("is_admin"))
    fiche = await db.stations.find_one({"slug": st}, {"_id": 0, "proprietaires": 1}) or {}
    return u.get("id") in (fiche.get("proprietaires") or [])


async def _admin_ici(uid: Optional[str]) -> bool:
    if not uid:
        return False
    u = await db.users.find_one({"id": uid}, {"_id": 0, "id": 1, "is_admin": 1})
    return bool(u) and await _proprietaire_ici(u)


# ---------------- Models ----------------
class Episode(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: Optional[str] = ""
    url: Optional[str] = ""
    image: Optional[str] = ""  # data uri / url — vignette de l'épisode (style Canal+)
    content: Optional[str] = ""  # texte rédigé de l'épisode (HTML du lecteur)
    rich: bool = False
    release_at: Optional[str] = ""  # sortie programmée (ISO, UTC) : caché au public avant cette date
    early_days: int = 0             # avant-première : visible X jours plus tôt pour les soutiens
    early_tier: Optional[str] = ""  # palier minimum pour l'avant-première ("" = tout abonné actif)
    early: bool = False             # calculé : visible en avant-première pour ce visiteur
    masque: bool = False            # masqué : le public ne le voit plus, rien n'est supprimé (image, musique, commentaires gardés)


class Track(BaseModel):
    """Un titre d'album : son fichier (gardé à part, jamais servi sans droit), ses paroles, ses crédits, son clip et son prix seul."""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str = ""
    audio_id: Optional[str] = ""      # média « track » (jamais servi par /assets : seulement par le lien éphémère)
    has_audio: bool = False           # calculé
    duration: float = 0.0             # secondes (lue à l'import)
    lyrics: Optional[str] = ""
    credits: Optional[str] = ""
    note: Optional[str] = ""          # le mot de l'artiste : l'histoire du morceau (public, c'est ce qui donne envie)
    clip_url: Optional[str] = ""      # le clip (YouTube, Vimeo…)
    price_eur: float = 0.0            # prix du titre seul (0 = vendu seulement avec l'album)
    preview_start: float = 0.0        # où commence l'extrait (secondes)
    locked: bool = False              # calculé : ce visiteur n'a que l'extrait
    owned: bool = False               # calculé : ce visiteur a acheté ce titre seul


class Chapter(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    content: Optional[str] = ""
    description: Optional[str] = ""  # résumé court (affiché sur la carte façon Canal+)
    image: Optional[str] = ""  # data uri / url
    rich: bool = False          # content is sanitized HTML (WYSIWYG) vs plain text
    has_music: bool = False     # dedicated per-chapter reading music
    release_at: Optional[str] = ""  # sortie programmée (ISO, UTC) : caché au public avant cette date
    early_days: int = 0             # avant-première : visible X jours plus tôt pour les soutiens
    early_tier: Optional[str] = ""  # palier minimum pour l'avant-première ("" = tout abonné actif)
    early: bool = False             # calculé : visible en avant-première pour ce visiteur
    masque: bool = False            # masqué : le public ne le voit plus, rien n'est supprimé (image, musique, commentaires gardés)
    locked: bool = False        # computed: chapter requires purchase/subscription (content stripped)
    planches: List[str] = []    # les pages d'un manga, d'une BD ou d'un webtoon (planches.py) ; seul l'envoi les change
    pages: int = 0              # leur nombre, visible même quand le chapitre est verrouillé


class Embed(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    platform: str = "youtube"  # youtube | wattpad | other
    url: str = ""
    label: Optional[str] = ""


class Creation(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    kanji: Optional[str] = ""
    sens_lecture: Optional[str] = ""  # planches : ltr (BD), rtl (manga), vertical (webtoon)
    category: str
    tagline: Optional[str] = ""
    synopsis: Optional[str] = ""
    poster: Optional[str] = ""
    accent: Optional[str] = ""
    bg_image: Optional[str] = ""
    bg_blur: int = 32
    bg_dim: float = 0.55
    gallery: List[str] = Field(default_factory=list)
    embeds: List[Embed] = Field(default_factory=list)
    launch_type: str = "info"  # reader | link | film | episodes | chapters | info
    launch_label: Optional[str] = "Lancer"
    launch_content: Optional[str] = ""
    launch_url: Optional[str] = ""
    video_ratio: Optional[str] = ""     # "9:16" pour une série verticale ; vide = 16:9 (ou détecté depuis les liens Shorts)
    film_url: Optional[str] = ""          # main film link (YouTube/Vimeo/Dailymotion/embed/direct .mp4)
    trailer_url: Optional[str] = ""       # trailer link
    has_film: bool = False                # an uploaded main film exists in object storage
    has_trailer: bool = False             # an uploaded trailer exists in object storage
    affiche: Dict[str, Any] = Field(default_factory=dict)  # l'affiche composée : v, titre, fond, une, film, film_une (affiche_api.py) ; jamais reçue par le formulaire
    buy_url: Optional[str] = ""
    chapter_display: str = "button"  # button | image — how chapters show on the detail page
    unit_display: str = "movix"      # movix (menu déroulant + grande affiche) | list (liste complète)
    unit_view: str = ""             # vue par défaut des épisodes dans le monde : "" (auto) | grid | list
    text_size: str = "m"            # taille du texte par défaut : s | m | l | xl
    unit_label: Optional[str] = ""   # libellé de section personnalisable (Épisodes, Saisons, Tomes, Volumes…)
    serie_video: bool = False        # une œuvre en épisodes que l'auteur a dite « série vidéo » (sinon : on lui demande)
    chapter_size: str = "md"         # sm | md | lg | xl — size of chapter/episode cards on the fiche
    button_size: str = "md"          # md | lg — size of the main action buttons
    world_style: Optional[str] = ""
    reader_format: Optional[str] = ""  # habillage du lecteur en Nexus : livre, vhs, vinyle ("" = selon l'œuvre)
    object_format: Optional[str] = ""  # objet sur les étagères : livre, vhs, vinyle ("" = selon l'œuvre)
    univers: Optional[str] = ""        # univers (monde) qui regroupe plusieurs œuvres ; page /univers/<nom>
    jaquette: Dict[str, Any] = Field(default_factory=dict)  # jaquette propre à l\'œuvre (tranche, bande du haut, titre sur l\'image)
    world_look: Dict[str, Any] = Field(default_factory=dict)  # réglages du monde de l'œuvre : accent, effet, quantité, ouverture
    credits: List[Dict[str, Any]] = Field(default_factory=list)  # qui a travaillé sur l'œuvre : [{ name, role, link }]
    reader_look: Optional[str] = ""    # thème de page du lecteur (ambiances d'Alexandrie : gothique, washi…) ("" = selon le thème du monde)
    reader_interieur: Dict[str, Any] = Field(default_factory=dict)  # l'intérieur choisi dans le Manuscrit (papier, encre, cœur du Codex), recopié sur l'œuvre
    win_imgs: Dict[str, str] = Field(default_factory=dict)  # l'image de la fenêtre de chaque rubrique du monde, choisie par l'artiste
    world_menu: Optional[str] = ""  # le côté du menu dans les mondes Console et Terminal ("" = celui du monde, "gauche", "droite")
    units_cols: Optional[int] = 0      # vignettes de chapitres par ligne sur ordinateur (0 = automatique, 1 à 5)
    units_cols_phone: Optional[int] = 0  # vignettes par ligne sur téléphone (0 = automatique, 1 à 3)
    episodes: List[Episode] = Field(default_factory=list)
    tracks: List[Track] = Field(default_factory=list)
    chapters: List[Chapter] = Field(default_factory=list)
    chapters_count: int = 0
    has_audio: bool = False
    has_reading_audio: bool = False
    has_poster: bool = False
    has_bg: bool = False
    brouillon: bool = False             # pas encore sur la Station : la création vit dans l'Atelier, le public ne la voit pas
    sort_le: Optional[str] = ""         # un brouillon, ou une œuvre annoncée (coming_soon), qui sort tout seul à cette date (_sorties_dues)
    sorti_le: Optional[str] = ""        # le moment où il est sorti tout seul : l'artiste en est prévenu
    units_count: int = 0                # calculé (liste de l'artiste) : chapitres, épisodes et titres
    coming_soon: bool = False
    release_month: Optional[str] = ""   # French month name or ""
    release_year: Optional[str] = ""    # e.g. "2026" or ""
    order: int = 0
    is_paid: bool = False               # monetization: requires purchase or membership
    price_eur: float = 0.0              # unit price in euros
    free_chapters: int = 0              # number of first chapters readable for free (chapters launch_type)
    acces: str = ""                     # libre | achat | abonnement | les_deux ("" = d'après is_paid : achat ou abonnement)
    acces_palier: str = ""              # abonnement : le palier minimum ("" = tout abonné actif)
    fiche: str = "ouverte"              # ce que voit celui qui n'a pas accès : ouverte (tout l'intérieur, verrouillé) | fermee (l'aperçu seulement)
    status: str = ""                    # "en_cours" | "a_venir" | "termine" | ""
    intention_enabled: bool = False
    intention_title: str = "Intentions de l'auteur"
    intention_text: str = ""
    intention_images: List[str] = Field(default_factory=list)  # base64 making-of images
    intention_file_id: str = ""          # media_assets id of a downloadable dossier
    intention_file_name: str = ""
    # licence de l'œuvre (droits d'auteur), façon itch.io : une licence par défaut, jamais à chercher
    license: Optional[str] = ""        # "" = celle de la Station (par défaut : tous droits réservés)
    license_note: Optional[str] = ""   # précision de l'artiste (ex. « usage en classe autorisé »)
    # la classification par âge (tp, 10, 12, 16, 18) et ce qui la justifie ; le flou de la couverture, pour le 18+ seulement
    rating: Optional[str] = ""
    rating_topics: List[str] = Field(default_factory=list)
    rating_blur: bool = False
    filigrane_visible: bool = False      # une marque visible discrète (le pseudo du lecteur) sur la lecture d'une œuvre payante
    has_intention: bool = False          # computed for list responses
    locked: bool = False                # computed for the requesting user: no access to paid content
    owned: bool = False                 # computed: current user owns this creation (unit purchase)
    acces_ok: bool = False              # calculé : ce visiteur a accès à tout
    caches: int = 0                     # calculé : fiche fermée, nombre de parties cachées
    next_release: Optional[Dict[str, Any]] = None  # calculé : la prochaine sortie programmée (compte à rebours)
    created_at: str = Field(default_factory=now_iso)
    updated_at: str = Field(default_factory=now_iso)


RATINGS = {"tp", "10", "12", "16", "18"}
RATING_TOPICS = {"violence", "sexe", "langage", "drogue", "peur", "sensible"}
LICENSES = {"tous-droits", "cc-by", "cc-by-sa", "cc-by-nc", "cc-by-nc-sa", "cc-by-nd", "cc-by-nc-nd", "cc0", "perso", "commerciale"}


class CreationInput(BaseModel):
    title: str
    kanji: Optional[str] = ""
    sens_lecture: Optional[str] = ""
    category: str
    tagline: Optional[str] = ""
    synopsis: Optional[str] = ""
    poster: Optional[str] = ""
    accent: Optional[str] = ""
    bg_image: Optional[str] = ""
    bg_blur: int = 32
    bg_dim: float = 0.55
    gallery: List[str] = Field(default_factory=list)
    embeds: List[Embed] = Field(default_factory=list)
    launch_type: str = "info"
    launch_label: Optional[str] = "Lancer"
    launch_content: Optional[str] = ""
    launch_url: Optional[str] = ""
    video_ratio: Optional[str] = ""     # "9:16" pour une série verticale ; vide = 16:9 (ou détecté depuis les liens Shorts)
    film_url: Optional[str] = ""
    trailer_url: Optional[str] = ""
    buy_url: Optional[str] = ""
    chapter_display: str = "button"
    chapter_size: str = "md"
    button_size: str = "md"
    # Expérience Nexus : ambiance du monde de l'œuvre (cinema, vhs, arcade, manga, vinyle, roman ; vide = automatique)
    world_style: Optional[str] = ""
    reader_format: Optional[str] = ""  # habillage du lecteur en Nexus : livre, vhs, vinyle ("" = selon l'œuvre)
    object_format: Optional[str] = ""  # objet sur les étagères : livre, vhs, vinyle ("" = selon l'œuvre)
    univers: Optional[str] = ""        # univers (monde) qui regroupe plusieurs œuvres ; page /univers/<nom>
    jaquette: Dict[str, Any] = Field(default_factory=dict)  # jaquette propre à l\'œuvre (tranche, bande du haut, titre sur l\'image)
    world_look: Dict[str, Any] = Field(default_factory=dict)  # réglages du monde de l'œuvre : accent, effet, quantité, ouverture
    credits: List[Dict[str, Any]] = Field(default_factory=list)  # qui a travaillé sur l'œuvre : [{ name, role, link }]
    reader_look: Optional[str] = ""    # thème de page du lecteur (ambiances d'Alexandrie : gothique, washi…) ("" = selon le thème du monde)
    reader_interieur: Dict[str, Any] = Field(default_factory=dict)  # l'intérieur choisi dans le Manuscrit (papier, encre, cœur du Codex), recopié sur l'œuvre
    win_imgs: Dict[str, str] = Field(default_factory=dict)  # l'image de la fenêtre de chaque rubrique du monde, choisie par l'artiste
    world_menu: Optional[str] = ""  # le côté du menu dans les mondes Console et Terminal ("" = celui du monde, "gauche", "droite")
    units_cols: Optional[int] = 0      # vignettes de chapitres par ligne sur ordinateur (0 = automatique, 1 à 5)
    units_cols_phone: Optional[int] = 0  # vignettes par ligne sur téléphone (0 = automatique, 1 à 3)
    unit_display: str = "movix"
    unit_view: str = ""
    text_size: str = "m"
    unit_label: Optional[str] = ""
    serie_video: bool = False
    episodes: List[Episode] = Field(default_factory=list)
    tracks: List[Track] = Field(default_factory=list)
    chapters: List[Chapter] = Field(default_factory=list)
    brouillon: bool = False
    coming_soon: bool = False
    release_month: Optional[str] = ""
    release_year: Optional[str] = ""
    order: int = 0
    is_paid: bool = False
    price_eur: float = 0.0
    free_chapters: int = 0
    acces: str = ""                     # libre | achat | abonnement | les_deux ("" = d'après is_paid : achat ou abonnement)
    acces_palier: str = ""              # abonnement : le palier minimum ("" = tout abonné actif)
    fiche: str = "ouverte"              # ce que voit celui qui n'a pas accès : ouverte (tout l'intérieur, verrouillé) | fermee (l'aperçu seulement)
    status: str = ""
    intention_enabled: bool = False
    intention_title: str = "Intentions de l'auteur"
    intention_text: str = ""
    intention_images: List[str] = Field(default_factory=list)
    intention_file_id: str = ""
    intention_file_name: str = ""
    # licence de l'œuvre (droits d'auteur), façon itch.io : une licence par défaut, jamais à chercher
    license: Optional[str] = ""        # "" = celle de la Station (par défaut : tous droits réservés)
    license_note: Optional[str] = ""   # précision de l'artiste (ex. « usage en classe autorisé »)
    rating: Optional[str] = ""
    rating_topics: List[str] = Field(default_factory=list)
    rating_blur: bool = False
    filigrane_visible: bool = False

    @field_validator("rating")
    @classmethod
    def _rating(cls, v):
        return v if v in RATINGS else ""

    @field_validator("rating_topics")
    @classmethod
    def _rtopics(cls, v):
        return [t for t in dict.fromkeys(v or []) if t in RATING_TOPICS][:8]

    @model_validator(mode="after")
    def _blur18(self):
        # le flou n'existe que pour le 18+, et seulement si l'artiste le demande
        if self.rating != "18":
            self.rating_blur = False
        return self

    @field_validator("license")
    @classmethod
    def _lic(cls, v):
        return v if v in LICENSES else ""

    @field_validator("win_imgs")
    @classmethod
    def _wins(cls, v):
        # seulement des images envoyées sur la Station, pour des rubriques au nom court
        return {str(k)[:24]: u for k, u in list((v or {}).items())[:24] if re.match(r"^[a-z0-9_-]{1,24}$", str(k)) and re.match(r"^/api/journal-files/[0-9a-f-]{36}$", str(u or ""))}

    @field_validator("world_menu")
    @classmethod
    def _wmenu(cls, v):
        return v if v in ("gauche", "droite") else ""

    @field_validator("license_note")
    @classmethod
    def _lic_note(cls, v):
        return re.sub(r"[<>]", "", re.sub(r"<[^>]*>", "", str(v or ""))).strip()[:300]


class Category(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    key: str
    label: str
    kanji: Optional[str] = ""
    order: int = 0


class CategoryInput(BaseModel):
    label: str
    kanji: Optional[str] = ""
    order: int = 0
    key: Optional[str] = None


class Comment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    creation_id: str
    name: str
    text: str
    episode_index: int = -1
    episode_label: str = ""
    parent_id: str = ""        # réponse à un commentaire (un seul niveau)
    chapter_id: str = ""       # commentaire sur un passage : le chapitre ou l'épisode
    quote: str = ""            # la phrase surlignée
    anchor: int = -1           # sa position dans le texte du chapitre (en caractères)
    user_id: str = ""          # auteur connecté (pour le prévenir d'une réponse)
    is_author: bool = False    # réponse du créateur de la station
    created_at: str = Field(default_factory=now_iso)


class CommentInput(BaseModel):
    creation_id: str
    name: str
    text: str
    episode_index: int = -1
    episode_label: str = ""
    parent_id: str = ""
    chapter_id: str = ""
    quote: str = ""
    anchor: int = -1


class Ambience(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    emoji: Optional[str] = "🎵"
    order: int = 0
    has_cover: bool = False
    cover_v: str = ""
    created_at: str = Field(default_factory=now_iso)


class AmbienceInput(BaseModel):
    title: str
    emoji: Optional[str] = "🎵"
    order: int = 0


class Subscriber(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    created_at: str = Field(default_factory=now_iso)
    token: str = Field(default_factory=lambda: secrets.token_urlsafe(16))  # lien de désinscription


class SubscriberInput(BaseModel):
    email: str


class Profile(BaseModel):
    id: str
    name: str
    avatar: Optional[str] = ""   # preset avatar url or base64 data uri
    email: Optional[str] = ""
    instagram: Optional[str] = ""
    account_id: Optional[str] = ""   # linked user account (for subscription tier display)
    hide_tier: bool = False          # hide subscription tier on public profile
    created_at: str = Field(default_factory=now_iso)
    updated_at: str = Field(default_factory=now_iso)
    tier_id: Optional[str] = ""      # computed: active membership tier
    tier_name: Optional[str] = ""    # computed


# les portraits de l'Équipe Nexus ne sont qu'à elle : personne ne peut se faire passer pour l'une d'elles.
# Les visages 1-bit (mono/) sont réservés aux Effaceurs du Black Gate, à Punk et aux personnages à venir.
_TEAM_PORTRAIT = re.compile(r"portraits/(retro/s-|equipe/)", re.I)
_MONO_PORTRAIT = re.compile(r"portraits/mono/", re.I)


from pseudos import interdit as _pseudo_interdit  # noqa: E402


def _pseudo_ok(v):
    """Un pseudo nazi, sexuel ou insultant n'est pas accepté (même écrit de travers) : voir pseudos.py."""
    if v and _pseudo_interdit(v):
        raise ValueError("Ce pseudo n'est pas accepté sur la Station. Choisis-en un autre.")
    # pas de balises, pas de caractères de contrôle, une longueur raisonnable : un pseudo n'est jamais du code
    if v and (re.search(r"[<>]|[\x00-\x1f\x7f]", v) or len(v) > 60):
        raise ValueError("Un pseudo ne contient ni « < » ni « > », et fait 60 caractères au plus.")
    return v


def _no_team_portrait(v):
    if v and _TEAM_PORTRAIT.search(str(v)[:400]):
        raise ValueError("Ce portrait est réservé à l'Équipe Nexus")
    # un ancien choix 1-bit (avant qu'ils soient réservés) : on le retire en silence, le compte garde son initiale
    if v and _MONO_PORTRAIT.search(str(v)[:400]):
        return ""
    return v


class ProfileInput(BaseModel):
    id: str
    name: str
    _pseudo = field_validator("name")(classmethod(lambda cls, v: _pseudo_ok(v)))
    avatar: Optional[str] = ""

    _team = field_validator("avatar")(classmethod(lambda cls, v: _no_team_portrait(v)))
    email: Optional[str] = ""
    instagram: Optional[str] = ""
    account_id: Optional[str] = ""
    hide_tier: Optional[bool] = None


class Announcement(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    text: str
    creation_id: Optional[str] = ""
    active: bool = True
    created_at: str = Field(default_factory=now_iso)


class AnnouncementInput(BaseModel):
    title: str
    text: str
    creation_id: Optional[str] = ""
    notify_email: bool = False


DEFAULT_SITE_DESCRIPTION = "Station Nexus — la station cosmique de Brichel Louzala : films, séries et livres originaux à explorer, écouter et lire."


class SiteSettings(BaseModel):
    site_description: str = DEFAULT_SITE_DESCRIPTION
    launch_sounds: Dict[str, str] = Field(default_factory=dict)
    demarrage: Dict[str, str] = Field(default_factory=dict)  # Paramètres › Apparence › Démarrage : le splash de la Station et celui de l'Atelier (scène + son), le son du Shop, de chaque univers, du lancement d'une œuvre
    une: Dict[str, Any] = Field(default_factory=dict)  # l'écran de la une : temps, passage, ordre, présentation, et les réglages de chaque œuvre (_clean_une)
    branchements: Dict[str, str] = Field(default_factory=dict)  # le son de chaque moment de la Station (splash, quêtes, Effaceurs…) : choisi par l'admin, entendu par tous
    release_mail_all: bool = False  # à chaque sortie, prévenir aussi tous les abonnés de la newsletter (pas seulement « Me prévenir »)  # son du lancement par format (livre, vhs, vinyle) : choisi par l'admin, entendu par tous
    name: str = "Brichel Louzala"
    bio: str = "Créateur d'histoires, d'univers et d'émotions. Bienvenue dans ma station."
    avatar: Optional[str] = ""
    mail: str = "Louzalabrichel@gmail.com"
    instagram: str = "Brichel_louzala"
    youtube: str = "Brichel Louzala"
    default_ambience_id: Optional[str] = ""
    albums_hidden: List[str] = Field(default_factory=list)  # albums de la Station masqués par l'admin (clés de data/albums.json)
    worlds_deleted: List[str] = Field(default_factory=list)  # mondes supprimés définitivement par l'admin (ils disparaissent de l'éditeur ; une œuvre qui l'utilisait repasse en automatique)
    albums_meta: Dict[str, Any] = Field(default_factory=dict)  # par album : pochette choisie par l'admin (decor:<id>, album:<clé> ou adresse)
    default_play_mode: str = "loop"           # loop | sequence | shuffle (jukebox)
    experience: str = "nexus"                  # expérience de la station publique, choisie par l'admin pour tout le monde
    etageres: str = "objets"                   # 19 déc. : les étagères de l'accueil en objets (livres, VHS…) ou en cartes ; chaque créateur choisit, rien d'autre ne change
    univers_info: Dict[str, Any] = Field(default_factory=dict)  # Nexus OS : description de chaque univers (clé = nom), modifiable par l'admin
    default_theme: str = "abysse"
    theme_hasard: List[str] = Field(default_factory=list)
    theme_fams: Dict[str, str] = Field(default_factory=dict)  # Apparence : famille de chaque thème choisie par l'admin (nature, ville, tableaux, espace)
    jaquette: Dict[str, Any] = Field(default_factory=dict)  # style de jaquette commun à toutes les œuvres
    # Nexus OS : thèmes tirés au hasard à chaque visite (si le visiteur n'a pas choisi)
    default_poster_desktop: str = "compact"   # taille des affiches par défaut sur PC
    default_poster_mobile: str = "compact"    # taille des affiches par défaut sur mobile
    default_scale_desktop: str = "normal"     # taille de l'interface (aA) par défaut sur PC
    default_scale_mobile: str = "normal"      # taille de l'interface (aA) par défaut sur téléphone
    featured_ids: List[str] = Field(default_factory=list)
    featured_creation_id: str = ""            # "création du moment" épinglée par l'admin (héro accueil)
    home_hero_size: str = "l"                 # s | m | l — taille de la grande tuile mise en avant
    home_card_size: str = "m"                 # s | m | l — taille des jaquettes
    home_density: str = "normal"              # compact | normal | spacious
    home_show_titles: bool = True             # afficher les titres sur les cartes
    home_shelves: List[str] = Field(default_factory=lambda: ["soutien", "membres", "nouveautes"])  # pages en bas (Big Picture)
    intro_type: str = "tengoku"   # animation key or "video"
    materialize: str = "futur"    # entrée dans la Station depuis le Marketplace : futur | peinture | cozy | fantasy | dark
    materialize_img: str = ""     # œuvre dont l'image sert à l'entrée (vide : la première avec une image)
    intro_has_video: bool = False
    intro_hidden: List[str] = Field(default_factory=list)
    welcome_messages: List[str] = Field(default_factory=lambda: [
        "Bon retour, {name} !",
        "Content de te revoir, {name}",
        "Amuse-toi bien, {name} !",
        "Ravi de te retrouver, {name}",
        "Prêt·e pour une nouvelle aventure, {name} ?",
    ])
    cosmic_bunny_enabled: bool = True
    cosmic_bunny_image: Optional[str] = ""
    membership_enabled: bool = False
    soutien_libre: bool = True   # « Soutenir une fois » sur la page Soutien
    membership_price_eur: float = 5.0
    membership_title: str = "Soutien Nexus"
    membership_perks: List[str] = Field(default_factory=lambda: [
        "Accès à tout le catalogue payant",
        "Nouveaux chapitres en avant-première",
        "Soutiens directement le créateur",
    ])
    membership_tiers: List[dict] = Field(default_factory=lambda: [
        {"id": "soutien", "name": "Soutien", "price_eur": 5.0, "perks": ["Accès à tout le catalogue payant", "Tu soutiens la station 🚀"]},
        {"id": "mecene", "name": "Mécène", "price_eur": 10.0, "perks": ["Tous les avantages Soutien", "Avantages exclusifs (à venir)"]},
        {"id": "legende", "name": "Légende", "price_eur": 15.0, "perks": ["Tous les avantages Mécène", "Ton nom au générique (à venir)"]},
    ])
    membership_page_title: str = "L'abonnement Nexus — soutiens la station"
    membership_page_body: str = (
        "Station Nexus, c'est mon univers de créations — livres, films et séries — que je façonne avec passion.\n\n"
        "En t'abonnant, tu débloques l'accès à tout le catalogue payant ET tu soutiens directement le créateur : "
        "chaque abonnement finance les prochaines œuvres, les nouveaux chapitres et l'amélioration de la station.\n\n"
        "Choisis le palier qui te ressemble. Tu peux résilier à tout moment."
    )
    about_title: str = "À propos de Station Nexus"
    # la Chronologie modifiable depuis le crayon de la page À propos : textes réécrits, étapes masquées, étapes ajoutées
    chrono_edits: Dict[str, Any] = Field(default_factory=dict)
    chrono_ajouts: List[Dict[str, Any]] = Field(default_factory=list)
    # la bannière tout en haut de l'accueil : le nom de la Station (ou un titre), un sous-titre, une image ou non
    banniere_titre: str = ""
    banniere_sous: str = ""
    banniere_image: str = ""
    home_vision_title: str = "Un univers créatif, une seule station"
    home_vision_image: str = ""
    home_vision_text: str = (
        "Station Nexus réunit livres, films et séries dans un seul endroit vivant — un lanceur pensé comme un vaisseau.\n\n"
        "Chaque création y a sa place, chaque visiteur devient voyageur. Œuvre après œuvre, on construit ensemble un univers connecté."
    )
    about_body: str = (
        "Station Nexus est né d'une envie simple : réunir tout mon univers créatif — livres, films et séries — dans un seul endroit vivant, à mon image.\n\n"
        "Ma vision : offrir une expérience immersive, cinématographique et personnelle, où chaque création a sa place et où les lecteurs deviennent des voyageurs.\n\n"
        "L'objectif : construire, œuvre après œuvre, un véritable univers connecté — et le faire grandir grâce au soutien de la communauté."
    )
    about_hero_image: str = "https://images.unsplash.com/photo-1677926405168-fa86268b7295?crop=entropy&cs=srgb&fm=jpg&q=85&w=1600"
    creator_title: str = "Le créateur"
    creator_name: str = "Le créateur de Station Nexus"
    creator_body: str = (
        "Derrière Station Nexus, il y a une personne passionnée par les histoires et les mondes imaginaires.\n\n"
        "Je crée des livres, des films et des séries pour partager cet univers avec toi. Chaque œuvre est une pièce d'un puzzle plus grand.\n\n"
        "Ton soutien me permet de continuer à créer, librement et sans compromis. Merci d'être là. 🚀"
    )
    creator_image: str = "https://images.unsplash.com/photo-1584462746497-276f4aeb9fca?crop=entropy&cs=srgb&fm=jpg&q=85&w=800"
    about_pillars: List[Dict[str, str]] = Field(default_factory=lambda: [
        {"title": "Des univers écrits", "text": "Livres et séries qui t'embarquent chapitre après chapitre."},
        {"title": "Une âme cinématique", "text": "Films, bandes-annonces et une ambiance immersive partout."},
        {"title": "Porté par la communauté", "text": "Chaque soutien fait grandir la station, œuvre après œuvre."},
    ])
    planning_title: str = "Planning des sorties"
    planning_intro: str = (
        "Voici la feuille de route de la station 🚀 Découvre en avant-première toutes les créations à venir, "
        "leur date de sortie sur la timeline, et ajoute-les à ton agenda pour ne rien manquer."
    )
    subscribe_celebration_title: str = "Bienvenue dans la station ! 🎉"
    subscribe_celebration_body: str = (
        "Merci du fond du cœur pour ton soutien 💛 Grâce à toi, l'univers continue de grandir.\n\n"
        "Tu as désormais accès à TOUTES les créations. Plonge dans les histoires, et n'hésite pas à passer dans le Salon pour dire coucou au créateur — un petit mot fait toujours plaisir ! 🐰✨"
    )
    launch_gate_title: str = "Rejoins l'aventure ! 🚀"
    launch_gate_body: str = (
        "Crée un compte gratuit pour lancer les créations, être prévenu·e des prochaines sorties et ne rien louper ✨\n\n"
        "Tu as déjà un compte ? Connecte-toi, ça prend deux secondes ! 🐰"
    )
    home_countdown_enabled: bool = True
    copyright_notice: str = (
        "© Stationexus — Toutes les créations (textes, images, vidéos, musiques) sont protégées par le droit d'auteur. "
        "Toute reproduction, diffusion ou réutilisation sans autorisation est interdite. Merci de respecter le travail de l'artiste. 💛"
    )
    fiche_support_title: str = "Soutiens la station 🌟"
    fiche_support_body: str = "Cette création existe grâce aux soutiens. Rejoins-les pour débloquer tout le catalogue et faire grandir l'univers."
    fiche_support_thanks_title: str = "Merci pour ton soutien 💛"
    fiche_support_thanks_body: str = "Grâce à toi, cette création et tout l'univers de la station peuvent exister. Tu es une étoile ✨"
    tour_texts: Dict[str, Any] = Field(default_factory=dict)
    # les répliques de l'Équipe Nexus réécrites par l'admin (tour de contrôle › Équipe) : « script.noeud » → texte (variantes séparées par « | »)
    equipe_textes: Dict[str, str] = Field(default_factory=dict)

    @field_validator("equipe_textes")
    @classmethod
    def _eq_textes(cls, v):
        out = {}
        for k, t in list((v or {}).items())[:800]:
            if re.fullmatch(r"[a-z0-9_]{1,40}\.[a-z0-9_]{1,60}", str(k)) and isinstance(t, str) and t.strip():
                out[k] = re.sub(r"[<>]", "", t)[:1500]
        return out
    # la récompense de chaque quête, réglée par l'admin (tour de contrôle › Équipe) : « quête » → {type, id}
    quetes_recompenses: Dict[str, Dict[str, str]] = Field(default_factory=dict)

    @field_validator("quetes_recompenses")
    @classmethod
    def _q_rec(cls, v):
        out = {}
        for k, r in list((v or {}).items())[:200]:
            if re.fullmatch(r"[a-z0-9_]{1,40}", str(k)) and isinstance(r, dict) and r.get("type") in ("artefact", "theme", "fond", "album", "aucune") \
                    and re.fullmatch(r"[a-z0-9_\-]{0,80}", str(r.get("id") or "")):
                out[k] = {"type": r["type"], "id": str(r.get("id") or "")}
        return out
    # la une du Nexus (Marketplace) : les événements de la Station, façon Steam (promotions, festivals, annonces), réglés dans la tour
    evenements_nexus: List[Dict[str, Any]] = Field(default_factory=list)

    @field_validator("evenements_nexus")
    @classmethod
    def _evts(cls, v):
        txt = lambda x, n: re.sub(r"[<>]", "", str(x or ""))[:n]
        out = []
        for e in list(v or [])[:40]:
            if not isinstance(e, dict) or not re.fullmatch(r"ev_[a-z0-9_]{1,30}", str(e.get("id") or "")):
                continue
            img = str(e.get("image") or "")
            out.append({"id": e["id"], "actif": bool(e.get("actif", True)),
                        "type": e.get("type") if e.get("type") in ("promotion", "festival", "annonce") else "annonce",
                        "titre": txt(e.get("titre"), 90) or "Sans titre", "accroche": txt(e.get("accroche"), 160), "texte": txt(e.get("texte"), 3000),
                        "image": img if re.fullmatch(r"(https://[^\s\"'<>]{1,600}|/api/[^\s\"'<>]{1,300})", img) else "",
                        "couleur": e.get("couleur") if re.fullmatch(r"#[0-9a-fA-F]{6}", str(e.get("couleur") or "")) else "#e2453a",
                        "du": e.get("du") if re.fullmatch(r"\d{4}-\d\d-\d\d", str(e.get("du") or "")) else "",
                        "au": e.get("au") if re.fullmatch(r"\d{4}-\d\d-\d\d", str(e.get("au") or "")) else "",
                        "remise": max(0, min(90, int(e.get("remise") or 0))),
                        "oeuvres": [str(x)[:60] for x in list(e.get("oeuvres") or [])[:60] if re.fullmatch(r"[\w-]{1,60}", str(x))]})
        return out
    # les quêtes créées par l'admin dans la tour de contrôle (même moteur que les autres) : on garde la forme, on borne tout, on retire le HTML
    quetes_perso: List[Dict[str, Any]] = Field(default_factory=list)

    @field_validator("quetes_perso")
    @classmethod
    def _q_perso(cls, v):
        EQ = ("sayuri", "rei", "elise", "ines", "mina", "punk", "sans_signature", "collectionneuse", "archiviste", "chapeau", "relieur", "sans_couleur")
        HOTES = ("rei", "ines", "sayuri")
        EXPR = ("neutre", "sourire", "heureuse", "serieuse", "inquiete", "surprise", "rougit")
        txt = lambda x, n: re.sub(r"[<>]", "", str(x or ""))[:n]
        out = []
        for q in list(v or [])[:60]:
            if not isinstance(q, dict) or not re.fullmatch(r"perso_[a-z0-9_]{1,30}", str(q.get("id") or "")):
                continue
            steps = []
            for st in list(q.get("steps") or [])[:8]:
                if not isinstance(st, dict) or st.get("who") not in HOTES:
                    continue
                def _si(x):  # une réplique qui change selon un choix passé : {q: quête, c: numéro de la réponse}
                    if isinstance(x, dict) and re.fullmatch(r"[a-z0-9_]{1,40}", str(x.get("q") or "")):
                        return {"q": x["q"], "c": str(x.get("c") or "0")[:4]}
                    return None
                lignes = [{"who": l.get("who") if l.get("who") in EQ else st["who"], "expr": l.get("expr") if l.get("expr") in EXPR else "neutre",
                           "say": txt(l.get("say"), 1500), "ici": bool(l.get("ici")), "si": _si(l.get("si")), "sinon": txt(l.get("sinon"), 1500)}
                          for l in list(st.get("lignes") or [])[:20] if isinstance(l, dict) and str(l.get("say") or "").strip()]
                if not lignes:
                    continue
                # les réponses : un texte (« TOI »), et la réplique qui y répond (facultative) ; le choix est retenu pour la suite
                reps = []
                for r in list(st.get("reponses") or [])[:3]:
                    me, rs = (r.get("me"), r.get("say")) if isinstance(r, dict) else (r, "")
                    if str(me or "").strip():
                        reps.append({"me": txt(me, 200), "say": txt(rs, 1500)})
                steps.append({"who": st["who"], "lignes": lignes, "reponses": reps})
            if not steps:
                continue
            c = q.get("cond") or {}
            cond = {"who": c.get("who") if c.get("who") in EQ else "", "n": max(0, min(200, int(c.get("n") or 0))),
                    "apres": str(c.get("apres") or "") if re.fullmatch(r"[a-z0-9_]{0,40}", str(c.get("apres") or "")) else ""}
            t = q.get("temp") or {}
            temp = None
            if isinstance(t, dict) and re.fullmatch(r"\d\d-\d\d", str(t.get("du") or "")) and re.fullmatch(r"\d\d-\d\d", str(t.get("au") or "")):
                temp = {"du": t["du"], "au": t["au"]}
            elif isinstance(t, dict) and t.get("periode"):
                temp = {"periode": max(2, min(400, int(t.get("periode") or 30))), "dure": max(1, min(60, int(t.get("dure") or 3))), "decal": max(0, min(400, int(t.get("decal") or 0)))}
            r = q.get("recompense") or {}
            rec = {"type": r.get("type") if r.get("type") in ("artefact", "theme", "fond", "album", "aucune") else "aucune",
                   "id": str(r.get("id") or "") if re.fullmatch(r"[a-z0-9_\-]{0,80}", str(r.get("id") or "")) else "", "souvenir": txt(r.get("souvenir"), 80)}
            out.append({"id": q["id"], "actif": bool(q.get("actif", True)), "type": q.get("type") if q.get("type") in ("histoire", "secondaire", "artefact", "tutoriel") else "secondaire",
                        "titre": txt(q.get("titre"), 80) or "Sans titre", "resume": txt(q.get("resume"), 400), "quand": txt(q.get("quand"), 120),
                        "cond": cond, "temp": temp, "recompense": rec, "steps": steps})
        return out
    cosmic_bunny_tips: Dict[str, List[Dict[str, str]]] = Field(default_factory=lambda: {
        "home": [
            {"text": "Coucou toi ! Moi c'est Cosmic Bunny 🐰, ta copilote de l'espace. Je te fais le tour du vaisseau ?", "button_label": "Personnaliser la station ⚙️", "button_target": "/parametres"},
            {"text": "Le bouton Aa en haut agrandit le texte. Fini de loucher comme un ninja myope !"},
            {"text": "L'icône son 🔊 coupe ou remet la musique. Pratique quand mamie t'appelle. 😅"},
            {"text": "Clique sur une affiche pour ouvrir une création. Promis, ça mord pas (moi non plus)."},
        ],
        "detail": [
            {"text": "Le gros bouton LANCER démarre l'aventure. Accroche ta ceinture ! 🚀"},
            {"text": "Le petit cœur ❤️ ajoute la fiche à tes Favoris. Collectionne-les comme des cartes rares."},
            {"text": "Tu peux Partager la fiche à tes potes. Un peu de pub pour moi, hein ? 😏"},
        ],
        "reader": [
            {"text": "Mode lecture activé ! Le bouton Aa règle la taille et le confort du texte. 👓"},
            {"text": "L'icône musique lance une ambiance. Immersion garantie, mouchoirs non fournis. 🥲"},
            {"text": "Ta progression se sauvegarde toute seule. Reviens quand tu veux, je garde ta page au chaud !"},
        ],
        "settings": [
            {"text": "Ici tu personnalises TOUT : thèmes, couleurs, sons… Éclate-toi ! 🎨"},
            {"text": "Plus de 13 thèmes t'attendent. Trouve celui qui te ressemble (le rose te va à ravir)."},
            {"text": "Tu me trouves bavarde ? Tu peux régler mes conseils ou m'éteindre juste ici. Sans rancune ! 🙈"},
        ],
        "members": [{"text": "Voici la communauté ! Crée ton profil pour rejoindre la bande. 🎉", "button_label": "Voir les membres 👥", "button_target": "/membres"}],
        "novelties": [{"text": "Toutes les dernières sorties sont ici. Fraîches du jour ! 🍡"}],
        "contact": [{"text": "Envie de papoter avec le créateur ? C'est par ici. Sois adorable. 😇"}],
        "tutorial": [{"text": "Le grand guide complet est là si tu veux tout savoir. Moi je résume, lui il raconte sa vie !"}],
        "bunny_story": [
            {"text": "Héhé, ça c'est MON histoire à moi ! *vrooom* je débarque en moto 🏍️"},
            {"text": "Bienvenue dans mon aventure à travers les mondes hostiles. Accroche-toi, ça secoue !"},
            {"text": "Lance la fiche pour me suivre. Et si tu vois des ennuis… c'est normal, moi je prends la fuite ! 😅"},
        ],
    })


def slugify(s: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
    return s or str(uuid.uuid4())[:8]


def _serve_image(data: Optional[str]):
    """Serve a stored image (data URI or plain URL) as raw bytes / redirect."""
    if not data:
        raise HTTPException(404, "Image introuvable")
    if data.startswith("data:"):
        try:
            header, b64 = data.split(",", 1)
            ct = header[5:].split(";")[0] or "image/png"
            return Response(content=base64.b64decode(b64), media_type=ct,
                            headers={"Cache-Control": "public, max-age=86400"})
        except Exception:
            raise HTTPException(404, "Image invalide")
    if data.startswith("http") or re.fullmatch(r"/api/(journal|atelier)-files/[0-9a-f-]{36}", data):  # une image envoyée sur la Station (avant le 24 décembre : introuvable)
        return RedirectResponse(data)
    raise HTTPException(404, "Image introuvable")


def _lighten(doc: dict, keep_gallery_chapters: bool = False) -> dict:
    """Strip heavy base64 fields, expose has_* flags. Used for list/detail responses."""
    doc["has_poster"] = bool(doc.get("poster"))
    doc["has_bg"] = bool(doc.get("bg_image"))
    doc["chapters_count"] = len(doc.get("chapters") or [])
    doc["has_intention"] = bool(doc.get("intention_enabled") and (doc.get("intention_text") or doc.get("intention_images") or doc.get("intention_file_id")))
    doc["poster"] = ""
    doc["bg_image"] = ""
    if not keep_gallery_chapters:
        doc["gallery"] = []
        doc["chapters"] = []
        doc["episodes"] = []
        doc["tracks"] = []
        doc["intention_images"] = []
        doc["intention_text"] = ""
    return doc


# ---------------- Monetization helpers ----------------
async def _optional_uid(authorization: Optional[str]):
    if not authorization or not authorization.lower().startswith("bearer "):
        return None
    try:
        payload = jwt.decode(authorization.split(" ", 1)[1], os.environ['JWT_SECRET'], algorithms=["HS256"])
        return payload.get("sub")
    except Exception:
        return None


async def _membership_active(uid: Optional[str]) -> bool:
    if not uid:
        return False
    m = await db.memberships.find_one({"user_id": uid, "status": "active"}, {"_id": 0})
    if not m:
        return False
    cpe = m.get("current_period_end")
    if cpe:
        try:
            if datetime.fromisoformat(cpe) < datetime.now(timezone.utc):
                return False
        except Exception:
            pass
    return True


async def _user_owns(uid: Optional[str], cid: str) -> bool:
    if not uid:
        return False
    return bool(await db.purchases.find_one({"user_id": uid, "creation_id": cid}))


async def _titres_achetes(uid: Optional[str], cid: str) -> set:
    if not uid:
        return set()
    return {p["creation_id"].split("#", 1)[1] async for p in db.purchases.find({"user_id": uid, "creation_id": {"$regex": "^" + re.escape(cid) + "#"}}, {"_id": 0, "creation_id": 1})}


async def _titres_du_visiteur(doc: dict, uid: Optional[str], is_admin: bool) -> dict:
    """Les titres achetés seuls se débloquent ; le fichier d'un titre ne part jamais vers un visiteur (seulement l'admin, pour l'éditeur)."""
    tracks = doc.get("tracks") or []
    if not tracks:
        return doc
    mine = await _titres_achetes(uid, doc["id"])
    for tr in tracks:
        tr["owned"] = tr.get("id") in mine
        tr["has_audio"] = bool(tr.get("audio_id"))
        if not is_admin:
            tr["audio_id"] = ""
    return doc


async def _user_has_access(uid: Optional[str], doc: dict) -> bool:
    """Tout le contenu d'une œuvre, selon son mode d'accès : libre, achat, abonnement (palier minimum), ou les deux."""
    a = _acces_de(doc)
    if a == "libre":
        return True
    if not uid:
        return False
    if a in ("achat", "les_deux") and await _user_owns(uid, doc["id"]):
        return True
    if a in ("abonnement", "les_deux"):
        tier = await _member_tier(uid)
        if not tier:
            return False
        need = doc.get("acces_palier") or ""
        if not need:
            return True
        tiers = await _site_tiers()
        return _tier_rank(tiers, tier) >= _tier_rank(tiers, need)
    return False


def _parse_iso(v: str) -> Optional[datetime]:
    v = (v or "").strip()
    if not v:
        return None
    try:
        t = datetime.fromisoformat(v.replace("Z", "+00:00"))
        return t if t.tzinfo else t.replace(tzinfo=timezone.utc)
    except ValueError:
        return None


def _tier_rank(tiers: List[dict], tid: Optional[str]) -> int:
    ids = [t.get("id") for t in (tiers or [])]
    return ids.index(tid) if tid in ids else -1


def _hide_unreleased(doc: dict, member_tier: Optional[str] = None, tiers: Optional[List[dict]] = None) -> dict:
    """Sorties programmées : un chapitre ou un épisode dont release_at est dans le futur n'existe pas encore pour le public.
    Avant-première : un abonné du bon palier le voit early_days jours plus tôt (marqué early).
    La prochaine sortie cachée est donnée dans next_release, pour le compte à rebours et « Me prévenir »."""
    now = datetime.now(timezone.utc)
    nxt = None
    for key in ("chapters", "episodes"):
        keep = []
        for i, u in enumerate(doc.get(key) or []):
            if u.get("masque"):
                continue  # masqué par l'auteur : il n'existe pas pour le public
            t = _parse_iso(u.get("release_at"))
            if not t or t <= now:
                keep.append(u)
                continue
            days = int(u.get("early_days") or 0)
            early_at = t - timedelta(days=days) if days > 0 else None
            need = (u.get("early_tier") or "").strip()
            eligible = bool(member_tier) and (not need or _tier_rank(tiers or [], member_tier) >= _tier_rank(tiers or [], need))
            if early_at and eligible and early_at <= now:
                keep.append({**u, "early": True})
                continue
            if not nxt or t < _parse_iso(nxt["at"]):
                tier_name = next((x.get("name") for x in (tiers or []) if x.get("id") == need), "") if need else ""
                nxt = {"at": t.isoformat(), "unit": "episode" if key == "episodes" else "chapter", "index": i + 1,
                       "title": u.get("title") or "", "id": u.get("id"),
                       "early_at": early_at.isoformat() if early_at else "", "early_tier": need, "early_tier_name": tier_name}
        doc[key] = keep
    doc["next_release"] = nxt
    return doc


async def _member_tier(uid: Optional[str]) -> Optional[str]:
    """Le palier de l'abonnement actif du visiteur (None sinon)."""
    if not uid or not await _membership_active(uid):
        return None
    m = await db.memberships.find_one({"user_id": uid, "status": "active"}, {"_id": 0, "tier_id": 1})
    return (m or {}).get("tier_id") or "soutien"


async def _site_tiers() -> List[dict]:
    st = await db.settings.find_one({"key": "site"}, {"_id": 0, "membership_tiers": 1}) or {}
    return st.get("membership_tiers") or SiteSettings().membership_tiers


def _gate_creation(doc: dict, has_access: bool, owned: bool) -> dict:
    """Strip locked chapter content and flag the creation for the frontend paywall."""
    doc["owned"] = owned
    doc["acces_ok"] = bool(has_access)
    is_paid = bool(doc.get("is_paid"))
    free_t = int(doc.get("free_chapters") or 0)  # les N premiers titres sont libres, comme les N premiers chapitres
    for i, tr in enumerate(doc.get("tracks") or []):
        tr["has_audio"] = bool(tr.get("audio_id") or tr.get("has_audio"))
        tr["locked"] = bool(is_paid and not has_access and not tr.get("owned") and i >= free_t)
        if tr["locked"]:
            tr["lyrics"] = ""
    if not is_paid or has_access:
        doc["locked"] = False
        for ch in (doc.get("chapters") or []):
            ch["locked"] = False
        return doc
    free_n = int(doc.get("free_chapters") or 0)
    chapters = doc.get("chapters") or []
    for i, ch in enumerate(chapters):
        if i < free_n:
            ch["locked"] = False
        else:
            ch["locked"] = True
            ch["content"] = ""
            ch["image"] = ""
            ch["planches"] = []
    # Fiche fermée : celui qui n'a pas accès ne voit que l'aperçu (les parties libres) ; le reste n'existe pas pour lui
    if doc.get("fiche") == "fermee":
        cach = 0
        for key in ("chapters", "episodes", "tracks"):
            L = doc.get(key) or []
            if key == "chapters":
                keep = [u for u in L if not u.get("locked")]
            else:
                keep = L[:free_n] if key == "episodes" else [t for t in L if not t.get("locked")]
            cach += len(L) - len(keep)
            doc[key] = keep
        doc["caches"] = cach
    # Film/reader creations without free chapters are fully locked
    doc["locked"] = True
    if doc.get("launch_type") == "chapters" and free_n > 0:
        doc["locked"] = False  # some chapters are readable; per-chapter lock applies
    return doc


async def _viewer_minor(uid: Optional[str]) -> bool:
    """Un compte dont la date de naissance dit moins de 18 ans (les visiteurs anonymes passent par la confirmation d'âge)."""
    if not uid:
        return False
    u = await db.users.find_one({"id": uid}, {"_id": 0, "birthdate": 1})
    return _bd_is_minor((u or {}).get("birthdate"))


def _strip_adult(doc: dict) -> dict:
    """Une œuvre 18+ vue par un compte mineur : rien de son contenu ne part (ni texte, ni vidéo, ni lien)."""
    for ch in (doc.get("chapters") or []):
        ch["content"] = ""; ch["image"] = ""; ch["locked"] = True; ch["planches"] = []
    for tr in (doc.get("tracks") or []):
        tr["lyrics"] = ""; tr["clip_url"] = ""; tr["locked"] = True; tr["owned"] = False
    for ep in (doc.get("episodes") or []):
        for k in ("url", "content", "description", "image"):
            if k in ep:
                ep[k] = ""
    for k in ("film_url", "launch_url", "trailer_url", "intention_text"):
        if doc.get(k):
            doc[k] = ""
    doc["gallery"] = []; doc["has_film"] = False; doc["locked"] = True
    return doc


_HEAVY = ["poster", "bg_image", "gallery", "chapters", "episodes", "tracks", "intention_images", "intention_text"]


def _nz(f):
    return {"$gt": [{"$strLenBytes": {"$ifNull": [f, ""]}}, 0]}


_DUES: Dict[str, float] = {}


async def _sorties_dues() -> None:
    """Les œuvres dont la date de sortie est arrivée passent sur la Station. Regardé à la lecture, au plus toutes les 20 secondes par Station."""
    st = STATION.get(); t = time.monotonic()
    if t - _DUES.get(st, -99) < 20:
        return
    _DUES[st] = t
    cachee = {"$or": [{"brouillon": True}, {"coming_soon": True}]}
    async for old in db.creations.find({**cachee, "sort_le": {"$gt": "", "$lte": now_iso()}}, {"_id": 0, "id": 1, "sort_le": 1, "parutions": 1}):
        # le filtre redit la date : deux lectures en même temps ne la sortent pas deux fois
        await db.creations.update_one({"id": old["id"], "sort_le": old["sort_le"], **cachee},
                                      {"$set": {"brouillon": False, "coming_soon": False, "sort_le": "", "sorti_le": now_iso(), "updated_at": now_iso(),
                                                "parutions": _parutions({**old, "brouillon": True}, {"brouillon": False})}})


def _annoncee(doc: dict) -> dict:
    """Une œuvre annoncée (« Bientôt ») : le public voit sa page, son affiche et sa bande-annonce, jamais son contenu."""
    if not doc.get("coming_soon"):
        return doc
    for k in ("chapters", "episodes", "tracks"):
        doc[k] = []
    for k in ("film_url", "launch_url", "launch_content"):
        doc[k] = ""
    doc["has_film"] = False
    t = _parse_iso(doc.get("sort_le"))
    doc["next_release"] = {"at": t.isoformat(), "unit": "oeuvre", "index": 0, "title": "", "id": doc.get("id")} if t else None
    return doc


async def _deja_sortie(cid: str, uid: Optional[str]) -> None:
    """Le film, les titres et les planches d'un brouillon ou d'une œuvre seulement annoncée ne partent que vers l'artiste."""
    d = await db.creations.find_one({"id": cid}, {"_id": 0, "brouillon": 1, "coming_soon": 1})
    if d and (d.get("brouillon") or d.get("coming_soon")) and not (uid and await _admin_ici(uid)):
        raise HTTPException(404, "Pas encore sorti")


async def _pour_artiste(docs: list) -> list:
    """La liste de l'artiste : ce que chaque œuvre contient, et sa prochaine sortie programmée (titres et dates seulement)."""
    now = datetime.now(timezone.utc); par = {d.id: d for d in docs}
    proj = {"_id": 0, "id": 1, "sort_le": 1, **{f"{k}.{f}": 1 for k in ("chapters", "episodes", "tracks") for f in ("id", "title", "release_at", "masque")}}
    async for d in db.creations.find({}, proj):
        c = par.get(d.get("id"))
        if not c:
            continue
        nxt = None
        for key, unit in (("chapters", "chapter"), ("episodes", "episode"), ("tracks", "track")):
            L = d.get(key) or []
            c.units_count += len(L)
            for i, u in enumerate(L):
                t = _parse_iso(u.get("release_at"))
                if t and t > now and not u.get("masque") and (not nxt or t < _parse_iso(nxt["at"])):
                    nxt = {"at": t.isoformat(), "unit": unit, "index": i + 1, "title": (u.get("title") or "")[:120], "id": u.get("id")}
        c.next_release = nxt
    return docs


async def _light_creations(q: dict) -> list:
    # Flags computed in Mongo so heavy base64 fields never leave the database
    pipe = [{"$match": q}, {"$addFields": {
        "has_poster": _nz("$poster"), "has_bg": _nz("$bg_image"),
        "chapters_count": {"$size": {"$ifNull": ["$chapters", []]}},
        "has_intention": {"$and": [{"$ifNull": ["$intention_enabled", False]}, {"$or": [
            _nz("$intention_text"), {"$gt": [{"$size": {"$ifNull": ["$intention_images", []]}}, 0]}, _nz("$intention_file_id")]}]},
    }}, {"$project": {"_id": 0, **{k: 0 for k in _HEAVY}}}, {"$sort": {"order": 1}}]
    docs = await db.creations.aggregate(pipe, allowDiskUse=True).to_list(1000)
    for d in docs:
        d.update(poster="", bg_image="", gallery=[], chapters=[], episodes=[], tracks=[], intention_images=[], intention_text="")
    return [Creation(**d) for d in docs]


# ---------------- Creations ----------------
@api_router.get("/creations", response_model=List[Creation])
async def list_creations(category: Optional[str] = None, authorization: Optional[str] = Header(None)):
    q: Dict[str, Any] = {"category": category} if category else {}
    # une création en brouillon (pas encore publiée depuis l'Atelier) n'existe que pour l'admin
    await _sorties_dues()
    uid = await _optional_uid(authorization)
    if not (uid and await _admin_ici(uid)):
        q["brouillon"] = {"$ne": True}
        L = await _light_creations(q)
        for c in L:
            if c.coming_soon:
                c.film_url = c.launch_url = c.launch_content = ""; c.has_film = False; c.chapters_count = 0
        return L
    return await _pour_artiste(await _light_creations(q))


@api_router.get("/garde/defi")
async def garde_defi(request: Request):
    """Un défi anti-robot signé (voir garde.py)."""
    rate_limit(request, "garde", 120, 600)
    return garde.defi(_client_ip(request))


@api_router.get("/sorties")
async def recent_releases(days: int = 30):
    """Ce qui vient de sortir (pour qu'Inès l'annonce aux visiteurs) : les chapitres et épisodes dont la sortie programmée
    est passée depuis moins de `days` jours, les œuvres ajoutées récemment, et la prochaine sortie à venir.
    Lecture seule, rien d'autre que des titres et des dates publiques."""
    await _sorties_dues()
    now = datetime.now(timezone.utc); since = now - timedelta(days=max(1, min(int(days or 30), 90)))
    kinds = (("chapters", "chapter"), ("episodes", "episode"), ("tracks", "track"))
    proj = {"_id": 0, "id": 1, "title": 1, "created_at": 1, "parutions": 1, **{f"{k}.{f}": 1 for k, _ in kinds for f in ("id", "title", "release_at", "masque")}}
    out, nxt = [], None
    async for d in db.creations.find({"brouillon": {"$ne": True}, "coming_soon": {"$ne": True}}, proj):
        par = d.get("parutions") or {}
        for key, unit in kinds:
            for i, u in enumerate(d.get(key) or []):
                # la date programmée, sinon le jour où l'unité a été mise en ligne (_parutions)
                t = _parse_iso(u.get("release_at")) or _parse_iso(par.get(u.get("id")))
                if not t or u.get("masque"):
                    continue
                item = {"id": d["id"], "titre": d.get("title") or "", "unit": unit, "index": i + 1, "uid": u.get("id") or "", "title": (u.get("title") or "")[:120], "at": t.isoformat()}
                if since <= t <= now:
                    out.append(item)
                elif t > now and (not nxt or t < _parse_iso(nxt["at"])):
                    nxt = item
        c = _parse_iso(par.get("oeuvre")) or _parse_iso(d.get("created_at"))
        if c and since <= c <= now:
            out.append({"id": d["id"], "titre": d.get("title") or "", "unit": "oeuvre", "index": 0, "uid": "", "title": "", "at": c.isoformat()})
    out.sort(key=lambda x: x["at"], reverse=True)
    return {"recent": out[:24], "next": nxt}


@api_router.get("/creations/{cid}", response_model=Creation)
async def get_creation(cid: str, request: Request, media: bool = False, authorization: Optional[str] = Header(None)):
    await _sorties_dues()
    doc = await db.creations.find_one({"id": cid}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Création introuvable")
    # Resolve viewer entitlement (optional auth) for paywall gating
    uid = await _optional_uid(authorization)
    has_access = await _user_has_access(uid, doc)
    is_admin = False
    if uid:
        is_admin = await _admin_ici(uid)
    if doc.get("brouillon") and not is_admin:
        raise HTTPException(404, "Création introuvable")
    if not has_access and is_admin:
        # admin must always receive full content, otherwise saving the editor would wipe locked chapters
        has_access = True
    if not is_admin:
        doc = _annoncee(_hide_unreleased(doc, await _member_tier(uid), await _site_tiers()))
    if not is_admin and doc.get("rating") == "18" and await _viewer_minor(uid):
        doc = _strip_adult(doc)
    owned = await _user_owns(uid, cid)
    doc = await _titres_du_visiteur(doc, uid, is_admin)
    if media:
        doc["has_poster"] = bool(doc.get("poster"))
        doc["has_bg"] = bool(doc.get("bg_image"))
        doc["chapters_count"] = len(doc.get("chapters") or [])
        doc = _gate_creation(doc, has_access, owned)
        if not is_admin:
            doc = await _filigrane(doc, uid, request, cid)
        return Creation(**doc)
    doc = _gate_creation(_lighten(doc, keep_gallery_chapters=True), has_access, owned)
    if not is_admin:
        doc = await _filigrane(doc, uid, request, cid)
    return Creation(**doc)


async def _filigrane(doc: dict, uid: Optional[str], request: Request, cid: str) -> dict:
    """Le filigrane invisible : chaque lecteur reçoit le texte avec sa propre marque (invisible, elle suit le copier-coller)."""
    parts = [x for x in (doc.get("chapters") or []) + (doc.get("episodes") or []) if isinstance(x, dict) and (x.get("content") or "").strip()]
    if not parts:
        return doc
    try:
        code = await REMPARTS["reader_mark"](uid, request, cid)
        for x in parts:
            x["content"] = watermark_html(x["content"], code)
    except Exception as e:  # noqa: BLE001 — le filigrane ne doit jamais empêcher de lire
        logger.error("filigrane: %s", e)
    return doc


_THUMBS: Dict[str, bytes] = {}
_VIGN: Dict[str, bytes] = {}          # les affiches réduites, prêtes à partir (sans relire l'image d'origine)
_VIGN_EN_COURS: Dict[str, "asyncio.Lock"] = {}
_VIGN_FILE = asyncio.Semaphore(2)     # deux images à la fois : le reste de la Station garde le processeur
LARGEURS = (200, 400, 640, 900, 1200)


async def _vignette(cid: str, w: int, v: str) -> Optional[bytes]:
    """L'affiche réduite. 25 déc. : elle se fabriquait à chaque demande, en arrêtant tout le serveur ; quinze affiches d'un coup
    et la Station ne répondait plus. Maintenant : quelques largeurs seulement, dans un fil à part, une seule fois, gardée en base."""
    w = next((x for x in LARGEURS if x >= w), LARGEURS[-1])
    k = f"{STATION.get()}|{cid}|{w}|{v}"
    if k in _VIGN:
        return _VIGN[k]
    verrou = _VIGN_EN_COURS.setdefault(k, asyncio.Lock())
    try:
        async with verrou:
            if k in _VIGN:
                return _VIGN[k]
            g = await db.vignettes.find_one({"cid": cid, "w": w, "v": v}, {"_id": 0, "data": 1})
            out = bytes(g["data"]) if g and g.get("data") else None
            if out is None:
                doc = await db.creations.find_one({"id": cid}, {"_id": 0, "poster": 1})
                src = (doc or {}).get("poster") or ""
                if not src.startswith("data:"):
                    return None
                async with _VIGN_FILE:
                    out = await asyncio.to_thread(_thumb, src, w)
                if not out:
                    return None
                await db.vignettes.delete_many({"cid": cid, "w": w})
                await db.vignettes.insert_one({"id": uuid.uuid4().hex, "cid": cid, "w": w, "v": v, "data": out})
            while len(_VIGN) >= 400:
                _VIGN.pop(next(iter(_VIGN)))
            _VIGN[k] = out
            return out
    finally:
        _VIGN_EN_COURS.pop(k, None)


def _thumb(data: str, w: int) -> Optional[bytes]:
    """Miniature JPEG d'une image data URI (cache mémoire)."""
    if not data or not data.startswith("data:"):
        return None
    key = f"{hash(data)}:{w}"
    if key in _THUMBS:
        return _THUMBS[key]
    from PIL import Image
    try:
        img = Image.open(io.BytesIO(base64.b64decode(data.split(",", 1)[1])))
        img.thumbnail((w, w * 2))
        if img.mode not in ("RGB", "L"):
            bg = Image.new("RGB", img.size, (8, 10, 16))
            bg.paste(img, mask=img.convert("RGBA").split()[-1])
            img = bg
        buf = io.BytesIO()
        img.save(buf, "JPEG", quality=82, optimize=True, progressive=True)
    except Exception:
        return None
    if len(_THUMBS) > 300:
        _THUMBS.clear()
    _THUMBS[key] = buf.getvalue()
    return _THUMBS[key]


@api_router.get("/creations/{cid}/poster")
async def get_creation_poster(cid: str, w: Optional[int] = None):
    if w:
        tete = await db.creations.find_one({"id": cid}, {"_id": 0, "updated_at": 1})
        if not tete:
            raise HTTPException(404, "Création introuvable")
        small = await _vignette(cid, max(120, min(w, 1200)), str(tete.get("updated_at") or ""))
        if small:
            return Response(content=small, media_type="image/jpeg", headers={"Cache-Control": "public, max-age=604800"})
    doc = await db.creations.find_one({"id": cid}, {"_id": 0, "poster": 1})
    if not doc:
        raise HTTPException(404, "Création introuvable")
    return _serve_image(doc.get("poster"))


@api_router.get("/creations/{cid}/bg")
async def get_creation_bg(cid: str):
    doc = await db.creations.find_one({"id": cid}, {"_id": 0, "bg_image": 1})
    if not doc:
        raise HTTPException(404, "Création introuvable")
    return _serve_image(doc.get("bg_image"))


def _norm_acces(data: dict) -> dict:
    """Le mode d'accès décide de is_paid (gardé pour tout ce qui le lit déjà)."""
    a = data.get("acces") or ""
    if a not in ("", "libre", "achat", "abonnement", "les_deux"):
        a = ""
    data["acces"] = a
    if a:
        data["is_paid"] = a != "libre"
    if data.get("fiche") not in ("ouverte", "fermee"):
        data["fiche"] = "ouverte"
    data["acces_palier"] = re.sub(r"[^a-z0-9_-]", "", str(data.get("acces_palier") or "").lower())[:40]
    return data


def _acces_de(doc: dict) -> str:
    a = doc.get("acces") or ""
    return a if a else ("les_deux" if doc.get("is_paid") else "libre")


@api_router.post("/creations", response_model=Creation, status_code=201)
async def create_creation(payload: CreationInput, _admin=Depends(require_admin)):
    obj = Creation(**_norm_acces(payload.model_dump()))
    for c in obj.chapters or []:  # une œuvre neuve n'a pas encore de planches : elles arrivent par leur envoi
        c.planches, c.pages = [], 0
    await db.creations.insert_one(obj.model_dump())
    if obj.credits:
        await _credits.accorder(obj.id)
        obj.credits = (await db.creations.find_one({"id": obj.id}, {"_id": 0, "credits": 1}))["credits"]
    return obj


PROTECTED_CONTENT_FIELDS = ("episodes", "chapters", "tracks", "gallery", "poster", "bg_image", "intention_images", "intention_text")


MAX_VERSIONS = 20


async def _snapshot_creation(doc: dict, raison: str = ""):
    """Garde une copie de la création avant chaque modification (20 dernières), avec ce qui allait changer."""
    cid = doc["id"]
    await db.creation_versions.insert_one({
        "id": str(uuid.uuid4()), "creation_id": cid, "saved_at": now_iso(), "title": doc.get("title", ""),
        "episodes_count": len(doc.get("episodes") or []), "chapters_count": len(doc.get("chapters") or []), "snapshot": doc,
        "raison": (raison or "")[:80], "brouillon": bool(doc.get("brouillon")),
    })
    old_ids = [v["id"] async for v in db.creation_versions.find({"creation_id": cid}, {"_id": 0, "id": 1}).sort("saved_at", -1).skip(MAX_VERSIONS)]
    if old_ids:
        await db.creation_versions.delete_many({"id": {"$in": old_ids}})


@api_router.get("/creations/{cid}/versions")
async def list_creation_versions(cid: str, _admin=Depends(require_admin)):
    return await db.creation_versions.find({"creation_id": cid}, {"_id": 0, "snapshot": 0}).sort("saved_at", -1).to_list(MAX_VERSIONS)


@api_router.post("/creations/{cid}/versions/{vid}/restore", response_model=Creation)
async def restore_creation_version(cid: str, vid: str, _admin=Depends(require_admin)):
    v = await db.creation_versions.find_one({"id": vid, "creation_id": cid}, {"_id": 0})
    cur = await db.creations.find_one({"id": cid}, {"_id": 0})
    if not v or not cur:
        raise HTTPException(404, "Version introuvable")
    await _snapshot_creation(cur, "avant un retour en arrière")  # la version actuelle reste récupérable
    snap = {k: val for k, val in v["snapshot"].items() if k != "id"}
    snap["sort_le"] = ""  # une ancienne date ne remet rien en ligne
    snap["brouillon"] = bool(snap.get("brouillon"))  # une version d'avant le brouillon était en ligne : elle le redevient
    snap["updated_at"] = now_iso()
    if (snap.get("affiche") or {}).get("v") != (cur.get("affiche") or {}).get("v"):  # ses vidéos ont été remplacées depuis : l'image revient, sans elles
        snap["affiche"] = {}
        await affiche_api.oublier(db, cid)
    await db.creations.update_one({"id": cid}, {"$set": snap})
    return Creation(**await db.creations.find_one({"id": cid}, {"_id": 0}))


def _parutions(old: dict, data: dict) -> dict:
    """Le jour où chaque chapitre, épisode ou titre est arrivé en ligne (et l'œuvre, à sa sortie du brouillon) : pour « Dernières sorties »."""
    par = dict(old.get("parutions") or {})
    if data.get("brouillon"):
        return par
    now = now_iso()
    if old.get("brouillon"):  # l'œuvre entière sort : une seule nouvelle, pas une par chapitre
        par.setdefault("oeuvre", now)
        return par
    for k in ("chapters", "episodes", "tracks"):
        av = {u.get("id"): u for u in old.get(k) or []}
        titres = {(u.get("title") or "").strip().lower() for u in av.values()}
        for u in data.get(k) or []:
            a = av.get(u.get("id"))
            if u.get("release_at") or u.get("masque") or not u.get("id"):
                continue
            if (a is None and (u.get("title") or "").strip().lower() not in titres) or (a and _parse_iso(a.get("release_at")) and _parse_iso(a["release_at"]) > datetime.now(timezone.utc)):
                par[u["id"]] = now
    return dict(list(par.items())[-600:])


@api_router.put("/creations/{cid}", response_model=Creation)
async def update_creation(cid: str, payload: CreationInput, allow_clear: int = 0, _admin=Depends(require_admin)):
    old = await db.creations.find_one({"id": cid}, {"_id": 0})
    if not old:
        raise HTTPException(404, "Création introuvable")
    await _snapshot_creation(old, "avant un enregistrement")
    data = payload.model_dump()
    # garde-fou : un enregistrement ne vide jamais épisodes/chapitres/images existants sans demande explicite
    if not allow_clear:
        for k in PROTECTED_CONTENT_FIELDS:
            if not data.get(k) and old.get(k):
                data[k] = old[k]
    pl = {c.get("id"): (c.get("planches") or [], int(c.get("pages") or 0)) for c in (old.get("chapters") or [])}
    for c in data.get("chapters") or []:  # les planches ne changent que par leur envoi (planches.py)
        c["planches"], c["pages"] = pl.get(c.get("id"), ([], 0))
    if data.get("sens_lecture") not in ("", "ltr", "rtl", "vertical"):
        data["sens_lecture"] = ""
    _norm_acces(data)
    # un titre garde son fichier tant qu'on ne l'a pas remplacé (le formulaire ne le vide jamais exprès)
    old_au = {t.get("id"): t.get("audio_id") for t in (old.get("tracks") or [])}
    for t in data.get("tracks") or []:
        if not t.get("audio_id") and old_au.get(t.get("id")):
            t["audio_id"] = old_au[t["id"]]
    data["updated_at"] = now_iso()
    if (old.get("affiche") or {}).get("v") and (data.get("poster") or "") != (old.get("poster") or ""):  # une autre image à la place de l'affiche composée
        data["affiche"] = {}
        await affiche_api.oublier(db, cid)
    data["parutions"] = _parutions(old, data)
    if not data.get("brouillon") and not data.get("coming_soon"):
        data["sort_le"] = ""  # déjà sur la Station : plus de date de sortie en attente
    await db.creations.update_one({"id": cid}, {"$set": data})
    if data.get("credits") or old.get("credits"):
        await _credits.accorder(cid)
    doc = await db.creations.find_one({"id": cid}, {"_id": 0})
    return Creation(**doc)


class BrouillonInput(BaseModel):
    brouillon: bool
    sortie: bool = False  # le geste « Publier » ou « Dépublier » : une œuvre annoncée sort vraiment, ou se retire vraiment


# l'interrupteur Brouillon / Sur ma Station : ne touche qu'à ce champ (rien d'autre n'est renvoyé, rien ne peut être vidé)
@api_router.put("/creations/{cid}/brouillon")
async def set_brouillon(cid: str, payload: BrouillonInput, _admin=Depends(require_admin)):
    old = await db.creations.find_one({"id": cid}, {"_id": 0})
    if not old:
        raise HTTPException(404, "Création introuvable")
    if bool(old.get("brouillon")) != bool(payload.brouillon):  # noté dans l'historique : on peut revenir en arrière
        await _snapshot_creation(old, "avant le passage en brouillon" if payload.brouillon else "avant la mise en ligne")
    await db.creations.update_one({"id": cid}, {"$set": {"brouillon": bool(payload.brouillon), **({"coming_soon": False, "sort_le": ""} if payload.sortie else {}), "sorti_le": "", "updated_at": now_iso(), "parutions": _parutions(old, {**old, "brouillon": bool(payload.brouillon)})}})
    if old.get("credits"):
        await _credits.accorder(cid)
    return {"ok": True, "brouillon": bool(payload.brouillon)}


MOIS = ("", "Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre")


class SortieInput(BaseModel):
    le: str = Field("", max_length=40)
    age: str = Field("", max_length=4)       # à partir de quel âge, si l'œuvre ne le dit pas encore
    annonce: bool = False                    # le public la voit déjà, en « Bientôt »
    mois: str = Field("", max_length=12)     # le mois et l'année écrits sur sa page (l'heure de l'artiste, pas celle du serveur)
    annee: str = Field("", max_length=4)


# la date de sortie d'une œuvre pas encore sortie, et ce que le public en voit d'ici là (rien, ou « Bientôt »).
# Le jour venu, _sorties_dues la met sur la Station. Sans date ni annonce, elle redevient un simple brouillon.
@api_router.put("/creations/{cid}/sortie")
async def set_sortie(cid: str, payload: SortieInput, _admin=Depends(require_admin)):
    old = await db.creations.find_one({"id": cid}, {"_id": 0, "brouillon": 1, "coming_soon": 1, "rating": 1})
    if not old:
        raise HTTPException(404, "Création introuvable")
    if not old.get("brouillon") and not old.get("coming_soon"):
        raise HTTPException(409, "Cette œuvre est déjà sur ta Station")
    le = ""
    if payload.le:
        t = _parse_iso(payload.le)
        if not t:
            raise HTTPException(422, "Cette date n'est pas lisible")
        if t <= datetime.now(timezone.utc) or t.year > 2100:
            raise HTTPException(422, "Choisis une date à venir")
        le = t.astimezone(timezone.utc).isoformat()
    mois = payload.mois if payload.mois in MOIS else ""
    annee = payload.annee if payload.annee.isdigit() else ""
    new = {"sort_le": le, "coming_soon": bool(payload.annonce), "brouillon": not payload.annonce, "release_month": mois, "release_year": annee, "sorti_le": "", "updated_at": now_iso()}
    if payload.age in RATINGS and not old.get("rating"):
        new["rating"] = payload.age
    await db.creations.update_one({"id": cid}, {"$set": new})
    await _credits.accorder(cid)
    return {"ok": True, **new}


@api_router.delete("/creations/{cid}")
async def delete_creation(cid: str, _admin=Depends(require_admin)):
    res = await db.creations.delete_one({"id": cid})
    if res.deleted_count == 0:
        raise HTTPException(404, "Création introuvable")
    await db.vignettes.delete_many({"cid": cid})
    await db.credits_vivants.delete_many({"de": STATION.get(), "cid": cid})
    await db.media.delete_many({"creation_id": cid})
    await db.reading_media.delete_many({"creation_id": cid})
    await db.chapter_media.delete_many({"creation_id": cid})
    await db.media_assets.delete_many({"creation_id": cid})
    await db.film_media.delete_many({"creation_id": cid})
    await db.affiches.delete_many({"creation_id": cid})
    await db.planches.delete_many({"creation_id": cid})
    await db.comments.delete_many({"creation_id": cid})
    return {"ok": True}


@api_router.post("/creations/{cid}/audio")
async def upload_audio(cid: str, file: UploadFile = File(...), _admin=Depends(require_admin)):
    if not await db.creations.find_one({"id": cid}):
        raise HTTPException(404, "Création introuvable")
    data = await file.read()
    if len(data) > MAX_AUDIO_BYTES:
        raise HTTPException(413, "Fichier audio trop volumineux (max 12 Mo)")
    b64 = base64.b64encode(data).decode("utf-8")
    await db.media.update_one({"creation_id": cid},
        {"$set": {"creation_id": cid, "data": b64, "content_type": file.content_type or "audio/mpeg"}}, upsert=True)
    await db.creations.update_one({"id": cid}, {"$set": {"has_audio": True}})
    return {"ok": True}


@api_router.get("/creations/{cid}/audio")
async def stream_audio(cid: str, request: Request):
    media = await db.media.find_one({"creation_id": cid}, {"_id": 0})
    if not media:
        raise HTTPException(404, "Aucune ambiance")
    return ranged(request, base64.b64decode(media["data"]), media.get("content_type", "audio/mpeg"))


@api_router.delete("/creations/{cid}/audio")
async def delete_audio(cid: str, _admin=Depends(require_admin)):
    await db.media.delete_many({"creation_id": cid})
    await db.creations.update_one({"id": cid}, {"$set": {"has_audio": False}})
    return {"ok": True}


@api_router.post("/creations/{cid}/video")
async def upload_video(cid: str, kind: str = Form("film"), file: UploadFile = File(...), v: str = Form(""), _admin=Depends(require_admin)):
    anime = kind in affiche_api.GENRES  # l'affiche qui bouge (sa page, la une) : petite, muette, liée à une version de l'affiche
    if kind not in ("film", "trailer") and not anime:
        raise HTTPException(400, "Type de vidéo invalide")
    cr = await db.creations.find_one({"id": cid}, {"_id": 0, "affiche": 1})
    if cr is None:
        raise HTTPException(404, "Création introuvable")
    if anime:
        if (file.content_type or "").split(";")[0] not in affiche_api.FILMS:
            raise HTTPException(400, "L'affiche animée doit être une vidéo MP4 ou WebM")
        if not v or ((cr.get("affiche") or {}).get("v") != v):
            raise HTTPException(409, "L'affiche a changé entre-temps")
    data = await file.read(affiche_api.MAX_FILM + 1) if anime else await file.read()
    if anime and len(data) > affiche_api.MAX_FILM:
        raise HTTPException(413, "Affiche animée trop lourde")
    if len(data) > MAX_VIDEO_BYTES:
        raise HTTPException(413, "Vidéo trop volumineuse (max 200 Mo). Utilise plutôt un lien.")
    ext = affiche_api.FILMS[file.content_type.split(";")[0]] if anime else (file.filename.rsplit(".", 1)[-1] if file.filename and "." in file.filename else "mp4").lower()
    path = f"{OBJ_APP_NAME}/videos/{cid}/{kind}-{uuid.uuid4()}.{ext}"
    ct = (file.content_type or "video/mp4").split(";")[0] if anime else file.content_type or "video/mp4"
    result = await _storage_put(path, data, ct)
    await db.film_media.update_one({"creation_id": cid, "kind": kind},
        {"$set": {"creation_id": cid, "kind": kind, "storage_path": result["path"], "content_type": ct, "size": len(data)}}, upsert=True)
    if anime:  # la version ne change pas : si l'affiche a été refaite pendant l'envoi, ce drapeau ne se pose pas
        await db.creations.update_one({"id": cid, "affiche.v": v}, {"$set": {"affiche." + affiche_api.GENRES[kind]: True}})
        return {"ok": True}
    field = "has_film" if kind == "film" else "has_trailer"
    await db.creations.update_one({"id": cid}, {"$set": {field: True, "updated_at": now_iso()}})
    return {"ok": True}


@api_router.get("/creations/{cid}/video")
async def stream_video(cid: str, request: Request, kind: str = "film", t: str = "", l: str = "", authorization: Optional[str] = Header(None)):
    rec = await db.film_media.find_one({"creation_id": cid, "kind": kind}, {"_id": 0})
    if not rec:
        raise HTTPException(404, "Aucune vidéo")
    if l:  # un lien éphémère : signé par le serveur pour ce compte et ce film, il expire après la séance
        luid = check_link(cid, kind, l)
        if not luid:
            raise HTTPException(403, "Ce lien a expiré : rouvre le film depuis la Station.")
        authorization = f"Bearer {_mint_token(luid, '')}"; t = ""
    if kind == "film":
        await _deja_sortie(cid, await _optional_uid(authorization or (f"Bearer {t}" if t else None)))
        doc = await db.creations.find_one({"id": cid}, {"_id": 0, "id": 1, "is_paid": 1, "acces": 1, "acces_palier": 1, "free_chapters": 1, "rating": 1})
        if doc and doc.get("rating") == "18":
            vid = await _optional_uid(authorization or (f"Bearer {t}" if t else None))
            if await _viewer_minor(vid):
                raise HTTPException(403, "Œuvre réservée aux adultes")
        if doc and doc.get("is_paid"):
            uid = await _optional_uid(authorization or (f"Bearer {t}" if t else None))
            ok = await _user_has_access(uid, doc)
            if not ok and uid:
                ok = await _admin_ici(uid)
            if not ok:
                raise HTTPException(403, "Débloque l'œuvre pour la regarder")
    content, ct = await _storage_get(rec["storage_path"])
    return ranged(request, content, rec.get("content_type", ct))


@api_router.post("/creations/{cid}/video/link")
async def video_link(cid: str, request: Request, kind: str = "film", authorization: Optional[str] = Header(None)):
    """Un lien éphémère pour lire le film : mêmes vérifications que la lecture, sans jeton de compte dans l'adresse."""
    rec = await db.film_media.find_one({"creation_id": cid, "kind": kind}, {"_id": 0, "creation_id": 1})
    if not rec:
        raise HTTPException(404, "Aucune vidéo")
    uid = await _optional_uid(authorization)
    if kind == "film":
        await _deja_sortie(cid, uid)
    doc = await db.creations.find_one({"id": cid}, {"_id": 0, "id": 1, "is_paid": 1, "acces": 1, "acces_palier": 1, "free_chapters": 1, "rating": 1})
    if doc and doc.get("rating") == "18" and await _viewer_minor(uid):
        raise HTTPException(403, "Œuvre réservée aux adultes")
    if doc and doc.get("is_paid") and kind == "film":
        ok = await _user_has_access(uid, doc)
        if not ok and uid:
            ok = await _admin_ici(uid)
        if not ok:
            raise HTTPException(403, "Débloque l'œuvre pour la regarder")
    return {"url": f"/api/creations/{cid}/video?kind={kind}&l={sign_link(cid, kind, uid or 'anon')}"}


# ---------------- Les titres d'un album ----------------
EXTRAIT_S = 30  # la longueur d'un extrait


async def _titre(cid: str, tid: str):
    doc = await db.creations.find_one({"id": cid}, {"_id": 0, "id": 1, "is_paid": 1, "acces": 1, "acces_palier": 1, "rating": 1, "tracks": 1, "launch_type": 1, "free_chapters": 1, "fiche": 1})
    tr = next((t for t in ((doc or {}).get("tracks") or []) if t.get("id") == tid), None)
    if not doc or not tr or not tr.get("audio_id"):
        raise HTTPException(404, "Titre introuvable")
    return doc, tr


async def _titre_entier(uid: Optional[str], doc: dict, tid: str) -> bool:
    """Le titre entier : œuvre gratuite, album acheté, abonnement, titre acheté seul, ou l'admin."""
    if not doc.get("is_paid"):
        return True
    idx = next((i for i, t in enumerate(doc.get("tracks") or []) if t.get("id") == tid), 99999)
    if idx < int(doc.get("free_chapters") or 0):
        return True
    if not uid:
        return False
    if await _user_has_access(uid, doc) or await _user_owns(uid, f"{doc['id']}#{tid}"):
        return True
    return await _admin_ici(uid)


@api_router.post("/creations/{cid}/tracks/{tid}/link")
async def track_link(cid: str, tid: str, request: Request, authorization: Optional[str] = Header(None)):
    """Un lien éphémère pour écouter un titre : entier si on y a droit, sinon l'extrait de 30 secondes."""
    rate_limit(request, "titre", 240, 600)
    doc, tr = await _titre(cid, tid)
    uid = await _optional_uid(authorization)
    await _deja_sortie(cid, uid)
    if doc.get("rating") == "18" and await _viewer_minor(uid):
        raise HTTPException(403, "Œuvre réservée aux adultes")
    entier = await _titre_entier(uid, doc, tid)
    mode = "entier" if entier else "extrait"
    if not entier and doc.get("fiche") == "fermee":
        raise HTTPException(403, "Ce titre s'ouvre avec l'album")
    if not entier and not (tr.get("duration") or 0) > 0:
        raise HTTPException(403, "Pas d'extrait pour ce titre : débloque-le pour l'écouter")
    url = f"/api/creations/{cid}/tracks/{tid}/audio?m={mode}&l={sign_link(cid, 'titre:' + tid + ':' + mode, uid or 'anon')}"
    return {"url": url, "entier": entier, "extrait": None if entier else EXTRAIT_S}


@api_router.post("/creations/{cid}/tracks/{tid}/download")
async def track_download_link(cid: str, tid: str, request: Request, authorization: Optional[str] = Header(None)):
    """Télécharger un titre : seulement ceux qui l'ont acheté (l'album ou le titre seul). L'abonnement fait écouter, il ne fait pas posséder."""
    rate_limit(request, "titre-dl", 60, 600)
    doc, tr = await _titre(cid, tid)
    uid = await _optional_uid(authorization)
    if not uid:
        raise HTTPException(401, "Connecte-toi pour télécharger")
    ok = await _user_owns(uid, cid) or await _user_owns(uid, f"{cid}#{tid}") or await _admin_ici(uid)
    if not ok:
        raise HTTPException(403, "Le téléchargement est pour ceux qui ont acheté le titre ou l'album")
    return {"url": f"/api/creations/{cid}/tracks/{tid}/audio?m=dl&l={sign_link(cid, 'titre:' + tid + ':dl', uid)}"}


@api_router.get("/creations/{cid}/tracks/{tid}/audio")
async def track_audio(cid: str, tid: str, request: Request, m: str = "extrait", l: str = ""):
    if m not in ("entier", "extrait", "dl") or not check_link(cid, "titre:" + tid + ":" + m, l):
        raise HTTPException(403, "Ce lien a expiré : relance le titre depuis la Station.")
    doc, tr = await _titre(cid, tid)
    a = await db.media_assets.find_one({"id": tr["audio_id"], "creation_id": cid, "kind": "track"}, {"_id": 0})
    if not a:
        raise HTTPException(404, "Titre introuvable")
    data = base64.b64decode(a["data"])
    ct = (a.get("content_type") or "audio/mpeg").lower()
    if not ct.startswith("audio/"):
        raise HTTPException(404, "Titre introuvable")
    h = {"Cache-Control": "private, no-store"}
    if m == "dl":
        ext = {"audio/mpeg": "mp3", "audio/mp3": "mp3", "audio/wav": "wav", "audio/x-wav": "wav", "audio/flac": "flac", "audio/ogg": "ogg", "audio/mp4": "m4a", "audio/aac": "aac"}.get(ct, "mp3")
        nom = re.sub(r'[^\w \-.]', "", f"{tr.get('title') or 'titre'}")[:80].strip() or "titre"
        return Response(content=data, media_type=ct, headers={**h, "Content-Disposition": f'attachment; filename="{nom}.{ext}"'})
    if m == "entier":
        return ranged(request, data, ct, h)
    # l'extrait : seulement un morceau du fichier (le reste ne quitte jamais le serveur). Un MP3 se relit depuis n'importe quel octet.
    dur = float(tr.get("duration") or 0)
    if dur <= 0 or ct not in ("audio/mpeg", "audio/mp3"):
        raise HTTPException(403, "Pas d'extrait pour ce titre")
    start = max(0.0, min(float(tr.get("preview_start") or 0), max(0.0, dur - EXTRAIT_S)))
    n = len(data); a0 = int(n * start / dur); a1 = min(n, a0 + int(n * min(EXTRAIT_S, dur) / dur))
    return ranged(request, data[a0:a1], "audio/mpeg", h)


@api_router.delete("/creations/{cid}/video")
async def delete_video(cid: str, kind: str = "film", _admin=Depends(require_admin)):
    if kind not in ("film", "trailer"):  # l'affiche animée part avec son affiche
        raise HTTPException(400, "Type de vidéo invalide")
    await db.film_media.delete_many({"creation_id": cid, "kind": kind})
    field = "has_film" if kind == "film" else "has_trailer"
    await db.creations.update_one({"id": cid}, {"$set": {field: False}})
    return {"ok": True}


@api_router.post("/creations/{cid}/reading-audio")
async def upload_reading_audio(cid: str, file: UploadFile = File(...), _admin=Depends(require_admin)):
    if not await db.creations.find_one({"id": cid}):
        raise HTTPException(404, "Création introuvable")
    data = await file.read()
    if len(data) > MAX_AUDIO_BYTES:
        raise HTTPException(413, "Fichier audio trop volumineux (max 12 Mo)")
    b64 = base64.b64encode(data).decode("utf-8")
    await db.reading_media.update_one({"creation_id": cid},
        {"$set": {"creation_id": cid, "data": b64, "content_type": file.content_type or "audio/mpeg"}}, upsert=True)
    await db.creations.update_one({"id": cid}, {"$set": {"has_reading_audio": True}})
    return {"ok": True}


@api_router.get("/creations/{cid}/reading-audio")
async def stream_reading_audio(cid: str, request: Request):
    media = await db.reading_media.find_one({"creation_id": cid}, {"_id": 0})
    if not media:
        raise HTTPException(404, "Aucune musique de lecture")
    return ranged(request, base64.b64decode(media["data"]), media.get("content_type", "audio/mpeg"))


@api_router.delete("/creations/{cid}/reading-audio")
async def delete_reading_audio(cid: str, _admin=Depends(require_admin)):
    await db.reading_media.delete_many({"creation_id": cid})
    await db.creations.update_one({"id": cid}, {"$set": {"has_reading_audio": False}})
    return {"ok": True}


# ---------------- Per-chapter reading music ----------------
async def _set_chapter_music(cid: str, chid: str, value: bool):
    cr = await db.creations.find_one({"id": cid})
    if not cr:
        raise HTTPException(404, "Création introuvable")
    chapters = cr.get("chapters", [])
    if not any((c.get("id") == chid) for c in chapters):
        raise HTTPException(404, "Chapitre introuvable")
    for c in chapters:
        if c.get("id") == chid:
            c["has_music"] = value
    await db.creations.update_one({"id": cid}, {"$set": {"chapters": chapters}})


@api_router.post("/creations/{cid}/chapters/{chid}/audio")
async def upload_chapter_audio(cid: str, chid: str, file: UploadFile = File(...), _admin=Depends(require_admin)):
    data = await file.read()
    if len(data) > MAX_AUDIO_BYTES:
        raise HTTPException(413, "Fichier audio trop volumineux (max 12 Mo)")
    await _set_chapter_music(cid, chid, True)
    b64 = base64.b64encode(data).decode("utf-8")
    await db.chapter_media.update_one({"creation_id": cid, "chapter_id": chid},
        {"$set": {"creation_id": cid, "chapter_id": chid, "data": b64, "content_type": file.content_type or "audio/mpeg"}}, upsert=True)
    return {"ok": True}


@api_router.get("/creations/{cid}/chapters/{chid}/audio")
async def stream_chapter_audio(cid: str, chid: str, request: Request):
    media = await db.chapter_media.find_one({"creation_id": cid, "chapter_id": chid}, {"_id": 0})
    if not media:
        raise HTTPException(404, "Aucune musique de chapitre")
    return ranged(request, base64.b64decode(media["data"]), media.get("content_type", "audio/mpeg"))


@api_router.delete("/creations/{cid}/chapters/{chid}/audio")
async def delete_chapter_audio(cid: str, chid: str, _admin=Depends(require_admin)):
    await db.chapter_media.delete_many({"creation_id": cid, "chapter_id": chid})
    await _set_chapter_music(cid, chid, False)
    return {"ok": True}


# ---------------- Inline media assets (images + music cues placed in chapters) ----------------
@api_router.post("/creations/{cid}/assets")
async def upload_asset(cid: str, file: UploadFile = File(...), _admin=Depends(require_admin), kind: str = Form("image"), name: str = Form("")):
    data = await file.read()
    if len(data) > MAX_AUDIO_BYTES:
        raise HTTPException(413, "Fichier trop volumineux (max 12 Mo)")
    aid = str(uuid.uuid4())
    b64 = base64.b64encode(data).decode("utf-8")
    default_ct = "image/jpeg" if kind == "image" else "audio/mpeg"
    doc = {"id": aid, "creation_id": cid, "kind": kind, "name": name or file.filename or "media",
           "content_type": file.content_type or default_ct, "data": b64, "created_at": now_iso()}
    await db.media_assets.insert_one(doc)
    return {"id": aid, "kind": kind, "name": doc["name"], "content_type": doc["content_type"]}


@api_router.get("/creations/{cid}/assets")
async def list_assets(cid: str):
    cur = db.media_assets.find({"creation_id": cid}, {"_id": 0, "data": 0}).sort("created_at", 1)
    return [a async for a in cur]


_SAFE_IMAGE_TYPES = {"image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp", "image/avif"}


@api_router.get("/assets/{aid}")
async def get_asset(aid: str, request: Request, dl: int = 0):
    a = await db.media_assets.find_one({"id": aid}, {"_id": 0})
    if not a or a.get("kind") == "track":  # un titre d'album ne sort que par son lien éphémère (achat vérifié)
        raise HTTPException(404, "Média introuvable")
    headers = {"Cache-Control": "public, max-age=31536000, immutable"}
    ct = (a.get("content_type") or "application/octet-stream").lower()
    if not (ct in _SAFE_IMAGE_TYPES or ct.startswith(("audio/", "video/")) or ct == "application/pdf"):
        # HTML, SVG, XML… servis sur notre domaine exécuteraient du script : on force le téléchargement
        dl = 1
        a = {**a, "content_type": "application/octet-stream"}
    if dl:
        safe = (a.get("name") or "dossier").replace('"', "")
        headers["Content-Disposition"] = f'attachment; filename="{safe}"'
    return ranged(request, base64.b64decode(a["data"]), a.get("content_type", "application/octet-stream"), headers)


@api_router.delete("/assets/{aid}")
async def delete_asset(aid: str, _admin=Depends(require_admin)):
    await db.media_assets.delete_one({"id": aid})
    return {"ok": True}


# ---------------- Categories ----------------
# Les rayons de départ d'une nouvelle Station : neutres (pas ceux de Brichel), l'artiste les renomme ou les retire dans ses paramètres.
STATION_CATEGORIES = [
    {"key": "livres", "label": "Livres", "kanji": "", "order": 1},
    {"key": "bd", "label": "BD et mangas", "kanji": "", "order": 2},
    {"key": "arts", "label": "Arts visuels", "kanji": "", "order": 3},
    {"key": "films", "label": "Films et séries", "kanji": "", "order": 4},
    {"key": "musique", "label": "Musique", "kanji": "", "order": 5},
    {"key": "avenir", "label": "À venir", "kanji": "", "order": 6},
]


@api_router.get("/categories", response_model=List[Category])
async def list_categories():
    # une Station qui vient d'ouvrir n'a encore aucun rayon : sans eux, sa première création n'apparaîtrait nulle part sur son accueil
    if STATION.get() != DEFAULT_STATION and await db.categories.count_documents({}) == 0:
        await db.categories.insert_many([Category(**c).model_dump() for c in STATION_CATEGORIES])
    docs = await db.categories.find({}, {"_id": 0}).sort("order", 1).to_list(200)
    return [Category(**d) for d in docs]


@api_router.post("/categories", response_model=Category, status_code=201)
async def create_category(payload: CategoryInput, _admin=Depends(require_admin)):
    key = payload.key or slugify(payload.label)
    if await db.categories.find_one({"key": key}):
        key = f"{key}-{str(uuid.uuid4())[:4]}"
    obj = Category(key=key, label=payload.label, kanji=payload.kanji or "", order=payload.order)
    await db.categories.insert_one(obj.model_dump())
    return obj


@api_router.put("/categories/{cid}", response_model=Category)
async def update_category(cid: str, payload: CategoryInput, _admin=Depends(require_admin)):
    existing = await db.categories.find_one({"id": cid}, {"_id": 0})
    if not existing:
        raise HTTPException(404, "Catégorie introuvable")
    data = {"label": payload.label, "kanji": payload.kanji or "", "order": payload.order}
    await db.categories.update_one({"id": cid}, {"$set": data})
    doc = await db.categories.find_one({"id": cid}, {"_id": 0})
    return Category(**doc)


@api_router.delete("/categories/{cid}")
async def delete_category(cid: str, _admin=Depends(require_admin)):
    res = await db.categories.delete_one({"id": cid})
    if res.deleted_count == 0:
        raise HTTPException(404, "Catégorie introuvable")
    return {"ok": True}


# ---------------- Comments ----------------
@api_router.get("/creations/{cid}/comments", response_model=List[Comment])
async def list_comments(cid: str):
    docs = await db.comments.find({"creation_id": cid}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return [Comment(**d) for d in docs]


@api_router.post("/comments", response_model=Comment, status_code=201)
async def create_comment(payload: CommentInput, request: Request, authorization: Optional[str] = Header(None)):
    rate_limit(request, "comment", 6, 60)
    garde.verifier(request)
    rate_limit(request, "comment-day", 80, 86400)
    if not payload.name.strip() or not payload.text.strip():
        raise HTTPException(400, "Nom et commentaire requis")
    payload.name = payload.name.strip()[:60]
    if _pseudo_interdit(payload.name):
        raise HTTPException(400, "Ce nom n'est pas accepté sur la Station. Choisis-en un autre.")
    payload.text = payload.text.strip()[:4000]
    payload.episode_label = (payload.episode_label or "")[:120]
    if not await db.creations.find_one({"id": payload.creation_id}, {"_id": 0, "id": 1}):
        raise HTTPException(404, "Création introuvable")
    user = await _optional_user(authorization)
    parent = None
    if payload.parent_id:
        parent = await db.comments.find_one({"id": payload.parent_id, "creation_id": payload.creation_id}, {"_id": 0})
        if not parent:
            raise HTTPException(404, "Commentaire introuvable")
        if parent.get("parent_id"):  # on répond toujours au fil principal
            payload.parent_id = parent["parent_id"]
    payload.quote = (payload.quote or "").strip()[:400]
    obj = Comment(**payload.model_dump(), user_id=(user or {}).get("id", ""), is_author=bool(user and user.get("is_admin")))
    await db.comments.insert_one(obj.model_dump())
    # Prévenir le créateur : un commentaire sur sa création (cloche dans la Station, téléphone, mail au plus une fois par heure)
    if not obj.is_author:
        cr = await db.creations.find_one({"id": obj.creation_id}, {"_id": 0, "title": 1}) or {}
        await notifs.prevenir("comment", f"{obj.name} a commenté « {str(cr.get('title') or 'ta création')[:60]} »", obj.text, f"/oeuvre/{obj.creation_id}#commentaires", obj.user_id)
    # Prévenir l'auteur du commentaire qu'on lui a répondu (s'il est connecté et a activé les notifications)
    if parent and parent.get("user_id") and parent.get("user_id") != obj.user_id:
        try:
            data = {"title": f"↩ {obj.name} vous a répondu", "body": obj.text[:140], "url": f"/oeuvre/{obj.creation_id}#commentaires",
                    "tag": f"reply-{parent['id']}", "kind": "reply"}
            subs = await db.push_subscriptions.find({"user_id": parent["user_id"], "pref": {"$ne": "off"}}, {"_id": 0}).to_list(50)
            for sub in subs:
                await _send_push_sub(sub, data)
        except Exception as e:  # noqa: BLE001
            logger.error("reply push failed: %s", e)
    return obj


@api_router.delete("/comments/{cid}")
async def delete_comment(cid: str, _admin=Depends(require_admin)):
    res = await db.comments.delete_one({"id": cid})
    if res.deleted_count == 0:
        raise HTTPException(404, "Commentaire introuvable")
    await db.comments.delete_many({"parent_id": cid})  # ses réponses partent avec lui
    return {"ok": True}


# ---------------- Identité du site : icône + manifeste ----------------
DEFAULT_ICON_PATH = ROOT_DIR / "assets" / "default_icon.png"
_ICON_CACHE: Dict[str, bytes] = {}


async def _site_icon_source() -> bytes:
    doc = await db.site_assets.find_one({"key": "icon"}, {"_id": 0})
    if doc and doc.get("data", "").startswith("data:"):
        return base64.b64decode(doc["data"].split(",", 1)[1])
    return DEFAULT_ICON_PATH.read_bytes()


@api_router.get("/site/icon")
async def get_site_icon(size: int = 192, v: str = ""):
    from PIL import Image
    size = max(16, min(size, 1024))
    doc = await db.site_assets.find_one({"key": "icon"}, {"_id": 0, "v": 1})
    key = f"{(doc or {}).get('v', 'default')}:{size}"
    if key not in _ICON_CACHE:
        img = Image.open(io.BytesIO(await _site_icon_source())).convert("RGB")
        side = min(img.size)
        img = img.crop(((img.width - side) // 2, (img.height - side) // 2, (img.width + side) // 2, (img.height + side) // 2))
        img = img.resize((size, size), Image.LANCZOS)
        buf = io.BytesIO(); img.save(buf, "PNG", optimize=True)
        if len(_ICON_CACHE) > 40:
            _ICON_CACHE.clear()
        _ICON_CACHE[key] = buf.getvalue()
    return Response(content=_ICON_CACHE[key], media_type="image/png", headers={"Cache-Control": "public, max-age=3600"})


class IconInput(BaseModel):
    data: str = ""  # data URI ; vide = icône par défaut


@api_router.put("/site/icon")
async def set_site_icon(payload: IconInput, _admin=Depends(require_admin)):
    if payload.data and (not payload.data.startswith("data:image/") or len(payload.data) > 4_000_000):
        raise HTTPException(400, "Image invalide ou trop lourde (max ~3 Mo)")
    if payload.data:
        await db.site_assets.update_one({"key": "icon"}, {"$set": {"key": "icon", "data": payload.data, "v": now_iso()}}, upsert=True)
    else:
        await db.site_assets.delete_one({"key": "icon"})
    _ICON_CACHE.clear()
    return {"ok": True}


@api_router.get("/site/manifest.json")
async def site_manifest():
    s = await db.settings.find_one({"key": "site"}, {"_id": 0, "site_description": 1}) or {}
    doc = await db.site_assets.find_one({"key": "icon"}, {"_id": 0, "v": 1}) or {}
    v = doc.get("v", "default")
    return JSONResponse({
        "name": "Station Nexus", "short_name": "Station Nexus",
        "description": s.get("site_description") or DEFAULT_SITE_DESCRIPTION,
        "start_url": "/", "display": "standalone", "orientation": "any",
        # « Partager vers Station Nexus » depuis l'appli YouTube (ou n'importe quelle appli) : la vidéo arrive dans le Salon
        "share_target": {"action": "/partage", "method": "GET", "params": {"title": "title", "text": "text", "url": "url"}},
        # un appui long sur l'icône de l'appli : aller droit à l'essentiel
        "shortcuts": [
            {"name": "Nexus OS", "short_name": "Atelier", "url": "/atelier"},
            {"name": "Une idée, vite", "short_name": "Capture", "url": "/atelier?capture=1"},
            {"name": "Focus", "short_name": "Focus", "url": "/atelier?app=@focus"},
            {"name": "Manuscrit", "short_name": "Manuscrit", "url": "/atelier?app=manuscrit"},
        ],
        "background_color": "#04060d", "theme_color": "#04060d",
        "icons": [
            {"src": f"/api/site/icon?size=192&v={v}", "sizes": "192x192", "type": "image/png", "purpose": "any"},
            {"src": f"/api/site/icon?size=512&v={v}", "sizes": "512x512", "type": "image/png", "purpose": "any"},
            {"src": f"/api/site/icon?size=512&v={v}", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
        ],
    }, headers={"Cache-Control": "no-cache"})


# ---------------- Ambiences (app music) ----------------
@api_router.get("/ambiences", response_model=List[Ambience])
async def list_ambiences():
    docs = await db.ambiences.find({}, {"_id": 0, "cover": 0}).sort("order", 1).to_list(200)
    return [Ambience(**d) for d in docs]


class CoverInput(BaseModel):
    cover: str = ""  # data URI (vide = retirer)


@api_router.put("/ambiences/{aid}/cover")
async def set_ambience_cover(aid: str, payload: CoverInput, _admin=Depends(require_admin)):
    if not await db.ambiences.find_one({"id": aid}):
        raise HTTPException(404, "Ambiance introuvable")
    if payload.cover and (not payload.cover.startswith("data:image/") or len(payload.cover) > 1_500_000):
        raise HTTPException(400, "Image invalide ou trop lourde")
    await db.ambiences.update_one({"id": aid}, {"$set": {"cover": payload.cover, "has_cover": bool(payload.cover), "cover_v": now_iso()}})
    return {"ok": True}


@api_router.get("/ambiences/{aid}/cover")
async def get_ambience_cover(aid: str):
    doc = await db.ambiences.find_one({"id": aid}, {"_id": 0, "cover": 1})
    if not doc:
        raise HTTPException(404, "Ambiance introuvable")
    return _serve_image(doc.get("cover"))


@api_router.post("/ambiences", response_model=Ambience, status_code=201)
async def create_ambience(payload: AmbienceInput, _admin=Depends(require_admin)):
    obj = Ambience(**payload.model_dump())
    await db.ambiences.insert_one(obj.model_dump())
    return obj


@api_router.put("/ambiences/{aid}", response_model=Ambience)
async def update_ambience(aid: str, payload: AmbienceInput, _admin=Depends(require_admin)):
    if not await db.ambiences.find_one({"id": aid}):
        raise HTTPException(404, "Ambiance introuvable")
    await db.ambiences.update_one({"id": aid}, {"$set": payload.model_dump()})
    doc = await db.ambiences.find_one({"id": aid}, {"_id": 0, "cover": 0})
    return Ambience(**doc)


@api_router.post("/ambiences/{aid}/audio")
async def upload_ambience_audio(aid: str, file: UploadFile = File(...), _admin=Depends(require_admin)):
    if not await db.ambiences.find_one({"id": aid}):
        raise HTTPException(404, "Ambiance introuvable")
    data = await file.read()
    if len(data) > MAX_AUDIO_BYTES:
        raise HTTPException(413, "Fichier audio trop volumineux (max 12 Mo)")
    b64 = base64.b64encode(data).decode("utf-8")
    await db.ambience_media.update_one({"ambience_id": aid},
        {"$set": {"ambience_id": aid, "data": b64, "content_type": file.content_type or "audio/mpeg"}}, upsert=True)
    return {"ok": True}


@api_router.get("/ambiences/{aid}/audio")
async def stream_ambience_audio(aid: str, request: Request):
    media = await db.ambience_media.find_one({"ambience_id": aid}, {"_id": 0})
    if not media:
        raise HTTPException(404, "Aucun audio")
    return ranged(request, base64.b64decode(media["data"]), media.get("content_type", "audio/mpeg"))


@api_router.delete("/ambiences/{aid}")
async def delete_ambience(aid: str, _admin=Depends(require_admin)):
    res = await db.ambiences.delete_one({"id": aid})
    if res.deleted_count == 0:
        raise HTTPException(404, "Ambiance introuvable")
    await db.ambience_media.delete_many({"ambience_id": aid})
    return {"ok": True}


# ---------------- Subscribers ----------------
@api_router.get("/subscribers", response_model=List[Subscriber])
async def list_subscribers(_admin=Depends(require_admin)):
    docs = await db.subscribers.find({}, {"_id": 0}).sort("created_at", -1).to_list(5000)
    return [Subscriber(**d) for d in docs]


@api_router.post("/subscribers", response_model=Subscriber, status_code=201)
async def add_subscriber(payload: SubscriberInput, request: Request):
    rate_limit(request, "subscribe", 5, 3600)
    garde.verifier(request)
    email = payload.email.strip().lower()[:200]
    if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email):
        raise HTTPException(400, "Adresse email invalide")
    existing = await db.subscribers.find_one({"email": email}, {"_id": 0})
    if existing:
        return Subscriber(**existing)
    obj = Subscriber(email=email)
    await db.subscribers.insert_one(obj.model_dump())
    try:
        await notifs.prevenir("newsletter", "Nouvel abonné à la newsletter", "Une personne vient de s'inscrire à ta newsletter.", "/")
    except Exception as e:  # noqa: BLE001
        logger.error("notification newsletter : %s", e)
    return obj


@api_router.delete("/subscribers/{sid}")
async def delete_subscriber(sid: str, _admin=Depends(require_admin)):
    await db.subscribers.delete_one({"id": sid})
    return {"ok": True}


# ---------------- Email (Resend) ----------------
def _announcement_email_html(title: str, text: str, link: Optional[str]) -> str:
    btn = ""
    if link:
        btn = (f'<tr><td style="padding-top:20px"><a href="{link}" '
               'style="background:#e60012;color:#fff;text-decoration:none;padding:12px 24px;'
               'border-radius:6px;font-weight:bold;display:inline-block">Découvrir</a></td></tr>')
    return (
        '<table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0a;padding:32px 0">'
        '<tr><td align="center">'
        '<table width="480" cellpadding="0" cellspacing="0" style="background:#141414;border-radius:10px;padding:32px;font-family:Arial,Helvetica,sans-serif">'
        '<tr><td style="color:#e60012;font-size:22px;font-weight:bold;letter-spacing:2px">STATIONEXUS 天</td></tr>'
        f'<tr><td style="color:#ffffff;font-size:20px;font-weight:bold;padding-top:18px">{title}</td></tr>'
        f'<tr><td style="color:#c8c8c8;font-size:15px;line-height:1.6;padding-top:10px">{text}</td></tr>'
        f'{btn}'
        '<tr><td style="color:#666;font-size:12px;padding-top:28px;border-top:1px solid #2a2a2a;margin-top:20px">'
        'Tu reçois cet email car tu es abonné·e à la newsletter Station Nexus. <a href="%%UNSUB%%" style="color:#999">Se désinscrire</a></td></tr>'
        '</table></td></tr></table>'
    )


async def _broadcast_email(subject: str, html: str):
    if not _resend_key():
        logger.warning("RESEND_API_KEY manquant — email non envoyé")
        return {"sent": 0, "failed": 0}
    subs = await db.subscribers.find({}, {"_id": 0, "email": 1, "token": 1}).to_list(10000)
    sent = 0
    for s in subs:
        tok = s.get("token")
        if not tok:  # anciens abonnés : on leur crée un jeton de désinscription
            tok = secrets.token_urlsafe(16)
            await db.subscribers.update_one({"email": s["email"]}, {"$set": {"token": tok}})
        unsub = f"{_api_ici()}/newsletter/unsubscribe?t={tok}"
        params = {"from": _sender(), "to": [s["email"]], "subject": subject, "html": html.replace("%%UNSUB%%", unsub),
                  "headers": {"List-Unsubscribe": f"<{unsub}>", "List-Unsubscribe-Post": "List-Unsubscribe=One-Click"}}
        if REPLY_TO_EMAIL:
            params["reply_to"] = REPLY_TO_EMAIL
        try:
            await asyncio.to_thread(resend.Emails.send, params)
            sent += 1
        except Exception as e:
            logger.error("Echec envoi email à %s: %s", s.get("email"), e)
        await asyncio.sleep(0.6)  # Resend (offre gratuite) : 2 envois par seconde au plus
    logger.info("Broadcast email '%s' envoyé à %d/%d abonnés", subject, sent, len(subs))
    return {"sent": sent, "failed": len(subs) - sent}


# ---------------- Emails transactionnels (confirmations légales) ----------------
SELLER_LINE = "Brichel-Paul Louzala, EI — SIRET 851 984 690 00012 — 18 Square Lulli, 94500 Champigny-sur-Marne"


def _site_url() -> str:
    return (os.environ.get("PUBLIC_APP_URL") or "https://tengoku-launcher.preview.emergentagent.com").rstrip("/")


def _base_ici() -> str:
    """L'adresse publique de la Station courante : la racine pour la première, stationexus.store/<nom> pour les autres."""
    st = STATION.get()
    return _site_url() + ("" if st == DEFAULT_STATION else f"/{st}")


def _subs_ici(extra: Optional[dict] = None) -> dict:
    """Les appareils abonnés aux annonces de CETTE Station (les abonnements d'avant la plateforme sont ceux de la première)."""
    st = STATION.get()
    q = {"stations": st} if st != DEFAULT_STATION else {"$or": [{"stations": st}, {"stations": {"$exists": False}}]}
    return {"$and": [q, extra]} if extra else q


async def _stations_actives() -> list:
    """La première Station et toutes celles qui sont ouvertes : les tâches automatiques passent dans chacune."""
    out = [DEFAULT_STATION]
    async for f in db.stations.find({"ouverte": True}, {"_id": 0, "slug": 1}):
        if f.get("slug") and f["slug"] not in out:
            out.append(f["slug"])
    return out


async def _dans_chaque_station(nom: str, passe):
    """Une passe d'une tâche automatique, Station par Station, chacune dans sa cloison : une erreur chez l'une n'arrête pas les autres."""
    for st in await _stations_actives():
        jeton = STATION.set(st)
        try:
            await passe()
        except Exception as ex:  # noqa: BLE001
            logger.error("%s (%s) : %s", nom, st, ex)
        finally:
            STATION.reset(jeton)


def _mail_html(title: str, body_html: str) -> str:
    return (
        '<table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0a;padding:32px 0">'
        '<tr><td align="center">'
        '<table width="520" cellpadding="0" cellspacing="0" style="background:#141414;border-radius:10px;padding:32px;font-family:Arial,Helvetica,sans-serif">'
        '<tr><td style="color:#d4b26a;font-size:13px;font-weight:bold;letter-spacing:3px">STATION NEXUS</td></tr>'
        f'<tr><td style="color:#ffffff;font-size:20px;font-weight:bold;padding-top:16px">{title}</td></tr>'
        f'<tr><td style="color:#d0d0d0;font-size:14px;line-height:1.6;padding-top:10px">{body_html}</td></tr>'
        f'<tr><td style="color:#777;font-size:11px;padding-top:26px;border-top:1px solid #2a2a2a">{SELLER_LINE}</td></tr>'
        '</table></td></tr></table>'
    )


async def _send_email(to: str, subject: str, html: str, headers: Optional[dict] = None) -> bool:
    if not RESEND_API_KEY or not to:
        logger.warning("Email non envoyé (Resend non configuré ou destinataire vide) : %s", subject)
        return False
    params = {"from": SENDER_EMAIL, "to": [to], "subject": subject, "html": html}
    if headers:
        params["headers"] = headers
    if REPLY_TO_EMAIL:
        params["reply_to"] = REPLY_TO_EMAIL
    try:
        await asyncio.to_thread(resend.Emails.send, params)
        return True
    except Exception as e:
        logger.error("Echec envoi email à %s: %s", to, e)
        return False


async def _send_order_confirmation(rec: dict):
    """Confirmation de commande sur support durable (art. L221-13 C. conso)."""
    u = await db.users.find_one({"id": rec.get("user_id")}, {"_id": 0, "email": 1})
    if not u or not u.get("email"):
        return
    e = _html.escape
    c = rec.get("consents") or {}
    base = _base_ici()
    amount = (rec.get("amount") or 0) / 100
    when = datetime.now(timezone.utc).strftime("%d/%m/%Y")
    if rec.get("kind") in ("creation", "track"):
        c_id, _, t_id = (rec.get("creation_id") or "").partition("#")
        cr = await db.creations.find_one({"id": c_id}, {"_id": 0, "title": 1, "tracks": 1})
        tr = next((t for t in ((cr or {}).get("tracks") or []) if t.get("id") == t_id), None) if t_id else None
        nom = (cr or {}).get("title") or "Création"
        what = (f"Accès numérique au titre « {e((tr or {}).get('title') or 'Titre')} » de « {e(nom)} »" if t_id
                else f"Accès numérique à la création « {e(nom)} »")
        clause = ("<p><b>Accès immédiat et droit de rétractation.</b> Avant le paiement, tu as demandé à accéder immédiatement "
                  "à ce contenu numérique, avant l'expiration du délai de rétractation de 14 jours, et reconnu perdre ton droit "
                  "de rétractation dès le début de la fourniture (article L221-28, 13° du Code de la consommation).</p>"
                  f"<p style=\"color:#999\">Texte accepté : « {e(c.get('waiver_text') or '')} »</p>")
    elif rec.get("kind") == "soutien":
        what, clause = "Un soutien, une seule fois", "<p>Merci. Ce soutien n'est pas un abonnement : rien d'autre ne sera prélevé.</p>"
    else:
        st = await db.settings.find_one({"key": "site"}, {"_id": 0, "membership_tiers": 1}) or {}
        tier = next((t for t in (st.get("membership_tiers") or []) if t.get("id") == rec.get("tier_id")), {})
        what = f"Abonnement mensuel {e(tier.get('name') or 'Station Nexus')} — {amount:.2f} € par mois, sans engagement, renouvelé chaque mois"
        clause = ("<p><b>Droit de rétractation.</b> Tu disposes de 14 jours à compter de la souscription pour te rétracter et être "
                  f"intégralement remboursé : <a href=\"{base}/retractation\" style=\"color:#9ecbff\">Renoncer au contrat ici</a>.</p>"
                  "<p><b>Résiliation.</b> Possible à tout moment, avec effet à la fin de la période déjà payée : "
                  f"<a href=\"{base}/resiliation\" style=\"color:#9ecbff\">Résilier votre contrat</a>.</p>")
    body = (f"<p>Merci pour ta commande !</p><p><b>{what}</b><br>Montant payé : {amount:.2f} € TTC<br>Date : {when}"
            f"<br>Référence : {e(str(rec.get('session_id', ''))[-14:])}</p>{clause}"
            f"<p>Conditions générales de vente acceptées : version du {e(c.get('cgv_version') or '—')} — "
            f"<a href=\"{base}/legal/cgv\" style=\"color:#9ecbff\">consulter les CGV</a>.</p>"
            "<p>Conserve cet email : il vaut confirmation de ta commande.</p>")
    await _send_email(u["email"], "Confirmation de ta commande — Station Nexus", _mail_html("Commande confirmée", body))


async def _cancel_subscription_now(sub_id: str, compte: Optional[str] = None):
    try:
        await asyncio.to_thread(lambda: stripe.Subscription.delete(sub_id, **({"stripe_account": compte} if compte else {})))
    except Exception as e:
        logger.warning("Résiliation immédiate Stripe impossible (%s): %s", sub_id, e)


def _resend_key() -> str:
    """La clé Resend relue à chaque fois : la poser sur Emergent suffit, sans attendre un redémarrage."""
    k = os.environ.get('RESEND_API_KEY') or RESEND_API_KEY or ""
    if k:
        resend.api_key = k
    return k


def _sender() -> str:
    return os.environ.get('SENDER_EMAIL') or SENDER_EMAIL


@api_router.get("/email/status")
async def email_status():
    k = _resend_key()
    snd = _sender()
    return {"configured": bool(k), "sender": snd if k else "",
            "key_ok": k.startswith("re_") if k else False,
            "test_sender": "@resend.dev" in snd,
            "subscribers": await db.subscribers.count_documents({})}


@api_router.post("/email/test")
async def email_test(body: Dict[str, Any] = None, admin=Depends(require_admin)):
    """Envoie un email d'essai à l'admin et renvoie l'erreur exacte de Resend s'il y en a une."""
    k = _resend_key()
    if not k:
        return {"ok": False, "error": "RESEND_API_KEY n'est pas posée dans les variables du serveur."}
    to = ((body or {}).get("to") or admin.get("email") or "").strip()
    if not to:
        return {"ok": False, "error": "Aucune adresse de destination."}
    html = (body or {}).get("html") or _mail_html("Test d'envoi", "Si tu lis ceci, la newsletter de la Station peut partir.")
    subject = (body or {}).get("subject") or "Test · Station Nexus"
    params = {"from": _sender(), "to": [to], "subject": subject, "html": html.replace("%%UNSUB%%", _site_url())}
    if REPLY_TO_EMAIL:
        params["reply_to"] = REPLY_TO_EMAIL
    try:
        r = await asyncio.to_thread(resend.Emails.send, params)
        return {"ok": True, "to": to, "id": (r or {}).get("id") if isinstance(r, dict) else None}
    except Exception as e:
        return {"ok": False, "to": to, "error": str(e)}


# ---------------- Newsletter (le studio de l'atelier) ----------------
# Le HTML de l'email est composé côté atelier (le même que l'aperçu) ; le serveur garde les brouillons et envoie.
class NewsletterIn(BaseModel):
    subject: str = ""
    preheader: str = ""
    blocks: List[Dict[str, Any]] = Field(default_factory=list)
    html: str = ""
    theme: str = "nuit"


@api_router.get("/newsletters")
async def list_newsletters(_admin=Depends(require_admin)):
    return await db.newsletters.find({}, {"_id": 0}).sort("updated_at", -1).to_list(500)


@api_router.post("/newsletters", status_code=201)
async def create_newsletter(body: NewsletterIn, _admin=Depends(require_admin)):
    now = datetime.now(timezone.utc).isoformat()
    doc = {**body.model_dump(), "id": str(uuid.uuid4()), "status": "draft", "created_at": now, "updated_at": now}
    await db.newsletters.insert_one(dict(doc))
    doc.pop("_id", None)
    return doc


@api_router.put("/newsletters/{nid}")
async def update_newsletter(nid: str, body: NewsletterIn, _admin=Depends(require_admin)):
    cur = await db.newsletters.find_one({"id": nid}, {"_id": 0})
    if not cur:
        raise HTTPException(404, "Newsletter introuvable")
    if cur.get("status") in ("sending", "sent"):
        raise HTTPException(409, "Déjà envoyée : duplique-la pour la modifier")
    await db.newsletters.update_one({"id": nid}, {"$set": {**body.model_dump(), "updated_at": datetime.now(timezone.utc).isoformat()}})
    return await db.newsletters.find_one({"id": nid}, {"_id": 0})


@api_router.delete("/newsletters/{nid}")
async def delete_newsletter(nid: str, _admin=Depends(require_admin)):
    await db.newsletters.delete_one({"id": nid})
    return {"ok": True}


async def _send_newsletter(nid: str):
    n = await db.newsletters.find_one({"id": nid}, {"_id": 0})
    if not n:
        return
    res = await _broadcast_email(n.get("subject") or "Station Nexus", n.get("html") or "")
    await db.newsletters.update_one({"id": nid}, {"$set": {"status": "sent", "sent_at": datetime.now(timezone.utc).isoformat(), **(res or {})}})


@api_router.post("/newsletters/{nid}/send")
async def send_newsletter(nid: str, background_tasks: BackgroundTasks, _admin=Depends(require_admin)):
    n = await db.newsletters.find_one({"id": nid}, {"_id": 0})
    if not n:
        raise HTTPException(404, "Newsletter introuvable")
    if n.get("status") in ("sending", "sent"):
        raise HTTPException(409, "Déjà envoyée")
    if not _resend_key():
        raise HTTPException(400, "Resend n'est pas configuré (RESEND_API_KEY)")
    if not (n.get("subject") or "").strip() or not n.get("html"):
        raise HTTPException(400, "Il manque l'objet ou le contenu")
    total = await db.subscribers.count_documents({})
    await db.newsletters.update_one({"id": nid}, {"$set": {"status": "sending", "total": total}})
    background_tasks.add_task(_send_newsletter, nid)
    return {"ok": True, "total": total}


# ---------------- Profiles (visitor social profiles) ----------------
@api_router.post("/profiles", response_model=Profile)
async def upsert_profile(payload: ProfileInput, request: Request, authorization: Optional[str] = Header(None)):
    rate_limit(request, "profile", 30, 600)
    # Sécurité : un profil lié à un compte ne se modifie qu'avec ce compte, et on ne lie un profil qu'à son propre compte
    caller = await _optional_uid(authorization)
    if payload.account_id and payload.account_id != caller:
        raise HTTPException(403, "Ce profil appartient à un autre compte")
    cur = await db.profiles.find_one({"id": payload.id}, {"_id": 0, "account_id": 1})
    if cur and cur.get("account_id") and cur.get("account_id") != caller:
        raise HTTPException(403, "Ce profil appartient à un autre compte")
    data = payload.model_dump()
    if not (data.get("email") or "").strip():
        data.pop("email", None)  # la liste publique ne renvoie plus l'email : ne pas l'effacer en réenregistrant
    data["updated_at"] = now_iso()
    # only patch hide_tier when explicitly provided
    if data.get("hide_tier") is None:
        data.pop("hide_tier", None)
    aid = data.get("account_id")
    if not aid:
        # don't overwrite an existing account link with an empty value (logged-out save)
        data.pop("account_id", None)
        target_id = payload.id
    else:
        # compte = profil : le profil canonique est keyé par account_id (pas de doublon)
        canonical = await db.profiles.find_one({"account_id": aid}, {"_id": 0})
        if canonical and canonical.get("id") != payload.id:
            await db.profiles.delete_one({"id": payload.id})  # supprime le doublon anonyme
            target_id = canonical["id"]
        else:
            target_id = payload.id
        data["id"] = target_id
    existing = await db.profiles.find_one({"id": target_id}, {"_id": 0})
    if existing:
        await db.profiles.update_one({"id": target_id}, {"$set": data})
    else:
        data["created_at"] = now_iso()
        await db.profiles.insert_one(dict(data))
    if payload.email:
        email = payload.email.strip().lower()
        if re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email):
            if not await db.subscribers.find_one({"email": email}):
                await db.subscribers.insert_one(Subscriber(email=email).model_dump())
    doc = await db.profiles.find_one({"id": target_id}, {"_id": 0})
    return Profile(**doc)


@api_router.get("/profiles", response_model=List[Profile])
async def list_profiles():
    docs = await db.profiles.find({}, {"_id": 0}).sort("updated_at", -1).to_list(5000)
    s = await db.settings.find_one({"key": "site"}, {"_id": 0}) or {}
    tier_names = {t.get("id"): t.get("name") for t in (s.get("membership_tiers") or [])}
    now = datetime.now(timezone.utc)
    mems = {}
    async for m in db.memberships.find({"status": "active"}, {"_id": 0, "user_id": 1, "tier_id": 1, "current_period_end": 1}):
        cpe = m.get("current_period_end")
        if cpe:
            try:
                if datetime.fromisoformat(cpe) < now:
                    continue
            except Exception:
                pass
        mems[m.get("user_id")] = m.get("tier_id")
    out = []
    for d in docs:
        p = Profile(**{**d, "email": ""})  # l'email des visiteurs ne sort jamais en public
        aid = d.get("account_id")
        if aid and not d.get("hide_tier") and aid in mems:
            p.tier_id = mems[aid] or ""
            p.tier_name = tier_names.get(p.tier_id, "") or ""
        out.append(p)
    return out


@api_router.get("/profiles/{pid}", response_model=Profile)
async def get_profile(pid: str):
    doc = await db.profiles.find_one({"id": pid}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Profil introuvable")
    return Profile(**{**doc, "email": ""})


@api_router.delete("/profiles/{pid}")
async def delete_profile(pid: str, _admin=Depends(require_admin)):
    res = await db.profiles.delete_one({"id": pid})
    if res.deleted_count == 0:
        raise HTTPException(404, "Profil introuvable")
    return {"ok": True}


# ---------------- Announcements (creator → visitors) ----------------
@api_router.get("/announcements", response_model=List[Announcement])
async def list_announcements():
    docs = await db.announcements.find({"active": True}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return [Announcement(**d) for d in docs]


@api_router.post("/announcements", response_model=Announcement, status_code=201)
async def create_announcement(payload: AnnouncementInput, background_tasks: BackgroundTasks, _admin=Depends(require_admin)):
    if not payload.title.strip() or not payload.text.strip():
        raise HTTPException(400, "Titre et message requis")
    obj = Announcement(**payload.model_dump(exclude={"notify_email"}))
    await db.announcements.insert_one(obj.model_dump())
    if payload.notify_email:
        link = ""
        if obj.creation_id and os.environ.get('PUBLIC_APP_URL'):
            link = f"{_base_ici()}/oeuvre/{obj.creation_id}"
        html = _announcement_email_html(obj.title, obj.text, link or None)
        background_tasks.add_task(_broadcast_email, f"{(await _fiche_ici())['nom']} — {obj.title}", html)
    return obj


@api_router.delete("/announcements/{aid}")
async def delete_announcement(aid: str, _admin=Depends(require_admin)):
    res = await db.announcements.delete_one({"id": aid})
    if res.deleted_count == 0:
        raise HTTPException(404, "Annonce introuvable")
    return {"ok": True}


# ---------------- Site settings ----------------
async def _est_admin_ici(authorization: Optional[str]) -> bool:
    uid = await _optional_uid(authorization)
    return bool(uid and await _admin_ici(uid))


async def _reglages_propres():
    """Une Station neuve porte le nom de son artiste (lu au registre), pas les coordonnées de la première Station."""
    st = STATION.get()
    if st == DEFAULT_STATION:
        return {}
    f = await db.stations.find_one({"slug": st}, {"_id": 0, "nom": 1, "artiste": 1, "accroche": 1}) or {}
    nom = f.get("artiste") or f.get("nom") or "Station"; station = f.get("nom") or f"La Station de {nom}"
    return {"name": nom, "mail": "", "instagram": "", "youtube": "", "bio": f.get("accroche") or "", "site_description": f.get("accroche") or f"{station} : les œuvres de {nom}, à découvrir ici.",
            "about_title": f"À propos de {station}", "creator_name": nom, "about_body": "", "creator_body": "", "home_vision_text": f.get("accroche") or "", "home_vision_title": station}


@api_router.get("/settings", response_model=SiteSettings)
async def get_settings(authorization: Optional[str] = Header(None)):
    doc = await db.settings.find_one({"key": "site"}, {"_id": 0, "key": 0})
    propres = await _reglages_propres()
    if not doc:
        return SiteSettings(**propres)
    neufs = SiteSettings.model_fields
    for k, v in propres.items():  # jamais le nom, l'adresse ou les comptes de la première Station chez un autre artiste
        if k not in doc or doc[k] == neufs[k].default:
            doc[k] = v
    # les albums privés de l'admin (titres, fichiers) ne sortent que pour lui
    am = doc.get("albums_meta")
    if isinstance(am, dict) and any(isinstance(v, dict) and (v.get("prive") or v.get("pistes")) for v in am.values()):
        if not await _est_admin_ici(authorization):
            doc["albums_meta"] = {k: {x: y for x, y in v.items() if x != "pistes"} for k, v in am.items() if isinstance(v, dict) and not v.get("prive")}
    return SiteSettings(**doc)


_BR_KEY = re.compile(r"^[a-z][a-z0-9_]{0,39}$")
_BR_VAL = re.compile(r"^(?:none|aucun|[a-z][a-z0-9_]{0,23}|[sc][0-9]{3}|o:[a-z]{2,16}/[a-z]{2,10}[0-9]{0,2})$")


def _clean_branchements(d):
    """Le son de chaque moment : des identifiants courts et connus de forme, rien d'autre (au plus 120 moments)."""
    out = {}
    if not isinstance(d, dict):
        return out
    for k, v in list(d.items())[:120]:
        if isinstance(k, str) and isinstance(v, str) and _BR_KEY.match(k) and _BR_VAL.match(v):
            out[k] = v
    return out


_UNE_CHOIX = {"passage": ("glisse", "zoom", "coupe"), "ordre": ("hasard",), "forme": ("ecran", "cadre", "affiche")}
_UNE_YT = re.compile(r"^https://([a-z]+\.)?(youtube\.com|youtu\.be|youtube-nocookie\.com)/[\w\-/?=&.%]{0,200}$")


def _clean_une(d):
    """Les réglages de la une : des choix connus, des durées bornées, des textes courts sans balise ; rien d'autre."""
    if not isinstance(d, dict):
        return {}
    nb = lambda v, a, b: max(a, min(b, int(v))) if isinstance(v, (int, float)) and not isinstance(v, bool) and v == v and abs(v) < 1e9 else 0  # noqa: E731
    tx = lambda v, n: re.sub(r"[<>]", "", v).strip()[:n] if isinstance(v, str) else ""  # noqa: E731
    out = {k: d[k] for k, c in _UNE_CHOIX.items() if isinstance(d.get(k), str) and d[k] in c}
    if d.get("defaut"):
        out["defaut"] = nb(d["defaut"], 3, 120) or 6
    # les annonces : un message à soi (une sortie, un concert, une pause…) ; l'image vient de la Station, le lien est une page d'ici ou une adresse https
    A = []
    for a in (d.get("annonces") if isinstance(d.get("annonces"), list) else [])[:12]:
        if not isinstance(a, dict) or not re.fullmatch(r"an-[a-z0-9]{4,24}", str(a.get("id") or "")) or a["id"] in [x["id"] for x in A]:
            continue
        lien = str(a.get("lien") or "").strip()[:400]
        img = str(a.get("image") or "").strip()
        jours = {k: a[k] for k in ("du", "au") if isinstance(a.get(k), str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}", a[k])}
        y = {"id": a["id"], "sur": tx(a.get("sur"), 40), "titre": tx(a.get("titre"), 90), "message": tx(a.get("message"), 240), "bouton": tx(a.get("bouton"), 32),
             "image": img if re.fullmatch(r"/api/(?:journal|atelier)-files/[A-Za-z0-9_-]{8,64}", img) else "",
             "lien": lien if re.fullmatch(r"https://[^\s\"'<>\\]+|/(?![/\\])[^\s\"'<>\\]*", lien) else "",
             "oeuvre": a["oeuvre"] if re.fullmatch(r"[\w-]{1,64}", str(a.get("oeuvre") or "")) else "", "unite": a.get("unite") if a.get("unite") in ("chapter", "episode", "track") else "",
             "uid": a["uid"] if re.fullmatch(r"[\w-]{1,64}", str(a.get("uid") or "")) else "", "index": nb(a.get("index"), 0, 9999), "d": nb(a.get("d"), 3, 300), **jours}
        A.append({k: v for k, v in y.items() if v})
    out["annonces"] = A
    if isinstance(d.get("rang"), list):
        out["rang"] = [x for x in d["rang"] if isinstance(x, str) and re.fullmatch(r"[\w-]{1,64}", x)][:24]
    if isinstance(d.get("vues"), list):  # les sorties déjà proposées, et laissées de côté
        out["vues"] = [x for x in d["vues"] if isinstance(x, str) and re.fullmatch(r"[\w:-]{1,90}", x)][-60:]
    out["slides"] = {}
    for i, s in list((d.get("slides") if isinstance(d.get("slides"), dict) else {}).items())[:40]:
        if not isinstance(i, str) or not re.fullmatch(r"[\w-]{1,64}", i) or not isinstance(s, dict):
            continue
        yt = s.get("yt") if isinstance(s.get("yt"), str) and _UNE_YT.match(s["yt"]) else ""
        jours = {k: s[k] for k in ("du", "au") if isinstance(s.get(k), str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}", s[k])}
        y = {"d": nb(s.get("d"), 3, 300), "yt": yt, "mode": s.get("mode") if yt and s.get("mode") in ("extrait", "entier") else "", "debut": nb(s.get("debut"), 0, 36000),
             "vue": "image" if s.get("vue") == "image" else "", "titre": "non" if s.get("titre") == "non" else "", "phrase": tx(s.get("phrase"), 140), "bouton": tx(s.get("bouton"), 32), **jours}
        out["slides"][i] = {k: v for k, v in y.items() if v}
    return out


_CHR_TXT = {"titre": 160, "date": 60, "pourquoi": 2000, "texte": 4000, "t": 120, "d": 60, "x": 600}
_CHR_ID = re.compile(r"^(ch:)?[a-z0-9-]{2,40}$")


def _clean_chrono(edits, ajouts):
    """La Chronologie réécrite par l'admin : que du texte borné, et des images envoyées sur la Station (jamais une adresse extérieure)."""
    e = {}
    for k, v in (edits or {}).items() if isinstance(edits, dict) else []:
        if k == "cache" and isinstance(v, list):
            e["cache"] = [str(x)[:40] for x in v if isinstance(x, str) and _CHR_ID.match(x)][:80]
        elif isinstance(k, str) and _CHR_ID.match(k) and isinstance(v, dict):
            e[k] = {f: str(v[f])[:n] for f, n in _CHR_TXT.items() if isinstance(v.get(f), str)}
        if len(e) > 120:
            break
    a = []
    for x in (ajouts or [])[:40] if isinstance(ajouts, list) else []:
        if not isinstance(x, dict) or not _CHR_ID.match(str(x.get("id", ""))) or not _CHR_ID.match(str(x.get("ch", ""))):
            continue
        y = {"id": x["id"], "ch": x["ch"]}
        y.update({f: str(x[f])[:n] for f, n in _CHR_TXT.items() if f in ("titre", "date", "pourquoi", "texte") and isinstance(x.get(f), str)})
        imgs = []
        for im in (x.get("images") or [])[:4]:
            if isinstance(im, list) and len(im) == 3 and isinstance(im[0], str) and re.match(r"^/api/journal-files/[0-9a-f-]{36}$", im[0]):
                imgs.append([im[0], str(im[1])[:160], "pc" if im[2] == "pc" else "tel"])
        y["images"] = imgs
        a.append(y)
    return e, a


@api_router.put("/settings", response_model=SiteSettings)
async def update_settings(payload: SiteSettings, _admin=Depends(require_admin)):
    data = payload.model_dump()
    data["branchements"] = _clean_branchements(data.get("branchements"))
    data["launch_sounds"] = _clean_branchements(data.get("launch_sounds"))
    data["demarrage"] = _clean_branchements(data.get("demarrage"))
    data["une"] = _clean_une(data.get("une"))
    data["chrono_edits"], data["chrono_ajouts"] = _clean_chrono(data.get("chrono_edits"), data.get("chrono_ajouts"))
    # la bannière : du texte court, et une image seulement si elle a été envoyée sur la Station
    data["banniere_titre"] = str(data.get("banniere_titre") or "").strip()[:60]
    data["banniere_sous"] = str(data.get("banniere_sous") or "").strip()[:140]
    bi = str(data.get("banniere_image") or "").strip()
    data["banniere_image"] = bi if re.fullmatch(r"/api/journal-files/[A-Za-z0-9_-]{8,64}", bi) else ""
    data["key"] = "site"
    await db.settings.update_one({"key": "site"}, {"$set": data}, upsert=True)
    return SiteSettings(**{k: v for k, v in data.items() if k != "key"})


# ---------------- Roadmap / Planning des sorties ----------------
class RoadmapInput(BaseModel):
    creation_id: Optional[str] = ""
    title: str = ""
    subtitle: Optional[str] = ""
    description: Optional[str] = ""     # texte plus long : de quoi il s'agit
    poster: Optional[str] = ""          # data URI (affiche personnalisée) — sinon on utilise l'affiche de la création liée
    date_type: str = "exact"            # "exact" | "approx"
    release_date: Optional[str] = ""    # YYYY-MM-DD (exact)
    approx_label: Optional[str] = ""    # ex: "Printemps 2026"
    approx_date: Optional[str] = ""     # YYYY-MM-DD utilisé pour le tri chronologique quand approx


def _roadmap_sort_key(e):
    d = e.get("release_date") if e.get("date_type") == "exact" else e.get("approx_date")
    return d or "9999-12-31"


@api_router.get("/roadmap")
async def list_roadmap():
    """Le planning public. 25 déc. : il n'y en a plus qu'un. Les dates des œuvres annoncées et la prochaine suite de chaque œuvre
    viennent d'elles-mêmes ; ce que l'artiste écrit à la main ne sert qu'à ce qui n'est pas une œuvre (un salon, un concert)."""
    await _sorties_dues()
    docs = await db.roadmap.find({}, {"_id": 0}).to_list(500)
    now, auto = datetime.now(timezone.utc), []
    proj = {"_id": 0, "id": 1, "title": 1, "sort_le": 1, "coming_soon": 1, **{f"{k}.{f}": 1 for k in ("chapters", "episodes", "tracks") for f in ("title", "release_at", "masque")}}
    async for c in db.creations.find({"brouillon": {"$ne": True}}, proj):
        if c.get("coming_soon"):
            t, sous = _parse_iso(c.get("sort_le")), ""
        else:
            t, sous = None, ""
            for k, u in (("chapters", "Chapitre"), ("episodes", "Épisode"), ("tracks", "Titre")):
                for i, x in enumerate(c.get(k) or []):
                    q = _parse_iso(x.get("release_at"))
                    if q and q > now and not x.get("masque") and (not t or q < t):
                        t, sous = q, f"{u} {i + 1}" + (f", {x['title'][:100]}" if x.get("title") else "")
        if t and t > now:
            auto.append({"id": "auto-" + c["id"], "auto": True, "creation_id": c["id"], "title": c.get("title") or "", "subtitle": sous, "description": "", "poster": "", "date_type": "exact",
                         "release_date": t.astimezone(ZoneInfo("Europe/Paris")).date().isoformat(), "approx_label": "", "approx_date": ""})
    datees = {x["creation_id"] for x in auto}
    docs = [x for x in docs if not x.get("creation_id") or x["creation_id"] not in datees] + auto
    docs.sort(key=_roadmap_sort_key)
    return docs


@api_router.post("/roadmap")
async def create_roadmap(payload: RoadmapInput, _admin=Depends(require_admin)):
    doc = payload.model_dump()
    doc["id"] = str(uuid.uuid4())
    doc["created_at"] = now_iso()
    await db.roadmap.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api_router.put("/roadmap/{rid}")
async def update_roadmap(rid: str, payload: RoadmapInput, _admin=Depends(require_admin)):
    data = payload.model_dump()
    data["reminder_sent"] = False  # ré-arme le rappel J-1 si la date change
    res = await db.roadmap.update_one({"id": rid}, {"$set": data})
    if res.matched_count == 0:
        raise HTTPException(404, "Entrée introuvable")
    updated = await db.roadmap.find_one({"id": rid}, {"_id": 0})
    return updated


@api_router.delete("/roadmap/{rid}")
async def delete_roadmap(rid: str, _admin=Depends(require_admin)):
    await db.roadmap.delete_one({"id": rid})
    return {"ok": True}


async def _roadmap_pass():
    """Une passe, dans la Station courante : la veille (J-1) d'une sortie datée du planning, ses abonnés sont prévenus."""
    tomorrow = (datetime.now(timezone.utc) + timedelta(days=1)).strftime("%Y-%m-%d")
    cur = db.roadmap.find({"date_type": "exact", "release_date": tomorrow, "reminder_sent": {"$ne": True}})
    async for e in cur:
        name = e.get("title") or "Une nouvelle création"
        data = {"title": "🚀 Sortie demain !", "body": f"« {name} » sort demain. Prépare-toi ! 🎉",
                "url": "/planning", "tag": f"release-{e['id']}", "kind": "public"}
        subs = await db.push_subscriptions.find(_subs_ici({"pref": "all"}), {"_id": 0}).to_list(2000)
        for s in subs:
            await _send_push_sub(s, data)
        await db.roadmap.update_one({"id": e["id"]}, {"$set": {"reminder_sent": True}})
        logger.info("J-1 reminder sent for roadmap '%s' to %d subs", name, len(subs))


async def _roadmap_reminder_loop():
    """Toutes les heures, dans chaque Station : les rappels J-1 du planning."""
    await asyncio.sleep(20)
    while True:
        await _dans_chaque_station("rappels du planning", _roadmap_pass)
        await asyncio.sleep(3600)


MAX_INTRO_BYTES = 10 * 1024 * 1024


@api_router.post("/intro/video")
async def upload_intro_video(file: UploadFile = File(...), _admin=Depends(require_admin)):
    data = await file.read()
    if len(data) > MAX_INTRO_BYTES:
        raise HTTPException(413, "Vidéo trop volumineuse (max 10 Mo)")
    b64 = base64.b64encode(data).decode("utf-8")
    await db.intro_media.update_one({"key": "intro"},
        {"$set": {"key": "intro", "data": b64, "content_type": file.content_type or "video/mp4"}}, upsert=True)
    await db.settings.update_one({"key": "site"}, {"$set": {"intro_has_video": True}}, upsert=True)
    return {"ok": True}


@api_router.get("/intro/video")
async def stream_intro_video(request: Request):
    media = await db.intro_media.find_one({"key": "intro"}, {"_id": 0})
    if not media:
        raise HTTPException(404, "Aucune vidéo d'intro")
    return ranged(request, base64.b64decode(media["data"]), media.get("content_type", "video/mp4"))


@api_router.delete("/intro/video")
async def delete_intro_video(_admin=Depends(require_admin)):
    await db.intro_media.delete_many({"key": "intro"})
    await db.settings.update_one({"key": "site"}, {"$set": {"intro_has_video": False}}, upsert=True)
    return {"ok": True}


# ---------------- Seed ----------------
DEFAULT_CATEGORIES = [
    {"key": "livres", "label": "Livres", "kanji": "本", "order": 1},
    {"key": "films", "label": "Films", "kanji": "映", "order": 2},
    {"key": "series", "label": "Séries", "kanji": "劇", "order": 3},
    {"key": "dojo", "label": "Tengoku Dojo", "kanji": "道場", "order": 4},
    {"key": "avenir", "label": "À venir", "kanji": "来", "order": 5},
]

DEFAULT_CREATIONS = [
    {"title": "Born X Burn", "kanji": "焔", "category": "livres", "tagline": "Naître dans les flammes",
     "synopsis": "Un roman initiatique où la renaissance passe par le feu. Lisez les premiers chapitres gratuitement ou procurez-vous l'ouvrage complet.",
     "launch_type": "chapters", "launch_label": "Lire le chapitre 1", "buy_url": "https://example.com/born-x-burn", "order": 1,
     "chapters": [{"id": str(uuid.uuid4()), "title": "Chapitre 1 — Braise", "content": "La cendre retombait doucement sur la ville endormie. Kai ouvrit les yeux.\n\nLes flammes n'avaient rien laissé, sinon lui.", "image": ""}]},
    {"title": "Cosmic Bunny", "kanji": "宇", "category": "livres", "tagline": "Le lapin des étoiles",
     "synopsis": "Une saga en plusieurs épisodes suivant un lapin cosmique à travers les galaxies.",
     "launch_type": "episodes", "launch_label": "Voir les épisodes", "order": 2,
     "episodes": [{"id": str(uuid.uuid4()), "title": "Épisode 1 — Le Terrier", "description": "Le départ.", "url": ""},
                  {"id": str(uuid.uuid4()), "title": "Épisode 2 — La Comète", "description": "La rencontre.", "url": ""}]},
    {"title": "La Cité des Cieux", "kanji": "天", "category": "livres", "tagline": "Là où le ciel touche la terre",
     "synopsis": "Épopée feuilletonnée d'une cité suspendue entre les nuages.",
     "launch_type": "episodes", "launch_label": "Voir les épisodes", "order": 3,
     "episodes": [{"id": str(uuid.uuid4()), "title": "Épisode 1 — L'Ascension", "description": "", "url": ""},
                  {"id": str(uuid.uuid4()), "title": "Épisode 2 — Les Gardiens", "description": "", "url": ""}]},
    {"title": "Requiem District", "kanji": "鎮", "category": "livres", "tagline": "Le quartier des âmes",
     "synopsis": "Un thriller sombre au cœur d'un district oublié.",
     "launch_type": "reader", "launch_label": "Lire un extrait", "launch_content": "Extrait\n\nLes néons grésillaient au-dessus des flaques.", "order": 4},
    {"title": "Soulfreed", "kanji": "魂", "category": "livres", "tagline": "L'âme libérée",
     "synopsis": "Une quête de liberté intérieure.",
     "launch_type": "reader", "launch_label": "Lire un extrait", "launch_content": "Extrait\n\nElle respira pour la première fois.", "order": 5},
    {"title": "Blue Flower", "kanji": "蒼", "category": "films", "tagline": "La fleur bleue",
     "synopsis": "Un film poétique sur l'amour et la mémoire.", "launch_type": "link", "launch_label": "Lancer le film", "launch_url": "", "order": 1},
    {"title": "Liberty's Chroma : Zaina", "kanji": "彩", "category": "films", "tagline": "Les couleurs de la liberté",
     "synopsis": "Le premier volet d'une fresque visuelle éclatante.", "launch_type": "link", "launch_label": "Lancer le film", "launch_url": "", "order": 2},
    {"title": "Cher Père", "kanji": "父", "category": "films", "tagline": "Une lettre au silence",
     "synopsis": "Un drame intime sur la filiation.", "launch_type": "link", "launch_label": "Lancer le film", "launch_url": "", "order": 3},
    {"title": "Tengoku Dojo", "kanji": "道場", "category": "dojo", "tagline": "L'art de créer des histoires",
     "synopsis": "Un écosystème dédié à accompagner celles et ceux qui veulent créer des histoires. Ateliers, méthodes et inspiration.",
     "launch_type": "info", "launch_label": "Entrer dans le dojo", "order": 1},
    {"title": "Born X Burn II", "kanji": "焔", "category": "avenir", "tagline": "Le retour des flammes",
     "synopsis": "La suite tant attendue.", "launch_type": "info", "launch_label": "Bientôt", "coming_soon": True, "order": 1},
    {"title": "Liberty's Chroma II", "kanji": "彩", "category": "avenir", "tagline": "Nouvelles couleurs",
     "synopsis": "Le second chapitre de la fresque.", "launch_type": "info", "launch_label": "Bientôt", "coming_soon": True, "order": 2},
    {"title": "Katana Kid", "kanji": "刀", "category": "avenir", "tagline": "La lame du jeune héros",
     "synopsis": "Une nouvelle aventure.", "launch_type": "info", "launch_label": "Bientôt", "coming_soon": True, "order": 3},
    {"title": "S.A.M : Service Après Mort", "kanji": "死", "category": "avenir", "tagline": "Série",
     "synopsis": "Une série sur l'au-delà administratif.", "launch_type": "info", "launch_label": "Bientôt", "coming_soon": True, "order": 4},
]


async def ensure_seed():
    if await db.categories.count_documents({}) == 0:
        await db.categories.insert_many([Category(**c).model_dump() for c in DEFAULT_CATEGORIES])
        logger.info("Seeded categories")
    if await db.creations.count_documents({}) == 0:
        await db.creations.insert_many([Creation(**c).model_dump() for c in DEFAULT_CREATIONS])
        logger.info("Seeded creations")
    # idempotent migration: upgrade seeded books that gained chapters
    for c in DEFAULT_CREATIONS:
        if c.get("chapters"):
            existing = await db.creations.find_one({"title": c["title"]}, {"_id": 0})
            if existing and not existing.get("chapters"):
                await db.creations.update_one({"title": c["title"]}, {"$set": {
                    "chapters": c["chapters"], "launch_type": "chapters",
                    "launch_label": c.get("launch_label", "Lire"), "updated_at": now_iso()}})
                logger.info("Migrated %s to chapters", c["title"])


@api_router.post("/seed")
async def seed(force: bool = False, _admin=Depends(require_admin)):
    if force:
        await db.creations.delete_many({})
        await db.categories.delete_many({})
        await db.media.delete_many({})
    await ensure_seed()
    return {"ok": True}


# ==================== AUTH (comptes visiteurs) ====================
JWT_SECRET = os.environ['JWT_SECRET']
JWT_ALG = "HS256"
TOKEN_DAYS = 60
EMERGENT_SESSION_URL = "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data"
pwd = PasswordHash.recommended()

# ---- Rate limiting en mémoire (anti brute-force, sans dépendance externe) ----
# Fenêtre glissante par IP + bucket. Suffisant pour une instance unique (Emergent).
_RL_HITS: Dict[str, List[float]] = {}


_TRUSTED_HOPS = max(1, int(os.environ.get("TRUSTED_PROXY_HOPS", "1") or 1))


def _client_ip(request: Request) -> str:
    # Sécurité : le premier élément de X-Forwarded-For est écrit par le client (falsifiable).
    # On ne lit que l'adresse ajoutée par notre propre proxy (en partant de la droite).
    fwd = [p.strip() for p in request.headers.get("x-forwarded-for", "").split(",") if p.strip()]
    if fwd:
        return fwd[-min(_TRUSTED_HOPS, len(fwd))]
    return request.client.host if request.client else "?"


def rate_limit(request: Request, bucket: str, limit: int, window: int):
    import time
    now = time.time()
    key = f"{bucket}:{_client_ip(request)}"
    hits = [t for t in _RL_HITS.get(key, []) if now - t < window]
    if len(hits) >= limit:
        raise HTTPException(429, "Trop de tentatives. Réessaie dans quelques minutes.")
    hits.append(now)
    _RL_HITS[key] = hits
    if len(_RL_HITS) > 50000:  # mémoire bornée : on oublie les compteurs expirés
        for k in [k for k, v in _RL_HITS.items() if not v or now - v[-1] > 3600]:
            _RL_HITS.pop(k, None)


class RegisterInput(BaseModel):
    email: str
    password: str
    name: Optional[str] = None
    _pseudo = field_validator("name")(classmethod(lambda cls, v: _pseudo_ok(v)))
    birthdate: Optional[str] = None   # AAAA-MM-JJ — 15 ans minimum
    newsletter: bool = False          # inscription à la newsletter uniquement sur consentement
    secours_q: str = Field("", max_length=140)   # la question de secours (Sayuri la posera si une connexion paraît suspecte)
    secours_r: str = Field("", max_length=80)
    secours_i: str = Field("", max_length=140)


class LoginInput(BaseModel):
    email: str
    password: str


class GoogleSessionInput(BaseModel):
    session_id: str


class SyncInput(BaseModel):
    name: Optional[str] = None
    _pseudo = field_validator("name")(classmethod(lambda cls, v: _pseudo_ok(v)))
    avatar: Optional[str] = None

    _team = field_validator("avatar")(classmethod(lambda cls, v: _no_team_portrait(v)))
    favorites: Optional[List[str]] = None
    preferences: Optional[Dict] = None

    # un compte ne remplit pas la base : préférences 32 Ko au plus, 500 favoris, un avatar d'image raisonnable
    @field_validator("preferences")
    @classmethod
    def _prefs_taille(cls, v):
        if v is not None and len(json.dumps(v, default=str)) > 32_000:
            raise ValueError("Préférences trop lourdes")
        return v

    @field_validator("favorites")
    @classmethod
    def _favs_taille(cls, v):
        if v is not None and (len(v) > 500 or any(len(str(x)) > 120 for x in v)):
            raise ValueError("Trop de favoris")
        return v

    @field_validator("avatar")
    @classmethod
    def _avatar_taille(cls, v):
        # trop lourd, ou un lien qui n'est pas une image (javascript:, data: autre qu'une image…) : on l'ignore sans bloquer la connexion
        if v and (len(v) > 400_000 or re.match(r"^\s*(javascript|vbscript|file):", v, re.I) or (v.strip().lower().startswith("data:") and not re.match(r"^data:image/(png|jpe?g|webp|gif);base64,", v.strip(), re.I))):
            return ""
        return v


class ClaimAdminInput(BaseModel):
    pin: str


def _mint_token(uid: str, email: str) -> str:
    now = datetime.now(timezone.utc)
    payload = {"sub": uid, "email": email, "iat": int(now.timestamp()),
               "exp": int((now + timedelta(days=TOKEN_DAYS)).timestamp())}
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)


def _public_user(u: dict) -> dict:
    return {"id": u.get("id"), "email": u.get("email"), "name": u.get("name"),
            "avatar": u.get("avatar"), "favorites": u.get("favorites", []),
            "preferences": u.get("preferences", {}), "is_admin": bool(u.get("is_admin", False)),
            "birthdate_set": bool(u.get("birthdate")), "is_minor": _bd_is_minor(u.get("birthdate")),
            "email_verified": bool(u.get("email_verified", True)), "secours_set": bool(u.get("secours"))}


async def _subscribe_email(email: str):
    if email and not await db.subscribers.find_one({"email": email}):
        await db.subscribers.insert_one(Subscriber(email=email).model_dump())


async def get_current_user(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(401, "Non authentifié")
    token = authorization.split(" ", 1)[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
    except jwt.PyJWTError:
        raise HTTPException(401, "Session invalide")
    u = await db.users.find_one({"id": payload["sub"]}, {"_id": 0})
    if not u:
        raise HTTPException(401, "Utilisateur introuvable")
    if u.get("quarantaine"):  # trois mauvaises réponses à la question de secours : même un jeton déjà ouvert ne sert plus
        raise HTTPException(403, "Ce compte est en quarantaine. Le créateur de la Station le débloquera après vérification.")
    # les rôles dépendent de la Station : « is_admin » = propriétaire de celle-ci ; « plateforme » = l'administrateur de toutes
    u["plateforme"] = bool(u.get("is_admin"))
    u["is_admin"] = await _proprietaire_ici({**u, "is_admin": u["plateforme"]})
    return u


async def _ensure_profile_for_user(user: dict):
    """Compte = profil : garantit un profil Membre (canonique, keyé par account_id) pour chaque compte."""
    uid = user.get("id")
    if not uid:
        return
    existing = await db.profiles.find_one({"account_id": uid})
    if existing:
        return
    name = user.get("name") or ((user.get("email") or "").split("@")[0]) or "Membre"
    now = now_iso()
    await db.profiles.update_one(
        {"account_id": uid},
        {"$setOnInsert": {
            "id": uid, "account_id": uid, "name": name,
            "avatar": user.get("avatar") or "", "email": "",
            "instagram": "", "hide_tier": _bd_is_minor(user.get("birthdate")),
            "created_at": now, "updated_at": now,
        }},
        upsert=True,
    )


async def _send_verify_email(user: dict) -> bool:
    tok = user.get("verify_token")
    if not tok:
        return False
    link = f"{_site_url().rstrip('/')}/api/auth/verify?token={tok}"
    html = (f"<p>Bienvenue sur Station Nexus.</p><p>Confirme ton adresse pour sécuriser ton compte :</p>"
            f"<p><a href=\"{link}\">Confirmer mon adresse</a></p><p>Si tu n'as pas créé de compte, ignore ce message.</p>")
    try:
        return await _send_email(user["email"], "Confirme ton adresse · Station Nexus", html)
    except Exception:  # l'inscription ne doit pas échouer si l'envoi tombe
        return False


@api_router.get("/auth/verify")
async def auth_verify(token: str, request: Request):
    rate_limit(request, "verify", 30, 3600)
    if not token or len(token) > 100:
        raise HTTPException(400, "Lien invalide")
    u = await db.users.find_one({"verify_token": token}, {"_id": 0, "id": 1})
    if not u:
        raise HTTPException(400, "Lien invalide ou déjà utilisé")
    await db.users.update_one({"id": u["id"]}, {"$set": {"email_verified": True}, "$unset": {"verify_token": ""}})
    from fastapi.responses import RedirectResponse
    return RedirectResponse(f"{_site_url().rstrip('/')}/?email=ok", status_code=302)


@api_router.post("/auth/verify/resend")
async def auth_verify_resend(request: Request, user=Depends(get_current_user)):
    rate_limit(request, "verify-resend", 3, 3600)
    u = await db.users.find_one({"id": user["id"]}, {"_id": 0})
    if not u or u.get("email_verified") or not u.get("password_hash"):
        return {"ok": True, "verified": True}
    if not u.get("verify_token"):
        u["verify_token"] = secrets.token_urlsafe(32)
        await db.users.update_one({"id": u["id"]}, {"$set": {"verify_token": u["verify_token"]}})
    return {"ok": await _send_verify_email(u)}


@api_router.post("/auth/register")
async def auth_register(data: RegisterInput, request: Request):
    rate_limit(request, "register", 5, 3600)
    garde.verifier(request)
    email = data.email.strip().lower()
    if not email or not data.password:
        raise HTTPException(400, "Email et mot de passe requis")
    if not data.birthdate:
        raise HTTPException(400, "Indique ta date de naissance")
    birthdate = check_birthdate(data.birthdate)
    if len(data.password) < 8 or len(data.password) > 200:
        raise HTTPException(400, "Le mot de passe doit faire au moins 8 caractères")
    if len(email) > 200 or not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email):
        raise HTTPException(400, "Adresse email invalide")
    existing = await db.users.find_one({"email": email})
    if existing and existing.get("password_hash"):
        raise HTTPException(409, "Cet email a déjà un compte")
    if existing:
        # Sécurité : un compte créé par Google n'a pas de mot de passe. Sans vérification de l'email,
        # poser un mot de passe ici permettrait à n'importe qui de prendre ce compte.
        raise HTTPException(409, "Cet email a déjà un compte. Connecte-toi avec Google.")
    now = datetime.now(timezone.utc).isoformat()
    if True:
        user = {"id": str(uuid.uuid4()), "email": email, "name": data.name or email.split("@")[0],
                "avatar": None, "password_hash": pwd.hash(data.password), "favorites": [], "birthdate": birthdate,
                "preferences": {}, "is_admin": False, "created_at": now, "updated_at": now,
                "email_verified": False, "verify_token": secrets.token_urlsafe(32)}
        if len(data.secours_q.strip()) >= 6 and len(data.secours_r.strip()) >= 2:
            from remparts import secours_doc
            user["secours"] = secours_doc(data.secours_q, data.secours_r, data.secours_i)
        await db.users.insert_one(user)
        await REMPARTS["retenir_appareil"](user["id"], request)
        user = await db.users.find_one({"email": email}, {"_id": 0})
        await _send_verify_email(user)
    if data.newsletter:
        await _subscribe_email(email)
    await _ensure_profile_for_user(user)
    return {"token": _mint_token(user["id"], email), "user": _public_user(user)}


@api_router.post("/auth/login")
async def auth_login(data: LoginInput, request: Request):
    rate_limit(request, "login", 10, 300)
    garde.verifier(request)
    email = data.email.strip().lower()
    user = await db.users.find_one({"email": email})
    if not user or not user.get("password_hash") or not pwd.verify(data.password, user["password_hash"]):
        await REMPARTS["login_failed"](email, request)
        raise HTTPException(401, "Email ou mot de passe incorrect")
    await _ensure_profile_for_user(user)
    step = await REMPARTS["after_password"](user, request)  # double clé : le jeton ne vient qu'après le code
    if step:
        return step
    return {"token": _mint_token(user["id"], email), "user": _public_user(user)}


@api_router.post("/auth/google/session")
async def auth_google_session(data: GoogleSessionInput, request: Request):
    rate_limit(request, "google", 20, 300)
    async with httpx.AsyncClient(timeout=15) as hc:
        r = await hc.get(EMERGENT_SESSION_URL, headers={"X-Session-ID": data.session_id})
    if r.status_code != 200:
        raise HTTPException(401, "Connexion Google échouée")
    p = r.json()
    email = (p.get("email") or "").strip().lower()
    if not email:
        raise HTTPException(401, "Email Google indisponible")
    now = datetime.now(timezone.utc).isoformat()
    user = await db.users.find_one({"email": email})
    if user:
        await db.users.update_one({"email": email}, {"$set": {
            "name": user.get("name") or p.get("name"),
            "avatar": user.get("avatar") or p.get("picture"),
            "google_sub": p.get("id"), "updated_at": now}})
    else:
        user = {"id": str(uuid.uuid4()), "email": email, "name": p.get("name") or email.split("@")[0],
                "avatar": p.get("picture"), "google_sub": p.get("id"), "favorites": [],
                "preferences": {}, "is_admin": False, "created_at": now, "updated_at": now}
        await db.users.insert_one(user)
    user = await db.users.find_one({"email": email}, {"_id": 0})
    await _ensure_profile_for_user(user)
    step = await REMPARTS["after_password"](user, request)
    if step:
        return step
    return {"token": _mint_token(user["id"], email), "user": _public_user(user)}


@api_router.get("/auth/me")
async def auth_me(user=Depends(get_current_user)):
    return {"user": _public_user(user)}


@api_router.put("/auth/sync")
async def auth_sync(data: SyncInput, user=Depends(get_current_user)):
    patch = {"updated_at": datetime.now(timezone.utc).isoformat()}
    if data.name is not None:
        patch["name"] = data.name
    if data.avatar is not None:
        patch["avatar"] = data.avatar
    if data.favorites is not None:
        patch["favorites"] = data.favorites
    if data.preferences is not None:
        patch["preferences"] = data.preferences
    await db.users.update_one({"id": user["id"]}, {"$set": patch})
    u = await db.users.find_one({"id": user["id"]}, {"_id": 0})
    return {"user": _public_user(u)}


async def get_admin_user(user=Depends(get_current_user)):
    if not user.get("is_admin"):
        raise HTTPException(403, "Réservé à l'administrateur")
    return user


@api_router.get("/admin/revenue")
async def admin_revenue(user=Depends(get_admin_user)):
    """Revenue dashboard computed purely from the DB: members, their subscriptions and purchases. No Stripe calls."""
    s = await db.settings.find_one({"key": "site"}, {"_id": 0}) or {}
    tiers = s.get("membership_tiers") or SiteSettings().membership_tiers
    tier_map = {t.get("id"): t for t in tiers}

    # member name resolver (profile name > account name > email prefix)
    users = {u["id"]: u for u in await db.users.find({}, {"_id": 0, "id": 1, "name": 1, "email": 1}).to_list(100000)}
    profiles_by_acc = {}
    async for p in db.profiles.find({"account_id": {"$nin": [None, ""]}}, {"_id": 0, "account_id": 1, "name": 1}):
        profiles_by_acc[p.get("account_id")] = p.get("name")
    def member_name(uid):
        if profiles_by_acc.get(uid):
            return profiles_by_acc[uid]
        u = users.get(uid, {})
        return u.get("name") or (u.get("email") or "").split("@")[0] or "Membre"

    # ---- unit purchases ----
    creations = {c["id"]: c for c in await db.creations.find({}, {"_id": 0, "id": 1, "title": 1, "price_eur": 1, "tracks.id": 1, "tracks.title": 1, "tracks.price_eur": 1}).to_list(10000)}
    for c in list(creations.values()):  # un titre vendu seul : « Album · Titre », à son prix
        for t in (c.get("tracks") or []):
            creations[f"{c['id']}#{t.get('id')}"] = {"title": f"{c.get('title') or ''} · {t.get('title') or 'Titre'}", "price_eur": t.get("price_eur") or 0}
    purchases = await db.purchases.find({}, {"_id": 0, "creation_id": 1, "user_id": 1, "created_at": 1}).to_list(100000)
    unit_count = len(purchases)
    unit_revenue = 0.0
    per_creation = {}
    recent = []
    for p in purchases:
        cr = creations.get(p.get("creation_id"), {})
        price = float(cr.get("price_eur") or 0)
        unit_revenue += price
        key = p.get("creation_id")
        agg = per_creation.setdefault(key, {"title": cr.get("title") or "Création supprimée", "count": 0, "revenue": 0.0})
        agg["count"] += 1
        agg["revenue"] += price
        recent.append({"kind": "Achat", "label": cr.get("title") or "Création supprimée",
                       "member": member_name(p.get("user_id")), "amount": round(price, 2), "date": p.get("created_at")})
    top_creations = sorted(per_creation.values(), key=lambda x: x["revenue"], reverse=True)[:8]

    # ---- active subscriptions ----
    now = datetime.now(timezone.utc)
    active_mems = []
    async for m in db.memberships.find({"status": "active"}, {"_id": 0, "user_id": 1, "tier_id": 1, "current_period_end": 1, "updated_at": 1}):
        cpe = m.get("current_period_end")
        if cpe:
            try:
                if datetime.fromisoformat(cpe) < now:
                    continue
            except Exception:
                pass
        active_mems.append(m)
    by_tier_count = {}
    mrr = 0.0
    for m in active_mems:
        tid = m.get("tier_id") or "soutien"
        by_tier_count[tid] = by_tier_count.get(tid, 0) + 1
        t = tier_map.get(tid, {})
        price = float(t.get("price_eur") or 0)
        recent.append({"kind": "Abonnement", "label": t.get("name") or tid.title(),
                       "member": member_name(m.get("user_id")), "amount": round(price, 2), "date": m.get("updated_at")})
    by_tier = []
    for tid, cnt in by_tier_count.items():
        t = tier_map.get(tid, {})
        price = float(t.get("price_eur") or 0)
        monthly = price * cnt
        mrr += monthly
        by_tier.append({"id": tid, "name": t.get("name") or tid.title(), "price": price, "count": cnt, "monthly": round(monthly, 2)})
    by_tier.sort(key=lambda x: x["price"], reverse=True)
    active_count = len(active_mems)

    # les soutiens « une fois »
    dons = await db.payment_transactions.find({"kind": "soutien", "payment_status": "paid"}, {"_id": 0, "user_id": 1, "amount": 1, "created_at": 1}).to_list(100000)
    dons_total = sum(int(d.get("amount") or 0) for d in dons) / 100
    recent += [{"kind": "Soutien", "label": "Une fois", "member": member_name(d.get("user_id")), "amount": round(int(d.get("amount") or 0) / 100, 2), "date": d.get("created_at")} for d in dons]

    recent.sort(key=lambda x: x.get("date") or "", reverse=True)
    recent = recent[:15]

    return {
        "currency": "eur",
        "soutiens": {"count": len(dons), "revenue": round(dons_total, 2)},
        "unit": {"count": unit_count, "revenue": round(unit_revenue, 2)},
        "subscriptions": {"active_count": active_count, "mrr": round(mrr, 2), "by_tier": by_tier},
        "total_estimated": round(unit_revenue + mrr + dons_total, 2),
        "top_creations": [{"title": c["title"], "count": c["count"], "revenue": round(c["revenue"], 2)} for c in top_creations],
        "recent": recent,
    }


# ---------------- Stripe monetization ----------------
stripe.api_key = os.environ.get("STRIPE_SECRET_KEY") or os.environ.get("STRIPE_API_KEY") or "sk_test_emergent"
STRIPE_WEBHOOK_SECRET = os.environ.get("STRIPE_WEBHOOK_SECRET", "")
_tax_ready = False


def _ensure_tax():
    global _tax_ready
    if _tax_ready:
        return
    try:
        s = stripe.tax.Settings.retrieve()
        if not (s.get("head_office") and s["head_office"].get("address")):
            stripe.tax.Settings.modify(
                head_office={"address": {"country": "FR", "line1": "1 Rue de la Station", "city": "Paris", "postal_code": "75001"}},
                defaults={"tax_behavior": "exclusive"},
            )
    except Exception as e:
        logging.getLogger(__name__).warning("tax settings: %s", e)
    _tax_ready = True


def _ensure_price(lookup_key: str, name: str, amount_cents: int, interval: Optional[str] = None):
    """Idempotent Stripe Product+Price by lookup_key. Recreates price if amount changed."""
    existing = stripe.Price.list(lookup_keys=[lookup_key], active=True, limit=1, expand=["data.product"]).data
    if existing:
        p = existing[0]
        if p.unit_amount == amount_cents and p.currency == "eur":
            return p.id
        stripe.Price.modify(p.id, active=False)
    # find/create product
    product = None
    for pr in stripe.Product.list(active=True, limit=100).auto_paging_iter():
        if pr.get("metadata", {}).get("sx_lookup") == lookup_key:
            product = pr
            break
    if product is None:
        product = stripe.Product.create(name=name, tax_code="txcd_10302000",
                                        metadata={"managed_by": "stationexus", "sx_lookup": lookup_key})
    kwargs = dict(product=product.id, unit_amount=amount_cents, currency="eur",
                  lookup_key=lookup_key, transfer_lookup_key=True)
    if interval:
        kwargs["recurring"] = {"interval": interval}
    return stripe.Price.create(**kwargs).id


def _create_session(price_id: str, mode: str, origin: str, metadata: dict):
    kwargs = dict(
        line_items=[{"price": price_id, "quantity": 1}],
        mode=mode,
        success_url=f"{origin}/payment/success?session_id={{CHECKOUT_SESSION_ID}}",
        cancel_url=f"{origin}/payment/cancel",
        metadata=metadata,
    )
    if mode == "subscription":
        kwargs["subscription_data"] = {"metadata": metadata}
    try:
        _ensure_tax()
        return stripe.checkout.Session.create(**kwargs, managed_payments={"enabled": True})
    except Exception:
        try:
            return stripe.checkout.Session.create(**kwargs)  # plain fallback (no tax help)
        except stripe.error.StripeError as e:
            raise HTTPException(500, f"Stripe: {getattr(e, 'user_message', None) or str(e)}")


def _session_createur(compte: str, nom: str, amount: int, mode: str, origin: str, metadata: dict, fee: Optional[int], fee_pct: Optional[float]):
    """Paiement direct sur le compte Stripe du créateur : il est le vendeur ; la plateforme prélève sa commission au passage."""
    meta = {**metadata, "station": STATION.get()}
    price_data = {"currency": "eur", "unit_amount": amount, "product_data": {"name": nom}}
    if mode == "subscription":
        price_data["recurring"] = {"interval": "month"}
    kwargs = dict(line_items=[{"price_data": price_data, "quantity": 1}], mode=mode, metadata=meta,
                  success_url=f"{origin}/payment/success?session_id={{CHECKOUT_SESSION_ID}}", cancel_url=f"{origin}/payment/cancel")
    if mode == "subscription":
        kwargs["subscription_data"] = {"metadata": meta, **({"application_fee_percent": fee_pct} if fee_pct else {})}
    else:
        kwargs["payment_intent_data"] = {"metadata": meta, **({"application_fee_amount": fee} if fee else {})}
    try:
        return stripe.checkout.Session.create(**kwargs, stripe_account=compte)
    except stripe.error.StripeError as e:
        raise HTTPException(502, f"Stripe : {getattr(e, 'user_message', None) or 'indisponible'}")


def _session_soutien(compte: Optional[str], amount: int, origin: str, metadata: dict, fee: int):
    """« Soutenir une fois » : une somme libre, une seule fois, sans rien débloquer. Aucun produit créé chez Stripe."""
    if compte:
        return _session_createur(compte, "Soutien, une fois", amount, "payment", origin, metadata, fee, None)
    meta = {**metadata, "station": STATION.get()}
    try:
        return stripe.checkout.Session.create(
            line_items=[{"price_data": {"currency": "eur", "unit_amount": amount, "product_data": {"name": "Soutien, une fois"}}, "quantity": 1}],
            mode="payment", metadata=meta, payment_intent_data={"metadata": meta}, submit_type="pay",
            success_url=f"{origin}/payment/success?session_id={{CHECKOUT_SESSION_ID}}", cancel_url=f"{origin}/payment/cancel")
    except stripe.error.StripeError as e:
        raise HTTPException(502, f"Stripe : {getattr(e, 'user_message', None) or 'indisponible'}")


class CheckoutInput(BaseModel):
    kind: str  # "creation" | "track" | "membership" | "soutien"
    montant: Optional[int] = None                    # un soutien : des euros entiers
    mot: str = Field("", max_length=300)             # le mot qui l'accompagne, lu par l'artiste seulement
    creation_id: Optional[str] = None
    track_id: Optional[str] = None
    tier_id: Optional[str] = None
    origin_url: str
    consents: Optional[Dict[str, Any]] = None  # CGV, accès immédiat, accord parental (preuve)


async def _grant(session_id: str):
    """Idempotently grant entitlement for a paid session."""
    rec = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if not rec or rec.get("granted"):
        return
    uid = rec.get("user_id")
    now = datetime.now(timezone.utc).isoformat()
    compte = rec.get("compte")  # le compte Stripe du créateur (Station hébergée), sinon celui de la plateforme
    sa = {"stripe_account": compte} if compte else {}
    if rec.get("kind") in ("creation", "track") and rec.get("creation_id") and uid:
        await db.purchases.update_one(
            {"user_id": uid, "creation_id": rec["creation_id"]},
            {"$set": {"user_id": uid, "creation_id": rec["creation_id"], "session_id": session_id, "created_at": now}},
            upsert=True,
        )
    elif rec.get("kind") == "membership" and uid:
        sub_id, cpe = rec.get("stripe_subscription_id"), None
        if sub_id:
            try:
                sub = await asyncio.to_thread(stripe.Subscription.retrieve, sub_id, **sa)
                cpe = datetime.fromtimestamp(sub["current_period_end"], tz=timezone.utc).isoformat()
            except Exception:
                pass
        # Un seul abonnement actif par compte : on résilie l'ancien si le palier change
        existing = await db.memberships.find_one({"user_id": uid}, {"_id": 0})
        old_sub = (existing or {}).get("stripe_subscription_id")
        if old_sub and old_sub != sub_id:
            try:
                old_c = (existing or {}).get("compte")
                await asyncio.to_thread(stripe.Subscription.delete, old_sub, **({"stripe_account": old_c} if old_c else {}))
            except Exception as e:
                logging.getLogger(__name__).warning("cancel old sub: %s", e)
        await db.memberships.update_one(
            {"user_id": uid},
            {"$set": {"user_id": uid, "status": "active", "tier_id": rec.get("tier_id"), "stripe_subscription_id": sub_id,
                      "current_period_end": cpe, "updated_at": now, "compte": compte}},
            upsert=True,
        )
    await db.payment_transactions.update_one({"session_id": session_id}, {"$set": {"granted": True}})
    # le créateur le sait tout de suite (la fenêtre Notifications, le téléphone, le mail) — jamais l'adresse de l'acheteur
    try:
        if rec.get("kind") in ("creation", "track"):
            cr = await db.creations.find_one({"id": rec.get("creation_id")}, {"_id": 0, "title": 1}) or {}
            await notifs.prevenir("achat", f"Nouvel achat : « {str(cr.get('title') or 'une création')[:60]} »", "Quelqu'un vient de l'acheter sur ta Station.", f"/oeuvre/{rec.get('creation_id')}", uid or "")
        elif rec.get("kind") == "soutien":
            await notifs.prevenir("soutien", f"On te soutient : {(rec.get('amount') or 0) // 100} €", rec.get("mot") or "Quelqu'un vient de te soutenir, une fois.", "/atelier?etape=comptes/chiffres", uid or "")
        elif rec.get("kind") == "membership":
            await notifs.prevenir("abonnement", "Nouvel abonnement", "Quelqu'un vient de s'abonner à ta Station.", "/", uid or "")
    except Exception as e:  # noqa: BLE001
        logger.error("notification d'achat (%s) : %s", session_id, e)
    # Le registre des revenus, à partir de nos propres données (le prix de la Station au moment de la vente) :
    # la première Station garde toute la vente ; une Station hébergée laisse la commission calculée à l'achat.
    if rec.get("amount"):
        vente = rec.get("kind") in ("creation", "track", "soutien")
        try:
            if compte:
                await fin.enregistrer(db, "commission_vente" if vente else "commission_abonnement", int(rec.get("commission") or 0), rec["amount"],
                                      f"cs:{session_id}", STATION.get(), extra={"pi": rec.get("stripe_payment_intent_id") or ""})
            elif STATION.get() == DEFAULT_STATION:
                await fin.enregistrer(db, "propre_vente" if vente else "propre_abonnement", rec["amount"], rec["amount"],
                                      f"cs:{session_id}", DEFAULT_STATION, extra={"pi": rec.get("stripe_payment_intent_id") or ""})
        except Exception as e:  # noqa: BLE001
            logger.error("registre des revenus (%s) : %s", session_id, e)
    try:
        await _send_order_confirmation(rec)
    except Exception as e:
        logger.error("Confirmation de commande non envoyée (%s): %s", session_id, e)


@api_router.post("/payments/checkout")
async def create_checkout(data: CheckoutInput, request: Request, user=Depends(get_current_user)):
    origin = data.origin_url.rstrip("/")
    c = data.consents or {}
    if not c.get("cgv_accepted"):
        raise HTTPException(400, "Accepte les conditions générales de vente pour continuer")
    if data.kind in ("creation", "track") and not c.get("immediate_access_waiver"):
        raise HTTPException(400, "Demande l'accès immédiat au contenu pour finaliser l'achat")
    if not user.get("birthdate"):
        raise HTTPException(400, "Indique ta date de naissance avant ton premier achat")
    if _bd_is_minor(user.get("birthdate")) and not c.get("parental_ok"):
        raise HTTPException(400, "L'accord d'un de tes parents est nécessaire pour cet achat")
    compte, fee = None, 0
    if STATION.get() != DEFAULT_STATION:
        compte = await fin.compte_de_station(db, STATION.get())
        if not compte:
            raise HTTPException(400, "Cette Station ne peut pas encore encaisser : son créateur doit d'abord ouvrir ses paiements.")
        cfg = await FIN_CFG()
    if data.kind == "creation":
        cr = await db.creations.find_one({"id": data.creation_id}, {"_id": 0})
        if not cr:
            raise HTTPException(404, "Création introuvable")
        if not cr.get("is_paid") or (cr.get("price_eur") or 0) <= 0 or _acces_de(cr) not in ("achat", "les_deux"):
            raise HTTPException(400, "Cette création ne se vend pas à l'unité")
        amount = round(float(cr["price_eur"]) * 100)
        meta = {"user_id": user["id"], "kind": "creation", "creation_id": cr["id"]}
        if compte:
            fee = fin.fee_de(amount, cfg["commission_vente"])
            session = await asyncio.to_thread(_session_createur, compte, cr["title"][:60], amount, "payment", origin, meta, fee, None)
        else:
            price_id = await asyncio.to_thread(_ensure_price, f"sx_creation_{cr['id']}", cr["title"][:60], amount)
            session = await asyncio.to_thread(_create_session, price_id, "payment", origin, meta)
    elif data.kind == "track":
        cr = await db.creations.find_one({"id": data.creation_id}, {"_id": 0, "id": 1, "title": 1, "is_paid": 1, "tracks": 1})
        tr = next((t for t in ((cr or {}).get("tracks") or []) if t.get("id") == data.track_id), None)
        if not cr or not tr:
            raise HTTPException(404, "Titre introuvable")
        if not cr.get("is_paid") or (tr.get("price_eur") or 0) <= 0:
            raise HTTPException(400, "Ce titre ne se vend pas seul")
        amount = round(float(tr["price_eur"]) * 100)
        nom = f"{cr['title'][:36]} · {(tr.get('title') or 'Titre')[:22]}"
        meta = {"user_id": user["id"], "kind": "track", "creation_id": f"{cr['id']}#{tr['id']}"}
        if compte:
            fee = fin.fee_de(amount, cfg["commission_vente"])
            session = await asyncio.to_thread(_session_createur, compte, nom, amount, "payment", origin, meta, fee, None)
        else:
            price_id = await asyncio.to_thread(_ensure_price, f"sx_track_{cr['id']}_{tr['id']}", nom, amount)
            session = await asyncio.to_thread(_create_session, price_id, "payment", origin, meta)
    elif data.kind == "soutien":
        s = await db.settings.find_one({"key": "site"}, {"_id": 0, "soutien_libre": 1}) or {}
        if s.get("soutien_libre") is False:
            raise HTTPException(400, "Le soutien n'est pas ouvert sur cette Station")
        if not data.montant or not 1 <= data.montant <= 500:
            raise HTTPException(400, "Choisis un montant entre 1 et 500 €")
        amount = data.montant * 100
        meta = {"user_id": user["id"], "kind": "soutien"}
        if compte:
            fee = fin.fee_de(amount, cfg["commission_vente"])
        session = await asyncio.to_thread(_session_soutien, compte, amount, origin, meta, fee)
    elif data.kind == "membership":
        s = await db.settings.find_one({"key": "site"}, {"_id": 0}) or {}
        if not s.get("membership_enabled"):
            raise HTTPException(400, "L'abonnement n'est pas activé")
        tiers = s.get("membership_tiers") or []
        tier = next((t for t in tiers if t.get("id") == data.tier_id), None) or (tiers[0] if tiers else None)
        if tier:
            amount = round(float(tier.get("price_eur") or 5.0) * 100)
            tier_id = tier.get("id") or "soutien"
            tname = tier.get("name") or "Soutien"
        else:
            amount = round(float(s.get("membership_price_eur") or 5.0) * 100)
            tier_id = "soutien"
            tname = s.get("membership_title") or "Soutien Nexus"
        meta = {"user_id": user["id"], "kind": "membership", "tier_id": tier_id}
        if compte:
            fee = fin.fee_de(amount, cfg["commission_abonnement"])
            session = await asyncio.to_thread(_session_createur, compte, f"Abonnement · {tname}"[:60], amount, "subscription", origin, meta, None, cfg["commission_abonnement"])
        else:
            price_id = await asyncio.to_thread(_ensure_price, f"sx_membership_{tier_id}", f"Abonnement Nexus · {tname}", amount, interval="month")
            session = await asyncio.to_thread(_create_session, price_id, "subscription", origin, meta)
    else:
        raise HTTPException(400, "Type d'achat inconnu")
    await db.payment_transactions.insert_one({
        "session_id": session.id, "user_id": user["id"], "kind": data.kind,
        "creation_id": data.creation_id if data.kind == "creation" else (f"{data.creation_id}#{data.track_id}" if data.kind == "track" else None),
        "tier_id": data.tier_id if data.kind == "membership" else None,
        "mot": re.sub(r"\s+", " ", data.mot).strip() if data.kind == "soutien" else "",
        "amount": amount, "currency": "eur", "status": "initiated", "payment_status": "pending",
        "granted": False, "created_at": datetime.now(timezone.utc).isoformat(), "origin": origin, "compte": compte, "commission": fee,
        "consents": {**c, "server_at": datetime.now(timezone.utc).isoformat(), "ip": _client_ip(request)},
    })
    return {"checkout_url": session.url, "session_id": session.id}


@api_router.get("/payments/status/{session_id}")
async def payment_status(session_id: str):
    rec = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if not rec:
        raise HTTPException(404, "Transaction introuvable")
    if rec.get("payment_status") != "paid":
        try:
            s = await asyncio.to_thread(stripe.checkout.Session.retrieve, session_id, **({"stripe_account": rec["compte"]} if rec.get("compte") else {}))
            if s.payment_status == "paid" or s.status == "complete":
                await db.payment_transactions.update_one(
                    {"session_id": session_id, "payment_status": {"$ne": "paid"}},
                    {"$set": {"status": "completed", "payment_status": "paid",
                              "stripe_subscription_id": s.get("subscription"),
                              "stripe_payment_intent_id": s.get("payment_intent"),
                              "updated_at": datetime.now(timezone.utc).isoformat()}},
                )
                await _grant(session_id)
                rec = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
        except stripe.error.StripeError:
            pass
    return {"session_id": rec["session_id"], "status": rec["status"], "payment_status": rec["payment_status"], "kind": rec.get("kind")}


@api_router.post("/stripe/webhook")
async def stripe_webhook(request: Request):
    payload = await request.body()
    sig = request.headers.get("stripe-signature", "")
    try:
        event = stripe.Webhook.construct_event(payload, sig, STRIPE_WEBHOOK_SECRET)
    except Exception:
        raise HTTPException(400, "Signature invalide")
    obj, t = event["data"]["object"], event["type"]
    if t == "checkout.session.completed":
        await db.payment_transactions.update_one(
            {"session_id": obj["id"], "payment_status": {"$ne": "paid"}},
            {"$set": {"status": "completed", "payment_status": obj.get("payment_status", "paid"),
                      "stripe_subscription_id": obj.get("subscription"),
                      "stripe_payment_intent_id": obj.get("payment_intent"),
                      "updated_at": datetime.now(timezone.utc).isoformat()}},
        )
        await _grant(obj["id"])
    elif t in ("customer.subscription.deleted",):
        await db.memberships.update_one({"stripe_subscription_id": obj.get("id")},
                                        {"$set": {"status": "canceled", "updated_at": datetime.now(timezone.utc).isoformat()}})
    else:
        await _evenement_revenus(event)
    return {"status": "ok"}


async def _evenement_revenus(event):
    """Les événements Stripe qui font le registre des revenus (compte de la plateforme)."""
    obj, t = event["data"]["object"], event["type"]
    if t in ("application_fee.created", "application_fee.refunded"):
        # La vente elle-même est déjà au registre (calculée à l'achat). Stripe ne sert ici qu'à deux choses que
        # nos données ne savent pas : le renouvellement mensuel d'un abonnement, et un remboursement.
        acc = obj.get("account") if isinstance(obj.get("account"), str) else (obj.get("account") or {}).get("id")
        st = await fin.station_de_compte(db, acc)
        if not st:
            logger.warning("commission d'un compte inconnu : %s", obj.get("id"))
            return
        try:
            ch = await asyncio.to_thread(stripe.Charge.retrieve, obj.get("charge") if isinstance(obj.get("charge"), str) else obj["charge"]["id"], stripe_account=acc)
        except Exception as e:  # noqa: BLE001
            logger.warning("commission : paiement introuvable (%s) : %s", obj.get("id"), e)
            return
        if t == "application_fee.refunded":
            x = await db.revenus.find_one({"$or": [{"ref": f"fee:{obj['id']}"}, {"pi": ch.get("payment_intent") or "-"}]}, {"_id": 0, "ref": 1})
            if x:
                await fin.rembourser(db, x["ref"], int(obj.get("amount_refunded") or 0), int(ch.get("amount_refunded") or 0))
            return
        if not ch.get("invoice"):
            return  # une vente simple : déjà comptée à l'achat
        try:
            inv = await asyncio.to_thread(stripe.Invoice.retrieve, ch["invoice"], stripe_account=acc)
        except Exception:  # noqa: BLE001
            return
        if inv.get("billing_reason") != "subscription_cycle":
            return  # le premier mois : déjà compté à l'achat
        at = datetime.fromtimestamp(int(obj.get("created") or time.time()), tz=timezone.utc).isoformat()
        await fin.enregistrer(db, "commission_abonnement", int(obj.get("amount") or 0), int(ch.get("amount") or 0), f"fee:{obj['id']}", st, at,
                              extra={"pi": ch.get("payment_intent") or ""})
    elif t == "invoice.paid" and obj.get("billing_reason") == "subscription_cycle":
        # le renouvellement mensuel d'un abonnement de la première Station
        at = datetime.fromtimestamp(int(obj.get("created") or time.time()), tz=timezone.utc).isoformat()
        amt = int(obj.get("amount_paid") or 0)
        if amt > 0:
            await fin.enregistrer(db, "propre_abonnement", amt, amt, f"inv:{obj['id']}", DEFAULT_STATION, at, extra={"pi": obj.get("payment_intent") or ""})
    elif t == "charge.refunded":
        pi = obj.get("payment_intent")
        if pi:
            x = await db.revenus.find_one({"pi": pi}, {"_id": 0, "ref": 1})
            if x:
                r = int(obj.get("amount_refunded") or 0)
                await fin.rembourser(db, x["ref"], r, r)


@api_router.post("/stripe/webhook-connect")
async def stripe_webhook_connect(request: Request):
    """Les événements des comptes des créateurs : un paiement terminé ouvre l'accès dans SA Station."""
    payload = await request.body()
    sig = request.headers.get("stripe-signature", "")
    secret = os.environ.get("STRIPE_CONNECT_WEBHOOK_SECRET", "")
    try:
        event = stripe.Webhook.construct_event(payload, sig, secret)
    except Exception:
        raise HTTPException(400, "Signature invalide")
    await _evenement_connect(event)
    return {"status": "ok"}


async def _evenement_connect(event):
    obj, t = event["data"]["object"], event["type"]
    st = await fin.station_de_compte(db, event.get("account") or "")
    if not st:
        return
    # la Station vient du compte qui a encaissé, jamais d'une métadonnée qu'on pourrait falsifier
    jeton = STATION.set(st)
    try:
        if t == "checkout.session.completed":
            await db.payment_transactions.update_one(
                {"session_id": obj["id"], "compte": event.get("account"), "payment_status": {"$ne": "paid"}},
                {"$set": {"status": "completed", "payment_status": obj.get("payment_status", "paid"),
                          "stripe_subscription_id": obj.get("subscription"), "stripe_payment_intent_id": obj.get("payment_intent"),
                          "updated_at": datetime.now(timezone.utc).isoformat()}})
            rec = await db.payment_transactions.find_one({"session_id": obj["id"]}, {"_id": 0, "compte": 1})
            if rec and rec.get("compte") == event.get("account"):
                await _grant(obj["id"])
        elif t == "customer.subscription.deleted":
            await db.memberships.update_one({"stripe_subscription_id": obj.get("id"), "compte": event.get("account")},
                                            {"$set": {"status": "canceled", "updated_at": datetime.now(timezone.utc).isoformat()}})
        elif t == "account.updated":
            await db.stations.update_one({"slug": st}, {"$set": {"stripe_compte.pret": bool(obj.get("charges_enabled"))}})
    finally:
        STATION.reset(jeton)


@api_router.get("/about")
async def about_page():
    s = await db.settings.find_one({"key": "site"}, {"_id": 0}) or {}
    d = SiteSettings()
    return {"title": s.get("about_title") or d.about_title,
            "body": s.get("about_body") if s.get("about_body") is not None else d.about_body,
            "hero_image": s.get("about_hero_image") or d.about_hero_image,
            "creator_title": s.get("creator_title") or d.creator_title,
            "creator_name": s.get("creator_name") or d.creator_name,
            "creator_body": s.get("creator_body") if s.get("creator_body") is not None else d.creator_body,
            "creator_image": s.get("creator_image") or d.creator_image,
            "pillars": s.get("about_pillars") if s.get("about_pillars") else d.about_pillars,
            "chrono_edits": s.get("chrono_edits") or {}, "chrono_ajouts": s.get("chrono_ajouts") or []}


@api_router.get("/membership/plan")
async def membership_plan():
    s = await db.settings.find_one({"key": "site"}, {"_id": 0}) or {}
    tiers = s.get("membership_tiers")
    if not tiers:
        tiers = SiteSettings().membership_tiers
    body = s.get("membership_page_body")
    if body is None:
        body = SiteSettings().membership_page_body
    st = STATION.get()
    encaisse = bool(stripe.api_key) if st == DEFAULT_STATION else bool(await fin.compte_de_station(db, st))
    return {"enabled": bool(s.get("membership_enabled")), "tiers": tiers,
            "soutien": {"voulu": s.get("soutien_libre") is not False, "encaisse": encaisse},
            "page_title": s.get("membership_page_title") or "L'abonnement Nexus",
            "page_body": body or "",
            # backward compat
            "price_eur": s.get("membership_price_eur") or (tiers[0]["price_eur"] if tiers else 5.0),
            "title": s.get("membership_title") or "Soutien Nexus",
            "perks": s.get("membership_perks") or []}


async def _etat_paiements() -> str:
    """Ce que l'artiste a besoin de savoir : reel (l'argent arrive), essai (aucun vrai argent), verif, manque, aucun."""
    if STATION.get() == DEFAULT_STATION:
        return "reel" if re.match(r"^(sk|rk)_live_", stripe.api_key or "") else "essai"
    if await fin.compte_de_station(db, STATION.get()):
        return "reel"
    sc = (await db.stations.find_one({"slug": STATION.get()}, {"_id": 0, "stripe_compte": 1}) or {}).get("stripe_compte") or {}
    if not sc.get("id"):
        return "aucun"
    try:
        acc = await asyncio.to_thread(stripe.Account.retrieve, sc["id"])
        if acc.get("charges_enabled"):
            await db.stations.update_one({"slug": STATION.get()}, {"$set": {"stripe_compte.pret": True}})
            return "reel"
        return "verif" if acc.get("details_submitted") else "manque"
    except Exception:  # noqa: BLE001
        return "manque"


class SoutienIn(BaseModel):
    """Chaque réglage part seul : rien d'autre n'est récrit."""
    une_fois: Optional[bool] = None
    mois: Optional[bool] = None
    titre: Optional[str] = Field(None, max_length=80)
    texte: Optional[str] = Field(None, max_length=1500)
    formules: Optional[List[Dict[str, Any]]] = Field(None, min_length=1, max_length=6)


@api_router.get("/admin/soutien")
async def lire_soutien(_a=Depends(require_admin)):
    p = await membership_plan()
    o = await db.offres.find_one({"id": "page"}, {"_id": 0, "ouvert": 1}) or {}
    return {"une_fois": p["soutien"]["voulu"], "mois": p["enabled"], "titre": p["page_title"], "texte": p["page_body"], "formules": p["tiers"], "paiements": await _etat_paiements(),
            "travail": bool(o.get("ouvert")), "demandes": await db.visas.count_documents({"demande.etat": "nouvelle", "statut": "actif"}), "commandes": await db.visas.count_documents({"demande.etat": {"$in": ["parle", "encours", "livree"]}, "statut": "actif"}), "commission_vente": 0 if STATION.get() == DEFAULT_STATION else (await FIN_CFG())["commission_vente"]}


@api_router.put("/admin/soutien")
async def ecrire_soutien(body: SoutienIn, _a=Depends(require_admin)):
    d: Dict[str, Any] = {}
    if body.une_fois is not None:
        d["soutien_libre"] = body.une_fois
    if body.mois is not None:
        d["membership_enabled"] = body.mois
    if body.titre is not None:
        d["membership_page_title"] = body.titre.strip()
    if body.texte is not None:
        d["membership_page_body"] = body.texte.strip()
    if body.mois or body.formules is not None:  # la liste d'exemple devient la vraie dès qu'on ouvre : le paiement la relit ici
        L, vus = [], set()
        for t in (body.formules if body.formules is not None else (await membership_plan())["tiers"]):
            nom = str(t.get("name") or "").strip()[:40]
            try:
                prix = round(float(t.get("price_eur")), 2)
            except (TypeError, ValueError):
                prix = 0
            if not nom or not 1 <= prix <= 500:
                raise HTTPException(422, "Chaque formule a besoin d'un nom et d'un prix entre 1 et 500 €")
            i = str(t.get("id") or "") or re.sub(r"[^a-z0-9]+", "-", nom.lower()).strip("-")[:20] or "formule"
            while i in vus:
                i = f"{i[:20]}-{uuid.uuid4().hex[:4]}"
            vus.add(i)
            L.append({"id": i[:40], "name": nom, "price_eur": prix, "perks": [str(x).strip()[:140] for x in (t.get("perks") or []) if str(x).strip()][:12]})
        if body.formules is not None:
            for t in (await membership_plan())["tiers"]:
                if t.get("id") not in vus and await db.memberships.count_documents({"status": "active", "tier_id": t.get("id")}):
                    raise HTTPException(409, f"Quelqu'un paie encore « {t.get('name')} ». Tu pourras la retirer quand plus personne n'y est abonné")
        d["membership_tiers"] = L
    if d:
        await db.settings.update_one({"key": "site"}, {"$set": {**d, "key": "site"}}, upsert=True)
    return await lire_soutien(_a)


@api_router.get("/me/entitlements")
async def my_entitlements(user=Depends(get_current_user)):
    owned = await db.purchases.find({"user_id": user["id"]}, {"_id": 0, "creation_id": 1}).to_list(1000)
    return {"owned": [p["creation_id"] for p in owned], "membership_active": await _membership_active(user["id"])}


@api_router.get("/me/library")
async def my_library(user=Depends(get_current_user)):
    owned = await db.purchases.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    ids = [p["creation_id"] for p in owned]
    items = []
    if ids:
        items = await _light_creations({"id": {"$in": ids}})
    m = await db.memberships.find_one({"user_id": user["id"]}, {"_id": 0})
    active = await _membership_active(user["id"])
    return {"creations": items, "membership": {"active": active, "tier_id": (m or {}).get("tier_id"), "current_period_end": (m or {}).get("current_period_end")}}


@api_router.post("/membership/cancel")
async def membership_cancel(user=Depends(get_current_user)):
    m = await db.memberships.find_one({"user_id": user["id"]}, {"_id": 0})
    if not m or not m.get("stripe_subscription_id"):
        raise HTTPException(404, "Aucun abonnement actif")
    try:
        await asyncio.to_thread(stripe.Subscription.modify, m["stripe_subscription_id"], cancel_at_period_end=True, **({"stripe_account": m["compte"]} if m.get("compte") else {}))
    except Exception as e:
        raise HTTPException(500, f"Stripe: {e}")
    now = datetime.now(timezone.utc)
    ref = f"RES-{now.strftime('%Y%m%d')}-{uuid.uuid4().hex[:6].upper()}"
    end = m.get("current_period_end")
    await db.cancellations.insert_one({"ref": ref, "user_id": user["id"], "created_at": now.isoformat(),
                                       "subscription_id": m["stripe_subscription_id"], "effective_at": end})
    try:
        end_txt = datetime.fromisoformat(end).strftime("%d/%m/%Y") if end else "la fin de la période en cours"
    except Exception:
        end_txt = "la fin de la période en cours"
    await _send_email(user.get("email"), f"Résiliation de ton abonnement — {ref}", _mail_html("Résiliation enregistrée",
        f"<p>Nous avons bien reçu ta demande de résiliation le {now.strftime('%d/%m/%Y à %H:%M')} (UTC).</p>"
        f"<p><b>Référence :</b> {ref}<br><b>Fin de l'abonnement :</b> {end_txt}</p>"
        "<p>Tu gardes ton accès jusqu'à cette date, et aucun nouveau prélèvement n'aura lieu.</p>"
        "<p>Conserve cet email : il vaut accusé de réception.</p>"))
    return {"status": "cancel_scheduled", "current_period_end": end, "ref": ref, "at": now.isoformat()}


# ==================== Community Chat (public salon — abonnés) ====================
CHAT_ONLINE_WINDOW = 90  # seconds a user is considered "online" after last ping


class ChatMessageInput(BaseModel):
    text: str = ""
    image_id: str = ""
    reply_to: Optional[str] = None
    channel_id: str = "general"
    poll: Optional[Dict[str, Any]] = None  # {"question": str, "options": [str], "multi": bool}


class ChatChannelInput(BaseModel):
    name: str


class ChatModerateInput(BaseModel):
    user_id: str
    action: str  # ban | unban | mute | unmute


def _avatar_url(uid: str, avatar: str) -> str:
    """Une photo importée (data URI, souvent 100 Ko et plus) n'est plus recopiée dans chaque message :
    on renvoie une petite adresse servie par /chat/avatar, mise en cache par le navigateur."""
    if avatar and avatar.startswith("data:"):
        import hashlib
        return f"/api/chat/avatar/{uid}?v={hashlib.md5(avatar.encode()).hexdigest()[:10]}"
    return avatar or ""


def _slim(m: dict, key: str = "author_avatar", uid_key: str = "author_id") -> dict:
    if m and (m.get(key) or "").startswith("data:"):
        m[key] = _avatar_url(m.get(uid_key, ""), m[key])
    return m


async def _author_info(user: dict) -> dict:
    p = await db.profiles.find_one({"account_id": user["id"]}, {"_id": 0, "name": 1, "avatar": 1})
    name = (p or {}).get("name") or user.get("name") or (user.get("email") or "").split("@")[0] or "Membre"
    avatar = (p or {}).get("avatar") or user.get("avatar") or ""
    return {"name": name, "avatar": _avatar_url(user["id"], avatar)}


async def _chat_can_read(user: dict) -> bool:
    # Le salon est accessible à tout membre connecté (compte requis), pas de paywall abonnement.
    if user.get("chat_banned"):
        return False
    return True


async def require_chat_reader(user=Depends(get_current_user)):
    if not await _chat_can_read(user):
        raise HTTPException(403, "Le salon est réservé aux abonnés de la station")
    return user


def _salon_ferme():
    """25 déc. 2026 (Brichel) : une seule façon de se parler, la Discussion. Le Salon se relit, il ne s'écrit plus."""
    raise HTTPException(410, "Le Salon se relit, mais il ne s'écrit plus. Écris à l'artiste depuis sa page Contact")


@api_router.get("/chat/status")
async def chat_status(user=Depends(get_current_user)):
    can = await _chat_can_read(user)
    return {"can_read": can, "muted": bool(user.get("chat_muted")), "banned": bool(user.get("chat_banned")),
            "is_admin": bool(user.get("is_admin"))}


async def _ensure_channels():
    n = await db.chat_channels.count_documents({})
    if n == 0:
        await db.chat_channels.insert_one({"id": "general", "name": "Général", "order": 0, "created_at": now_iso()})


@api_router.get("/chat/channels")
async def chat_channels(user=Depends(require_chat_reader)):
    await _ensure_channels()
    return await db.chat_channels.find({}, {"_id": 0}).sort("order", 1).to_list(200)


@api_router.post("/chat/channels")
async def chat_channel_create(payload: ChatChannelInput, user=Depends(get_admin_user)):
    _salon_ferme()
    name = (payload.name or "").strip()[:40]
    if not name:
        raise HTTPException(400, "Nom requis")
    n = await db.chat_channels.count_documents({})
    ch = {"id": str(uuid.uuid4()), "name": name, "order": n, "created_at": now_iso()}
    await db.chat_channels.insert_one(ch)
    ch.pop("_id", None)
    return ch


@api_router.delete("/chat/channels/{cid}")
async def chat_channel_delete(cid: str, user=Depends(get_admin_user)):
    if cid == "general":
        raise HTTPException(400, "Le salon Général ne peut pas être supprimé")
    await db.chat_channels.delete_one({"id": cid})
    await db.chat_messages.delete_many({"channel_id": cid})
    return {"ok": True}


@api_router.post("/chat/upload")
async def chat_upload(file: UploadFile = File(...), user=Depends(require_chat_reader)):
    _salon_ferme()
    data = await file.read()
    if len(data) > MAX_AUDIO_BYTES:
        raise HTTPException(413, "Image trop lourde (max 12 Mo)")
    if (file.content_type or "").lower() not in _SAFE_IMAGE_TYPES:
        raise HTTPException(415, "Seules les images JPEG, PNG, GIF et WebP sont acceptées")
    aid = str(uuid.uuid4())
    b64 = base64.b64encode(data).decode("utf-8")
    doc = {"id": aid, "creation_id": "chat", "kind": "chat", "name": file.filename or "image",
           "content_type": file.content_type or "image/jpeg", "data": b64, "created_at": now_iso()}
    await db.media_assets.insert_one(doc)
    return {"id": aid, "url": f"/api/assets/{aid}"}


@api_router.get("/chat/messages")
async def chat_messages(since: Optional[str] = None, channel: str = "general", limit: int = 80, user=Depends(require_chat_reader)):
    q = {"channel_id": channel}
    if since:
        q["created_at"] = {"$gt": since}
    limit = max(1, min(limit, 200))
    if since:
        msgs = await db.chat_messages.find(q, {"_id": 0}).sort("created_at", 1).to_list(200)
    else:  # l'ouverture du salon : seulement les derniers messages, lus du plus récent au plus ancien puis remis dans l'ordre
        msgs = (await db.chat_messages.find(q, {"_id": 0}).sort("created_at", -1).limit(limit).to_list(limit))[::-1]
    return [_slim(m) for m in msgs]


# Salon en direct : le navigateur garde une requête ouverte ; elle répond dès qu'un message arrive
# (tout de suite sur le même serveur, au plus 1 s ailleurs), ou au bout de 25 s sans nouveauté.
_CHAT_EVENTS: Dict[str, asyncio.Event] = {}
_BG_TASKS: set = set()


def _bg(coro):
    """Lance une tâche à côté de la requête : la réponse part tout de suite, l'envoi (notifications) continue ensuite."""
    t = asyncio.create_task(coro)
    _BG_TASKS.add(t)
    t.add_done_callback(_BG_TASKS.discard)


def _chat_notify(channel: str):
    ev = _CHAT_EVENTS.pop(channel, None)
    if ev:
        ev.set()


@api_router.get("/chat/wait")
async def chat_wait(since: Optional[str] = None, channel: str = "general", user=Depends(require_chat_reader)):
    q = {"channel_id": channel}
    if since:
        q["created_at"] = {"$gt": since}
    loop = asyncio.get_event_loop(); end = loop.time() + 25
    while True:
        if since:
            msgs = await db.chat_messages.find(q, {"_id": 0}).sort("created_at", 1).to_list(200)
            if msgs:
                return [_slim(m) for m in msgs]
        else:
            return await chat_messages(None, channel, 80, user)
        left = end - loop.time()
        if left <= 0:
            return []
        ev = _CHAT_EVENTS.setdefault(channel, asyncio.Event())
        try:
            await asyncio.wait_for(ev.wait(), timeout=min(1.0, left))
        except asyncio.TimeoutError:
            pass


@api_router.get("/chat/avatar/{uid}")
async def chat_avatar(uid: str):
    p = await db.profiles.find_one({"account_id": uid}, {"_id": 0, "avatar": 1})
    u = await db.users.find_one({"id": uid}, {"_id": 0, "avatar": 1}) or {}
    a = (p or {}).get("avatar") or u.get("avatar") or ""
    if not a.startswith("data:") or "," not in a:
        raise HTTPException(404, "Pas de photo")
    head, b64 = a.split(",", 1)
    mime = head[5:].split(";")[0] or "image/png"
    return Response(content=base64.b64decode(b64), media_type=mime, headers={"Cache-Control": "public, max-age=86400"})


@api_router.post("/chat/messages")
async def chat_post(payload: ChatMessageInput, background_tasks: BackgroundTasks, user=Depends(require_chat_reader)):
    _salon_ferme()
    if user.get("chat_muted"):
        raise HTTPException(403, "Tu es en sourdine — tu ne peux pas écrire pour le moment")
    text = (payload.text or "").strip()[:2000]
    poll = None
    if payload.poll and (payload.poll.get("question") or "").strip():
        opts = [o for o in (payload.poll.get("options") or []) if str(o).strip()][:8]
        if len(opts) >= 2:
            poll = {"question": str(payload.poll["question"]).strip()[:200],
                    "options": [{"text": str(o).strip()[:120], "votes": []} for o in opts],
                    "multi": bool(payload.poll.get("multi"))}
    if not text and not payload.image_id and not poll:
        raise HTTPException(400, "Message vide")
    info = await _author_info(user)
    msg = {"id": str(uuid.uuid4()), "author_id": user["id"], "author_name": info["name"],
           "author_avatar": info["avatar"], "text": text, "image_id": payload.image_id or "",
           "reply_to": payload.reply_to or None, "channel_id": payload.channel_id or "general",
           "poll": poll, "reactions": {}, "pinned": False, "created_at": now_iso()}
    await db.chat_messages.insert_one(msg)
    msg.pop("_id", None)
    _chat_notify(msg["channel_id"])
    _bg(_broadcast_chat_push(dict(msg)))  # les notifications partent à côté : la réponse n'attend jamais l'envoi
    return msg


@api_router.delete("/chat/messages/{mid}")
async def chat_delete(mid: str, user=Depends(get_admin_user)):
    await db.chat_messages.delete_one({"id": mid})
    return {"ok": True}


@api_router.post("/chat/messages/{mid}/react")
async def chat_react(mid: str, body: Dict[str, str], user=Depends(require_chat_reader)):
    emoji = (body.get("emoji") or "").strip()[:8]
    if not emoji:
        raise HTTPException(400, "Emoji requis")
    m = await db.chat_messages.find_one({"id": mid}, {"_id": 0})
    if not m:
        raise HTTPException(404, "Message introuvable")
    reactions = m.get("reactions") or {}
    users = set(reactions.get(emoji, []))
    if user["id"] in users:
        users.discard(user["id"])
    else:
        users.add(user["id"])
    if users:
        reactions[emoji] = list(users)
    else:
        reactions.pop(emoji, None)
    await db.chat_messages.update_one({"id": mid}, {"$set": {"reactions": reactions}})
    return {"reactions": reactions}


@api_router.post("/chat/messages/{mid}/vote")
async def chat_vote(mid: str, body: Dict[str, int], user=Depends(require_chat_reader)):
    idx = int(body.get("option", -1))
    m = await db.chat_messages.find_one({"id": mid}, {"_id": 0})
    if not m or not m.get("poll"):
        raise HTTPException(404, "Sondage introuvable")
    poll = m["poll"]
    opts = poll.get("options") or []
    if idx < 0 or idx >= len(opts):
        raise HTTPException(400, "Option invalide")
    uid = user["id"]
    if not poll.get("multi"):
        for o in opts:
            o["votes"] = [v for v in (o.get("votes") or []) if v != uid]
    votes = set(opts[idx].get("votes") or [])
    if uid in votes:
        votes.discard(uid)
    else:
        votes.add(uid)
    opts[idx]["votes"] = list(votes)
    await db.chat_messages.update_one({"id": mid}, {"$set": {"poll": poll}})
    return {"poll": poll}


@api_router.post("/chat/ping")
async def chat_ping(user=Depends(require_chat_reader)):
    info = await _author_info(user)
    await db.chat_presence.update_one({"user_id": user["id"]},
        {"$set": {"user_id": user["id"], "name": info["name"], "avatar": info["avatar"], "last_seen": now_iso()}},
        upsert=True)
    cutoff = (datetime.now(timezone.utc) - timedelta(seconds=CHAT_ONLINE_WINDOW)).isoformat()
    online = await db.chat_presence.find({"last_seen": {"$gt": cutoff}}, {"_id": 0}).to_list(500)
    return {"online": online, "count": len(online)}


@api_router.post("/chat/moderate")
async def chat_moderate(payload: ChatModerateInput, user=Depends(get_admin_user)):
    field = {"ban": "chat_banned", "unban": "chat_banned", "mute": "chat_muted", "unmute": "chat_muted"}.get(payload.action)
    if not field:
        raise HTTPException(400, "Action invalide")
    val = payload.action in ("ban", "mute")
    await db.users.update_one({"id": payload.user_id}, {"$set": {field: val}})
    if payload.action == "ban":
        await db.chat_presence.delete_one({"user_id": payload.user_id})
    return {"ok": True, "user_id": payload.user_id, "action": payload.action}


# ---- Pinned message ----
@api_router.post("/chat/messages/{mid}/pin")
async def chat_pin(mid: str, user=Depends(get_admin_user)):
    m = await db.chat_messages.find_one({"id": mid}, {"_id": 0})
    if not m:
        raise HTTPException(404, "Message introuvable")
    newval = not m.get("pinned")
    ch = m.get("channel_id") or "general"
    if newval:
        await db.chat_messages.update_many({"pinned": True, "channel_id": ch}, {"$set": {"pinned": False}})
    await db.chat_messages.update_one({"id": mid}, {"$set": {"pinned": newval}})
    return {"pinned": newval}


@api_router.get("/chat/pinned")
async def chat_pinned(channel: str = "general", user=Depends(require_chat_reader)):
    m = await db.chat_messages.find_one({"pinned": True, "channel_id": channel}, {"_id": 0})
    return _slim(m) if m else {}


# ---- Unread badge (public + private) ----
@api_router.get("/chat/unread")
async def chat_unread(since: Optional[str] = None, user=Depends(get_current_user)):
    if not await _chat_can_read(user):
        return {"public": 0, "dm": 0, "total": 0}
    q = {"author_id": {"$ne": user["id"]}}
    if since:
        q["created_at"] = {"$gt": since}
    pub = await db.chat_messages.count_documents(q) if since else 0
    dm = await db.chat_dms.count_documents({"to_id": user["id"], "read_by": {"$ne": user["id"]}})
    return {"public": pub, "dm": dm, "total": pub + dm}


# ==================== Private messages (1-to-1) ====================
class DMInput(BaseModel):
    text: str = ""
    image_id: str = ""


async def _user_info(uid: str) -> dict:
    p = await db.profiles.find_one({"account_id": uid}, {"_id": 0, "name": 1, "avatar": 1})
    u = await db.users.find_one({"id": uid}, {"_id": 0, "name": 1, "email": 1, "avatar": 1}) or {}
    name = (p or {}).get("name") or u.get("name") or (u.get("email") or "").split("@")[0] or "Membre"
    avatar = (p or {}).get("avatar") or u.get("avatar") or ""
    return {"id": uid, "name": name, "avatar": _avatar_url(uid, avatar)}


@api_router.get("/chat/dm")
async def dm_conversations(user=Depends(require_chat_reader)):
    uid = user["id"]
    docs = await db.chat_dms.find({"$or": [{"from_id": uid}, {"to_id": uid}]}, {"_id": 0}).sort("created_at", 1).to_list(5000)
    convs = {}
    for d in docs:
        partner = d["to_id"] if d["from_id"] == uid else d["from_id"]
        c = convs.setdefault(partner, {"partner_id": partner, "last": None, "unread": 0})
        c["last"] = d
        if d["to_id"] == uid and uid not in (d.get("read_by") or []):
            c["unread"] += 1
    out = []
    for partner, c in convs.items():
        info = await _user_info(partner)
        last = c["last"]
        out.append({"partner_id": partner, "partner_name": info["name"], "partner_avatar": info["avatar"],
                    "last_text": (last.get("text") or ("📷 Image" if last.get("image_id") else "")),
                    "last_at": last.get("created_at"), "unread": c["unread"]})
    out.sort(key=lambda x: x["last_at"] or "", reverse=True)
    return out


@api_router.get("/chat/dm/{partner_id}")
async def dm_thread(partner_id: str, since: Optional[str] = None, user=Depends(require_chat_reader)):
    uid = user["id"]
    q = {"$or": [{"from_id": uid, "to_id": partner_id}, {"from_id": partner_id, "to_id": uid}]}
    if since:
        q["created_at"] = {"$gt": since}
    msgs = await db.chat_dms.find(q, {"_id": 0}).sort("created_at", 1).to_list(1000)
    # mark partner→me messages as read
    await db.chat_dms.update_many({"from_id": partner_id, "to_id": uid, "read_by": {"$ne": uid}},
                                  {"$addToSet": {"read_by": uid}})
    info = await _user_info(partner_id)
    return {"partner": info, "messages": [_slim(m, "from_avatar", "from_id") for m in msgs]}


@api_router.post("/chat/dm/{partner_id}")
async def dm_send(partner_id: str, payload: DMInput, background_tasks: BackgroundTasks, user=Depends(require_chat_reader)):
    _salon_ferme()
    if partner_id == user["id"]:
        raise HTTPException(400, "Impossible de s'écrire à soi-même")
    partner = await db.users.find_one({"id": partner_id}, {"_id": 0, "id": 1})
    if not partner:
        raise HTTPException(404, "Membre introuvable")
    text = (payload.text or "").strip()[:2000]
    if not text and not payload.image_id:
        raise HTTPException(400, "Message vide")
    info = await _author_info(user)
    dm = {"id": str(uuid.uuid4()), "from_id": user["id"], "to_id": partner_id,
          "from_name": info["name"], "from_avatar": info["avatar"], "text": text,
          "image_id": payload.image_id or "", "read_by": [user["id"]], "created_at": now_iso()}
    await db.chat_dms.insert_one(dm)
    dm.pop("_id", None)
    _bg(_dm_push(dict(dm)))
    return dm


# ==================== Web Push notifications (Niveau 2 — OS/système) ====================
class PushSubInput(BaseModel):
    subscription: Dict[str, Any]
    pref: str = "all"  # all | dm | off


class PushPrefInput(BaseModel):
    pref: str


def _webpush_send(subscription: dict, data: str):
    webpush(subscription_info=subscription, data=data,
            vapid_private_key=VAPID_PRIVATE_KEY,
            vapid_claims={"sub": VAPID_SUBJECT},
            ttl=86400)


async def _send_push_sub(sub_doc: dict, data: dict):
    if not VAPID_PRIVATE_KEY:
        return
    st = STATION.get()
    if st != DEFAULT_STATION and str(data.get("url") or "").startswith("/") and not str(data["url"]).startswith(f"/{st}/"):
        data = {**data, "url": f"/{st}{data['url']}"}  # la notification ouvre la page dans SA Station
    try:
        await asyncio.to_thread(_webpush_send, sub_doc["subscription"], json.dumps(data))
    except WebPushException as e:
        code = getattr(getattr(e, "response", None), "status_code", None)
        if code in (404, 410):
            await db.push_subscriptions.delete_one({"id": sub_doc["id"]})
    except Exception as e:  # noqa: BLE001
        logger.error("web push send failed: %s", e)


async def _broadcast_chat_push(msg: dict):
    sender = msg.get("author_id")
    body = msg.get("text") or ("📷 Image" if msg.get("image_id") else ("📊 Sondage" if msg.get("poll") else "Nouveau message"))
    ch = msg.get("channel_id", "general")
    data = {"title": f"💬 {msg.get('author_name', 'Salon')}", "body": body[:140],
            "url": "/salon", "tag": f"salon-{ch}", "kind": "public"}
    subs = await db.push_subscriptions.find(_subs_ici({"user_id": {"$ne": sender}, "pref": "all"}), {"_id": 0}).to_list(1000)
    for s in subs:
        await _send_push_sub(s, data)


async def _dm_push(dm: dict):
    body = dm.get("text") or "📷 Image"
    data = {"title": f"💌 {dm.get('from_name', 'Message privé')}", "body": body[:140],
            "url": f"/salon?tab=dm&to={dm['from_id']}&name={dm.get('from_name', '')}",
            "tag": f"dm-{dm['from_id']}", "kind": "dm"}
    subs = await db.push_subscriptions.find({"user_id": dm["to_id"], "pref": {"$ne": "off"}}, {"_id": 0}).to_list(50)
    for s in subs:
        await _send_push_sub(s, data)


@api_router.get("/push/public-key")
async def push_public_key():
    return {"key": VAPID_PUBLIC_KEY, "enabled": bool(VAPID_PRIVATE_KEY and VAPID_PUBLIC_KEY)}


@api_router.post("/push/subscribe")
async def push_subscribe(payload: PushSubInput, user=Depends(get_current_user)):
    sub = payload.subscription or {}
    endpoint = sub.get("endpoint")
    if not endpoint:
        raise HTTPException(400, "Abonnement push invalide")
    pref = payload.pref if payload.pref in ("all", "dm", "off") else "all"
    existing = await db.push_subscriptions.find_one({"endpoint": endpoint})
    doc = {"user_id": user["id"], "endpoint": endpoint, "subscription": sub, "pref": pref,
           "updated_at": now_iso()}
    ici = STATION.get()
    if existing:
        # l'appareil s'abonne aussi à cette Station (un abonnement d'avant la plateforme gardait la première)
        deja = existing.get("stations") if "stations" in existing else [DEFAULT_STATION]
        doc["stations"] = list(dict.fromkeys([*deja, ici]))[:50]
        await db.push_subscriptions.update_one({"endpoint": endpoint}, {"$set": doc})
        sid = existing["id"]
    else:
        sid = str(uuid.uuid4())
        doc["id"] = sid
        doc["created_at"] = now_iso()
        doc["stations"] = [ici]
        await db.push_subscriptions.insert_one(doc)
    return {"ok": True, "id": sid, "pref": pref}


@api_router.post("/push/pref")
async def push_pref(payload: PushPrefInput, user=Depends(get_current_user)):
    pref = payload.pref if payload.pref in ("all", "dm", "off") else "all"
    await db.push_subscriptions.update_many({"user_id": user["id"]}, {"$set": {"pref": pref, "updated_at": now_iso()}})
    return {"ok": True, "pref": pref}


@api_router.post("/push/unsubscribe")
async def push_unsubscribe(payload: Dict[str, str], user=Depends(get_current_user)):
    endpoint = (payload or {}).get("endpoint")
    if endpoint:
        await db.push_subscriptions.delete_one({"endpoint": endpoint, "user_id": user["id"]})
    else:
        await db.push_subscriptions.delete_many({"user_id": user["id"]})
    return {"ok": True}


@api_router.post("/push/test")
async def push_test(user=Depends(get_current_user)):
    subs = await db.push_subscriptions.find({"user_id": user["id"], "pref": {"$ne": "off"}}, {"_id": 0}).to_list(50)
    if not subs:
        raise HTTPException(400, "Aucun appareil abonné aux notifications")
    data = {"title": "🔔 Test Stationexus", "body": "Les notifications fonctionnent ! 🐰", "url": "/salon", "tag": "test", "kind": "test"}
    for s in subs:
        await _send_push_sub(s, data)
    return {"ok": True, "sent": len(subs)}



# ---------------- Journal de bord ----------------
DEFAULT_JOURNAL_CATEGORIES = [("Nouveautés", "#3f86ff"), ("Coulisses", "#e8524a"), ("Making-of", "#d9a62e"), ("Croquis", "#8fd9a8"), ("Annonces", "#c4b5fd")]
JOURNAL_BLOCK_TYPES = {"text", "heading", "image", "gallery", "sketch", "youtube", "quote", "music", "carnet"}


class JournalCategory(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    color: str = "#3f86ff"
    order: int = 0


class JournalCategoryInput(BaseModel):
    name: str
    color: str = "#3f86ff"
    order: int = 0


class JournalEntryInput(BaseModel):
    title: str
    subtitle: str = ""
    category_id: str = ""
    creation_id: str = ""
    date: str = ""            # AAAA-MM-JJ
    cover: str = ""           # URL /api/journal/files/...
    blocks: List[Dict[str, Any]] = Field(default_factory=list)
    show_home: bool = False
    published: bool = True
    format: str = ""          # lecture en Nexus : "livre", "vhs" ou "vinyle" ("" = livre)
    look: str = ""            # thème de page du lecteur (ambiances d'Alexandrie) ("" = presse)
    tape_url: str = ""        # format « cassette » : l'enregistrement à écouter (/api/journal-files/…)
    tape_label: str = ""      # étiquette de la cassette (ex. « Enregistrement n°3 »)
    tape_voice: str = ""      # qui parle (ex. « Brichel »)
    tape_wear: str = "usee"   # grain de la cassette : neuve | usee | tres
    doc: Optional[Dict[str, Any]] = None  # formats « livret » et « presentation » : la copie du document fait dans l'artefact (voir journal_doc.py)


class JournalEntry(JournalEntryInput):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=now_iso)
    updated_at: str = Field(default_factory=now_iso)


async def _optional_user(authorization: Optional[str]):
    try:
        return await get_current_user(authorization) if authorization else None
    except HTTPException:
        return None


def _clean_blocks(blocks):
    out = []
    for b in blocks or []:
        if isinstance(b, dict) and b.get("type") in JOURNAL_BLOCK_TYPES:
            out.append({k: v for k, v in b.items() if k in ("type", "text", "url", "urls", "caption", "author", "wide")})
    return out


def _clean_journal(payload) -> Dict[str, Any]:
    """Les champs d'une entrée, nettoyés : le document d'un livret ou d'une présentation ne garde rien d'actif."""
    fmt = payload.format if payload.format in JOURNAL_FORMATS else ""
    return {"title": payload.title.strip(), "blocks": _clean_blocks(payload.blocks), "format": fmt,
            "doc": clean_doc(payload.doc, fmt) if fmt in DOC_FORMATS and payload.doc else None}


async def _journal_push(entry: dict):
    data = {"title": f"📓 Journal de bord — {entry['title']}"[:80], "body": (entry.get("subtitle") or "Nouvelle entrée dans le journal")[:140],
            "url": f"/journal/{entry['id']}", "tag": f"journal-{entry['id']}", "kind": "public"}
    subs = await db.push_subscriptions.find(_subs_ici({"pref": {"$ne": "off"}}), {"_id": 0}).to_list(5000)
    for sub in subs:
        await _send_push_sub(sub, data)


@api_router.get("/journal/categories", response_model=List[JournalCategory])
async def journal_categories():
    if not await db.journal_categories.count_documents({}):
        for i, (n, c) in enumerate(DEFAULT_JOURNAL_CATEGORIES):
            await db.journal_categories.insert_one(JournalCategory(name=n, color=c, order=i).model_dump())
    docs = await db.journal_categories.find({}, {"_id": 0}).sort("order", 1).to_list(100)
    return [JournalCategory(**d) for d in docs]


@api_router.post("/journal/categories", response_model=JournalCategory, status_code=201)
async def journal_category_create(payload: JournalCategoryInput, _admin=Depends(require_admin)):
    if not payload.name.strip():
        raise HTTPException(400, "Nom requis")
    obj = JournalCategory(**{**payload.model_dump(), "name": payload.name.strip()})
    await db.journal_categories.insert_one(obj.model_dump())
    return obj


@api_router.put("/journal/categories/{cid}", response_model=JournalCategory)
async def journal_category_update(cid: str, payload: JournalCategoryInput, _admin=Depends(require_admin)):
    res = await db.journal_categories.update_one({"id": cid}, {"$set": {**payload.model_dump(), "name": payload.name.strip()}})
    if not res.matched_count:
        raise HTTPException(404, "Catégorie introuvable")
    return JournalCategory(**await db.journal_categories.find_one({"id": cid}, {"_id": 0}))


@api_router.delete("/journal/categories/{cid}")
async def journal_category_delete(cid: str, _admin=Depends(require_admin)):
    await db.journal_categories.delete_one({"id": cid})
    await db.journal_entries.update_many({"category_id": cid}, {"$set": {"category_id": ""}})
    return {"ok": True}


@api_router.get("/journal")
async def journal_list(category: str = "", creation_id: str = "", home: int = 0, month: str = "", limit: int = 200,
                       authorization: Optional[str] = Header(None)):
    user = await _optional_user(authorization)
    q: Dict[str, Any] = {}
    if not (user and user.get("is_admin")):
        q["published"] = True
    if category:
        q["category_id"] = category
    if creation_id:
        q["creation_id"] = creation_id
    if home:
        q["show_home"] = True
    if month:
        q["date"] = {"$regex": f"^{re.escape(month)}"}
    docs = await db.journal_entries.find(q, {"_id": 0}).sort([("date", -1), ("created_at", -1)]).to_list(max(1, min(limit, 500)))
    for d in docs:  # liste légère : extrait + nombre de blocs
        first = next((b.get("text", "") for b in d.get("blocks", []) if b.get("type") == "text" and b.get("text")), "")
        d["excerpt"] = first[:220]
        d["block_count"] = len(d.get("blocks", []))
        d["galerie"] = bool(d.get("blocks")) and d["blocks"][0].get("type") == "gallery"
        d.pop("blocks", None)
        d.pop("doc", None)  # le document entier ne part qu'avec l'entrée ouverte
    return docs


@api_router.get("/journal/{eid}", response_model=JournalEntry)
async def journal_get(eid: str, authorization: Optional[str] = Header(None)):
    d = await db.journal_entries.find_one({"id": eid}, {"_id": 0})
    if not d:
        raise HTTPException(404, "Entrée introuvable")
    if not d.get("published"):
        user = await _optional_user(authorization)
        if not (user and user.get("is_admin")):
            raise HTTPException(404, "Entrée introuvable")
    return JournalEntry(**d)


@api_router.post("/journal", response_model=JournalEntry, status_code=201)
async def journal_create(payload: JournalEntryInput, background_tasks: BackgroundTasks, _admin=Depends(require_admin)):
    if not payload.title.strip():
        raise HTTPException(400, "Titre requis")
    obj = JournalEntry(**{**payload.model_dump(), **_clean_journal(payload),
                          "date": payload.date or datetime.now(timezone.utc).strftime("%Y-%m-%d")})
    await db.journal_entries.insert_one(obj.model_dump())
    if obj.published:
        background_tasks.add_task(_journal_push, obj.model_dump())
    return obj


@api_router.put("/journal/{eid}", response_model=JournalEntry)
async def journal_update(eid: str, payload: JournalEntryInput, background_tasks: BackgroundTasks, _admin=Depends(require_admin)):
    old = await db.journal_entries.find_one({"id": eid}, {"_id": 0})
    if not old:
        raise HTTPException(404, "Entrée introuvable")
    patch = {**payload.model_dump(), **_clean_journal(payload), "updated_at": now_iso()}
    await db.journal_entries.update_one({"id": eid}, {"$set": patch})
    doc = await db.journal_entries.find_one({"id": eid}, {"_id": 0})
    if doc.get("published") and not old.get("published"):
        background_tasks.add_task(_journal_push, doc)
    return JournalEntry(**doc)


@api_router.delete("/journal/{eid}")
async def journal_delete(eid: str, _admin=Depends(require_admin)):
    res = await db.journal_entries.delete_one({"id": eid})
    if not res.deleted_count:
        raise HTTPException(404, "Entrée introuvable")
    return {"ok": True}


@api_router.post("/journal-files")
async def journal_upload(file: UploadFile = File(...), _admin=Depends(require_admin)):
    data = await file.read()
    if len(data) > 25 * 1024 * 1024:
        raise HTTPException(413, "Fichier trop lourd (max 25 Mo)")
    ct = file.content_type or "image/jpeg"
    if not (ct.startswith("image/") or ct.startswith("audio/")):
        raise HTTPException(400, "Seules les images et les musiques sont acceptées")
    fid = str(uuid.uuid4())
    ext = (file.filename or "img.jpg").rsplit(".", 1)[-1].lower()[:5]
    path = f"{OBJ_APP_NAME}/journal/{fid}.{ext}"
    await _storage_put(path, data, ct)
    await db.journal_files.insert_one({"id": fid, "path": path, "content_type": ct, "size": len(data), "created_at": now_iso()})
    return {"id": fid, "url": f"/api/journal-files/{fid}"}


@api_router.get("/journal-files/{fid}")
async def journal_file(fid: str, request: Request):
    f = await db.journal_files.find_one({"id": fid}, {"_id": 0})
    if not f:
        raise HTTPException(404, "Fichier introuvable")
    data, ct = await _storage_get(f["path"])
    # musiques et vidéos importées (Radio, journal) : lecture par morceaux, pour pouvoir avancer sans repartir du début
    return ranged(request, data, f.get("content_type") or ct, {"Cache-Control": "public, max-age=31536000, immutable"})


async def _migrate_announcements_to_journal():
    if await db.journal_entries.count_documents({}) or not await db.announcements.count_documents({}):
        return
    await journal_categories()
    cat = await db.journal_categories.find_one({"name": "Annonces"}, {"_id": 0})
    async for a in db.announcements.find({}, {"_id": 0}):
        e = JournalEntry(title=a.get("title") or "Annonce", category_id=(cat or {}).get("id", ""), creation_id=a.get("creation_id") or "",
                         date=(a.get("created_at") or now_iso())[:10], blocks=[{"type": "text", "text": a.get("text", "")}],
                         published=bool(a.get("active", True)), created_at=a.get("created_at") or now_iso())
        await db.journal_entries.insert_one(e.model_dump())
    logger.info("Annonces migrées vers le journal")


from atelier import build_atelier_router, build_public_files_router  # noqa: E402
# ---------------- Aperçus de lien (WhatsApp, Messages, Discord…) : une page et une image par œuvre ----------------
# Le lien à partager est /api/s/{œuvre} (ou /api/s/{œuvre}?u=3 pour un chapitre / épisode).
# Les messageries lisent ses balises Open Graph (titre, texte, image 1200 × 630) ; un humain est envoyé aussitôt sur la page de l'œuvre.
_OG_CACHE: Dict[str, bytes] = {}
_FONT_DIR = ROOT_DIR / "assets" / "fonts"


def _og_font(name: str, size: int):
    from PIL import ImageFont
    for f in (_FONT_DIR / name, Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")):
        try:
            return ImageFont.truetype(str(f), size)
        except Exception:  # noqa: BLE001
            continue
    return ImageFont.load_default()


def _img_of(data: str):
    from PIL import Image
    if not data or not data.startswith("data:"):
        return None
    try:
        return Image.open(io.BytesIO(base64.b64decode(data.split(",", 1)[1]))).convert("RGB")
    except Exception:  # noqa: BLE001
        return None


def _og_wrap(draw, text: str, font, max_w: int, max_lines: int) -> List[str]:
    words, lines, cur = (text or "").split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=font) > max_w and cur:
            lines.append(cur)
            cur = w
        else:
            cur = t
    if cur:
        lines.append(cur)
    if len(lines) > max_lines:
        lines = lines[:max_lines]
        lines[-1] = lines[-1].rstrip(" .,;:") + "…"
    return lines


def _og_card(c: dict, kicker: str, accent: str, marque: str = "STATION NEXUS", adresse: str = "") -> bytes:
    from PIL import Image, ImageDraw, ImageFilter, ImageOps
    W, H = 1200, 630
    poster = _img_of(c.get("poster") or "") or _img_of(c.get("bg_image") or "")
    if poster:
        bg = ImageOps.fit(poster, (W, H)).filter(ImageFilter.GaussianBlur(28))
        bg = Image.blend(bg, Image.new("RGB", (W, H), (6, 7, 10)), 0.62)
    else:
        bg = Image.new("RGB", (W, H), (11, 12, 16))
    d = ImageDraw.Draw(bg)
    try:
        acc = tuple(int(accent.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4)) if accent and len(accent.lstrip("#")) == 6 else (212, 178, 106)
    except ValueError:
        acc = (212, 178, 106)
    x = 64
    if poster:
        ph = H - 110
        pw = int(ph * 0.72)
        p = ImageOps.fit(poster, (pw, ph))
        shadow = Image.new("RGBA", (pw + 60, ph + 60), (0, 0, 0, 0))
        ImageDraw.Draw(shadow).rectangle([30, 40, pw + 30, ph + 40], fill=(0, 0, 0, 170))
        bg.paste(shadow.filter(ImageFilter.GaussianBlur(16)), (40, 25), shadow.filter(ImageFilter.GaussianBlur(16)))
        bg.paste(p, (64, 55))
        x = 64 + pw + 60
    d = ImageDraw.Draw(bg)
    mw = W - x - 64
    d.text((x, 70), (marque or "STATION NEXUS").upper()[:40], font=_og_font("SpaceGrotesk-SemiBold.ttf", 24), fill=acc)
    y = 140
    if kicker:
        d.text((x, y), kicker.upper()[:46], font=_og_font("SpaceGrotesk-SemiBold.ttf", 28), fill=acc)
        y += 56
    size = 84
    while size > 46:
        tf = _og_font("PlayfairDisplay-ExtraBold.ttf", size)
        lines = _og_wrap(d, c.get("title") or "", tf, mw, 3)
        if all(d.textlength(line, font=tf) <= mw for line in lines) and len(_og_wrap(d, c.get("title") or "", tf, mw, 9)) <= 3:
            break
        size -= 6
    for line in lines:
        d.text((x, y), line, font=tf, fill=(255, 255, 255))
        y += int(size * 1.12)
    tag = (c.get("tagline") or c.get("synopsis") or "").strip()
    if tag:
        for line in _og_wrap(d, tag, _og_font("SpaceGrotesk-Regular.ttf", 28), mw, 3):
            y += 6
            d.text((x, y + 10), line, font=_og_font("SpaceGrotesk-Regular.ttf", 28), fill=(220, 222, 228))
            y += 38
    d.rectangle([x, H - 92, x + 90, H - 87], fill=acc)
    d.text((x, H - 72), (adresse or _site_url()).replace("https://", "").replace("http://", ""), font=_og_font("SpaceGrotesk-Regular.ttf", 24), fill=(200, 202, 210))
    buf = io.BytesIO()
    bg.save(buf, "JPEG", quality=86, optimize=True, progressive=True)
    return buf.getvalue()


def _mot_unite(c: dict) -> str:
    """Le nom d'un chapitre au singulier (« Épisodes » → « Épisode ») : un feuilleton garde ses épisodes."""
    w = (c.get("unit_label") or "Chapitre").strip() or "Chapitre"
    return w[:-1] if len(w) > 3 and w.endswith("s") else w


def _released_unit(c: dict, u: Optional[int]):
    if u is None or u < 0:
        return None, ""
    for key, word in (("chapters", _mot_unite(c)), ("episodes", "Épisode")):
        if c.get("launch_type") == key or (key == "episodes" and c.get("launch_type") != "chapters"):
            units = c.get(key) or []
            if 0 <= u < len(units):
                x = units[u]
                t = _parse_iso(x.get("release_at"))
                if (t and t > datetime.now(timezone.utc)) or x.get("masque"):
                    return None, ""  # pas encore sorti, ou masqué : on ne dévoile rien
                base = f"{word} {u + 1}"
                return x, base + (f" · {x.get('title')}" if x.get("title") and x.get("title").strip().lower() != base.lower() else "")
    return None, ""


async def _fiche_ici() -> dict:
    """La Station de la requête vue de l'extérieur : son nom, son accroche, son adresse publique (la racine pour la première)."""
    st = STATION.get()
    f = await db.stations.find_one({"slug": st}, {"_id": 0, "slug": 1, "nom": 1, "artiste": 1, "accroche": 1, "couleurs": 1, "embleme": 1, "banniere": 1}) or {}
    base = _base_ici()
    nom = (f.get("nom") or "").strip() or "Station Nexus"
    return {"slug": st, "nom": nom, "artiste": (f.get("artiste") or "").strip(), "accroche": (f.get("accroche") or "").strip(),
            "couleurs": f.get("couleurs") or [], "embleme": (f.get("embleme") or "").strip(), "banniere": f.get("banniere"), "base": base}


def _page_apercu(title: str, desc: str, img: str, target: str, site_name: str, lien: str) -> HTMLResponse:
    """La page que lisent WhatsApp, Messages, Discord, X… ; les humains repartent tout de suite vers la Station."""
    import html as _h
    e = _h.escape
    page = f"""<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>{e(title)} · {e(site_name)}</title>
<meta name="description" content="{e(desc)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="{e(site_name)}">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="{e(img)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:url" content="{e(target)}"><meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(title)}"><meta name="twitter:description" content="{e(desc)}"><meta name="twitter:image" content="{e(img)}">
<link rel="canonical" href="{e(target)}"><meta http-equiv="refresh" content="0;url={e(target)}">
</head><body style="background:#0b0c10;color:#eee;font-family:Arial"><p><a href="{e(target)}" style="color:#d4b26a">{e(lien)}</a></p>
<script>location.replace({json.dumps(target)})</script></body></html>"""
    return HTMLResponse(page, headers={"Cache-Control": "public, max-age=600"})


def _api_ici() -> str:
    st = STATION.get()
    return _site_url() + "/api" + ("" if st == DEFAULT_STATION else f"/~{st}")


@api_router.get("/s")
async def share_station():
    """L'aperçu de la Station elle-même (le lien de la Station envoyé dans une messagerie) : son nom, son accroche, sa bannière."""
    f = await _fiche_ici()
    desc = f["accroche"] or (f"La Station de {f['artiste']}." if f["artiste"] else "Une Station d'artiste à visiter.")
    desc = (desc + " Ses œuvres, son univers, à visiter.")[:200] if len(desc) < 120 else desc[:200]
    title = f["nom"] + (f" · {f['artiste']}" if f["artiste"] and f["artiste"].lower() not in f["nom"].lower() else "")
    img = f"{_api_ici()}/s.jpg?v={f.get('banniere') or ''}"
    return _page_apercu(title, desc, img, f["base"], "Station Nexus", f"Entrer dans {f['nom']}")


def _og_station(f: dict, banniere: Optional[bytes]) -> bytes:
    from PIL import Image, ImageDraw, ImageFilter, ImageOps
    W, H = 1200, 630
    cs = [c for c in (f.get("couleurs") or []) if isinstance(c, str) and len(c.lstrip("#")) == 6]
    rgb = lambda h: tuple(int(h.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4))  # noqa: E731
    fond = rgb(cs[0]) if cs else (11, 12, 16)
    acc = rgb(cs[1]) if len(cs) > 1 else (212, 178, 106)
    if banniere:
        try:
            im = Image.open(io.BytesIO(banniere)).convert("RGB")
            bg = ImageOps.fit(im, (W, H))
            voile = Image.new("RGB", (W, H), fond)
            masque = Image.linear_gradient("L").rotate(90).resize((W, H))  # sombre à gauche, l'image respire à droite
            bg = Image.composite(bg, Image.blend(bg, voile, 0.86), masque)
        except Exception:
            bg = Image.new("RGB", (W, H), fond)
    else:
        bg = Image.new("RGB", (W, H), fond)
        em = (f.get("embleme") or f["nom"][:1] or "").strip()[:2]
        if em:  # sans bannière : l'emblème de la Station, en très grand et discret, occupe la droite
            calque = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            ImageDraw.Draw(calque).text((W - 70, H // 2 + 20), em, font=_og_font("PlayfairDisplay-ExtraBold.ttf", 560), fill=acc + (40,), anchor="rm")
            bg = Image.alpha_composite(bg.convert("RGBA"), calque).convert("RGB")
    d = ImageDraw.Draw(bg)
    x, mw = 72, 700
    d.text((x, 76), "STATION NEXUS", font=_og_font("SpaceGrotesk-SemiBold.ttf", 24), fill=acc)
    y = 170
    size = 92
    while size > 50:
        tf = _og_font("PlayfairDisplay-ExtraBold.ttf", size)
        lines = _og_wrap(d, f["nom"], tf, mw, 2)
        if len(_og_wrap(d, f["nom"], tf, mw, 9)) <= 2:
            break
        size -= 6
    for line in lines:
        d.text((x, y), line, font=tf, fill=(255, 255, 255))
        y += int(size * 1.12)
    y += 22
    if f.get("artiste") and f["artiste"].lower() not in f["nom"].lower():
        d.text((x, y), f["artiste"][:48], font=_og_font("SpaceGrotesk-SemiBold.ttf", 32), fill=acc)
        y += 52
    if f.get("accroche"):
        for line in _og_wrap(d, f["accroche"], _og_font("SpaceGrotesk-Regular.ttf", 28), mw, 2):
            d.text((x, y + 18), line, font=_og_font("SpaceGrotesk-Regular.ttf", 28), fill=(220, 222, 228))
            y += 38
    d.rectangle([x, H - 92, x + 90, H - 87], fill=acc)
    d.text((x, H - 72), f["base"].replace("https://", "").replace("http://", ""), font=_og_font("SpaceGrotesk-Regular.ttf", 24), fill=(200, 202, 210))
    buf = io.BytesIO()
    bg.save(buf, "JPEG", quality=86, optimize=True, progressive=True)
    return buf.getvalue()


@api_router.get("/s.jpg")
async def share_station_card(v: str = ""):
    f = await _fiche_ici()
    key = f"station:{f['slug']}:{f.get('banniere')}:{f['nom']}:{f['accroche']}"
    if key not in _OG_CACHE:
        if len(_OG_CACHE) > 200:
            _OG_CACHE.clear()
        b = await db.bannieres.find_one({"slug": f["slug"]}, {"_id": 0, "jpg": 1}) if f.get("banniere") else None
        _OG_CACHE[key] = await asyncio.to_thread(_og_station, f, (b or {}).get("jpg"))
    return Response(content=_OG_CACHE[key], media_type="image/jpeg", headers={"Cache-Control": "public, max-age=86400"})


@api_router.get("/s/{cid}")
async def share_page(cid: str, u: Optional[int] = None):
    """L'aperçu d'une œuvre : titre, texte et image ; l'adresse et le nom sont ceux de la Station où elle vit."""
    import html as _h
    c = await db.creations.find_one({"id": cid}, {"_id": 0, "id": 1, "title": 1, "tagline": 1, "synopsis": 1, "updated_at": 1, "launch_type": 1,
                                                  "unit_label": 1, "chapters.title": 1, "chapters.release_at": 1, "episodes.title": 1, "episodes.release_at": 1})
    f = await _fiche_ici()
    if not c:
        return RedirectResponse(f["base"])
    _, label = _released_unit(c, u)
    target = f"{f['base']}/oeuvre/{cid}"
    title = f"{c.get('title', '')}" + (f" · {label}" if label else "")
    desc = (c.get("tagline") or c.get("synopsis") or f"Une œuvre à découvrir sur {f['nom']}.")[:200]
    img = f"{_api_ici()}/s/{cid}/card.jpg?u={u if u is not None else ''}&v={_h.escape(str(c.get('updated_at') or ''))[:30]}"
    return _page_apercu(title, desc, img, target, f["nom"], f"Ouvrir « {c.get('title', '')} » sur {f['nom']}")


@api_router.get("/s/{cid}/card.jpg")
async def share_card(cid: str, u: Optional[str] = None, v: str = ""):
    c = await db.creations.find_one({"id": cid}, {"_id": 0})
    if not c:
        raise HTTPException(404, "Œuvre introuvable")
    ui = int(u) if (u or "").lstrip("-").isdigit() else None
    _, label = _released_unit(c, ui)
    f = await _fiche_ici()
    key = f"{f['slug']}:{cid}:{ui}:{c.get('updated_at')}:{f['nom']}"
    if key not in _OG_CACHE:
        if len(_OG_CACHE) > 200:
            _OG_CACHE.clear()
        _OG_CACHE[key] = await asyncio.to_thread(_og_card, c, label or "", c.get("accent") or "", f["nom"], f["base"])
    return Response(content=_OG_CACHE[key], media_type="image/jpeg", headers={"Cache-Control": "public, max-age=86400"})


# ---------------- Alertes de sortie : « Me prévenir », notification et email automatiques ----------------
class WatchIn(BaseModel):
    email: str = ""


def _unit_label(c: dict, u: dict, kind: str, i: int) -> str:
    word = "Épisode" if kind == "episode" else (_mot_unite(c))
    return f"{word} {i}" + (f" · {u.get('title')}" if u.get("title") else "")


@api_router.get("/creations/{cid}/watch")
async def get_watch(cid: str, authorization: Optional[str] = Header(None)):
    uid = await _optional_uid(authorization)
    if not uid:
        return {"watching": False}
    return {"watching": bool(await db.release_watch.find_one({"creation_id": cid, "user_id": uid}))}


@api_router.post("/creations/{cid}/watch")
async def add_watch(cid: str, body: WatchIn, request: Request, authorization: Optional[str] = Header(None)):
    rate_limit(request, "watch", 20, 3600)
    if not await db.creations.find_one({"id": cid}, {"_id": 0, "id": 1}):
        raise HTTPException(404, "Œuvre introuvable")
    user = await _optional_user(authorization)
    email = ((user or {}).get("email") or body.email or "").strip().lower()
    if not user and (not email or "@" not in email or len(email) > 200):
        raise HTTPException(400, "Adresse email invalide")
    q = {"creation_id": cid, **({"user_id": user["id"]} if user else {"email": email})}
    if not await db.release_watch.find_one(q):
        await db.release_watch.insert_one({**q, "id": str(uuid.uuid4()), "email": email, "user_id": (user or {}).get("id", ""),
                                           "token": uuid.uuid4().hex, "created_at": now_iso()})
    return {"watching": True}


@api_router.delete("/creations/{cid}/watch")
async def remove_watch(cid: str, authorization: Optional[str] = Header(None)):
    uid = await _optional_uid(authorization)
    if uid:
        await db.release_watch.delete_many({"creation_id": cid, "user_id": uid})
    return {"watching": False}


@api_router.get("/watch/unsubscribe")
async def watch_unsubscribe(t: str):
    await db.release_watch.delete_one({"token": t})
    return HTMLResponse("<html><body style='font-family:Arial;background:#0b0c10;color:#eee;padding:40px'>"
                        "<h2>C'est noté.</h2><p>Tu ne recevras plus d'alerte de sortie pour cette œuvre.</p></body></html>")


def _release_mail(c: dict, label: str, url: str, early: bool = False) -> str:
    head = "En avant-première pour toi" if early else "C'est sorti"
    quoi = f"<b>{c.get('title', '')}</b>" if label == "L'œuvre" else f"<b>{label}</b> de <b>{c.get('title', '')}</b>"
    body = (f"<p style='margin:0 0 14px'>{quoi} est en ligne.</p>"
            + (f"<p style='margin:0 0 18px;color:#bbb'>{(c.get('tagline') or '')[:200]}</p>" if c.get("tagline") else "")
            + f"<p><a href='{url}' style='display:inline-block;padding:11px 20px;background:#d4b26a;color:#111;font-weight:bold;"
              "text-decoration:none;border-radius:4px'>Lire maintenant</a></p>"
              "<p style='margin-top:22px;font-size:12px;color:#888'><a href='%%UNSUB%%' style='color:#888'>Ne plus être prévenu</a></p>")
    return _mail_html(head, body)


async def _notify_release(c: dict, u: dict, kind: str, i: int, early: bool = False, tier: str = ""):
    """Une sortie vient d'arriver : notification et email à ceux qui suivent l'œuvre."""
    label = "L'œuvre" if kind == "oeuvre" else _unit_label(c, u, kind, i)
    url = f"{_base_ici()}/oeuvre/{c['id']}"
    tiers = await _site_tiers()
    # destinataires : « Me prévenir » + ceux qui ont l'œuvre en coup de cœur
    watchers = await db.release_watch.find({"creation_id": c["id"]}, {"_id": 0}).to_list(5000)
    fav_users = await db.users.find({"favorites": c["id"]}, {"_id": 0, "id": 1}).to_list(5000)
    uids = {w["user_id"] for w in watchers if w.get("user_id")} | {f["id"] for f in fav_users}
    if early:  # l'avant-première ne prévient que les abonnés éligibles
        ok = set()
        for uid in uids:
            mt = await _member_tier(uid)
            if mt and (not tier or _tier_rank(tiers, mt) >= _tier_rank(tiers, tier)):
                ok.add(uid)
        uids = ok
        watchers = [w for w in watchers if w.get("user_id") in ok]
    data = {"title": ("⭐ Avant-première · " if early else "🚀 ") + c.get("title", ""), "body": f"{label} est en ligne.",
            "url": f"/oeuvre/{c['id']}", "tag": f"rel-{u.get('id')}{'-e' if early else ''}", "kind": "public"}
    pushed = 0
    for uid in uids:
        for sub in await db.push_subscriptions.find({"user_id": uid, "pref": {"$ne": "off"}}, {"_id": 0}).to_list(20):
            await _send_push_sub(sub, data)
            pushed += 1
    mailed = 0
    if _resend_key():
        sent_to = set()
        for w in watchers:
            em = (w.get("email") or "").lower()
            if not em or em in sent_to:
                continue
            html = _release_mail(c, label, url, early).replace("%%UNSUB%%", f"{_api_ici()}/watch/unsubscribe?t={w.get('token', '')}")
            if await _send_email(em, f"{'Avant-première · ' if early else ''}{c.get('title', '')} · {label}", html):
                mailed += 1
            sent_to.add(em)
            await asyncio.sleep(0.6)
        st = await db.settings.find_one({"key": "site"}, {"_id": 0, "release_mail_all": 1}) or {}
        if st.get("release_mail_all") and not early:
            await _broadcast_email(f"{c.get('title', '')} · {label}", _release_mail(c, label, url))
    logger.info("Sortie %s · %s : %d notifications, %d emails", c.get("title"), label, pushed, mailed)
    return {"push": pushed, "mail": mailed}


async def _release_pass():
    """Une passe, dans la Station courante : les sorties programmées qui viennent d'arriver (et les avant-premières)
    préviennent leurs lecteurs. Une sortie de plus de 2 jours n'est jamais annoncée (au premier déploiement, rien d'ancien ne part)."""
    now = datetime.now(timezone.utc)
    _DUES.pop(STATION.get(), None)
    await _sorties_dues()  # les œuvres entières : à la minute, même si personne ne visite
    async for c in db.creations.find({"sorti_le": {"$gt": (now - timedelta(days=2)).isoformat()}}, {"_id": 0, "id": 1, "title": 1, "tagline": 1, "sorti_le": 1}):
        sid = f"oeuvre:{c['id']}:{c['sorti_le']}"
        if await db.release_sent.find_one({"id": sid}):
            continue
        await db.release_sent.insert_one({"id": sid, "creation_id": c["id"], "at": now_iso()})
        await _credits.accorder(c["id"])  # les personnes créditées l'apprennent à la sortie, pas avant
        await _notify_release(c, {"id": c["id"]}, "oeuvre", 0)
        async for a in db.users.find({"is_admin": True}, {"_id": 0, "id": 1}):  # l'artiste aussi, sur ses appareils
            if not await _admin_ici(a["id"]):
                continue
            for sub in await db.push_subscriptions.find({"user_id": a["id"], "pref": {"$ne": "off"}}, {"_id": 0}).to_list(20):
                await _send_push_sub(sub, {"title": c.get("title", ""), "body": "Ton œuvre est sortie, comme prévu.", "url": f"/oeuvre/{c['id']}", "tag": f"sortie-{c['id']}", "kind": "admin"})
    async for c in db.creations.find({"$or": [{"chapters.release_at": {"$gt": ""}}, {"episodes.release_at": {"$gt": ""}}]},
                                     {"_id": 0, "id": 1, "title": 1, "tagline": 1, "unit_label": 1, "chapters.id": 1, "chapters.title": 1,
                                      "chapters.release_at": 1, "chapters.early_days": 1, "chapters.early_tier": 1, "episodes.id": 1,
                                      "episodes.title": 1, "episodes.release_at": 1, "episodes.early_days": 1, "episodes.early_tier": 1,
                                      "chapters.masque": 1, "episodes.masque": 1}):
        for key, kind in (("chapters", "chapter"), ("episodes", "episode")):
            for i, u in enumerate(c.get(key) or []):
                t = _parse_iso(u.get("release_at"))
                if not t or not u.get("id") or u.get("masque"):
                    continue
                steps = [("pub", t, False)]
                days = int(u.get("early_days") or 0)
                if days > 0:
                    steps.append(("early", t - timedelta(days=days), True))
                for tag, when, early in steps:
                    if when > now or now - when > timedelta(days=2):
                        continue
                    sid = f"{tag}:{u['id']}"
                    if await db.release_sent.find_one({"id": sid}):
                        continue
                    await db.release_sent.insert_one({"id": sid, "creation_id": c["id"], "at": now_iso()})
                    await _notify_release(c, u, kind, i + 1, early, u.get("early_tier") or "")


async def _release_loop():
    """Toutes les minutes, dans chaque Station : les sorties du moment."""
    await asyncio.sleep(30)
    while True:
        await _dans_chaque_station("sorties", _release_pass)
        await asyncio.sleep(60)


# ---------------- Tes chiffres : visites anonymes, sans service extérieur ----------------
class HitIn(BaseModel):
    kind: str                      # open | read | end | play | time
    creation_id: str = ""
    unit_id: str = ""
    unit_index: int = -1
    seconds: int = 0
    vid: str = ""                  # identifiant anonyme du navigateur (aléatoire, sans lien avec un compte)
    ref: str = ""                  # d'où vient le visiteur (domaine seulement)


@api_router.post("/stats/hit")
async def stats_hit(h: HitIn, request: Request, authorization: Optional[str] = Header(None)):
    rate_limit(request, "stats", 400, 600)
    if h.kind not in ("open", "read", "end", "play", "time", "visit"):
        return {"ok": False}
    uid = await _optional_uid(authorization)
    if uid:
        if await _admin_ici(uid):
            return {"ok": True, "skipped": "admin"}  # tes propres visites ne comptent pas
    ref = (h.ref or "").lower().strip()[:120]
    ref = ref.split("//")[-1].split("/")[0].replace("www.", "") if ref else ""
    await db.stats_events.insert_one({"kind": h.kind, "creation_id": h.creation_id[:64], "unit_id": h.unit_id[:64],
                                      "unit_index": h.unit_index, "seconds": max(0, min(h.seconds, 1800)), "vid": h.vid[:40],
                                      "ref": ref, "day": datetime.now(timezone.utc).strftime("%Y-%m-%d"), "at": now_iso()})
    return {"ok": True}


@api_router.get("/stats")
async def stats(days: int = 30, _admin=Depends(require_admin)):
    since = (datetime.now(timezone.utc) - timedelta(days=max(1, min(days, 365)))).strftime("%Y-%m-%d")
    evs = await db.stats_events.find({"day": {"$gte": since}}, {"_id": 0}).to_list(300000)
    titles = {c["id"]: c.get("title", "") async for c in db.creations.find({}, {"_id": 0, "id": 1, "title": 1})}
    per, daily, refs, visitors = {}, {}, {}, set()
    for e in evs:
        visitors.add(e.get("vid"))
        d = daily.setdefault(e["day"], {"day": e["day"], "visitors": set(), "reads": 0})
        d["visitors"].add(e.get("vid"))
        if e["kind"] == "visit" and e.get("ref"):
            refs.setdefault(e["ref"], set()).add(e.get("vid"))
        cid = e.get("creation_id")
        if not cid:
            continue
        p = per.setdefault(cid, {"id": cid, "title": titles.get(cid, "Œuvre supprimée"), "opens": set(), "readers": set(), "seconds": 0, "units": {}})
        if e["kind"] == "open":
            p["opens"].add(e.get("vid"))
        if e["kind"] in ("read", "play", "end", "time"):
            p["readers"].add(e.get("vid"))
        if e["kind"] == "time":
            p["seconds"] += e.get("seconds") or 0
        if e["kind"] in ("read", "play", "end") and e.get("unit_index", -1) >= 0:
            un = p["units"].setdefault(e["unit_index"], {"index": e["unit_index"], "readers": set(), "ends": set()})
            (un["ends"] if e["kind"] == "end" else un["readers"]).add(e.get("vid"))
            if e["kind"] == "read":
                d["reads"] += 1
    works = []
    for p in per.values():
        units = sorted(p["units"].values(), key=lambda x: x["index"])
        works.append({"id": p["id"], "title": p["title"], "opens": len(p["opens"]), "readers": len(p["readers"]),
                      "minutes": round(p["seconds"] / 60), "avg_minutes": round(p["seconds"] / 60 / max(1, len(p["readers"])), 1),
                      "units": [{"index": u["index"], "readers": len(u["readers"] | u["ends"]), "ends": len(u["ends"])} for u in units]})
    works.sort(key=lambda w: -w["opens"])
    return {"days": days, "visitors": len(visitors), "works": works,
            "daily": [{"day": k, "visitors": len(v["visitors"]), "reads": v["reads"]} for k, v in sorted(daily.items())],
            "refs": sorted([{"ref": k, "visitors": len(v)} for k, v in refs.items()], key=lambda r: -r["visitors"])[:15]}


# ---------------- Sauvegarde complète de la station ----------------
BACKUP_COLLECTIONS = ["creations", "offres", "affiches", "categories", "journal_entries", "journal_categories", "settings", "roadmap", "announcements",
                      "comments", "ambiences", "newsletters", "subscribers", "profiles", "release_watch",
                      "atelier_items", "atelier_universes", "atelier_records", "atelier_tasks", "atelier_links", "atelier_config",
                      "atelier_files", "atelier_versions", "creation_versions", "media_assets"]


@api_router.get("/admin/backup")
async def backup(_admin=Depends(require_admin)):
    """Tout le contenu de la station dans un seul fichier JSON (sans mots de passe ni paiements)."""
    out = {"station": "Station Nexus", "version": 1, "exported_at": now_iso(), "collections": {}}
    for name in BACKUP_COLLECTIONS:
        out["collections"][name] = await db[name].find({}, {"_id": 0}).to_list(200000)
    out["collections"]["users"] = await db.users.find({}, {"_id": 0, "password_hash": 0, "google_sub": 0, "verify_token": 0, "secours": 0, "totp_secret": 0, "totp_backup": 0, "totp_pending": 0}).to_list(200000)
    data = json.dumps(out, ensure_ascii=False, default=str).encode("utf-8")
    fname = f"station-nexus-{datetime.now(timezone.utc).strftime('%Y-%m-%d')}.json"
    return Response(content=data, media_type="application/json", headers={"Content-Disposition": f'attachment; filename="{fname}"'})


api_router.include_router(build_atelier_router(db, require_admin, _storage_put, OBJ_APP_NAME))
api_router.include_router(build_public_files_router(db, _storage_get))
api_router.include_router(affiche_api.build_affiche_router(db, require_admin, _snapshot_creation))
from bunny import build_bunny_router  # noqa: E402
api_router.include_router(build_bunny_router(db, require_admin))
from themes import build_themes_router  # noqa: E402
api_router.include_router(build_themes_router(db, require_admin))
from beta import build_beta_routers  # noqa: E402
for _r in build_beta_routers(db, require_admin):
    api_router.include_router(_r)
from calendar_api import build_calendar_router  # noqa: E402
from atelier import yt_search_core  # noqa: E402


@api_router.get("/yt-search")
async def public_yt_search(q: str, request: Request):
    rate_limit(request, "yt", 20, 60)
    rate_limit(request, "yt-day", 300, 86400)
    q = (q or "").strip()[:100]
    if not q:
        raise HTTPException(400, "Recherche vide")
    return await yt_search_core(q, "visiteur")

api_router.include_router(build_calendar_router(db, require_admin))
from journal_doc import DOC_FORMATS, JOURNAL_FORMATS, clean_doc
from youtube_api import build_youtube_router  # noqa: E402
api_router.include_router(build_youtube_router(db, require_admin))
from live_site import build_live_router  # noqa: E402
api_router.include_router(build_live_router(db, require_admin, get_current_user))
from music import build_music_router
from arcade import build_arcade_router  # noqa: E402
from carnets import build_carnets_router  # noqa: E402
api_router.include_router(build_music_router(db, require_admin, _storage_put, _storage_get, ranged, OBJ_APP_NAME, _est_admin_ici))
api_router.include_router(build_arcade_router(db, require_admin, _storage_put, _storage_get, OBJ_APP_NAME))
api_router.include_router(build_carnets_router(db, require_admin, _optional_user, _membership_active))
from shop import build_shop_router  # noqa: E402
api_router.include_router(build_shop_router(db, get_current_user, rate_limit))
api_router.include_router(build_legal_router(db, get_current_user, require_admin, _send_email, _mail_html, _public_user,
                                             _subscribe_email, _cancel_subscription_now, rate_limit, _site_url))
async def _is_admin_auth(authorization: Optional[str]) -> bool:
    if not authorization:
        return False
    try:
        return bool((await get_current_user(authorization)).get("is_admin"))
    except Exception:
        return False


api_router.include_router(build_sentinel(app, db, require_plateforme, rate_limit, _client_ip, _is_admin_auth))
_remparts_router, REMPARTS = build_remparts(app, db, require_admin, get_current_user, _client_ip, _is_admin_auth, _mint_token, rate_limit, _public_user)
import remparts as _rp  # noqa: E402
_rp.PWD["verify"] = pwd.verify
api_router.include_router(_remparts_router)
_tour_router, TOUR_RUN_DUE, _tour_loop = build_tour(db, require_plateforme, REMPARTS["note"], _client_ip)
_fin_router, FIN_CFG = fin.build_finances(db, require_plateforme, require_admin, get_current_user, _site_url)
api_router.include_router(_fin_router)
import notifs  # noqa: E402
api_router.include_router(notifs.build_notifs(db, require_admin, _send_push_sub, _send_email, _mail_html, _base_ici, _subs_ici))
api_router.include_router(_tour_router)
from licences import build_licences_router  # noqa: E402
api_router.include_router(build_licences_router(db, require_plateforme))
from vision_docs import build_vision_docs  # noqa: E402
async def _vision_put(path, data, ct):  # renvoie le chemin réel (celui d'une Station est rangé dans son rayon)
    await _storage_put(path, data, ct)
    return path if STATION.get() == DEFAULT_STATION else f"stations/{STATION.get()}/{path}"
api_router.include_router(build_vision_docs(db, require_plateforme, _vision_put, _storage_get))
from prives_api import build_prives_router  # noqa: E402
api_router.include_router(build_prives_router(db, require_plateforme, _vision_put, _storage_get))
from retours_equipe import build_retours_equipe  # noqa: E402
api_router.include_router(build_retours_equipe(db, require_plateforme, rate_limit))
from voyage import adresse_de, build_voyage  # noqa: E402
_voyage = build_voyage(db, require_admin, get_current_user, _proprietaire_ici, _mint_token, JWT_SECRET)
api_router.include_router(_voyage)  # l'artefact Voyage : visas, titres de séjour, Atelier en visite
from salle import build_salle  # noqa: E402
api_router.include_router(build_salle(db, _voyage.nx))  # être ensemble dans un Atelier : présence, écran en direct, discussion, pages à plusieurs
from envois import build_envois  # noqa: E402
api_router.include_router(build_envois(db, _voyage.nx, _storage_put, _storage_get, OBJ_APP_NAME))  # les livraisons : confier un son, un texte, des images
from offres import build_offres  # noqa: E402
api_router.include_router(build_offres(db, _voyage.nx, require_admin, rate_limit, notifs.prevenir, _send_email, _mail_html, _base_ici))  # « Travailler avec moi » : les offres, les demandes
from affaires import build_affaires  # noqa: E402


async def _frais_stripe(x: dict) -> Optional[int]:
    """Ce que Stripe a gardé sur une vente du registre, en centimes ; None si Stripe ne le dit pas (encore)."""
    st = STATION.get()
    compte = await fin.compte_de_station(db, st)
    if not stripe.api_key or (st != DEFAULT_STATION and not compte):
        return None
    sa = {"stripe_account": compte} if compte and st != DEFAULT_STATION else {}

    def lire():
        pi = x.get("pi")
        if not pi and str(x.get("ref") or "").startswith("cs:"):  # le premier mois d'un abonnement : le paiement est dans sa facture
            c = stripe.checkout.Session.retrieve(x["ref"][3:], expand=["invoice"], **sa)
            pi = c.get("payment_intent") or (c.get("invoice") or {}).get("payment_intent")
        if not pi:
            return None
        p = stripe.PaymentIntent.retrieve(pi if isinstance(pi, str) else pi["id"], expand=["latest_charge.balance_transaction"], **sa)
        b = (p.get("latest_charge") or {}).get("balance_transaction") or {}
        L = b.get("fee_details")
        return sum(int(f.get("amount") or 0) for f in L if f.get("type") != "application_fee") if L is not None else None
    try:
        return await asyncio.to_thread(lire)
    except Exception as e:  # noqa: BLE001
        logger.warning("frais Stripe (%s) : %s", x.get("ref"), e)
        return None


async def _en_essai() -> bool:
    return await _etat_paiements() == "essai"


api_router.include_router(build_affaires(db, require_admin, _en_essai, _frais_stripe))  # les chiffres d'une Station, et son calendrier de sorties
from credits_vivants import build_credits  # noqa: E402
_credits = build_credits(db, require_admin, notifs.prevenir, adresse_de)
api_router.include_router(_credits)  # la personne créditée est reliée à sa Station, avec son accord
from maquettes import build_maquettes  # noqa: E402
api_router.include_router(build_maquettes(db, require_admin, _voyage.nx, _storage_put, _storage_get, OBJ_APP_NAME))  # l'artefact des musiciens
from stations import build_stations  # noqa: E402
api_router.include_router(build_stations(db, require_plateforme))  # le registre des Stations (recherche, destinations du Voyage)
api_router.include_router(build_planches(db, require_admin, _optional_uid, _user_has_access, _admin_ici, _viewer_minor, _hide_unreleased, _member_tier, _site_tiers, _deja_sortie))  # lire un manga, une BD, un webtoon
app.include_router(api_router)

# CORS : origines explicites (plus de "*" avec credentials). En prod, définir CORS_ORIGINS
# sur Emergent (liste séparée par des virgules). Le repli couvre le dev local + la preview.
_cors_env = os.environ.get('CORS_ORIGINS', '').strip()
_cors_origins = [o.strip() for o in _cors_env.split(',') if o.strip()] if _cors_env else [
    "http://localhost:3000", "http://127.0.0.1:3000",
    "https://tengoku-launcher.preview.emergentagent.com",
]
app.add_middleware(CORSMiddleware, allow_credentials=True,
                   allow_origins=_cors_origins,
                   allow_methods=["*"], allow_headers=["*"])


# La Station de chaque requête (son adresse) : les données vues ensuite sont les siennes (tenancy.py)
@app.middleware("http")
async def _station_courante(request: Request, call_next):
    # la Station dans le chemin : l'app d'une Station (stationexus.store/ada) parle au serveur par /api/~ada/… ;
    # on retire ce préfixe avant le routage, et la requête se passe dans cette Station (le sous-domaine, s'il y en a un, prime)
    st_chemin = ""
    m = re.match(r"^/api/~([a-z0-9][a-z0-9-]{1,39})(/.*)?$", request.scope.get("path", ""))
    if m:
        st_chemin = m.group(1); reste = "/api" + (m.group(2) or "")
        request.scope["path"] = reste; request.scope["raw_path"] = reste.encode()
    st = station_de(request.headers.get("host", ""), request.headers.get("x-station", ""), st_chemin)
    if st != DEFAULT_STATION and not await db.stations.find_one({"slug": st, "ouverte": True}, {"_id": 1}):
        return JSONResponse({"detail": "Station inconnue"}, status_code=404)
    jeton = STATION.set(st)
    try:
        return await call_next(request)
    finally:
        STATION.reset(jeton)


# En-têtes de sécurité sur toutes les réponses API
@app.middleware("http")
async def _security_headers(request: Request, call_next):
    resp = await call_next(request)
    resp.headers.setdefault("X-Content-Type-Options", "nosniff")
    resp.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
    resp.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    resp.headers.setdefault("X-Station", "SN-fb22a57412e6")  # la signature de la Station
    return resp


logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def startup():
    # la plateforme : les données d'avant (sans champ « station ») appartiennent à la première Station. Sans effacer, à chaque démarrage.
    try:
        faits = await migrer_station(db_brute)
        if faits:
            logger.info("plateforme : données rattachées à %s : %s", DEFAULT_STATION, faits)
    except Exception as e:  # noqa: BLE001
        logger.error("plateforme : migration impossible : %s", e)
    await ensure_seed()
    try:
        await _migrate_announcements_to_journal()
    except Exception as e:  # noqa: BLE001
        logger.error("journal migration failed: %s", e)
    try:
        await _storage_init()
        logger.info("Object storage initialized")
    except Exception as e:
        logger.error("Object storage init failed: %s", e)
    asyncio.create_task(_roadmap_reminder_loop())
    asyncio.create_task(_release_loop())
    asyncio.create_task(_chat_tune())
    asyncio.create_task(_tour_loop())
    asyncio.create_task(_finances_loop())  # la suppression totale programmée (délai de grâce), si elle arrive à échéance


async def _finances_loop():
    """Chaque jour : les seuils de la micro-entreprise. Une alerte par seuil et par niveau, par mail à la plateforme et dans la tour."""
    await asyncio.sleep(60)
    while True:
        try:
            async def notifier(sujet, texte):
                for u in await db.users.find({"is_admin": True}, {"_id": 0, "email": 1}).to_list(10):
                    if u.get("email"):
                        await _send_email(u["email"], sujet, _mail_html(sujet, f"<p>{_html.escape(texte)}</p><p>Le détail est dans la tour de contrôle, onglet Finances.</p>"))
            await fin.verifier_alertes(db, await FIN_CFG(), notifier)
        except Exception as ex:  # noqa: BLE001
            logger.error("finances : %s", ex)
        await asyncio.sleep(86400)


async def _chat_tune():
    """Index du salon et des messages privés, et anciens messages allégés (photos en adresse, plus en base64)."""
    try:
        await db.chat_messages.create_index([("channel_id", 1), ("created_at", 1)])
        await db.yt_cache.create_index("at", expireAfterSeconds=30 * 86400)  # YouTube : rien n'est gardé plus de 30 jours
        await db.yt_etats.create_index("at", expireAfterSeconds=3600); await db.yt_compteur.create_index("at", expireAfterSeconds=7 * 86400)
        await db.chat_messages.create_index([("pinned", 1), ("channel_id", 1)])
        await db.chat_dms.create_index([("from_id", 1), ("to_id", 1), ("created_at", 1)])
        await db.chat_dms.create_index([("to_id", 1), ("from_id", 1), ("created_at", 1)])
        await db.users.create_index("id")              # chaque requête connectée retrouve son compte
        await db.profiles.create_index("account_id")   # le nom et la photo de l'auteur d'un message
        await db.chat_presence.create_index("user_id")
        for coll, key, uid_key in ((db.chat_messages, "author_avatar", "author_id"), (db.chat_dms, "from_avatar", "from_id")):
            for uid in await coll.distinct(uid_key, {key: {"$regex": "^data:"}}):
                one = await coll.find_one({uid_key: uid, key: {"$regex": "^data:"}}, {"_id": 0, key: 1})
                if one:
                    await coll.update_many({uid_key: uid, key: {"$regex": "^data:"}}, {"$set": {key: _avatar_url(uid, one[key])}})
    except Exception as e:  # noqa: BLE001
        logger.error("chat tune failed: %s", e)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
