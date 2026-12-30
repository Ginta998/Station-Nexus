import { useEffect, useState } from "react";
import { MOMENTS, lireAVoixHaute, installerAppli, modeCalme, NIVEAUX, niveauDe } from "@/components/atelier/nexusos/systeme";
import ClavierChoix from "@/components/ClavierChoix";

// Réglages de l'Atelier › Ateliers (17 déc., refait) : chaque choix se voit (petites maquettes), un sommaire en haut pour sauter
// d'un groupe à l'autre, des interrupteurs pour les oui/non. Le démarrage se choisit dans Réglages › Démarrage.
const lireOs = () => { try { return JSON.parse(localStorage.getItem("nx-os-1") || "{}"); } catch (_) { return {}; } };
const poser = (d) => window.dispatchEvent(new CustomEvent("nx-os-set", { detail: d }));
const DEFS = { mise: "bureau", plq: true, dock: "n", loupe: true, sons: true, reprendre: true };
// les cinq horloges de l'écran de veille (les mêmes que Veille.js, dans le même ordre)
const CADRANS_V = [["simple", "Simple"], ["grand", "Grands chiffres"], ["secondes", "Anneau des secondes"], ["aiguilles", "Aiguilles"], ["palettes", "Palettes"]];
const APERCU_V = { simple: "22:15", grand: <b>22<i>:</i>15</b>, secondes: <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" /><circle className="a" cx="20" cy="20" r="16" /></svg>, aiguilles: <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" /><path d="M20 20V9M20 20l7 4" /></svg>, palettes: <><u>2</u><u>2</u><u>1</u><u>5</u></> };
const GROUPES = [["bureau", "Le bureau"], ["dock", "Le dock"], ["veille", "La veille"], ["son", "Le son"], ["heure", "Selon l'heure"], ["confort", "Confort"], ["appareil", "Appareil"]];

// une maquette de bureau, dessinée en CSS : le fond, la plaque, les widgets, le dock
const Maquette = ({ mise = "bureau", plq = true, dock = "n", img }) => (
  <span className={"aq-mq m-" + mise + (plq ? " plq" : "") + " d-" + dock} style={img ? { backgroundImage: `url(${img})` } : undefined} aria-hidden="true">
    <i className="aq-pl" /><i className="aq-w a" /><i className="aq-w b" /><i className="aq-w c" /><i className="aq-dk" />
  </span>
);
const Inter = ({ on, onChange, label, sous }) => (
  <button className={"aq-sw" + (on ? " on" : "")} role="switch" aria-checked={!!on} onClick={() => onChange(!on)}><span><b>{label}</b>{sous && <small>{sous}</small>}</span><i /></button>
);

export function NexusOSReglages() {
  const [S, setS] = useState(lireOs); const [raz, setRaz] = useState(false); const [simpleOk, setSimpleOk] = useState(false);
  const [murm, setMurm] = useState(() => { try { return localStorage.getItem("nx-murmures") !== "0"; } catch (_) { return true; } });
  const [fondV, setFondV] = useState(() => { try { return localStorage.getItem("nx-veille-fond") || "theme"; } catch (_) { return "theme"; } });
  const [cad, setCad] = useState(() => { try { return +localStorage.getItem("nx-veille-c") || 0; } catch (_) { return 0; } });
  useEffect(() => { const t = setInterval(() => setS(lireOs()), 800); return () => clearInterval(t); }, []);
  const set = (d) => { poser(d); setTimeout(() => setS(lireOs()), 60); };
  const v = (k) => S[k] ?? DEFS[k]; const A = S.acces || {};
  const aller = (k) => document.getElementById("aq-" + k)?.scrollIntoView({ behavior: "smooth", block: "start" });
  return (
    <div className="aq" data-testid="nxos-reglages">
      <nav className="aq-som" aria-label="Groupes de réglages">{GROUPES.map(([k, l]) => <button key={k} onClick={() => aller(k)}>{l}</button>)}</nav>

      <section id="aq-bureau" className="aq-g"><h3>Le bureau</h3>
        <button className="aq-direct" onClick={() => window.dispatchEvent(new Event("nx-os-habiller"))} data-testid="aq-habiller"><b>Habiller le bureau en direct</b><small>Le thème, le fond, la plaque, la couleur, la mise en page, le dock : tu règles en bas, ton bureau change au-dessus</small></button>
        <p className="aq-l">Le fond</p>
        <div className="aq-tuiles q3">
          <button className={!S.img && !S.imgs?.length ? "on" : ""} onClick={() => set({ img: "", acc: "", imgs: [] })}><Maquette mise="bureau" plq={v("plq")} /><b>Le thème</b><small>Celui de ta Station</small></button>
          <button className={S.img && !S.imgs?.length ? "on" : ""} onClick={() => window.dispatchEvent(new CustomEvent("nx-os-image", { detail: { cible: "d" } }))}><Maquette mise="bureau" plq={v("plq")} img={S.img} /><b>{S.img ? "Ton image" : "Une image à toi"}</b><small>{S.img ? "Toucher pour la changer" : "Depuis ton appareil"}</small></button>
          <button className={S.imgs?.length ? "on" : ""} onClick={() => window.dispatchEvent(new CustomEvent("nx-os-image", { detail: { cible: "ajout" } }))} data-testid="aq-collection"><Maquette mise="bureau" plq={v("plq")} img={S.imgs?.[0]?.src} /><b>Tes images</b><small>{S.imgs?.length ? `${S.imgs.length} image${S.imgs.length > 1 ? "s" : ""}, qui changent` : "Plusieurs, qui changent"}</small></button>
        </div>
        {S.imgPetite && S.img && !S.imgs?.length && <p className="aq-note">Ton image fait {S.imgW || "moins de 1600"} pixels de large : sur un grand écran, elle peut paraître floue.</p>}
        {S.imgs?.length > 0 && <div className="aq-coll" data-testid="aq-coll">
          <div className="aq-coll-g">{S.imgs.map((x, j) => <span key={j} style={{ backgroundImage: `url(${x.src})` }}><button onClick={() => { const L = [...S.imgs]; L.splice(j, 1); set({ imgs: L }); }} aria-label="Retirer cette image">✕</button></span>)}
            {S.imgs.length < 8 && <button className="aq-coll-plus" onClick={() => window.dispatchEvent(new CustomEvent("nx-os-image", { detail: { cible: "ajout" } }))}>+ Ajouter</button>}</div>
          <p className="aq-l">Quand elles changent</p>
          <div className="aq-chips">{[["visite", "À chaque visite"], ["heure", "Selon l'heure"], ["10min", "Toutes les 10 min"], ["1h", "Toutes les heures"]].map(([k, l]) => <button key={k} className={(S.imgTour || "visite") === k ? "on" : ""} onClick={() => set({ imgTour: k })}>{l}</button>)}</div>
        </div>}
        {(S.img || S.imgs?.length > 0) && <>
          <p className="aq-l">Sur le téléphone</p>
          <div className="aq-tuiles">
            <button className={!S.imgP ? "on" : ""} onClick={() => set({ imgP: "", accP: "" })}><Maquette mise="bureau" plq={false} img={S.img || S.imgs?.[0]?.src} /><b>La même</b><small>Recadrée en hauteur</small></button>
            <button className={S.imgP ? "on" : ""} onClick={() => window.dispatchEvent(new CustomEvent("nx-os-image", { detail: { cible: "p" } }))} data-testid="aq-img-tel"><Maquette mise="bureau" plq={false} img={S.imgP} /><b>{S.imgP ? "Ton image en hauteur" : "Une autre, en hauteur"}</b><small>{S.imgP ? "Toucher pour la changer" : "Pour les écrans en hauteur"}</small></button>
          </div></>}
        <p className="aq-l">La couleur</p>
        <div className="aq-chips aq-coul">
          <button className={!S.accPerso ? "on" : ""} onClick={() => set({ accPerso: "" })}>{S.img || S.imgs?.length ? "Tirée de l'image" : "Celle du thème"}</button>
          {["#e2453a", "#d98a2b", "#c9a227", "#3f8f5a", "#2f7f86", "#3a6fd8", "#7a55c9", "#c2477e", "#5b5f66"].map((c) => <button key={c} className={"aq-pastille" + (S.accPerso === c ? " on" : "")} style={{ "--c": c }} onClick={() => set({ accPerso: c })} aria-label={"Couleur " + c} />)}
          <label className={"aq-pastille libre" + (S.accPerso && !["#e2453a", "#d98a2b", "#c9a227", "#3f8f5a", "#2f7f86", "#3a6fd8", "#7a55c9", "#c2477e", "#5b5f66"].includes(S.accPerso) ? " on" : "")} style={{ "--c": S.accPerso || "#888" }} aria-label="Une couleur à toi"><input type="color" value={S.accPerso || "#e2453a"} onChange={(e) => set({ accPerso: e.target.value })} /></label>
        </div>
        <p className="aq-l">La plaque de verre</p>
        <div className="aq-tuiles q3">
          <button className={v("plq") && !S.nu ? "on" : ""} onClick={() => set({ plq: true, nu: false })}><Maquette plq /><b>Avec la plaque</b><small>Les widgets posés sur une plaque</small></button>
          <button className={!v("plq") && !S.nu ? "on" : ""} onClick={() => set({ plq: false, nu: false })}><Maquette plq={false} /><b>Sans plaque</b><small>Les widgets posés sur le fond</small></button>
          <button className={S.nu ? "on" : ""} onClick={() => set({ nu: true })}><Maquette mise="nu" plq={false} /><b>Le fond seul</b><small>Ni plaque ni widgets</small></button>
        </div>
        <p className="aq-l">Le bureau</p>
        <div className="aq-tuiles"><button onClick={() => { if (simpleOk) { set({ simple: true }); setSimpleOk(false); } else setSimpleOk(true); }} data-testid="aq-bureau-simple"><Maquette mise="simple" plq={false} /><b>{simpleOk ? "Toucher encore pour remplacer tes widgets" : "Bureau simple"}</b><small>L'heure et trois applis, rien d'autre</small></button></div>
        <p className="aq-l">La mise en page</p>
        <div className="aq-tuiles q4">
          {[["bureau", "Bureau", "Tes widgets"], ["epure", "Épurée", "L'heure, rien d'autre"], ["grille", "Grille", "Toutes tes applis"], ["studio", "Studio", "Dock à gauche"]].map(([k, l, s]) => (
            <button key={k} className={v("mise") === k ? "on" : ""} onClick={() => set({ mise: k })}><Maquette mise={k} plq={v("plq")} /><b>{l}</b><small>{s}</small></button>))}
        </div>
      </section>

      <section id="aq-dock" className="aq-g"><h3>Le dock</h3>
        <div className="aq-tuiles q3">
          {[["p", "Petit"], ["n", "Normal"], ["g", "Grand"]].map(([k, l]) => <button key={k} className={v("dock") === k ? "on" : ""} onClick={() => set({ dock: k })}><Maquette dock={k} plq={false} /><b>{l}</b></button>)}
        </div>
        <Inter on={v("loupe")} onChange={(x) => set({ loupe: x })} label="La loupe" sous="Les icônes grossissent sous la souris" />
      </section>

      <section id="aq-veille" className="aq-g"><h3>La veille</h3>
        <label className="aq-moments one"><span>Se met en veille après</span><select value={String(S.veille ?? 5)} onChange={(e) => set({ veille: +e.target.value })} data-testid="aq-veille-delai">
          {[["0", "Jamais"], ["2", "2 minutes"], ["5", "5 minutes"], ["10", "10 minutes"], ["15", "15 minutes"], ["30", "30 minutes"]].map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <p className="aq-l">Le fond</p>
        <div className="aq-tuiles">{[["theme", "Le décor du thème", "L'écran s'efface, ton décor apparaît"], ["noir", "Fond noir", "Pour la nuit"]].map(([k, l, d]) => <button key={k} className={fondV === k ? "on" : ""} onClick={() => { setFondV(k); try { localStorage.setItem("nx-veille-fond", k); } catch (_) { /* rien */ } }}><b>{l}</b><small>{d}</small></button>)}</div>
        <p className="aq-l">L'horloge</p>
        <div className="aq-tuiles q3 aq-cad">{CADRANS_V.map(([k, l], i) => <button key={k} className={cad === i ? "on" : ""} onClick={() => { setCad(i); try { localStorage.setItem("nx-veille-c", i); } catch (_) { /* rien */ } }} data-testid={`aq-cadran-${k}`}><span className={"aq-cv c-" + k}>{APERCU_V[k]}</span><b>{l}</b></button>)}</div>
        <Inter on={murm} onChange={(x) => { setMurm(x); try { localStorage.setItem("nx-murmures", x ? "1" : "0"); } catch (_) { /* rien */ } }} label="Les pensées qui défilent" sous="Citations sur l'art, conseils pour prendre soin de toi" />
        <button className="aq-act" onClick={() => window.dispatchEvent(new Event("nx-veille"))}>Essayer maintenant</button>
      </section>

      <section id="aq-son" className="aq-g"><h3>Le son</h3>
        <Inter on={v("sons")} onChange={(x) => set({ sons: x })} label="Les sons de Nexus OS" sous="Ouvrir, fermer, poser un widget" />
        <p className="aq-l">Le son du clavier</p><ClavierChoix compact />
      </section>

      <section id="aq-heure" className="aq-g"><h3>Selon l'heure</h3>
        <Inter on={v("reprendre")} onChange={(x) => set({ reprendre: x })} label="Reprendre où j'en étais" sous="Les fenêtres ouvertes reviennent au retour" />
        <div className="aq-moments">{MOMENTS.map(([m, n]) => (
          <label key={m}><span>{n}</span><select value={(S.auto || {})[m] || ""} onChange={(e) => set({ auto: { ...(S.auto || {}), [m]: e.target.value } })}>
            {[["", "Comme d'habitude"], ["bureau", "Bureau"], ["epure", "Épurée"], ["grille", "Grille"], ["studio", "Studio"]].map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>))}</div>
      </section>

      <section id="aq-confort" className="aq-g"><h3>Confort</h3>
        <Inter on={!!S.raccourcis} onChange={(x) => set({ raccourcis: x })} label="Raccourcis clavier" sous="Ctrl K chercher · Ctrl Maj E toutes les fenêtres · Ctrl Maj X fermer · Ctrl Maj N créer · Ctrl Maj A toutes les applis" />
        <p className="aq-l">La taille du texte</p>
        <div className="aq-tuiles q4 txt">{[[0.9, "Petite"], [1, "Normale"], [1.12, "Grande"], [1.25, "Très grande"]].map(([x, l]) => <button key={x} className={(A.txt || 1) === x ? "on" : ""} onClick={() => set({ acces: { ...A, txt: x } })}><span style={{ fontSize: 18 * x }}>Aa</span><b>{l}</b></button>)}</div>
        <Inter on={!!A.contraste} onChange={(x) => set({ acces: { ...A, contraste: x } })} label="Contraste renforcé" sous="Les textes et les surfaces plus marqués" />
        <p className="aq-l">L'écran</p>
        <div className="aq-tuiles q3" data-testid="aq-niveau">{NIVEAUX.map(([k, l]) => <button key={k} className={niveauDe(S) === k ? "on" : ""} onClick={() => { set({ simple: k === "simple" }); modeCalme(k !== "vivant"); setTimeout(() => setS(lireOs()), 80); }}><b>{l}</b></button>)}</div>
        <button className="aq-act" onClick={() => lireAVoixHaute(document.querySelector(".nxo-devant .nxo-corps") || document.querySelector(".nxo-plein .nxo-corps, .nxo-plein"))}>Lire à voix haute la fenêtre devant</button>
      </section>

      <section id="aq-appareil" className="aq-g"><h3>Appareil</h3>
        <button className="aq-act" onClick={installerAppli}>Installer la Station comme une appli</button>
        {!raz ? <button className="aq-act danger" onClick={() => setRaz(true)}>Revenir au bureau d'origine</button>
          : <div className="aq-raz"><span>Tes widgets, ton dock et tes dossiers reviennent comme au premier jour.</span><button className="aq-act danger" onClick={() => { set({ reset: true }); setRaz(false); }}>Oui, tout remettre</button><button className="aq-act" onClick={() => setRaz(false)}>Annuler</button></div>}
      </section>
    </div>
  );
}
