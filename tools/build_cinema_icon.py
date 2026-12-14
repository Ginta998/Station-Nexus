# L'icône du Cinéma (at-cinema) dans les huit packs ; la bobine « carnet » est dessinée à part (/tmp/cin/reel2.py).
import json, glob, re, subprocess, shutil, sys
from PIL import Image
OUT = sys.argv[1]; P2 = "/home/claude/p2"
def trim(im, pad=0.06):
    bb = im.split()[3].getbbox(); im = im.crop(bb); s = max(im.size); p = int(s * pad)
    c = Image.new("RGBA", (s + 2 * p, s + 2 * p), (255, 255, 255, 0)); c.alpha_composite(im, ((s - im.width) // 2 + p, (s - im.height) // 2 + p)); return c
def white_only(f):
    im = Image.open(f).convert("RGBA"); px = im.load(); w, h = im.size; o = Image.new("RGBA", (w, h), (255, 255, 255, 0)); q = o.load()
    for y in range(h):
        for x in range(w):
            if px[x, y][3] and px[x, y][0] > 128: q[x, y] = (255, 255, 255, 255)
    return o.resize((64, 64), Image.NEAREST)
a = Image.open(P2 + "/gameicon/no-padding/256px/white/9-media/clapper.png").convert("RGBA"); a = Image.merge("RGBA", (Image.new("L", a.size, 255),) * 3 + (a.split()[3],))
trim(a).resize((96, 96), Image.LANCZOS).save(f"{OUT}/arrondi/at-cinema.webp", "WEBP", quality=82, method=6)
px = white_only(P2 + "/b2b7ba58-1-bit_Pixel_Icons/Sprites/Media_Film_Reel_Video_Movie.png"); px.save(f"{OUT}/pixel/at-cinema.png"); px.save(f"{OUT}/cyber/at-cinema.png")
shutil.copy("/tmp/cin/at-cinema.webp", f"{OUT}/carnet/at-cinema.webp")
subprocess.run(["rsvg-convert", "-w", "64", "-h", "64", "-o", f"{OUT}/8bit/at-cinema.png", "/tmp/ic/pixelarticons-2.4.2/package/svg/clapperboard.svg"], check=True)
subprocess.run(["rsvg-convert", "-w", "64", "-h", "64", "-o", f"{OUT}/bloc/at-cinema.png", glob.glob("/tmp/ic/hackernoon-*/package/icons/SVG/solid/retro-camera-solid.svg")[0]], check=True)
LU = glob.glob("/tmp/ic/lucide-static-*/package/icons")[0]; MC = json.load(open(glob.glob("/tmp/ic/iconify-json-mingcute-*/package/icons.json")[0]))["icons"]
body = re.search(r"<svg[^>]*>(.*)</svg>", open(f"{LU}/projector.svg").read(), re.S).group(1).replace("currentColor", "#000")
HUD = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" stroke="#000"><path d="M41 46h5v-5" stroke-width="2.2" stroke-linecap="square"/>'
       '<g transform="translate(2 2) scale(1.55)" stroke-width="2.05" stroke-linecap="square" stroke-linejoin="miter">%s</g></svg>') % body
HEXA = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="M24 2.5 42.6 13.25v21.5L24 45.5 5.4 34.75v-21.5Z" fill="none" stroke="#000" stroke-width="2.6" stroke-linejoin="round"/>'
        '<path d="M24 2.5v4.5M24 41v4.5" stroke="#000" stroke-width="2.6"/><circle cx="42.6" cy="13.25" r="2.4" fill="#000"/><circle cx="5.4" cy="34.75" r="2.4" fill="#000"/>'
        '<g transform="translate(12 12)">%s</g></svg>') % MC["clapperboard-fill"]["body"].replace("currentColor", "#000")
for k, s in (("hud", HUD), ("hexa", HEXA)):
    open(f"/tmp/ic/_{k}_at-cinema.svg", "w").write(s); subprocess.run(["rsvg-convert", "-w", "64", "-h", "64", "-o", f"{OUT}/{k}/at-cinema.png", f"/tmp/ic/_{k}_at-cinema.svg"], check=True)
print("ok")
