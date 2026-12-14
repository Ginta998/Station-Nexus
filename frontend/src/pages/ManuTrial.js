import { useEffect, useMemo } from "react";
import { ManuscritStudio, useMemoryStore } from "@/components/atelier/Manuscrit";
import "@/components/atelier/alexandrie.css";

// L'essai de Manuscrit, à part de toute Station, dans le design du Nexus Shop : un vrai bureau d'écriture avec un roman
// d'exemple. On écrit, on change de mode, on lit comme un livre ; rien n'est gardé.
const say = (nx) => { try { window.parent.postMessage({ nx, id: "pen" }, window.location.origin); } catch (_) { /* rien */ } };
const P = (...a) => a.map((x) => `<p>${x}</p>`).join("");
const DEMO = () => {
  const sc = [
    ["s1", "La pluie", "brouillon", P("La pluie tombait depuis trois jours sur la ville basse. Les gouttières débordaient, les néons des enseignes se dédoublaient dans les flaques, et personne ne levait plus les yeux.", "Mara attendait sous l'abri du tram, les mains dans les poches de sa veste trop grande. Le dernier passage était annoncé à minuit douze. À minuit vingt, le panneau affichait toujours la même phrase : <em>en approche</em>.", "Elle avait appris à se méfier des choses qui étaient en approche. Les augmentations, les beaux jours, les lettres de sa mère. Tout ce qui était en approche finissait par passer ailleurs, sur une autre ligne, pour quelqu'un d'autre.", "Une voiture ralentit à sa hauteur, hésita, repartit. Ses feux arrière laissèrent deux traînées rouges sur le bitume mouillé, comme un trait de crayon qu'on aurait voulu effacer trop vite.", "Elle compta les secondes entre deux rafales. Elle comptait toujours quelque chose, quand elle attendait : les fenêtres allumées, les pas des passants, les mots qu'elle n'avait pas dits.")],
    ["s2", "Le carnet", "relu", P("Sur le banc, quelqu'un avait laissé un carnet. Couverture noire, élastique usé, le genre d'objet qu'on ne perd pas par hasard.", "Elle ne voulait pas l'ouvrir. Elle l'ouvrit quand même.", "À la première page, d'une écriture serrée qu'elle ne connaissait pas, il y avait son nom. Et en dessous, une date : celle de demain.", "Mara referma le carnet d'un coup sec, comme on referme une porte sur un courant d'air. Elle regarda autour d'elle. La rue était vide. L'abri était vide. Le panneau, imperturbable, annonçait toujours le tram en approche.", "Elle rouvrit le carnet. Les pages suivantes étaient couvertes de la même écriture, minuscule, régulière, sans une rature. Des heures, des lieux, des noms de rues qu'elle connaissait par cœur. La boulangerie de la rue Haute. Le pont de la Darse. La laverie de nuit.", "Et à chaque fois, en marge, un petit dessin : un œil ouvert.", "— C'est une blague, dit-elle à voix haute, et sa voix lui parut étrangère, trop mince pour la nuit.")],
    ["s3", "Le gardien", "idee", P("Au dépôt nord, Ilyes faisait sa ronde comme chaque nuit, une lampe dans une main, un thermos dans l'autre.", "Il connaissait chaque rame par son numéro. Il connaissait leurs bruits, leurs manies, la 118 qui grinçait dans les virages, la 140 dont la porte arrière s'ouvrait toute seule par temps froid.", "C'est pour ça qu'il s'arrêta net devant la voie sept : la 214 était là, phares allumés. La 214 avait été démontée il y a onze ans.", "Il éteignit sa lampe. Dans le noir, les phares de la 214 ne faisaient aucune ombre.")],
    ["s4", "Les Veilleurs", "brouillon", P("Ils étaient six, assis en cercle dans l'arrière-salle d'une laverie fermée. Six carnets posés sur leurs genoux. Six dates de demain.", "— On s'appelle les Veilleurs, dit la plus âgée. Pas parce qu'on l'a choisi. Parce qu'on ne dort plus.")],
    ["s5", "Minuit douze", "idee", P("À minuit douze précises, la rame 214 entra en station sans un bruit. Les portes s'ouvrirent. À l'intérieur, toutes les places étaient vides, sauf une.")],
    ["j1", "La station dort", "brouillon", P("La station dort. Je suis le seul à veiller, avec les écrans et le bourdonnement des pompes.", "J'ai décidé de tenir ce journal sur une lame : on dit que le verre garde mieux les mots que le papier. On verra.", "Ce soir, le hublot donne sur la face sombre. Pas une lumière, pas un repère. Juste le reflet de mon visage dans la vitre, et derrière, le vide qui a l'air de respirer.")],
  ];
  const scenes = new Map(sc.map(([id, title, , content]) => [id, { id, kind: "scene", title, content, fields: { ms: id[0] === "j" ? "demo2" : "demo" } }]));
  const st = (id) => { const s = sc.find((x) => x[0] === id); return { id, type: "scene", title: s[1], status: s[2] }; };
  const plan = [{ id: "p1", type: "part", title: "Première partie · La pluie" }, { id: "c1", type: "chapter", title: "En approche", state: "station" }, st("s1"), st("s2"), { id: "c2", type: "chapter", title: "La voie sept", state: "station" }, st("s3"),
    { id: "p2", type: "part", title: "Deuxième partie · Les Veilleurs" }, { id: "c3", type: "chapter", title: "La laverie" }, st("s4"), { id: "c4", type: "chapter", title: "La rame 214" }, st("s5")];
  const d = (k) => { const x = new Date(); x.setDate(x.getDate() - k); return x.toLocaleDateString("sv-SE"); };
  const stats = { [d(1)]: 640, [d(2)]: 410, [d(4)]: 880, [d(5)]: 230, [d(8)]: 1200, [d(9)]: 520 };
  return { list: [
    { id: "demo", kind: "document", title: "La Ville basse", updated_at: new Date().toISOString(), fields: { manuscrit: { v: 2, plan, goal: 60000, daily: 500, stats, hue: 210, jaq: { format: "livre", reliure: "nuit", color: "#1d2433", ink: "#d9b45a" }, look: "" } } },
    { id: "demo2", kind: "document", title: "Journal de bord", updated_at: new Date().toISOString(), fields: { manuscrit: { v: 2, plan: [{ id: "k1", type: "chapter", title: "Jour 1" }, st("j1")], goal: 20000, daily: 300, stats: {}, hue: 190, jaq: { format: "codex", codex: "lames" }, look: "" } } },
  ], scenes };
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
        <p className="axt-lead">Ton bureau pour écrire un livre ou un scénario. Tu écris directement au format final : les pages du livre imprimé, ou celles d'un scénario aux normes du cinéma. Avec la musique, les versions, et les fichiers pour l'imprimeur.</p>
      </section>
      <section className="axt-sec">
        <h2><i>01</i>Le bureau</h2>
        <p className="axt-p">Deux livres d'exemple sont sur l'étagère. Ouvre-en un : tu écris directement dans ses pages, la page tourne toute seule. « Relier » change la jaquette, la reliure ou le Codex ; « Texte » passe au mode Fluide, sans pages, ou lance une session Immersion : ta feuille, ton texte, rien d’autre. « Nouveau manuscrit » propose aussi un scénario.</p>
        <div className="mst-win hud"><ManuscritStudio store={store} /></div>
      </section>
      <section className="axt-sec axt-end glass hud">
        <h2><i>02</i>Avec Manuscrit</h2>
        <ul>
          <li><b>Le livre imprimé</b> : formats officiels (CoolLibri, KDP, poche, A5…), marges et corps réels, couverture complète en 3D, PDF pour l'imprimeur.</li>
          <li><b>Le scénario aux normes</b> : Courier 12, Entrée et Tab comme dans les logiciels pro, (SUITE), numéros de séquence, PDF et Fountain. Un scénario collé depuis Google Docs garde sa mise en page.</li>
          <li><b>Notes et bêta-lecture</b> : tes notes accrochées au texte, des lecteurs invités par lien privé, leurs remarques sur chaque passage et leur statut.</li>
          <li><b>Les versions</b> : V1, V2, V3… une copie complète pour réécrire après une relecture, sans rien perdre.</li>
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
