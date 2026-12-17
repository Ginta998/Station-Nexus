import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoArrowBack, IoCheckmark, IoLinkOutline, IoCloudUploadOutline, IoChevronBack, IoChevronForward, IoClose, IoDownloadOutline, IoSearch, IoOpenOutline } from "react-icons/io5";
import { catalogSearch, pf, TEST_GAMES } from "@/lib/arcade";
import { pressMenu } from "@/components/atelier/ContextMenu";
import { PEPITES, SOURCE, BOUTIQUES } from "@/data/arcadeShop";

// Le Shop de l'Arcade, à la manière d'un eShop : une bannière qui défile, des rayons par console, une fiche plein écran.
// Ce sont les jeux du catalogue libre de la Station (Homebrew Hub + la sélection de test) : gratuits, avec leur licence.
// Installer = la même chose que dans le menu d'ajout (le serveur télécharge, le jeu arrive sur l'étagère).
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
const RAYONS = [["GBA", "Game Boy Advance"], ["GBC", "Game Boy Color"], ["GB", "Game Boy"], ["NES", "NES"]];
const picks = TEST_GAMES.map((t) => ({ slug: "t-" + t.title, title: t.title, dev: t.by, license: t.lic, tags: [t.note], platform: "gba", shot: "", file: t.file_name, url: t.url }));

function Rayon({ titre, items, T }) {
  const r = useRef(null); if (!items?.length) return null;
  return (<section className="es-ray"><header><h3>{titre}</h3><span><button aria-label="Précédent" onClick={() => r.current?.scrollBy({ left: -r.current.clientWidth * 0.8, behavior: "smooth" })}><IoChevronBack size={16} /></button><button aria-label="Suivant" onClick={() => r.current?.scrollBy({ left: r.current.clientWidth * 0.8, behavior: "smooth" })}><IoChevronForward size={16} /></button></span></header>
    <div className="es-rang" ref={r}>{items.map((it) => T(it))}</div></section>);
}

export default function ArcadeShop({ all, onBack, onInstall, onCatalog, onLink, onFiles }) {
  const [rayons, setRayons] = useState({}); const [pep, setPep] = useState([]); const [err, setErr] = useState(false);
  const [q, setQ] = useState(""); const [res, setRes] = useState(null);
  const [fiche, setFiche] = useState(null); const [done, setDone] = useState({}); const [ban, setBan] = useState(0);
  const owned = useMemo(() => new Set((all || []).map((g) => norm(g.title))), [all]);
  useEffect(() => {
    let vivant = true;
    RAYONS.forEach(([k]) => catalogSearch({ platform: k }).then((r) => vivant && setRayons((o) => ({ ...o, [k]: r.items }))).catch(() => vivant && setErr(true)));
    // les pépites : chaque titre cherché dans le catalogue libre, gardé seulement s'il y est vraiment
    Promise.all(PEPITES.map((t) => catalogSearch({ title: t }).then((r) => r.items.find((x) => norm(x.title) === norm(t)) || null).catch(() => null)))
      .then((l) => vivant && setPep(l.filter(Boolean)));
    return () => { vivant = false; };
  }, []);
  useEffect(() => { if (!q.trim()) { setRes(null); return undefined; } const t = setTimeout(() => catalogSearch({ title: q.trim() }).then((r) => setRes(r.items)).catch(() => setRes([])), 350); return () => clearTimeout(t); }, [q]);
  // la bannière : les jeux qui ont une capture ; à défaut (catalogue muet), la sélection, en affiche dessinée
  const banniere = useMemo(() => { const l = Object.values(rayons).flat().filter((x) => x.shot).slice(0, 6); return l.length ? l : picks; }, [rayons]);
  const auto = useRef(0);
  useEffect(() => {
    if (banniere.length < 2 || fiche || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    auto.current = setInterval(() => setBan((b) => (b + 1) % banniere.length), 6000); return () => clearInterval(auto.current);
  }, [banniere.length, fiche]);
  const installer = (it) => { setDone((d) => ({ ...d, [it.slug]: true })); onInstall(it); };
  const etat = (it) => (owned.has(norm(it.title)) ? "a" : done[it.slug] ? "e" : "");
  const Bouton = ({ it, grand }) => { const e = etat(it);
    return <button className={"es-get" + (grand ? " grand" : "") + (e ? " fait" : "")} disabled={!!e || !it.url} onClick={(ev) => { ev.stopPropagation(); installer(it); }}>
      {e === "a" ? <><IoCheckmark size={15} /> Dans ta ludothèque</> : e === "e" ? <><IoCheckmark size={15} /> Installation…</> : <><IoDownloadOutline size={15} /> Gratuit · Installer</>}</button>; };
  const Tuile = ({ it }) => { const p = pf(it.platform);
    return (<button className="es-t" style={{ "--pc": p.color }} onClick={() => setFiche(it)} {...pressMenu(() => ({ title: it.title, entries: [{ label: "Voir la fiche", onClick: () => setFiche(it) }, { label: etat(it) ? "Déjà installé" : "Installer", onClick: () => !etat(it) && installer(it) }] }))}>
      <span className="es-shot" style={it.shot ? { backgroundImage: `url("${it.shot}")` } : undefined}>{!it.shot && <><i>{it.title}</i><u>{p.short}</u></>}{etat(it) && <em><IoCheckmark size={13} /></em>}</span>
      <b>{it.title}</b><small>{p.short} · Gratuit</small></button>); };
  const tuile = (it) => <Tuile key={it.slug} it={it} />;
  // un jeu ou une boutique hors de la Station : on y va, on prend le fichier, puis « Mes fichiers » ou « Depuis un lien »
  const dehors = (it) => { const p = pf(it.platform);
    return (<a key={it.slug} className="es-t es-dehors" href={it.url} target="_blank" rel="noreferrer" style={{ "--pc": p.color }} {...pressMenu(() => ({ title: it.title, entries: [{ label: "Ouvrir la page", onClick: () => window.open(it.url, "_blank", "noopener") }, { label: "J'ai le fichier : Mes fichiers", onClick: onFiles }, { label: "J'ai un lien : Depuis un lien", onClick: onLink }] }))}>
      <span className="es-shot"><i>{it.title}</i><u>{p.short}</u><em className="es-ext"><IoOpenOutline size={13} /></em></span>
      <b>{it.title}</b><small>{it.by ? it.by + " · " : ""}{it.note}</small></a>); };
  const b = banniere[ban];
  const meme = fiche ? (rayons[{ gb: "GB", gbc: "GBC", gba: "GBA", nes: "NES" }[fiche.platform]] || []).filter((x) => x.slug !== fiche.slug).slice(0, 12) : [];
  return (
    <div className="es" data-testid="arcade-shop">
      <nav className="es-top"><button className="es-ret" onClick={onBack}><IoArrowBack size={17} /> Accueil</button><b className="es-logo">SHOP</b>
        <span className="es-aj"><button onClick={onLink} data-testid="arcade-shop-lien"><IoLinkOutline size={15} /> Depuis un lien</button><button onClick={onFiles}><IoCloudUploadOutline size={15} /> Mes fichiers</button></span>
        <label className="es-q"><IoSearch size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher un jeu" data-testid="arcade-shop-q" /></label></nav>
      {res ? <section className="es-ray"><header><h3>{res.length ? `Résultats pour « ${q} »` : `Aucun jeu ne porte ce titre`}</h3></header><div className="es-grille">{res.map((it) => <Tuile key={it.slug} it={it} />)}</div></section> : <>
        {b ? <div className="es-ban" style={{ "--pc": pf(b.platform).color }} onClick={() => setFiche(b)}>
          {banniere.map((x, i) => <span key={x.slug} className={"es-ban-img" + (i === ban ? " on" : "") + (x.shot ? "" : " dessin")} style={x.shot ? { backgroundImage: `url("${x.shot}")` } : { "--pc": pf(x.platform).color }}>{!x.shot && <i>{x.title}</i>}</span>)}
          <div className="es-ban-t"><small>À LA UNE · {pf(b.platform).short}</small><h2>{b.title}</h2><p>{[b.dev, b.license && "licence " + b.license].filter(Boolean).join(" · ")}</p><Bouton it={b} grand /></div>
          <div className="es-pts">{banniere.map((x, i) => <button key={x.slug} aria-label={x.title} className={i === ban ? "on" : ""} onClick={(e) => { e.stopPropagation(); setBan(i); }} />)}</div>
        </div> : <div className="es-ban vide">{err ? "Le catalogue ne répond pas pour l'instant. La sélection ci-dessous reste installable." : ""}</div>}
        <Rayon titre="Pépites gratuites" items={pep} T={tuile} />
        <Rayon titre="Pour tester ta console" items={picks} T={tuile} />
        {RAYONS.map(([k, n]) => <Rayon key={k} titre={n} items={rayons[k]} T={tuile} />)}
        <Rayon titre="Gratuits, chez leurs créateurs" items={SOURCE.map((x) => ({ ...x, slug: "s-" + x.title }))} T={dehors} />
        <Rayon titre="Où acheter des jeux, fichier inclus" items={BOUTIQUES.map((x) => ({ ...x, slug: "b-" + x.title }))} T={dehors} />
        <button className="es-tout" onClick={onCatalog}><IoOpenOutline size={15} /> Tout le catalogue, avec les filtres</button>
      </>}
      {fiche && createPortal(<div className="es-fiche" role="dialog" aria-label={fiche.title} onClick={(e) => e.target === e.currentTarget && setFiche(null)}>
        <div className="es-f" style={{ "--pc": pf(fiche.platform).color }}>
          <button className="es-x" aria-label="Fermer" onClick={() => setFiche(null)}><IoClose size={20} /></button>
          <div className="es-f-img" style={fiche.shot ? { backgroundImage: `url("${fiche.shot}")` } : undefined}>{!fiche.shot && <i>{fiche.title}</i>}</div>
          <div className="es-f-c"><small>{pf(fiche.platform).name || pf(fiche.platform).short}</small><h2>{fiche.title}</h2>
            <dl>{fiche.dev && <><dt>Créateur</dt><dd>{fiche.dev}</dd></>}{fiche.license && <><dt>Licence</dt><dd>{fiche.license}</dd></>}<dt>Prix</dt><dd>Gratuit</dd></dl>
            {fiche.tags?.length > 0 && <p className="es-tags">{fiche.tags.slice(0, 5).join(" · ")}</p>}
            <Bouton it={fiche} grand />{fiche.repo && <a className="es-src" href={fiche.repo} target="_blank" rel="noreferrer">Le code source <IoOpenOutline size={13} /></a>}</div>
          {meme.length > 0 && <div className="es-f-meme"><h3>Sur la même console</h3><div className="es-rang">{meme.map((it) => <Tuile key={it.slug} it={it} />)}</div></div>}
        </div></div>, document.body)}
    </div>);
}
