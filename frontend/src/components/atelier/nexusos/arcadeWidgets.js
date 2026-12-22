import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { IoShuffle } from "react-icons/io5";
import { arcadeApi, pf } from "@/lib/arcade";
import { imgSrc } from "@/lib/atelier";
import { api } from "@/lib/api";
import { prive, grille } from "@/lib/prives";
import GameBox from "@/components/atelier/ArcadeCart";
import { JEUX_STATION, CouvJeu } from "@/components/atelier/ArcadeJeux";
import { useTient } from "@/components/atelier/nexusos/objets";
import JOUR from "@/data/echecs-jour.json";
import "@/components/atelier/arcade.css";
import "./arcadeWidgets.css";

/* 22 déc. (Brichel : « il faudrait d'autres widgets pour l'arcade ») : la vitrine, l'étagère de vraies boîtes, les jeux de la Station,
   le Tournoi des Légendes, le problème du jour, « À quoi jouer ? » et ton temps de jeu. Tous lisent les vraies données. */
const quand = (g) => g.last_played_at || g.last_played || g.played_at || "";
const ago = (iso) => { const s = (Date.now() - new Date(iso)) / 1000; if (!(s >= 0)) return ""; if (s < 3600) return `il y a ${Math.max(1, Math.round(s / 60))} min`; if (s < 86400) return `il y a ${Math.round(s / 3600)} h`; const j = Math.round(s / 86400); return j === 1 ? "hier" : `il y a ${j} jours`; };
const duree = (s) => (s >= 3600 ? `${Math.floor(s / 3600)} h${Math.round((s % 3600) / 60) ? ` ${String(Math.round((s % 3600) / 60)).padStart(2, "0")}` : ""}` : `${Math.max(1, Math.round(s / 60))} min`);
const useJeux = () => { const { data: L = [] } = useQuery({ queryKey: ["arcade", "games"], queryFn: () => arcadeApi.list(), staleTime: 60000 }); return useMemo(() => (Array.isArray(L) ? L : []).filter((g) => g.ready !== false && g.kind !== "wish").sort((a, b) => quand(b).localeCompare(quand(a))), [L]); };
const jouer = (D, g) => D.ouvrirVue({ name: "arcade", play: g.id, resume: true, t: Date.now() });
const jeuStation = (D, jeu, vers = "") => D.ouvrirVue({ name: "arcade", jeu, vers, t: Date.now() });
const fond = (g) => (g.cover ? { backgroundImage: `url(${JSON.stringify(imgSrc(g.cover))})` } : undefined);
const Vide = ({ children = "Ta ludothèque attend ses jeux." }) => <div className="wi"><p className="w-vide">{children}</p></div>;
const Boite = ({ g }) => { const [r, z] = useTient(1.7); return <span className="wa-boite" ref={r}><span style={{ zoom: z }}><GameBox g={g} neuf /></span></span>; };

function Reprendre({ s, D }) { const g = useJeux()[0]; if (!g) return <Vide />;
  return (<div className="wi wa-l" data-stop onClick={() => jouer(D, g)}><Boite g={g} /><span className="wa-t"><small>{quand(g) ? "Reprendre" : "Jouer"}</small><b>{g.title}</b>{s !== "s" && <small>{[pf(g.platform).label, quand(g) && ago(quand(g))].filter(Boolean).join(" · ")}</small>}</span></div>); }
function Vitrine({ D }) { const L = useJeux(), g = L[0]; if (!g) return <Vide />;
  return (<div className={"wi wa-v" + (g.cover ? " img" : "")} data-stop onClick={() => jouer(D, g)} style={{ "--pc": pf(g.platform).color }}>{g.cover ? <><i className="wa-fond flou" style={fond(g)} /><i className="wa-fond" style={fond(g)} /></> : <Boite g={g} />}<span className="wa-bas"><b>{g.title}</b><small>{g.play_seconds ? duree(g.play_seconds) + " de jeu" : pf(g.platform).label}</small></span></div>); }
function Boites({ D }) { const L = useJeux(); const [r, z] = useTient(1.8, L.length); if (!L.length) return <Vide />;
  return (<div className="wi wl-e"><div className="wob-et wa-et" ref={r}><div className="wob-r" style={{ zoom: z }}>{L.slice(0, 14).map((g) => <button key={g.id} className="wa-b" data-stop onClick={() => jouer(D, g)} aria-label={`Jouer à ${g.title}`}><GameBox g={g} neuf /></button>)}</div><i className="wa-planche" aria-hidden="true" /></div></div>); }
function Station({ s, D }) { const L = s === "s" ? JEUX_STATION.slice(0, 1) : JEUX_STATION;
  return (<div className={"wi wa-st " + s}>{L.map(([id, nom]) => <button key={id} data-stop onClick={() => jeuStation(D, id)} data-testid={`wa-jeu-${id}`}><CouvJeu id={id} /><b>{nom}</b></button>)}</div>); }

// la mémoire des échecs : celle de cet appareil d'abord, sinon celle gardée sur la Station
const lireLocal = () => { try { return JSON.parse(localStorage.getItem("nx-jeux-memoire"))?.echecs || null; } catch (_) { return null; } };
function useEchecs() { const [E, setE] = useState(lireLocal);
  useEffect(() => { const f = () => setE((o) => lireLocal() || o); window.addEventListener("focus", f); window.addEventListener("nx-jeu-ferme", f); if (!lireLocal()) api.get("/atelier/modules-data/jeux").then((r) => { const x = r.data?.data?.echecs; if (x) setE(x); }).catch(() => {}); return () => { window.removeEventListener("focus", f); window.removeEventListener("nx-jeu-ferme", f); }; }, []); return E || {}; }
// les vingt étages, dans l'ordre (les mêmes que public/modules/jeux/echecs-monde.js)
const TOUR = [["Punk", "mono/r-default.webp", "#000000"], ["Mina", "equipe/mina/neutre.png", "#2f5a28"], ["Haïku", "bestiaire/005.png", "#25131a"], ["Barbe-Rousse", "aventure/001.png", "#25131a"], ["Rei", "equipe/rei/neutre.png", "#1a5f58"], ["Tante Olga", "aventure/002.png", "#25131a"], ["Kaori", "illustre/1-2.webp", "#333940"], ["Grimaud", "bestiaire/008.png", "#25131a"], ["Élise", "equipe/elise/neutre.png", "#7a3a34"], ["Aldric", "aventure/c-palman.png", "#10131a"], ["Sigrid", "aventure/c-rangerlady.png", "#0c1820"], ["Docteur Corbeau", "bestiaire/028.png", "#25131a"], ["Inès", "equipe/ines/neutre.png", "#75481f"], ["Fenn", "bestiaire/006.png", "#25131a"], ["Ren Kuroda", "retro/h-12.png", "#2b2938"], ["Monsieur Noir", "noir/03.webp", "#26272e"], ["Sayuri", "equipe/sayuri/neutre.png", "#66211a"], ["Nemor", "mono/n08.webp", "#000000"], ["Vesper", "mono/n02.webp", "#000000"], ["Blanc-Seing", "mono/n10.webp", "#000000"]];
function Tournoi({ s, D }) { const E = useEchecs(), n = Math.min(E.etage || 0, 19), [nom, img, f] = TOUR[n], fini = (E.etage || 0) > 19;
  return (<div className={"wi wa-to " + s} data-stop style={{ "--f": f }} onClick={() => jeuStation(D, "echecs", "tour")} data-testid="wa-tournoi"><img className={/equipe/.test(img) ? "fille" : /mono|aventure|bestiaire|retro/.test(img) ? "px" : ""} src={`${process.env.PUBLIC_URL || ""}/portraits/${img}`} alt="" draggable={false} />
    <span className="wa-t"><small>{fini ? "Le sommet est à toi" : `Étage ${n + 1}`}</small><b>{nom}</b>{s !== "s" && <small>{E.cote ? `Ta cote : ${Math.round(E.cote)}` : "Le Tournoi des Légendes"}</small>}</span></div>); }

const IDX = { 6: 0, 5: 1, 3: 2, 2: 3, 4: 4, 1: 5 };
function Probleme({ s, D }) { const E = useEchecs(); const [id, b, t] = JOUR[Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5) % JOUR.length]; const fait = (E.vus || []).includes(id);
  const g = grille("armee-" + (E.armee || "noyer")) && E.armee !== "ivoire", src = prive(g ? `armee-${E.armee || "noyer"}.webp` : "pieces.webp"), pl = prive("planche-noyer.webp"); const C = t ? [...b].reverse() : [...b];
  return (<div className={"wi wa-pb " + s} data-stop onClick={() => jeuStation(D, "echecs", "pb:" + id)} data-testid="wa-probleme" aria-label={`Problème du jour : ${t ? "les noirs" : "les blancs"} jouent, mat en deux coups`}>
    <div className={"wa-pl" + (pl ? "" : " nu")} style={pl ? { backgroundImage: `url(${pl})` } : undefined}>{C.map((x, i) => { const p = parseInt(x, 16), y = p & 8 ? 1 : 0; return <i key={i} style={p && src ? { backgroundImage: `url(${src})`, backgroundPosition: `${IDX[p & 7] * 20}% ${y * 100}%` } : undefined} />; })}</div>
    <span className="wa-t"><b>{fait ? "Déjà résolu" : "Mat en deux coups"}</b><small>{fait ? "Un autre demain" : `Les ${t ? "noirs" : "blancs"} jouent`}</small></span></div>); }
function Hasard({ s, D }) { const L = useJeux(); const T = useMemo(() => [...L.map((g) => ({ k: g.id, nom: g.title, g })), ...JEUX_STATION.map(([k, nom]) => ({ k, nom, st: k }))], [L]); const [i, setI] = useState(() => Math.random()); const [n, setN] = useState(0); const x = T[Math.floor(i * T.length)] || T[0];
  const autre = (e) => { e.stopPropagation(); setN(n + 1); setI((o) => { let v = o; for (let k = 0; k < 6 && Math.floor(v * T.length) === Math.floor(o * T.length); k++) v = Math.random(); return v; }); };
  return (<div className={"wi wa-l wa-h " + s} data-stop onClick={() => (x.st ? jeuStation(D, x.st) : jouer(D, x.g))}><span className="wa-tire" key={n}>{x.st ? <CouvJeu id={x.st} /> : <Boite g={x.g} />}</span><span className="wa-t">{s !== "s" && <small>Et si tu jouais à…</small>}<b>{x.nom}</b></span><button className="wa-de" data-stop onClick={autre} aria-label="Un autre jeu"><IoShuffle size={19} /></button></div>); }
function Temps({ s, D }) { const L = useJeux().filter((g) => g.play_seconds > 0).sort((a, b) => b.play_seconds - a.play_seconds); const tot = L.reduce((a, g) => a + g.play_seconds, 0); if (!L.length) return <Vide>Joue une première partie, ton temps s'affichera ici.</Vide>;
  return (<div className={"wi wa-te " + s}><span className="wa-t"><b className="gros">{duree(tot)}</b><small>de jeu dans ta ludothèque</small></span>{s !== "s" && <ul>{L.slice(0, 3).map((g) => <li key={g.id}><button data-stop onClick={() => jouer(D, g)}><span>{g.title}</span><small>{duree(g.play_seconds)}</small><i><s style={{ transform: `scaleX(${g.play_seconds / L[0].play_seconds})`, background: pf(g.platform).color }} /></i></button></li>)}</ul>}</div>); }

const V = { vitrine: Vitrine, boites: Boites, station: Station, tournoi: Tournoi, probleme: Probleme, hasard: Hasard, temps: Temps };
export function ArcadeV(p) { const C = V[p.w?.v] || Reprendre; return <C {...p} />; }
export const ARCADE_VARS = [{ v: "", n: "Reprendre", d: "Ta dernière partie, dans sa boîte", z: ["s", "m"] }, { v: "vitrine", n: "Vitrine", d: "Ton jeu du moment, en grand", z: ["s", "l"] }, { v: "boites", n: "Étagère", d: "Tes boîtes de jeux, côte à côte", z: ["m", "l", "xl"] },
  { v: "station", n: "Jeux de la Station", d: "Échecs, dames, duel de sorts et les autres", z: ["m", "s", "l"] }, { v: "tournoi", n: "Tournoi des Légendes", d: "Ton prochain adversaire aux échecs", z: ["s", "m"] }, { v: "probleme", n: "Problème du jour", d: "Un mat en deux coups, chaque jour", z: ["l", "s"] },
  { v: "hasard", n: "À quoi jouer ?", d: "Un jeu tiré au sort", z: ["m", "s"] }, { v: "temps", n: "Temps de jeu", d: "Tes heures, et tes jeux préférés", z: ["m", "s"] }];
