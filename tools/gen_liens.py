# Recopie les scènes de lien (src/data/equipe/liens.js) pour les pages hors de React (Marketplace, Nexus Shop) :
# public/equipe/liens.js définit window.NXEQ_LIENS. À relancer après chaque modification des scènes.
from pathlib import Path
R = Path(__file__).resolve().parents[1] / "frontend"
s = (R / "src/data/equipe/liens.js").read_text(encoding="utf-8")
s = s.replace("export const SCENES_LIEN =", "window.NXEQ_LIENS =", 1)
(R / "public/equipe/liens.js").write_text("// Généré par tools/gen_liens.py depuis src/data/equipe/liens.js : ne pas modifier ici.\n" + s, encoding="utf-8")
print("ok")
