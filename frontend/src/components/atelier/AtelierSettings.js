import { chercherVille } from "@/lib/meteo";
import { ReglagesMenus, railIcons, railStyle, railCle, teinte, lireTexture, choisirTexture, PageIco, lireVerre, reglerVerre, APP_SKINS, lireSkin, choisirSkin } from "@/components/atelier/navs/Navs";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery } from "@tanstack/react-query";
import { NxIcon, useAtelierIconPack, setAtelierIconPack } from "@/lib/icons";
import { IoHomeOutline, IoTvOutline, IoBagHandleOutline, IoSettingsOutline, IoArrowBack, IoTrashOutline, IoSunnyOutline, IoPartlySunnyOutline, IoMoonOutline, IoCheckmark, IoPencil } from "react-icons/io5";
import { toast } from "sonner";
import { uploadJournalImage, getSettings } from "@/lib/api";
import { atelierApi } from "@/lib/atelier";
import { useThemeList } from "@/lib/themeStore";
import { useAtThemePref, setAtThemePref } from "@/lib/atTheme";
import { useApp } from "@/context/AppContext";
import { navModeDe } from "@/components/atelier/Coques";
import ShortcutsManager from "@/components/atelier/ShortcutsManager";
import ThemeStudio from "@/components/ThemeStudio";
import Demarrage from "@/components/settings/Demarrage";
import { Section, ThemeAccordion } from "@/pages/Settings";
import { ficheMode, setFicheMode, nextFicheMode } from "@/lib/ficheTheme";
import { PORTAL_AMBIENCES, PORTAL_KEYS, startPortalAmbience, playKey } from "@/lib/sound";
import "@/components/editor.css";
import "@/components/atelier/atelierSettings.css";

// Les Réglages de l'Atelier, rangés comme les Paramètres de la Station : des onglets numérotés à gauche (en haut sur téléphone),
// et dans chacun des choix qui se voient (vignettes, aperçus) plutôt que des rangées de boutons.

// un choix parmi plusieurs : une carte par option, l'aperçu en haut, le nom, une phrase ; la choisie est marquée
function Choix({ items, value, onPick, cols = "", tid }) {
  return (
    <div className={"as-choix " + cols} role="radiogroup" data-testid={tid}>
      {items.map((o) => (
        <button key={o.k || "_"} type="button" role="radio" aria-checked={value === o.k} className={value === o.k ? "on" : ""} onClick={() => onPick(o.k)} data-testid={tid ? `${tid}-${o.k || "origine"}` : undefined}>
          {o.vue && <span className="as-vue">{o.vue}</span>}
          <span className="as-txt"><b>{o.l}</b>{o.d && <small>{o.d}</small>}</span>
          {value === o.k && <i className="as-ok" aria-hidden="true"><IoCheckmark size={14} /></i>}
        </button>
      ))}
    </div>
  );
}

// le son du clavier quand le texte s'écrit au démarrage
function PortalKeys({ at }) {
  const [cur, setCur] = useState(() => at.config.portal_key || localStorage.getItem("nx-portal-key") || "feutre");
  const pick = (k) => {
    setCur(k); try { localStorage.setItem("nx-portal-key", k); } catch (_) { /* rien */ }
    at.saveConfig({ portal_key: k }).catch(() => {});
    for (let i = 0; i < 7; i++) setTimeout(() => playKey(0.9, k), i * 75 + (i > 3 ? 60 : 0));
  };
  return <Choix tid="portal-key" value={cur} onPick={pick} items={PORTAL_KEYS.map((o) => ({ k: o.key, l: o.label, d: o.hint, vue: <span className="as-onde k">▶</span> }))} />;
}

// l'ambiance du portail : les ambiances synthétisées, ta musique importée, ou le silence
function PortalAmbience({ at, onUpload }) {
  const read = () => at.config.portal_ambience || localStorage.getItem("nx-portal-amb") || (at.config.music_url ? "music" : "archives");
  const [cur, setCur] = useState(read);
  const prev = useRef(null);
  const pick = (k) => {
    if (k === "music" && !at.config.music_url) { onUpload(); return; }
    setCur(k); try { localStorage.setItem("nx-portal-amb", k); } catch (_) { /* rien */ }
    at.saveConfig({ portal_ambience: k }).catch(() => {});
    prev.current?.stop(300); prev.current = null;
    if (PORTAL_AMBIENCES.some((a) => a.key === k)) { const h = startPortalAmbience(k); prev.current = h; setTimeout(() => h.stop(1500), 5000); }
  };
  const opts = [{ key: "music", label: "Ma musique", hint: at.config.music_url ? at.config.music_title || "Piste importée" : "Importer un fichier audio" }, ...PORTAL_AMBIENCES, { key: "silence", label: "Silence", hint: "Aucun son au démarrage" }];
  return <Choix tid="portal-amb" value={cur} onPick={pick} items={opts.map((o) => ({ k: o.key, l: o.label, d: o.hint, vue: <span className="as-onde">{o.key === "silence" ? "—" : "▶"}</span> }))} />;
}

const TABS = [["apparence", "Apparence"], ["son", "Son"], ["demarrage", "Démarrage"], ["navigation", "Navigation"], ["menu", "Menu"], ["pont", "Le Pont"], ["securite", "Sécurité"], ["rei", "Rei"]];
const IC_DEMO = ["creations", "manuscrit", "radio", "tasks"];
const PACKS = [["", "Comme le thème"], ["orig", "D'origine"], ["trait", "Trait (Nexus)"], ["arrondi", "Arrondi"], ["pixel", "Pixel"], ["cyber", "Cyber"], ["carnet", "Carnet"], ["8bit", "8-bit"], ["bloc", "Bloc"], ["hud", "HUD"], ["hexa", "Hexa"]];

export default function AtelierSettings({ at, go, openBrains }) {
  const atPack = useAtelierIconPack();
  const THEMES = useThemeList();
  const { data: site } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const [studio, setStudio] = useState(false);
  const atTheme = useAtThemePref();
  const { theme, stationTheme, setTheme, realAdmin, sfx, musicVolume, setMusicVolume, uiVolume, setUiVolume, muted, toggleMute, muteSfx, muteMusic, toggleSfx, toggleMusic } = useApp();
  const [code, setCode] = useState(at.config.code || "");
  const [busy, setBusy] = useState(false);
  const file = useRef(null);
  const [tab, setTabRaw] = useState(() => { try { return sessionStorage.getItem("nx_at_set_tab") || "apparence"; } catch (_) { return "apparence"; } });
  const setTab = (t) => { setTabRaw(t); sfx("nav"); try { sessionStorage.setItem("nx_at_set_tab", t); } catch (_) { /* rien */ } };
  const [mode, setMode] = useState(() => ficheMode());
  const ti = Math.max(0, TABS.findIndex(([k]) => k === tab));

  const saveCode = async () => {
    if (!/^\d{3,8}$/.test(code)) return toast.error("Le code doit contenir 3 à 8 chiffres");
    await at.saveConfig({ code }); toast.success("Code du portail mis à jour");
  };
  const uploadMusic = async (f) => {
    if (!f) return;
    if (!f.type.startsWith("audio/")) return toast.error("Choisis un fichier audio");
    setBusy(true);
    try { const r = await uploadJournalImage(f); try { localStorage.setItem("nx-portal-amb", "music"); } catch (_) { /* rien */ } await at.saveConfig({ music_url: r.url, music_title: f.name.replace(/\.[^.]+$/, ""), portal_ambience: "music" }); toast.success("Musique du portail enregistrée"); }
    catch { toast.error("Envoi impossible (25 Mo au plus)"); }
    finally { setBusy(false); }
  };
  const backup = async () => {
    const data = await atelierApi.exportAll();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    a.download = `atelier-nexus-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    toast.success("Sauvegarde téléchargée");
  };
  const pickTheme = (k, n) => { sfx("select"); if (!atTheme) setAtThemePref(k); setTheme(k); at.saveConfig({ at_theme: k }).catch(() => {}); toast.success(`L'Atelier en ${n}`); };
  const commeStation = () => { sfx("select"); setAtThemePref(""); at.saveConfig({ at_theme: "" }).catch(() => {}); };
  const ratio = at.config.cover_ratio || "std";

  return createPortal(
    <div className={"rl rl-set rl-at" + (mode === "noir" ? " rl-dark" : " rl-" + mode)} style={{ "--rl-acc": "var(--brand)" }} data-testid="atelier-settings">
      {studio && <ThemeStudio onClose={() => setStudio(false)} />}
      <header className="rl-top">
        <button type="button" className="rl-ico" onClick={() => { sfx("back"); go({ name: "home" }); }} aria-label="Revenir à l'Atelier" data-testid="atelier-settings-back"><IoArrowBack size={18} /></button>
        <div className="rl-brand"><small>ATELIER NEXUS · RÉGLAGES</small><b>Réglages de l'Atelier</b></div>
        <div className="rl-top-acts">
          <button type="button" className="rl-ico" onClick={() => setMode((m) => { const n = nextFicheMode(m); setFicheMode(n); return n; })} aria-label={"Ambiance " + mode + ", passer à la suivante"} title="Ambiance de la page">{mode === "blanc" ? <IoSunnyOutline size={17} /> : mode === "beige" ? <IoPartlySunnyOutline size={17} /> : <IoMoonOutline size={17} />}</button>
        </div>
      </header>
      <nav className="rl-nav" aria-label="Sections" data-testid="atelier-settings-tabs">
        {TABS.map(([k, l], i) => (
          <button type="button" key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)} data-testid={`at-set-tab-${k}`}><i>{String(i + 1).padStart(2, "0")}</i><span>{l}</span></button>
        ))}
      </nav>
      <main className="rl-main" key={tab}>
        <section className="rl-sec rl-set-sec">
          <header className="rl-sec-h"><i>{String(ti + 1).padStart(2, "0")}</i><h2>{TABS[ti][1]}</h2></header>

          {tab === "apparence" && <>
            <Section title="Thème de l'Atelier" extra={atTheme ? "— un thème à part" : "— comme la Station"}>
              <div className="as-head">
                <Choix tid="at-theme-mode" cols="deux" value={atTheme ? "own" : "same"} onPick={(k) => (k === "same" ? commeStation() : pickTheme(stationTheme, (THEMES.find((t) => t.key === stationTheme) || {}).name || "ce thème"))}
                  items={[{ k: "same", l: "Comme la Station", d: "L'Atelier prend le thème que voient tes visiteurs." }, { k: "own", l: "Un thème à part", d: "Travailler dans une autre ambiance. Touche un thème ci-dessous." }]} />
                <button type="button" className="as-crayon" onClick={() => setStudio(true)} data-testid="open-theme-studio"><IoPencil size={15} /> Nexus OS</button>
              </div>
              <ThemeAccordion themes={THEMES} theme={theme} isAdmin={false} defTheme="" hasard={[]} onPick={pickTheme} fams={site?.theme_fams || {}} />
            </Section>
            <Section title="Icônes de l'Atelier" extra="— le dessin des icônes du dock">
              <Choix tid="atelier-icons" cols="petit" value={atPack} onPick={setAtelierIconPack}
                items={PACKS.map(([k, l]) => ({ k, l, vue: <span className="as-ics">{[["at-pont", IoHomeOutline], ["at-salon", IoTvOutline], ["at-shop", IoBagHandleOutline], ["at-reglages", IoSettingsOutline]].map(([n, I]) => <NxIcon key={n} pack={k || undefined} name={n} size={20}><I size={20} /></NxIcon>)}</span> }))} />
            </Section>
            <Section title="Couvertures" extra="— la hauteur des images d'univers et d'œuvres sur grand écran">
              <Choix tid="atelier-cover" cols="trois" value={ratio} onPick={(k) => at.saveConfig({ cover_ratio: k })}
                items={[["std", "Actuel", 0.62], ["tall", "+30 %", 0.8], ["poster", "Affiche 2:3", 1.5]].map(([k, l, r]) => ({ k, l, vue: <span className="as-cov"><i style={{ "--r": r }} /><i style={{ "--r": r }} /><i style={{ "--r": r }} /></span> }))} />
            </Section>
          </>}

          {tab === "son" && <>
            <Section title="Volumes" extra="— les mêmes que la Station, partout">
              <div className="as-vols" data-testid="atelier-sound">
                <label className="as-sw"><input type="checkbox" checked={!muted} onChange={toggleMute} data-testid="atelier-sound-on" /><span><b>Son activé</b><small>Tout le son de la Station et de l'Atelier</small></span></label>
                <div className="as-vol"><b>Musique et ambiances</b><input type="range" min="0" max="1" step="0.01" value={musicVolume} disabled={muted || muteMusic} onChange={(e) => setMusicVolume(+e.target.value)} data-testid="atelier-vol-music" /><em>{Math.round(musicVolume * 100)}</em><button type="button" className={muteMusic ? "on" : ""} onClick={toggleMusic}>{muteMusic ? "Coupée" : "Couper"}</button></div>
                <div className="as-vol"><b>Sons de l'interface</b><input type="range" min="0" max="1" step="0.01" value={uiVolume} disabled={muted || muteSfx} onChange={(e) => { setUiVolume(+e.target.value); sfx("nav"); }} data-testid="atelier-vol-ui" /><em>{Math.round(uiVolume * 100)}</em><button type="button" className={muteSfx ? "on" : ""} onClick={toggleSfx}>{muteSfx ? "Coupés" : "Couper"}</button></div>
              </div>
            </Section>
            <Section title="Ambiance du portail" extra="— elle accompagne l'ouverture de l'Atelier ; touche pour écouter">
              <PortalAmbience key={at.config.music_url || "none"} at={at} onUpload={() => file.current?.click()} />
              <div className="as-ligne">
                <span data-testid="atelier-music-title">{at.config.music_url ? `♪ ${at.config.music_title || "Piste importée"}` : "Aucune musique importée"}</span>
                <button type="button" className="as-btn" disabled={busy} onClick={() => file.current?.click()} data-testid="atelier-music-upload">{busy ? "Envoi…" : at.config.music_url ? "Changer" : "Importer une musique"}</button>
                {at.config.music_url && <button type="button" className="as-btn" onClick={() => at.saveConfig({ music_url: "", music_title: "" })} aria-label="Retirer la musique"><IoTrashOutline size={15} /></button>}
                <input ref={file} hidden type="file" accept="audio/*" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; uploadMusic(f); }} />
              </div>
            </Section>
            <Section title="Clavier" extra="— le son des lettres qui s'écrivent à l'ouverture">
              <PortalKeys at={at} />
            </Section>
          </>}

          {tab === "demarrage" && <>{realAdmin && <Section title="Écran de démarrage" extra="— le splash de Station Nexus, avec Bunny"><Demarrage part="nexus" /></Section>}<Section title="Entrées et lancement" extra="— l'entrée de ta Station, de ton Atelier, le lancement"><Demarrage part="atelier" /></Section></>}

          {tab === "navigation" && <>
            <Section title="Navigation" extra="— comment tu te déplaces dans l'Atelier, sur PC comme sur téléphone"><NavModeSetting sfx={sfx} /></Section>
            <Section title="Raccourcis" extra="— la barre du bas du Hub"><div data-testid="atelier-settings-shortcuts"><ShortcutsManager at={at} /></div></Section>
            <Section title="Rei sur téléphone" extra="— où elle se place sur cet appareil"><BunnyMobileSetting /></Section>
          </>}

          {tab === "menu" && <Section title="Tes menus" extra="— ce qu'ils contiennent, dans quel ordre">
            <ReglagesMenus at={at} />
          </Section>}
          {tab === "menu" && <Section title="Le menu classique" extra="— ses espaces et ses onglets (navigation classique)">
            <div className="as-carte" data-testid="atelier-settings-menu">
              <p>Dans la navigation classique, les pages se rangent en espaces : une page seule, ou plusieurs en onglets. Sépare, regroupe, masque, crée tes espaces.</p>
              <button type="button" className="as-btn go" onClick={() => window.dispatchEvent(new CustomEvent("nx-menu-edit", { detail: {} }))} data-testid="atelier-settings-menu-open"><IoPencil size={15} /> Organiser le menu</button>
            </div>
          </Section>}

          {tab === "pont" && <>
            <MeteoPanel at={at} />
            <Section title="Google Agenda" extra="— l'encart du Pont">
              <label className="as-sw"><input type="checkbox" checked={at.config.gcal_pont !== false} onChange={(e) => at.saveConfig({ gcal_pont: e.target.checked })} data-testid="atelier-gcal-pont" /><span><b>Afficher Google Agenda sur le Pont</b><small>Tes prochains rendez-vous, sous l'horloge</small></span></label>
            </Section>
          </>}

          {tab === "securite" && <>
            <Section title="Code du portail" extra="— tape-le n'importe où dans la Station (connecté) pour ouvrir l'Atelier">
              <div className="as-ligne">
                <input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 8))} inputMode="numeric" className="as-code" aria-label="Code du portail, 3 à 8 chiffres" data-testid="atelier-code-input" />
                <button type="button" className="as-btn go" onClick={saveCode} data-testid="atelier-code-save">Enregistrer</button>
              </div>
            </Section>
            <Section title="Sauvegarde complète" extra="— tout ton Atelier dans un fichier, à garder en lieu sûr">
              <button type="button" className="as-btn go" onClick={backup} data-testid="atelier-backup">Télécharger la sauvegarde</button>
            </Section>
          </>}

          {tab === "rei" && <Section title="Les cerveaux du terminal" extra="— sur quelles IA tourne le terminal de Rei, ce qu'elle lit de ton lore">
            <button type="button" className="as-btn go" onClick={openBrains} data-testid="atelier-settings-brains">Ouvrir les cerveaux du terminal</button>
          </Section>}
        </section>
      </main>
    </div>, document.body);
}

function NavModeSetting({ sfx }) {
  const [mode, setMode] = useState(() => navModeDe(localStorage.getItem("nexus-nav-mode")));
  const [skin, setSkin] = useState(() => localStorage.getItem("nexus-hub-skin") || "glossy");
  const pickMode = (x) => { sfx("select"); localStorage.setItem("nexus-nav-mode", x); setMode(x); window.dispatchEvent(new Event("nexus-nav-mode")); };
  const pickSkin = (x) => { sfx("select"); localStorage.setItem("nexus-hub-skin", x); setSkin(x); window.dispatchEvent(new Event("nexus-hub-skin")); };
  const classique = mode === "classic" || mode === "hub";
  const [rail, setRail] = useState(railStyle);
  useEffect(() => { setRail(railStyle()); }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps
  const [ric, setRic] = useState(railIcons); const pickRic = (x) => { sfx("select"); try { localStorage.setItem("nx-rail-icons", x); } catch (_) { /* rien */ } setRic(x); window.dispatchEvent(new Event("nx-rail-icons")); };
  const [tex, setTex] = useState(lireTexture); const [skn, setSkn] = useState(lireSkin);
  const [vr, setVr] = useState(lireVerre); const majVr = (k, v) => { reglerVerre(k, v); setVr((o) => ({ ...o, [k]: v })); }; const pickTex = (x) => { sfx("select"); choisirTexture(x); setTex(x); };
  const pickRail = (x) => { sfx("select"); try { localStorage.setItem(railCle(), x); } catch (_) { /* rien */ } setRail(x); window.dispatchEvent(new Event("nx-rail-style")); };
  const MODES = [["classic", "Classique", "Le menu de l'Atelier"], ["hall", "Le Hall", "Un hall de verre : ton œuvre à la une, ce que tu continues"], ["lanceur", "Le Lanceur", "Tes œuvres en grandes cartes, comme une bibliothèque de jeux"], ["antre", "L'Antre", "Tes widgets sur ton fond : l'heure, ta radio, ce qui t'attend"]];
  const SKINS = [["glossy", "Brillant"], ["glass", "Verre"], ["neon", "Néon"], ["aurore", "Aurore"], ["encre", "Encre"], ["prisme", "Prisme"]];
  return (
    <div data-testid="nav-mode-setting">
      <Choix tid="nav-mode" value={classique ? "classic" : mode} onPick={(k) => pickMode(k === "classic" && mode === "hub" ? "hub" : k)} items={MODES.map(([k, l, d]) => ({ k, l, d, vue: <span className="as-nav-img" role="img" aria-label={`Aperçu : ${l}`} style={{ backgroundImage: `url(${process.env.PUBLIC_URL || ""}/navigation/apercus.webp)`, backgroundPosition: `${["classic", "hall", "lanceur", "antre"].indexOf(k) * 33.333}% 0` }} /> }))} />
      {mode !== "hub" && <><h3 className="as-sous">Le menu de gauche (PC)</h3>
        <Choix tid="rail-style" cols="trois" value={rail} onPick={pickRail} items={[["icones", "Icônes seules", "Les noms apparaissent au survol"], ["noms", "Icônes et noms", "Toujours ouvert, avec le nom de chaque appli"], ["classique", "Menu classique", "Le menu de l'Atelier, avec ses groupes"]].map(([k, l, d]) => ({ k, l, d, vue: <span className="as-nav-img as-regl" role="img" aria-label={`Aperçu : ${l}`} style={{ backgroundImage: `url(${process.env.PUBLIC_URL || ""}/navigation/reglages.webp)`, backgroundPosition: `${(3 + ["icones", "noms", "classique"].indexOf(k)) * 20}% 0` }} /> }))} />
        {rail !== "classique" && <div className="as-gere"><p className="at-sub">Ce que contient ton menu de gauche, et dans quel ordre : ajoute, range ou retire tes applis.</p><button type="button" className="as-gere-b" onClick={() => window.dispatchEvent(new Event("nx-gerer-menu"))} data-testid="reglages-gerer-menu">Modifier le menu de gauche</button></div>}
        {rail === "classique" && <p className="at-sub">Le menu classique s'organise dans l'onglet « Menu » de ces réglages.</p>}
        {rail !== "classique" && <><h3 className="as-sous">Les icônes du menu</h3>
        <Choix tid="rail-icons" cols="trois" value={ric} onPick={pickRic} items={[["", "Comme l'Atelier", "Le pack choisi dans Apparence"], ["lanceur", "Lanceur", "Le dessin du lanceur, comme sur téléphone"], ["orig", "D'origine", "Les icônes de base"], ...PACKS.filter(([k]) => k && k !== "orig").map(([k, l]) => [k, l, "Pack d'icônes"])].map(([k, l, d]) => ({ k, l, d, vue: <span className="rs-ics" aria-hidden="true">{IC_DEMO.map((p) => <PageIco key={p} p={p} st={k} />)}</span> }))} /></>}
        {rail !== "classique" && <><h3 className="as-sous">Le style des icônes</h3>
        <Choix tid="icon-skin" cols="trois" value={skn} onPick={(k) => { sfx("select"); choisirSkin(k); setSkn(k); }} items={APP_SKINS.map(([k, l]) => ({ k, l, d: k ? "Comme sur le téléphone" : "Le style de l'Atelier", vue: <span className="rs-skin" data-skin={k || undefined} aria-hidden="true">{IC_DEMO.map((p, i) => <i key={p} className="skt cut" style={{ "--c2": teinte(p) }}><PageIco p={p} st={ric} /></i>)}</span> }))} /></>}
        {!classique && <><h3 className="as-sous">La texture</h3>
        <Choix tid="nav-texture" cols="trois" value={tex} onPick={pickTex} items={[["auto", "Selon le thème", "Verre sombre, ou crème sur un thème clair"], ["verre", "Verre Apple", "Très transparent et flouté, un reflet clair"], ["sombre", "Sombre", "Le verre noir, même sur un thème clair"]].map(([k, l, d]) => ({ k, l, d, vue: <span className="as-nav-img as-regl" role="img" aria-label={`Aperçu : ${l}`} style={{ backgroundImage: `url(${process.env.PUBLIC_URL || ""}/navigation/reglages.webp)`, backgroundPosition: `${["auto", "verre", "sombre"].indexOf(k) * 20}% 0` }} /> }))} />
        <div className="as-verre" data-testid="nav-verre">
          <label><span>Opacité du verre <b>{vr.op === null ? "auto" : vr.op + " %"}</b></span><input type="range" min="10" max="96" step="2" value={vr.op ?? (tex === "verre" ? 48 : tex === "sombre" ? 86 : 72)} onChange={(e) => majVr("op", +e.target.value)} data-testid="nav-verre-op" /><small>Moins opaque : ton image de fond se voit davantage</small></label>
          <label><span>Flou derrière le verre <b>{vr.flou === null ? "auto" : vr.flou + " px"}</b></span><input type="range" min="0" max="48" step="2" value={vr.flou ?? 22} onChange={(e) => majVr("flou", +e.target.value)} data-testid="nav-verre-flou" /><small>Plus de flou : le texte reste lisible même sur une image chargée</small></label>
          <div className={"as-verre-live t-" + tex} style={{ backgroundImage: `url(${process.env.PUBLIC_URL || ""}/navigation/reglages.webp)` }} data-testid="nav-verre-live" aria-label="Aperçu en direct du verre">
            <div className="vl-card"><span className="k">// APERÇU EN DIRECT</span><b>Tes mondes</b><p>Le verre se règle ici : bouge les curseurs, le panneau change tout de suite.</p><span className="vl-row"><i /><span><b>Concept &amp; règles</b><small>Lore · à l'instant</small></span></span></div>
            <div className="vl-rail">{IC_DEMO.map((p) => <PageIco key={p} p={p} st={ric} size={18} />)}</div>
          </div>
          {(vr.op !== null || vr.flou !== null) && <button type="button" className="as-verre-raz" onClick={() => { reglerVerre("op", null); reglerVerre("flou", null); setVr({ op: null, flou: null }); }}>Revenir au réglage de la texture</button>}
        </div></>}</>}
      {classique && <><h3 className="as-sous">Sur téléphone</h3>
        <Choix tid="nav-tel" cols="trois" value={mode} onPick={pickMode} items={[["classic", "Le menu en bas", "La barre de l'Atelier"], ["hub", "La grille (Hub)", "Tes espaces en grille, glisse du bas"]].map(([k, l, d]) => ({ k, l, d }))} /></>}
      {mode === "hub" && <><h3 className="as-sous">Style des boutons du hub</h3>
        <Choix tid="hub-skin" cols="petit" value={skin} onPick={pickSkin} items={SKINS.map(([k, l], i) => ({ k, l, vue: <span className="as-nav-img as-tel" role="img" aria-label={`Aperçu : ${l}`} style={{ backgroundImage: `url(${process.env.PUBLIC_URL || ""}/navigation/hub.webp)`, backgroundSize: "900% 100%", backgroundPosition: `${i * 12.5}% 0` }} /> }))} /></>}
    </div>
  );
}

function BunnyMobileSetting() {
  const [v, setV] = useState(() => localStorage.getItem("nexus-bunny-m") || "bar");
  const pick = (x) => { localStorage.setItem("nexus-bunny-m", x); setV(x); window.dispatchEvent(new Event("nexus-bunny-m")); };
  return <Choix tid="bunny-mobile" cols="trois" value={v} onPick={pick} items={[["bar", "Dans la barre du bas", "Toujours là, sans rien cacher"], ["hide", "Bulle qui se cache", "Elle s'efface quand tu fais défiler"], ["float", "Bulle classique", "Posée dans un coin"]].map(([k, l, d], i) => ({ k, l, d, vue: <span className="as-nav-img as-tel" role="img" aria-label={`Aperçu : ${l}`} style={{ backgroundImage: `url(${process.env.PUBLIC_URL || ""}/navigation/hub.webp)`, backgroundSize: "900% 100%", backgroundPosition: `${(6 + i) * 12.5}% 0` }} /> }))} />;
}

// la météo du Pont : la ville se cherche par son nom (Open-Meteo), rien n'est demandé au navigateur
function MeteoPanel({ at }) {
  const m = at.config.meteo || {};
  const [q, setQ] = useState(""); const [res, setRes] = useState(null); const [busy, setBusy] = useState(false);
  const find = async (e) => { e?.preventDefault(); if (!q.trim()) return; setBusy(true); try { setRes(await chercherVille(q.trim())); } catch (_) { setRes([]); } setBusy(false); };
  return (
    <Section title="Météo" extra={m.lat ? `— ${m.ville}${m.region ? ` (${m.region})` : ""}, sous l'horloge du Pont` : "— sous l'horloge du Pont, toi seul la vois"}>
      <div data-testid="atelier-meteo-panel">
        <form className="as-ligne" onSubmit={find}>
          <input className="as-champ" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nom de la ville, ex. Paris" aria-label="Ville" data-testid="atelier-meteo-q" />
          <button className="as-btn go" disabled={busy} data-testid="atelier-meteo-search">{busy ? "…" : "Chercher"}</button>
        </form>
        {res && (res.length ? <div className="as-villes">{res.map((v) => <button key={`${v.lat},${v.lon}`} type="button" className="as-btn" onClick={() => { at.saveConfig({ meteo: v }); setRes(null); setQ(""); }}>{v.ville} <small>{v.region}</small></button>)}</div> : <p className="as-rien">Aucune ville trouvée.</p>)}
        {m.lat && <label className="as-sw"><input type="checkbox" checked={!m.off} onChange={(e) => at.saveConfig({ meteo: { ...m, off: !e.target.checked } })} data-testid="atelier-meteo-on" /><span><b>Afficher la météo sur le Pont</b></span></label>}
      </div>
    </Section>
  );
}
