import { useEffect, useState } from "react";
import { MOMENTS, lireAVoixHaute, installerAppli } from "@/components/atelier/nexusos/systeme";
import ClavierChoix from "@/components/ClavierChoix";

// Réglages de l'Atelier › Ateliers (17 déc., refait) : chaque choix se voit (petites maquettes), un sommaire en haut pour sauter
// d'un groupe à l'autre, des interrupteurs pour les oui/non. Le démarrage se choisit dans Réglages › Démarrage.
const lireOs = () => { try { return JSON.parse(localStorage.getItem("nx-os-1") || "{}"); } catch (_) { return {}; } };
const poser = (d) => window.dispatchEvent(new CustomEvent("nx-os-set", { detail: d }));
const DEFS = { mise: "bureau", plq: true, dock: "n", loupe: true, sons: true, reprendre: true };
const GROUPES = [["bureau", "Le bureau"], ["dock", "Le dock"], ["son", "Le son"], ["heure", "Selon l'heure"], ["confort", "Confort"], ["appareil", "Appareil"]];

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
  const [S, setS] = useState(lireOs); const [raz, setRaz] = useState(false);
  useEffect(() => { const t = setInterval(() => setS(lireOs()), 800); return () => clearInterval(t); }, []);
  const set = (d) => { poser(d); setTimeout(() => setS(lireOs()), 60); };
  const v = (k) => S[k] ?? DEFS[k]; const A = S.acces || {};
  const aller = (k) => document.getElementById("aq-" + k)?.scrollIntoView({ behavior: "smooth", block: "start" });
  return (
    <div className="aq" data-testid="nxos-reglages">
      <nav className="aq-som" aria-label="Groupes de réglages">{GROUPES.map(([k, l]) => <button key={k} onClick={() => aller(k)}>{l}</button>)}</nav>

      <section id="aq-bureau" className="aq-g"><h3>Le bureau</h3>
        <p className="aq-l">Le fond</p>
        <div className="aq-tuiles">
          <button className={!S.img ? "on" : ""} onClick={() => set({ img: "", acc: "" })}><Maquette mise="bureau" plq={v("plq")} /><b>Le thème</b><small>Celui de ta Station</small></button>
          <button className={S.img ? "on" : ""} onClick={() => window.dispatchEvent(new Event("nx-os-image"))}><Maquette mise="bureau" plq={v("plq")} img={S.img} /><b>{S.img ? "Ton image" : "Une image à toi"}</b><small>{S.img ? "Toucher pour la changer" : "Depuis ton appareil"}</small></button>
        </div>
        <p className="aq-l">La plaque de verre</p>
        <div className="aq-tuiles q3">
          <button className={v("plq") && !S.nu ? "on" : ""} onClick={() => set({ plq: true, nu: false })}><Maquette plq /><b>Avec la plaque</b><small>Les widgets posés sur une plaque</small></button>
          <button className={!v("plq") && !S.nu ? "on" : ""} onClick={() => set({ plq: false, nu: false })}><Maquette plq={false} /><b>Sans plaque</b><small>Les widgets posés sur le fond</small></button>
          <button className={S.nu ? "on" : ""} onClick={() => set({ nu: true })}><Maquette mise="nu" plq={false} /><b>Le fond seul</b><small>Ni plaque ni widgets</small></button>
        </div>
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
        <p className="aq-l">La taille du texte</p>
        <div className="aq-tuiles q4 txt">{[[0.9, "Petite"], [1, "Normale"], [1.12, "Grande"], [1.25, "Très grande"]].map(([x, l]) => <button key={x} className={(A.txt || 1) === x ? "on" : ""} onClick={() => set({ acces: { ...A, txt: x } })}><span style={{ fontSize: 18 * x }}>Aa</span><b>{l}</b></button>)}</div>
        <Inter on={!!A.contraste} onChange={(x) => set({ acces: { ...A, contraste: x } })} label="Contraste renforcé" sous="Les textes et les surfaces plus marqués" />
        <Inter on={!!A.calme} onChange={(x) => set({ acces: { ...A, calme: x } })} label="Mouvement réduit" sous="Moins d'animations" />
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
