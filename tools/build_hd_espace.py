# Les fonds Espace et Chaordic en haute définition, pour le fond de la Station (27 déc. : « c'est normal que ce soit flou ? »).
# full.webp (1600 × 900) reste l'image des cartes et des vignettes ; hd.webp ne sert qu'au fond plein écran.
# python3 tools/build_hd_espace.py <dossier des zips de Wenrexa>
import io, os, sys, zipfile
import cv2, numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../frontend/src/assets/decors-prives"); SRC = sys.argv[1]
JEUX = [("esp", "WenrexaSpaceWallpaper10k_v2_1.zip", "3840x2160px/{:02d}.jpg", 15), ("cha", "Chaordic_-_Wallpapers.zip", "Chaordic - Wallpapers/Chaordic - Wallpaper {:02d}.jpg", 11)]
total = 0
for pre, zf, nom, n in JEUX:
    z = zipfile.ZipFile(os.path.join(SRC, zf))
    for i in range(1, n + 1):
        im = cv2.imdecode(np.frombuffer(z.read(nom.format(i)), np.uint8), cv2.IMREAD_COLOR); d = f"{D}/{pre}-{i:02d}"
        im = cv2.resize(im, (3840, 2160), interpolation=cv2.INTER_AREA) if im.shape[1] != 3840 else im
        ref = cv2.imread(d + "/full.webp"); ecart = float(np.abs(cv2.resize(im, (1600, 900), interpolation=cv2.INTER_AREA).astype(np.int16) - ref).mean())
        assert ecart < 6, (pre, i, "ce n'est pas la même image", ecart)
        cv2.imwrite(d + "/hd.webp", im, [cv2.IMWRITE_WEBP_QUALITY, 80]); t = os.path.getsize(d + "/hd.webp") // 1024; total += t
        print(pre, i, f"écart {ecart:.1f}", t, "Ko")
print("total", total, "Ko")
