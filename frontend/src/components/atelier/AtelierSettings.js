import { chercherVille } from "@/lib/meteo";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { NxIcon, useAtelierIconPack, setAtelierIconPack } from "@/lib/icons";
import { IoMusicalNotes, IoKeypadOutline, IoDownloadOutline, IoTrashOutline } from "react-icons/io5";
import { toast } from "sonner";
import { uploadJournalImage } from "@/lib/api";
import { atelierApi } from "@/lib/atelier";
import { useThemeList } from "@/lib/themeStore";
import { useAtThemePref, setAtThemePref } from "@/lib/atTheme";
import { useApp } from "@/context/AppContext";
import { StartupSetting } from "@/components/Startup";
import ShortcutsManager from "@/components/atelier/ShortcutsManager";
import ThemeStudio from "@/components/ThemeStudio";
import { PORTAL_AMBIENCES, PORTAL_KEYS, startPortalAmbience, playKey } from "@/lib/sound";

// Son du clavier quand le texte s'écrit au démarrage
function PortalKeys({ at }) {
  const [cur, setCur] = useState(() => at.config.portal_key || localStorage.getItem("nx-portal-key") || "feutre");
  const pick = (k) => {
    setCur(k); try { localStorage.setItem("nx-portal-key", k); } catch (_) {}
    at.saveConfig({ portal_key: k }).catch(() => {});
    for (let i = 0; i < 7; i++) setTimeout(() => playKey(0.9, k), i * 75 + (i > 3 ? 60 : 0));
  };
  return (
    <div className="at-amb-grid" role="radiogroup" aria-label="Clavier du démarrage">
      {PORTAL_KEYS.map((o) => <button key={o.key} role="radio" aria-checked={cur === o.key} className={"at-amb" + (cur === o.key ? " on" : "")} onClick={() => pick(o.key)} data-testid={`portal-key-${o.key}`}><b>{o.label}</b><small>{o.hint}</small></button>)}
    </div>
  );
}

// Ambiance du démarrage : 3 ambiances synthétisées, ta musique importée, ou le silence
function PortalAmbience({ at, onUpload }) {
  const read = () => at.config.portal_ambience || localStorage.getItem("nx-portal-amb") || (at.config.music_url ? "music" : "archives");
  const [cur, setCur] = useState(read);
  const prev = useRef(null);
  const pick = (k) => {
    if (k === "music" && !at.config.music_url) { onUpload(); return; }
    setCur(k); try { localStorage.setItem("nx-portal-amb", k); } catch (_) {}
    at.saveConfig({ portal_ambience: k }).catch(() => {});
    prev.current?.stop(300); prev.current = null;
    if (PORTAL_AMBIENCES.some((a) => a.key === k)) { const h = startPortalAmbience(k); prev.current = h; setTimeout(() => h.stop(1500), 5000); }
  };
  const opts = [{ key: "music", label: "Ma musique", hint: at.config.music_url ? at.config.music_title || "Piste importée" : "Importer un fichier audio" }, ...PORTAL_AMBIENCES, { key: "silence", label: "Silence", hint: "Aucun son au démarrage" }];
  return (
    <div className="at-amb-grid" role="radiogroup" aria-label="Ambiance du portail">
      {opts.map((o) => <button key={o.key} role="radio" aria-checked={cur === o.key} className={"at-amb" + (cur === o.key ? " on" : "")} onClick={() => pick(o.key)} data-testid={`portal-amb-${o.key}`}><b>{o.label}</b><small>{o.hint}</small></button>)}
    </div>
  );
}

export default function AtelierSettings({ at, openBrains }) {
  const atPack = useAtelierIconPack();
  const THEMES = useThemeList();
  const [studio, setStudio] = useState(false);
  const atTheme = useAtThemePref();
  const { theme, stationTheme, setTheme, sfx, musicVolume, setMusicVolume, uiVolume, setUiVolume, muted, toggleMute, muteSfx, muteMusic, toggleSfx, toggleMusic } = useApp();
  const [code, setCode] = useState(at.config.code || "");
  const [busy, setBusy] = useState(false);
  const file = useRef(null);

  const saveCode = async () => {
    if (!/^\d{3,8}$/.test(code)) return toast.error("Le code doit contenir 3 à 8 chiffres");
    await at.saveConfig({ code }); toast.success("Code du portail mis à jour");
  };
  const uploadMusic = async (f) => {
    if (!f) return;
    if (!f.type.startsWith("audio/")) return toast.error("Choisis un fichier audio");
    setBusy(true);
    try { const r = await uploadJournalImage(f); try { localStorage.setItem("nx-portal-amb", "music"); } catch (_) {} await at.saveConfig({ music_url: r.url, music_title: f.name.replace(/\.[^.]+$/, ""), portal_ambience: "music" }); toast.success("Musique du portail enregistrée — elle jouera au prochain passage"); }
    catch { toast.error("Envoi impossible (max 25 Mo)"); }
    finally { setBusy(false); }
  };
  const backup = async () => {
    const data = await atelierApi.exportAll();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    a.download = `atelier-nexus-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    toast.success("Sauvegarde téléchargée");
  };

  return (
    <section className="at-view" data-testid="atelier-settings">
      <header className="at-head"><p className="at-eyebrow mono">// RÉGLAGES</p><h1>Réglages de l'Atelier</h1></header>
      {studio && createPortal(<ThemeStudio onClose={() => setStudio(false)} />, document.body)}
      <div className="at-panel">
        <div className="at-panel-h"><h2>Thème de l'Atelier</h2><button className="at-btn" onClick={() => setStudio(true)} data-testid="open-theme-studio">Nexus OS</button></div>
        <div className="at-seg at-seg-txt" role="radiogroup" aria-label="Thème de l'Atelier" data-testid="at-theme-mode">
          <button className={!atTheme ? "on" : ""} onClick={() => { sfx("select"); setAtThemePref(""); at.saveConfig({ at_theme: "" }).catch(() => {}); }} data-testid="at-theme-same">Comme la Station</button>
          <button className={atTheme ? "on" : ""} onClick={() => { if (atTheme) return; sfx("select"); setAtThemePref(stationTheme); at.saveConfig({ at_theme: stationTheme }).catch(() => {}); }} data-testid="at-theme-own">Un thème à part</button>
        </div>
        <p className="at-sub">{atTheme
          ? "L'Atelier garde son propre thème : choisis-le ci-dessous. Tes visiteurs voient toujours celui de la Station (réglé dans Paramètres)."
          : "L'Atelier prend le thème de la Station. Choisis « Un thème à part » pour travailler dans une autre ambiance que celle que voient tes visiteurs."}</p>
        <div className="at-themes" data-testid="atelier-themes">
          {THEMES.map((t) => (
            <button key={t.key} className={theme === t.key ? "on" : ""} onClick={() => { sfx("select"); setTheme(t.key); if (atTheme) at.saveConfig({ at_theme: t.key }).catch(() => {}); }} data-testid={`atelier-theme-${t.key}`}>
              <span className="sw">{t.swatch.map((c) => <i key={c} style={{ background: c }} />)}</span>
              <b>{t.kanji} {t.name}</b>
            </button>
          ))}
        </div>
      </div>
      <MeteoPanel at={at} />
      <div className="at-panel">
        <div className="at-panel-h"><h2>Google Agenda sur le pont</h2></div>
        <label className="at-check"><input type="checkbox" checked={at.config.gcal_pont !== false} onChange={(e) => at.saveConfig({ gcal_pont: e.target.checked })} data-testid="atelier-gcal-pont" /> Afficher l'encart Google Agenda sur le Pont</label>
      </div>
      <div className="at-panel" data-testid="atelier-icons">
        <div className="at-panel-h"><h2>Icônes de l'Atelier</h2></div>
        <p className="at-sub">Le dessin des icônes du dock (Pont, Drive, Salon…). Packs d'artistes, crédités dans Paramètres › Apparence.</p>
        <div className="at-inline">
          {[["", "Comme le thème", null], ["orig", "D'origine", null], ["arrondi", "Arrondi", "at-pont"], ["pixel", "Pixel", "at-pont"], ["cyber", "Cyber", "at-pont"], ["carnet", "Carnet", "at-pont"], ["8bit", "8-bit", "at-pont"], ["bloc", "Bloc", "at-pont"], ["hud", "HUD", "at-pont"], ["hexa", "Hexa", "at-pont"]].map(([k, l]) => (
            <button key={k || "o"} className={"at-btn" + (atPack === k ? "" : " ghost")} onClick={() => setAtelierIconPack(k)} data-testid={`atelier-icons-${k || "origine"}`}>
              {k && <NxIcon pack={k} name="at-salon" size={16} />} {l}
            </button>
          ))}
        </div>
      </div>
      <div className="at-panel">
        <div className="at-panel-h"><h2>Format des couvertures (PC)</h2></div>
        <p className="at-sub">Hauteur des images d'Univers et d'Œuvres sur grand écran.</p>
        <div className="at-inline" data-testid="atelier-cover-ratio">
          {[["std", "Actuel"], ["tall", "+30 %"], ["poster", "Affiche 2:3"]].map(([k, l]) => (
            <button key={k} className={"at-btn" + ((at.config.cover_ratio || "std") === k ? "" : " ghost")} onClick={() => at.saveConfig({ cover_ratio: k })} data-testid={`atelier-cover-${k}`}>{l}</button>
          ))}
        </div>
      </div>
      <div className="at-panel" data-testid="atelier-sound">
        <div className="at-panel-h"><h2><IoMusicalNotes size={16} /> Son de l'Atelier</h2></div>
        <p className="at-sub">Les mêmes réglages que la station : ils s'appliquent partout. Le volume de la Radio se règle dans sa barre.</p>
        <label className="at-check"><input type="checkbox" checked={!muted} onChange={toggleMute} data-testid="atelier-sound-on" /> Son activé</label>
        <div className="at-vol"><span>Musique et ambiances</span><input type="range" min="0" max="1" step="0.01" value={musicVolume} disabled={muted || muteMusic} onChange={(e) => setMusicVolume(+e.target.value)} data-testid="atelier-vol-music" /><b className="mono">{Math.round(musicVolume * 100)}</b>
          <button className={"at-btn ghost" + (muteMusic ? " on" : "")} onClick={toggleMusic}>{muteMusic ? "Coupée" : "Couper"}</button></div>
        <div className="at-vol"><span>Sons de l'interface</span><input type="range" min="0" max="1" step="0.01" value={uiVolume} disabled={muted || muteSfx} onChange={(e) => { setUiVolume(+e.target.value); sfx("nav"); }} data-testid="atelier-vol-ui" /><b className="mono">{Math.round(uiVolume * 100)}</b>
          <button className={"at-btn ghost" + (muteSfx ? " on" : "")} onClick={toggleSfx}>{muteSfx ? "Coupés" : "Couper"}</button></div>
      </div>
      <div className="at-panel">
        <div className="at-panel-h"><h2><IoKeypadOutline size={16} /> Code du portail</h2></div>
        <p className="at-sub">Tape ce code n'importe où dans la Station (connecté en admin) pour ouvrir le portail.</p>
        <div className="at-inline">
          <input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 8))} inputMode="numeric" className="code mono" data-testid="atelier-code-input" />
          <button className="at-btn" onClick={saveCode} data-testid="atelier-code-save">Enregistrer</button>
        </div>
      </div>
      <div className="at-panel">
        <div className="at-panel-h"><h2><IoMusicalNotes size={16} /> Ambiance du portail</h2></div>
        <p className="at-sub">Elle accompagne le démarrage de l'Atelier, puis s'estompe à l'arrivée sur le pont. Clique pour écouter quelques secondes.</p>
        <PortalAmbience key={at.config.music_url || "none"} at={at} onUpload={() => file.current?.click()} />
        <p className="at-sub" style={{ marginTop: 18 }}>Clavier : le son des lettres qui s'écrivent à l'écran.</p>
        <PortalKeys at={at} />
        <div className="at-inline">
          <span className="mono" data-testid="atelier-music-title">{at.config.music_url ? `♪ ${at.config.music_title || "Piste importée"}` : "Aucune musique pour l'instant"}</span>
          <button className="at-btn" disabled={busy} onClick={() => file.current?.click()} data-testid="atelier-music-upload">{busy ? "Envoi…" : at.config.music_url ? "Changer" : "Importer une musique"}</button>
          {at.config.music_url && <button className="at-btn ghost" onClick={() => at.saveConfig({ music_url: "", music_title: "" })} aria-label="Retirer"><IoTrashOutline size={15} /></button>}
          <input ref={file} hidden type="file" accept="audio/*" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; uploadMusic(f); }} />
        </div>
      </div>
      <div className="at-panel" data-testid="atelier-settings-nav">
        <div className="at-panel-h"><h2>航 Navigation sur téléphone</h2></div>
        <p className="at-sub">Choisis comment tu navigues sur téléphone. Le <b>Hub mobile</b> remplace le menu par une grille d'espaces (swipe du bas pour l'ouvrir, note rapide, raccourcis). Les styles ne changent que l'allure des boutons — le reste suit le thème de la Station.</p>
        <NavModeSetting sfx={sfx} />
      </div>
      <div className="at-panel" data-testid="atelier-settings-menu">
        <div className="at-panel-h"><h2>層 Organiser le menu</h2></div>
        <p className="at-sub">Les pages de l'Atelier se rangent en espaces : une page seule, ou plusieurs en onglets (le Salon : Cinéma, Radio, YouTube, Arcade, Alexandrie). Sépare, regroupe, masque, crée tes espaces. Aussi au clic droit sur le menu.</p>
        <button className="at-btn" onClick={() => window.dispatchEvent(new CustomEvent("nx-menu-edit", { detail: {} }))} data-testid="atelier-settings-menu-open">Organiser le menu…</button>
      </div>
      <div className="at-panel" data-testid="atelier-settings-shortcuts">
        <div className="at-panel-h"><h2>捷 Raccourcis du téléphone</h2></div>
        <p className="at-sub">La barre du bas sur téléphone n'affiche que ces raccourcis (elle défile, se déploie ou se range en bas).</p>
        <ShortcutsManager at={at} />
      </div>
      <div className="at-panel">
        <div className="at-panel-h"><h2>Rei sur téléphone</h2></div>
        <p className="at-sub">Où Rei se place sur cet appareil.</p>
        <BunnyMobileSetting />
      </div>
      <div className="at-panel">
        <div className="at-panel-h"><h2>起 Démarrage</h2></div>
        <p className="at-sub">Choisis ce qui s'ouvre quand tu lances l'app sur cet appareil.</p>
        <StartupSetting />
      </div>
      <div className="at-panel">
        <div className="at-panel-h"><h2>Les cerveaux du terminal de Rei</h2></div>
        <p className="at-sub">Vois sur quelles IA tourne le terminal de Rei, ce qu'elle lit de ton lore, et ajoute des clés ou de nouveaux cerveaux quand tu veux.</p>
        <button className="at-btn" onClick={openBrains} data-testid="atelier-settings-brains">Ouvrir les cerveaux du terminal</button>
      </div>
      <div className="at-panel">
        <div className="at-panel-h"><h2><IoDownloadOutline size={16} /> Sauvegarde complète</h2></div>
        <p className="at-sub">Télécharge tout ton Atelier (univers, éléments, tâches et historique des versions) dans un fichier, à garder en lieu sûr.</p>
        <button className="at-btn" onClick={backup} data-testid="atelier-backup">Télécharger la sauvegarde</button>
      </div>
    </section>
  );
}

function NavModeSetting({ sfx }) {
  const [mode, setMode] = useState(() => localStorage.getItem("nexus-nav-mode") || "hub");
  const [skin, setSkin] = useState(() => localStorage.getItem("nexus-hub-skin") || "glossy");
  const pickMode = (x) => { sfx("select"); localStorage.setItem("nexus-nav-mode", x); setMode(x); window.dispatchEvent(new Event("nexus-nav-mode")); };
  const pickSkin = (x) => { sfx("select"); localStorage.setItem("nexus-hub-skin", x); setSkin(x); window.dispatchEvent(new Event("nexus-hub-skin")); };
  const SKINS = [["glossy", "Brillant"], ["glass", "Verre"], ["neon", "Néon"], ["aurore", "Aurore"], ["encre", "Encre"], ["prisme", "Prisme"]];
  return (
    <div data-testid="nav-mode-setting">
      <div className="at-inline">
        {[["classic", "Classique"], ["hub", "Hub mobile"]].map(([k, l]) => (
          <button key={k} className={"at-btn" + (mode === k ? "" : " ghost")} onClick={() => pickMode(k)} data-testid={`nav-mode-${k}`}>{l}</button>
        ))}
      </div>
      {mode === "hub" && (
        <>
          <p className="at-sub" style={{ marginTop: 14 }}>Style des boutons du hub</p>
          <div className="at-inline" data-skin={skin} data-testid="hub-skin-setting">
            {SKINS.map(([k, l]) => (
              <button key={k} className={"at-btn" + (skin === k ? "" : " ghost")} onClick={() => pickSkin(k)} data-testid={`hub-skin-${k}`}>{l}</button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function BunnyMobileSetting() {
  const [v, setV] = useState(() => localStorage.getItem("nexus-bunny-m") || "bar");
  const pick = (x) => { localStorage.setItem("nexus-bunny-m", x); setV(x); window.dispatchEvent(new Event("nexus-bunny-m")); };
  return (
    <div className="at-inline" data-testid="bunny-mobile-setting">
      {[["bar", "Dans la barre du bas"], ["hide", "Bulle qui se cache au défilement"], ["float", "Bulle classique"]].map(([k, l]) => (
        <button key={k} className={"at-btn" + (v === k ? "" : " ghost")} onClick={() => pick(k)} data-testid={`bunny-mobile-${k}`}>{l}</button>
      ))}
    </div>
  );
}

// Météo du Pont : la ville se cherche par son nom (Open-Meteo), rien n'est demandé au navigateur
function MeteoPanel({ at }) {
  const m = at.config.meteo || {};
  const [q, setQ] = useState(""); const [res, setRes] = useState(null); const [busy, setBusy] = useState(false);
  const find = async (e) => { e?.preventDefault(); if (!q.trim()) return; setBusy(true); try { setRes(await chercherVille(q.trim())); } catch (_) { setRes([]); } setBusy(false); };
  return (
    <div className="at-panel" data-testid="atelier-meteo-panel">
      <div className="at-panel-h"><h2>Météo sur le Pont</h2></div>
      <p className="at-hint">{m.lat ? <>Ville : <b>{m.ville}</b>{m.region ? ` (${m.region})` : ""}. Seul toi la vois, sous l'horloge du Pont.</> : "Choisis ta ville : la météo du jour s'affiche sous l'horloge du Pont. Seul toi la vois."}</p>
      <form className="at-meteo-find" onSubmit={find}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nom de la ville, ex. Paris" data-testid="atelier-meteo-q" />
        <button className="at-btn" disabled={busy} data-testid="atelier-meteo-search">{busy ? "…" : "Chercher"}</button>
      </form>
      {res && (res.length ? <div className="at-meteo-res">{res.map((v) => <button key={`${v.lat},${v.lon}`} type="button" className="at-btn ghost" onClick={() => { at.saveConfig({ meteo: v }); setRes(null); setQ(""); }}>{v.ville} <small>{v.region}</small></button>)}</div> : <p className="at-hint">Aucune ville trouvée.</p>)}
      {m.lat && <label className="at-check"><input type="checkbox" checked={!m.off} onChange={(e) => at.saveConfig({ meteo: { ...m, off: !e.target.checked } })} data-testid="atelier-meteo-on" /> Afficher la météo sur le Pont</label>}
    </div>
  );
}
