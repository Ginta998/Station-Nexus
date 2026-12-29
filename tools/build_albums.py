# Les albums de la Station : tri des packs, conversion pour l'écoute en ligne (MP3 128k), rangement par album, manifeste.
# Les fichiers audio vont dans R2 (jamais dans le dépôt) ; seul le manifeste (titres, durées, crédits, thèmes) est versionné.
import json, os, re, subprocess, sys, unicodedata
from concurrent.futures import ThreadPoolExecutor
SRC, OUT, MANI = sys.argv[1], sys.argv[2], sys.argv[3]
probe = {f: d for f, d, _ in json.load(open(sys.argv[4]))}
def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")
ALK = {"by": "AlkaKrab", "license": "Libre de droits, usage commercial permis, sans redistribution des fichiers", "url": "https://alkakrab.itch.io"}
PC = {"by": "Purrple Cat", "license": "Libre de droits ; crédit « Purrple Cat » demandé", "url": "https://purrplecat.com"}
TB = {"by": "Towball", "license": "Libre de droits (bande originale inspirée d'Animal Crossing)", "url": "https://towball.itch.io"}
ALBUMS = [
  ("cosmos", "30 Sci-fi Space Tracks", "Signaux venus d'ailleurs : stations abandonnées, sauts dans le vide, villes géantes", "30_Sci-fi_Space_Tracks", ALK, ["os-cosmos", "os-holo", "os-labo", "m-supernova", "m-yorha", "m-aincrad"], "cosmos"),
  ("orient", "Asian Music Pack", "Bambous, temples et brume : un voyage vers l'Est", "Asian_20_Tracks_Music_Pack", ALK, ["os-tengoku", "os-edo", "os-estampe", "os-sakura", "os-maudites"], "estampe"),
  ("chill-cat", "Chill Cat", "Lo-fi tranquille pour écrire, lire, respirer", "Chill_Cat_Music_by_Purrple_Cat", PC, ["os-cozy", "os-pluie", "os-salon"], "pluie"),
  ("indigo", "Indigo Dream", "Les nuits blanches qui finissent bien", "Indigo_Dream_Music_by_Purrple_Cat", PC, ["os-brume", "os-soirs"], "nocturne"),
  ("dunes", "Desert Music Pack", "Sable, canyons et mirages", "Desert_Music_pack", ALK, ["os-espaces", "m-frontiere", "m-lointain"], "nostalgie"),
  ("contes", "Fairytale Magical Fantasy", "Clairières, eaux pâles et lune : la musique des contes", "Fairytale_Magical_Fantasy_Tracks", ALK, ["os-clairiere", "os-royaume", "os-jardins"], "clairiere"),
  ("fantasy-1", "Fantasy RPG Music Pack", "L'aventure : villages, routes, combats", "Fantasy_RPG_Music_Pack", ALK, ["os-sanspeur"], "sanspeur"),
  ("fantasy-2", "Fantasy RPG Music Vol. 2", "Nuits d'auberge et chemins de traverse", "Fantasy_RPG_Music_Vol__2", ALK, ["m-elysium"], "sanspeur"),
  ("fantasy-3", "Fantasy RPG Music Pack Vol. 3", "Donjons, présages et dernières batailles", "Fantasy_RPG_Music_Pack_Vol_3", ALK, ["os-maudites"], "sanspeur"),
  ("foret", "Forest Ambient Tracks", "Racines, loups et vent dans les cimes", "Forest_Ambient_Tracks_Music_Pack", ALK, ["os-prairie", "os-nostalgie"], "clairiere"),
  ("piano", "Game Piano Music", "Le piano seul, pour lire et se souvenir", "Game_Piano_Music", ALK, ["os-belle", "os-vienne", "os-nocturne", "os-grandtour"], "vienne"),
  ("jrpg", "JRPG Music Pack", "Rêves immortels et lames d'azur", "JRPG_Music_Pack", ALK, ["m-nuages", "os-ciel", "os-retro"], "cosmos"),
  ("neige", "Snowfall", "La neige qui tombe sans bruit", "Snowfall", ALK, ["m-glacier", "m-col"], "givre"),
  ("towball", "Towball's Crossing", "Une musique pour chaque heure de la journée, de 6 h à 5 h", "Towball_-_Towball_s_Crossing", TB, ["os-ocean", "m-vacances", "m-archipel"], "ete"),
]
def clean_title(fn, key):
    t = os.path.splitext(os.path.basename(fn))[0]
    t = re.sub(r"\s*_\s*Towball'?s Crossing( 1)?$", "", t)
    t = re.sub(r"^\d+\.\s*", "", t) if key != "towball" else re.sub(r"^(\d+)\s+", "", t)
    t = t.replace("Ambience", "Ambient")
    t = re.sub(r"\s*\((Full|Loop|Full Loop)\)\s*$", "", t).strip()
    return re.sub(r"\s+", " ", t)
def order_key(fn):
    b = re.sub(r"\s+", " ", os.path.basename(fn)).replace(" .", "."); m = re.match(r"^(\d+)", b)
    nums = [int(x) for x in re.findall(r"\d+", b)]  # ordre naturel : Ambient 2 avant Ambient 10
    return (int(m.group(1)) if m else 999, re.sub(r"\d+", "", b.lower()), nums)
jobs, manifest = [], {"bucket_prefix": "musique/", "albums": [], "ambiances": []}
for key, title, about, folder, cred, themes, cover in ALBUMS:
    files = [f for f in probe if f.startswith(folder + "/") and f.endswith(".mp3")]
    if key == "contes":  # une seule version par morceau : la version complète
        files = [f for f in files if "(Full)" in f] + [f for f in files if "Beyond Mist (Full Loop)" in f and not any("Beyond Mist (Full)" in g for g in files)]
    files = [f for f in files if probe[f] >= 40]  # pas les courts jingles (victoire, mort, effets)
    files.sort(key=order_key)
    if key.startswith("fantasy"):  # Ambient/Light/Night/Dark/Action dans un ordre d'écoute
        rank = lambda f: (["Light", "Ambient", "Ambience", "Night", "Strange", "Dark", "Action"].index(next((w for w in ["Light", "Ambient", "Ambience", "Night", "Strange", "Dark", "Action"] if os.path.basename(f).startswith(w)), "Strange")), int((re.findall(r"\d+", os.path.basename(f)) or ["0"])[0]))
        files.sort(key=rank)
    tracks = []
    for i, f in enumerate(files, 1):
        t = clean_title(f, key); out = f"{key}/{i:02d}-{slug(t)}.mp3"
        tracks.append({"n": i, "title": t, "file": out, "dur": round(probe[f]), "src": os.path.basename(f)})
        jobs.append((os.path.join(SRC, f), os.path.join(OUT, "musique", out), False))
    manifest["albums"].append({"key": key, "pack": folder, "title": title, "about": about, "by": cred["by"], "license": cred["license"], "url": cred["url"], "themes": themes, "cover": cover, "tracks": tracks, "dur": sum(t["dur"] for t in tracks)})
AMB = [("pluie-douce", "Pluie douce", "WE Light Outside Rain 1"), ("pluie-vitre", "Pluie sur la vitre", "WE Light Inside Rain 1"), ("averse", "Averse", "WE Heavy Outside Rain 1"), ("averse-dedans", "Averse, à l'abri", "WE Heavy Inside Rain 1"),
       ("vent", "Vent léger", "WE Light Wind Whistle 1"), ("tempete", "Vent de tempête", "WE Heavy Wind Whistle 1"), ("tonnerre", "Tonnerre", "WE Thunder 1"), ("tonnerre-2", "Tonnerre lointain", "WE Thunder 26"), ("tonnerre-3", "Coup de tonnerre", "WE Thunder 29")]
for key, label, base in AMB:
    f = next(x for x in probe if x.endswith(base + ".wav"))
    manifest["ambiances"].append({"key": key, "label": label, "file": f"ambiance/{key}.mp3", "dur": round(probe[f]), "src": os.path.basename(f)})
    jobs.append((os.path.join(SRC, f), os.path.join(OUT, "musique", "ambiance", key + ".mp3"), True))
manifest["ambiance_credit"] = {"by": "Weather Elements (freebie)", "license": "CC BY 4.0", "url": "https://creativecommons.org/licenses/by/4.0/"}
def conv(j):
    src, dst, amb = j; os.makedirs(os.path.dirname(dst), exist_ok=True)
    if os.path.exists(dst): return
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-map_metadata", "-1", "-vn", "-ac", "2", "-ar", "44100", "-codec:a", "libmp3lame", "-b:a", "128k", dst], check=True)
with ThreadPoolExecutor(8) as ex: list(ex.map(conv, jobs))
json.dump(manifest, open(MANI, "w"), ensure_ascii=False, indent=1)
print(len(jobs), "fichiers ;", sum(len(a["tracks"]) for a in manifest["albums"]), "morceaux ;", round(sum(a["dur"] for a in manifest["albums"]) / 60), "min")
