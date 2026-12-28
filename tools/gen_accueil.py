#!/usr/bin/env python3
"""Tire public/equipe/accueil.js et public/equipe/appels.js (Nexus Shop, Marketplace) de la source unique src/data/equipe/accueil.js.
À relancer après chaque modification des accueils : python3 tools/gen_accueil.py"""
import os, re
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(root, "frontend/src/data/equipe/accueil.js"), encoding="utf-8").read()
body = re.sub(r"^export ", "", src, flags=re.M)
out = "/* Fichier généré par tools/gen_accueil.py depuis src/data/equipe/accueil.js : ne pas modifier ici. */\n(function () {\n" + body + "\nwindow.NXEQ_ACC = { ACCUEIL: ACCUEIL, choisirAccueil: choisirAccueil };\n})();\n"
open(os.path.join(root, "frontend/public/equipe/accueil.js"), "w", encoding="utf-8").write(out)
print("public/equipe/accueil.js écrit")
# les appels (même principe)
src = open(os.path.join(root, "frontend/src/data/equipe/appels.js"), encoding="utf-8").read()
body = re.sub(r"^export ", "", src, flags=re.M)
out = "/* Fichier généré par tools/gen_accueil.py depuis src/data/equipe/appels.js : ne pas modifier ici. */\n(function () {\n" + body + "\nwindow.NXEQ_APP = { ajouterAppels: ajouterAppels, avecAvis: avecAvis };\n})();\n"
open(os.path.join(root, "frontend/public/equipe/appels.js"), "w", encoding="utf-8").write(out)
print("public/equipe/appels.js écrit")
