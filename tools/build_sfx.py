# Les sons d'interface des packs reçus : un « pack de sons » de la Station par famille cohérente.
# Rôles : hover, nav, select, back, open, close, grant, oops. Si le pack nomme ses sons, on suit les noms ;
# sinon on répartit par durée, brillance et pente (montante = ouverture, descendante = retour/fermeture).
import os, sys, json, glob, subprocess, re
import numpy as np
from scipy.io import wavfile
A = "/home/claude/a3"; OUT = sys.argv[1]
def load(f):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", "22050", "-f", "f32le", "-"], capture_output=True)
    return np.frombuffer(r.stdout, np.float32)
def feats(f):
    x = load(f); sr = 22050
    if not len(x): return None
    a = np.abs(x); thr = a.max() * 0.03
    idx = np.where(a > thr)[0]; x = x[idx[0]: idx[-1] + 1] if len(idx) else x
    dur = len(x) / sr
    def cen(y):
        if len(y) < 256: return 0
        S = np.abs(np.fft.rfft(y * np.hanning(len(y)))); fr = np.fft.rfftfreq(len(y), 1 / sr); return float((S * fr).sum() / (S.sum() + 1e-9))
    h = len(x) // 2
    return {"f": f, "dur": dur, "rms": float(np.sqrt((x ** 2).mean())), "cen": cen(x), "slope": cen(x[h:]) - cen(x[:h])}
def assign(files):
    F = [z for z in (feats(f) for f in files) if z and z["dur"] > 0.03]
    F = [z for z in F if z["dur"] < 3.5] or F
    by = sorted(F, key=lambda z: z["dur"])
    n = len(by); R = {}
    short = by[: max(2, n // 3)]; mid = by[n // 3: 2 * n // 3] or by; long = by[2 * n // 3:] or by
    R["hover"] = [min(short, key=lambda z: z["rms"])] if by[0]["dur"] < 0.35 else []
    R["nav"] = sorted(short, key=lambda z: -z["cen"])[:2]
    R["select"] = sorted(mid, key=lambda z: -z["cen"])[:2]
    R["back"] = sorted(mid + short, key=lambda z: z["slope"])[:1]
    R["open"] = sorted(long, key=lambda z: -z["slope"])[:1]
    R["close"] = sorted(long, key=lambda z: z["slope"])[:1]
    R["grant"] = sorted(long, key=lambda z: -z["cen"])[:1]
    R["oops"] = sorted(F, key=lambda z: z["cen"])[:1]
    return {k: [z["f"] for z in v] for k, v in R.items()}
def named(files, rules):
    R = {}
    for f in files:
        b = os.path.basename(f)
        for ev, pat in rules:
            if re.search(pat, b): R.setdefault(ev, []).append(f)
    return R
MAG = "Atelier Magicae (Bunnixia, Rin Hinasaki)"; MAGL = "Usage commercial et personnel ; crédit « Atelier Magicae » ; ne pas redistribuer les fichiers"
PACKS = [
 ("cristal", "Cristal", "Carillons de verre · magie claire", MAG, MAGL, glob.glob(A + "/Fantasy_Vol_2/*/Crystal UI/*.wav")),
 ("crepuscule", "Crépuscule", "Cloches feutrées · fin du jour", MAG, MAGL, glob.glob(A + "/Fantasy_Vol_2/*/Twilight UI/*.wav")),
 ("sirene", "Sirène", "Voix d'eau · chant lointain", MAG, MAGL, glob.glob(A + "/Fantasy_Vol_2/*/Miku UI/*.wav")),
 ("grimoire", "Grimoire", "Fantasy · pages et sortilèges", MAG, MAGL, glob.glob(A + "/Fantasy_UI_SFX/*/Fantasy/*.wav")),
 ("piano", "Piano", "Quelques notes · salon calme", MAG, MAGL, glob.glob(A + "/Fantasy_UI_SFX/*/Piano/*.wav")),
 ("heros", "Héros céleste", "Aventure · fanfare légère", MAG, MAGL, glob.glob(A + "/Fantasy_UI_SFX/*/Skyward Hero/*.wav")),
 ("ames", "Âmes", "Sombre · murmures", MAG, MAGL, glob.glob(A + "/Be_Not_Afraid_UI/*/Souls/*.wav")),
 ("sacre", "Sans peur", "Gothique · cloches et souffle", MAG, MAGL, glob.glob(A + "/Be_Not_Afraid_UI/**/BNA_UI*.wav", recursive=True)),
]
NG = "Nathan Gibson"; NGL = "CC BY 4.0 · crédit Nathan Gibson"
for k, l, h, fam in [("minimal", "Minimaliste", "Clics nets · discret", "Minimalist"), ("moderne", "Moderne", "Interface d'app · doux", "Modern"), ("retro", "Rétro", "Bips 8-bit", "Retro"), ("bois", "Bois", "Blocs de bois · chaleureux", "Wood Block|Coffee|African")]:
    PACKS.append((k, l, h, NG, NGL, [f for f in glob.glob(A + "/UI_Soundpack/**/*.wav", recursive=True) if re.match(r"(%s)\d" % fam, os.path.basename(f))]))
JD = [f for f in glob.glob(A + "/JDSherbert*/**/Stereo/**/*.wav", recursive=True)] or [f for f in glob.glob(A + "/JDSherbert*/**/*.wav", recursive=True)]
man = []; total = 0
os.makedirs(OUT, exist_ok=True)
for key, label, hint, by, lic, files in PACKS + [("scifi", "Sci-fi", "Holo-interface · bips", "JDSherbert", "Libre de droits · crédit JDSherbert obligatoire", JD)]:
    files = sorted(set(files))
    if not files: print("vide", key); continue
    R = named(files, [("hover", r"Cursor - [12]\."), ("nav", r"Cursor - [34]\.|Swipe"), ("select", r"Select"), ("back", r"Cancel"), ("open", r"Popup Open"), ("close", r"Popup Close"), ("oops", r"Error"), ("grant", r"Select - 2")]) if key == "scifi" else assign(files)
    d = os.path.join(OUT, key); os.makedirs(d, exist_ok=True); ev = {}
    for e, fs in R.items():
        for i, f in enumerate(fs[:2]):
            o = os.path.join(d, f"{e}{i}.mp3")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f, "-af", "silenceremove=start_periods=1:start_threshold=-50dB,afade=t=out:st=3.2:d=0.3,atrim=0:3.5", "-ac", "1", "-ar", "44100", "-b:a", "80k", o], check=True)
            total += os.path.getsize(o); ev.setdefault(e, []).append(f"{e}{i}.mp3")
    man.append({"key": key, "label": label, "hint": hint, "by": by, "license": lic, "ev": ev})
    print(key, {e: len(v) for e, v in ev.items()}, len(files))
json.dump(man, open(os.path.join(OUT, "sfx.json"), "w"), ensure_ascii=False, indent=1)
print("total KB", total // 1024)
