import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getSettings, updateSettings, uploadIntroVideo, deleteIntroVideo, introVideoUrl } from "@/lib/api";
import { StartupSetting } from "@/components/Startup";
import { useApp } from "@/context/AppContext";
import { sonNom, playSon } from "@/lib/sound";
import { jouerDemarrage, LANCE_MOMENTS, sonUnivers } from "@/lib/demarrage";
import { jouerEntree } from "@/lib/entree";
import { SPLASHS, ATELIERS, SHOP_SONS, UNIVERS, LANCEMENT_SONS, vignette } from "@/data/demarrage";
import "@/components/settings/demarrage.css";
import { NexusSplash } from "@/components/atelier/nexusos/Splash";
import { NexusSplashVariante, VARIANTES } from "@/components/atelier/nexusos/SplashVariantes";
import "@/components/atelier/nexusos/nexusos.css";
const AtelierLoader = lazy(() => import("@/components/atelier/AtelierLoader"));
const AtelierHangar = lazy(() => import("@/components/atelier/AtelierHangar"));

// le nom d'un son, sans répéter celui de la scène (« Mise à feu · Piano Strummed » sous Mise à feu devient « Piano Strummed »)
const court = (id, scene) => { let t = sonNom(id); const splash = /^Splash · /.test(t); t = t.replace(/^(Splash|Atelier|Univers) · /, ""); if (scene && t.startsWith(scene + " · ")) t = t.slice(scene.length + 3); if (scene && t === scene) return splash ? "Le splash" : "La composition"; return t; };

// l'aperçu du Laboratoire : le vrai chargement de l'Atelier, rejoué en quatre secondes
function LaboApercu({ onClose, hangar, son }) {
  const Splash = hangar ? AtelierHangar : AtelierLoader;
  const [p, setP] = useState(0); const [granted, setGranted] = useState(false); const STEPS = ["Identification", "Synchronisation des archives", "Assemblage des artefacts", "Chargement des visuels", "Ouverture du pont"];
  useEffect(() => { const t0 = performance.now(); let raf = 0; const f = (t) => { const k = Math.min(1, (t - t0) / 4200); setP(Math.round(k * 100)); if (k > (hangar ? 0.8 : 0.25)) setGranted(true); if (k < 1) raf = requestAnimationFrame(f); else setTimeout(onClose, hangar ? 1500 : 700); }; raf = requestAnimationFrame(f); const kb = (e) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", kb); return () => { cancelAnimationFrame(raf); window.removeEventListener("keydown", kb); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const st = Math.min(4, Math.floor(p / 21));
  // par-dessus toute la page (un parent animé de la page des Paramètres piégerait le plein écran)
  return createPortal(<div className="dm-labo at-root" data-testid="dm-labo-apercu"><Suspense fallback={null}><Splash progress={p} label={STEPS[st]} steps={STEPS} step={st} granted={granted} son={son} leaving={p >= 100 && granted && hangar} onLeave={onClose} onSkip={onClose} /></Suspense></div>, document.body);
}

// Le démarrage, en deux endroits :
// - part="nexus" (tour de contrôle, l'admin seul) : le démarrage général de Station Nexus, les splashs de Bunny (toujours le même,
//   ou au hasard), sa vidéo, le son du Nexus Shop. Tant qu'il n'y a qu'une Station, c'est aussi ce qu'on voit en y entrant.
// - part="atelier" (Réglages de l'Atelier, chaque créateur) : l'entrée de sa Station (les matérialisations des univers),
//   l'entrée de son Atelier, le son du lancement d'une œuvre, et ce qui s'ouvre au lancement de l'app sur cet appareil.

export default function Demarrage({ part = "atelier" }) {
  const { theme, muted, uiVolume } = useApp();
  const { data: settings, refetch } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const qc = useQueryClient(); const file = useRef(null); const fileR = useRef(Promise.resolve());
  const [labo, setLabo] = useState(false); const [osAp, setOsAp] = useState(false); const [off, setOff] = useState(() => { try { return localStorage.getItem("sx_intro_off") === "1"; } catch (_) { return false; } });

  const [sel, setSel] = useState({});
  if (!settings) return <p className="dm-wait">Chargement…</p>;
  const dm = settings.demarrage || {}, br = settings.branchements || {};
  const save = (fn, msg, extra = {}) => { fileR.current = fileR.current.then(async () => { const cur = qc.getQueryData(["settings"]) || settings; const next = fn({ dm: { ...(cur.demarrage || {}) }, br: { ...(cur.branchements || {}) }, ls: cur.launch_sounds || {} });
      try { await updateSettings({ ...cur, ...extra, demarrage: next.dm, branchements: next.br, launch_sounds: next.ls }); await refetch(); if (msg) toast.success(msg); } catch (_) { toast.error("Le réglage n'a pas pu être enregistré"); } }); return fileR.current; };
  const ecouter = (id) => { if (!muted && uiVolume > 0) playSon(id, { gain: Math.min(1, uiVolume / 0.7) }); };
  const apercu = (tile, son) => (tile === "nexusos" || VARIANTES.includes(tile) ? setOsAp(VARIANTES.includes(tile) ? { tile, son } : tile) : tile === "labo" || tile === "hangar" ? setLabo({ tile, son }) : jouerDemarrage(tile, son, { theme, muted, vol: uiVolume }));
  const video = settings.intro_type === "video" && !!settings.intro_has_video;

  // une ligne de scènes (splash ou Atelier), en mode « toujours la même » ou « au hasard »
  const Scenes = ({ quoi, list, titre, sous }) => {
    const pre = quoi === "splash" ? "pool_" : "apool_", hasard = dm[quoi + "_mode"] === "aleatoire", br_k = quoi === "splash" ? "splash" : "atelier_entrer";
    const nb = Object.keys(dm).filter((k) => k.startsWith(pre)).length;
    const sonDe = (x) => sel[quoi + x.id] || (dm[pre + x.id]) || (dm[quoi] === x.id && dm[quoi + "_son"]) || x.sons[0];
    const choisir = (x) => save(({ dm: d, br: b, ls }) => { d[quoi] = x.id; d[quoi + "_son"] = sonDe(x); b[br_k] = sonDe(x); return { dm: d, br: b, ls }; }, `${x.n} : ${quoi === "splash" ? "le splash de la Station" : "l'entrée de l'Atelier"}`, quoi === "splash" ? { intro_type: "scene" } : {});
    const tirage = (x) => save(({ dm: d, br: b, ls }) => { if (d[pre + x.id]) delete d[pre + x.id]; else d[pre + x.id] = sonDe(x); return { dm: d, br: b, ls }; });
    const mode = (h) => save(({ dm: d, br: b, ls }) => { if (h) { d[quoi + "_mode"] = "aleatoire"; if (!Object.keys(d).some((k) => k.startsWith(pre)) && d[quoi]) d[pre + d[quoi]] = d[quoi + "_son"] || ""; } else delete d[quoi + "_mode"]; return { dm: d, br: b, ls }; }, h ? "Au hasard parmi ta sélection" : "Toujours le même", quoi === "splash" ? { intro_type: "scene" } : {});
    const changeSon = (x, s) => { setSel((o) => ({ ...o, [quoi + x.id]: s })); if (dm[quoi] === x.id || dm[pre + x.id]) save(({ dm: d, br: b, ls }) => { if (d[quoi] === x.id) { d[quoi + "_son"] = s; b[br_k] = s; } if (d[pre + x.id]) d[pre + x.id] = s; return { dm: d, br: b, ls }; }, "Son enregistré"); };
    return (
      <section className="dm-grp" data-testid={`dm-${quoi}`}>
        <p className="dm-k">// {titre}</p><p className="dm-sub">{sous}</p>
        <div className="dm-mode" role="radiogroup" aria-label="Comment choisir">
          <button role="radio" aria-checked={!hasard} className={!hasard ? "on" : ""} onClick={() => hasard && mode(false)} data-testid={`dm-${quoi}-fixe`}><b>Toujours le même</b><small>Une scène, toujours</small></button>
          <button role="radio" aria-checked={hasard} className={hasard ? "on" : ""} onClick={() => !hasard && mode(true)} data-testid={`dm-${quoi}-hasard`}><b>Au hasard</b><small>{hasard ? `${nb} scène${nb > 1 ? "s" : ""} dans le tirage` : "Parmi celles que tu coches"}</small></button>
        </div>
        <div className="dm-grid">
          {list.map((x) => { const s = sonDe(x), on = !(quoi === "splash" && video) && (hasard ? !!dm[pre + x.id] : dm[quoi] === x.id || (!dm[quoi] && ((quoi === "atelier" && x.id === "nexusos") || (quoi === "splash" && x.id === "velours"))));
            return (
              <article key={x.id} className={"dm-tile" + (on ? " on" : "")} data-testid={`dm-tile-${x.id}`}>
                <button className="dm-th" style={x.id === "nexusos" || VARIANTES.includes(x.id) ? { background: { accord: "radial-gradient(60% 60% at 50% 45%,color-mix(in srgb,var(--brand) 40%,var(--bg-primary)),var(--bg-primary))", goutte: "radial-gradient(70% 50% at 50% 55%,#16263a,#04070b)", trait: "#0a0a0a", pinceau: "radial-gradient(50% 50% at 40% 50%,#13213f,#040509)", reflet: "linear-gradient(100deg,#050505 40%,#2a2f3a 50%,#050505 60%)", eclats: "linear-gradient(135deg,#050b24,#1b3a8f 45%,#050b24)" }[x.id] || "radial-gradient(60% 60% at 50% 50%,#1a1a1a,#050505)" } : vignette(x.id)} onClick={() => apercu(x.id, s)} aria-label={`Aperçu de ${x.n}`}>
                  {(x.id === "nexusos" || VARIANTES.includes(x.id)) && <span className={"dm-nxos v-" + x.id} aria-hidden="true">NEXUS OS</span>}<span className="dm-play">▶ Aperçu</span>{on && <i className="dm-badge">{hasard ? "DANS LE TIRAGE" : "CHOISI"}</i>}{x.g && <i className="dm-g">{x.g}</i>}
                </button>
                <div className="dm-body"><b>{x.n}</b><small>{x.d}</small>
                  {!x.sons.length ? <span className="dm-one"><span>Son</span>Accord de Nexus OS</span> : x.sons.length > 1 ? <label className="dm-sel"><span>Son</span><select value={s} onChange={(e) => changeSon(x, e.target.value)}>{x.sons.map((id) => <option key={id} value={id}>{court(id, x.n)}</option>)}</select></label> : <span className="dm-one"><span>Son</span>{court(x.sons[0], x.n)}</span>}
                  <button className={"dm-act" + (on ? " ok" : "")} onClick={() => (hasard ? tirage(x) : !on && choisir(x))} data-testid={`dm-act-${x.id}`}>{hasard ? (on ? "✓ Dans le tirage" : "Ajouter au tirage") : on ? "✓ Choisi" : "Choisir"}</button>
                </div>
              </article>); })}
          {quoi === "splash" && <article className={"dm-tile dm-video" + (video ? " on" : "")} data-testid="dm-tile-video">
            <button className="dm-th" onClick={() => settings.intro_has_video && window.open(introVideoUrl(), "_blank", "noopener")} aria-label="Voir la vidéo d'intro" disabled={!settings.intro_has_video}><span className="dm-vid">▶</span>{video && <i className="dm-badge">CHOISIE</i>}</button>
            <div className="dm-body"><b>Ma vidéo</b><small>{settings.intro_has_video ? "Ta vidéo d'intro, à la place d'une scène." : "Importe une vidéo (10 Mo au plus) pour ouvrir ta Station avec elle."}</small>
              <input ref={file} type="file" accept="video/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; try { await uploadIntroVideo(f); await refetch(); toast.success("Vidéo d'intro importée"); } catch (_) { toast.error("Vidéo trop lourde (10 Mo au plus) ?"); } }} />
              <div className="dm-two"><button className="dm-mini" onClick={() => file.current?.click()}>{settings.intro_has_video ? "Remplacer" : "Importer"}</button>{settings.intro_has_video && <button className="dm-mini" onClick={async () => { await deleteIntroVideo(); await save((o) => o, "Vidéo supprimée", { intro_type: "scene", intro_has_video: false }); }}>Supprimer</button>}</div>
              {settings.intro_has_video && <button className={"dm-act" + (video ? " ok" : "")} onClick={() => !video && save((o) => o, "La vidéo ouvre ta Station", { intro_type: "video" })} data-testid="dm-act-video">{video ? "✓ Choisie" : "Choisir"}</button>}
            </div>
          </article>}
        </div>
      </section>
    );
  };

  const shop = dm.shop_son || SHOP_SONS[0], lance = dm.lancement || br.lancer_livre || "", entree = settings.materialize || "futur";
  return (
    <div className="dm" data-testid="demarrage">
      {osAp && createPortal(<div className="at-root">{osAp.tile ? <NexusSplashVariante mode={osAp.tile} son={osAp.son} onFin={() => setOsAp(false)} /> : <NexusSplash onFin={() => setOsAp(false)} />}</div>, document.body)}
      {labo && <LaboApercu hangar={labo.tile === "hangar"} son={labo.son} onClose={() => setLabo(false)} />}
      {part === "nexus" && <section className="dm-grp" data-testid="dm-reglages">
        <p className="dm-k">// À l'ouverture</p>
        <label className="dm-row dm-check"><input type="checkbox" checked={!off} onChange={(e) => { const v = !e.target.checked; setOff(v); try { localStorage.setItem("sx_intro_off", v ? "1" : "0"); } catch (_) { /* rien */ } }} data-testid="dm-intro-on" /><b>Jouer le splash à l'ouverture</b><small>Une fois par visite, sur cet appareil.</small></label>
      </section>}
      {part === "nexus" && <Scenes quoi="splash" list={SPLASHS} titre="Splash de Station Nexus" sous="La toute première scène, quand on arrive sur Station Nexus. Tant qu'il n'y a que ta Station, c'est aussi son ouverture." />}

      {part === "nexus" && <section className="dm-grp" data-testid="dm-shop">
        <p className="dm-k">// Entrée dans le Nexus Shop</p><p className="dm-sub">La matérialisation du Shop, avec son son.</p>
        <div className="dm-rows"><div className="dm-row"><span className="dm-mth" style={vignette("u-futur")} aria-hidden="true" /><b>Nexus Shop</b>
          {SHOP_SONS.length > 1 ? <label className="dm-sel"><span>Son</span><select value={shop} onChange={(e) => save(({ dm: d, br: b, ls }) => { d.shop_son = e.target.value; return { dm: d, br: b, ls }; }, "Son du Shop enregistré")}>{SHOP_SONS.map((id) => <option key={id} value={id}>{sonNom(id)}</option>)}</select></label> : <span className="dm-one"><span>Son</span>{sonNom(shop)}</span>}
          <button className="dm-mini" onClick={() => ecouter(shop)}>▶ Écouter</button></div></div>
      </section>}
      {part === "atelier" && <>

      <section className="dm-grp" data-testid="dm-univers">
        <p className="dm-k">// Entrée de ta Station</p><p className="dm-sub">Ce que voit un visiteur en arrivant chez toi : la matérialisation de ton univers, avec son son.</p>
        <div className="dm-grid">{UNIVERS.map((u) => { const s = sel["u" + u.id] || dm["univ_" + u.id] || u.sons[0], on = entree === u.id;
          const sonU = (v) => { setSel((o) => ({ ...o, ["u" + u.id]: v })); save(({ dm: d, br: b, ls }) => { d["univ_" + u.id] = v; return { dm: d, br: b, ls }; }, `Son de ${u.n} enregistré`); };
          return (
            <article key={u.id} className={"dm-tile" + (on ? " on" : "")} data-testid={`dm-univ-${u.id}`}>
              <button className="dm-th" style={vignette("u-" + u.id)} onClick={() => jouerEntree(u.id, { title: settings.name || "Ma Station", sub: "APERÇU", son: sonUnivers(u.id) })} aria-label={`Aperçu de ${u.n}`}>
                <span className="dm-play">▶ Aperçu</span>{on && <i className="dm-badge">TON ENTRÉE</i>}
              </button>
              <div className="dm-body"><b>{u.n}</b>
                {u.sons.length > 1 ? <label className="dm-sel"><span>Son</span><select value={s} onChange={(e) => sonU(e.target.value)}>{u.sons.map((id) => <option key={id} value={id}>{court(id, u.n)}</option>)}</select></label> : <span className="dm-one"><span>Son</span>{court(s, u.n)}</span>}
                <button className={"dm-act" + (on ? " ok" : "")} onClick={async () => { if (on) return; await updateSettings({ ...(qc.getQueryData(["settings"]) || settings), materialize: u.id }); await refetch(); toast.success(`${u.n} : l'entrée de ta Station`); }} data-testid={`dm-entree-${u.id}`}>{on ? "✓ Choisie" : "Choisir"}</button>
              </div>
            </article>); })}</div>
      </section>

      <Scenes quoi="atelier" list={ATELIERS} titre="Entrée de ton Atelier" sous="Quand tu ouvres ton espace de création. Le Laboratoire montre le vrai chargement." />
      <section className="dm-grp" data-testid="dm-lancement">
        <p className="dm-k">// Lancement d'une œuvre</p><p className="dm-sub">Un seul son : l'objet qui s'ouvre et l'animation derrière vont ensemble.</p>
        <div className="dm-rows">{LANCEMENT_SONS.map((id) => (
          <div key={id} className={"dm-row" + (lance === id ? " on" : "")} data-testid={`dm-lance-${id}`}><b>{sonNom(id)}</b>
            <button className="dm-mini" onClick={() => ecouter(id)}>▶ Écouter</button>
            {lance === id ? <span className="dm-tag">✓ Choisi</span> : <button className="dm-mini" onClick={() => save(({ dm: d, br: b }) => { d.lancement = id; LANCE_MOMENTS.forEach((m) => { b[m] = id; }); return { dm: d, br: b, ls: {} }; }, `Lancement : ${sonNom(id)}`)}>Choisir</button>}
          </div>))}</div>
      </section>
      <section className="dm-grp" data-testid="dm-app">
        <p className="dm-k">// Au lancement de l'app</p><p className="dm-sub">Ce qui s'ouvre sur cet appareil.</p>
        <StartupSetting />
      </section>
      </>}
    </div>
  );
}
