import { useEffect, useMemo, useState } from "react";
import { BOOKS } from "@/data/alexandrie";
import { parseBook, ROOMS } from "@/data/alexandrie/meta";
import { DEFAULT_COVERS } from "@/data/alexandrie/covers";
import { Face, Reader } from "@/components/atelier/AlexCore";
import "@/components/atelier/alexandrie.css";
import "@/components/atelier/formats.css";

// Le vrai essai d'Alexandrie, à part de toute Station : ce qu'est la bibliothèque (en images), trois livres à lire pour de
// vrai dans le vrai lecteur, puis ce que l'on aura une fois l'artefact installé. Rien n'est gardé.
// Les trois livres : ceux que l'admin a choisis dans le Shop (Gérer le Shop › Essai d'Alexandrie), sinon lore, histoire, cinéma.
export const ALEX_TRIAL_DEFAULT = ["outer-wilds", "commune-de-paris", "kurosawa"];
const SHOTS = [["1", "Le plan des salles : Philosophie, Histoire, Lore, Cinéma, Art, Mathématiques…"], ["2", "Une salle : les livres sur leur rayon, l'un de face, les autres par la tranche"], ["3", "La fiche d'un livre, avant de l'ouvrir"], ["4", "La lecture : un vrai livre, la page qui tourne"]];
const say = (nx) => { try { window.parent.postMessage({ nx, id: "alex" }, window.location.origin); } catch (_) { /* rien */ } };

function useCovers(ids) {
  const [ok, setOk] = useState({});
  useEffect(() => { ids.forEach((id) => { const u = DEFAULT_COVERS[id]; if (!u) return; const im = new Image(); im.onload = () => setOk((o) => ({ ...o, [id]: true })); im.src = u; }); }, [ids.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
  return (id) => (ok[id] ? DEFAULT_COVERS[id] : undefined);
}

export default function AlexTrial() {
  const [ids, setIds] = useState(() => window.__NX_ALEX_TRIAL || ALEX_TRIAL_DEFAULT);
  useEffect(() => { const t = setInterval(() => { if (window.__NX_ALEX_TRIAL) { setIds(window.__NX_ALEX_TRIAL); clearInterval(t); } }, 300); const s = setTimeout(() => clearInterval(t), 4000); return () => { clearInterval(t); clearTimeout(s); }; }, []);
  const books = useMemo(() => ids.map((id) => BOOKS.find((b) => b.id === id)).filter(Boolean).slice(0, 3).map((b) => { try { return { ...parseBook(b), format: "livre" }; } catch (_) { return null; } }).filter(Boolean), [ids]);
  const [reading, setReading] = useState(null);
  const coverOf = useCovers(ids);
  const [big, setBig] = useState(null);
  useEffect(() => { document.body.classList.add("nx-alex-trial"); return () => document.body.classList.remove("nx-alex-trial"); }, []);
  // la même apparence que le Nexus Shop (sa palette et son mode clair/sombre, choisis par le visiteur)
  const app = useMemo(() => { try { return JSON.parse(localStorage.getItem("nx-app") || "{}"); } catch (_) { return {}; } }, []);
  const skin = `axt pal-${["rouge", "bleu", "mono"].includes(app.pal) ? app.pal : "rouge"}${app.clair ? " clair" : ""}`;
  const room = (k) => ROOMS.find((r) => r.key === k)?.label || "";
  const shot = (n) => { try { return new URL(`essai/alexandrie/${n}.webp`, window.__NX_ROOT || (window.location.origin + (process.env.PUBLIC_URL || "") + "/")).href; } catch (_) { return `/essai/alexandrie/${n}.webp`; } };
  return (
    <div className={skin} data-testid="alex-trial"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Michroma&family=Lexend:wght@300;400;500;600&family=JetBrains+Mono:wght@500;700&display=swap" />
      <header className="axt-top glass"><span className="axt-logo">NEXUS<i>/</i>SHOP</span><span className="axt-k">SIMULATION D'ESSAI · RIEN N'EST GARDÉ</span><span className="grow" /><button className="pri" onClick={() => say("essai-install")}>Installer Alexandrie</button><button onClick={() => say("essai-close")}>Fermer</button></header>
      <section className="axt-hero">
        <p className="axt-k">NX-01 · ARTEFACT · DÉTENTE</p>
        <h1>Alexandrie</h1>
        <p className="axt-lead">Une bibliothèque de connaissances. Du lore caché des jeux et des mangas, des moments d'histoire racontés de l'intérieur, de la philosophie qui te parle à la première personne, du cinéma, de l'art, des mathématiques sans l'école. Des livres écrits d'une voix qui stimule, avec des images et des liens pour aller plus loin, et qui se lisent comme de vrais livres.</p>
      </section>
      <section className="axt-sec">
        <h2><i>01</i>La bibliothèque</h2><p className="axt-p">Ce que tu trouveras dans ton Atelier une fois Alexandrie installée.</p>
        <div className="axt-shots">{SHOTS.map(([n, t]) => (
          <button key={n} className="axt-shot hud" onClick={() => setBig(n)}><img src={shot(n)} alt={t} loading="lazy" /><span>{t}</span></button>))}</div>
      </section>
      <section className="axt-sec">
        <h2><i>02</i>Trois livres pour essayer</h2>
        <p className="axt-p">On t'en a sorti trois du rayon. Touche un livre pour l'ouvrir : tourne les pages au doigt (fais glisser le bord de la page) ou avec les flèches. « Aa » règle la taille du texte.</p>
        <div className="axt-books">{books.map((b) => (
          <button key={b.id} className="axt-book hud" onClick={() => setReading(b)} data-testid={`alex-trial-${b.id}`}>
            <span className="axt-face"><Face b={b} cover={coverOf(b.id)} /></span>
            <small>{room(b.room).toUpperCase()}</small><b>{b.title}</b>{b.sub && <em>{b.sub}</em>}
            <span className="axt-go">Lire ce livre →</span>
          </button>))}</div>
      </section>
      <section className="axt-sec axt-end glass hud">
        <h2><i>03</i>Avec Alexandrie</h2>
        <ul>
          <li><b>Toute la bibliothèque</b> : des dizaines de livres, et elle grandit.</li>
          <li><b>Tes livres à toi</b> : tu les télécharges, tu les ranges dans ta bibliothèque, tu les lis quand tu veux.</li>
          <li><b>Ta lecture suivie</b> : le livre en cours, tes coups de cœur, tes notes, un ruban qui garde ta page.</li>
          <li><b>Une musique de lecture</b> pour chaque livre, si tu veux.</li>
        </ul>
        <div className="axt-cta"><button className="pri" onClick={() => say("essai-install")}>Installer Alexandrie</button><button onClick={() => say("essai-close")}>Revenir au Shop</button></div>
      </section>
      {big && <div className="axt-big" onClick={() => setBig(null)} role="dialog" aria-label="Capture"><img src={shot(big)} alt="" /></div>}
      {reading && <div className="axt-reader"><Reader key={reading.id} book={reading} at={null} cover={coverOf(reading.id)} backLabel="L'essai" noPdf onClose={() => setReading(null)} /></div>}
    </div>
  );
}
