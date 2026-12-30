import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { IoArrowBack, IoCheckmark, IoChevronBack, IoChevronForward, IoClose, IoDownloadOutline, IoSearch, IoOpenOutline, IoLinkOutline, IoCloudUploadOutline } from "react-icons/io5";
import { catalogSearch, catalogueConsole, catalogueGarde, cataloguePepites, pf, TEST_GAMES } from "@/lib/arcade";
import { coffreRelu, ouvrirCoffre, toutGarder, useCapture, useEtatCapture, useGrande, useProche } from "@/lib/captures";
import { pressMenu } from "@/components/atelier/ContextMenu";
import { PEPITES, SOURCE, BOUTIQUES } from "@/data/arcadeShop";
import { notifier } from "@/components/atelier/nexusos/systeme";
import { useCouleur } from "@/lib/couleurImage";
import { KJ } from "@/components/atelier/ArcadeCart";
// 19 déc. : un jeu sans capture reçoit une jaquette dessinée (deux teintes tirées de son titre, le kanji de sa console, une bande de lumière)
const teinte = (t = "") => { let h = 0; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const dessin = (it) => ({ "--h": teinte(it.title), "--pc": pf(it.platform).color });

// les succès de ta ludothèque, calculés sur tes vraies parties
const SUCCES = [
  ["premier", "Premier pas", "Installer un premier jeu", (A) => A.length >= 1],
  ["cinq", "Étagère garnie", "5 jeux dans ta ludothèque", (A) => A.length >= 5],
  ["dix", "Collectionneur", "10 jeux dans ta ludothèque", (A) => A.length >= 10],
  ["trois", "Multi-consoles", "Des jeux sur 3 consoles", (A) => new Set(A.map((g) => g.platform)).size >= 3],
  ["heure", "Une heure de jeu", "Jouer une heure au total", (A) => A.reduce((n, g) => n + (g.play_seconds || 0), 0) >= 3600],
  ["dixh", "Passionné", "Dix heures de jeu au total", (A) => A.reduce((n, g) => n + (g.play_seconds || 0), 0) >= 36000],
  ["fidele", "Fidèle", "Lancer le même jeu 10 fois", (A) => A.some((g) => (g.play_count || 0) >= 10)],
  ["sauve", "Sauvegarde", "Garder une partie en cours", (A) => A.some((g) => g.prefs?.shots && Object.keys(g.prefs.shots).length)],
  ["favori", "Coup de cœur", "Mettre un jeu en favori", (A) => A.some((g) => g.fav || g.prefs?.fav)],
];
const LSE = "nx-shop-envies";
const lireEnvies = () => { try { return JSON.parse(localStorage.getItem(LSE) || "[]"); } catch (_) { return []; } };
const garderEnvies = (L) => { try { localStorage.setItem(LSE, JSON.stringify(L)); } catch (_) { /* rien */ } };

// Le Shop de l'Arcade, à la manière d'un eShop : bannière, rayons par thème et par console, nouveautés, recherche,
// et une vraie page par jeu (captures, description, infos, « Du même genre », « Sur la même console »).
// Tout ce qui s'installe ici est gratuit et légal : le catalogue libre (Homebrew Hub, chaque jeu avec sa licence),
// la sélection de test, puis les jeux gratuits chez leurs créateurs et les boutiques qui vendent le fichier.
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
const CONSOLES = [["GBA", "Game Boy Advance"], ["GBC", "Game Boy Color"], ["GB", "Game Boy"], ["NES", "NES"]];
export const THEMES = [
  ["plateformes", "Plateformes", (t) => /platform/.test(t)],
  ["action", "Action et tir", (t) => /action|shoot|shmup|beat|fight/.test(t)],
  ["enigmes", "Énigmes et réflexion", (t) => /puzzle|logic|strategy|board|card/.test(t)],
  ["aventure", "Aventure et RPG", (t) => /rpg|adventure|role|story|visual novel/.test(t)],
  ["arcade", "Arcade", (t) => /arcade|score|endless/.test(t)],
  ["course", "Course et sport", (t) => /racing|race|sport/.test(t)],
  ["horreur", "Frissons", (t) => /horror|dark|scary/.test(t)],
  ["musique", "Musique et rythme", (t) => /music|rhythm|sound/.test(t)],
];
const tagsDe = (it) => (it.tags || []).join(" ").toLowerCase();
const picks = TEST_GAMES.map((t) => ({ slug: "t-" + t.title, title: t.title, dev: t.by, license: t.lic, tags: [t.note], platform: "gba", shot: "", file: t.file_name, url: t.url, desc: t.note }));
const desc = (it) => it.desc || `${it.title} est un jeu${pf(it.platform).label ? " pour " + pf(it.platform).label : ""}${it.dev ? ", créé par " + it.dev : ""}. Gratuit${it.license ? ", publié sous licence " + it.license : ""}.${it.tags?.length ? " Genres : " + it.tags.slice(0, 4).join(", ") + "." : ""}`;

function FicheCouleur({ img, children }) { const u = useGrande(img); const gc = useCouleur(u); return children(gc, u); }
// une image du catalogue : dessinée tant que la capture n'est pas arrivée
const Capt = ({ it, className, children, vide, actif = true, ...p }) => { const [ref, proche] = useProche(); const [u, etat, neuve] = useEtatCapture(it.shot, actif && proche); const c = etat === "ok" ? (neuve ? " arrive" : "") : etat === "rien" ? " " + vide : " attend"; return <span ref={ref} {...p} className={className + c} style={u ? { backgroundImage: `url("${u}")` } : dessin(it)} data-kj={KJ[it.platform] || "遊"}>{children(etat !== "rien")}</span>; };
function Vignette({ url, i, onZoom }) { const u = useCapture(url); return u ? <button onClick={() => onZoom(u)} aria-label={`Capture ${i + 1}`} style={{ backgroundImage: `url("${u}")` }} /> : null; }

function Rayon({ titre, items, T, onTout }) {
  const r = useRef(null); const touche = useRef(false); const premier = items?.[0]?.slug;
  // un jeu qui arrive devant ne décale pas le rayon : tant qu'on ne l'a pas fait défiler, il reste au début
  useLayoutEffect(() => { if (r.current && !touche.current) r.current.scrollLeft = 0; }, [premier, items?.length]);
  if (!items?.length) return null; const garde = () => { touche.current = true; };
  return (<section className="es-ray"><header onClick={garde}><h3>{titre}{items.length > 8 && <small> · {items.length}</small>}</h3><span>{onTout && items.length > 6 && <button className="es-voir" onClick={onTout}>Tout voir</button>}<button aria-label="Précédent" onClick={() => r.current?.scrollBy({ left: -r.current.clientWidth * 0.8, behavior: "smooth" })}><IoChevronBack size={16} /></button><button aria-label="Suivant" onClick={() => r.current?.scrollBy({ left: r.current.clientWidth * 0.8, behavior: "smooth" })}><IoChevronForward size={16} /></button></span></header>
    <div className="es-rang" ref={r} onPointerDown={garde} onWheel={garde}>{items.slice(0, 30).map((it) => T(it))}</div></section>);
}

export default function ArcadeShop({ all, onInstall, onCatalog, onLink, onFiles }) {
  const [pool, setPool] = useState(() => Object.fromEntries(catalogueGarde().map((x) => ["_" + x.slug, x]))); const [pep, setPep] = useState([]); const [err, setErr] = useState(false);
  const [q, setQ] = useState(""); const [res, setRes] = useState(null); const [vue, setVue] = useState(null);
  const [fiche, setFiche] = useState(null); const [done, setDone] = useState({}); const [ban, setBan] = useState(0); const [zoom, setZoom] = useState(null);
  const owned = useMemo(() => new Set((all || []).map((g) => norm(g.title))), [all]);
  const haut = useRef(null); const [envies, setEnvies] = useState(lireEnvies);
  const basculerEnvie = (titre) => { const n = norm(titre); const ajout = !envies.some((x) => norm(x) === n); const L = ajout ? [...envies, titre] : envies.filter((x) => norm(x) !== n); setEnvies(L); garderEnvies(L);
    try { const D = JSON.parse(localStorage.getItem("nx-shop-envies-dates") || "{}"); if (ajout) D[n] = Date.now(); else delete D[n]; localStorage.setItem("nx-shop-envies-dates", JSON.stringify(D)); } catch (_) { /* rien */ } };
  const dateEnvie = (t) => { try { const d = JSON.parse(localStorage.getItem("nx-shop-envies-dates") || "{}")[norm(t)]; return d ? new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) : ""; } catch (_) { return ""; } };
  const [pret, setPret] = useState(coffreRelu()); const [vus, setVus] = useState(0); // « vus » : jeux reçus pendant la toute première visite
  useEffect(() => {
    let vivant = true; const recu = {}; const compte = {};
    ouvrirCoffre().then(() => vivant && setPret(true));
    // tout arrive d'un bloc : les rayons ne bougent pas pendant qu'on regarde (au bout de 12 s, on montre ce qu'on a)
    const pose = () => vivant && setPool(Object.fromEntries(Object.values(recu).flat().map((x) => ["_" + x.slug, x])));
    const t = setTimeout(pose, 12000);
    Promise.all(CONSOLES.map(([k]) => catalogueConsole(k, { sur: (n) => { compte[k] = n; if (vivant) setVus(Object.values(compte).reduce((a, x) => a + x, 0)); } }).then((l) => { recu[k] = l; }).catch(() => vivant && setErr(true)))).then(() => { clearTimeout(t); pose(); });
    cataloguePepites(PEPITES, (a, x) => norm(a) === norm(x)).then((l) => vivant && setPep(l)).catch(() => {});
    return () => { vivant = false; clearTimeout(t); };
  }, []);
  useEffect(() => { if (!q.trim()) { setRes(null); return undefined; } const t = setTimeout(() => catalogSearch({ title: q.trim(), n: 60 }).then((r) => setRes(r.items)).catch(() => setRes([])), 350); return () => clearTimeout(t); }, [q]);
  const jeux = useMemo(() => Object.values(pool), [pool]);
  // les images du catalogue, une fois pour toutes, pendant qu'on regarde
  useEffect(() => { if (!pret || !jeux.length) return undefined; let stop = () => {}; const t = setTimeout(() => { stop = toutGarder(jeux.map((x) => x.shot)); }, 2500); return () => { clearTimeout(t); stop(); }; }, [pret, jeux]);
  // une envie arrive au catalogue : on prévient (une fois par titre)
  useEffect(() => { if (!jeux.length || !envies.length) return; const vus = new Set(jeux.map((x) => norm(x.title)));
    envies.filter((t) => vus.has(norm(t))).forEach((t) => notifier({ cle: "envie-" + norm(t), qui: "Inès", visage: "ines", titre: `« ${t} » est arrivé au Shop`, texte: "Gratuit, il s'installe en un clic.", app: "arcade" }));
    const reste = envies.filter((t) => !vus.has(norm(t))); if (reste.length !== envies.length) { setEnvies(reste); garderEnvies(reste); } }, [jeux.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const parConsole = useMemo(() => Object.fromEntries(CONSOLES.map(([k]) => [k, jeux.filter((x) => x.platform === k.toLowerCase())])), [jeux]);
  const parTheme = useMemo(() => THEMES.map(([k, n, f]) => [k, n, jeux.filter((x) => x.type !== "demo" && f(tagsDe(x)))]), [jeux]);
  const nouveautes = useMemo(() => jeux.filter((x) => x.date).sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 24), [jeux]);
  const demos = useMemo(() => jeux.filter((x) => x.type === "demo"), [jeux]);
  // la une : sept jeux choisis une fois, elle ne change plus pendant que le catalogue arrive
  const une = useRef([]);
  const banniere = useMemo(() => { const L = une.current; [...pep, ...jeux].forEach((x) => { if (L.length < 7 && x.shot && !L.some((y) => y.slug === x.slug)) L.push(x); }); return L.length ? [...L] : picks; }, [pep, jeux]);
  useEffect(() => {
    if (banniere.length < 2 || fiche || vue || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const t = setInterval(() => setBan((b) => (b + 1) % banniere.length), 6000); return () => clearInterval(t);
  }, [banniere.length, fiche, vue]);
  const ouvrir = (it) => { setFiche(it); setTimeout(() => haut.current?.scrollIntoView({ block: "start" }), 20); };
  const installer = (it) => { setDone((d) => ({ ...d, [it.slug]: true })); onInstall(it); };
  const etat = (it) => (owned.has(norm(it.title)) ? "a" : done[it.slug] ? "e" : "");
  // des fonctions simples, pas des composants : définis ici, React les recréait à chaque changement de bannière et toutes les images repartaient de zéro
  const bouton = ({ it, grand }) => { const e = etat(it);
    return <button className={"es-get" + (grand ? " grand" : "") + (e ? " fait" : "")} disabled={!!e || !it.url} onClick={(ev) => { ev.stopPropagation(); installer(it); }} data-testid={grand ? "es-installer" : undefined}>
      {e === "a" ? <><IoCheckmark size={15} /> Dans ta ludothèque</> : e === "e" ? <><IoCheckmark size={15} /> Installation…</> : <><IoDownloadOutline size={15} /> Gratuit · Installer</>}</button>; };
  const tuile = (it) => { const p = pf(it.platform);
    return (<button key={it.slug} className="es-t" style={{ "--pc": p.color }} onClick={() => ouvrir(it)} {...pressMenu(() => ({ title: it.title, entries: [{ label: "Voir la fiche", onClick: () => ouvrir(it) }, { label: etat(it) ? "Déjà installé" : "Installer", onClick: () => !etat(it) && installer(it) }] }))}>
      <Capt it={it} className="es-shot" vide="sans-img">{(u) => <>{!u && <><i>{it.title}</i><u>{p.short}</u></>}{etat(it) && <em><IoCheckmark size={13} /></em>}</>}</Capt>
      <b>{it.title}</b><small>{p.short} · Gratuit</small></button>); };
  // un jeu ou une boutique hors de la Station : on y va, on prend le fichier, puis « Mes fichiers » ou « Depuis un lien »
  const dehors = (it) => { const p = pf(it.platform);
    return (<a key={it.slug} className="es-t es-dehors" href={it.url} target="_blank" rel="noreferrer" style={{ "--pc": p.color }} {...pressMenu(() => ({ title: it.title, entries: [{ label: "Ouvrir la page", onClick: () => window.open(it.url, "_blank", "noopener") }, { label: "J'ai le fichier : Mes fichiers", onClick: onFiles }, { label: "J'ai un lien : Depuis un lien", onClick: onLink }] }))}>
      <span className="es-shot sans-img" style={dessin(it)} data-kj={KJ[it.platform] || "遊"}><i>{it.title}</i><u>{p.short}</u><em className="es-ext"><IoOpenOutline size={13} /></em></span>
      <b>{it.title}</b><small>{it.by ? it.by + " · " : ""}{it.note}</small></a>); };
  const voir = (k, titre, items) => { setVue({ k, titre, items }); setTimeout(() => haut.current?.scrollIntoView({ block: "start" }), 20); };

  if (!pret) return <div className="es" ref={haut} data-testid="arcade-shop" />;
  // ---------- la page d'un jeu
  if (fiche) {
    const p = pf(fiche.platform); const t = tagsDe(fiche);
    const genre = THEMES.find(([, , f]) => f(t)); const memeGenre = genre ? jeux.filter((x) => x.slug !== fiche.slug && genre[2](tagsDe(x))).slice(0, 18) : [];
    const meme = jeux.filter((x) => x.slug !== fiche.slug && x.platform === fiche.platform).slice(0, 18);
    const shots = fiche.shots?.length ? fiche.shots : fiche.shot ? [fiche.shot] : [];
    return (<FicheCouleur img={shots[0]} pc={p.color}>{(gc, im0) => (
      <div className="es es-page" ref={haut} data-testid="arcade-shop-fiche" style={{ "--pc": p.color, "--gc": gc || p.color }}>
        <nav className="es-top"><button className="es-ret" onClick={() => setFiche(null)}><IoArrowBack size={17} /> {vue ? vue.titre : "Shop"}</button></nav>
        <header className="es-ph" style={im0 ? { "--im": `url("${im0}")` } : undefined}>
          <div className={"es-ph-art" + (im0 ? "" : " sans-img")} style={im0 ? { backgroundImage: `url("${im0}")` } : dessin(fiche)} data-kj={KJ[fiche.platform] || "遊"}>{!im0 && <i>{fiche.title}</i>}</div>
          <div className="es-ph-t"><small>{p.label || p.short}{genre ? " · " + genre[1] : ""}</small><h1>{fiche.title}</h1>
            {fiche.dev && <p className="es-dev">{fiche.dev}</p>}
            <div className="es-ph-act">{bouton({ it: fiche, grand: true })}{fiche.url && <a className="es-dl" href={fiche.url} download={fiche.file || true} target="_blank" rel="noreferrer"><IoDownloadOutline size={15} /> Le fichier sur mon appareil</a>}</div>
            <p className="es-prix">Gratuit{fiche.license ? " · licence " + fiche.license : ""}</p></div>
        </header>
        {shots.length > 0 && <section className="es-gal">{shots.map((s, i) => <Vignette key={s} url={s} i={i} onZoom={setZoom} />)}</section>}
        <section className="es-desc"><div><h3>À propos du jeu</h3>{desc(fiche).split(/\n+/).map((l, i) => <p key={i}>{l}</p>)}
          {fiche.tags?.length > 0 && <div className="es-tg">{fiche.tags.slice(0, 8).map((g) => <span key={g}>{g}</span>)}</div>}</div>
          <dl>{[["Console", p.label || p.short], ["Créateur", fiche.dev], ["Licence", fiche.license], ["Sortie", fiche.date && String(fiche.date).slice(0, 10)], ["Fichier", fiche.file], ["Taille", fiche.size ? Math.max(1, Math.round(fiche.size / 1024)) + " Ko" : ""], ["Prix", "Gratuit"]].filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            {fiche.repo && <div><dt>Code source</dt><dd><a href={fiche.repo} target="_blank" rel="noreferrer">Ouvrir <IoOpenOutline size={12} /></a></dd></div>}
            {fiche.website && <div><dt>Site</dt><dd><a href={fiche.website} target="_blank" rel="noreferrer">Ouvrir <IoOpenOutline size={12} /></a></dd></div>}</dl></section>
        <Rayon titre="Du même genre" items={memeGenre} T={tuile} />
        <Rayon titre="Sur la même console" items={meme} T={tuile} />
        {zoom && <div className="es-zoom" role="dialog" aria-label="Capture" onClick={() => setZoom(null)}><img src={zoom} alt="" /><button aria-label="Fermer"><IoClose size={20} /></button></div>}
      </div>)}</FicheCouleur>);
  }

  // ---------- une liste complète (un thème, une console)
  if (vue && vue.k === "succes") return (
    <div className="es" ref={haut} data-testid="arcade-shop-succes-vue">
      <nav className="es-top"><button className="es-ret" onClick={() => setVue(null)}><IoArrowBack size={17} /> Shop</button><b className="es-logo">SUCCÈS</b></nav>
      <div className="es-suc">{SUCCES.map(([k, n, d, f]) => { const ok = f(all || []); return <div key={k} className={"es-s" + (ok ? " ok" : "")}><i>{ok ? "★" : "☆"}</i><b>{n}</b><small>{d}</small></div>; })}</div>
      {envies.length > 0 && <section className="es-ray"><header><h3>Tes envies · {envies.length}</h3></header><div className="es-env">{envies.map((t) => <button key={t} onClick={() => basculerEnvie(t)}>{t}{dateEnvie(t) && <small>depuis le {dateEnvie(t)}</small>} <IoClose size={13} /></button>)}</div></section>}
    </div>);
  if (vue) return (
    <div className="es" ref={haut} data-testid="arcade-shop-vue">
      <nav className="es-top"><button className="es-ret" onClick={() => setVue(null)}><IoArrowBack size={17} /> Shop</button><b className="es-logo">{vue.titre.toUpperCase()}</b></nav>
      <div className="es-grille">{vue.items.map((it) => tuile(it))}</div>
    </div>);

  const b = banniere[ban % banniere.length];
  return (
    <div className="es" ref={haut} data-testid="arcade-shop">
      <nav className="es-top">        <span className="es-aj"><button onClick={() => voir("succes", "Succès", [])} data-testid="arcade-shop-succes">Succès {SUCCES.filter((x) => x[3](all || [])).length}/{SUCCES.length}</button><button onClick={onLink} data-testid="arcade-shop-lien"><IoLinkOutline size={15} /> Depuis un lien</button><button onClick={onFiles}><IoCloudUploadOutline size={15} /> Mes fichiers</button></span>
        <label className="es-q"><IoSearch size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={jeux.length ? `Chercher parmi ${jeux.length} jeux` : "Chercher un jeu"} data-testid="arcade-shop-q" /></label></nav>
      {!res && <div className="es-themes">{parTheme.filter(([, , l]) => l.length).map(([k, n, l]) => <button key={k} onClick={() => voir(k, n, l)}>{n}<small>{l.length}</small></button>)}{CONSOLES.map(([k, n]) => parConsole[k]?.length > 0 && <button key={k} className="c" onClick={() => voir(k, n, parConsole[k])}>{n}<small>{parConsole[k].length}</small></button>)}</div>}
      {res ? <section className="es-ray"><header><h3>{res.length ? `Résultats pour « ${q} »` : `Aucun jeu ne porte ce titre`}</h3>{!res.length && q.trim() && <button className="es-voir" onClick={() => basculerEnvie(q.trim())}>{envies.some((x) => norm(x) === norm(q)) ? "Dans tes envies ✓" : "Prévenir-moi s'il arrive"}</button>}</header><div className="es-grille">{res.map((it) => tuile(it))}</div></section> : <>
        {b ? <div className="es-ban" style={{ "--pc": pf(b.platform).color }} onClick={() => ouvrir(b)}>
          {banniere.map((x, i) => <Capt key={x.slug} it={x} className={"es-ban-img" + (i === ban % banniere.length ? " on" : "")} vide="dessin" actif={[0, 1].includes((i - (ban % banniere.length) + banniere.length) % banniere.length)}>{(u) => (u ? null : <i>{x.title}</i>)}</Capt>)}
          <div className="es-ban-t"><small>À LA UNE · {pf(b.platform).short}</small><h2>{b.title}</h2><p>{[b.dev, b.license && "licence " + b.license].filter(Boolean).join(" · ")}</p>{bouton({ it: b, grand: true })}</div>
          <div className="es-pts">{banniere.map((x, i) => <button key={x.slug} aria-label={x.title} className={i === ban % banniere.length ? "on" : ""} onClick={(e) => { e.stopPropagation(); setBan(i); }} />)}</div>
        </div> : null}
        {err && !jeux.length && <p className="es-err">Le catalogue ne répond pas pour l'instant. La sélection ci-dessous reste installable.</p>}
        {!jeux.length && !err && <p className="es-err" role="status">Le catalogue arrive{vus ? ` : ${vus} jeux` : "…"}</p>}
        <Rayon titre="Pépites gratuites" items={pep} T={tuile} />
        <Rayon titre="Nouveautés" items={nouveautes} T={tuile} />
        {parTheme.map(([k, n, l]) => <Rayon key={k} titre={n} items={l} T={tuile} onTout={() => voir(k, n, l)} />)}
        {CONSOLES.map(([k, n]) => <Rayon key={k} titre={n} items={parConsole[k]} T={tuile} onTout={() => voir(k, n, parConsole[k])} />)}
        <Rayon titre="Démos et expériences" items={demos} T={tuile} onTout={() => voir("demos", "Démos et expériences", demos)} />
        <Rayon titre="Pour tester ta console" items={picks.map((x) => ({ ...x, shot: jeux.find((y) => norm(y.title) === norm(x.title))?.shot || "" }))} T={tuile} />
        <Rayon titre="Gratuits, chez leurs créateurs" items={SOURCE.map((x) => ({ ...x, slug: "s-" + x.title }))} T={dehors} />
        <Rayon titre="Où acheter des jeux, fichier inclus" items={BOUTIQUES.map((x) => ({ ...x, slug: "b-" + x.title }))} T={dehors} />
        <button className="es-tout" onClick={onCatalog}><IoOpenOutline size={15} /> Le catalogue avec ses filtres</button>
      </>}
    </div>);
}
