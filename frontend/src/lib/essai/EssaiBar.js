import { useEffect, useState } from "react";
import { ESSAI } from "@/lib/essai/boot";

// L'essai d'un Artefact : d'abord une carte qui dit ce que c'est et ce qu'on peut y faire, puis une petite pastille
// « ESSAI » en bas à droite (elle ne couvre jamais les boutons de l'appli) qui rouvre la carte, avec Installer et Fermer.
const INFO = {
  alex: { n: "Alexandrie", p: "Une bibliothèque de connaissances : du lore, de l'histoire, de la philosophie, de l'art, des mathématiques… à lire comme de vrais livres.",
    d: ["On a rangé quelques livres pour l'essai, dans des salles différentes (Philosophie, Art, Lore, Cinéma, Musique…).", "Entre dans une salle, touche un livre sur le rayon : sa fiche s'ouvre. Puis « Lire ».", "Tourne les pages au doigt (fais glisser le bord de la page) ou avec les flèches. Le livre a son épaisseur et un ruban garde ta page.", "« Aa » règle la taille du texte ; le sommaire et la musique de lecture sont en haut du livre."], s: "Dans la vraie Alexandrie, la bibliothèque compte bien plus de livres, et elle grandit." },
  net: { n: "Réseau narratif", p: "La carte de ton univers : personnages, lieux, factions et leurs liens.",
    d: ["Ouvre une fiche de personnage, relie-la à un lieu ou à une autre fiche.", "Range les fiches par univers, cherche-les en un geste.", "Vois tout ton monde en carte reliée."], s: "Un univers d'exemple est déjà rempli." },
  tpl: { n: "Templates", p: "Des documents prêts à remplir : synopsis, fiche personnage, bible de série.",
    d: ["Choisis un modèle et remplis-le directement.", "Exporte en PDF.", "Garde tes propres modèles."], s: "" },
  radio: { n: "Radio", p: "Tes albums et tes playlists, qui suivent tes visiteurs sur toute ta Station.",
    d: ["Lance une playlist d'essai et navigue : la musique continue.", "Range tes albums avec pochette et crédits.", "Choisis ce qui joue sur ta Station."], s: "Les playlists de l'essai sont choisies par l'admin du Shop." },
  cine: { n: "Cinéma", p: "Tes films et séries dans une vraie salle : rideaux, lumière, épisodes.",
    d: ["Ouvre une série : ses épisodes sont là, choisis celui que tu veux.", "Dans le lecteur, « SALLE » : cinéma, ambiance (la lumière du film déborde), tamisé ou noir complet.", "Note ce qui t'inspire dans une œuvre."], s: "" },
  yt: { n: "YouTube & liens", p: "Tes vidéos et tes liens, présentés comme dans un salon.", d: ["Regarde une vidéo dans le lecteur maison.", "Range tes liens et tes chaînes."], s: "" },
  news: { n: "Newsletter", p: "Écrire à tes abonnés, sans algorithme entre vous.", d: ["Écris une lettre et vois son aperçu.", "Regarde qui s'est abonné."], s: "Rien n'est envoyé pendant l'essai." },
  stats: { n: "Chiffres", p: "Ce que regardent tes visiteurs, sans tableau de bord anxiogène.", d: ["Vois les œuvres les plus ouvertes.", "Suis tes soutiens dans le temps."], s: "Les chiffres de l'essai sont inventés." },
  drive: { n: "Drive", p: "Tous tes fichiers, rangés par univers, reliés à tes œuvres.", d: ["Ouvre un dossier, ajoute une note.", "Relie un fichier à une œuvre ou à une fiche."], s: "" },
  inbox: { n: "Inbox", p: "Tes messages et ceux de tes soutiens, au même endroit.", d: ["Lis et réponds à un message.", "Classe ce qui est traité."], s: "" },
  cock: { n: "Cockpit", p: "Tes tâches et tes objectifs, sans paramétrage interminable.", d: ["Coche une tâche, déplace-la sur le tableau.", "Vois ta journée, ta semaine, ton calendrier."], s: "" },
  vis: { n: "Vision", p: "Ta boussole : ta vision, tes idées, ce qui compte pour toi.", d: ["Écris une idée, épingle-la.", "Relis ta boussole quand tu doutes."], s: "" },
  focus: { n: "Bureau & Focus", p: "Des séances de création minutées, au calme.", d: ["Lance une séance, choisis une ambiance.", "Vois le temps passé à créer."], s: "" },
  emu: { n: "Émulateur", p: "Une pause rétro : tes jeux, tes sauvegardes, dans l'Atelier.", d: ["Lance Tobu Tobu Girl, un jeu libre, et joue au clavier ou à la manette.", "Choisis la coque de la console."], s: "Pour tes jeux, tu ajoutes ta propre copie." },
};
const say = (nx) => { try { window.parent.postMessage({ nx, id: ESSAI }, window.location.origin); } catch (_) { /* rien */ } };
export default function EssaiBar() {
  const [open, setOpen] = useState(true);
  useEffect(() => { if (!ESSAI) return undefined; const k = (e) => { if (e.key === "Escape") setOpen(false); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);
  if (!ESSAI || ESSAI === "alex" || ESSAI === "pen") return null; const I = INFO[ESSAI]; // Alexandrie a sa propre page d'essai (pages/AlexTrial.js)
  return (<>
    {open && <div className="nx-essai-ov" onClick={() => setOpen(false)}>
      <section className="nx-essai-card" role="dialog" aria-label={`Essai de ${I.n}`} onClick={(e) => e.stopPropagation()} data-testid="essai-card">
        <p className="nx-essai-k">VERSION D'ESSAI · RIEN N'EST GARDÉ</p>
        <h2>{I.n}</h2>
        <p className="nx-essai-p">{I.p}</p>
        <p className="nx-essai-h">Ce que tu peux essayer</p>
        <ul>{I.d.map((x) => <li key={x}>{x}</li>)}</ul>
        <p className="nx-essai-s">{I.s ? I.s + " " : ""}C'est le vrai {I.n} : tout s'efface à la fermeture, ta Station n'est pas touchée.</p>
        <div className="nx-essai-a"><button className="pri" onClick={() => setOpen(false)} data-testid="essai-start">Commencer l'essai</button><button onClick={() => say("essai-install")}>Installer</button><button onClick={() => say("essai-close")}>Fermer</button></div>
      </section>
    </div>}
    {!open && <div className="nx-essai-bar" role="status" data-testid="essai-bar">
      <button className="nx-essai-chip" onClick={() => setOpen(true)} title="Ce que tu peux essayer"><i>ESSAI</i>{I.n}</button>
      <button className="pri" onClick={() => say("essai-install")}>Installer</button>
      <button onClick={() => say("essai-close")} aria-label="Fermer l'essai">✕</button>
    </div>}
  </>);
}
