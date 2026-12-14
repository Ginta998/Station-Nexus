# Textures des habillages (générées, donc libres) : or martelé, grimoire, washi, terminal, atelier d'artiste ; borne d'arcade depuis SunGraphica
import os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
OUT = sys.argv[1]; GUI = sys.argv[2] if len(sys.argv) > 2 else ""
rng = np.random.default_rng(7)
def noise(n, sigma, period=None):
    # bruit périodique (se répète sans couture) : bruit blanc filtré en fréquence
    f = np.fft.fft2(rng.standard_normal((n, n))); ky = np.fft.fftfreq(n)[:, None]; kx = np.fft.fftfreq(n)[None, :]
    r = np.real(np.fft.ifft2(f * np.exp(-(kx ** 2 + ky ** 2) * (sigma ** 2) * 20))); r -= r.min(); return r / (r.max() + 1e-9)
def save(a, name, q=90):
    d = os.path.join(OUT, os.path.dirname(name)); os.makedirs(d, exist_ok=True)
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(os.path.join(OUT, name), "WEBP", quality=q, method=6)
def shade(h):
    gy, gx = np.gradient(h); nz = 1.0; n = np.sqrt(gx ** 2 + gy ** 2 + nz ** 2)
    L = np.array([-0.55, -0.65, 0.52]); return (-gx * L[0] - gy * L[1] + nz * L[2]) / n
def frame(W, B, profile, tile):
    # distance au bord extérieur (biseau aux coins) -> relief de la moulure
    y, x = np.mgrid[0:W, 0:W]; d = np.minimum(np.minimum(x, y), np.minimum(W - 1 - x, W - 1 - y)).astype(float)
    t = np.clip(d / B, 0, 1); inside = d < B
    nz = np.tile(tile, (W // tile.shape[0] + 1, W // tile.shape[1] + 1))[:W, :W]
    return t, inside, nz

# ---------- Musée : or martelé, moulure, patine ----------
def musee():
    W, B = 120, 40; t, inside, _ = frame(W, B, None, np.zeros((40, 40)))
    ham = noise(40, 0.9); ham = np.tile(ham, (3, 3))
    fine = np.tile(noise(40, 0.25), (3, 3))
    # profil : listel, gros tore (boudin), gorge, perles, filet intérieur
    p = np.where(t < .1, .55 + t * 2, 0) + np.where((t >= .1) & (t < .55), .65 + .35 * np.sin((t - .1) / .45 * np.pi), 0) \
        + np.where((t >= .55) & (t < .7), .35 - .25 * np.sin((t - .55) / .15 * np.pi), 0) \
        + np.where((t >= .7) & (t < .9), .45 + .18 * np.abs(np.sin((t - .7) / .2 * np.pi * 2)), 0) + np.where(t >= .9, .7 - (t - .9) * 3, 0)
    h = p * 14 + ham * 2.2 + fine * .5
    s = np.clip(shade(h), 0, 1)
    base = np.array([196, 150, 62.]); hi = np.array([255, 236, 170.]); lo = np.array([92, 58, 18.])
    c = lo[None, None] * (1 - s[..., None]) + base[None, None] * s[..., None]
    spec = np.clip((s - .72) / .28, 0, 1) ** 2; c = c * (1 - spec[..., None]) + hi * spec[..., None]
    # patine : vert-brun dans les creux (gorge) et grain de poussière
    cav = np.clip(1 - p / .5, 0, 1) * .55 + (1 - ham) * .12
    pat = np.array([70, 64, 38.]); c = c * (1 - cav[..., None]) + pat * cav[..., None]
    a = np.where(inside, 255, 0)
    save(np.dstack([c, a]), "musee/cadre-or.webp", 92)
    # le même or en bande (barre de menu, bas de page)
    band = c[0:B, 40:80].copy(); save(np.dstack([band, np.full(band.shape[:2], 255)]), "musee/listel.webp", 90)
    # velours : le fond des panneaux
    v = np.tile(noise(64, .35), (1, 1)); v2 = noise(64, .08)
    vel = np.dstack([40 + v * 26 + v2 * 8, 14 + v * 9, 20 + v * 12]); save(vel, "musee/velours.webp", 85)

# ---------- Grimoire : cuir, coutures, coins de métal, parchemin ----------
def grimoire():
    W, B = 150, 50; y, x = np.mgrid[0:W, 0:W]
    d = np.minimum(np.minimum(x, y), np.minimum(W - 1 - x, W - 1 - y)).astype(float)
    leather = np.tile(noise(50, .18) * .6 + noise(50, .6) * .4, (3, 3))
    pores = np.tile((noise(50, .05) > .62).astype(float), (3, 3))
    c = np.dstack([92 + leather * 50 - pores * 18, 48 + leather * 28 - pores * 10, 30 + leather * 16 - pores * 6])
    # rebord arrondi du cuir
    rim = np.clip(d / 8, 0, 1); c *= (.55 + .45 * rim)[..., None]
    # couture pointillée
    st = (np.abs(d - 16) < 1.2) & ((((x + y) // 5) % 2) == 0); c[st] = [222, 196, 150]
    # parchemin au centre (le remplissage)
    par = np.tile(noise(50, .5) * .7 + noise(50, .12) * .3, (3, 3))
    pc = np.dstack([236 - par * 30, 222 - par * 34, 186 - par * 40])
    inner = d >= 24; edge = np.clip((d - 24) / 6, 0, 1)
    c = np.where(inner[..., None], pc * (.82 + .18 * edge[..., None]), c)
    # coins de métal (laiton vieilli) et rivets
    for cx, cy in [(0, 0), (W - 1, 0), (0, W - 1), (W - 1, W - 1)]:
        dx = np.abs(x - cx); dy = np.abs(y - cy); tri = (dx + dy) < 46
        m = np.clip(1 - (dx + dy) / 46, 0, 1); br = np.dstack([150 + m * 70, 118 + m * 50, 62 + m * 30])
        c = np.where(tri[..., None], br * (.75 + .25 * np.tile(noise(50, .3), (3, 3))[..., None]), c)
        edge_l = tri & ((dx + dy) > 42); c[edge_l] = [80, 58, 28]
        rv = (np.hypot(dx - 14, dy - 14) < 4); c[rv] = [250, 226, 160]; c[(np.hypot(dx - 15, dy - 15) < 4) & ~rv] = [70, 50, 24]
    save(np.dstack([c, np.full((W, W), 255)]), "grimoire/cadre.webp", 90)
    save(np.dstack([c[0:B, 50:100], np.full((B, 50), 255)]), "grimoire/cuir.webp", 88)

# ---------- Washi : papier fibreux, bords déchirés, sceau rouge ----------
def washi():
    W, B = 240, 60; y, x = np.mgrid[0:W, 0:W]
    fib = np.zeros((W, W))
    im = Image.new("L", (W, W), 0); dr = ImageDraw.Draw(im)
    for _ in range(420):
        x0, y0 = rng.uniform(0, W, 2); ang = rng.uniform(0, np.pi); L = rng.uniform(6, 26)
        dr.line([(x0, y0), (x0 + np.cos(ang) * L, y0 + np.sin(ang) * L)], fill=int(rng.uniform(30, 90)), width=1)
    fib = np.asarray(im.filter(ImageFilter.GaussianBlur(.5)), float) / 255
    tone = noise(W, .5)
    c = np.dstack([246 - tone * 14 - fib * 26, 240 - tone * 16 - fib * 24, 226 - tone * 20 - fib * 20])
    # bord déchiré : un seuil bruité près du bord, avec la frange fibreuse plus claire
    d = np.minimum(np.minimum(x, y), np.minimum(W - 1 - x, W - 1 - y)).astype(float)
    rag = d - 6 - noise(W, .12) * 12 - noise(W, .03) * 4
    a = np.clip(rag * 70, 0, 255); fr = (rag > 0) & (rag < 2.2); c[fr] = c[fr] * .5 + 255 * .5
    # sceau (hanko) dans le coin bas droit : carré rouge vermillon, encre irrégulière, traits blancs
    S = Image.new("L", (W, W), 0); ds = ImageDraw.Draw(S); x1, y1 = W - 50, W - 50
    ds.rounded_rectangle([x1, y1, x1 + 30, y1 + 30], radius=4, fill=255)
    for k in range(3): ds.line([(x1 + 7, y1 + 8 + k * 7), (x1 + 23, y1 + 8 + k * 7)], fill=0, width=2)
    ds.line([(x1 + 15, y1 + 5), (x1 + 15, y1 + 26)], fill=0, width=2)
    seal = np.asarray(S, float) / 255 * (np.clip(noise(W, .04) * 1.6, 0, 1) * .45 + .55)
    red = np.array([196, 46, 32.]); c = c * (1 - seal[..., None]) + red * seal[..., None]
    save(np.dstack([c, a]), "washi/feuille.webp", 90)
    save(np.dstack([c[60:180, 60:180], np.full((120, 120), 255)]), "washi/papier.webp", 85)

# ---------- Terminal : cadre ASCII au phosphore vert ----------
def terminal():
    fnt = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf", 20)
    cw, ch = 12, 24; W, H = cw * 3, ch * 3
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    g = (80, 255, 120, 255)
    for (cx, cy, s) in [(0, 0, "+"), (1, 0, "-"), (2, 0, "+"), (0, 1, "|"), (2, 1, "|"), (0, 2, "+"), (1, 2, "-"), (2, 2, "+")]:
        d.text((cx * cw + cw / 2, cy * ch + ch / 2), s, font=fnt, fill=g, anchor="mm")
    glow = im.filter(ImageFilter.GaussianBlur(2.2)); out = Image.alpha_composite(glow, im); out = Image.alpha_composite(out, im)
    os.makedirs(os.path.join(OUT, "terminal"), exist_ok=True); out.save(os.path.join(OUT, "terminal/ascii.webp"), "WEBP", lossless=True)

# ---------- Atelier d'artiste : cadre de bois, coins de laiton, toile de lin ----------
def artiste():
    W, B = 150, 44; y, x = np.mgrid[0:W, 0:W]
    d = np.minimum(np.minimum(x, y), np.minimum(W - 1 - x, W - 1 - y)).astype(float)
    # fil du bois : suit le côté (horizontal en haut/bas, vertical à gauche/droite)
    horiz = np.minimum(y, W - 1 - y) <= np.minimum(x, W - 1 - x)
    along = np.where(horiz, x, y).astype(float); across = np.where(horiz, np.minimum(y, W - 1 - y), np.minimum(x, W - 1 - x)).astype(float)
    nz = np.tile(noise(50, .4), (3, 3))
    grain = np.sin(across * 1.3 + nz * 9 + np.sin(along * .05) * 2) * .5 + .5
    c = np.dstack([122 + grain * 40 + nz * 20, 78 + grain * 26 + nz * 12, 44 + grain * 14 + nz * 8])
    t = np.clip(d / B, 0, 1); bev = .7 + .3 * np.sin(t * np.pi); c *= bev[..., None]
    c[(np.abs(d - B + 3) < 1.5)] = [60, 38, 20]  # feuillure
    # toile de lin
    wx = (np.sin(x * 2.1) * .5 + .5); wy = (np.sin(y * 2.1) * .5 + .5); lin = (wx * .5 + wy * .5) * .7 + np.tile(noise(50, .2), (3, 3)) * .3
    cv = np.dstack([238 - lin * 22, 230 - lin * 22, 212 - lin * 24])
    c = np.where((d >= B)[..., None], cv, c)
    for cx, cy in [(0, 0), (W - 1, 0), (0, W - 1), (W - 1, W - 1)]:
        dx = np.abs(x - cx); dy = np.abs(y - cy); pl = (dx < 22) & (dy < 22) & ((dx < 7) | (dy < 7))
        m = np.clip(1 - (dx + dy) / 44, 0, 1); br = np.dstack([196 + m * 50, 152 + m * 40, 70 + m * 30])
        c = np.where(pl[..., None], br, c); c[(np.hypot(dx - 3.5, dy - 3.5) < 2)] = [255, 238, 180]
    save(np.dstack([c, np.full((W, W), 255)]), "artiste/cadre.webp", 90)
    save(np.dstack([c[0:B, 50:100], np.full((B, 50), 255)]), "artiste/bois.webp", 88)

# ---------- Borne d'arcade : bordure du Game UI collection (SunGraphica) recadrée en neuf parts ----------
def borne():
    if not GUI: return
    im = Image.open(GUI).convert("RGBA"); im = im.resize((im.width // 3, im.height // 3), Image.LANCZOS)
    W, H = im.size  # ~590x246 : on garde les coins (l'angle jaune, les hachures) et on retire le milieu uni
    left = im.crop((0, 0, 150, H)); right = im.crop((W - 250, 0, W, H)); row = Image.new("RGBA", (400, H)); row.paste(left, (0, 0)); row.paste(right, (150, 0))
    top = row.crop((0, 0, 400, 70)); bot = row.crop((0, H - 70, 400, H)); out = Image.new("RGBA", (400, 140)); out.paste(top, (0, 0)); out.paste(bot, (0, 70))
    os.makedirs(os.path.join(OUT, "borne"), exist_ok=True); out.save(os.path.join(OUT, "borne/cadre.webp"), "WEBP", quality=92)

# ---------- Carnet de voyage (Grand Tour) : tampon de poste à l'encre sépia ----------
def carnet():
    S = 220; im = Image.new("L", (S, S), 0); d = ImageDraw.Draw(im)
    d.ellipse([10, 10, S - 10, S - 10], outline=255, width=6); d.ellipse([34, 34, S - 34, S - 34], outline=255, width=3)
    f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf", 17)
    txt = "GRAND TOUR · ROMA · PRAHA · CAPRI · "
    import math
    for i, ch in enumerate(txt):
        a = -math.pi / 2 + i / len(txt) * 2 * math.pi; r = 76
        g = Image.new("L", (24, 24), 0); ImageDraw.Draw(g).text((12, 12), ch, font=f, fill=255, anchor="mm")
        g = g.rotate(-math.degrees(a) - 90, resample=Image.BICUBIC); im.paste(255, (int(S / 2 + r * math.cos(a) - 12), int(S / 2 + r * math.sin(a) - 12)), g)
    f2 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf", 26)
    d.text((S / 2, S / 2 - 12), "1887", font=f2, fill=255, anchor="mm"); d.text((S / 2, S / 2 + 18), "POSTE", font=f, fill=255, anchor="mm")
    m = np.asarray(im, float) / 255
    ink = np.clip(noise(S, .05) * 1.5 - .1, 0, 1) * .55 + .35  # encre inégale
    a = m * ink * 255
    c = np.dstack([np.full((S, S), 120.), np.full((S, S), 52.), np.full((S, S), 34.)])
    save(np.dstack([c, a]), "carnet/tampon.webp", 88)

for f in (carnet, musee, grimoire, washi, terminal, artiste, borne): f()
print("ok")
