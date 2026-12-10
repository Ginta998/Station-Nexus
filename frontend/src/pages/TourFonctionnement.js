import { useMemo, useRef, useState } from "react";
import guide from "@/data/guide.json";
import data from "@/data/changelog.json";
import Dialogue from "@/components/equipe/Dialogue";
import Visage from "@/components/equipe/Visage";
import DevLogView from "@/components/atelier/DevLogView";
import { useAtelier } from "@/lib/atelier";
import { DocNexus, BoutonPDF } from "@/components/tour/DocNexus";

/* Tour de contrôle › Dev (autrefois la page Dev de l'Atelier, qui a déménagé ici : la tour, ce sont les paramètres ultimes).
   Comment la Station marche, expliqué par Rei (l'ingénieure de bord), les patch notes, le backlog et la carte.
   À gauche, le guide (sections numérotées, la carte, les patch notes, le backlog : la même source que la page Dev de l'Atelier) ;
   à droite, Rei, qui résume chaque partie à sa façon et y emmène. Une seule source : src/data/guide.json. */
const intro = (sec) => sec.rows[0]?.[1] || "";
function script() {
  const nodes = {
    bonjour: { expr: "heureuse", say: ["*Rei déroule un grand plan sur la console de la tour. Il déborde.* Bon. Comment marche la Station. ⟨Choisis¦Choisissez⟩ un bout, je ⟨t'explique¦vous explique⟩, et je ⟨t'y¦vous y⟩ emmène.", "*Elle tapote le plan avec sa clé à molette.* Tout est là. Enfin, presque tout : il manque le café. Par où on commence ?"],
      choices: [...guide.sections.slice(0, 6).map((s, i) => ({ me: s.title, go: `s${i}` })), { me: "Autre chose…", go: "plus" }, { me: "Merci, Rei.", go: null }] },
    plus: { expr: "sourire", say: "La suite du plan. Elle est moins rangée. Comme moi.",
      choices: [...guide.sections.slice(6).map((s, j) => ({ me: s.title, go: `s${j + 6}` })), { me: "Retour au début.", go: "bonjour" }] },
  };
  guide.sections.forEach((s, i) => {
    nodes[`s${i}`] = { expr: "sourire", act: `guide:${i}`, say: `*Elle pose le doigt sur « ${s.title} ».* ${intro(s)}\nLe détail est juste à côté. ⟨Lis¦Lisez⟩ à ⟨ton¦votre⟩ rythme.`,
      choices: [{ me: "Une autre partie.", go: i < 6 ? "bonjour" : "plus" }, { me: "C'est clair, merci.", go: null }] };
  });
  return { id: "rei_guide", start: () => "bonjour", nodes };
}
const VUES = [["guide", "Fonctionnement"], ["doc", "En document"], ["patch", "Patch notes"], ["backlog", "Backlog"], ["carte", "Carte"]];
// le guide, mis en page comme les documents de la tour (à l'écran et en PDF)
function GuideDoc() {
  return (
    <DocNexus titre="Comment la Station tourne" date={guide.updated.split("-").reverse().join(".")} famille="dev" num={0} version={data.version}>
      <p>Rei, l'ingénieure de bord, explique la machine : qui fait quoi, où sont les choses, comment une idée devient une version en ligne, et quoi faire quand ça coince.</p>
      {guide.sections.map((sec) => <section key={sec.title}><h2>{sec.title}</h2>{sec.rows.map(([h, t]) => <div key={h}><h4>{h}</h4><p>{t}</p></div>)}</section>)}
      <h2>Les dernières versions</h2>
      {(data.patches || []).slice(0, 5).map((p) => <div key={p.v}><h4>{p.v} · {p.title} · {p.date}</h4><ul>{Object.values(p.groups || {}).flat().map((x, i) => <li key={i}>{x}</li>)}</ul></div>)}
    </DocNexus>
  );
}
export default function TourFonctionnement() {
  const at = useAtelier(); const [vue, setVue] = useState("guide"); const [on, setOn] = useState(-1);
  const refs = useRef({}); const s = useMemo(script, []);
  const aller = (i) => { setVue("guide"); setOn(i); setTimeout(() => refs.current[i]?.scrollIntoView({ behavior: "smooth", block: "start" }), 60); };
  return (
    <div className="tf" data-testid="tour-fonctionnement">
      <div className="tf-hero">
        <span className="tf-face"><Visage who="rei" expr="heureuse" /></span>
        <div><p className="tq-k">// DEV · VERSION {data.version} · GUIDE DU {guide.updated.split("-").reverse().join(".")}</p>
          <h2>Comment la Station tourne</h2>
          <p className="tf-lead">Rei, l'ingénieure de bord, t'explique la machine : qui fait quoi, où sont les choses, comment une idée devient une version en ligne, et quoi faire quand ça coince.</p>
          <div className="tf-vues">{VUES.map(([k, t]) => <button key={k} className={vue === k ? "on" : ""} onClick={() => setVue(k)}>{t}</button>)}<BoutonPDF nom="Station Nexus — Comment la Station tourne" rendre={() => <GuideDoc />} className="tf-pdf" testid="tf-pdf" /></div></div>
      </div>
      <div className="tc-split">
        <div>{vue === "doc" ? <GuideDoc /> : vue !== "guide" ? <div className="tf-dev"><DevLogView at={at} only={vue} /></div> : (
          <div className="tf-secs">{guide.sections.map((sec, i) => (
            <article key={sec.title} ref={(el) => { refs.current[i] = el; }} className={"tf-sec" + (on === i ? " on" : "")} onClick={() => setOn(i)}>
              <header><span>{String(i + 1).padStart(2, "0")}</span><b>{sec.title}</b></header>
              {sec.rows.map(([h, t]) => <div key={h} className="tf-row"><em>{h}</em><p>{t}</p></div>)}
            </article>))}</div>)}
        </div>
        <aside className="tc-say"><Dialogue who="rei" script={s} ctx={{}} inline onAction={(a) => { if (String(a).startsWith("guide:")) aller(+String(a).slice(6)); }} testid="tf-rei" /></aside>
      </div>
    </div>
  );
}
