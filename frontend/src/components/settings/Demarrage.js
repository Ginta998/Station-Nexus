import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getSettings, updateSettings, uploadIntroVideo, deleteIntroVideo, introVideoUrl } from "@/lib/api";
import { StartupSetting } from "@/components/Startup";
import { useApp } from "@/context/AppContext";
import { sonNom, playSon, sonDuMoment } from "@/lib/sound";
import { SON_GROUPES } from "@/lib/sonGroupes";
import { jouerDemarrage, sonUnivers } from "@/lib/demarrage";
import { jouerEntree } from "@/lib/entree";
import { SPLASHS, ATELIERS, SHOP_SONS, UNIVERS, LANCEMENT_SONS, vignette, espacePour } from "@/data/demarrage";
import { decorOf } from "@/lib/decors";
import "@/components/settings/demarrage.css";
import { NexusSplash } from "@/components/atelier/nexusos/Splash";
import { NexusSplashVariante, VARIANTES } from "@/components/atelier/nexusos/SplashVariantes";
import "@/components/atelier/nexusos/nexusos.css";
// les objets qu'on lance, chacun avec son son (19 déc. : « comme avant, tous les objets, puis le son qui convient »)
const LANCE_OBJETS = [["lancer_livre", "Livre", "本"], ["lancer_codex", "Codex", "典"], ["lancer_vhs", "VHS", "映"], ["lancer_vinyle", "Vinyle", "音"], ["lancer_jeu", "Jeu (Arcade)", "遊"]];
const AtelierLoader = lazy(() => import("@/components/atelier/AtelierLoader"));
const AtelierHangar = lazy(() => import("@/components/atelier/AtelierHangar"));

// le nom d'un son, sans répéter celui de la scène (« Mise à feu · Piano Strummed » sous Mise à feu devient « Piano Strummed »)
const court = (id, scene) => { let t = sonNom(id); const splash = /^Splash · /.test(t); t = t.replace(/^(Splash|Atelier|Univers) · /, ""); if (scene && t.startsWith(scene + " · ")) t = t.slice(scene.length + 3); if (scene && t === scene) return splash ? "Le splash" : "La composition"; return t; };

// 19 déc. (Brichel : « je ne peux pas mettre le piano ») : partout, tous les sons de la Station ; ceux proposés pour la scène d'abord
// la liste complète, construite une seule fois : React la reconnaît d'un rendu à l'autre et ne la refait pas (rapidité)
let TOUS = null; const tousLesSons = () => TOUS || (TOUS = SON_GROUPES.filter(([, ids]) => ids.length).map(([g, ids]) => <optgroup key={g} label={g}>{ids.map((id) => <option key={g + id} value={id}>{sonNom(id)}</option>)}</optgroup>));
function ChoixSon({ value, onChange, sug = [], scene, base, label = "Son" }) {
  // 31 déc. : 45 listes de 540 sons, soit 24 000 lignes, figeaient la page plus d'une seconde ; la liste entière ne se crée qu'au toucher
  const [tout, setTout] = useState(false); const ouvre = () => setTout(true);
  return (<label className="dm-sel" onPointerDown={ouvre} onTouchStart={ouvre} onKeyDown={ouvre}><span>{label}</span><select value={value || ""} onFocus={ouvre} onChange={(e) => onChange(e.target.value)}>
    {base && <option value="">{base}</option>}
    {!tout ? value && <option value={value}>{court(value, scene)}</option> : <>{sug.length > 0 && <optgroup label="Proposés">{sug.map((id) => <option key={"p" + id} value={id}>{court(id, scene)}</option>)}</optgroup>}
    {tousLesSons()}</>}
  </select></label>);
}

// l'aperçu du Laboratoire : le vrai chargement de l'Atelier, rejoué en quatre secondes
function LaboApercu({ onClose, hangar, son }) {
  const Splash = hangar ? AtelierHangar : AtelierLoader;
  const [p, setP] = useState(0); const [granted, setGranted] = useState(false); const [part, setPart] = useState(false); const STEPS = ["Identification", "Synchronisation des archives", "Assemblage des artefacts", "Chargement des visuels", "Ouverture du pont"];
  useEffect(() => { const t0 = performance.now(); let raf = 0; const f = (t) => { const k = Math.min(1, (t - t0) / 4200); setP(Math.round(k * 100)); if (k > (hangar ? 0.8 : 0.25)) setGranted(true); if (k < 1) raf = requestAnimationFrame(f); else setTimeout(() => { setPart(true); setTimeout(onClose, hangar ? 1500 : 1000); }, hangar ? 0 : 500); }; raf = requestAnimationFrame(f); const kb = (e) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", kb); return () => { cancelAnimationFrame(raf); window.removeEventListener("keydown", kb); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const st = Math.min(4, Math.floor(p / 21));
  // par-dessus toute la page (un parent animé de la page des Paramètres piégerait le plein écran)
  return createPortal(<div className="dm-labo at-root" data-testid="dm-labo-apercu"><Suspense fallback={null}><Splash progress={p} label={STEPS[st]} steps={STEPS} step={st} granted={granted} son={son} leaving={part} onLeave={onClose} onSkip={onClose} /></Suspense></div>, document.body);
}

// Le démarrage, en deux endroits :
// - part="nexus" (tour de contrôle, l'admin seul) : le démarrage général de Station Nexus, les splashs de Bunny (toujours le même,
//   ou au hasard), sa vidéo, le son du Nexus Shop. Tant qu'il n'y a qu'une Station, c'est aussi ce qu'on voit en y entrant.
// - part="atelier" (Réglages de l'Atelier, chaque créateur) : l'entrée de sa Station (les matérialisations des univers),
//   l'entrée de son Atelier, le son du lancement d'une œuvre, et ce qui s'ouvre au lancement de l'app sur cet appareil.

// 22 déc. : la vignette d'un splash NX, composée à la volée (le fond Espace choisi pour ce thème, la lueur de l'accent) :
// aucune image dérivée des décors réservés ne va dans le dépôt
function vigNX(x) { let acc = "#e2453a"; try { acc = getComputedStyle(document.documentElement).getPropertyValue("--brand").trim() || acc; } catch (_) { /* rien */ }
  const d = decorOf(espacePour(x.esp, acc));
  return { background: `radial-gradient(42% 55% at 50% 44%,color-mix(in srgb,${acc} 50%,transparent),transparent 72%),${d ? `url(${d.full}) center/cover,` : ""}#06070a` }; }

export default function Demarrage({ part = "atelier" }) {
  const { theme, muted, uiVolume } = useApp();
  const { data: settings, refetch } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const qc = useQueryClient(); const file = useRef(null); const fileR = useRef(Promise.resolve());
  const [labo, setLabo] = useState(false); const [osAp, setOsAp] = useState(false); const [off, setOff] = useState(() => { try { return localStorage.getItem("sx_intro_off") === "1"; } catch (_) { return false; } });

  const [sel, setSel] = useState({});
  const [aSuppr, setASuppr] = useState(""); // 22 déc. : la scène dont on confirme la suppression définitive
  if (!settings) return <p className="dm-wait">Chargement…</p>;
  const dm = settings.demarrage || {}, br = settings.branchements || {};
  // 19 déc. (Brichel : « ça met 10 secondes à réagir ») : le choix s'affiche tout de suite, l'enregistrement suit en arrière-plan
  const save = (fn, msg, extra = {}) => { const cur = qc.getQueryData(["settings"]) || settings; const next = fn({ dm: { ...(cur.demarrage || {}) }, br: { ...(cur.branchements || {}) }, ls: cur.launch_sounds || {} });
    const neuf = { ...cur, ...extra, demarrage: next.dm, branchements: next.br, launch_sounds: next.ls }; qc.setQueryData(["settings"], neuf); if (msg) toast.success(msg);
    fileR.current = fileR.current.then(async () => { try { await updateSettings(qc.getQueryData(["settings"]) || neuf); } catch (_) { toast.error("Le réglage n'a pas pu être enregistré"); refetch(); } }); return fileR.current; };
  const ecouter = (id) => { if (!muted && uiVolume > 0) playSon(id, { gain: Math.min(1, uiVolume / 0.7) }); };
  const apercu = (tile, son) => (tile === "nexusos" || VARIANTES.includes(tile) ? setOsAp({ tile, son: son || "" }) : tile === "labo" || tile === "hangar" ? setLabo({ tile, son }) : jouerDemarrage(tile, son, { theme, muted, vol: uiVolume }));
  const video = settings.intro_type === "video" && !!settings.intro_has_video;

  // une ligne de scènes (splash ou Atelier), en mode « toujours la même » ou « au hasard »
  // appelée comme une fonction (pas <Scenes/>) : sinon React la recrée à chaque clic, et toutes les vignettes se reconstruisent (lenteur, 19 déc.)
  const Scenes = ({ quoi, list, titre, sous }) => {
    const pre = quoi === "splash" ? "pool_" : "apool_", hasard = dm[quoi + "_mode"] === "aleatoire", br_k = quoi === "splash" ? "splash" : "atelier_entrer";
    const nb = Object.keys(dm).filter((k) => k.startsWith(pre)).length;
    // 19 déc. (Brichel) : masquer une scène qu'on ne veut plus voir ; elle sort aussi du tirage, et se réaffiche d'un toucher
    // 22 déc. (Brichel) : supprimer définitivement une scène ; elle sort de la liste et du tirage, pour toute la Station
    const sup = (x) => "suppr_" + quoi + "_" + x.id;
    const cle = (x) => "cache_" + quoi + "_" + x.id; const caches = list.filter((x) => dm[cle(x)] && !dm[sup(x)]);
    const supprimer = (x) => { setASuppr(""); save(({ dm: d, br: b, ls }) => { d[sup(x)] = 1; delete d[cle(x)]; delete d[pre + x.id]; if (d[quoi] === x.id) { delete d[quoi]; delete d[quoi + "_son"]; } return { dm: d, br: b, ls }; }, `${x.n} supprimé pour toujours`); };
    const masquer = (x, oui) => save(({ dm: d, br: b, ls }) => { if (oui) { d[cle(x)] = 1; delete d[pre + x.id]; } else delete d[cle(x)]; return { dm: d, br: b, ls }; }, oui ? `${x.n} masqué` : `${x.n} réaffiché`);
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
          {list.filter((x) => !dm[cle(x)] && !dm[sup(x)]).map((x) => { const s = sonDe(x), on = !(quoi === "splash" && video) && (hasard ? !!dm[pre + x.id] : dm[quoi] === x.id || (!dm[quoi] && ((quoi === "atelier" && x.id === "nexusos") || (quoi === "splash" && x.id === "velours"))));
            return (
              <article key={x.id} className={"dm-tile" + (on ? " on" : "") + (hasard && !on ? " hors" : "")} data-testid={`dm-tile-${x.id}`}>
                <button className="dm-th" style={x.esp ? vigNX(x) : x.id === "nexusos" || VARIANTES.includes(x.id) ? { background: { accord: "radial-gradient(60% 60% at 50% 45%,color-mix(in srgb,var(--brand) 40%,var(--bg-primary)),var(--bg-primary))", goutte: "radial-gradient(70% 50% at 50% 55%,#16263a,#04070b)", trait: "var(--bg-primary)", reflet: "linear-gradient(100deg,#050505 40%,#2a2f3a 50%,#050505 60%)" }[x.id] || "var(--bg-primary)" } : vignette(x.id)} onClick={() => apercu(x.id, s)} aria-label={`Aperçu de ${x.n}`}>
                  {(x.id === "nexusos" || VARIANTES.includes(x.id)) && <span className={"dm-nxos v-" + x.id} aria-hidden="true">NEXUS OS</span>}<span className="dm-play">▶ Aperçu</span>{on && <i className="dm-badge">{hasard ? "DANS LE TIRAGE" : "CHOISI"}</i>}{x.g && <i className="dm-g">{x.g}</i>}
                </button>
                <div className="dm-body"><b>{x.n}</b><small>{x.d}</small>
                  <div className="dm-son"><ChoixSon value={s} onChange={(v) => changeSon(x, v)} sug={x.sons} scene={x.n} base={!x.sons.length ? "La composition de Nexus OS" : ""} />
                    <button className="dm-mini" onClick={() => apercu(x.id, s)} aria-label={`Écouter ${x.n}`}>▶</button></div>
                  <div className="dm-two"><button className={"dm-act" + (on ? " ok" : "")} onClick={() => (hasard ? tirage(x) : !on && choisir(x))} data-testid={`dm-act-${x.id}`}>{hasard ? (on ? "✓ Dans le tirage" : "＋ Au tirage") : on ? "✓ Choisi" : "Choisir"}</button>
                    <button className="dm-mini dm-masq" disabled={!hasard && on} title={!hasard && on ? "C'est la scène choisie : choisis-en une autre pour la masquer" : "Masquer cette scène"} onClick={() => masquer(x, true)} data-testid={`dm-masquer-${x.id}`}>Masquer</button>
                    <button className="dm-mini dm-suppr" onClick={() => setASuppr(aSuppr === quoi + x.id ? "" : quoi + x.id)} aria-expanded={aSuppr === quoi + x.id} data-testid={`dm-supprimer-${x.id}`}>Supprimer</button></div>
                  {aSuppr === quoi + x.id && <div className="dm-conf" role="alert" data-testid={`dm-conf-${x.id}`}><p>Supprimer « {x.n} » pour toujours ? Il disparaît de la liste et du tirage, et ne revient pas.</p>
                    <div className="dm-two"><button className="dm-act dm-danger" onClick={() => supprimer(x)} data-testid={`dm-confirmer-${x.id}`}>Supprimer pour toujours</button><button className="dm-mini" onClick={() => setASuppr("")}>Annuler</button></div></div>}
                </div>
              </article>); })}
          {caches.length > 0 && <div className="dm-caches" data-testid={`dm-caches-${quoi}`}><b>Masquées</b>{caches.map((x) => <button key={x.id} className="dm-mini" onClick={() => masquer(x, false)} data-testid={`dm-reafficher-${x.id}`}>↺ {x.n}</button>)}</div>}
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
      {osAp && createPortal(<div className="at-root">{osAp.tile !== "nexusos" ? <NexusSplashVariante mode={osAp.tile} son={osAp.son} onFin={() => setOsAp(false)} /> : <NexusSplash son={osAp.son} onFin={() => setOsAp(false)} />}</div>, document.body)}
      {labo && <LaboApercu hangar={labo.tile === "hangar"} son={labo.son} onClose={() => setLabo(false)} />}
      {part === "nexus" && <section className="dm-grp" data-testid="dm-reglages">
        <p className="dm-k">// À l'ouverture</p>
        <label className="dm-row dm-check"><input type="checkbox" checked={!off} onChange={(e) => { const v = !e.target.checked; setOff(v); try { localStorage.setItem("sx_intro_off", v ? "1" : "0"); } catch (_) { /* rien */ } }} data-testid="dm-intro-on" /><b>Jouer le splash à l'ouverture</b><small>Une fois par visite, sur cet appareil.</small></label>
      </section>}
      {part === "nexus" && Scenes({ quoi: "splash", list: SPLASHS, titre: "Splash de Station Nexus", sous: "La toute première scène, quand on arrive sur Station Nexus. Tant qu'il n'y a que ta Station, c'est aussi son ouverture." })}

      {part === "nexus" && <section className="dm-grp" data-testid="dm-shop">
        <p className="dm-k">// Entrée dans le Nexus Shop</p><p className="dm-sub">La matérialisation du Shop, avec son son.</p>
        <div className="dm-rows"><div className="dm-row"><span className="dm-mth" style={vignette("u-futur")} aria-hidden="true" /><b>Nexus Shop</b>
          <ChoixSon value={shop} onChange={(v) => save(({ dm: d, br: b, ls }) => { d.shop_son = v; return { dm: d, br: b, ls }; }, "Son du Shop enregistré")} sug={SHOP_SONS} />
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
                <ChoixSon value={s} onChange={sonU} sug={u.sons} scene={u.n} />
                <button className={"dm-act" + (on ? " ok" : "")} onClick={async () => { if (on) return; await updateSettings({ ...(qc.getQueryData(["settings"]) || settings), materialize: u.id }); await refetch(); toast.success(`${u.n} : l'entrée de ta Station`); }} data-testid={`dm-entree-${u.id}`}>{on ? "✓ Choisie" : "Choisir"}</button>
              </div>
            </article>); })}</div>
      </section>

      {Scenes({ quoi: "atelier", list: ATELIERS, titre: "Entrée de ton Atelier", sous: "Quand tu ouvres ton espace de création. Le Laboratoire montre le vrai chargement." })}
      <section className="dm-grp" data-testid="dm-lancement">
        <p className="dm-k">// Lancement d'une œuvre</p><p className="dm-sub">Pour chaque objet, le son qu'on entend quand on le lance. Tous les sons de la Station sont proposés.</p>
        <div className="dm-rows">{LANCE_OBJETS.map(([m, n, v]) => { const id = br[m] || lance || sonDuMoment(m) || "";
          return (
            <div key={m} className="dm-row dm-obj" data-testid={`dm-lance-${m}`}><span className="dm-kj" aria-hidden="true">{v}</span><b>{n}</b>
              <ChoixSon value={id} onChange={(val) => save(({ dm: d, br: b, ls }) => { b[m] = val; delete d.lancement; return { dm: d, br: b, ls }; }, `${n} : ${sonNom(val)}`)} sug={LANCEMENT_SONS} />
              <button className="dm-mini" onClick={() => ecouter(id)} disabled={!id || id === "aucun"}>▶ Écouter</button>
            </div>); })}</div>
      </section>
      <section className="dm-grp" data-testid="dm-app">
        <p className="dm-k">// Au lancement de l'app</p><p className="dm-sub">Ce qui s'ouvre sur cet appareil.</p>
        <StartupSetting />
      </section>
      </>}
    </div>
  );
}
