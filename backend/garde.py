# La garde anti-robot (dans le lore : Punk, le robot de surveillance de Sayuri) : invisible, hébergée chez nous, sans service extérieur ni pistage.
# Avant d'envoyer un formulaire sensible (inscription, connexion, commentaire, abonnement, signalement), le navigateur :
#  1. demande un défi signé (GET /api/garde/defi) : un sel, une date d'émission, une difficulté, une signature HMAC ;
#  2. résout une petite preuve de travail en silence (trouver un nombre dont l'empreinte SHA-256 commence par N bits à zéro :
#     une demi-seconde pour un visiteur, très cher pour un robot qui envoie des milliers de requêtes) ;
#  3. joint la solution dans l'en-tête X-Garde.
# Le serveur vérifie : la signature, l'âge du défi (au moins 2 s : un humain ne remplit pas un formulaire en 0,3 s ; au plus 15 min),
# la preuve de travail, le champ piège (rempli = robot), et qu'un défi ne sert qu'une fois.
# Interrupteur d'urgence : GARDE=off dans l'environnement.
import base64
import hashlib
import hmac
import json
import os
import secrets
import time

from fastapi import HTTPException, Request

DIFF = 15            # bits à zéro (≈ 32 000 essais en moyenne)
MIN_AGE = 2.0        # secondes
MAX_AGE = 15 * 60
ACTIF = os.environ.get("GARDE", "on").lower() != "off"
_KEY = (os.environ.get("GARDE_SECRET") or os.environ.get("JWT_SECRET") or secrets.token_hex(32)).encode()
_used: dict = {}     # sels déjà servis (une seule utilisation), nettoyés à expiration


def _sig(salt: str, at: int, diff: int) -> str:
    return hmac.new(_KEY, f"garde|{salt}|{at}|{diff}".encode(), hashlib.sha256).hexdigest()


def defi() -> dict:
    salt = secrets.token_hex(12); at = int(time.time())
    return {"salt": salt, "at": at, "diff": DIFF, "sig": _sig(salt, at, DIFF)}


def _zeros(h: bytes) -> int:
    n = 0
    for b in h:
        if b == 0:
            n += 8; continue
        while not b & 0x80:
            n += 1; b <<= 1
        break
    return n


def verifier(request: Request) -> None:
    """Lève 403 si la requête ne porte pas une preuve valide. Ne fait rien si la garde est coupée."""
    if not ACTIF:
        return
    raw = request.headers.get("x-garde") or ""
    try:
        g = json.loads(base64.b64decode(raw).decode())
        salt, at, diff, sig, nonce = str(g["salt"]), int(g["at"]), int(g["diff"]), str(g["sig"]), str(g["nonce"])
    except Exception:
        raise HTTPException(403, "Vérification anti-robot manquante : recharge la page et réessaie")
    if g.get("hp"):  # le champ piège des formulaires : invisible pour un humain, rempli par un robot
        raise HTTPException(403, "Vérification anti-robot échouée")
    now = time.time()
    if not hmac.compare_digest(sig, _sig(salt, at, diff)) or diff < DIFF or len(nonce) > 32:
        raise HTTPException(403, "Vérification anti-robot invalide")
    if now - at < MIN_AGE:
        raise HTTPException(403, "Trop rapide : réessaie dans un instant")
    if now - at > MAX_AGE:
        raise HTTPException(403, "Vérification expirée : réessaie")
    if _zeros(hashlib.sha256(f"{salt}{nonce}".encode()).digest()) < diff:
        raise HTTPException(403, "Vérification anti-robot invalide")
    for k in [k for k, t in _used.items() if now - t > MAX_AGE]:
        _used.pop(k, None)
    if salt in _used:
        raise HTTPException(403, "Vérification déjà utilisée : réessaie")
    _used[salt] = now
