# Les sons privés de la Station de Brichel : packs de sons d'interface (au format Steam Deck « Audio Loader »),
# musiques de menu et claviers enregistrés. Les fichiers ne vont JAMAIS dans le dépôt : ils partent dans une archive
# que Brichel importe dans Paramètres › Son › Albums (stockage du serveur ou R2, liens d'écoute signés).
# Seul le manifeste (noms, auteurs, quel fichier pour quel moment) est versionné : frontend/src/data/sonsPrives.json.
import json, os, re, subprocess, sys, zipfile
SRC, OUT_ZIP, MANI = sys.argv[1], sys.argv[2], sys.argv[3]
PACKS = [  # clé, nom, auteur du pack, genre
  ("ffxiv", "Final Fantasy XIV", "jsosnicki", "ui"), ("ff13", "Final Fantasy XIII", "Tanis Nikana", "ui"), ("nier", "NieR · YoRHa OS", "Who!", "ui"),
  ("cyberpunk", "Cyberpunk 2077", "MasterXCortez", "ui"), ("zelda-botw", "Zelda · Breath of the Wild", "p-maurer", "ui"), ("persona5", "Persona 5", "EMERALD", "ui"),
  ("pokemon-nb", "Pokémon Noir et Blanc", "StormAtom33", "ui"), ("animal-crossing", "Animal Crossing New Horizons", "theneuropod", "ui"), ("pipboy", "Pip-Boy · Fallout", "Poptheweasel100", "ui"),
  ("xbox360", "Xbox 360", "calencyr", "ui"), ("ps5", "PlayStation 5", "theamanproject", "ui"), ("switch", "Nintendo Switch", "EMERALD", "ui"),
  ("ambient-travel", "Ambient Travel", "ManVanIran", "musique"), ("ps2", "PS2 Ambience", "superfluid-cs", "musique"), ("gamecube", "GameCube · menu", "VortexisTV", "musique"),
  ("lavender", "Lavender (Akko)", "DreamerSouls", "clavier"), ("cozy-candy", "Cozy Candy · Cork Pop", "Midnight Misfit Studio", "clavier"),
]
ROLES = {
  "survol": ["deck_ui_navigation"], "onglet": ["deck_ui_tab_transition_01", "deck_ui_tab_transition_02", "deck_ui_navigation"],
  "choisir": ["deck_ui_default_activation", "confirmation_positive", "deck_ui_switch_toggle_on"],
  "ouvrir": ["deck_ui_show_modal", "deck_ui_into_game_detail", "deck_ui_side_menu_fly_in"],
  "fermer": ["deck_ui_hide_modal", "deck_ui_side_menu_fly_out", "deck_ui_out_of_game_detail"],
  "revenir": ["deck_ui_out_of_game_detail", "deck_ui_switch_toggle_off", "deck_ui_hide_modal"],
  "ajouter": ["deck_ui_switch_toggle_on", "deck_ui_default_activation"],
  "enregistrer": ["confirmation_positive", "deck_ui_toast", "deck_ui_achievement_toast"],
  "erreur": ["confirmation_negative", "deck_ui_bumper_end_02", "deck_ui_bumper_end", "bumper_end"],
  "message": ["deck_ui_message_toast", "deck_ui_toast", "steam_chatroom_notification"],
  "clavier": ["deck_ui_typing"], "lancer_jeu": ["deck_ui_launch_game"], "quete_finie": ["deck_ui_achievement_toast"], "debloquer": ["deck_ui_achievement_toast"],
  "publier": ["deck_ui_achievement_toast"], "tiroir": ["deck_ui_side_menu_fly_in"], "parametres_ouvrir": ["deck_ui_side_menu_fly_in", "deck_ui_show_modal"],
}
slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
def mp3(src, dst, music):
  a = ["-ac", "2", "-b:a", "128k"] if music else ["-ac", "1", "-b:a", "96k", "-af", "silenceremove=start_periods=1:start_threshold=-60dB"]
  subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, *a, "-ar", "44100", dst], check=True)
os.makedirs("/tmp/sp_out", exist_ok=True); zf = zipfile.ZipFile(OUT_ZIP, "w", zipfile.ZIP_STORED); man = []
for key, label, by, genre in PACKS:
  d = os.path.join(SRC, key); pj = os.path.join(d, "pack.json"); mp = json.load(open(pj)).get("mappings", {}) if os.path.exists(pj) else {}
  dossier = ("menu-" if genre == "musique" else "clavier-" if genre == "clavier" else "sfx-") + key
  files = {}; fichiers = sorted(f for f in os.listdir(d) if re.search(r"\.(wav|mp3|m4a|ogg)$", f, re.I))
  for f in fichiers:
    nom = "musique" if genre == "musique" else slug(os.path.splitext(f)[0]).replace("deck-ui-", "")
    cle = f"{dossier}/{nom}.mp3"; tmp = os.path.join("/tmp/sp_out", cle.replace("/", "__"))
    mp3(os.path.join(d, f), tmp, genre == "musique"); zf.write(tmp, cle); files[os.path.splitext(f)[0]] = cle
  roles = {}
  if genre == "ui":
    deck = {k: [v] for k, v in files.items()}
    for dk, lst in mp.items(): deck[os.path.splitext(dk)[0]] = [files[os.path.splitext(x)[0]] for x in lst if os.path.splitext(x)[0] in files]
    for m, prefs in ROLES.items():
      for p in prefs:
        if deck.get(p): roles[m] = deck[p]; break
  if genre == "clavier":
    if key == "lavender": roles = {"touche": sorted(files.values())}
    else:
      g = lambda pre: sorted(v for k, v in files.items() if f"_{pre}_" in k)
      roles = {"touche": g("down"), "espace": g("space"), "entree": g("enter"), "effacer": g("back"), "relache": g("up")}
  man.append({"key": key, "label": label, "by": by, "genre": genre, "files": sorted(files.values()), "roles": roles})
  print(key, len(files), "rôles", len(roles))
zf.close()
json.dump({"note": "Sons privés de la Station (fichiers hors du dépôt, importés dans Paramètres › Son › Albums)", "packs": man}, open(MANI, "w"), ensure_ascii=False, indent=1)
print("archive", round(os.path.getsize(OUT_ZIP) / 1e6, 1), "Mo")
