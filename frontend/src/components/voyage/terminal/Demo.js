// 19 déc. (Brichel) : des Stations de démonstration pour essayer le Voyage en entier, même seul sur la plateforme.
// Ce ne sont pas des Stations complètes : on embarque (les cinématiques), la Station s'ouvre, puis on rentre chez soi.
// Les noms, les artistes et les œuvres sont inventés. Rien ne part au serveur : pas de visa, pas de registre.
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { fondDe, son } from "./base";

export const DEMOS = [
  { slug: "demo-lanterne-rouge", tags: ["Néo-Tokyo", "Bebop & Champloo", "Naruto"], nom: "Lanterne Rouge", artiste: "Aya Morel", embleme: "灯", arrivee: "cozy", couleurs: ["#2a0f12", "#b3262b", "#f2c46d"], genres: ["Manga", "Cozy"],
    accroche: "Des histoires de nuit, de bouillon et de néons, dans une ruelle qui ne ferme jamais.", oeuvres: [["Le comptoir de minuit", "Manga · 4 chapitres"], ["Ramen pour deux", "Récit court"], ["Les néons de la rue Kaji", "Carnet de croquis"]] },
  { slug: "demo-atelier-brume", tags: ["Brumes", "Grand ciel"], nom: "Atelier Brume", artiste: "Noé Varenne", embleme: "霧", arrivee: "pinceau", couleurs: ["#1d2a33", "#5f8fa3", "#e8efe9"], genres: ["Aquarelle", "Fantasy"],
    accroche: "Des forêts à l'aquarelle et des créatures qu'on n'aperçoit qu'au petit matin.", oeuvres: [["Le bestiaire des brumes", "Livre illustré"], ["La rivière qui parle", "Conte"], ["Études de lumière", "Galerie"]] },
  { slug: "demo-forge-noire", tags: ["Bloodborne", "Elden Ring"], nom: "Forge Noire", artiste: "Kael Ondine", embleme: "鉄", arrivee: "dark", couleurs: ["#0c0a0f", "#4a1f3d", "#c9a24a"], genres: ["BD", "Dark fantasy"],
    accroche: "Une cité de fer, des serments brisés, et une lame qui se souvient de tout.", oeuvres: [["Le serment de cendre", "BD · tome 1"], ["Chroniques de la Forge", "Feuilleton"], ["Armes et blasons", "Planches"]] },
  { slug: "demo-orbite-9", tags: ["Range Murata", "Grand ciel"], nom: "Orbite 9", artiste: "Lina Sato", embleme: "星", arrivee: "futuriste", couleurs: ["#050a1a", "#1f4fd0", "#7fe3ff"], genres: ["Webtoon", "Science-fiction"],
    accroche: "Une station en orbite, neuf habitants, et un signal qui revient chaque nuit.", oeuvres: [["Signal", "Webtoon · saison 1"], ["Journal de bord du module C", "Journal"], ["Plans de la station", "Archives"]] },
  { slug: "demo-jardin-ys", tags: ["Grand ciel", "Brumes"], nom: "Le Jardin d'Ys", artiste: "Maëlle Kerven", embleme: "苑", arrivee: "fantasy", couleurs: ["#0f1f17", "#2f7a55", "#e9d8a6"], genres: ["Conte", "Fantasy"],
    accroche: "Une ville engloutie, ses jardins sous la mer, et les contes qu'on y chuchote.", oeuvres: [["La cloche d'Ys", "Conte illustré"], ["Herbier des profondeurs", "Carnet"], ["Marées", "Album"]] },
].map((s) => ({ ...s, demo: true, guichet: false, ici: false, chez_toi: false }));

// 19 déc. (Brichel) : les images des Stations de démo viennent de Ma galerie (ses collections), jamais du dépôt.
// La bannière : la première image en largeur de ses collections ; les œuvres : les trois suivantes. Sans galerie, ses couleurs.
export function habillerDemos(G) {
  const pris = new Set();
  return DEMOS.map((s) => {
    const L = s.tags.flatMap((t) => G.filter((x) => (x.t || []).includes(t))).filter((x, i, A) => A.findIndex((y) => y.src === x.src) === i && !pris.has(x.src));
    if (!L.length) return s;
    const ban = L.find((x) => x.w && x.h && x.w > x.h * 1.15) || L[0]; const reste = L.filter((x) => x !== ban).slice(0, 3);
    [ban, ...reste].forEach((x) => pris.add(x.src));
    return { ...s, bannUrl: ban.src, oeuvresImg: reste.map((x) => x.src) };
  });
}

// la Station de démonstration, ouverte après l'arrivée : son affiche, son artiste, trois œuvres, et « Rentrer chez moi »
export function StationDemo({ s, onRentrer }) {
  useEffect(() => { son("grant", { gain: 0.7 }); const k = (e) => { if (e.key === "Escape") { e.stopPropagation(); onRentrer(); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [a, b, c] = s.couleurs;
  return createPortal(
    <div className="vtm vt-demo" style={{ "--da": a, "--db": b, "--dc": c }} role="dialog" aria-label={`Station ${s.nom}`} data-testid="vt-demo-station">
      <div className="dm-ban" style={{ backgroundImage: fondDe(s) }}><span className="dm-kj" aria-hidden="true">{s.embleme}</span></div>
      <div className="dm-corps">
        <p className="dm-k">Station de démonstration</p>
        <h1>{s.nom}</h1>
        <p className="dm-art">par {s.artiste} · {s.genres.join(" · ")}</p>
        <p className="dm-acc">{s.accroche}</p>
        <h2>Ses œuvres</h2>
        <div className="dm-oeuvres">{s.oeuvres.map(([t, k], i) => <div key={t} className={"dm-o" + (s.oeuvresImg?.[i] ? " img" : "")} style={{ backgroundImage: s.oeuvresImg?.[i] ? `linear-gradient(180deg, transparent 45%, ${a}f0), url(${JSON.stringify(s.oeuvresImg[i])})` : `linear-gradient(${150 + i * 40}deg, ${b}, ${a} 70%)` }}>{!s.oeuvresImg?.[i] && <span className="dm-okj" aria-hidden="true">{s.embleme}</span>}<b>{t}</b><small>{k}</small></div>)}</div>
        <button type="button" className="btn dm-ret" onClick={onRentrer} data-testid="vt-demo-rentrer">Rentrer chez moi</button>
      </div>
    </div>, document.body);
}
