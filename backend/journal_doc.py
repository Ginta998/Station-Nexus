# Les livrets et les présentations du journal de bord : une copie du document fait dans l'artefact voyage avec l'entrée.
# Sécurité : des visiteurs l'ouvrent, sur la même adresse que la Station. Rien d'actif ne passe : ni balise, ni guillemet
# qui refermerait un attribut, ni adresse « javascript: » ; seulement des textes, des nombres et des adresses d'images.
import json
import re
from typing import Any, Dict

from fastapi import HTTPException

DOC_FORMATS = {"livret": "pages", "presentation": "slides"}  # le format, et la liste de ses pages
JOURNAL_FORMATS = {"", "livre", "codex", "vhs", "vinyle", "cassette", *DOC_FORMATS}
CLE_RE = re.compile(r"^[A-Za-z][A-Za-z0-9_]{0,23}$")
IMG_RE = re.compile(r"^data:image/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$")
SVG_RE = re.compile(r"^data:image/svg\+xml;utf8,[A-Za-z0-9%._~!*,;:@&=+$/?-]+$")
CTRL_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u200b-\u200f\u2028-\u202e\u2060-\u2064\ufeff]")
SCHEMA_RE = re.compile(r"^\s*([a-z][a-z0-9+.\s-]*):", re.I)
REMPLACE = str.maketrans({"<": "\u2039", ">": "\u203a", '"': "\u201d", "`": "\u2019", "\\": "/"})
MAX_OCTETS, MAX_PAGES, MAX_PROFONDEUR = 3_000_000, 120, 7


def _texte(v: str) -> str:
    v = CTRL_RE.sub("", v)
    if v[:5].lower() == "data:":
        return v if (IMG_RE.match(v) or SVG_RE.match(v)) else ""
    m = SCHEMA_RE.match(v)
    if m and re.sub(r"\s", "", m.group(1)).lower() in ("javascript", "vbscript", "data", "blob", "file"):
        return ""
    return v.translate(REMPLACE)[:12000]


def _propre(v: Any, n: int = 0) -> Any:
    if isinstance(v, str):
        return _texte(v)
    if v is None or isinstance(v, (bool, int)):
        return v
    if isinstance(v, float):
        return v if v == v and abs(v) < 1e9 else 0
    if n >= MAX_PROFONDEUR:
        return None
    if isinstance(v, list):
        return [_propre(x, n + 1) for x in v[:200]]
    if isinstance(v, dict):
        return {k: _propre(x, n + 1) for k, x in list(v.items())[:80] if isinstance(k, str) and CLE_RE.match(k) and k not in ("constructor", "prototype")}
    return None


def clean_doc(raw: Any, fmt: str) -> Dict[str, Any]:
    liste = DOC_FORMATS[fmt]
    if not isinstance(raw, dict) or not isinstance(raw.get(liste), list) or not raw[liste]:
        raise HTTPException(400, "Ce document est vide")
    if len(raw[liste]) > MAX_PAGES:
        raise HTTPException(413, f"{MAX_PAGES} pages au maximum")
    d = _propre({**raw, liste: [p for p in raw[liste] if isinstance(p, dict)]})
    if len(json.dumps(d, ensure_ascii=False).encode()) > MAX_OCTETS:
        raise HTTPException(413, "Ce document est trop lourd : retire une grande image")
    return d
