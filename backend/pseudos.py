"""Les pseudos interdits : rien de nazi, de sexuel ou d'insultant ne peut devenir un nom, ni passer dans la bouche des filles.
On lit le pseudo « à plat » pour déjouer les écritures détournées : accents enlevés, chiffres et signes remplacés
par les lettres qu'ils imitent (0→o, 1→i, 3→e, 4→a, 5→s, 7→t, @→a, $→s…), séparateurs retirés, lettres répétées réduites.
La même liste existe côté Station (frontend/src/lib/pseudos.js) : les garder identiques."""
import re
import unicodedata

LEET = str.maketrans({"0": "o", "1": "i", "!": "i", "|": "i", "3": "e", "€": "e", "4": "a", "@": "a", "5": "s", "$": "s", "7": "t", "+": "t", "8": "b", "9": "g", "6": "g", "2": "z"})
# des racines assez longues pour être cherchées n'importe où dans le pseudo
DEDANS = [
    "hitler", "nazi", "fuhrer", "fhrer", "swastik", "svastik", "auschwitz", "siegheil", "heilhitler", "whitepower", "kukluxklan", "naziskin",
    "pedophil", "pedoporn", "zoophil", "porno", "hentai", "pussy", "penis", "vagin", "vulve", "clitoris", "couille", "testicul", "phallus",
    "fellation", "sodomi", "masturb", "orgasm", "ejacul", "sperm", "nichon", "nibard", "salope", "encul", "enkul", "niquetamere", "niktamere",
    "ntamere", "bougnoul", "nigger", "nigga", "negro", "youpin", "connard", "connasse", "fuck", "whore", "bitch", "slut", "cunt", "blowjob",
    "gangbang", "bukkake", "sexy", "sexe", "baiseur", "partouz", "branlett", "branleur", "suceu", "pipeuse", "bamboula", "tapette", "gouine",
    "enfoire", "batard", "pouffiasse", "boobs", "cumshot", "dildo", "godemich", "teub", "zgeg", "chibre", "foufoun", "nazbol",
]
# des mots courts : refusés seulement s'ils sont un mot entier du pseudo (sinon « habite », « analyse », « cockpit » tomberaient)
MOTS = {"ss", "kkk", "sa", "bite", "zob", "cul", "pd", "anal", "anus", "sex", "cock", "dick", "tit", "tits", "rape", "nazis", "pute",
        "putain", "fdp", "ntm", "nique", "niquer", "bz", "baise", "baiser", "chatte", "bouffon", "con", "conne", "negre", "neger", "pedo", "viol", "violeur", "adolf", "heil"}
CODES = re.compile(r"(^|\D)(14\W*88)(\D|$)")  # les codes néonazis connus, en chiffres


def _plat(s: str) -> str:
    s = unicodedata.normalize("NFD", str(s or "").lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn").translate(LEET)
    return s


def interdit(nom: str) -> bool:
    brut = str(nom or "")
    if CODES.search(brut):
        return True
    p = _plat(brut)
    mots = [m for m in re.split(r"[^a-z]+", p) if m]
    colle = "".join(mots)
    reduit = re.sub(r"(.)\1+", r"\1", colle)
    if any(r in colle or r in reduit for r in DEDANS):
        return True
    for m in mots:
        for v in {m, re.sub(r"(.)\1+", r"\1", m), m.rstrip("sx"), m.rstrip("e")}:
            if v in MOTS:
                return True
    return False
