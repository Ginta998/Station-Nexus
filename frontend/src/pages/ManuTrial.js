import { useEffect, useMemo } from "react";
import { ManuscritStudio, useMemoryStore } from "@/components/atelier/Manuscrit";
import "@/components/atelier/alexandrie.css";

// L'essai de Manuscrit, à part de toute Station, dans le design du Nexus Shop : un vrai bureau d'écriture avec un roman
// d'exemple. On écrit, on change de mode, on lit comme un livre ; rien n'est gardé.
const say = (nx) => { try { window.parent.postMessage({ nx, id: "pen" }, window.location.origin); } catch (_) { /* rien */ } };
const P = (...a) => a.map((x) => `<p>${x}</p>`).join("");
const DEMO = () => {
  const sc = [
    ["s1", "La pluie", "brouillon", "Mara", "Mara attend le dernier tram ; il ne vient pas.", P("La pluie tombait depuis trois jours sur la ville basse. Les gouttières débordaient, les néons des enseignes se dédoublaient dans les flaques, et personne ne levait plus les yeux.", "Mara attendait sous l'abri du tram, les mains dans les poches de sa veste trop grande. Le dernier passage était annoncé à minuit douze. À minuit vingt, le panneau affichait toujours la même phrase : <em>en approche</em>.", "Elle avait appris à se méfier des choses qui étaient en approche.")],
    ["s2", "Le carnet", "relu", "Mara", "Un carnet oublié sur le banc, avec son nom dedans.", P("Sur le banc, quelqu'un avait laissé un carnet. Couverture noire, élastique usé, le genre d'objet qu'on ne perd pas par hasard.", "Elle ne voulait pas l'ouvrir. Elle l'ouvrit quand même.", "À la première page, d'une écriture serrée qu'elle ne connaissait pas, il y avait son nom. Et en dessous, une date : celle de demain.")],
    ["s3", "Le gardien", "idee", "Ilyes", "Le gardien du dépôt voit la lumière d'une rame qui n'existe plus.", P("Au dépôt nord, Ilyes faisait sa ronde comme chaque nuit, une lampe dans une main, un thermos dans l'autre.", "Il connaissait chaque rame par son numéro. C'est pour ça qu'il s'arrêta net devant la voie sept : la 214 était là, phares allumés. La 214 avait été démontée il y a onze ans.")],
    ["s4", "Les Veilleurs", "brouillon", "Mara", "Mara comprend qu'elle n'est pas la seule à avoir reçu un carnet.", P("Ils étaient six, assis en cercle dans l'arrière-salle d'une laverie fermée. Six carnets posés sur leurs genoux. Six dates de demain.", "— On s'appelle les Veilleurs, dit la plus âgée. Pas parce qu'on l'a choisi. Parce qu'on ne dort plus.")],
    ["s5", "Minuit douze", "idee", "", "Le tram arrive enfin. Il n'a pas de conducteur.", P("À minuit douze précises, la rame 214 entra en station sans un bruit. Les portes s'ouvrirent. À l'intérieur, toutes les places étaient vides, sauf une.")],
  ];
  const scenes = new Map(sc.map(([id, title, , , , content]) => [id, { id, kind: "scene", title, content, fields: { ms: "demo" } }]));
  const st = (id) => { const s = sc.find((x) => x[0] === id); return { id, type: "scene", title: s[1], status: s[2], pov: s[3], summary: s[4] }; };
  const plan = [{ id: "p1", type: "part", title: "Première partie · La pluie" }, { id: "c1", type: "chapter", title: "1. En approche" }, st("s1"), st("s2"), { id: "c2", type: "chapter", title: "2. La voie sept" }, st("s3"),
    { id: "p2", type: "part", title: "Deuxième partie · Les Veilleurs" }, { id: "c3", type: "chapter", title: "3. La laverie" }, st("s4"), { id: "c4", type: "chapter", title: "4. La rame 214" }, st("s5")];
  const d = (k) => { const x = new Date(); x.setDate(x.getDate() - k); return x.toLocaleDateString("sv-SE"); };
  const stats = { [d(1)]: 640, [d(2)]: 410, [d(4)]: 880, [d(5)]: 230, [d(8)]: 1200, [d(9)]: 520 };
  return { list: [{ id: "demo", kind: "document", title: "La Ville basse", updated_at: new Date().toISOString(), fields: { manuscrit: { v: 1, plan, goal: 60000, daily: 500, stats, hue: 210 } } }], scenes };
};

export default function ManuTrial() {
  const store = useMemoryStore(DEMO);
  useEffect(() => { document.body.classList.add("nx-alex-trial"); return () => document.body.classList.remove("nx-alex-trial"); }, []);
  const app = useMemo(() => { try { return JSON.parse(localStorage.getItem("nx-app") || "{}"); } catch (_) { return {}; } }, []);
  const skin = `axt mst pal-${["rouge", "bleu", "mono"].includes(app.pal) ? app.pal : "rouge"}${app.clair ? " clair" : ""}`;
  return (
    <div className={skin} data-testid="ms-trial"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Michroma&family=Lexend:wght@300;400;500;600&family=JetBrains+Mono:wght@500;700&display=swap" />
      <header className="axt-top glass"><span className="axt-logo">NEXUS<i>/</i>SHOP</span><span className="axt-k">SIMULATION D'ESSAI · RIEN N'EST GARDÉ</span><span className="grow" /><button className="pri" onClick={() => say("essai-install")}>Installer Manuscrit</button><button onClick={() => say("essai-close")}>Fermer</button></header>
      <section className="axt-hero">
        <p className="axt-k">NX-07 · ARTEFACT · ÉCRITURE</p>
        <h1>Manuscrit</h1>
        <p className="axt-lead">Ton bureau pour écrire un roman. Un plan en parties, chapitres et scènes, trois façons d'écrire (la page, l'immersion, la machine à écrire), un compteur sans culpabilité, et ton texte qui se lit comme un vrai livre.</p>
      </section>
      <section className="axt-sec">
        <h2><i>01</i>Le bureau</h2>
        <p className="axt-p">Un roman d'exemple est ouvert. Écris dans la scène, touche « Machine à écrire » (avec le son), « Immersif », le tableau des scènes, le compteur, ou « Lire » pour le feuilleter comme un livre. Échap revient à la page.</p>
        <div className="mst-win hud"><ManuscritStudio store={store} startId="demo" compact /></div>
      </section>
      <section className="axt-sec axt-end glass hud">
        <h2><i>02</i>Avec Manuscrit</h2>
        <ul>
          <li><b>Des structures de départ</b> : trois actes, voyage du héros, kishōtenketsu, ou une page blanche.</li>
          <li><b>La machine à écrire</b> : le bruit des touches, le retour du chariot, la cloche, le ruban noir ou rouge, et le mode « sans retour » pour un premier jet.</li>
          <li><b>Le compteur</b> : tes mots du jour et de tout le livre, ton mois d'écriture ; un jour sans écrire est un jour neutre.</li>
          <li><b>Lire comme un livre</b> : ton manuscrit s'ouvre avec le feuilleteur du Carnet, page après page.</li>
          <li><b>Tout reste privé</b> jusqu'à ce que tu publies.</li>
        </ul>
        <div className="axt-cta"><button className="pri" onClick={() => say("essai-install")}>Installer Manuscrit</button><button onClick={() => say("essai-close")}>Revenir au Shop</button></div>
      </section>
    </div>
  );
}
