"""Prépare le module Carnet de la Station (frontend/public/modules/carnet/index.html)
à partir de la page d'aperçu (tools/prepa/carnet/index.html, sans squelette HTML)."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[3]
src = (R / "tools/prepa/carnet/index.html").read_text()
src = re.sub(r"<title>.*?</title>\s*<meta name=\"claude:viewport-fit-sides\"[^>]*>", "", src, count=1, flags=re.S)
head = ('<!doctype html><html lang="fr"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
        '<meta name="robots" content="noindex"><title>Carnet</title>'
        '<style>:root{padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style>'
        '</head><body>\n')
out = R / "frontend/public/modules/carnet/index.html"
out.write_text(head + src + "\n</body></html>\n")
print("module :", out, out.stat().st_size // 1024, "Ko")
