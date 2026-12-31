import { useEffect, useRef, useState } from "react";
import { IoShuffle, IoStar, IoStarOutline } from "react-icons/io5";
import { themeDef } from "@/lib/themeStore";
import { decorOf } from "@/lib/decors";
import Accordeon from "@/components/atelier/nexusos/Accordeon";

// Les thèmes en accordéon : une rangée par famille, avec le même accordéon que « Habiller » (rien ne change de taille, ça glisse).
function lameTheme(t) {
  const d = themeDef(t.key) || {}; const c = d.colors || {}; const b = d.bg || {}; const dec = b.type === "compose" ? decorOf(b.layers?.decor) : null;
  return { id: t.key, vig: dec?.thumb || "", img: dec?.full || (b.type === "image" && b.url) || "", nom: t.name, sous: t.tagline, kanji: t.kanji, coul: [c.bg || t.swatch?.[0], c.brand || t.swatch?.[1]], testid: `theme-${t.key}`,
    police: d.font_display ? `"${d.font_display}", var(--font-display)` : "var(--font-display)" };
}
// Quatre familles au plus : la nature en pixel, la ville et les néons, les tableaux, et les thèmes à toi
// Quatre familles au plus. L'admin range chaque thème où il veut (réglage commun à tous les visiteurs) ; sinon un rangement par défaut.
const THEME_FAMS = [["nouveaux", "Nouveaux"], ["nature", "Ciel & nature"], ["ville", "Ville & néons"], ["espace", "Espace"], ["tableaux", "Tableaux"]];
const NOUVEAUX = ["os-hiver-neige", "os-hiver-crepuscule", "os-hiver-lune", "os-hiver-villes", "os-terres", "os-brumes", "os-neo"];
const FAM_OF = { ...Object.fromEntries(NOUVEAUX.map((k) => [k, "nouveaux"])), "os-stx-creme": "ville", "os-stx-bleu": "ville", "os-stx-anthracite": "ville", "os-seance": "ville", "os-tokyo": "ville", "os-labo": "ville", "os-holo": "ville", "os-retro": "ville", "os-cosmos": "espace", "os-orbite": "espace", "os-royaume": "nature" };
function themeFam(k, over = {}) {
  if (over[k] && THEME_FAMS.some(([f]) => f === over[k])) return over[k];
  if (FAM_OF[k]) return FAM_OF[k];
  const b = themeDef(k)?.bg; const dec = b?.type === "compose" ? decorOf(b.layers?.decor) : null;
  if (dec?.fam === "tableaux") return "tableaux";
  if (dec?.fam === "ville") return "ville";
  if (b?.type === "scene" || /cosmos|espace|space|star|galax/i.test(b?.layers?.decor || "")) return "espace";
  return "nature";
}
// Le choix rapide, dans la barre du haut (31 déc., Brichel : « beaucoup trop énorme ») : une famille à la fois, de petites vignettes avec leur nom. L'accordéon en grand reste dans Paramètres et dans l'éditeur.
function Grille({ rows, theme, onPick }) {
  const [f, setF] = useState(() => rows.find((r) => r.list.some((t) => t.key === theme))?.k || rows[0]?.k); const r = rows.find((x) => x.k === f) || rows[0];
  const l = useRef(null); useEffect(() => { const e = l.current, b = e?.querySelector(".on"); if (b) e.scrollLeft = b.offsetLeft - e.clientWidth / 2 + b.offsetWidth / 2; }, [f]); // le thème choisi est tout de suite sous les yeux
  if (!r) return null;
  return (<div className="thg" data-testid="theme-grid">
    {rows.length > 1 && <div className="thg-f" role="tablist" aria-label="Familles de thèmes">{rows.map((x) => <button type="button" role="tab" key={x.k} aria-selected={x === r} className={x === r ? "on" : ""} onClick={() => setF(x.k)} data-testid={`theme-fam-${x.k}`}>{{ nature: "Nature", ville: "Ville" }[x.k] || x.label}</button>)}</div>}
    <div className="thg-l" key={r.k} ref={l}>{r.list.map(lameTheme).map((x) => <button type="button" key={x.id} className={x.id === theme ? "on" : ""} aria-pressed={x.id === theme} onClick={() => onPick(x.id, x.nom)} data-testid={x.testid}><span style={{ background: `linear-gradient(135deg, ${x.coul[0]}, ${x.coul[1]})` }}>{x.img && <img src={x.vig || x.img} alt="" loading="lazy" decoding="async" />}</span><b>{x.nom}</b></button>)}</div>
  </div>);
}
export default function ThemeAccordion({ themes, theme, isAdmin, defTheme, hasard = [], onPick, onDefault, onHasard, fams = {}, onFam, petit, grille }) {
  const rows = THEME_FAMS.map(([k, label]) => ({ k, label, list: themes.filter((t) => themeFam(t.key, fams) === k) })).filter((r) => r.list.length);
  if (grille) return <Grille rows={rows} theme={theme} onPick={onPick} />;
  // les deux réglages de l'artiste : au hasard, par défaut ; et la famille où ranger le thème
  const reglages = (x, on) => (<>
    <span className={"tha-chips" + (on ? " on" : "")}>
      {(on || hasard.includes(x.id)) && <button type="button" tabIndex={on ? 0 : -1} className={"th-chip" + (hasard.includes(x.id) ? " on" : "")} aria-pressed={hasard.includes(x.id)} data-testid={`theme-hasard-${x.id}`} title={hasard.includes(x.id) ? "Retirer du tirage au hasard" : "Ajouter au tirage au hasard"} aria-label={hasard.includes(x.id) ? "Retirer du tirage au hasard" : "Ajouter au tirage au hasard"} onClick={() => onHasard(x.id)}><IoShuffle size={17} /></button>}
      {(on || defTheme === x.id) && <button type="button" tabIndex={on ? 0 : -1} className={"th-chip" + (defTheme === x.id ? " def" : "")} aria-pressed={defTheme === x.id} data-testid={`theme-default-${x.id}`} title="Définir par défaut" aria-label="Définir par défaut" onClick={() => onDefault(x.id)}>{defTheme === x.id ? <IoStar size={17} /> : <IoStarOutline size={17} />}</button>}
    </span>
    {on && onFam && <select className="tha-fam-sel" aria-label="Famille" value={themeFam(x.id, fams)} onChange={(e) => onFam(x.id, e.target.value)} data-testid={`theme-fam-sel-${x.id}`}>{THEME_FAMS.map(([fk, fl]) => <option key={fk} value={fk}>{fl}</option>)}</select>}
  </>);
  return (
    <div className="tha" data-testid="theme-grid">
      {rows.map(({ k, label, list }) => (
        <section key={k} className="tha-fam" data-testid={`theme-fam-${k}`}>
          <h4 className="tha-fh"><span>{label}</span><small>{list.length}</small></h4>
          <Accordeon testid={`theme-rang-${k}`} petit={petit} mot="Choisir" ratio={0.68} actif={theme} items={list.map(lameTheme)} onChoisir={(x) => onPick(x.id, x.nom)} dessus={isAdmin ? reglages : undefined} />
        </section>))}
    </div>
  );
}
