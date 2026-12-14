import { useState } from "react";
import { useNavigate } from "react-router-dom";

/* Carte de la Station : un parcours qui se lit de haut en bas.
   1. Tu crées dans l'Atelier → 2. ça apparaît dans ta Station → 3. le public soutient ou achète → 4. tout est gardé au serveur.
   Chaque lieu tient en une phrase ; on touche un endroit pour savoir ce qu'il fait et y aller. */
const ROOMS = [
  {
    k: "at", n: "01", name: "L'Atelier", who: "toi seul", c: "#64cad8",
    what: "Ton espace de travail privé. Tu y ranges, crées et publies.",
    places: [
      ["Pont", "L'accueil de l'Atelier : ce qui t'attend aujourd'hui.", "/atelier"],
      ["Drive et univers", "Toutes tes créations, rangées par univers.", "/atelier"],
      ["Publication", "Créer ou modifier une œuvre, ajouter un chapitre. Ce que tu publies ici apparaît dans ta Station.", "/atelier"],
      ["Alexandrie", "Ta bibliothèque : livres de lore, d'histoire, de musique, de pensée.", "/atelier"],
      ["Journal et newsletter", "Raconter les coulisses et écrire directement à tes abonnés, sans algorithme.", "/journal/nouveau"],
      ["Statistiques", "Qui vient, ce qui est lu, d'où viennent les gens. Tes propres visites ne comptent pas.", "/atelier"],
      ["Nexus OS", "L'apparence de toute la Station : thèmes, décors, sons, intros.", "/atelier"],
    ],
  },
  {
    k: "pub", n: "02", name: "Ta Station", who: "ce que voit le public", c: "#e8833a",
    what: "L'univers que découvrent tes visiteurs : tes œuvres, ton journal, ta communauté.",
    places: [
      ["Accueil", "La porte d'entrée : la une, l'accès rapide, tes univers.", "/"],
      ["Œuvres et lecteur", "La fiche d'une œuvre, puis on lit, regarde ou écoute dans l'objet (livre, VHS, vinyle).", "/"],
      ["Journal de bord", "Tes coulisses et nouveautés.", "/journal"],
      ["Planning", "Tes prochaines sorties.", "/planning"],
      ["Salon et membres", "Le chat en direct et les profils de ta communauté.", "/salon"],
      ["Étagère", "Ce que chaque visiteur a lu, ses envies, sa progression.", "/etagere"],
      ["Cosmic Bunny", "La guide : conseils et tutoriels.", null],
    ],
  },
  {
    k: "com", n: "03", name: "Le soutien et les achats", who: "le public te fait vivre", c: "#ffd36a",
    what: "Ce qui transforme une audience en revenus.",
    places: [
      ["Soutien", "Les abonnements : soutenir ton travail sur la durée (coulisses, journal, échanges).", "/soutien"],
      ["Achats", "Acheter une œuvre ou un chapitre. Le paiement passe par Stripe, aucune carte n'est gardée chez nous.", null],
      ["Partager", "Visuels et messages prêts à publier pour faire venir du monde.", "/partager"],
      ["Nexus Shop", "Les outils et thèmes que tu installes dans ton Atelier.", "/shop"],
      ["Tour de contrôle", "Diriger toute la Station : comptes, modération, sécurité, Équipe. Partout dans la Station, le code l'ouvre (au téléphone : appui long en haut de l'écran).", "/tour"],
      ["Marketplace (en test)", "Le magasin de toutes les Stations. Pour l'instant toi seul le vois, via « Quitter la Station » dans le menu.", "/marketplace"],
    ],
  },
  {
    k: "srv", n: "04", name: "Le coffre", who: "invisible, toujours là", c: "#b98cff",
    what: "Le serveur garde tout et vérifie qui a le droit de voir quoi.",
    places: [
      ["Comptes et accès", "Chaque demande est vérifiée : qui tu es, ce que tu as acheté ou débloqué.", null],
      ["Fichiers protégés", "Images, audio, vidéos. Un fichier payant ne sort jamais sans accès.", null],
      ["E-mails", "Confirmation d'adresse, newsletter, alertes.", null],
      ["Sécurité", "Envois réservés à toi, limites anti-abus, films payants verrouillés. Attaquée en test à chaque version.", null],
    ],
  },
];
const FLOWS = [
  ["Tu publies", "l'œuvre apparaît aussitôt dans ta Station"],
  ["Le public aime", "il s'abonne, achète, partage"],
  ["Tout est gardé", "les accès sont vérifiés à chaque ouverture"],
];

export default function StationMap() {
  const nav = useNavigate();
  const [sel, setSel] = useState(null); // "room:index"
  return (
    <div className="smap" data-testid="station-map">
      <p className="smap-intro">Ta Station tient en <b>quatre lieux</b>. Tu crées dans l'Atelier, ça apparaît dans ta Station, le public te soutient, et le coffre garde tout. Touche un endroit pour savoir ce qu'il fait.</p>
      {ROOMS.map((r, ri) => {
        const cur = sel && sel.startsWith(r.k + ":") ? r.places[+sel.split(":")[1]] : null;
        return (
          <div key={r.k}>
            <section className="smap-room" style={{ "--zc": r.c }} data-testid={`smap-${r.k}`} aria-label={r.name}>
              <div className="smap-head"><span className="smap-num">{r.n}</span><h3 className="smap-name">{r.name}</h3><span className="smap-who">{r.who}</span></div>
              <p className="smap-what">{r.what}</p>
              <div className="smap-places">
                {r.places.map((p, i) => {
                  const id = `${r.k}:${i}`;
                  return <button key={id} type="button" className={"smap-place" + (sel === id ? " on" : "")} aria-expanded={sel === id} onClick={() => setSel(sel === id ? null : id)}>{p[0]}</button>;
                })}
              </div>
              {cur && (
                <div className="smap-card" role="region" aria-live="polite" data-testid="smap-card">
                  <h4>{cur[0]}</h4><p>{cur[1]}</p>
                  {cur[2] && <button type="button" onClick={() => nav(cur[2])}>Y aller</button>}
                </div>
              )}
            </section>
            {ri < FLOWS.length && (
              <div className="smap-flow" style={{ "--a": r.c, "--b": ROOMS[ri + 1].c }}>
                <i aria-hidden="true" /><span>{FLOWS[ri][0]}<small>{FLOWS[ri][1]}</small></span>
              </div>
            )}
          </div>
        );
      })}
      <p className="smap-loop">Et la boucle recommence : ce que tu vois dans tes statistiques te guide pour ta prochaine création. C'est le principe de Station Nexus : relier créateurs, public et professionnels, l'argent et l'audience au même endroit.</p>
    </div>
  );
}
